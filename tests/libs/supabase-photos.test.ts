import { afterEach, describe, expect, it, vi } from "vitest";

import {
  photoPath,
  uploadPhoto,
  photoPathFromUrl,
  publicPhotoUrl,
  validatePhotoFile,
} from "@/lib/supabase-photos";

describe("validatePhotoFile", () => {
  it("aceita JPG/PNG/WebP dentro do limite", () => {
    expect(validatePhotoFile({ type: "image/jpeg", size: 1024 })).toBeNull();
    expect(validatePhotoFile({ type: "image/png", size: 1024 })).toBeNull();
    expect(validatePhotoFile({ type: "image/webp", size: 1024 })).toBeNull();
  });

  it("recusa tipo não suportado, arquivo vazio e gigante", () => {
    expect(validatePhotoFile({ type: "image/gif", size: 1024 })).toContain(
      "JPG",
    );
    expect(validatePhotoFile({ type: "image/jpeg", size: 0 })).toContain(
      "vazio",
    );
    expect(
      validatePhotoFile({ type: "image/jpeg", size: 16 * 1024 * 1024 }),
    ).toContain("15 MB");
  });
});

describe("photoPath", () => {
  it("fica sempre dentro da pasta do próprio usuário", () => {
    expect(photoPath("user-1", "perfil", "abc")).toBe("user-1/perfil/abc.jpg");
    expect(photoPath("user-1", "espaco", "xyz")).toBe("user-1/espaco/xyz.jpg");
  });

  it("monta e desfaz a URL pública", () => {
    const url = publicPhotoUrl(
      "https://projeto.supabase.co",
      "user-1/pet/abc.jpg",
    );
    expect(url).toBe(
      "https://projeto.supabase.co/storage/v1/object/public/photos/user-1/pet/abc.jpg",
    );
    expect(photoPathFromUrl(url)).toBe("user-1/pet/abc.jpg");
    expect(photoPathFromUrl("/images/pet/l1.jpg")).toBeNull();
    expect(photoPathFromUrl(null)).toBeNull();
  });
});

describe("uploadPhoto com rede caindo", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("traduz Failed to fetch para pt-BR, sem vazar inglês", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://projeto.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-teste";
    vi.stubGlobal("createImageBitmap", vi.fn(async () => { throw new Error("sem suporte"); }));
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    const file = new File(["foto"], "foto.jpg", { type: "image/jpeg" });
    await expect(
      uploadPhoto(
        { accessToken: "t", refreshToken: "r", expiresAt: 0, userId: "user-1", email: null },
        "espaco",
        file,
      ),
    ).rejects.toThrow(/conexão caiu ao enviar a foto/);
  });
});
