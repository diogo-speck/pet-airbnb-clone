import HomeClient from "./components/pet/HomeClient";
import {
  CATEGORIES,
  type CategoryKey,
} from "./components/pet/data";
import {
  formatDateParam,
  parseDateValue,
} from "./components/pet/format";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const Home = async ({ searchParams }: HomeProps) => {
  const params = (await searchParams) ?? {};

  const rawCategory = first(params.cat);
  const cat: CategoryKey = CATEGORIES.some((item) => item.key === rawCategory)
    ? (rawCategory as CategoryKey)
    : "todos";

  const rawPets = Number(first(params.pets));
  const pets =
    Number.isFinite(rawPets) && rawPets >= 1
      ? Math.min(6, Math.trunc(rawPets))
      : undefined;

  const start = formatDateParam(first(params.start));
  const end = formatDateParam(first(params.end));
  const startDate = parseDateValue(start);
  const endDate = parseDateValue(end);
  const validDates = Boolean(startDate && endDate && endDate >= startDate);

  return (
    <HomeClient
      q={first(params.q) ?? ""}
      cat={cat}
      start={validDates ? start : undefined}
      end={validDates ? end : undefined}
      pets={pets}
    />
  );
};

export default Home;
