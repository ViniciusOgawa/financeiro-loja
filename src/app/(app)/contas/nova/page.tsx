import type { Metadata } from "next";
import { dataValida, hoje } from "@/lib/formato";
import { chaveMes, lerMes } from "@/lib/meses";
import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirUsuario } from "@/lib/usuario";
import { FormularioConta } from "./formulario";

export const metadata: Metadata = { title: "Lançar boleto" };

const primeiro = (valor: string | string[] | undefined) =>
  Array.isArray(valor) ? valor[0] : valor;

export default async function PaginaNovaConta({
  searchParams,
}: PageProps<"/contas/nova">) {
  await exigirUsuario();
  const parametros = await searchParams;
  const salva = primeiro(parametros.salva);

  // O mês dos boletos vem do endereço: da tela do mês, do boleto anterior ao
  // lançar o próximo, ou de um vencimento completo (links antigos). Sem
  // nada, usa o mês de hoje.
  const vencimento = primeiro(parametros.vencimento);
  const temVencimento = typeof vencimento === "string" && dataValida(vencimento);
  const mes = chaveMes(
    lerMes(
      temVencimento ? vencimento.slice(0, 7) : primeiro(parametros.mes),
      hoje(),
    ),
  );
  const diaPedido = temVencimento
    ? Number(vencimento.slice(8, 10))
    : Number(primeiro(parametros.dia));
  const diaInicial =
    Number.isInteger(diaPedido) && diaPedido >= 1 && diaPedido <= 31
      ? String(diaPedido)
      : "";

  const supabase = await criarClienteServidor();
  const { data: beneficiarios } = await supabase
    .from("favorecidos")
    .select("nome")
    .eq("ativo", true)
    .order("nome");

  return (
    <div className="pagina-estreita">
      <div className="pagina-titulo">
        <h1>Lançar boleto</h1>
      </div>

      {salva && (
        <p className="aviso aviso-sucesso espaco-abaixo" role="status">
          Boleto salvo. Pode lançar o próximo.
        </p>
      )}

      {/* A chave muda a cada boleto salvo, para o formulário recomeçar vazio. */}
      <FormularioConta
        key={salva ?? "novo"}
        mesInicial={mes}
        diaInicial={diaInicial}
        beneficiarios={(beneficiarios ?? []).map((b) => b.nome)}
      />
    </div>
  );
}
