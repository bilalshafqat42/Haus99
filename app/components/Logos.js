import Image from "next/image";

// The logos come from the panel (The developers), defaulting to the files in
// public/brand. width/height only reserve space; CSS keeps height auto, so a
// replacement logo with different proportions is never stretched.
// SVG logos skip the optimiser (it refuses SVG). Next spots a path ending in
// .svg on its own, but not one with a query string such as logo.svg?v=2.
export const isSvg = (src) => /\.svg(?:[?#]|$)/i.test(src ?? "");

export function RefineLogo({ src, width = 200 }) {
  return (
    <Image src={src} alt="Refine, Shaping Tomorrow" width={width} height={Math.round(width * 0.324)} unoptimized={isSvg(src)} />
  );
}

export function HausenLogo({ src, width = 130 }) {
  return <Image src={src} alt="Hausen Developments" width={width} height={Math.round(width * 0.594)} unoptimized={isSvg(src)} />;
}
