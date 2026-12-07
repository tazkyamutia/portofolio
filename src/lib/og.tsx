import "server-only";
import { ImageResponse } from "next/og";
import sharp from "sharp";

/*
  Gambar pratinjau link (og:image) 1200×630 untuk LinkedIn, WhatsApp, X, dll.
  Palet sama dengan mode gelap situs: cokelat tua + rose.
  Font diambil dari Google Fonts saat gambar dibuat (hanya huruf yang dipakai), lalu di-cache Next.
  Kalau gagal (mis. offline), gambar tetap jadi dengan font bawaan.
*/
export const ogSize = { width: 1200, height: 630 };

const C = { bg: "#2a1b1e", ink: "#f6e9e2", muted: "#c9b2ad", accent: "#e4b3b6", line: "rgba(246,233,226,0.16)", burgundy: "#5d3d42" };

async function font(family: string, spec: string, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:${spec}&text=${encodeURIComponent(text)}`, { cache: "force-cache" })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url, { cache: "force-cache" })).arrayBuffer() : null;
  } catch {
    return null;
  }
}

// Foto dikonversi ke JPEG kecil (Satori tidak membaca WebP)
async function photo(src?: string | null) {
  if (!src || !/^https?:\/\//.test(src)) return null;
  try {
    const buf = Buffer.from(await (await fetch(src, { cache: "force-cache" })).arrayBuffer());
    const jpg = await sharp(buf).resize(440, 560, { fit: "cover", position: "top" }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function ogImage({
  eyebrow,
  title,
  lead,
  footer,
  photoUrl,
}: {
  eyebrow: string;
  title: string;
  lead?: string | null;
  footer: string;
  photoUrl?: string | null;
}) {
  // Kata terakhir judul miring dan rose, seperti nama di hero
  const words = title.trim().split(/\s+/);
  const head = words.length > 1 ? words.slice(0, -1).join(" ") : "";
  const tail = words[words.length - 1];
  const serifText = title;
  const monoText = `${eyebrow}${footer}`.toUpperCase();
  const sansText = lead ?? "";

  const [serif, serifItalic, mono, sans, img] = await Promise.all([
    font("Cormorant+Garamond", "wght@600", serifText),
    font("Cormorant+Garamond", "ital,wght@1,600", serifText),
    font("DM+Mono", "wght@400", monoText),
    font("Manrope", "wght@500", sansText),
    photo(photoUrl),
  ]);

  const fonts = [
    serif && { name: "Serif", data: serif, weight: 600 as const, style: "normal" as const },
    serifItalic && { name: "Serif", data: serifItalic, weight: 600 as const, style: "italic" as const },
    mono && { name: "Mono", data: mono, weight: 400 as const, style: "normal" as const },
    sans && { name: "Sans", data: sans, weight: 500 as const, style: "normal" as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 400 | 500 | 600; style: "normal" | "italic" }[];

  // Tanpa foto (halaman proyek) judul boleh lebih besar dan lebar
  const size = img ? (title.length > 22 ? 84 : 104) : title.length > 22 ? 104 : 140;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: `radial-gradient(70% 80% at 92% 0%, ${C.burgundy}, ${C.bg} 70%)`,
          color: C.ink,
          padding: "64px 72px",
          fontFamily: "Sans",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Mono", fontSize: 22, letterSpacing: 4, color: C.muted }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: C.accent }} />
            {eyebrow.toUpperCase()}
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", fontFamily: "Serif", fontSize: size, lineHeight: 0.98, fontWeight: 600 }}>
            {head ? <span>{head}</span> : null}
            <span style={{ fontStyle: "italic", color: C.accent }}>{tail}</span>
          </div>

          {lead ? <div style={{ marginTop: 26, fontSize: 30, lineHeight: 1.35, color: C.muted, maxWidth: img ? 640 : 860 }}>{lead}</div> : null}

          <div
            style={{
              display: "flex",
              marginTop: 44,
              paddingTop: 22,
              borderTop: `1px solid ${C.line}`,
              fontFamily: "Mono",
              fontSize: 20,
              letterSpacing: 3,
              color: C.muted,
            }}
          >
            {footer.toUpperCase()}
          </div>
        </div>

        {img ? (
          <div style={{ display: "flex", marginLeft: 56, alignSelf: "center", transform: "rotate(3deg)" }}>
            <div style={{ display: "flex", padding: 14, paddingBottom: 46, background: C.ink, borderRadius: 6, boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} width={300} height={382} alt="" style={{ objectFit: "cover", borderRadius: 2 }} />
            </div>
          </div>
        ) : null}
      </div>
    ),
    { ...ogSize, fonts: fonts.length ? fonts : undefined }
  );
}
