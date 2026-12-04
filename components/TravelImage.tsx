import Image from "next/image";

type TravelImageProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  objectPosition?: string;
};

export default function TravelImage({
  src,
  alt,
  className = "",
  sizes = "(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 1180px",
  priority = false,
  objectPosition = "center"
}: TravelImageProps) {
  return (
    <div className={["travel-image", className].filter(Boolean).join(" ")}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} quality={75}
        style={{ objectFit: "cover", objectPosition }} />
    </div>
  );
}
