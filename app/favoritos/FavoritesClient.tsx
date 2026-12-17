"use client";

import Link from "next/link";
import { LuArrowRight, LuHeart } from "react-icons/lu";

import { useDemo } from "@/app/components/pet/DemoProvider";
import ListingCard from "@/app/components/pet/ListingCard";
import useScrollToTop from "@/app/hooks/useScrollToTop";

const FavoritesClient = () => {
  useScrollToTop();
  const { allListings, favorites, ready } = useDemo();

  const saved = favorites
    .map((id) => allListings.find((listing) => listing.id === id))
    .filter((listing): listing is NonNullable<typeof listing> =>
      Boolean(listing),
    );

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-4 pt-8 sm:px-8 md:pt-12 lg:px-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
            Sua lista de desejos
          </p>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
            Seus favoritos
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {ready && saved.length > 0
              ? `${saved.length} ${
                  saved.length === 1 ? "lugar guardado" : "lugares guardados"
                } para o próximo destino do seu pet.`
              : "Toque no coração de um lugar para guardar aqui e comparar depois."}
          </p>
        </div>
        <Link
          href="/#resultados"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35 sm:self-auto"
        >
          Explorar mais lugares
          <LuArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {!ready ? (
        <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="aspect-[4/3] animate-pulse rounded-2xl bg-sand"
            />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-9 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuHeart size={28} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold tracking-[-0.02em] text-ink">
            Nenhum favorito por aqui ainda
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Enquanto você explora, toque no coração dos lugares que combinam com
            o seu pet. Eles ficam guardados neste navegador.
          </p>
          <Link
            href="/#resultados"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            Encontrar um lugar
            <LuArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {saved.map((listing) => (
            <ListingCard key={listing.id} data={listing} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesClient;
