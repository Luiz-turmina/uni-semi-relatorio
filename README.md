# Unidas Seminovos · Resumo da operação de leads

Apresentação em slides (HTML + CSS + JS, sem build). Setas ↓ ↑ ou scroll; F = tela cheia.

## Atualizar os números
Os números vêm de `data.js`, **gerado** a partir das exportações do Ficha Única (só agregados, sem dados pessoais):

    cd _dados-unidas-seminovos
    python3 gerar_data.py EXPORT1.xlsx EXPORT2.xlsx

## PDF
Chrome headless com `?print=1` (estado final, 16 páginas 16:9).

## Publicar (GitHub + Vercel)
Suba na RAIZ do repositório (sem subpastas): `index.html`, `styles.css`, `app.js`, `data.js`,
`logo-unidas-seminovos.png`, `logo-unidas-seminovos-branco.png`, `logo-unidas-quadrada.png`.
**Não suba** este README. Framework na Vercel: Other, sem build.
