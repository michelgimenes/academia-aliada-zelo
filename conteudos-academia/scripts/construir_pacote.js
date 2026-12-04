/**
 * Build do pacote protegido — Fase 1 do "Plano de Proteção de Conteúdo" (Apêndice A, itens A2 e A3).
 *
 * O que faz:
 *  1. Lê a fonte de edição (modulos/modulo1..7.json) e valida o contrato do curso
 *     (7 módulos · 37 tópicos · 218 flashcards · 37 simulações) — build falha se quebrar.
 *  2. Gera js/conteudo.js: o conteúdo completo codificado (XOR + Base64 em 4 segmentos,
 *     decodificador em runtime). O JSON cru deixa de existir no pacote público.
 *  3. Minifica js/app.js → js/app.min.js (Bun.build: whitespace + identifiers + syntax),
 *     para que a lógica da aplicação não circule legível.
 *
 * Determinístico: sem alteração de conteúdo/código, o build regenera bytes idênticos
 * (o identificador do pacote é o hash SHA-256 do conteúdo).
 *
 * Uso:  bun scripts/construir_pacote.js
 * Depois: bun scripts/teste_integracao.js   (valida pacote decodificado vs JSONs)
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const SEGMENTOS = 4;
const MASCARA = 90; /* 0x5A — chave embutida com XOR leve para não ficar literal */

(async () => {

/* ---------- 1) Fonte de edição + contrato ---------- */
const mods = [];
for (let n = 1; n <= 7; n++) {
  const p = path.join(RAIZ, 'modulos', 'modulo' + n + '.json');
  mods.push(JSON.parse(fs.readFileSync(p, 'utf8')));
}
let topicos = 0, cards = 0, quiz = 0, sims = 0;
for (const m of mods) {
  if (typeof m.id !== 'number' || !Array.isArray(m.topicos) || !m.topicos.length) {
    console.error('✗ Módulo ' + m.id + ' sem tópicos — build abortado.'); process.exit(1);
  }
  for (const t of m.topicos) {
    topicos++;
    if (!Array.isArray(t.conteudo) || !t.conteudo.length || !Array.isArray(t.quiz) || !t.quiz.length) {
      console.error('✗ Tópico ' + t.id + ' sem conteúdo/quiz — build abortado.'); process.exit(1);
    }
    quiz += t.quiz.length;
    cards += (t.flashcards || []).length;
    if (t.simulacao) sims++;
  }
}
if (topicos !== 37 || cards !== 218 || sims !== 37) {
  console.error('✗ Contrato do curso quebrado: ' + topicos + ' tópicos (esperado 37), ' +
    cards + ' flashcards (218), ' + sims + ' simulações (37) — build abortado.');
  process.exit(1);
}
console.log('✔ Contrato OK: 7 módulos · ' + topicos + ' tópicos · ' + quiz + ' perguntas · ' +
  cards + ' flashcards · ' + sims + ' simulações');

/* ---------- 2) js/conteudo.js — payload codificado ---------- */
const json = JSON.stringify(mods);                       // formato compacto (uma linha)
const bytes = new TextEncoder().encode(json);
const chaveStr = 'LV::F1::2026-12::ALIADA-ZELO::ORDEM-DE-OURO::PROTECAO-DO-PACOTE';
const chave = Array.from(new TextEncoder().encode(chaveStr));
const cifrado = new Uint8Array(bytes.length);
for (let i = 0; i < bytes.length; i++) cifrado[i] = bytes[i] ^ chave[i % chave.length];

let b64 = Buffer.from(cifrado).toString('base64');
const fatias = [];
const passo = Math.ceil(b64.length / SEGMENTOS);
for (let i = 0; i < SEGMENTOS; i++) { fatias.push(b64.slice(i * passo, (i + 1) * passo)); }
b64 = null; // não manter a string inteira viva no gerador

const hasher = new Bun.CryptoHasher('sha256');
hasher.update(json);
const pacote = hasher.digest('hex').slice(0, 8);

const chaveOfuscada = '[' + chave.map((v) => v ^ MASCARA).join(',') + ']';
const conteudoJs =
  '/* Limpeza Vision\u00e1ria — pacote de conte\u00fado protegido (Fase 1 do plano de prote\u00e7\u00e3o).\n' +
  '   Gerado automaticamente por scripts/construir_pacote.js a partir de modulos/modulo1..7.json.\n' +
  '   JSON cru n\u00e3o \u00e9 publicado: payload codificado (XOR + Base64 em ' + SEGMENTOS + ' segmentos), decodificado\n' +
  '   apenas em mem\u00f3ria. Fonte de edi\u00e7\u00e3o: modulos/*.json — N\u00c3O editar este arquivo \u00e0 m\u00e3o. */\n' +
  '(function(){\'use strict\';\n' +
  'var S=[' + fatias.map((f) => '"' + f + '"').join(',\n') + '];\n' +
  'var K=' + chaveOfuscada + ';\n' +
  'function D(){try{var t=S.join(\'\'),r=atob(t),n=r.length,b=new Uint8Array(n);\n' +
  'for(var i=0;i<n;i++)b[i]=r.charCodeAt(i)^(K[i%K.length]^' + MASCARA + ');\n' +
  'var m=JSON.parse(new TextDecoder(\'utf-8\').decode(b));return m&&m.length?m:null}catch(e){return null}}\n' +
  'var M=D();if(M)window.LV_DADOS=M;\n' +
  'window.LV_CONTEUDO_META={pacote:"' + pacote + '",fase:1,versao:2};\n' +
  '})();\n';

const destinoConteudo = path.join(RAIZ, 'js', 'conteudo.js');
fs.writeFileSync(destinoConteudo, conteudoJs);

/* ---------- 3) js/app.min.js — aplicação minificada ---------- */
const build = await Bun.build({
  entrypoints: [path.join(RAIZ, 'js', 'app.js')],
  target: 'browser',
  minify: { whitespace: true, identifiers: true, syntax: true },
});
if (!build.success) {
  console.error('✗ Bun.build falhou ao minificar js/app.js:');
  for (const l of build.logs) console.error('  ' + (l.message || l));
  process.exit(1);
}
const saida = await build.outputs[0].text();
const appMin =
  '/* Limpeza Vision\u00e1ria — bundle minificado (Fase 1 do plano de prote\u00e7\u00e3o, item A3).\n' +
  '   Gerado por scripts/construir_pacote.js; fonte edit\u00e1vel: js/app.js — N\u00c3O editar \u00e0 m\u00e3o. */\n' +
  saida + '\n';
const destinoApp = path.join(RAIZ, 'js', 'app.min.js');
fs.writeFileSync(destinoApp, appMin);

/* ---------- Relatório ---------- */
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0);
console.log('✔ js/conteudo.js gerado — ' + kb(destinoConteudo) + ' KB codificados, pacote ' + pacote +
  ' (payload decodificado: ' + (json.length / 1024).toFixed(0) + ' KB)');
console.log('✔ js/app.min.js gerado — ' + kb(destinoApp) + ' KB (fonte js/app.js: ' +
  kb(path.join(RAIZ, 'js', 'app.js')) + ' KB)');
console.log('Próximo passo: bun scripts/teste_integracao.js');

})().catch((e) => { console.error('Erro fatal no build:', e); process.exit(2); });
