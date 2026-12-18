import TripsClient from "./TripsClient";

export const metadata = {
  title: "Agenda da Matilha | Colo",
  description:
    "Veja e gerencie as reservas do seu pet no Colo, com Plano B, link para a família e diário da estadia.",
};

const TripsPage = () => {
  return <TripsClient />;
};

export default TripsPage;
