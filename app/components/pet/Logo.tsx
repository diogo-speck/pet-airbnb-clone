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
      aria-label="Colo — página inicial"
      className="inline-flex shrink-0 items-center gap-2.5"
    >
      <span
        className={`grid h-10 w-10 place-items-center rounded-full ${
          light ? "bg-cream text-coral" : "bg-coral text-white"
        }`}
      >
        <LuPawPrint size={21} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span
        className={`font-display text-[30px] font-semibold leading-none tracking-[-0.045em] ${
          light ? "text-cream" : "text-ink"
        }`}
      >
        colo<span className={light ? "text-sun" : "text-coral"}>.</span>
      </span>
    </Link>
  );
};

export default Logo;
