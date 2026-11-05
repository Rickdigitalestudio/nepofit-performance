# Nepofit Performance — Landing Page

Landing page completa para o **cliente 3 (Landing Page)** do Estúdio Rick Digital.
100% estática, interativa, com cena **3D em three.js** no hero.

> Feito por **Estúdio Rick Digital** · 2026

---

## Como abrir

```bash
# opção 1 — direto no navegador (duplo clique em index.html)
# opção 2 — servidor local (recomendado)
python -m http.server 8777
# http://127.0.0.1:8777/nepofit-performance/index.html
```

Não há build, npm, framework nem dependência externa. Tudo é HTML/CSS/JS local,
então funciona inclusive via `file://` (sem `fetch`, sem import de módulos).

---

## Estrutura

```
nepofit-performance/
├── index.html          # página única + JSON-LD (HealthClub, FAQPage)
├── css/style.css       # tema escuro, 5 media queries, reduced-motion
├── js/app.js           # cena 3D + todas as interações
├── js/vendor/three.min.js   # three.js r149 (UMD, global THREE)
└── img/
    ├── nepofit-performance.png   # foto real dos alunos
    └── nepofit-performance.webp
```

---

## O que a página tem

| Seção | Conteúdo |
|---|---|
| **Hero 3D** | Cena three.js (torus + icosaedro + halter + 900 partículas + 3 anéis orbitais), parallax de mouse e giroscópio, pausa quando fora da tela/aba oculta |
| **Método** | 4 etapas (avaliação → plano → supervisão → reavaliação) |
| **Modalidades** | 6 cards com ícones SVG próprios (sem emoji) |
| **Planos** | Essencial R$ 129 · Performance R$ 189 · Elite R$ 349, com alternância **Mensal / Trimestral −10% / Anual −20%** animada |
| **Resultados** | Carrossel de 5 depoimentos com autoplay, setas e pontos |
| **Espaço** | Galeria de 6 itens com **lightbox** (setas, Esc, navegação por teclado) |
| **FAQ** | Acordeão de 6 perguntas (abre uma por vez) |
| **Captação** | Formulário validado → `localStorage` → mensagem pronta no WhatsApp |
| **Rodapé** | Endereço, horários, redes, crédito do estúdio |

### Extras
- Botão flutuante de WhatsApp que se esconde quando o formulário está visível
- Contadores animados no hero (1.280+ alunos · 4,9 · 92% · 8 instrutores)
- Header que muda ao rolar + menu lateral no mobile com trava de scroll
- Scrollspy (link ativo conforme a seção)
- Reveal on scroll com IntersectionObserver

---

## Preços (referência de mercado 2026)

Planos posicionados dentro da faixa real de academias de bairro/médio padrão
no Brasil: low-cost R$ 89–159 · completo R$ 129–229 · médio padrão R$ 150–350 ·
boutique R$ 250–600. Matrícula grátis em ciclos trimestral/anual.

Ciclos aplicados pelo JS:

| Ciclo | Fator | Essencial | Performance | Elite |
|---|---|---|---|---|
| Mensal | ×1,00 | R$ 129 | R$ 189 | R$ 349 |
| Trimestral | ×0,90 | R$ 116 | R$ 170 | R$ 314 |
| Anual | ×0,80 | R$ 103 | R$ 151 | R$ 279 |

---

## Formulário de captação

1. Valida nome, WhatsApp (máscara `(11) 98942-6415`), e-mail opcional, objetivo,
   horário e consentimento LGPD.
2. Salva a lead em `localStorage` → chave **`nepofit_leads`** (máx. 200).
3. Monta a mensagem e abre o **WhatsApp** com tudo preenchido.
4. **Envio opcional para o CRM**: adicione `?crm=https://seu-endpoint/` na URL
   ou defina `window.NEPOFIT_CRM_URL` antes do `app.js`. Os parâmetros enviados
   são `nome`, `tel`, `origem=lp-nepofit` e `plano` (via pixel, sem bloquear a
   página e sem depender de `fetch`).

Para ver as leads salvas no navegador:

```js
JSON.parse(localStorage.getItem('nepofit_leads') || '[]')
```

---

## Placeholders para o cliente trocar

| Onde | Valor atual | Trocar por |
|---|---|---|
| `index.html` JSON-LD + rodapé | Rua Harmonia, 482 — Vila Madalena, SP | endereço real |
| `index.html` + `app.js` | `wa.me/5511999990000` | WhatsApp real da Nepofit |
| `index.html` | `contato@nepofit.com.br` | e-mail real |
| `index.html` | `(11) 99999-0000` | telefone real |
| `index.html` | redes sociais `/nepofitperformance` | perfis reais |
| Depoimentos | nomes e textos fictícios | depoimentos reais (pedir autorização) |

> **Transparência:** equipe, avaliações e depoimentos são conteúdo de demonstração
> enquanto o cliente não fornece os reais. Os **preços dos planos são de mercado**
> e devem ser confirmados pelo dono da academia antes de publicar.

---

## Acessibilidade e performance

- HTML semântico, `lang="pt-BR"`, um único `h1`, `h2` por seção
- Todos os botões com texto ou `aria-label`; lightbox com `role="dialog"`
- Contraste alto sobre fundo escuro; navegação por teclado no lightbox
- `prefers-reduced-motion`: desliga cena 3D, contadores, autoplay e transições
- Imagens com `loading="lazy"` e `alt`; sem overflow horizontal
- WebGL com `try/catch`: se falhar, o hero continua legível (só some o canvas)
- **Fallbacks de robustez**: caso o navegador não produza frames (aba oculta),
  `setTimeout` garante que contadores, preços e elementos com reveal fiquem
  corretos — nenhum conteúdo pode ficar invisível ou desatualizado

---

## Checklist de teste

- [x] `node --check js/app.js` → OK
- [x] 0 erros de console
- [x] Cena 3D renderiza (canvas ativo, three.js r149 carregado)
- [x] Ciclo mensal/trimestral/anual atualiza os 3 preços
- [x] FAQ abre/fecha; lightbox abre com conteúdo
- [x] Formulário: 5 erros no envio vazio → envio válido grava lead + monta WhatsApp
- [x] Máscara de telefone aplicada
- [x] Menu mobile abre/fecha e trava o scroll
- [x] 0 links âncora quebrados, 0 imagens sem `alt`, 0 imagens quebradas
- [x] 0 overflow horizontal; 5 media queries ativas

## 📸 Créditos de imagens

As 5 fotos da galeria (`img/galeria-*.jpg`) vêm de bancos de imagens de licença aberta
(**Openverse** e **Wikimedia Commons**) e são **imagens de demonstração** — o cliente deve
substituí-las pelas fotos reais da academia antes da publicação final. Nenhuma imagem foi
gerada por IA.
