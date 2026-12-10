"use server";

import { revalidatePath } from "next/cache";
import { dataValida, hoje, lerValor } from "@/lib/formato";
import { criarClienteServidor } from "@/lib/supabase/server";
import { exigirUsuario } from "@/lib/usuario";
import { FORMAS, type LinhaDeVenda } from "@/lib/vendas";

/**
 * Grava as vendas de um dia, no lugar do que havia antes. Um dia sem nenhum
 * valor e sem a marca de fechado volta a ficar sem registro.
 */
export async function salvarVendas(
  dia: string,
  linha: LinhaDeVenda,
): Promise<{ erro?: string }> {
  await exigirUsuario();

  // A chamada vem do navegador: confere tudo antes de gravar.
  if (typeof dia !== "string" || !dataValida(dia)) {
    return { erro: "Dia inválido." };
  }
  if (dia > hoje()) return { erro: "Este dia ainda não chegou." };

  const fechado = linha?.fechado === true;
  const valores = { dinheiro: 0, pix: 0, debito: 0, credito: 0 };
  if (!fechado) {
    for (const { chave, rotulo } of FORMAS) {
      const texto = String(linha?.[chave] ?? "").trim();
      if (!texto) continue;
      const valor = lerValor(texto);
      if (valor === null || valor >= 10_000_000_000) {
        return { erro: `Valor inválido em ${rotulo}.` };
      }
      valores[chave] = valor;
    }
  }
  const vazio = !fechado && FORMAS.every(({ chave }) => valores[chave] === 0);

  const supabase = await criarClienteServidor();
  const { error } = vazio
    ? await supabase.from("vendas").delete().eq("dia", dia)
    : await supabase
        .from("vendas")
        .upsert({ dia, ...valores, fechado }, { onConflict: "dia" });
  if (error) return { erro: "Não foi possível salvar." };

  revalidatePath("/", "layout");
  return {};
}
