import type { Metadata } from "next";
import Image from "next/image";
import logo from "@/imagens/logo.webp";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { FormularioEntrada } from "./formulario";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaEntrada() {
  return (
    <main className="entrar">
      <h1 className="so-leitor">Harmonia</h1>
      <Image
        src={logo}
        alt=""
        className="entrar-logo"
        sizes="224px"
        loading="eager"
      />

      {!supabaseConfigurado && (
        <p className="aviso aviso-atencao">
          O sistema ainda não foi ligado ao banco de dados. Crie o arquivo{" "}
          <code>.env.local</code> seguindo o <code>.env.example</code> e
          reinicie o servidor.
        </p>
      )}

      <FormularioEntrada desligado={!supabaseConfigurado} />

      <p className="entrar-rodape">
        Acesso restrito. Não há cadastro: peça seu usuário a quem administra o
        sistema.
      </p>
    </main>
  );
}
