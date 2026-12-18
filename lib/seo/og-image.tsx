import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getImageUrl, isStored } from "@/lib/data/images";
import type { ProductImage } from "@/lib/data/types";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/jpeg";

const root = process.cwd();
const toDataUri = (data: Buffer, type: string) => `data:image/${type};base64,${data.toString("base64")}`;

const loadAssets = async () => {
  const [archivo, mono, logo, symbol] = await Promise.all([
    readFile(join(root, "assets/fonts/Archivo-SemiExpanded-SemiBold.ttf")),
    readFile(join(root, "assets/fonts/IBMPlexMono-Medium.ttf")),
    readFile(join(root, "assets/og/logo-gold.png")),
    readFile(join(root, "assets/og/symbol-white.png")),
  ]);
  return { archivo, mono, logo: toDataUri(logo, "png"), symbol: toDataUri(symbol, "png") };
};
let assets: ReturnType<typeof loadAssets> | undefined;

/** The image renderer cannot read WebP, so photos are converted first. */
async function loadPhoto(image: ProductImage): Promise<string> {
  const file = isStored(image.path)
    ? Buffer.from(await (await fetch(getImageUrl(image.path, 600))).arrayBuffer())
    : await readFile(join(root, "public/products", image.path));
  const jpeg = await sharp(file)
    .resize(560, 630, image.fit === "cover" ? { fit: "cover" } : { fit: "contain", background: "#ffffff" })
    .jpeg({ quality: 88 })
    .toBuffer();
  return toDataUri(jpeg, "jpeg");
}

interface OgImageInput {
  title: string;
  kicker: string;
  image?: ProductImage | null;
}

/** 1200 x 630 JPEG, well under the 300 KB that WhatsApp accepts. */
export async function renderOgImage({ title, kicker, image }: OgImageInput): Promise<Response> {
  const { archivo, mono, logo, symbol } = await (assets ??= loadAssets());
  // A missing photo should not cost the whole preview.
  const photo = image ? await loadPhoto(image).catch(() => null) : null;
  const titleSize = title.length > 42 ? 50 : title.length > 24 ? 60 : 72;

  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0a0a0a", color: "#ffffff", fontFamily: "Archivo" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, padding: "60px 40px 56px 64px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={310} height={110} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ width: 72, height: 4, background: "#f6d413", marginBottom: 28 }} />
            <div style={{ fontSize: titleSize, lineHeight: 1.06, letterSpacing: "-0.02em" }}>{title}</div>
            <div style={{ marginTop: 22, fontFamily: "Mono", fontSize: 24, lineHeight: 1.35, color: "#a19e95" }}>{kicker}</div>
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", width: 560, height: 630, overflow: "hidden", background: photo ? "#ffffff" : "#141414" }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} width={560} height={630} alt="" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={symbol} width={1130} height={400} alt="" style={{ position: "absolute", left: -190, top: 115, opacity: 0.32 }} />
          )}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Archivo", data: archivo, weight: 600, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": ogContentType, "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
