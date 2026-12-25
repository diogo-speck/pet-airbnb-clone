import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Range } from "react-date-range";

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export const brl = (value: number) => brlFormatter.format(value);

/**
 * Price with its unit, e.g. "R$ 100 passeio" (space only, no slash —
 * Diogo's call, 25/12/2026). The unit may arrive with a leading slash
 * from older rows ("/noite"); normalize it so the label never renders
 * glued ("R$ 100passeio").
 */
export function priceLabel(value: number, unit: string) {
  const cleanUnit = unit.trim().replace(/^\/+\s*/, "");
  return cleanUnit ? `${brl(value)} ${cleanUnit}` : brl(value);
}

/** Service fee shown in the demo checkout. */
export const SERVICE_FEE_RATE = 0.1;

export function atNoon(base: Date, days = 0) {
  const date = addDays(base, days);
  date.setHours(12, 0, 0, 0);
  return date;
}

export function todayNoon() {
  return atNoon(new Date());
}

/** A pleasant three-night stay, one week from today. */
export function defaultRange(): Range {
  const base = todayNoon();
  return {
    startDate: atNoon(base, 7),
    endDate: atNoon(base, 10),
    key: "selection",
  };
}

/** Whole nights (or days) between two dates. Same-day bookings count as one. */
export function billableUnits(start?: Date | null, end?: Date | null) {
  if (!start || !end) {
    return 0;
  }

  if (!isValid(start) || !isValid(end) || end < start) {
    return 0;
  }

  return Math.max(1, differenceInCalendarDays(end, start));
}

/** URL-friendly local date, e.g. 2026-12-23. */
export function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

/** Accepts both date keys and full ISO strings. */
export function parseDateValue(value?: string | null): Date | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
}

export function formatDateParam(value?: string | null) {
  const date = parseDateValue(value);
  return date ? toDateKey(date) : undefined;
}

function monthDay(date: Date) {
  return format(date, "d 'de' MMM", { locale: ptBR }).replace(".", "");
}

/** Compact label for the header search pill, e.g. "23–26 de dez". */
export function formatRangeShort(start?: Date | null, end?: Date | null) {
  if (!start || !end || !isValid(start) || !isValid(end)) {
    return "Qualquer data";
  }

  const sameMonth = format(start, "yyyy-MM") === format(end, "yyyy-MM");
  const sameYear = format(start, "yyyy") === format(end, "yyyy");

  if (sameMonth) {
    return `${format(start, "d")}–${monthDay(end)}`;
  }

  if (sameYear) {
    return `${monthDay(start)} – ${monthDay(end)}`;
  }

  return `${monthDay(start)} ${format(start, "yyyy")} – ${monthDay(end)} ${format(end, "yyyy")}`;
}

/** Longer label for trips, e.g. "3–6 de janeiro de 2027". */
export function formatRangeLong(start?: Date | null, end?: Date | null) {
  if (!start || !end || !isValid(start) || !isValid(end)) {
    return "Datas a combinar";
  }

  const sameMonth = format(start, "yyyy-MM") === format(end, "yyyy-MM");

  if (sameMonth) {
    return `${format(start, "d")}–${format(end, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
  }

  return `${format(start, "d 'de' MMM 'de' yyyy", { locale: ptBR })} – ${format(end, "d 'de' MMM 'de' yyyy", { locale: ptBR })}`;
}

/** Short date for reviews, e.g. "12 de novembro de 2026". */
export function formatReviewDate(date: Date) {
  return format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
}

/** Friendly day label for Meet & Greet dates, e.g. "Sexta-feira, 19 de dezembro". */
export function formatDayKey(value: string) {
  const date = parseDateValue(value);

  if (!date) {
    return "Data a combinar";
  }

  const label = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function dayStart(date: Date) {
  return startOfDay(date).getTime();
}

/** Inclusive overlap check, matching how blocked dates are drawn. */
export function datesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
) {
  return dayStart(aStart) <= dayStart(bEnd) && dayStart(bStart) <= dayStart(aEnd);
}

export function expandDisabledDates(
  blocks: { listingId: string; startDate: Date; endDate: Date }[],
  listingId: string,
) {
  const dates: Date[] = [];

  blocks
    .filter((block) => block.listingId === listingId)
    .forEach((block) => {
      dates.push(
        ...eachDayOfInterval({ start: block.startDate, end: block.endDate }),
      );
    });

  return dates;
}

export function unitLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
