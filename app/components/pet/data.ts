import { addDays } from "date-fns";
import type { IconType } from "react-icons";
import { datesOverlap } from "./format";
import {
  LuCat,
  LuDog,
  LuDoorOpen,
  LuFootprints,
  LuHouse,
  LuPawPrint,
  LuSun,
  LuTrees,
} from "react-icons/lu";

export type ServiceId = "hospedagem" | "creche" | "passeio" | "visita";
export type CategoryKey =
  | "todos"
  | ServiceId
  | "quintal"
  | "gatos"
  | "grandes";
export type SpeciesId = "caes" | "gatos";
export type PetSizeId = "pequeno" | "medio" | "grande";

export interface Host {
  name: string;
  avatar: string;
  since: number;
  superhost: boolean;
  bio: string;
  responseTime: string;
}

export interface Review {
  id: string;
  author: string;
  pet: string;
  rating: number;
  date: string;
  text: string;
}

export interface PetListing {
  id: string;
  title: string;
  description: string;
  city: string;
  state: string;
  neighborhood: string;
  service: ServiceId;
  services: ServiceId[];
  price: number;
  priceUnit: string;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  images: string[];
  capacity: number;
  species: SpeciesId[];
  petSizes: PetSizeId[];
  onlyCats: boolean;
  yard: boolean;
  amenities: string[];
  host: Host;
  reviews: Review[];
}

export interface DateBlock {
  listingId: string;
  startDate: Date;
  endDate: Date;
}

export const SERVICE_META: Record<
  ServiceId,
  { label: string; preposition: string; unit: string; icon: IconType }
> = {
  hospedagem: {
    label: "Hospedagem",
    preposition: "em",
    unit: "noite",
    icon: LuHouse,
  },
  creche: { label: "Creche", preposition: "em", unit: "diária", icon: LuSun },
  passeio: {
    label: "Passeio",
    preposition: "com",
    unit: "passeio",
    icon: LuFootprints,
  },
  visita: {
    label: "Visita em casa",
    preposition: "com",
    unit: "visita",
    icon: LuDoorOpen,
  },
};

export const CATEGORIES: {
  key: CategoryKey;
  label: string;
  icon: IconType;
}[] = [
  { key: "todos", label: "Todos", icon: LuPawPrint },
  { key: "hospedagem", label: "Hospedagem", icon: LuHouse },
  { key: "creche", label: "Creche", icon: LuSun },
  { key: "passeio", label: "Passeio", icon: LuFootprints },
  { key: "visita", label: "Visita em casa", icon: LuDoorOpen },
  { key: "quintal", label: "Casas com quintal", icon: LuTrees },
  { key: "gatos", label: "Só gatos", icon: LuCat },
  { key: "grandes", label: "Cães grandes", icon: LuDog },
];

export const DESTINATIONS: { city: string; uf: string }[] = [
  { city: "São Paulo", uf: "SP" },
  { city: "Rio de Janeiro", uf: "RJ" },
  { city: "Florianópolis", uf: "SC" },
  { city: "Curitiba", uf: "PR" },
  { city: "Belo Horizonte", uf: "MG" },
  { city: "Salvador", uf: "BA" },
  { city: "Atibaia", uf: "SP" },
];

export const SPECIES_LABEL: Record<SpeciesId, string> = {
  caes: "cães",
  gatos: "gatos",
};

export const SIZE_LABEL: Record<PetSizeId, string> = {
  pequeno: "pequeno",
  medio: "médio",
  grande: "grande",
};

export function matchesCategory(listing: PetListing, category: CategoryKey) {
  switch (category) {
    case "todos":
      return true;
    case "hospedagem":
    case "creche":
    case "passeio":
    case "visita":
      return listing.service === category;
    case "quintal":
      return listing.yard;
    case "gatos":
      return listing.onlyCats;
    case "grandes":
      return listing.petSizes.includes("grande");
  }
}

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const STAY_AMENITIES = [
  "Atualizações diárias com fotos",
  "Área telada e segura",
  "Água e ração sempre à vontade",
  "Cobertor e cantinho só dele",
];

/** Dates already taken by other guests in the demo. */
export function getStaticBlocks(reference = new Date()): DateBlock[] {
  const base = new Date(reference);
  base.setHours(12, 0, 0, 0);

  return [
    {
      listingId: "casa-vila-madalena",
      startDate: addDays(base, 20),
      endDate: addDays(base, 23),
    },
    {
      listingId: "casa-vila-madalena",
      startDate: addDays(base, 41),
      endDate: addDays(base, 45),
    },
    {
      listingId: "casa-praia-florianopolis",
      startDate: addDays(base, 12),
      endDate: addDays(base, 16),
    },
    {
      listingId: "refugio-gatos-pinheiros",
      startDate: addDays(base, 25),
      endDate: addDays(base, 28),
    },
    {
      listingId: "casa-verde-curitiba",
      startDate: addDays(base, 15),
      endDate: addDays(base, 18),
    },
    {
      listingId: "cobertura-gatos-rio",
      startDate: addDays(base, 9),
      endDate: addDays(base, 12),
    },
  ];
}

/** Price of a demo booking, including the service fee. */
export function stayTotal(price: number, nights: number) {
  const subtotal = price * nights;
  const fee = Math.round(subtotal * 0.1);
  return { subtotal, fee, total: subtotal + fee };
}

export const PET_LISTINGS: PetListing[] = [
  {
    id: "casa-vila-madalena",
    title: "Casa com quintal na Vila Madalena",
    description:
      "Uma casa térrea cheia de cantos para cheirar, com quintal cercado, grama de verdade e uma jabuticabeira que faz sombra a tarde inteira. Dentro, sofá liberado, ar-condicionado e uma caminha extra-grande para quem gosta de dormir esticado. Marina é veterinária e cuida pessoalmente de cada rotina: remédio, comida separada e muitas fotos ao longo do dia.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Vila Madalena",
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 149,
    priceUnit: "noite",
    rating: 4.97,
    reviewCount: 86,
    images: [
      "/images/pet/l1.jpg",
      "/images/pet/int1.jpg",
      "/images/pet/house1.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/cat4.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      ...STAY_AMENITIES,
      "Quintal cercado com grama",
      "Ar-condicionado na sala",
      "Medicação oral e tópica",
      "Câmeras nas áreas comuns",
    ],
    host: {
      name: "Marina Costa",
      avatar: "/images/avatars/marina.jpg",
      since: 2021,
      superhost: true,
      bio: "Veterinária de formação e tutora de três resgatados. Em casa, ninguém dorme no chão: todos têm sofá e cobertor.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "madalena-1",
        author: "Mariana Duarte",
        pet: "Thor, golden de 4 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Thor voltou cheiroso, cansado de tanto correr e super mimado. A Marina mandou fotos e vídeos todos os dias. Já reservei a próxima viagem.",
      },
      {
        id: "madalena-2",
        author: "Caio Mendes",
        pet: "Nina, gata SRD de 6 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Achei que a Nina fosse estranhar, mas ela dominou o sofá no primeiro dia. Casa tranquila, telada e com um cheirinho bom de casa de vó.",
      },
      {
        id: "madalena-3",
        author: "Paula Ribeiro",
        pet: "Bento, buldogue de 3 anos",
        rating: 5,
        date: "Setembro de 2026",
        text: "Bento precisa de cuidado com o calor e a Marina foi impecável. Seguiu a rotina direitinho e ainda deixou ele dormir no ar-condicionado.",
      },
    ],
  },
  {
    id: "refugio-gatos-pinheiros",
    title: "Refúgio para gatos em Pinheiros",
    description:
      "Um apartamento silencioso e telado, feito para gatos que gostam de rotina. Tem prateleiras, arranhadores, fonte de água corrente e três janelas com vista para as árvores da rua. Rafael mora sozinho com dois gatos calmos e mantém os hóspedes em ambientes separados na adaptação, com apresentação gradual e muita paciência.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Pinheiros",
    service: "hospedagem",
    services: ["hospedagem", "visita"],
    price: 110,
    priceUnit: "noite",
    rating: 4.98,
    reviewCount: 64,
    images: [
      "/images/pet/l2.jpg",
      "/images/pet/int3.jpg",
      "/images/pet/cat2.jpg",
      "/images/pet/cat3.jpg",
      "/images/pet/int5.jpg",
    ],
    capacity: 2,
    species: ["gatos"],
    petSizes: ["pequeno", "medio"],
    onlyCats: true,
    yard: false,
    amenities: [
      "Ambiente exclusivo para gatos",
      "Telas de proteção em todas as janelas",
      "Fontes de água corrente",
      "Espaços de descanso independentes",
      "Medicação e dieta especial",
      "Atualizações diárias com fotos",
    ],
    host: {
      name: "Rafael Lima",
      avatar: "/images/avatars/rafael.jpg",
      since: 2022,
      superhost: true,
      bio: "Designer e gateiro de carteirinha. Meu apartamento é silencioso, telado e cheio de prateleiras para gatos.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "pinheiros-1",
        author: "Camila Prado",
        pet: "Fred, gato laranja de 7 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Fred é medroso e costuma se esconder nos primeiros dias. O Rafael respeitou o tempo dele e mandou fotos até debaixo da cama. Volto sempre.",
      },
      {
        id: "pinheiros-2",
        author: "Rodrigo Alencar",
        pet: "Olívia e Mila, gatas de 2 e 5 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Apartamento impecável e super seguro. As duas se adaptaram rápido e ficaram super à vontade com as prateleiras.",
      },
      {
        id: "pinheiros-3",
        author: "Tatiane Souza",
        pet: "Jujuba, gata idosa de 13 anos",
        rating: 5,
        date: "Agosto de 2026",
        text: "Jujuba precisa de remédio em horário certinho e o Rafael não errou nenhuma vez. Cuidado de verdade, sem Pressa.",
      },
    ],
  },
  {
    id: "sitio-atibaia",
    title: "Sítio da família em Atibaia",
    description:
      "Um sítio de verdade, a menos de uma hora de São Paulo, com gramado enorme, cercas altas, sombra de mangueira e até uma prainha no lago raso para os cães que amam água. Dona Lúcia recebe poucos pets por vez para que todos tenham atenção. Os hóspedes dormem dentro de casa, com cobertor e ventilador de teto nos dias quentes.",
    city: "Atibaia",
    state: "SP",
    neighborhood: "Jardim dos Pinheiros",
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 229,
    priceUnit: "noite",
    rating: 4.99,
    reviewCount: 54,
    images: [
      "/images/pet/l3.jpg",
      "/images/pet/house4.jpg",
      "/images/pet/dog3.jpg",
      "/images/pet/dogcat.jpg",
      "/images/pet/int1.jpg",
    ],
    capacity: 4,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Gramado amplo e cercado",
      "Lago raso para cães que gostam de água",
      "Dormitório dentro da casa",
      "Comida separada por pet",
      "Medicação e cuidados especiais",
      "Fotos e vídeos todos os dias",
    ],
    host: {
      name: "Lúcia Ferreira",
      avatar: "/images/avatars/lucia.jpg",
      since: 2019,
      superhost: true,
      bio: "Criei três filhos e uns tantos cachorros neste sítio. Aqui pet corre, nada e dorme cansado.",
      responseTime: "Responde em até 3 horas",
    },
    reviews: [
      {
        id: "atibaia-1",
        author: "Eduardo Martins",
        pet: "Zeus, labrador de 5 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Zeus gastou toda a energia correndo atrás da bola e ainda tomou banho de mangueira. A Dona Lúcia é um amor e dá para ver que ama o que faz.",
      },
      {
        id: "atibaia-2",
        author: "Renata Carvalho",
        pet: "Pandora, border collie de 3 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Pandora é muito elétrica e precisava de espaço. Voltou calma, feliz e com as patinhas sujas de terra. Melhor escolha para cachorro aventureiro.",
      },
      {
        id: "atibaia-3",
        author: "Thiago Lemos",
        pet: "Sushi e Temaki, shih tzus de 4 e 6 anos",
        rating: 5,
        date: "Julho de 2026",
        text: "Os dois dormiram a viagem inteira de volta. Sítio lindo, seguro e com cuidado de sobra. Vale cada centavo.",
      },
    ],
  },
  {
    id: "creche-moema",
    title: "Creche em casa em Moema",
    description:
      "Uma creche pequena e cheia de vida para cães e gatos de porte pequeno e médio. Camila trabalha em home office e organiza o dia em ciclos: brincadeira pela manhã, soneca depois do almoço e um passeio curto no fim da tarde. São no máximo três pets por dia, então ninguém fica sem colo.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Moema",
    service: "creche",
    services: ["creche", "hospedagem"],
    price: 119,
    priceUnit: "diária",
    rating: 4.9,
    reviewCount: 73,
    images: [
      "/images/pet/l4.jpg",
      "/images/pet/int3.jpg",
      "/images/pet/int5.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/dogcat.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio"],
    onlyCats: false,
    yard: false,
    amenities: [
      "No máximo 3 pets por dia",
      "Passeio curto no fim da tarde",
      "Soneca em ambiente climatizado",
      "Brinquedos de enriquecimento",
      "Atualizações com fotos",
      "Funciona de segunda a sexta",
    ],
    host: {
      name: "Camila Rocha",
      avatar: "/images/avatars/camila.jpg",
      since: 2023,
      superhost: false,
      bio: "Trabalho em home office e passo o dia com a companhia de pets. A creche funciona de seg a sex, das 7h às 19h.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "moema-1",
        author: "Bruno Tavares",
        pet: "Pipoca, shih tzu de 2 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "A Pipoca chorava quando eu saía e voltava elétrica da creche. Agora dorme a tarde inteira depois de brincar. A Camila é super atenciosa.",
      },
      {
        id: "moema-2",
        author: "Letícia Nunes",
        pet: "Tobby, lhasa de 6 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Gosto muito porque é pouca gente e ela manda foto de tudo. O Tobby voltou cheiroso, mesmo depois de brincar o dia todo.",
      },
      {
        id: "moema-3",
        author: "André Lopes",
        pet: "Amora, gata de 3 anos",
        rating: 4,
        date: "Setembro de 2026",
        text: "A Amora é arisca, mas ficou bem instalada no cantinho dela. A comunicação da Camila é excelente.",
      },
    ],
  },
  {
    id: "casa-praia-florianopolis",
    title: "Casa pé na areia em Florianópolis",
    description:
      "Casa branca a poucos passos da praia, com deck de madeira, quintal fechado e sombra o dia todo. Bruno é surfista e sai para caminhar cedo com os hóspedes; à tarde, o programa é soneca ao som do mar. Os cães dormem dentro de casa e podem tomar banho de mangueira depois do passeio na areia.",
    city: "Florianópolis",
    state: "SC",
    neighborhood: "Jurerê",
    service: "hospedagem",
    services: ["hospedagem"],
    price: 189,
    priceUnit: "noite",
    rating: 4.95,
    reviewCount: 112,
    images: [
      "/images/pet/l5.jpg",
      "/images/pet/beach.jpg",
      "/images/pet/house1.jpg",
      "/images/pet/dog2.jpg",
      "/images/pet/int2.jpg",
    ],
    capacity: 3,
    species: ["caes"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Quintal fechado com deck",
      "Caminhada matinal opcional",
      "Banho de mangueira após a praia",
      "Dormitório climatizado",
      "Kit primeiros socorros",
      "Fotos diárias na praia",
    ],
    host: {
      name: "Bruno Alves",
      avatar: "/images/avatars/bruno.jpg",
      since: 2020,
      superhost: true,
      bio: "Surfista e pai de dois cães. Meu quintal tem sombra, grama e cheiro de mar.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "floripa-1",
        author: "Juliana Pires",
        pet: "Mahalo, vira-lata caramelo de 4 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Mahalo nunca tinha visto o mar e voltou encantado. O Bruno mandou vídeo dele correndo na areia todos os dias. Sonho de viagem.",
      },
      {
        id: "floripa-2",
        author: "Marcos Vinícius",
        pet: "Dora, labradora de 6 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Casa linda, segura e a poucos metros da praia. A Dora voltou com as patas cansadas e super feliz. Já estamos planejando voltar no verão.",
      },
      {
        id: "floripa-3",
        author: "Aline Barros",
        pet: "Chico, french bulldog de 3 anos",
        rating: 5,
        date: "Setembro de 2026",
        text: "Chico não pode pegar sol forte e o Bruno foi super cuidadoso com os horários. Casa fresquinha e anfitrião de confiança.",
      },
    ],
  },
  {
    id: "cobertura-gatos-rio",
    title: "Cobertura para gatos no Rio",
    description:
      "Um apartamento claro e silencioso em Santa Teresa, com vista para o Corcovado e uma varanda totalmente telada. Juliana tem dois gatos idosos e sabe que gato gosta de rotina: os horários de comida são fixos, as caixas de areia ficam longe da comida e cada hóspede ganha seu próprio esconderijo. Ambiente sem cachorros.",
    city: "Rio de Janeiro",
    state: "RJ",
    neighborhood: "Santa Teresa",
    service: "hospedagem",
    services: ["hospedagem"],
    price: 119,
    priceUnit: "noite",
    rating: 4.96,
    reviewCount: 47,
    images: [
      "/images/pet/l6.jpg",
      "/images/pet/cat1.jpg",
      "/images/pet/int2.jpg",
      "/images/pet/cat3.jpg",
      "/images/pet/int4.jpg",
    ],
    capacity: 2,
    species: ["gatos"],
    petSizes: ["pequeno", "medio"],
    onlyCats: true,
    yard: false,
    amenities: [
      "Cobertura telada com vista",
      "Ambiente sem cães",
      "Rotina fixa de alimentação",
      "Caixas de areia individuais",
      "Medicação em horário exato",
      "Fotos e vídeos diários",
    ],
    host: {
      name: "Juliana Martins",
      avatar: "/images/avatars/juliana.jpg",
      since: 2021,
      superhost: true,
      bio: "Jornalista e mãe de dois gatos idosos. Ambiente calmo, telado, com vista para o Corcovado.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "rio-1",
        author: "Felipe Gama",
        pet: "Tom, gato SRD de 5 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Tom é curioso e ia adorar a varanda. A Juliana manteve tudo telado e seguro, além de mandar fotos lindas da vista. Recomendo demais.",
      },
      {
        id: "rio-2",
        author: "Sofia Rezende",
        pet: "Cacau, gata de 9 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Cacau tomou os remédios nos horários certinhos e voltou super tranquila. Apartamento limpo, calmo e cheio de lugar para dormir ao sol.",
      },
      {
        id: "rio-3",
        author: "Bernardo Castro",
        pet: "Pandora, gata de 4 anos",
        rating: 5,
        date: "Agosto de 2026",
        text: "A Juliana entende de gato de um jeito raro. Respeitou o tempo da Pandora e me deixou viajar sem preocupação nenhuma.",
      },
    ],
  },
  {
    id: "casa-verde-curitiba",
    title: "Casa de madeira no Jardim Botânico",
    description:
      "Uma casa de madeira quentinha, com jardim fechado e árvores antigas, a cinco minutos a pé do Jardim Botânico. Felipe e Ana dividem o cuidado: ele cuida das brincadeiras e dos passeios no fim da tarde, ela cuida da comida e das sonecas. Aceitam cães de todos os portes e gatos acostumados com cachorros.",
    city: "Curitiba",
    state: "PR",
    neighborhood: "Jardim Botânico",
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 159,
    priceUnit: "noite",
    rating: 4.96,
    reviewCount: 68,
    images: [
      "/images/pet/l7.jpg",
      "/images/pet/house3.jpg",
      "/images/pet/int3.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/int1.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Jardim fechado com árvores",
      "Passeio no fim da tarde",
      "Sala aquecida nos dias frios",
      "Comida separada por pet",
      "Cobertores extras",
      "Atualizações diárias",
    ],
    host: {
      name: "Felipe Azevedo",
      avatar: "/images/avatars/felipe.jpg",
      since: 2022,
      superhost: true,
      bio: "Professor de história e tutor do Tofu. Casa de madeira com jardim fechado, a 5 min da praça.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "curitiba-1",
        author: "Patrícia Lemos",
        pet: "Tofu, vira-lata de 7 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Tofu é medroso com estranhos e o Felipe teve toda a paciência do mundo. Recebi fotos dele deitado no tapete quentinho todos os dias.",
      },
      {
        id: "curitiba-2",
        author: "Leandro Maia",
        pet: "Meg, pastora alemã de 4 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Jardim grande e seguro para uma cachorra do porte da Meg. Ela voltou super bem e com energia de sobra para gastar em casa.",
      },
      {
        id: "curitiba-3",
        author: "Isabela Franco",
        pet: "Nino, gato de 5 anos",
        rating: 5,
        date: "Agosto de 2026",
        text: "O Nino convive bem com cães e ficou ótimo. A casa é um charme e muito bem cuidada.",
      },
    ],
  },
  {
    id: "creche-savassi",
    title: "Creche e hospedagem no Savassi",
    description:
      "Um estúdio compacto e muito bem organizado no coração do Savassi, pensado para pets de porte pequeno e médio. Renata recebe no máximo três por dia e transforma a sala em um circuito de túneis, tapetes de sniff e brinquedos de morder. Para quem precisa viajar, também oferece hospedagem com a mesma rotina de carinho.",
    city: "Belo Horizonte",
    state: "MG",
    neighborhood: "Savassi",
    service: "creche",
    services: ["creche", "hospedagem"],
    price: 99,
    priceUnit: "diária",
    rating: 4.88,
    reviewCount: 39,
    images: [
      "/images/pet/l8.jpg",
      "/images/pet/int4.jpg",
      "/images/pet/int1.jpg",
      "/images/pet/dogcat.jpg",
      "/images/pet/cat2.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio"],
    onlyCats: false,
    yard: false,
    amenities: [
      "No máximo 3 pets por dia",
      "Tapete de sniff e túneis",
      "Soneca em ambiente calmo",
      "Atualizações com fotos",
      "Funciona de segunda a sábado",
      "Opção de hospedagem",
    ],
    host: {
      name: "Renata Dias",
      avatar: "/images/avatars/renata.jpg",
      since: 2024,
      superhost: false,
      bio: "Publicitária e mãe do Bento. Creche pequena, com no máximo três pets por dia, para dar atenção de verdade.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "savassi-1",
        author: "Lorena Campos",
        pet: "Bento, pug de 4 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Bento é preguiçoso e a Renata respeitou o ritmo dele. Brincou no momento certo e tirou as sonecas dele sem interrupção. Voltou super bem.",
      },
      {
        id: "savassi-2",
        author: "Gustavo Pereira",
        pet: "Luna, spitz alemão de 2 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "A Luna é cheia de energia e voltou exausta. Adorei saber que são poucos pets por dia. Atendimento muito atencioso.",
      },
      {
        id: "savassi-3",
        author: "Débora Assis",
        pet: "Simba, gato de 3 anos",
        rating: 4,
        date: "Setembro de 2026",
        text: "O Simba ficou bem instalado e recebeu todos os cuidados que pedi. Comunicação rápida e transparente.",
      },
    ],
  },
  {
    id: "passeio-ibirapuera",
    title: "Passeios no Ibirapuera com o Pedro",
    description:
      "Passeios individuais de uma hora pelo Parque Ibirapuera e arredores, com foco em sniffari, ritmo do cão e segurança. Pedro é educador canino e busca seu pet em casa, respeitando coleira, peitoral e comandos da família. No fim, você recebe um resumo do passeio com fotos, duração e como o seu cão se comportou.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Vila Mariana",
    service: "passeio",
    services: ["passeio"],
    price: 45,
    priceUnit: "passeio",
    rating: 4.99,
    reviewCount: 203,
    images: [
      "/images/pet/l9.jpg",
      "/images/pet/dog2.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/dogcat.jpg",
      "/images/pet/l3.jpg",
    ],
    capacity: 2,
    species: ["caes"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: false,
    amenities: [
      "Passeio individual de 1 hora",
      "Busca e devolução em casa",
      "Sniffari e enriquecimento",
      "Foto e resumo ao final",
      "Peitoral e coleira próprios",
      "Horários a partir das 6h",
    ],
    host: {
      name: "Pedro Nunes",
      avatar: "/images/avatars/pedro.jpg",
      since: 2018,
      superhost: true,
      bio: "Educador canino há 8 anos. Passeios de 1h com foco em sniffari, ritmo e segurança.",
      responseTime: "Responde em até 30 minutos",
    },
    reviews: [
      {
        id: "ibirapuera-1",
        author: "Carla Menezes",
        pet: "Bolinha, SRD de 8 anos",
        rating: 5,
        date: "Dezembro de 2026",
        text: "O Pedro tem uma calma que faz toda a diferença. O Bolinha é reativo com outros cães e ele soube conduzir o passeio com muita segurança.",
      },
      {
        id: "ibirapuera-2",
        author: "Otávio Ramos",
        pet: "Kiara, husky de 3 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Recebo as fotos do passeio e dá para ver o quanto a Kiara se diverte. Pontual, cuidadoso e apaixonado pelo que faz.",
      },
      {
        id: "ibirapuera-3",
        author: "Natália Braga",
        pet: "Jujuba, maltês de 2 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "A Jujuba é pequenininha e volta sempre segura e feliz. O resumo do passeio é um carinho à parte.",
      },
    ],
  },
  {
    id: "visitas-com-bia",
    title: "Visitas em casa com a Bia",
    description:
      "Para pets que ficam melhor no próprio território, Bia vai até a sua casa uma ou duas vezes por dia. Ela segue a rotina combinada à risca: comida, água, remédios, limpeza da caixa de areia, brincadeira e companhia. Cada visita dura cerca de uma hora e você recebe um relatório com fotos e recadinhos.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Perdizes",
    service: "visita",
    services: ["visita"],
    price: 69,
    priceUnit: "visita",
    rating: 4.98,
    reviewCount: 74,
    images: [
      "/images/pet/l10.jpg",
      "/images/pet/int3.jpg",
      "/images/pet/cat1.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/int5.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: false,
    amenities: [
      "Visitas de até 1 hora",
      "Rotina de comida e remédios",
      "Troca de água e limpeza da areia",
      "Brincadeira e companhia",
      "Relatório com fotos",
      "Atende zona oeste e centro",
    ],
    host: {
      name: "Beatriz Nogueira",
      avatar: "/images/avatars/bia.jpg",
      since: 2016,
      superhost: true,
      bio: "Cuidadora de pets há 12 anos. Vou até a sua casa, sigo a rotina à risca e mando muitas fotos.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "bia-1",
        author: "Renato Farias",
        pet: "Lila, gata idosa de 14 anos",
        rating: 5,
        date: "Dezembro de 2026",
        text: "A Bia cuida da Lila com um carinho que me emociona. Segue a medicação direitinho e manda fotos todos os dias. Confiança total.",
      },
      {
        id: "bia-2",
        author: "Vera Lúcia",
        pet: "Nino, pinscher de 11 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Nino não gosta de sair de casa e a Bia foi a solução perfeita. Ele fica muito mais tranquilo com as visitas dela.",
      },
      {
        id: "bia-3",
        author: "Henrique Salles",
        pet: "Estopa e Farofa, SRD de 3 e 5 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Voltei de viagem com a casa organizada e os dois super felizes. A Bia é organizada, pontual e muito querida.",
      },
    ],
  },
  {
    id: "casa-santo-antonio",
    title: "Casa colorida no Santo Antônio",
    description:
      "Uma casa de esquina em Salvador, com fachada ocre, portão fechado e um jardim de plantas grandes onde os gatos passam a tarde observando passarinho. Lívia recebe gatos e cães de porte pequeno e médio, com áreas separadas quando necessário. O ritmo é baiano: devagar, fresco e sem estresse.",
    city: "Salvador",
    state: "BA",
    neighborhood: "Santo Antônio",
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 129,
    priceUnit: "noite",
    rating: 4.93,
    reviewCount: 58,
    images: [
      "/images/pet/l11.jpg",
      "/images/pet/cat4.jpg",
      "/images/pet/house1.jpg",
      "/images/pet/int2.jpg",
      "/images/pet/cat2.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Jardim fechado e sombreado",
      "Áreas separadas para cães e gatos",
      "Ambiente fresco e ventilado",
      "Comida e água em pontos fixos",
      "Medicação simples",
      "Fotos diárias no jardim",
    ],
    host: {
      name: "Lívia Barreto",
      avatar: "/images/avatars/bia.jpg",
      since: 2023,
      superhost: true,
      bio: "Artista visual e gateira. Casa colorida no Santo Antônio, com portão fechado e sombra o dia todo.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "salvador-1",
        author: "Iara Conceição",
        pet: "Dendê, gato laranja de 4 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Dendê ficou encantado com o jardim. A Lívia mandou fotos todos os dias e ele voltou super calmo. Casa linda e cheia de cuidado.",
      },
      {
        id: "salvador-2",
        author: "Mateus Andrade",
        pet: "Farofa, SRD de 6 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Farofa é um cãozinho tranquilo e ficou muito bem. Lívia foi atenciosa do primeiro contato até a busca.",
      },
      {
        id: "salvador-3",
        author: "Lorena Santana",
        pet: "Mel, shih tzu de 3 anos",
        rating: 4,
        date: "Setembro de 2026",
        text: "A Mel ficou bem instalada e recebeu carinho de sobra. A casa é um charme e a localização é ótima.",
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: "Mariana & Thor",
    city: "São Paulo, SP",
    text: "Reservei em cinco minutos e recebi foto do Thor correndo no quintal antes do meu avião decolar. Viajei sem aquele aperto no peito.",
    pet: "Thor · golden de 4 anos",
    tone: "coral",
  },
  {
    name: "Lucas & Mia",
    city: "Rio de Janeiro, RJ",
    text: "Mia é arisca e eu tinha medo de deixar com qualquer um. A Juliana respeitou o tempo dela e mandou fotos até ela sair debaixo da cama.",
    pet: "Mia · gata SRD de 6 anos",
    tone: "sage",
  },
  {
    name: "Fernanda & Bento",
    city: "Curitiba, PR",
    text: "Achei que fosse difícil achar alguém para um cão grande em casa de madeira. O Felipe entendeu a rotina do Bento melhor do que eu.",
    pet: "Bento · mestiço de 28 kg",
    tone: "sun",
  },
];

/** Handy filter used by the home grid and by the tests. */
export function filterListings(
  listings: PetListing[],
  filters: {
    q?: string;
    cat?: CategoryKey;
    pets?: number;
    start?: Date;
    end?: Date;
  },
  blocks: DateBlock[],
) {
  const query = filters.q ? normalizeText(filters.q) : "";

  return listings.filter((listing) => {
    if (
      query &&
      normalizeText(listing.city) !== query &&
      normalizeText(listing.neighborhood) !== query
    ) {
      return false;
    }

    if (filters.cat && !matchesCategory(listing, filters.cat)) {
      return false;
    }

    if (filters.pets && listing.capacity < filters.pets) {
      return false;
    }

    if (filters.start && filters.end) {
      const taken = blocks.some(
        (block) =>
          block.listingId === listing.id &&
          datesOverlap(
            filters.start!,
            filters.end!,
            block.startDate,
            block.endDate,
          ),
      );

      if (taken) {
        return false;
      }
    }

    return true;
  });
}

export function sortListings(
  listings: PetListing[],
  sort: "recommended" | "price" | "rating",
) {
  const list = [...listings];

  if (sort === "price") {
    return list.sort((a, b) => a.price - b.price);
  }

  if (sort === "rating") {
    return list.sort(
      (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    );
  }

  return list.sort(
    (a, b) =>
      Number(Boolean(b.host.superhost)) - Number(Boolean(a.host.superhost)) ||
      b.rating - a.rating,
  );
}


/** Ids that exist at build time and get their own pre-rendered page. */
export const STATIC_LISTING_IDS = new Set(PET_LISTINGS.map((item) => item.id));

/**
 * Link to a listing detail. Known listings have a pre-rendered static page;
 * a place published in the browser ("Seja anfitrião") only exists in
 * localStorage, so it uses the generic client route with the id in the query.
 */
export function listingHref(id: string): string {
  return STATIC_LISTING_IDS.has(id)
    ? `/listings/${id}`
    : `/listings/local?id=${encodeURIComponent(id)}`;
}
