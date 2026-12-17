import TripsClient from "./TripsClient";

export const metadata = {
  title: "Minhas reservas | Colo",
  description: "Veja e gerencie as reservas do seu pet no Colo.",
};

const TripsPage = () => {
  return <TripsClient />;
};

export default TripsPage;
