import { isPhoto, picSrc } from "@/lib/pics";

type Props = { img: string; alt: string; sizes?: string; className?: string; eager?: boolean };

/** A piece on a clear background, or a photo of one. Every size is made ahead of time, so nothing is resized on request. */
export function Pic({ img, alt, sizes = "(max-width: 720px) 42vw, 300px", className, eager }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img
      src={picSrc(img, "large")}
      srcSet={img.startsWith("https://") ? `${picSrc(img, "small")} 480w, ${picSrc(img, "large")} 1200w` : `/pieces/small/${img}.webp 320w, /pieces/medium/${img}.webp 480w, /pieces/${img}.webp 720w`}
      sizes={sizes}
      width={720}
      height={720}
      alt={alt}
      className={[className, isPhoto(img) && "photo"].filter(Boolean).join(" ") || undefined}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}
