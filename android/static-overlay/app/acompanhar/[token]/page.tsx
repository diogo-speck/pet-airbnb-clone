import { Suspense } from "react";

import TrackClient from "./TrackClient";

/** Static export: the share token travels in the query (?token=...). */
export function generateStaticParams() {
  return [{ token: "local" }];
}

export const metadata = {
  title: "Acompanhar estadia | HospedaPet",
  description: "Acompanhe a estadia do seu pet pelo HospedaPet.",
};

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackClient />
    </Suspense>
  );
}
