"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import { useDemo } from "@/app/components/pet/DemoProvider";
import { PhotoPicker } from "@/app/components/pet/Photo";
import { useAuthModal } from "@/app/hooks/usePetUI";
import useScrollToTop from "@/app/hooks/useScrollToTop";

const ProfileClient = () => {
  useScrollToTop();
  const { user, ready, setProfilePhoto } = useDemo();
  const openAuth = useAuthModal((state) => state.open);
  const [busy, setBusy] = useState(false);
  const loggedIn = Boolean(user && !user.isGuest);

  const change = async (file: File | null) => {
    setBusy(true);
    try {
      await setProfilePhoto(file);
      toast.success(file ? "Foto de perfil atualizada." : "Foto removida.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-4 pt-8 sm:px-8 md:pt-12">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
        Sua conta
      </p>
      <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
        Meu perfil
      </h1>

      <div className="mt-8 rounded-[28px] border border-line bg-white p-5 shadow-[0_12px_34px_rgba(34,48,42,0.07)] sm:p-7">
        {!ready ? (
          <div className="h-24 animate-pulse rounded-2xl bg-sand/60" />
        ) : loggedIn ? (
          <>
            <p className="text-lg font-extrabold text-ink">{user?.name}</p>
            <p className="mb-5 text-sm text-muted">
              {user?.email ?? "Conta HospedaPet"}
            </p>
            <PhotoPicker
              round
              busy={busy}
              src={user?.image}
              label="Foto de perfil"
              onPick={(file) => change(file)}
              onRemove={() => change(null)}
            />
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Sem foto, mostramos o boneco padrão. A foto fica salva na sua
              conta e aparece no app e em qualquer versão em que você entrar.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-muted">
              Entre na sua conta para colocar uma foto de perfil e salvar
              fotos dos seus pets e espaços.
            </p>
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="mt-5 inline-flex h-12 items-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              Entrar ou criar conta
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfileClient;
