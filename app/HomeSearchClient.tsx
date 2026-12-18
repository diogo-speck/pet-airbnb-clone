"use client";

import { useSearchParams } from "next/navigation";

import HomeClient from "./components/pet/HomeClient";
import { CATEGORIES, type CategoryKey } from "./components/pet/data";
import { formatDateParam, parseDateValue } from "./components/pet/format";

/**
 * Reads the home filters from the URL in the browser so the page can be
 * exported statically (no server-side searchParams).
 */
export default function HomeSearchClient() {
  const params = useSearchParams() ?? new URLSearchParams();

  const rawCategory = params.get("cat") ?? undefined;
  const cat: CategoryKey = CATEGORIES.some((item) => item.key === rawCategory)
    ? (rawCategory as CategoryKey)
    : "todos";

  const rawPets = Number(params.get("pets") ?? undefined);
  const pets =
    Number.isFinite(rawPets) && rawPets >= 1
      ? Math.min(6, Math.trunc(rawPets))
      : undefined;

  const start = formatDateParam(params.get("start") ?? undefined);
  const end = formatDateParam(params.get("end") ?? undefined);
  const startDate = parseDateValue(start);
  const endDate = parseDateValue(end);
  const validDates = Boolean(startDate && endDate && endDate >= startDate);

  return (
    <HomeClient
      q={params.get("q") ?? ""}
      cat={cat}
      start={validDates ? start : undefined}
      end={validDates ? end : undefined}
      pets={pets}
    />
  );
}
