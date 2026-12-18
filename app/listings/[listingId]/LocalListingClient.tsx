"use client";

import { useSearchParams } from "next/navigation";

import PetListingClient from "./PetListingClient";

/** Detail for a listing created in the browser; its id travels in the query. */
export default function LocalListingClient() {
  const params = useSearchParams() ?? new URLSearchParams();
  return <PetListingClient listingId={params.get("id") ?? ""} />;
}
