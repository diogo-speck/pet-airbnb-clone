/**
 * Legacy API isolated from the static Space build: the demo keeps its data
 * in the browser, so there is no server endpoint to call.
 */
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    { error: "API legada indisponível na versão estática do HospedaPet." },
    { status: 410 },
  );
}

export function generateStaticParams() {
  return [{ reservationId: "legado" }];
}
