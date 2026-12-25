import { NextResponse } from "next/server";
import { MODEL_NAME } from "@component/model3d/modelName";
import { R2_PUBLIC_URL } from "@lib/r2";

/**
 * 3D-модель товара со своего домена: хранилище не разрешает браузеру читать
 * файлы с чужого адреса. Имя — только нашего вида, другой путь не открыть.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!MODEL_NAME.test(name)) return new NextResponse(null, { status: 404 });
  try {
    const res = await fetch(`${R2_PUBLIC_URL()}/models/products/${name}.glb`, { cache: "no-store" });
    if (!res.ok || !res.body) return new NextResponse(null, { status: res.status === 404 ? 404 : 502 });
    return new NextResponse(res.body, {
      headers: {
        "content-type": "model/gltf-binary",
        // Имя файла уникальное: новая модель — новый адрес.
        "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
