import type { PetSizeId, ServiceId, SpeciesId } from "@/app/components/pet/data";

export type TripMood = "calmo" | "agitado" | "apatico";

export interface TripCheckin {
  id: string;
  date: string;
  water: boolean;
  food: boolean;
  mood: TripMood;
  note?: string;
}

export interface StoredTrip {
  id: string;
  listingId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  pets: number;
  nights: number;
  createdAt: string;
  demo?: boolean;
  service?: ServiceId;
  payment?: "pix" | "cartao";
  /** Dono do espaço (para o split do pagamento), quando conhecido. */
  hostId?: string;
  subtotalPrice?: number;
  status?: "aguardando_pagamento" | "confirmada" | "cancelada" | "expirada" | "concluida";
  paymentStatus?: "pendente" | "pago" | "falhou" | "expirado" | "reembolsado" | "parcialmente_reembolsado";
  paymentExpiresAt?: string;
  petIds?: string[];
  careNotes?: string;
  backupListingId?: string;
  failoverAt?: string;
  shareToken?: string;
  reportNotes?: string;
  checkins?: TripCheckin[];
}

export interface StoredPet {
  id: string;
  name: string;
  species: SpeciesId;
  size: PetSizeId;
  age: string;
  breed?: string;
  notes?: string;
  image?: string | null;
}

export interface ChatMessage {
  id: string;
  from: "tutor" | "host";
  text: string;
  at: string;
}

export interface StoredConversation {
  id: string;
  listingId: string;
  hostName: string;
  messages: ChatMessage[];
  unread: number;
  blocked?: boolean;
}

export interface StoredMeetGreet {
  id: string;
  listingId: string;
  date: string;
  time: string;
  note: string;
  status: "pendente" | "confirmado" | "cancelado";
  createdAt: string;
}

export interface StoredReview {
  id: string;
  listingId: string;
  author: string;
  pet: string;
  rating: number;
  date: string;
  text: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  isGuest: boolean;
  image: string | null;
}
