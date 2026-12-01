# Secar 90 — app de treino, cardio e dieta

App (PWA) para celular com o plano de 90 dias: cardio do dia, musculação com imagens, vídeo e trocas, dieta em colheres de sopa, contador de água e acompanhamento de peso até a meta.

- 100% grátis: só HTML, CSS e JavaScript. Sem servidor, sem conta, sem anúncios.
- Os dados ficam **só no seu celular** (localStorage).
- Funciona **offline** depois de aberto uma vez.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Estrutura do app |
| `styles.css` | Visual |
| `app.js` | Lógica (telas, registros, gráfico, timer) |
| `data.js` | **Todo o plano** (dieta, treinos, trocas, cardio). Edite aqui para mudar o plano |
| `sw.js` | Service worker (modo offline) |
| `manifest.webmanifest` + `icons/` | Instalação como aplicativo |

## 1. Rodar no computador

Precisa de um servidor local (abrir o `index.html` direto com duplo clique não ativa o modo offline).

```bash
cd app-emagrecimento
python -m http.server 8080
```

Abra http://localhost:8080 no navegador.

## 2. Publicar de graça (escolha um)

### GitHub Pages
1. Crie uma conta em https://github.com (grátis).
2. Clique em **New repository**, dê um nome (ex.: `secar90`), deixe **Public** e crie.
3. Clique em **uploading an existing file** e arraste **todos os arquivos desta pasta** (incluindo a pasta `icons`). Clique em **Commit changes**.
4. Vá em **Settings → Pages**. Em **Branch**, escolha `main` e pasta `/ (root)`. Salve.
5. Em 1–2 minutos o endereço aparece no topo da página, algo como `https://seu-usuario.github.io/secar90/`.

### Netlify (mais rápido, sem Git)
1. Entre em https://app.netlify.com/drop.
2. Arraste a pasta `app-emagrecimento` inteira para a página.
3. Pronto: ele mostra um endereço `https://...netlify.app`. (Crie uma conta grátis para o site não expirar.)

### Cloudflare Pages
1. Entre em https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Upload assets**.
2. Dê um nome ao projeto e envie a pasta. O endereço fica `https://nome.pages.dev`.

> O modo offline e a instalação só funcionam em endereço **https** (todos acima são) ou em `localhost`.

## 3. Instalar no celular

**Android (Chrome):** abra o endereço → menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).

**iPhone (Safari):** abra o endereço → botão **Compartilhar** (quadrado com seta) → **Adicionar à Tela de Início** → **Adicionar**.

O ícone "Secar 90" aparece junto com os outros apps e abre em tela cheia.

## 4. Backup dos dados

Os registros (peso, cintura, cargas, refeições, água) ficam só no aparelho. Se você limpar os dados do navegador ou trocar de celular, eles somem.

- **Progresso → Backup → Exportar**: baixa um arquivo `secar90-backup-AAAA-MM-DD.json`. Guarde no Drive ou mande para você mesmo.
- **Progresso → Backup → Importar**: escolha o arquivo para restaurar (substitui os dados atuais).

## Atualizar o app depois de publicado

1. Edite os arquivos (por exemplo `data.js`).
2. Em `sw.js`, troque `const VERSAO = 'secar90-v1'` para `'secar90-v2'` (e assim por diante).
3. Envie de novo para o GitHub/Netlify/Cloudflare. No celular, feche e abra o app duas vezes para pegar a versão nova.

## Créditos

Imagens dos exercícios: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público, Unlicense), carregadas direto do GitHub e guardadas no celular depois da primeira visualização. Quando uma imagem não carrega, o app mostra um ícone e o botão **Ver vídeo** (busca no YouTube).

---

Plano educativo. Não substitui médico ou nutricionista. Se tiver pressão alta ou tomar medicamento, consulte um profissional antes de começar.
