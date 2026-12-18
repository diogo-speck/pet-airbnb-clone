import { redirect } from "next/navigation";

/** Legacy route kept only as a redirect in the static Space build. */
export default function LegacyRedirectPage() {
  redirect("/favoritos");
}
