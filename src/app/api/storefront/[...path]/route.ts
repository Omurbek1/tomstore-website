import { type NextRequest, NextResponse } from "next/server";
import { buildProxyHeaders, getBackendUrl } from "@lib/storefrontProxy";

export const revalidate = 60;

const CACHE_CONTROL = "public, max-age=60, stale-while-revalidate=300";
const NO_STORE = { "Cache-Control": "no-store" };

// POST пропускаем только для заявок с сайта; всё остальное — read-only.
const POST_ALLOWED_PATHS = new Set(["requests"]);
const MAX_POST_BODY_BYTES = 16 * 1024;

// Подсказки поиска — по запросу посетителя, кэшем почти не покрываются:
// для них передаём IP посетителя (лимит per-visitor). Остальные GET идут в
// общий 60-с кэш fetch — заголовки входят в ключ кэша, IP разбил бы кэш на
// посетителей, поэтому их шлём только с пометкой прокси (как SSR/ISR).
const isPerVisitorGet = (path: string[]) => path[0] === "search";

// Ключ идемпотентности заказа (генерирует форма оформления): бэкенд по нему
// не создаёт второй заказ при повторной отправке. Только безопасный формат.
const getIdempotencyHeader = (request: NextRequest): Record<string, string> => {
  const key = request.headers.get("idempotency-key")?.trim() || "";
  return /^[A-Za-z0-9_-]{8,100}$/.test(key) ? { "Idempotency-Key": key } : {};
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const backendPath = `/storefront/${path.join("/")}`;
  const search = request.nextUrl.search;
  const url = `${getBackendUrl()}${backendPath}${search}`;

  try {
    const response = await fetch(url, {
      headers: buildProxyHeaders(request, isPerVisitorGet(path)),
      // Тот же тег, что у серверных запросов витрины: /api/revalidate сбрасывает
      // и кэш прокси (цены филиалов на клиенте не застревают на 60 с).
      next: { revalidate: 60, tags: ["storefront"] },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Backend request failed", status: response.status },
        { status: response.status, headers: { "Cache-Control": "no-cache" } },
      );
    }

    const data = await response.json();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": CACHE_CONTROL,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach backend" },
      { status: 502, headers: { "Cache-Control": "no-cache" } },
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const joined = path.join("/");
  if (!POST_ALLOWED_PATHS.has(joined)) {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: NO_STORE });
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_POST_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413, headers: NO_STORE });
  }

  const body = await request.text();
  if (Buffer.byteLength(body, "utf8") > MAX_POST_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413, headers: NO_STORE });
  }

  try {
    JSON.parse(body || "{}");
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers: NO_STORE });
  }

  try {
    const response = await fetch(`${getBackendUrl()}/storefront/${joined}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...buildProxyHeaders(request, true),
        "User-Agent": request.headers.get("user-agent") || "tomstore-website",
        ...getIdempotencyHeader(request),
      },
      body: body || "{}",
    });

    const text = await response.text();
    return new NextResponse(text || "{}", {
      status: response.status,
      headers: {
        ...NO_STORE,
        "Content-Type": response.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to reach backend" }, { status: 502, headers: NO_STORE });
  }
}
