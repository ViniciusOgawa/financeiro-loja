import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatarValorDeCampo, hoje } from "@/lib/formato";
import {
  chaveMes,
  dataDoDia,
  deslocarMes,
  diasNoMes,
  lerMes,
  nomeMes,
} from "@/lib/meses";
import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirUsuario } from "@/lib/usuario";
import { COLUNAS_DA_VENDA, type LinhaDeVenda, type Venda } from "@/lib/vendas";
import { GradeDeVendas } from "./grade";

export const metadata: Metadata = { title: "Vendas" };

const campo = (valor: number) =>
  Number(valor) > 0 ? formatarValorDeCampo(Number(valor)) : "";

export default async function PaginaDeVendas({
  searchParams,
}: PageProps<"/vendas">) {
  await exigirUsuario();
  const parametros = await searchParams;
  const pedido = Array.isArray(parametros.mes)
    ? parametros.mes[0]
    : parametros.mes;

  const dataDeHoje = hoje();
  const mesAtual = lerMes(undefined, dataDeHoje);
  const mes = lerMes(pedido, dataDeHoje);
  const chave = chaveMes(mes);
  const vendoMesAtual = chave === chaveMes(mesAtual);

  // Só os dias que já chegaram.
  const dias = Array.from({ length: diasNoMes(mes) }, (_, indice) =>
    dataDoDia(mes, indice + 1),
  ).filter((dia) => dia <= dataDeHoje);

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("vendas")
    .select(COLUNAS_DA_VENDA)
    .gte("dia", dataDoDia(mes, 1))
    .lte("dia", dataDoDia(mes, diasNoMes(mes)));

  const iniciais: Record<string, LinhaDeVenda> = {};
  for (const venda of (data ?? []) as unknown as Venda[]) {
    iniciais[venda.dia] = {
      dinheiro: campo(venda.dinheiro),
      pix: campo(venda.pix),
      debito: campo(venda.debito),
      credito: campo(venda.credito),
      fechado: venda.fechado,
    };
  }

  return (
    <>
      <div className="pagina-titulo">
        <div className="mes-navegacao">
          <Link
            href={`/vendas?mes=${chaveMes(deslocarMes(mes, -1))}`}
            className="botao"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="icone" aria-hidden />
          </Link>
          <h1>{nomeMes(mes)}</h1>
          <Link
            href={`/vendas?mes=${chaveMes(deslocarMes(mes, 1))}`}
            className="botao"
            aria-label="Próximo mês"
          >
            <ChevronRight className="icone" aria-hidden />
          </Link>
          {!vendoMesAtual && (
            <Link href="/vendas" className="botao">
              Voltar para hoje
            </Link>
          )}
        </div>
      </div>

      <p className="suave espaco-abaixo">
        Digite as vendas de cada dia. O Enter passa para o próximo campo, e o
        dia é salvo sozinho quando você sai da linha.
      </p>

      {error ? (
        <p className="aviso aviso-erro" role="alert">
          Não foi possível carregar as vendas.
        </p>
      ) : dias.length === 0 ? (
        <section className="caixa vazio">
          <h2>Este mês ainda não começou</h2>
          <p>As vendas são lançadas a partir do dia em que acontecem.</p>
        </section>
      ) : (
        // A chave muda com o mês, para a tabela recomeçar com os dados dele.
        <GradeDeVendas
          key={chave}
          dias={dias}
          hoje={dataDeHoje}
          iniciais={iniciais}
        />
      )}
    </>
  );
}
