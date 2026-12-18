/**
 * Legacy database client isolated from the static Space build.
 *
 * The Colo demo keeps its data in the browser (localStorage), so this branch
 * intentionally has no Prisma/database connection. The legacy actions and API
 * routes that imported this module are excluded from the static build.
 */
const prisma = new Proxy(
  {},
  {
    get() {
      throw new Error("Banco de dados indisponível na versão estática do Colo.");
    },
  },
);

export default prisma as never;
