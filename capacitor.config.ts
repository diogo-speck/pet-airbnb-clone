import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Casca Android (Capacitor) do HospedaPet.
 *
 * Por padrão o APK carrega a exportação estática embarcada (`out/`,
 * gerada por `pnpm android:static`): o app funciona sozinho no
 * aparelho, com catálogo, login e escrita direto no Supabase — a
 * mesma conta e os mesmos registros do Space/site.
 *
 * Para desenvolvimento contra um servidor Next.js (emulador ou site
 * publicado), defina CAPACITOR_SERVER_URL antes de `pnpm android:sync`
 * e o app volta a carregar essa URL em vez do bundle.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL;

const config: CapacitorConfig = {
  appId: "app.hospedapet.demo",
  appName: "HospedaPet",
  webDir: "out",
  backgroundColor: "#fbf7f0",
  server: {
    // Se uma navegação completa falhar no WebView, volta para a home
    // do app em vez da tela de erro do sistema ("This page couldn't
    // load"). Vale também sem server.url (bundle embarcado).
    errorPath: "index.html",
    ...(serverUrl
      ? {
          url: serverUrl,
          cleartext: serverUrl.startsWith("http://"),
        }
      : {}),
  },
  android: {
    backgroundColor: "#fbf7f0",
  },
};

export default config;
