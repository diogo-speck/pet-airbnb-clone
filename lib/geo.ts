/**
 * Geografia do HospedaPet: coordenadas aproximadas dos espaços.
 *
 * Privacidade: nunca guardamos nem mostramos o endereço exato. O pino
 * que o anfitrião escolhe no mapa é arredondado para 3 casas decimais
 * (~100 m) antes de salvar, e a página do espaço mostra um círculo de
 * localização aproximada, como no Airbnb.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Centro aproximado das cidades atendidas (para abrir o mapa). */
export const CITY_COORDINATES: Record<string, Coordinates> = {
  "Itajaí": { latitude: -26.908, longitude: -48.662 },
  "São Paulo": { latitude: -23.551, longitude: -46.633 },
  "Rio de Janeiro": { latitude: -22.907, longitude: -43.173 },
  "Florianópolis": { latitude: -27.595, longitude: -48.548 },
  Curitiba: { latitude: -25.429, longitude: -49.271 },
  "Belo Horizonte": { latitude: -19.92, longitude: -43.937 },
  Salvador: { latitude: -12.971, longitude: -38.501 },
  Atibaia: { latitude: -23.117, longitude: -46.55 },
};

/** Padrão quando a cidade ainda não foi escolhida: Itajaí/SC. */
export const DEFAULT_MAP_CENTER: Coordinates = CITY_COORDINATES["Itajaí"];

export function cityCoordinates(city: string | undefined): Coordinates {
  return (city && CITY_COORDINATES[city]) || DEFAULT_MAP_CENTER;
}

/**
 * Coordenadas aproximadas (bairro) dos 17 lugares do catálogo inicial.
 * Servem para o mapa e para a busca "perto de mim" antes de qualquer
 * anfitrião real marcar o próprio pino.
 */
export const SEED_LISTING_COORDINATES: Record<string, Coordinates> = {
  "casa-vila-madalena": { latitude: -23.557, longitude: -46.685 },
  "refugio-gatos-pinheiros": { latitude: -23.567, longitude: -46.702 },
  "sitio-atibaia": { latitude: -23.117, longitude: -46.55 },
  "creche-moema": { latitude: -23.601, longitude: -46.665 },
  "casa-praia-florianopolis": { latitude: -27.435, longitude: -48.499 },
  "cobertura-gatos-rio": { latitude: -22.918, longitude: -43.188 },
  "casa-verde-curitiba": { latitude: -25.443, longitude: -49.24 },
  "creche-savassi": { latitude: -19.935, longitude: -43.936 },
  "passeio-ibirapuera": { latitude: -23.589, longitude: -46.634 },
  "visitas-com-bia": { latitude: -23.535, longitude: -46.679 },
  "casa-santo-antonio": { latitude: -12.964, longitude: -38.507 },
  "casa-tutor-botafogo": { latitude: -22.945, longitude: -43.18 },
  "treino-perdizes": { latitude: -23.538, longitude: -46.676 },
  "treino-rio-botafogo": { latitude: -22.932, longitude: -43.176 },
  "toca-senior-pinheiros": { latitude: -23.564, longitude: -46.698 },
  "territorio-exotico-moema": { latitude: -23.604, longitude: -46.662 },
  "santuario-1x1-curitiba": { latitude: -25.453, longitude: -49.281 },
};

export function isValidCoordinates(
  value: Partial<Coordinates> | null | undefined,
): value is Coordinates {
  return (
    typeof value?.latitude === "number" &&
    typeof value?.longitude === "number" &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    value.latitude >= -90 &&
    value.latitude <= 90 &&
    value.longitude >= -180 &&
    value.longitude <= 180
  );
}

/**
 * Arredonda para ~100 m: o banco guarda a região, não a porta da casa.
 */
export function approximateCoordinates(value: Coordinates): Coordinates {
  return {
    latitude: Math.round(value.latitude * 1000) / 1000,
    longitude: Math.round(value.longitude * 1000) / 1000,
  };
}

/** Distância em linha reta (haversine), em quilômetros. */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const earthRadiusKm = 6371;
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(to.latitude - from.latitude);
  const dLng = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** "a 850 m" / "a 3,2 km" / "a 42 km" para mostrar no card. */
export function formatDistance(km: number): string {
  if (!Number.isFinite(km)) return "";
  if (km < 1) {
    return `a ${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`;
  }
  if (km < 10) {
    return `a ${km.toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} km`;
  }
  return `a ${Math.round(km).toLocaleString("pt-BR")} km`;
}
