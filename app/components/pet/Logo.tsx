"use client";

import Link from "next/link";
import { LuPawPrint } from "react-icons/lu";

interface LogoProps {
  light?: boolean;
  onClick?: () => void;
}

const Logo: React.FC<LogoProps> = ({ light = false, onClick }) => {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="HospedaPet — página inicial"
      className="inline-flex shrink-0 items-center gap-2 sm:gap-2.5"
    >
      <span
        className={`grid h-9 w-9 place-items-center rounded-full sm:h-10 sm:w-10 ${
          light ? "bg-cream text-coral" : "bg-coral text-white"
        }`}
      >
        <LuPawPrint size={21} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span
        className={`font-display text-[22px] font-semibold leading-none tracking-[-0.05em] sm:text-[27px] ${
          light ? "text-cream" : "text-ink"
        }`}
      >
        HospedaPet<span className={light ? "text-sun" : "text-coral"}>.</span>
      </span>
    </Link>
  );
};

export default Logo;
