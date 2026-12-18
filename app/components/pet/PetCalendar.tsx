"use client";

import type { Locale } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  DateRange,
  type Range,
  type RangeKeyDict,
} from "react-date-range";

import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

interface PetCalendarProps {
  value: Range;
  onChange: (range: Range) => void;
  disabledDates?: Date[];
  minDate?: Date;
  className?: string;
}

const PetCalendar: React.FC<PetCalendarProps> = ({
  value,
  onChange,
  disabledDates = [],
  minDate,
  className = "",
}) => {
  return (
    <div className={`pet-calendar ${className}`}>
      <DateRange
        ranges={[value]}
        rangeColors={["#c9472f"]}
        onChange={(item: RangeKeyDict) => onChange(item.selection)}
        locale={ptBR as unknown as Locale}
        minDate={minDate ?? new Date()}
        months={1}
        direction="vertical"
        showDateDisplay={false}
        showMonthAndYearPickers={false}
        moveRangeOnFirstSelection={false}
        editableDateInputs={false}
        weekStartsOn={0}
        disabledDates={disabledDates}
      />
    </div>
  );
};

export default PetCalendar;
