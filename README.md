# Nirvo Tools melhorado — pronto pra deploy

Bloqueio: repo do Tools não está entre os 12 repos liberados no GitHub (gbzn027) nem como projeto Vercel separado. Gabriel precisa liberar o repo na seleção do GitHub ou dizer onde ele fica.

Versão pronta em `index.html` (arquivo único, processamento local):
- Visual branco chrome premium, cards com entrada em cascata, sem zoom mobile
- QR Code com download PNG
- Link WhatsApp com mensagem
- Comprimir imagem com antes/depois em KB e preview
- Calculadora desconto + parcelas
- Conversor de medidas
- Texto: contadores + limpar espaços
- PDF: fotos→PDF e juntar PDFs

Deploy só quando Gabriel falar "pode lançar" (limite Vercel).

## Melhorias 2026-12-26 (sem deploy)
- Busca de ferramenta + filtros Favoritos/Todas + compartilhar app
- Favoritos ★ e recentes salvos só no aparelho (localStorage)
- Copiar/compartilhar link WhatsApp e resultado calculadora
- Novas: gerador de senha forte, QR Pix a partir do copia e cola, idade/dias vividos
- Total: 10 ferramentas, tudo local

## App celular + PC (2026-12-26, sem deploy — aguardando aprovação)
- PWA instalável de verdade: `manifest.webmanifest` (ícones any/maskable/apple, atalhos QR/Pix/PDF/Imagens), `sw.js` offline (app + bibliotecas em `lib/`, sem depender de CDN), botão Instalar com passo a passo iOS/Android/PC.
- Celular: home de app (busca, chips Todas/Favoritos/Recentes, grade, histórico local), ferramenta em tela própria com voltar, navegação inferior Início/Favoritos/Recentes/Instalar, toque ≥48px, sem zoom.
- PC: sidebar de ferramentas + área de trabalho, atalhos (`/` ou Ctrl+K busca, 1–9/0 abre ferramenta, Esc volta), arrastar-e-soltar arquivos (na área da ferramenta ou em qualquer lugar da tela), histórico local, instalável em janela própria.
- Correção: a URL antiga da biblioteca de QR retornava 404 (QR/QR Pix quebrados); bibliotecas agora locais em `lib/` (qrcode, jspdf, pdf-lib).
- Testado em navegador headless: 10 ferramentas, busca, calculadora, senha, WhatsApp, conversor, idade, textos, QR gerando, favoritos/recentes salvos, service worker registrado e recarregamento offline funcionando.
- Prints em `preview-app/` (mobile-home, mobile-ferramenta, desktop). Deploy só no "pode lançar" — subir index.html + app.css + app.js + manifest.webmanifest + sw.js + icons/ + lib/.
