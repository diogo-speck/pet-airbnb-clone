"use client";

/**
 * Mapa do HospedaPet (Leaflet + OpenStreetMap, sem chave).
 *
 * Dois usos:
 * - `picker`: o anfitrião toca/arrasta o pino para marcar onde o
 *   espaço fica. O valor salvo é arredondado (~100 m) por quem chama.
 * - `display`: página do espaço, com círculo de localização
 *   aproximada — nunca o endereço exato.
 *
 * Se os tiles não carregarem (sem internet), o mapa continua clicável
 * no modo picker e a publicação segue com cidade/bairro.
 */

import L from "leaflet";
import { useEffect, useState } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import type { Coordinates } from "@/lib/geo";

// Turbopack only builds StaticImageData for project-local images; assets
// pulled out of node_modules arrive as a bare URL string.
const assetUrl = (asset: string | { src: string }) =>
  typeof asset === "string" ? asset : asset.src;

// @ts-expect-error -- Leaflet keeps `_getIconUrl` off its public types
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: assetUrl(markerIcon2x),
  iconUrl: assetUrl(markerIcon),
  shadowUrl: assetUrl(markerShadow),
});

const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function Recenter({ center, zoom }: { center: Coordinates; zoom: number }) {
  const map = useMap();
  const { latitude, longitude } = center;

  useEffect(() => {
    map.setView([latitude, longitude], Math.max(map.getZoom(), zoom), {
      animate: true,
    });
    // Só recentra quando o centro muda de verdade (troca de cidade).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude]);

  return null;
}

function ClickToPlace({
  onPick,
}: {
  onPick: (value: Coordinates) => void;
}) {
  useMapEvents({
    click(event) {
      onPick({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });
  return null;
}

export interface LocationPickerProps {
  /** Centro inicial (cidade escolhida ou Itajaí). */
  center: Coordinates;
  /** Pino escolhido, ou null se o anfitrião ainda não marcou. */
  value: Coordinates | null;
  onChange: (value: Coordinates | null) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  center,
  value,
  onChange,
}) => {
  const [tilesFailed, setTilesFailed] = useState(false);
  const pin = value ?? center;

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-line">
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={13}
        scrollWheelZoom={false}
        className="z-0 h-[260px] w-full"
        aria-label="Mapa para marcar onde o espaço fica"
      >
        <TileLayer
          url={TILE_URL}
          attribution={TILE_ATTRIBUTION}
          eventHandlers={{
            tileerror: () => setTilesFailed(true),
            tileload: () => setTilesFailed(false),
          }}
        />
        <Recenter center={value ? pin : center} zoom={13} />
        <ClickToPlace onPick={onChange} />
        <Marker
          position={[pin.latitude, pin.longitude]}
          draggable
          eventHandlers={{
            dragend(event) {
              const latlng = (event.target as L.Marker).getLatLng();
              onChange({ latitude: latlng.lat, longitude: latlng.lng });
            },
          }}
        />
        {value && (
          <Circle
            center={[value.latitude, value.longitude]}
            radius={400}
            pathOptions={{
              color: "#c9472f",
              fillColor: "#c9472f",
              fillOpacity: 0.15,
              weight: 2,
            }}
          />
        )}
      </MapContainer>
      {tilesFailed && (
        <p className="pointer-events-none absolute inset-x-3 bottom-3 z-[500] rounded-xl bg-white/95 px-3 py-2 text-center text-xs font-bold text-muted shadow">
          O mapa não carregou agora — sem problema: você pode publicar só
          com cidade e bairro, ou tocar no mapa para marcar mesmo assim.
        </p>
      )}
    </div>
  );
};

export interface ApproximateMapProps {
  center: Coordinates;
  label: string;
}

/** Mapa da página do espaço: círculo aproximado, sem pino exato. */
export const ApproximateMap: React.FC<ApproximateMapProps> = ({
  center,
  label,
}) => {
  const [tilesFailed, setTilesFailed] = useState(false);

  if (tilesFailed) {
    return null;
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line">
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={14}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        zoomControl={false}
        className="z-0 h-[280px] w-full"
        aria-label={`Mapa de localização aproximada: ${label}`}
      >
        <TileLayer
          url={TILE_URL}
          attribution={TILE_ATTRIBUTION}
          eventHandlers={{ tileerror: () => setTilesFailed(true) }}
        />
        <Circle
          center={[center.latitude, center.longitude]}
          radius={450}
          pathOptions={{
            color: "#c9472f",
            fillColor: "#c9472f",
            fillOpacity: 0.18,
            weight: 2,
          }}
        />
      </MapContainer>
      <p className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-ink shadow">
        {label}
      </p>
    </div>
  );
};
