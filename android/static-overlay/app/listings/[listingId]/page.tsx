import { Suspense } from "react";

import { PET_LISTINGS } from "@/app/components/pet/data";

import LocalListingClient from "./LocalListingClient";
import PetListingClient from "./PetListingClient";

interface IParams {
  listingId?: string;
}

/** Seed listings get a page each; "local" serves browser-published ones. */
export function generateStaticParams() {
  return [
    ...PET_LISTINGS.map((listing) => ({ listingId: listing.id })),
    { listingId: "local" },
  ];
}

const ListingPage = async ({ params }: { params: Promise<IParams> }) => {
  const { listingId } = await params;

  if (listingId === "local") {
    return (
      <Suspense fallback={null}>
        <LocalListingClient />
      </Suspense>
    );
  }

  return <PetListingClient listingId={listingId ?? ""} />;
};

export default ListingPage;
