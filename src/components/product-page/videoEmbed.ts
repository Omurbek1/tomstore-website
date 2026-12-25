type VideoType = "direct" | "iframe" | "social-link";
export type VideoEmbed = {
  type: VideoType;
  src: string;
  aspectRatio: string;
  thumbnail: string | null;
  autoPlay: boolean;
  platform?: string;
  originalUrl?: string;
};

/** Ссылка на видео из CRM → как её показать. */
export function resolveVideoEmbed(url: string): VideoEmbed {
  const make = (
    type: VideoType,
    src: string,
    opts: { aspectRatio?: string; thumbnail?: string | null; autoPlay?: boolean } = {},
  ): VideoEmbed => ({
    type,
    src,
    aspectRatio: opts.aspectRatio ?? "16/9",
    thumbnail: opts.thumbnail ?? null,
    autoPlay: opts.autoPlay ?? true,
  });

  // Direct video files → <video>
  if (/\.(mp4|webm|ogg|mov|avi|mkv|m3u8)(\?|$)/i.test(url)) {
    return make("direct", url);
  }

  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    // YouTube
    if (host.includes("youtube.com") || host === "youtu.be") {
      let id: string | null = null;
      const isShorts = u.pathname.startsWith("/shorts/");
      if (host === "youtu.be") {
        id = u.pathname.slice(1).split("?")[0];
      } else {
        id =
          u.searchParams.get("v") ||
          (/^\/(shorts|embed)\//.test(u.pathname) ? u.pathname.split("/")[2] : null);
      }
      if (id) return make("iframe", `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`, {
        aspectRatio: isShorts ? "9/16" : "16/9",
        thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      });
    }

    // Vimeo
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id) return make("iframe", `https://player.vimeo.com/video/${id}?autoplay=1`);
    }

    // Rutube
    if (host === "rutube.ru") {
      const id = u.pathname.replace(/\/$/, "").split("/").pop();
      if (id) return make("iframe", `https://rutube.ru/play/embed/${id}`);
    }

    // VK Video  vk.com/video-123_456  or  vk.com/video?z=video-123_456
    if (host === "vk.com") {
      const oid = u.searchParams.get("oid") || "";
      const vid = u.searchParams.get("id") || "";
      const z = u.searchParams.get("z") || "";
      const match = (z || u.pathname).match(/video(-?\d+)_(\d+)/);
      const params = match
        ? `oid=${match[1]}&id=${match[2]}`
        : oid && vid ? `oid=${oid}&id=${vid}` : "";
      if (params) return make("iframe", `https://vk.com/video_ext.php?${params}&autoplay=1`);
    }

    // Dailymotion
    if (host === "dailymotion.com") {
      const id = u.pathname.replace(/\/$/, "").split("/").pop();
      if (id) return make("iframe", `https://www.dailymotion.com/embed/video/${id}?autoplay=1`);
    }

    // TikTok — portrait 9:16, no autoplay support
    if (host === "tiktok.com") {
      const id = u.pathname.match(/\/video\/(\d+)/)?.[1];
      if (id) return make("iframe", `https://www.tiktok.com/embed/v2/${id}`, {
        aspectRatio: "9/16",
        autoPlay: false,
      });
    }

    // Instagram — iframe is blocked by X-Frame-Options; show a link card instead
    if (host === "instagram.com") {
      const match = u.pathname.match(/^\/(p|reel|tv)\/([\w-]+)/);
      if (match) {
        const isReel = match[1] === "reel" || match[1] === "tv";
        return {
          type: "social-link",
          src: url,
          originalUrl: url,
          platform: "instagram",
          aspectRatio: isReel ? "9/16" : "1/1",
          thumbnail: null,
          autoPlay: false,
        };
      }
    }
  } catch {
    // fall through
  }

  // Unknown URL → try embedding as-is
  return make("iframe", url);
}
