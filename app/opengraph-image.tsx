import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = "Tejas Thind: Management Engineering at the University of Waterloo, joining Vercel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same shadow as the home page intro, so the text sits on the sky the same way.
const TEXT_SHADOW = "0 0 16px rgba(10,22,44,0.55), 0 1px 2px rgba(10,22,44,0.35)";

// Share card for the home page: a still of the landing page's mountain scene
// (rendered from components/ink-mountains.tsx by scripts/render-og-scene.cjs)
// with the name above the sun, in the site's own fonts.
export default async function Image() {
  const assets = join(process.cwd(), "app/og-assets");
  const [scene, newsreaderItalic, instrumentSans] = await Promise.all([
    readFile(join(assets, "scene.jpg")),
    readFile(join(assets, "newsreader-latin-500-italic.woff")),
    readFile(join(assets, "instrument-sans-latin-400-normal.woff")),
  ]);
  const sceneSrc = `data:image/jpeg;base64,${scene.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sceneSrc} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} alt="" />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 58,
            color: "#ffffff",
            textShadow: TEXT_SHADOW,
          }}
        >
          <div style={{ fontFamily: "Newsreader", fontStyle: "italic", fontSize: 96, letterSpacing: -2, lineHeight: 1.05 }}>
            {SITE_NAME}
          </div>
          <div style={{ fontFamily: "Instrument Sans", marginTop: 20, fontSize: 34 }}>
            Management Engineering + AI at the University of Waterloo
          </div>
          <div style={{ fontFamily: "Instrument Sans", marginTop: 8, fontSize: 30, opacity: 0.88 }}>
            Joining Vercel as a software engineer intern
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Newsreader", data: newsreaderItalic, style: "italic", weight: 500 },
        { name: "Instrument Sans", data: instrumentSans, style: "normal", weight: 400 },
      ],
    },
  );
}
