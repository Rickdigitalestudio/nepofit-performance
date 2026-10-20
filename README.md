# Academia Nepofit Performance — Site + App

Publicado automaticamente no **GitHub Pages** a cada `git push` (workflow em `.github/workflows/pages.yml`).

- 🌐 Site: `https://SEU-USUARIO.github.io/NOME-DO-REPO/`
- 📱 App do aluno: `https://SEU-USUARIO.github.io/NOME-DO-REPO/app/`

## Publicar (primeira vez)

```powershell
cd nepofit-publish
gh auth login          # só na primeira vez
gh repo create NOME-DO-REPO --public --source=. --push
```

Depois ative o Pages: **Settings → Pages → Source: GitHub Actions**.

## Atualizar depois

```powershell
git add -A; git commit -m "atualiza site"; git push
```

O deploy acontece sozinho em ~1 minuto.

## Estrutura (versão 3D interativa)

O site é uma landing estática com cena **Three.js** no hero. Sem build step — é só HTML/CSS/JS.

| Arquivo | Função |
|---|---|
| `index.html` | Página única (hero, programas, sobre, galeria, horários, planos, depoimentos, FAQ, CTA, footer) |
| `style.css` | Design system (lime `#C8FF00`, fontes Anton/Inter), layout responsivo e estados de interação |
| `scene3d.js` | Cena 3D: halter, anilhas flutuantes, partículas e grade. `import` de `three` via importmap (CDN) |
| `main.js` | Interações: cursor custom, tilt de cards, lightbox da galeria, menu mobile, FAQ, contadores animados |

### O que é interativo
- **Cena 3D** no hero reagindo a mouse e scroll (parallax da câmera).
- **Clique no halter** para animar um "rep" com explosão de partículas.
- **Cursor customizado**, cards com tilt, lightbox na galeria, menu hambúrguer no mobile.
- Contadores animados, FAQ acordeão, reveal on scroll.

### Modo estático (`?still`)
Para gerar screenshots ou uma versão sem animação, adicione `?still` na URL:
`https://SEU-USUARIO.github.io/NOME-DO-REPO/?still`
A cena renderiza um quadro parado e as animações de entrada são puladas.

### Notas
- Se o WebGL falhar, a página continua 100% funcional (o script da cena se desativa sozinho).
- `prefers-reduced-motion` é respeitado: animações pesadas são desligadas.
- As fotos do hero/galeria usam Unsplash como placeholder — troque pelos registros reais da unidade.
