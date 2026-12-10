import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BotaoEnviar } from "@/componentes/botao-enviar";
import { BotaoTema } from "@/componentes/botao-tema";
import { Navegacao } from "@/componentes/navegacao";
import { ProgressoDaNavegacao } from "@/componentes/progresso-da-navegacao";
import logo from "@/imagens/logo.webp";
import { exigirUsuario } from "@/lib/usuario";
import { sair } from "../login/actions";

// As telas internas dependem de quem está logado: nunca são geradas no build.
export const dynamic = "force-dynamic";

export default async function LayoutInterno({ children }: LayoutProps<"/">) {
  const usuario = await exigirUsuario();

  return (
    <div className="casca">
      <Suspense>
        <ProgressoDaNavegacao />
      </Suspense>

      <header className="cabecalho">
        <div className="cabecalho-dentro">
          <Link href="/" className="cabecalho-marca" aria-label="Harmonia, início">
            <Image
              src={logo}
              alt=""
              className="cabecalho-logo"
              sizes="136px"
              loading="eager"
            />
            <span className="cabecalho-nome">Harmonia</span>
          </Link>

          <Navegacao />

          <div className="cabecalho-usuario">
            <span className="cabecalho-usuario-nome">{usuario.nome}</span>
            <BotaoTema />
            <form action={sair}>
              <BotaoEnviar>
                <LogOut className="icone" aria-hidden />
                Sair
              </BotaoEnviar>
            </form>
          </div>
        </div>
      </header>

      <main className="pagina">{children}</main>
    </div>
  );
}
