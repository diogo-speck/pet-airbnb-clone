import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Casca Android (Capacitor) do HospedaPet.
 *
 * O app carrega o site HospedaPet publicado (Next.js + banco de dados +
 * login). Por padrão usa o servidor de desenvolvimento no emulador
 * Android (10.0.2.2 aponta para o localhost do computador). Para gerar a
 * demo em aparelho real ou publicada, defina CAPACITOR_SERVER_URL com a
 * URL pública (https) antes de rodar `pnpm android:sync` / o build.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL ?? "http://10.0.2.2:3000";

const config: CapacitorConfig = {
  appId: "app.hospedapet.demo",
  appName: "HospedaPet",
  webDir: "capacitor/www",
  backgroundColor: "#fbf7f0",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    errorPath: "index.html",
  },
  android: {
    backgroundColor: "#fbf7f0",
  },
};

export default config;
