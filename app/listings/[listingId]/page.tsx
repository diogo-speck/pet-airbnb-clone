import { Suspense } from "react";

import { PET_LISTINGS } from "@/app/components/pet/data";
import LocalListingClient from "./LocalListingClient";
import PetListingClient from "./PetListingClient";

interface IParams {
  listingId?: string;
}

/** Pre-render the known listings plus the generic browser-created route. */
export function generateStaticParams() {
  return [
    ...PET_LISTINGS.map((listing) => ({ listingId: listing.id })),
    { listingId: "local" },
  ];
}

export const dynamicParams = false;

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
