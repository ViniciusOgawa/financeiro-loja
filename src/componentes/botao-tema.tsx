"use client";

import { Moon, Sun } from "lucide-react";
import { COOKIE_DO_TEMA } from "@/lib/tema";

const UM_ANO_EM_SEGUNDOS = 60 * 60 * 24 * 365;

/** Troca entre o tema claro e o escuro e guarda a escolha neste navegador. */
export function BotaoTema() {
  function trocar() {
    const raiz = document.documentElement;
    const novo = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
    raiz.dataset.tema = novo;
    document.cookie = `${COOKIE_DO_TEMA}=${novo}; path=/; max-age=${UM_ANO_EM_SEGUNDOS}; samesite=lax`;
  }

  return (
    <button
      type="button"
      className="botao"
      onClick={trocar}
      aria-label="Trocar entre tema claro e escuro"
      title="Trocar entre tema claro e escuro"
    >
      <Moon className="icone tema-lua" aria-hidden />
      <Sun className="icone tema-sol" aria-hidden />
    </button>
  );
}
