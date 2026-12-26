import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Nunito } from "next/font/google";
import { Toaster } from "react-hot-toast";

import AuthModal from "./components/pet/AuthModal";
import HostModal from "./components/pet/HostModal";
import BackToTop from "./components/pet/BackToTop";
import { DemoProvider } from "./components/pet/DemoProvider";
import PetFooter from "./components/pet/Footer";
import MobileBottomNav from "./components/pet/MobileBottomNav";
import PetNavbar from "./components/pet/Navbar";
import ListingSheet from "./components/pet/ListingSheet";
import SwipeTabs from "./components/pet/SwipeTabs";
import Tutorial from "./components/pet/Tutorial";
import { THEME_BOOT_SCRIPT } from "./components/pet/preferences";
import SearchModal from "./components/pet/SearchModal";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});


// viewportFit cover: as barras usam env(safe-area-inset-*) de verdade
// no APK — inferior sem ficar atrás dos gestos, superior (header/main/
// toasts/modais) sem ficar sob o relógio/ícones da barra de status.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "HospedaPet | Hospedagem pet com cara de casa",
  icons: {
    // SVG da pata (mesma forma do header); PNGs são gerados por
    // scripts/gerar-icone.py para o APK/PWA quando necessário.
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
  },
  manifest: "/manifest.webmanifest",
  description:
    "Encontre anfitriões verificados para hospedar, cuidar e passear com o seu pet. Toca Sênior, Território Exótico e Santuário 1x1 no HospedaPet.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
        lang="pt-BR"
        suppressHydrationWarning
        className={`${nunito.variable} ${fraunces.variable}`}
      >
        <head>
          {/* Tema (alto contraste) aplicado antes da primeira pintura,
              sem piscar claro -> escuro ao abrir. */}
          <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        </head>
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-[calc(1rem+env(safe-area-inset-top))] focus:z-[70] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-extrabold focus:text-cream"
        >
          Pular para o conteúdo
        </a>
        <DemoProvider>
          <Toaster
            position="top-center"
            containerStyle={{ top: "calc(0.5rem + env(safe-area-inset-top))" }}
            toastOptions={{
              style: {
                borderRadius: "14px",
                background: "#22302a",
                color: "#fbf7f0",
                fontSize: "14px",
                fontWeight: 700,
              },
              success: {
                iconTheme: { primary: "#f4c15b", secondary: "#22302a" },
              },
            }}
          />
          <Suspense fallback={null}>
            <SearchModal />
          </Suspense>
          <HostModal />
          <AuthModal />
          <Suspense fallback={null}>
            <PetNavbar />
          </Suspense>
          <main
            id="conteudo"
            tabIndex={-1}
            className="min-h-[70vh] pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-[calc(72px+env(safe-area-inset-top))] outline-none lg:pb-0"
          >
            <SwipeTabs>{children}</SwipeTabs>
          </main>
          <ListingSheet />
          <Tutorial />
          <PetFooter />
          <MobileBottomNav />
          <BackToTop />
        </DemoProvider>
      </body>
    </html>
  );
}
