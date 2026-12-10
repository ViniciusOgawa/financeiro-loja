import type { criarClienteServidor } from "./supabase/server";
import { COLUNAS_DA_CONTA, type Conta } from "@/componentes/tabela-de-contas";

type Cliente = Awaited<ReturnType<typeof criarClienteServidor>>;

/** Os boletos lançados por último, do mais novo para o mais antigo. */
export async function buscarUltimosLancados(
  supabase: Cliente,
  quantos: number,
): Promise<{ boletos: Conta[]; erro: boolean }> {
  const { data, error } = await supabase
    .from("contas")
    .select(COLUNAS_DA_CONTA)
    .neq("status", "cancelada")
    .order("criado_em", { ascending: false })
    .limit(quantos);
  return { boletos: (data ?? []) as unknown as Conta[], erro: !!error };
}
