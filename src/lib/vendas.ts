// Vendas do dia, separadas por forma de pagamento. Os nomes das formas são os
// das colunas da tabela "vendas".

export type Forma = "dinheiro" | "pix" | "debito" | "credito";

export const FORMAS: { chave: Forma; rotulo: string }[] = [
  { chave: "dinheiro", rotulo: "Dinheiro" },
  { chave: "pix", rotulo: "Pix" },
  { chave: "debito", rotulo: "Débito" },
  { chave: "credito", rotulo: "Crédito" },
];

/** Um dia como vem do banco. */
export type Venda = { dia: string; fechado: boolean } & Record<Forma, number>;

export const COLUNAS_DA_VENDA = "dia, dinheiro, pix, debito, credito, fechado";

/** Um dia como está na tela: os valores são o texto digitado. */
export type LinhaDeVenda = { fechado: boolean } & Record<Forma, string>;

export const LINHA_VAZIA: LinhaDeVenda = {
  dinheiro: "",
  pix: "",
  debito: "",
  credito: "",
  fechado: false,
};

export const totalDaVenda = (venda: Venda): number =>
  FORMAS.reduce((total, { chave }) => total + Number(venda[chave]), 0);
