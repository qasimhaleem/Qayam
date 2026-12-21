import Image from "next/image";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  quality?: number;
}

/**
 * Official next/image wrapper that delivers AVIF/WebP resized assets for all local
 * and Cloudinary/HTTPS photos while safely handling inline base64 fallback strings.
 */
export default function SmartImage({
  src,
  alt,
  fill = true,
  width,
  height,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  priority = false,
  className = "",
  quality = 78,
}: SmartImageProps) {
  const safeSrc = src || "/images/hero-peshawar.jpg";
  const isInlineData = safeSrc.startsWith("data:");

  if (fill) {
    return (
      <Image
        src={safeSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={quality}
        unoptimized={isInlineData}
        className={className}
      />
    );
  }

  return (
    <Image
      src={safeSrc}
      alt={alt}
      width={width || 400}
      height={height || 300}
      sizes={sizes}
      priority={priority}
      quality={quality}
      unoptimized={isInlineData}
      className={className}
    />
  );
}
