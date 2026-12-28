import Image from "next/image";
import Logo from "@/components/Logo";
import { getImageUrl } from "@/lib/images";

type ProductImageProps = {
  path?: string;
  alt: string;
  // How wide the photo is on screen, so phones download a smaller one
  sizes: string;
  logoClassName: string;
  priority?: boolean;
};

// Fills its box, which must be "relative". Shows the logo when there is no photo.
export default function ProductImage({
  path,
  alt,
  sizes,
  logoClassName,
  priority,
}: ProductImageProps) {
  if (!path) return <Logo className={`text-brand/30 ${logoClassName}`} />;

  return (
    <Image
      src={getImageUrl(path)}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      className="object-cover"
    />
  );
}
