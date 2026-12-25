import {
  NETWORK_ERROR_MESSAGE,
  supabaseConfig,
  type SupabaseSession,
} from "@/lib/supabase-account";

/**
 * Fotos reais no Supabase Storage (bucket público "photos").
 * Leitura pública; escrita só do dono na própria pasta
 * {auth.uid()}/{perfil|pet|espaco}/... (docs/supabase-photos-storage.sql).
 * A imagem é comprimida/redimensionada no aparelho antes de enviar.
 */

export type PhotoKind = "perfil" | "pet" | "espaco";

export const PHOTO_BUCKET = "photos";
export const MAX_PHOTO_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_DIMENSION: Record<PhotoKind, number> = {
  perfil: 512,
  pet: 1024,
  espaco: 1600,
};
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validatePhotoFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return "Escolha uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > MAX_PHOTO_INPUT_BYTES) {
    return "Essa imagem é muito grande (máximo de 15 MB).";
  }
  if (file.size === 0) {
    return "Esse arquivo está vazio.";
  }
  return null;
}

/** Caminho no bucket: sempre dentro da pasta do próprio usuário. */
export function photoPath(
  userId: string,
  kind: PhotoKind,
  id: string = crypto.randomUUID(),
): string {
  return `${userId}/${kind}/${id}.jpg`;
}

export function publicPhotoUrl(baseUrl: string, path: string): string {
  return `${baseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

/** Extrai o caminho do bucket de uma URL pública nossa; null se não for. */
export function photoPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
  const at = url.indexOf(marker);
  if (at < 0) return null;
  const path = decodeURIComponent(url.slice(at + marker.length).split("?")[0]);
  return path || null;
}

async function compressPhoto(file: File, kind: PhotoKind): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    // Sem suporte a createImageBitmap: envia o original se couber no
    // limite do bucket (5 MB); senão avisa em vez de falhar calado.
    if (file.size <= 5 * 1024 * 1024) return file;
    throw new Error("Não consegui preparar essa imagem. Tente uma menor.");
  }
  const max = MAX_DIMENSION[kind];
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não consegui preparar essa imagem.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.82),
  );
  if (!blob) throw new Error("Não consegui preparar essa imagem.");
  return blob;
}

function requirePhotoConfig() {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase não configurado nesta versão.");
  return config;
}

/** Envia a foto e devolve a URL pública. Erro visível, nunca sucesso falso. */
export async function uploadPhoto(
  session: SupabaseSession,
  kind: PhotoKind,
  file: File,
): Promise<string> {
  const invalid = validatePhotoFile(file);
  if (invalid) throw new Error(invalid);
  const config = requirePhotoConfig();
  const blob = await compressPhoto(file, kind);
  const path = photoPath(session.userId, kind);
  let response: Response;
  try {
    response = await fetch(
      `${config.url}/storage/v1/object/${PHOTO_BUCKET}/${path}`,
      {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "image/jpeg",
          "x-upsert": "false",
        },
        body: blob,
      },
    );
  } catch {
    // Rede caiu no meio do envio (ex.: 4G): nunca vazar "Failed to fetch".
    throw new Error(
      "A conexão caiu ao enviar a foto. Confira a internet e tente de novo — o formulário continua aqui.",
    );
  }
  if (!response.ok) {
    await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      throw new Error("Sua sessão expirou. Entre de novo para enviar fotos.");
    }
    if (response.status === 413) {
      throw new Error("Essa imagem é muito grande. Tente uma menor.");
    }
    throw new Error("Não foi possível enviar a foto. Tente de novo.");
  }
  return publicPhotoUrl(config.url, path);
}

/** Apaga o arquivo do bucket (só funciona na própria pasta, via RLS). */
export async function deletePhoto(
  session: SupabaseSession,
  url: string | null | undefined,
): Promise<void> {
  const path = photoPathFromUrl(url);
  if (!path || !path.startsWith(`${session.userId}/`)) return;
  const config = requirePhotoConfig();
  let response: Response;
  try {
    response = await fetch(
      `${config.url}/storage/v1/object/${PHOTO_BUCKET}/${path}`,
      {
        method: "DELETE",
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
  if (!response.ok) {
    throw new Error("Não foi possível apagar a foto antiga.");
  }
}
