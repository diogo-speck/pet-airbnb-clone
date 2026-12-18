import { prisma } from "../lib/db";
import { ensureSeeded } from "../lib/seed";

/**
 * Seed idempotente dos dados de demonstração (anfitriões, lugares,
 * avaliações e conta demo). O servidor também chama `ensureSeeded()` na
 * primeira requisição; este script permite popular o banco novo de forma
 * explícita: `pnpm db:seed`.
 */
async function main() {
  await ensureSeeded();

  const [users, listings, reviews] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.review.count(),
  ]);

  console.log(
    `Seed concluído: ${users} usuários, ${listings} lugares, ${reviews} avaliações.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
