import PetListingClient from "./PetListingClient";

interface IParams {
  listingId?: string;
}

const ListingPage = async ({ params }: { params: Promise<IParams> }) => {
  const { listingId } = await params;

  return <PetListingClient listingId={listingId ?? ""} />;
};

export default ListingPage;
