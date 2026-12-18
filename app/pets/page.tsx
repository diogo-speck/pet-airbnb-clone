import PetsClient from "./PetsClient";

export const metadata = {
  title: "Meus pets | HospedaPet",
  description:
    "Cadastre os perfis dos seus pets para encontrar anfitriões que combinam com eles.",
};

const PetsPage = () => {
  return <PetsClient />;
};

export default PetsPage;
