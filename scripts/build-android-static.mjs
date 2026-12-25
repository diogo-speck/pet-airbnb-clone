/**
 * Gera a exportação estática do HospedaPet que vai dentro do APK.
 *
 * O app da `main` é um Next.js com rotas de servidor (Prisma/NextAuth
 * legados). Para o APK funcionar sozinho no aparelho — sem site
 * publicado — esta variante estática mantém só a experiência pet
 * (catálogo, login e escrita direto no Supabase, como no Space) e
 * remove o legado de servidor numa cópia temporária:
 *
 *   .android-build/  cópia da fonte sem api/actions/legado
 *   out/             exportação estática (webDir do Capacitor)
 *
 * Ajustes da variante ficam em android/static-overlay/ (páginas com
 * generateStaticParams + rota "local" para registros criados no
 * aparelho) e em patches pontuais abaixo. A fonte da main não muda.
 *
 * Configuração embutida no build (pública por desenho, RLS protege):
 *   NEXT_PUBLIC_SUPABASE_URL       padrão: projeto hospedapet
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY  obrigatória (chave anon/publishable
 *                                  do painel do Supabase; nunca a
 *                                  service_role nem a senha do banco)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const staging = path.join(root, ".android-build");
const overlay = path.join(root, "android", "static-overlay");

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://vepzpsajuqafemeubvkq.supabase.co";
// Aceita a chave pura ou o JSON {"name":"anon","api_key":"..."} do
// helper da Management API. Embutir o JSON inteiro como chave faz o
// Supabase responder "Invalid API key" (regressão de 23/12/2026).
function normalizeAnonKey(raw) {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  if (!trimmed) return null;
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      return typeof parsed.api_key === "string" && parsed.api_key.trim()
        ? parsed.api_key.trim()
        : null;
    } catch {
      return null;
    }
  }
  return trimmed;
}
const anonKey = normalizeAnonKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
if (!anonKey) {
  console.error(
    "Defina NEXT_PUBLIC_SUPABASE_ANON_KEY (chave anon/publishable do projeto Supabase) antes de gerar o app Android.",
  );
  process.exit(1);
}

// 1) Cópia limpa da fonte (sem build anterior, sem o próprio Android).
fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });
const skipTop = new Set([
  "node_modules",
  ".next",
  "out",
  "android",
  "capacitor",
  ".android-build",
  ".git",
  "dist",
  "tests",
  "prisma",
  "pages",
]);
for (const entry of fs.readdirSync(root)) {
  if (skipTop.has(entry)) continue;
  fs.cpSync(path.join(root, entry), path.join(staging, entry), {
    recursive: true,
  });
}

// 2) Remove o legado de servidor: rotas de API, actions e a UI antiga
//    do clone. A experiência pet fala direto com o Supabase.
const legacy = [
  "app/actions",
  "app/api",
  "app/favorites",
  "app/properties",
  "app/reservations",
  "app/trips",
  "app/libs",
  "app/components/Avatar.tsx",
  "app/components/Button.tsx",
  "app/components/CategoryBox.tsx",
  "app/components/ClientOnly.tsx",
  "app/components/Container.tsx",
  "app/components/EmptyState.tsx",
  "app/components/Heading.tsx",
  "app/components/HeartButton.tsx",
  "app/components/Inputs",
  "app/components/Loader.tsx",
  "app/components/Map.tsx",
  "app/components/listings",
  "app/components/modals",
  "app/components/navbar",
  "app/hooks/useCountries.ts",
  "app/hooks/useFavorite.ts",
  "app/hooks/useLoginModal.ts",
  "app/hooks/useRegisterModal.ts",
  "app/hooks/useRentModal.ts",
  "app/hooks/useSearchModal.ts",
  "app/listings/[listingId]/ListingClient.tsx",
  "lib/auth.ts",
  "lib/db.ts",
  "lib/seed.ts",
  "lib/serializers.ts",
  "lib/state.ts",
  "proxy.ts",
];
for (const rel of legacy) {
  fs.rmSync(path.join(staging, rel), { recursive: true, force: true });
}

// 3) Overlay estático (next.config de exportação + páginas locais).
fs.cpSync(overlay, staging, { recursive: true });

// 4) Patches pontuais: registros criados no aparelho não têm página
//    pré-gerada, então viajam pela rota "local" + query string.
function patch(rel, replacements) {
  const file = path.join(staging, rel);
  let text = fs.readFileSync(file, "utf8");
  for (const [from, to] of replacements) {
    if (!text.includes(from)) {
      throw new Error(`Patch não encontrou o trecho esperado em ${rel}`);
    }
    text = text.replace(from, to);
  }
  fs.writeFileSync(file, text);
}

patch("app/components/pet/data.ts", [
  [
    `/** Link to a listing detail. Every listing lives in the database. */
export function listingHref(id: string): string {
  return \`/listings/\${encodeURIComponent(id)}\`;
}`,
    `/**
 * Link to a listing detail. Seed listings have pre-rendered pages;
 * listings published in the app travel via the local page + query.
 */
export function listingHref(id: string): string {
  return STATIC_LISTING_IDS.has(id)
    ? \`/listings/\${encodeURIComponent(id)}\`
    : \`/listings/local?id=\${encodeURIComponent(id)}\`;
}`,
  ],
  [
    `/** Link to a conversation. Every conversation lives in the database. */
export function conversationHref(id: string): string {
  return \`/mensagens/\${encodeURIComponent(id)}\`;
}`,
    `/** Link to a conversation (same local-page pattern as listings). */
export function conversationHref(id: string): string {
  return id === "conv-casa-vila-madalena"
    ? \`/mensagens/\${encodeURIComponent(id)}\`
    : \`/mensagens/local?id=\${encodeURIComponent(id)}\`;
}`,
  ],
]);

patch("app/reservas/TripExtras.tsx", [
  [
    "const link = `${window.location.origin}/acompanhar/${trip.shareToken}`;",
    "const link = `${window.location.origin}/acompanhar/local?token=${trip.shareToken}`;",
  ],
  [
    "href={`/acompanhar/${trip.shareToken}`}",
    "href={`/acompanhar/local?token=${trip.shareToken}`}",
  ],
]);

// 5) package.json da variante: sem postinstall do Prisma.
const pkgPath = path.join(staging, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
delete pkg.scripts.postinstall;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

// 6) Reaproveita o node_modules da raiz e builda a exportação.
const modules = path.join(root, "node_modules");
if (!fs.existsSync(modules)) {
  console.error("node_modules não encontrado. Rode `pnpm install` antes.");
  process.exit(1);
}
fs.symlinkSync(modules, path.join(staging, "node_modules"), "junction");

execFileSync(
  process.execPath,
  [path.join(modules, "next", "dist", "bin", "next"), "build"],
  {
    cwd: staging,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey,
    },
  },
);

// 7) Publica a exportação em out/ (webDir do Capacitor).
fs.rmSync(path.join(root, "out"), { recursive: true, force: true });
fs.cpSync(path.join(staging, "out"), path.join(root, "out"), {
  recursive: true,
});

// 8) Toda rota linkada precisa existir na exportação; rota sem página
//    vira tela de erro do WebView no aparelho.
execFileSync(
  process.execPath,
  [path.join(root, "scripts", "check-static-routes.mjs")],
  { stdio: "inherit" },
);
console.log("Exportação estática pronta em out/ para o Capacitor.");
