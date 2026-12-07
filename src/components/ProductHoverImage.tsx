import { useEffect, useRef, useState } from "react";
import { studioCutout } from "@/lib/image-enhance";

/** images[0] is the model wearing the piece. images[1] is the cloth alone. */
const ProductHoverImage = ({
  images,
  alt,
  className = "",
  objectClassName = "",
  showGarment = false,
  isolate = false,
}: {
  images: string[];
  alt: string;
  className?: string;
  objectClassName?: string;
  /** Force the garment / studio view (Meshki “hide model”). */
  showGarment?: boolean;
  /** When there is no second photo, isolate the look onto cream. */
  isolate?: boolean;
}) => {
  const worn = images.find(Boolean) ?? "";
  const explicitGarment = images.find((src) => src && src !== worn) ?? "";
  const [cutout, setCutout] = useState<string>("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (explicitGarment || !isolate || !worn) return;
    const el = wrapRef.current;
    if (!el) return;

    let cancelled = false;
    const run = () => {
      studioCutout(worn)
        .then((url) => {
          if (!cancelled) setCutout(url);
        })
        .catch(() => {
          /* keep the on-body photo */
        });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { rootMargin: "160px" }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [worn, explicitGarment, isolate]);

  const garment = explicitGarment || cutout;

  if (!worn) {
    return <div className={`bg-[#f4efe8] ${className}`} />;
  }

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-[#f4efe8] ${className}`}>
      <img
        src={worn}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover object-center ${objectClassName} transition-opacity duration-500 ease-out ${
          showGarment && garment ? "opacity-0" : "opacity-100"
        }`}
        loading="lazy"
      />
      {garment ? (
        <img
          src={garment}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ease-out ${
            showGarment ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}
    </div>
  );
};

export default ProductHoverImage;
