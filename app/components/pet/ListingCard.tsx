"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  LuChevronLeft,
  LuChevronRight,
  LuStar,
} from "react-icons/lu";

import { SERVICE_META, listingHref, type PetListing } from "./data";
import { brl } from "./format";
import HeartButton from "./HeartButton";

interface ListingCardProps {
  data: PetListing;
}

const ListingCard: React.FC<ListingCardProps> = ({ data }) => {
  const images = data.images.length > 0 ? data.images : ["/images/pet/hero.jpg"];
  const [index, setIndex] = useState(0);
  const meta = SERVICE_META[data.service];
  const ServiceIcon = meta.icon;
  const unit = data.priceUnit;

  const goTo = (direction: 1 | -1) => {
    setIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <article className="group relative col-span-1">
      <Link
        href={listingHref(data.id)}
        aria-label={`Ver ${data.title}`}
        className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-4"
      />

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sand">
        {images.map((src, imageIndex) => (
          <Image
            key={`${src}-${imageIndex}`}
            src={src}
            alt={
              imageIndex === 0
                ? `${data.title} — foto principal`
                : `${data.title} — foto ${imageIndex + 1}`
            }
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover transition-all duration-500 group-hover:scale-[1.035] ${
              imageIndex === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink/25 to-transparent" />

        <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink shadow-sm">
          <ServiceIcon size={13} strokeWidth={2.4} aria-hidden="true" />
          {meta.label}
        </span>

        <div className="absolute right-3 top-3 z-20">
          <HeartButton listingId={data.id} listingTitle={data.title} />
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                goTo(-1);
              }}
              className="absolute left-3 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:scale-105 hover:bg-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <LuChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Próxima foto"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                goTo(1);
              }}
              className="absolute right-3 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:scale-105 hover:bg-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <LuChevronRight size={18} aria-hidden="true" />
            </button>
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
              {images.map((src, imageIndex) => (
                <button
                  key={`${src}-dot-${imageIndex}`}
                  type="button"
                  aria-label={`Ver foto ${imageIndex + 1}`}
                  aria-current={imageIndex === index}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setIndex(imageIndex);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    imageIndex === index
                      ? "w-4 bg-white"
                      : "w-1.5 bg-white/65 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="pt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-extrabold leading-snug text-ink transition group-hover:text-coral">
            {data.title}
          </h3>
          {data.reviewCount > 0 ? (
            <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-ink">
              <LuStar
                size={13}
                fill="currentColor"
                strokeWidth={0}
                aria-hidden="true"
              />
              {data.rating.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          ) : (
            <span className="mt-0.5 shrink-0 rounded-full bg-sage px-2 py-0.5 text-[11px] font-extrabold text-moss">
              Novo
            </span>
          )}
        </div>

        <p className="mt-0.5 truncate text-[13px] text-muted">
          {data.neighborhood}, {data.city} · {data.state}
        </p>

        <p className="mt-1.5 text-[15px] leading-none text-ink">
          <span className="font-extrabold">{brl(data.price)}</span>{" "}
          <span className="font-medium text-muted">/ {unit}</span>
        </p>
      </div>
    </article>
  );
};

export default ListingCard;
