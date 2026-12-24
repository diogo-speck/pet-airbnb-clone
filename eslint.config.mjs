import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "out/**",
      ".android-build/**",
      "coverage/**",
      "node_modules/**",
      "next-env.d.ts",
      // App Android (Capacitor) e ferramentas locais de build.
      "android/**",
      ".tooling/**",
      // Legacy code isolated from the static Space build.
      "app/actions/**",
      "app/components/Avatar.tsx",
      "app/components/Button.tsx",
      "app/components/CategoryBox.tsx",
      "app/components/ClientOnly.tsx",
      "app/components/Container.tsx",
      "app/components/EmptyState.tsx",
      "app/components/Heading.tsx",
      "app/components/HeartButton.tsx",
      "app/components/Inputs/**",
      "app/components/Loader.tsx",
      "app/components/Map.tsx",
      "app/components/listings/**",
      "app/components/modals/**",
      "app/components/navbar/**",
      "app/favorites/FavoritesClient.tsx",
      "app/hooks/useCountries.ts",
      "app/hooks/useFavorite.ts",
      "app/hooks/useLoginModal.ts",
      "app/hooks/useRegisterModal.ts",
      "app/hooks/useRentModal.ts",
      "app/hooks/useSearchModal.ts",
      "app/libs/**",
      "app/listings/[listingId]/ListingClient.tsx",
      "app/properties/PropertiesClient.tsx",
      "app/reservations/ReservationsClient.tsx",
      "app/trips/TripsClient.tsx",
      "app/viagens/TripsClient.tsx",
      "pages/**",
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypeScript,
];

export default eslintConfig;
