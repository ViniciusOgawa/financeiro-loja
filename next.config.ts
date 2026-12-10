import type { NextConfig } from "next";

// Todas as telas dependem do usuário logado e de dados que mudam a cada
// pagamento, então o sistema renderiza tudo a cada acesso, sem cache.
const nextConfig: NextConfig = {
  // O botão de desenvolvimento do Next ficaria sobre o rodapé do menu.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
