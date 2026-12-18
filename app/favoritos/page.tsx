import FavoritesClient from "./FavoritesClient";

export const metadata = {
  title: "Seus favoritos | HospedaPet",
  description: "Os lugares que você guardou para o seu pet no HospedaPet.",
};

const FavoritesPage = () => {
  return <FavoritesClient />;
};

export default FavoritesPage;
