"use client";

import { usePreferences, type SwipeSensitivity } from "./preferences";

/**
 * Configurações do aparelho, no Perfil: arrastar para trocar de aba
 * (liga/desliga + sensibilidade) e alto contraste (modo escuro),
 * liga/desliga. Tudo persistido neste aparelho e aplicado na hora.
 */
function Switch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-extrabold text-ink">{label}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-11 w-[68px] shrink-0 rounded-full border-2 transition ${
          checked
            ? "border-coral bg-coral"
            : "border-line bg-sand"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white shadow transition-all ${
            checked ? "left-[30px]" : "left-[3px]"
          }`}
        />
        <span className="sr-only">{checked ? "Ligado" : "Desligado"}</span>
      </button>
    </div>
  );
}

/** Versão exibida nas Configurações; manter igual ao versionName do
 * android/app/build.gradle a cada APK novo, para conferir no aparelho
 * qual versão está instalada. */
export const APP_VERSION = "1.16";

export default function Settings() {
  const { preferences, theme, update } = usePreferences();
  const contrastOn = theme === "contraste";

  return (
    <section
      id="configuracoes"
      aria-labelledby="configuracoes-titulo"
      className="mt-6 scroll-mt-24 rounded-[28px] border border-line bg-white p-5 sm:p-7"
    >
      <h2
        id="configuracoes-titulo"
        className="font-display text-2xl font-semibold text-ink"
      >
        Configurações
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Valem neste aparelho e ficam guardadas para a próxima abertura.
      </p>

      <div className="mt-2 divide-y divide-line">
        <Switch
          label="Arrastar para trocar de aba"
          description="Arraste para o lado nas telas principais para ir à aba vizinha da barra inferior."
          checked={preferences.swipeEnabled}
          onChange={(next) => update({ swipeEnabled: next })}
        />

        {preferences.swipeEnabled && (
          <fieldset className="py-4">
            <legend className="text-sm font-extrabold text-ink">
              Sensibilidade do arrastar
            </legend>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              Alta reage a arrastos mais curtos e rápidos.
            </p>
            <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Sensibilidade do arrastar">
              {(
                [
                  { value: "normal", label: "Normal" },
                  { value: "alta", label: "Alta" },
                ] as { value: SwipeSensitivity; label: string }[]
              ).map((option) => {
                const selected =
                  preferences.swipeSensitivity === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      update({ swipeSensitivity: option.value })
                    }
                    className={`h-11 rounded-xl border-2 px-5 text-sm font-extrabold transition ${
                      selected
                        ? "border-coral bg-coral text-white"
                        : "border-line bg-white text-ink hover:border-coral"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <Switch
          label="Alto contraste (modo escuro)"
          description={
            preferences.theme === null
              ? "Fundo escuro com texto bem legível. Por enquanto segue o tema do aparelho; ao ligar ou desligar, a sua escolha fica guardada."
              : "Fundo escuro com texto bem legível, para usar à noite ou enxergar melhor."
          }
          checked={contrastOn}
          onChange={(next) =>
            update({ theme: next ? "contraste" : "claro" })
          }
        />
      </div>

      <p className="mt-2 text-xs font-bold text-muted">
        HospedaPet versão {APP_VERSION}
      </p>
    </section>
  );
}
