# Studio Azuo — site oficial

Site estático (HTML/CSS/JS), pronto para GitHub Pages: envie esta pasta para o repositório
e ative Pages (Settings → Pages → branch `main`, pasta raiz).

- Páginas: `index.html` (Home) · `sobre.html` · `servicos.html` · `portfolio.html` · `contato.html`
- Projetos: `cacio-pepe.html` · `okka.html` · `terraco.html` · `o-bolo-da-tilu.html` · `silver.html` · `donuts.html`
- `css/style.css` — paleta e tipografia no topo (`:root`)
- `js/config.js` — links do Instagram, TikTok e WhatsApp (um lugar só)
- `js/main.js` — menu mobile (com foco preso), links sociais, faixa "made by us" e vídeos que só tocam quando visíveis
- `assets/img/` — imagens otimizadas · `assets/video/` — vídeos em loop (Silver, Terraço e Donuts) · `assets/logo/` — logos originais em SVG
- Fontes: Abril Fatface (títulos) e Inter (resto), carregadas do Google Fonts.

Contato não usa formulário: leva aos canais (WhatsApp, Instagram, TikTok), configurados em `js/config.js`.

Antes de publicar: `og:image` usa caminho relativo; para a prévia ao compartilhar em redes (WhatsApp, Instagram), troque por a URL completa do site (ex.: `https://usuario.github.io/repositorio/assets/img/...`) quando o endereço final estiver definido. `404.html` e `robots.txt` já estão incluídos.

## Versão 2 (refinamentos)
Próximo projeto no fim de cada página de projeto; imagens da galeria ampliáveis (clique, setas, Esc, deslizar); entrada suave de seções e banners; transição suave entre páginas (navegadores compatíveis); nomes dos projetos da Home sempre visíveis no celular. Tudo respeita "reduzir movimento". A versão anterior está em `studio-azuo-versao-anterior.zip`.
