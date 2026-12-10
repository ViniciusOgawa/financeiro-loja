import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  pluralDeContas,
  somarContas,
  TabelaDeContas,
  type Conta,
} from "@/componentes/tabela-de-contas";
import {
  diaDoMomento,
  formatarData,
  formatarMoeda,
  hoje,
} from "@/lib/formato";
import { somarDias } from "@/lib/meses";
import { criarClienteServidor } from "@/lib/supabase/server";
import { buscarUltimosLancados } from "@/lib/ultimos";
import { exigirUsuario } from "@/lib/usuario";

export const metadata: Metadata = { title: "Últimos lançados" };

/** Quantos boletos a tela mostra. */
const QUANTOS = 100;

export default async function PaginaUltimosLancados() {
  await exigirUsuario();
  const dataDeHoje = hoje();
  const ontem = somarDias(dataDeHoje, -1);

  const supabase = await criarClienteServidor();
  const { boletos, erro } = await buscarUltimosLancados(supabase, QUANTOS);

  // Um grupo para cada dia de lançamento, com o total para conferir com a
  // pilha de papel.
  const porDia = new Map<string, Conta[]>();
  for (const boleto of boletos) {
    const dia = diaDoMomento(boleto.criado_em);
    porDia.set(dia, [...(porDia.get(dia) ?? []), boleto]);
  }

  const nomeDoDia = (dia: string) =>
    dia === dataDeHoje
      ? `Lançados hoje, ${formatarData(dia)}`
      : dia === ontem
        ? `Lançados ontem, ${formatarData(dia)}`
        : `Lançados em ${formatarData(dia)}`;

  return (
    <>
      <div className="pagina-titulo">
        <h1>Últimos lançados</h1>
        <Link href="/contas/nova" className="botao botao-principal">
          <Plus className="icone" aria-hidden />
          Lançar boleto
        </Link>
      </div>

      <p className="suave espaco-abaixo">
        Os boletos na ordem em que foram lançados, do mais novo para o mais
        antigo. Compare a quantidade e o total de cada dia com os boletos em
        papel.
      </p>

      {erro && (
        <p className="aviso aviso-erro" role="alert">
          Não foi possível carregar os boletos.
        </p>
      )}

      {!erro && boletos.length === 0 && (
        <section className="caixa vazio">
          <h2>Nenhum boleto lançado ainda</h2>
        </section>
      )}

      {[...porDia].map(([dia, doDia]) => (
        <section key={dia} className="caixa espaco-abaixo">
          <div className="caixa-cabecalho lista-cabecalho">
            <span>{nomeDoDia(dia)}</span>
            <span className="numero">
              {pluralDeContas(doDia.length)}, {formatarMoeda(somarContas(doDia))}
            </span>
          </div>
          <TabelaDeContas
            contas={doDia}
            dataDeHoje={dataDeHoje}
            comAno
            comHora
          />
        </section>
      ))}

      {boletos.length === QUANTOS && (
        <p className="suave">
          Mostrando os {QUANTOS} últimos. O dia mais antigo da lista pode estar
          incompleto.
        </p>
      )}
    </>
  );
}
