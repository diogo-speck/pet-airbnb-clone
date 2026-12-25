import { addDays } from "date-fns";
import type { IconType } from "react-icons";
import { datesOverlap } from "./format";
import {
  LuAccessibility,
  LuBaby,
  LuBedDouble,
  LuBird,
  LuBug,
  LuCat,
  LuClock,
  LuDog,
  LuDoorOpen,
  LuFootprints,
  LuGraduationCap,
  LuHeartPulse,
  LuMoon,
  LuPawPrint,
  LuShieldCheck,
  LuSofa,
  LuStethoscope,
  LuSun,
  LuThermometer,
  LuTrees,
  LuVolumeX,
  LuZap,
} from "react-icons/lu";

export type ServiceId =
  | "hospedagem"
  | "creche"
  | "passeio"
  | "visita"
  | "casa"
  | "treino";
export type CategoryKey =
  | "todos"
  | ServiceId
  | "quintal"
  | "gatos"
  | "grandes"
  | "filhotes"
  | "idosos"
  | "medicacao"
  | "senior"
  | "exoticos"
  | "exclusivo";
export type SpeciesId = "caes" | "gatos" | "exoticos";
export type PetSizeId = "pequeno" | "medio" | "grande";
export type SpecialtyId = "senior" | "exoticos" | "exclusivo" | "vet";
export type ExoticSpeciesId =
  | "aves"
  | "roedores"
  | "repteis"
  | "peixes"
  | "outros";
export type NicheFeatureKey =
  | "accessible"
  | "nonSlip"
  | "ramps"
  | "nightLight"
  | "insulinSupport"
  | "catification"
  | "highWalls"
  | "quietSpace"
  | "offPeakWalks"
  | "terrariumPower"
  | "humidityControl"
  | "liveFood"
  | "vetStudent";

export interface Host {
  /** Id do dono no banco, quando conhecido (espaço do catálogo). */
  id?: string;
  name: string;
  /** Foto real do anfitrião; null = boneco sem foto, nunca foto falsa. */
  avatar: string | null;
  since: number;
  superhost: boolean;
  bio: string;
  responseTime: string;
  /** "avancado" is the gold background check, "basico" the blue one. */
  backgroundCheck?: "basico" | "avancado";
  repeatClientsPct?: number;
  responseRate?: number;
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
  /** Localização aproximada (~100 m), nunca o endereço exato. */
  latitude?: number;
  longitude?: number;
  service: ServiceId;
  services: ServiceId[];
  price: number;
  priceUnit: string;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  /** Pausado pelo anfitrião: fora do catálogo público, dono ainda vê. */
  paused?: boolean;
  images: string[];
  capacity: number;
  species: SpeciesId[];
  petSizes: PetSizeId[];
  onlyCats: boolean;
  yard: boolean;
  amenities: string[];
  host: Host;
  reviews: Review[];
  /** Unit price per service when the host offers more than one. */
  serviceRates?: Partial<Record<ServiceId, number>>;
  /** "A typical day" section, like on Rover sitter profiles. */
  typicalDay?: string;
  /** Experience with pets, shown on the profile. */
  experience?: string;
  acceptsPuppies?: boolean;
  acceptsSeniors?: boolean;
  offersMedication?: boolean;
  /** Selos de Especialidade: Toca Sênior, Território Exótico, Santuário 1x1 e Selo Vet. */
  specialties?: SpecialtyId[];
  exoticSpecies?: ExoticSpeciesId[];
  accessible?: boolean;
  nonSlip?: boolean;
  ramps?: boolean;
  nightLight?: boolean;
  insulinSupport?: boolean;
  catification?: boolean;
  highWalls?: boolean;
  quietSpace?: boolean;
  offPeakWalks?: boolean;
  terrariumPower?: boolean;
  humidityControl?: boolean;
  liveFood?: boolean;
  vetStudent?: boolean;
  exclusiveOnly?: boolean;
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
    icon: LuBedDouble,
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
  casa: {
    label: "Na casa do tutor",
    preposition: "em",
    unit: "diária",
    icon: LuSofa,
  },
  treino: {
    label: "Treinamento",
    preposition: "com",
    unit: "sessão",
    icon: LuGraduationCap,
  },
};

export const SERVICE_IDS: ServiceId[] = [
  "hospedagem",
  "creche",
  "passeio",
  "visita",
  "casa",
  "treino",
];

export const CATEGORIES: {
  key: CategoryKey;
  label: string;
  icon: IconType;
}[] = [
  { key: "todos", label: "Todos", icon: LuPawPrint },
  { key: "hospedagem", label: "Hospedagem", icon: LuBedDouble },
  { key: "creche", label: "Creche", icon: LuSun },
  { key: "passeio", label: "Passeio", icon: LuFootprints },
  { key: "visita", label: "Visita em casa", icon: LuDoorOpen },
  { key: "casa", label: "Na casa do tutor", icon: LuSofa },
  { key: "treino", label: "Treinamento", icon: LuGraduationCap },
  { key: "quintal", label: "Casas com quintal", icon: LuTrees },
  { key: "gatos", label: "Só gatos", icon: LuCat },
  { key: "grandes", label: "Cães grandes", icon: LuDog },
  { key: "filhotes", label: "Aceita filhotes", icon: LuBaby },
  { key: "idosos", label: "Aceita idosos", icon: LuClock },
  { key: "medicacao", label: "Aplica medicação", icon: LuHeartPulse },
  { key: "senior", label: "Toca Sênior", icon: LuHeartPulse },
  { key: "exoticos", label: "Exóticos", icon: LuBird },
  { key: "exclusivo", label: "Santuário 1x1", icon: LuShieldCheck },
];

export const DESTINATIONS: { city: string; uf: string }[] = [
  { city: "Itajaí", uf: "SC" },
  { city: "São Paulo", uf: "SP" },
  { city: "Rio de Janeiro", uf: "RJ" },
  { city: "Florianópolis", uf: "SC" },
  { city: "Curitiba", uf: "PR" },
  { city: "Belo Horizonte", uf: "MG" },
  { city: "Salvador", uf: "BA" },
  { city: "Atibaia", uf: "SP" },
];

/**
 * Cidade livre ao publicar/editar: aceita qualquer cidade digitada.
 * Se for uma das cidades conhecidas (sem diferenciar acento/caixa),
 * devolve o nome canônico e a UF dela; senão, usa a UF informada
 * (2 letras) e preserva a cidade como digitada. Devolve null quando
 * falta cidade ou a UF é inválida, para a tela mostrar o erro.
 */
export function resolveCityInput(
  cityInput: string,
  ufInput?: string,
): { city: string; uf: string } | null {
  const city = cityInput.trim().replace(/\s+/g, " ");
  if (city.length < 2) {
    return null;
  }
  const known = DESTINATIONS.find(
    (item) => normalizeText(item.city) === normalizeText(city),
  );
  if (known) {
    return { city: known.city, uf: known.uf };
  }
  const uf = (ufInput ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(uf)) {
    return null;
  }
  return { city, uf };
}

export const SPECIES_LABEL: Record<SpeciesId, string> = {
  caes: "cães",
  gatos: "gatos",
  exoticos: "exóticos",
};

export const SPECIALTY_META: Record<
  SpecialtyId,
  { label: string; short: string; description: string; icon: IconType; tone: string }
> = {
  senior: {
    label: "Toca Sênior",
    short: "Sênior & Especiais",
    description:
      "Casa adaptada e cuidador preparado para pets idosos, insulina e medicação em horário rígido.",
    icon: LuHeartPulse,
    tone: "bg-coral-soft text-coral-dark",
  },
  exoticos: {
    label: "Território Exótico",
    short: "Exóticos",
    description:
      "Aves, roedores e répteis com ambiente, temperatura e alimentação adequados.",
    icon: LuBird,
    tone: "bg-sage text-moss",
  },
  exclusivo: {
    label: "Santuário 1x1",
    short: "Zero outros pets",
    description:
      "Exclusividade garantida: nenhum outro animal na casa durante a estadia.",
    icon: LuShieldCheck,
    tone: "bg-sun/35 text-ink",
  },
  vet: {
    label: "Selo Vet",
    short: "Estudante/técnico vet",
    description:
      "Estudante ou técnico de veterinária para cuidados especiais e pós-cirúrgicos.",
    icon: LuGraduationCap,
    tone: "bg-moss text-cream",
  },
};

export const EXOTIC_SPECIES_META: Record<
  ExoticSpeciesId,
  { label: string; icon: IconType }
> = {
  aves: { label: "Aves", icon: LuBird },
  roedores: { label: "Roedores", icon: LuPawPrint },
  repteis: { label: "Répteis", icon: LuThermometer },
  peixes: { label: "Peixes", icon: LuPawPrint },
  outros: { label: "Outros", icon: LuPawPrint },
};

export const NICHE_FEATURES: {
  key: NicheFeatureKey;
  label: string;
  icon: IconType;
  specialty: SpecialtyId;
}[] = [
  { key: "accessible", label: "Casa térrea, sem escadas", icon: LuAccessibility, specialty: "senior" },
  { key: "nonSlip", label: "Piso antiderrapante", icon: LuPawPrint, specialty: "senior" },
  { key: "ramps", label: "Rampas de acesso", icon: LuSofa, specialty: "senior" },
  { key: "nightLight", label: "Luz noturna baixa", icon: LuMoon, specialty: "senior" },
  { key: "insulinSupport", label: "Insulina e medicação em horário rígido", icon: LuStethoscope, specialty: "senior" },
  { key: "catification", label: "Ambiente telado e catificado", icon: LuCat, specialty: "exoticos" },
  { key: "terrariumPower", label: "Tomada junto ao terrário", icon: LuZap, specialty: "exoticos" },
  { key: "humidityControl", label: "Controle de temperatura e umidade", icon: LuThermometer, specialty: "exoticos" },
  { key: "liveFood", label: "Aceita alimento vivo", icon: LuBug, specialty: "exoticos" },
  { key: "highWalls", label: "Muro alto, sem contato visual", icon: LuShieldCheck, specialty: "exclusivo" },
  { key: "quietSpace", label: "Ambiente silencioso", icon: LuVolumeX, specialty: "exclusivo" },
  { key: "offPeakWalks", label: "Passeios em horários alternativos", icon: LuFootprints, specialty: "exclusivo" },
  { key: "vetStudent", label: "Estudante ou técnico de veterinária", icon: LuGraduationCap, specialty: "vet" },
];

export function listingSpecialties(listing: PetListing): SpecialtyId[] {
  const set = new Set<SpecialtyId>(listing.specialties ?? []);

  if (listing.exclusiveOnly) {
    set.add("exclusivo");
  }

  if (listing.species.includes("exoticos")) {
    set.add("exoticos");
  }

  return Array.from(set);
}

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
    case "casa":
    case "treino":
      return listing.services.includes(category);
    case "quintal":
      return listing.yard;
    case "gatos":
      return listing.onlyCats;
    case "grandes":
      return listing.petSizes.includes("grande");
    case "filhotes":
      return Boolean(listing.acceptsPuppies);
    case "idosos":
      return Boolean(listing.acceptsSeniors);
    case "medicacao":
      return Boolean(listing.offersMedication);
    case "senior":
      return listingSpecialties(listing).includes("senior");
    case "exoticos":
      return listingSpecialties(listing).includes("exoticos");
    case "exclusivo":
      return listingSpecialties(listing).includes("exclusivo");
  }
}

/** Price for one unit of a service offered by a listing. */
export function servicePrice(listing: PetListing, service: ServiceId) {
  return listing.serviceRates?.[service] ?? listing.price;
}

/** Service unit (noite, diária, passeio, visita, sessão). */
export function serviceUnit(service: ServiceId) {
  return SERVICE_META[service].unit;
}

/** Superhosts also carry the Star Sitter badge in the demo. */
export function hostStarSitter(host: Host) {
  return Boolean(host.superhost);
}

export function hostBackgroundCheck(host: Host): "basico" | "avancado" {
  return host.backgroundCheck ?? (host.superhost ? "avancado" : "basico");
}

export function hostRepeatClients(host: Host, reviewCount: number) {
  return host.repeatClientsPct ?? Math.min(88, 58 + (reviewCount % 25));
}

export function hostResponseRate(host: Host) {
  return host.responseRate ?? (host.superhost ? 98 : 94);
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
    latitude: -23.557,
    longitude: -46.685,
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 149,
    priceUnit: "noite",
    serviceRates: { hospedagem: 149, creche: 99, casa: 189 },
    typicalDay:
      "Manhã: café da manhã e caminhada curta no bairro. Tarde: brincadeira no quintal e soneca no sofá. Noite: jantar, remédios quando há e cama extra-grande dentro de casa.",
    experience:
      "Veterinária há 9 anos, cuida de cães e gatos de todas as idades, inclusive com medicação e dieta especial.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior", "vet"],
    nonSlip: true,
    ramps: true,
    nightLight: true,
    insulinSupport: true,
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
    latitude: -23.567,
    longitude: -46.702,
    service: "hospedagem",
    services: ["hospedagem", "visita"],
    price: 110,
    priceUnit: "noite",
    serviceRates: { hospedagem: 110, visita: 69 },
    typicalDay:
      "Gatos acordam devagar: água corrente, comida medida e limpeza das caixas. À tarde, prateleiras e brincadeiras com varinha. À noite, ambiente silencioso e luz baixa.",
    experience:
      "Gateiro há 6 anos, especialista em gatos tímidos, idosos e com rotina de remédio.",
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior"],
    catification: true,
    quietSpace: true,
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
    latitude: -23.117,
    longitude: -46.55,
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 229,
    priceUnit: "noite",
    serviceRates: { hospedagem: 229, creche: 159 },
    typicalDay:
      "Café da manhã cedo, corre sireno gramado, banho de mangueira nos dias quentes e prainha no lago raso. À noite, todos dormem dentro de casa.",
    experience:
      "Cria cães de todos os portes há 12 anos e recebe gatos acostumados com cães.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offersMedication: true,
    highWalls: true,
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
    latitude: -23.601,
    longitude: -46.665,
    service: "creche",
    services: ["creche", "hospedagem"],
    price: 119,
    priceUnit: "diária",
    serviceRates: { creche: 119, hospedagem: 169 },
    typicalDay:
      "Chegada às 7h30, brincadeira orientada pela manhã, almoço separado por pet, soneca climatizada e passeio curto no fim da tarde.",
    experience:
      "Trabalha em home office com pets há 3 anos, com foco em cães e gatos de porte pequeno e médio.",
    acceptsPuppies: true,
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
    latitude: -27.435,
    longitude: -48.499,
    service: "hospedagem",
    services: ["hospedagem"],
    price: 189,
    priceUnit: "noite",
    serviceRates: { hospedagem: 189 },
    typicalDay:
      "Caminhada na praia bem cedo, café da manhã, soneca na sombra do deck e banho de mangueira antes de o sol esquentar.",
    experience:
      "Surfista e tutor de dois cães há 6 anos, acostumado com cães de todos os portes e muito energia.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    highWalls: true,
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
    latitude: -22.918,
    longitude: -43.188,
    service: "hospedagem",
    services: ["hospedagem"],
    price: 119,
    priceUnit: "noite",
    typicalDay:
      "Alimentação em horários fixos, brincadeira leve na varanda telada e muito descanso ao sol da manhã. Caixas de areia limpas duas vezes ao dia.",
    experience:
      "Tutora de gatos idosos há 5 anos, paciente com gatos medrosos e rotinas de remédio.",
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior"],
    catification: true,
    quietSpace: true,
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
    latitude: -25.443,
    longitude: -49.24,
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 159,
    priceUnit: "noite",
    serviceRates: { hospedagem: 159, creche: 109 },
    typicalDay:
      "Manhã no jardim fechado entre as árvores, almoço separado por pet, soneca em sala aquecida e passeio no fim da tarde pelo bairro.",
    experience:
      "Professor e tutor há 4 anos. Recebe cães de todos os portes e gatos acostumados com cães.",
    acceptsPuppies: true,
    highWalls: true,
    offPeakWalks: true,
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
    latitude: -19.935,
    longitude: -43.936,
    service: "creche",
    services: ["creche", "hospedagem"],
    price: 99,
    priceUnit: "diária",
    serviceRates: { creche: 99, hospedagem: 149 },
    typicalDay:
      "Circuito de túneis e tapete de sniff pela manhã, soneca em ambiente calmo à tarde e brincadeira de morder antes de ir para casa.",
    experience:
      "Recebe pets de porte pequeno e médio há 2 anos, com no máximo três hóspedes por dia.",
    acceptsPuppies: true,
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
    latitude: -23.589,
    longitude: -46.634,
    service: "passeio",
    services: ["passeio"],
    price: 45,
    priceUnit: "passeio",
    serviceRates: { passeio: 45 },
    typicalDay:
      "Busca em casa, 1 hora de passeio com sniffari no Parque Ibirapuera e arredores, água fresca e devolução com foto e resumo do passeio.",
    experience:
      "Educador canino há 8 anos, acostumado com cães reativos e de todos os portes.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offPeakWalks: true,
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
    latitude: -23.535,
    longitude: -46.679,
    service: "visita",
    services: ["visita", "casa", "passeio"],
    price: 69,
    priceUnit: "visita",
    serviceRates: { visita: 69, casa: 199, passeio: 45 },
    typicalDay:
      "Visita de até 1 hora: comida, água, remédios, limpeza da areia, brincadeira e companhia. Ao sair, envia relatório com fotos para o tutor.",
    experience:
      "Cuidadora de pets há 12 anos, especialista em pets idosos e em rotinas de medicação.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior"],
    insulinSupport: true,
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
    latitude: -12.964,
    longitude: -38.507,
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 129,
    priceUnit: "noite",
    serviceRates: { hospedagem: 129, creche: 89 },
    typicalDay:
      "Manhã fresca no jardim observando passarinho, comida em pontos fixos, soneca à sombra e bastante água fresca ao longo do dia.",
    experience:
      "Artista visual e tutora de gatos há 3 anos, com experiência em cães pequenos e médios.",
    acceptsPuppies: true,
    acceptsSeniors: true,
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
  {
    id: "casa-tutor-botafogo",
    title: "Cuidado na sua casa em Botafogo",
    description:
      "Você viaja e seu pet continua na rotina de sempre. Carla dorme na sua casa, mantém os horários de comida, água, remédios e passeios, rega as plantas e deixa tudo em ordem. Ela envia uma atualização por mensagem com foto todos os dias, de manhã e à noite. Ideal para pets que estranham sair de casa e para tutores que querem tranquilidade com a casa também.",
    city: "Rio de Janeiro",
    state: "RJ",
    neighborhood: "Botafogo",
    latitude: -22.945,
    longitude: -43.18,
    service: "casa",
    services: ["casa", "visita", "passeio"],
    price: 199,
    priceUnit: "diária",
    serviceRates: { casa: 199, visita: 69, passeio: 45 },
    rating: 4.97,
    reviewCount: 61,
    images: [
      "/images/pet/l7.jpg",
      "/images/pet/int1.jpg",
      "/images/pet/dogcat.jpg",
      "/images/pet/int4.jpg",
      "/images/pet/cat1.jpg",
    ],
    capacity: 3,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: false,
    typicalDay:
      "Café da manhã e medicação no horário combinado, passeio matinal pelo bairro, casa organizada durante o dia e uma nova atualização com foto à noite.",
    experience:
      "Cuidadora em domicílio há 7 anos, com experiência em pets idosos, medicação e rotinas de apartamento.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior"],
    accessible: true,
    nonSlip: true,
    nightLight: true,
    insulinSupport: true,
    amenities: [
      "Dorme na casa do tutor",
      "Mantém a rotina do pet",
      "Atualizações com foto duas vezes ao dia",
      "Pequenas tarefas da casa incluídas",
      "Rotina de medicação e dieta especial",
      "Atende Botafogo, Flamengo e Copacabana",
    ],
    host: {
      name: "Carla Mendes",
      avatar: "/images/avatars/renata.jpg",
      since: 2019,
      superhost: true,
      backgroundCheck: "avancado",
      repeatClientsPct: 74,
      responseRate: 99,
      bio: "Cuidadora em domicílio e tutora de dois gatos. Gosto de deixar a casa do jeito que estava e o pet com a rotina intacta.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "botafogo-1",
        author: "Marcelo Vieira",
        pet: "Teodoro, cão idoso de 11 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "Viajei dez dias sem preocupação. O Teodoro ficou na cama dele, tomou os remédios na hora certa e a Carla mandou fotos todos os dias.",
      },
      {
        id: "botafogo-2",
        author: "Beatriz Lopes",
        pet: "Gigi e Nina, gatas de 5 e 7 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "As gatas são ariscas e mesmo assim ficaram tranquilas. A casa estava impecável na volta. Recomendo de olhos fechados.",
      },
      {
        id: "botafogo-3",
        author: "Rodrigo Matos",
        pet: "Simba, labrador de 4 anos",
        rating: 5,
        date: "Setembro de 2026",
        text: "Simba é forte e precisa de passeio todo dia. A Carla manteve a rotina direitinho e ainda regou minhas plantas.",
      },
    ],
  },
  {
    id: "treino-perdizes",
    title: "Treinamento positivo em Perdizes",
    description:
      "Sessões individuais de uma hora na sua casa, com foco em comunicação, obediência básica e adaptação a visitas ou ruídos. André é adestrador com método positivo: ninguém leva bronca, todo acerto rende elogio e petisco. Cada sessão termina com um combinado curto de exercícios para a família praticar até o próximo encontro. Também atende filhotes em fase de adaptação e cães idosos que precisam de estímulo leve.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Perdizes",
    latitude: -23.538,
    longitude: -46.676,
    service: "treino",
    services: ["treino"],
    price: 170,
    priceUnit: "sessão",
    serviceRates: { treino: 170 },
    rating: 4.99,
    reviewCount: 91,
    images: [
      "/images/pet/dog1.jpg",
      "/images/pet/l9.jpg",
      "/images/pet/dog3.jpg",
      "/images/pet/l1.jpg",
      "/images/pet/dogcat.jpg",
    ],
    capacity: 2,
    species: ["caes"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: false,
    typicalDay:
      "Revisão do combinado anterior, aquecimento com comandos fáceis, treino prático e brincadeira de recompensa. Nos últimos 10 minutos, a família pratica junto e recebe o plano da semana.",
    experience:
      "Adestrador com método positivo há 8 anos, especializado em filhotes e cães reativos no passeio.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    amenities: [
      "Sessão individual de 1 hora",
      "Método positivo, sem punição",
      "Plano de exercícios por escrito",
      "Orientação para toda a família",
      "Atende filhotes e cães idosos",
      "Atende zona oeste e centro",
    ],
    host: {
      name: "André Moreira",
      avatar: "/images/avatars/felipe.jpg",
      since: 2018,
      superhost: true,
      backgroundCheck: "avancado",
      repeatClientsPct: 81,
      responseRate: 99,
      bio: "Adestrador com método positivo e pai do Bento. Meu trabalho é ensinar o cão e a família a se entenderem.",
      responseTime: "Responde em até 30 minutos",
    },
    reviews: [
      {
        id: "treino-perdizes-1",
        author: "Fernanda Lima",
        pet: "Cacau, filhote de 5 meses",
        rating: 5,
        date: "Dezembro de 2026",
        text: "Em três sessões o Cacau já sentava e esperava a comida. O André explica tudo com calma e a família inteira aprende junto.",
      },
      {
        id: "treino-perdizes-2",
        author: "Rafael Souza",
        pet: "Bidu, SRD de 3 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Bidu puxava muito na coleira. Com o plano que o André deixou, a gente conseguiu passear sem briga em duas semanas.",
      },
      {
        id: "treino-perdizes-3",
        author: "Cláudia Rocha",
        pet: "Mel, golden de 9 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "A Mel é idosa e o André adaptou tudo no ritmo dela. Sessões leves, carinhosas e muito eficientes.",
      },
    ],
  },
  {
    id: "treino-rio-botafogo",
    title: "Adestramento no Rio com Diego",
    description:
      "Treinamento individual em casa para cães de todos os portes, com foco em obediência básica, falta de pulo nas visitas e passeio sem puxão. Diego usa reforço positivo e ensina a família a ler o corpo do cão. As sessões duram uma hora e acontecem no ritmo do seu pet, com exercícios curtos e muita recompensa.",
    city: "Rio de Janeiro",
    state: "RJ",
    neighborhood: "Flamengo",
    latitude: -22.932,
    longitude: -43.176,
    service: "treino",
    services: ["treino"],
    price: 160,
    priceUnit: "sessão",
    serviceRates: { treino: 160 },
    rating: 4.96,
    reviewCount: 58,
    images: [
      "/images/pet/l6.jpg",
      "/images/pet/dog2.jpg",
      "/images/pet/dog3.jpg",
      "/images/pet/l11.jpg",
      "/images/pet/dogcat.jpg",
    ],
    capacity: 2,
    species: ["caes"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: false,
    typicalDay:
      "Conversa curta com a família, treino de um comportamento por vez, pausa com água e repetição divertida. Fechamos com um resumo do que treinar até a próxima sessão.",
    experience:
      "Adestrador no Rio há 6 anos, com experiência em cães resgatados e reativos.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    amenities: [
      "Sessão individual de 1 hora",
      "Reforço positivo, sem punição",
      "Atende em casa ou na rua",
      "Orientação para a família",
      "Experiência com cães resgatados",
      "Agenda de terça a sábado",
    ],
    host: {
      name: "Diego Santana",
      avatar: "/images/avatars/bruno.jpg",
      since: 2020,
      superhost: true,
      backgroundCheck: "basico",
      repeatClientsPct: 68,
      responseRate: 96,
      bio: "Adestrador no Rio e tutor do Bento. Trabalho com reforço positivo e paciência, sem punição.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "treino-rio-1",
        author: "Tatiana Mendes",
        pet: "Nino, pinscher de 2 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Nino pulava em todo mundo que chegava. Com duas sessões do Diego, já melhorou muito. Ele é super paciente.",
      },
      {
        id: "treino-rio-2",
        author: "Paulo Henrique",
        pet: "Zeca, SRD de 5 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "O Zeca é resgatado e medroso. O Diego respeitou o tempo dele e ganhou confiança aos poucos. Valeu cada sessão.",
      },
    ],
  },
  {
    id: "toca-senior-pinheiros",
    title: "Toca Sênior: enfermaria domiciliar em Pinheiros",
    description:
      "Uma casa térrea, sem escadas, pensada para pets idosos e com necessidades especiais. Piso antiderrapante, tapetes emborrachados, rampas de acesso ao sofá e à cama e luz noturna baixa para quem acorda desorientado à noite. Helena é médica veterinária e aplica insulina e medicação em horário rígido, com registro de cada dose e foto enviada ao tutor. Recebe no máximo dois pets por vez, em ambientes separados.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Pinheiros",
    latitude: -23.564,
    longitude: -46.698,
    service: "hospedagem",
    services: ["hospedagem", "visita"],
    price: 259,
    priceUnit: "noite",
    serviceRates: { hospedagem: 259, visita: 99 },
    typicalDay:
      "Manhã: medicação no horário combinado, café da manhã e caminhada curta no quintal plano. Tarde: fisioterapia leve, soneca em colchão ortopédico e hidratação. Noite: jantar, última dose do dia e luz baixa acesa no corredor.",
    experience:
      "Médica veterinária há 12 anos, com foco em geriatria e cuidados paliativos de cães e gatos.",
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["senior", "vet"],
    accessible: true,
    nonSlip: true,
    ramps: true,
    nightLight: true,
    insulinSupport: true,
    vetStudent: true,
    rating: 4.99,
    reviewCount: 41,
    images: [
      "/images/pet/l10.jpg",
      "/images/pet/int3.jpg",
      "/images/pet/dog1.jpg",
      "/images/pet/cat1.jpg",
      "/images/pet/int5.jpg",
    ],
    capacity: 2,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Casa térrea, sem escadas",
      "Piso antiderrapante e tapetes emborrachados",
      "Rampas de acesso ao sofá e à cama",
      "Luz noturna baixa",
      "Insulina e medicação com registro de horário",
      "Colchão ortopédico e cama extra",
      "Atualizações diárias com foto",
    ],
    host: {
      name: "Helena Prado",
      avatar: "/images/avatars/juliana.jpg",
      since: 2018,
      superhost: true,
      backgroundCheck: "avancado",
      repeatClientsPct: 81,
      responseRate: 99,
      bio: "Médica veterinária e tutora de dois gatos idosos. Minha casa é plana, silenciosa e adaptada para quem precisa de calma e horário.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "senior-1",
        author: "Cristina Almeida",
        pet: "Bidu, dachshund de 14 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Bidu é cego e diabético. A Helena aplicou a insulina nos horários exatos e mandou foto de cada dose. Foi a primeira viagem que fiz em três anos sem pânico.",
      },
      {
        id: "senior-2",
        author: "Roberto Nunes",
        pet: "Amora, gata de 16 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "A Amora tem Alzheimer felino e fica perdida à noite. A luz baixa e o ambiente sem escadas fizeram toda a diferença. Cuidado de verdade.",
      },
      {
        id: "senior-3",
        author: "Patrícia Gomes",
        pet: "Tobias, cão de 12 anos com mobilidade reduzida",
        rating: 5,
        date: "Setembro de 2026",
        text: "As rampas e o piso antiderrapante deixaram o Tobias muito mais seguro. Recebi relatório todos os dias.",
      },
    ],
  },
  {
    id: "territorio-exotico-moema",
    title: "Território Exótico: aves, roedores e répteis em Moema",
    description:
      "Um apartamento silencioso e adaptado para pets não convencionais. Léo mantém ambientes separados por espécie, com tomada junto ao terrário, controle de temperatura e umidade e aceite para alimento vivo. Aves ficam em viveiro amplo longe da cozinha; roedores e répteis têm caixas individuais com trava. Antes da reserva, você envia a ficha do seu pet e combinamos a configuração exata do ambiente.",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Moema",
    latitude: -23.604,
    longitude: -46.662,
    service: "hospedagem",
    services: ["hospedagem", "visita"],
    price: 139,
    priceUnit: "noite",
    serviceRates: { hospedagem: 139, visita: 89 },
    typicalDay:
      "Manhã: conferência de temperatura e umidade, troca de água e alimentação da espécie. Tarde: enriquecimento ambiental e limpeza do terrário ou viveiro. Noite: checagem final de luzes e aquecedores, com foto enviada ao tutor.",
    experience:
      "Biólogo e criador legalizado de aves e répteis há 8 anos, com experiência em calopsitas, geckos, jabutis e roedores.",
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["exoticos"],
    exoticSpecies: ["aves", "roedores", "repteis"],
    terrariumPower: true,
    humidityControl: true,
    liveFood: true,
    quietSpace: true,
    rating: 4.98,
    reviewCount: 27,
    images: [
      "/images/pet/l8.jpg",
      "/images/pet/int4.jpg",
      "/images/pet/int2.jpg",
      "/images/pet/cat2.jpg",
      "/images/pet/int1.jpg",
    ],
    capacity: 4,
    species: ["exoticos"],
    petSizes: ["pequeno"],
    onlyCats: false,
    yard: false,
    amenities: [
      "Ambientes separados por espécie",
      "Tomada 110v/220v junto ao terrário",
      "Controle de temperatura e umidade",
      "Aceita alimento vivo (insetos e tenébrios)",
      "Viveiro amplo para aves",
      "Check-in de ambiente com foto no primeiro dia",
      "Atualizações diárias com foto",
    ],
    host: {
      name: "Léo Martins",
      avatar: "/images/avatars/pedro.jpg",
      since: 2020,
      superhost: true,
      backgroundCheck: "avancado",
      repeatClientsPct: 69,
      responseRate: 97,
      bio: "Biólogo e tutor de calopsitas e geckos. Meu apartamento é silencioso e cada hóspede fica em ambiente próprio.",
      responseTime: "Responde em até 2 horas",
    },
    reviews: [
      {
        id: "exoticos-1",
        author: "Lucas Ferreira",
        pet: "Nino, calopsita de 3 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "O Nino ficou no viveiro longe da cozinha e recebeu atenção todos os dias. O Léo entende de ave de verdade.",
      },
      {
        id: "exoticos-2",
        author: "Marina Rocha",
        pet: "Gecko leopardo de 2 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Terrário com temperatura e umidade conferidas todo dia, além de fotos. Voltei tranquila.",
      },
      {
        id: "exoticos-3",
        author: "André Costa",
        pet: "Duas chinchilas",
        rating: 5,
        date: "Setembro de 2026",
        text: "Difícil achar alguém que aceite roedores e saiba lidar com o calor. O Léo foi impecável.",
      },
    ],
  },
  {
    id: "santuario-1x1-curitiba",
    title: "Santuário 1x1: casa só para o seu pet em Curitiba",
    description:
      "Aqui só entra um pet por vez. Tânia trava a agenda quando você reserva: nenhum outro animal, nem visitas, nem cães de vizinhos no quintal. A casa tem muro alto sem contato visual com a rua, ambiente silencioso e passeios em horários alternativos (6h ou 22h), quando as ruas estão vazias. Ideal para cães reativos, medrosos ou que precisam de rotina previsível.",
    city: "Curitiba",
    state: "PR",
    neighborhood: "Água Verde",
    latitude: -25.453,
    longitude: -49.281,
    service: "hospedagem",
    services: ["hospedagem", "creche"],
    price: 219,
    priceUnit: "noite",
    serviceRates: { hospedagem: 219, creche: 149 },
    typicalDay:
      "Manhã cedo: passeio em rua vazia no ritmo do cão, café da manhã e descanso. Tarde: brincadeira calma no quintal fechado e soneca em ambiente silencioso. Noite: jantar, passeio curto às 22h e dormitório individual.",
    experience:
      "Educadora comportamental há 6 anos, especializada em cães reativos, medrosos e de manejo delicado.",
    acceptsPuppies: true,
    acceptsSeniors: true,
    offersMedication: true,
    specialties: ["exclusivo", "senior"],
    exclusiveOnly: true,
    highWalls: true,
    quietSpace: true,
    offPeakWalks: true,
    rating: 4.97,
    reviewCount: 33,
    images: [
      "/images/pet/l7.jpg",
      "/images/pet/house3.jpg",
      "/images/pet/int1.jpg",
      "/images/pet/dog3.jpg",
      "/images/pet/int4.jpg",
    ],
    capacity: 1,
    species: ["caes", "gatos"],
    petSizes: ["pequeno", "medio", "grande"],
    onlyCats: false,
    yard: true,
    amenities: [
      "Exclusividade 1x1 garantida em contrato",
      "Nenhum outro animal na casa durante a estadia",
      "Muro alto, sem contato visual com a rua",
      "Ambiente silencioso",
      "Passeios em horários alternativos (6h ou 22h)",
      "Rotina previsível e combinada antes",
      "Atualizações diárias com foto",
    ],
    host: {
      name: "Tânia Ribeiro",
      avatar: "/images/avatars/renata.jpg",
      since: 2021,
      superhost: true,
      backgroundCheck: "avancado",
      repeatClientsPct: 77,
      responseRate: 98,
      bio: "Educadora comportamental e tutora de uma vira-lata reativa. Minha casa é o refúgio de quem não pode dividir espaço.",
      responseTime: "Responde em até 1 hora",
    },
    reviews: [
      {
        id: "exclusivo-1",
        author: "Juliana Pires",
        pet: "Maya, vira-lata reativa de 5 anos",
        rating: 5,
        date: "Novembro de 2026",
        text: "A Maya não pode ver outro cachorro. A Tânia garantiu que ela seria a única e cumpriu. Voltou calma e segura.",
      },
      {
        id: "exclusivo-2",
        author: "Felipe Gama",
        pet: "Rocco, pitbull de 4 anos",
        rating: 5,
        date: "Outubro de 2026",
        text: "Finalmente um lugar que não colocou o Rocco em baia nem no meio de matilha. Passeios em horário alternativo fizeram toda a diferença.",
      },
      {
        id: "exclusivo-3",
        author: "Sofia Rezende",
        pet: "Nina, gata medrosa de 7 anos",
        rating: 5,
        date: "Setembro de 2026",
        text: "A Nina é medrosa e ficou sozinha com a Tânia, sem cães por perto. Foi a melhor experiência que já tive.",
      },
    ],
  },
];

export const SERVICE_PAGES: Record<
  ServiceId,
  { headline: string; intro: string; includes: string[] }
> = {
  hospedagem: {
    headline: "Hospedagem na casa do anfitrião",
    intro:
      "Para viagens longas ou uma noite fora: seu cão ou gato dorme em casa de gente de confiança, com rotina, colo e atualizações diárias.",
    includes: [
      "Pet dorme dentro da casa do anfitrião",
      "Rotina de comida, água e remédios combinada antes",
      "Fotos e recadinhos durante a estadia",
      "Datas ocupadas bloqueadas no calendário",
    ],
  },
  creche: {
    headline: "Creche com dia de brincadeira",
    intro:
      "Seu pet passa o dia em companhia, gasta energia e volta para casa cansado e feliz. Perfeito para quem trabalha fora ou tem compromisso durante o dia.",
    includes: [
      "Turma pequena e supervisionada",
      "Brincadeiras e soneca em ambiente seguro",
      "Atualizações com fotos durante o dia",
      "Ideal para cães e gatos de porte pequeno e médio",
    ],
  },
  passeio: {
    headline: "Passeio com quem entende de cão",
    intro:
      "Passeios individualizados com foco em sniffari, ritmo do seu cão e segurança. O passeador busca e devolve o pet em casa.",
    includes: [
      "Busca e devolução em casa",
      "Passeio de 1 hora no ritmo do seu cão",
      "Foto e resumo do passeio no fim",
      "Experiência com cães reativos e de todos os portes",
    ],
  },
  visita: {
    headline: "Visitas em casa",
    intro:
      "Para pets que ficam melhor no próprio território. O cuidador vai até a sua casa para comida, água, remédios, limpeza e companhia.",
    includes: [
      "Visitas de até 1 hora",
      "Rotina de alimentação e medicação",
      "Troca de água e limpeza da caixa de areia",
      "Relatório com fotos a cada visita",
    ],
  },
  casa: {
    headline: "Cuidado na sua casa",
    intro:
      "O anfitrião se muda para a sua casa durante a viagem. Seu pet mantém a rotina e o seu lar continua cuidado, do jeito que estava.",
    includes: [
      "Anfitrião dorme na sua casa",
      "Rotina completa do pet mantida",
      "Rotina da casa combinada com antecedência",
      "Atualizações diárias por mensagem",
    ],
  },
  treino: {
    headline: "Treinamento privado e positivo",
    intro:
      "Sessões individuais com trazadores de método positivo para cães e gatos. O treinador vai até a sua casa e ensina a família junto.",
    includes: [
      "Sessão individual de 1 hora",
      "Método positivo, sem punição",
      "Plano de exercícios para fazer entre sessões",
      "Orientação para toda a família",
    ],
  },
};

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
    // Espaço pausado não aparece na vitrine/busca/mapa de ninguém
    // (o dono gerencia pela área do anfitrião).
    if (listing.paused) {
      return false;
    }

    if (
      query &&
      !normalizeText(listing.city).includes(query) &&
      !normalizeText(listing.neighborhood).includes(query) &&
      !normalizeText(`${listing.city} ${listing.state}`).includes(query)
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

export type ListingSort = "recommended" | "price" | "rating" | "distance";

export function sortListings(
  listings: PetListing[],
  sort: ListingSort,
  distances?: Map<string, number>,
) {
  const list = [...listings];

  if (sort === "distance" && distances) {
    return list.sort((a, b) => {
      const da = distances.get(a.id);
      const db = distances.get(b.id);
      if (da === undefined && db === undefined) return b.rating - a.rating;
      if (da === undefined) return 1;
      if (db === undefined) return -1;
      return da - db || b.rating - a.rating;
    });
  }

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


/** Ids that exist in the seed data. */
export const STATIC_LISTING_IDS = new Set(PET_LISTINGS.map((item) => item.id));

/** Link to a listing detail. Every listing lives in the database. */
export function listingHref(id: string): string {
  return `/listings/${encodeURIComponent(id)}`;
}

/** Link to a conversation. Every conversation lives in the database. */
export function conversationHref(id: string): string {
  return `/mensagens/${encodeURIComponent(id)}`;
}
