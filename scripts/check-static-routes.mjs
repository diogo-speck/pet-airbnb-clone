/**
 * Confere que toda rota linkada no app existe na exportação estática
 * (out/) que vai dentro do APK. Rota linkada sem página gerada vira
 * tela de erro do WebView no aparelho ("This page couldn't load"),
 * então o build do APK falha aqui antes de empacotar.
 *
 * Uso: node scripts/check-static-routes.mjs [diretorio-out]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.resolve(process.argv[2] ?? path.join(root, "out"));

// Rotas que o app linka/navega (menu, rodapé, fluxos) e precisam ter
// página na exportação. Dinâmicas viajam pela página "local".
export const EXPECTED_ROUTES = [
  "/",
  "/ajuda",
  "/anfitriao",
  "/favoritos",
  "/mensagens",
  "/mensagens/local",
  "/mensagens/conv-casa-vila-madalena",
  "/acompanhar/local",
  "/listings/local",
  "/perfil",
  "/pets",
  "/redefinir-senha",
  "/reservas",
  "/seguranca",
  "/seja-anfitriao",
  "/viagens",
  "/servicos/casa",
  "/servicos/creche",
  "/servicos/hospedagem",
  "/servicos/passeio",
  "/servicos/treino",
  "/servicos/visita",
];

function routeFile(route) {
  const clean = route.replace(/^\/|\/$/g, "");
  return clean
    ? path.join(outDir, clean, "index.html")
    : path.join(outDir, "index.html");
}

const problems = [];

for (const route of EXPECTED_ROUTES) {
  if (!fs.existsSync(routeFile(route))) {
    problems.push(`rota sem página na exportação: ${route}`);
  }
}

// Links internos presentes no HTML exportado também precisam resolver.
const hrefs = new Set();
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name === "index.html") {
      const html = fs.readFileSync(full, "utf8");
      for (const match of html.matchAll(/href="(\/[^"#?]*)"/g)) {
        hrefs.add(match[1]);
      }
    }
  }
}
if (fs.existsSync(outDir)) walk(outDir);
else problems.push(`exportação não encontrada em ${outDir}`);

for (const href of hrefs) {
  if (href.startsWith("/_next/")) {
    if (!fs.existsSync(path.join(outDir, href))) {
      problems.push(`asset linkado ausente: ${href}`);
    }
    continue;
  }
  if (!fs.existsSync(routeFile(href))) {
    problems.push(`link interno sem página: ${href}`);
  }
}

if (problems.length > 0) {
  console.error("Rotas da exportação estática com problema:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}
console.log(
  `Rotas OK: ${EXPECTED_ROUTES.length} rotas esperadas e ${hrefs.size} links internos resolvem em ${path.relative(root, outDir) || "out"}/.`,
);
