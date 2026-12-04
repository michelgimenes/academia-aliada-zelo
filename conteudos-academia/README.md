# ACADEMIA ALIADA — fonte de edição (fora do público)

Esta pasta é a **área de edição e build** da Academia (Formação Limpeza Visionária).
Nada aqui é publicado: o pacote público mínimo vive em `public/academia/`.

## Estrutura

```
conteudos-academia/
  modulos/modulo1..7.json   # fonte de edição do conteúdo (nunca publicar)
  js/app.js                 # código-fonte editável da Academia (nunca publicar legível)
  scripts/construir_pacote.js  # build do pacote protegido (valida o contrato do curso)
  docs/                     # livro didático e diretrizes (referência)
```

## Rotina para atualizar conteúdo (plano de integração §7)

1. Editar os arquivos em `modulos/` (JSONs são a fonte de verdade).
2. Rodar o build:
   ```bash
   cd conteudos-academia && bun scripts/construir_pacote.js
   ```
   O build valida o contrato (7 módulos · 37 tópicos · 218 flashcards · 37 simulações) e
   gera `js/conteudo.js` (payload codificado XOR + Base64) e `js/app.min.js` (minificado).
3. Copiar os gerados para o pacote público:
   ```bash
   cp js/app.min.js js/conteudo.js ../public/academia/js/
   ```
4. Testar: Módulo 1, um módulo pago, quiz, flashcards, tema claro/escuro, conta gratuita
   (Renata) e conta paga (Marta/Ana).
5. Publicar (commit).

**Regra**: nunca editar à mão `public/academia/js/app.min.js` nem `js/conteudo.js` — são
sempre gerados. Mudanças de comportamento do curso são feitas em `js/app.js` e regeradas
pelo build.

## Integração (resumo)

A Academia abre somente pela ALIADA: `/aliada/academia` (porteiro) envia por postMessage
usuária, módulos liberados (plano em `src/lib/academia.ts`) e tema; o motor (`public/academia/`)
roda em quadro isolado, guarda progresso em chaves `aliada_academia_*` por usuária e volta à
gestão pelo botão "Gestão ALIADA". Definição canônica: `download/ADENDO.md` (AD-55).
