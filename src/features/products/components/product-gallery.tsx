"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { ProductImageDTO } from "@/features/products/types";

/** Image gallery with thumbnails and hover-to-zoom on the main image. */
export function ProductGallery({ images, name }: { images: ProductImageDTO[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frameRef = useRef<HTMLDivElement>(null);

  const list = images.length ? images : [{ url: "", alt: name }];
  const current = list[active];

  function onMove(e: React.MouseEvent) {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  }

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row">
      {/* Thumbnails */}
      {list.length > 1 && (
        <div className="flex gap-3 sm:flex-col">
          {list.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "relative size-16 overflow-hidden rounded-md border bg-muted transition",
                i === active ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "opacity-70 hover:opacity-100",
              )}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
            >
              {img.url && (
                <Image src={img.url} alt={img.alt ?? name} fill sizes="64px" className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main image */}
      <div
        ref={frameRef}
        className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-xl bg-muted"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
      >
        {current.url ? (
          <Image
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            style={{ transformOrigin: origin }}
            className={cn("object-cover transition-transform duration-200", zoom && "scale-150")}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>
        )}
      </div>
    </div>
  );
}
