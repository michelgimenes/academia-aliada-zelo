/* =============================================================================
   LIMPEZA VISIONÁRIA — CURSO PRÁTICO (Nível 1) · ACADEMIA ALIADA
   Arquitetura: pacote de conteúdo protegido js/conteudo.js (window.LV_DADOS, gerado pelo
   build — Fase 1 do plano de proteção); JSONs em modulos/ são apenas fonte de edição
   e nunca trafegam. Bundle minificado servido: js/app.min.js.
   Navegação por tópicos: módulo → lista de tópicos → teoria, flashcards, quiz, simulador
   Identidade visual ALIADA (violeta & âmbar) · Modo claro/escuro · WCAG AA
   Integração (Fase 2 do plano de integração): a Academia abre somente dentro da
   ALIADA (iframe em /aliada/academia), recebe por postMessage usuária, módulos
   liberados e tema, guarda progresso com chaves próprias por usuária e volta à
   gestão pelo botão “Gestão ALIADA” sem novo login.
   ============================================================================= */
(function () {
  'use strict';

  /* ===== Chaves de armazenamento (prefixo próprio — nunca conflitam com a base) =====
     Na ALIADA o progresso é separado por usuária: sufixo com o id da conta
     (ex.: aliada_academia_progresso_pro_marta) — duas profissionais no mesmo
     aparelho nunca misturam progresso. Tema NÃO é gravado pela Academia quando
     aberta pela ALIADA: o tema é autoridade da ALIADA (postMessage). */
  var K_VOZ = 'aliada_academia_voz';
  var K_VOZ_ON = 'aliada_academia_voz_on';
  var K_TEMA_LOCAL = 'aliada_academia_tema'; /* só usado fora da ALIADA (uso direto) */
  var K_FONTE = 'aliada_academia_fonte'; /* tamanho de texto: pequeno | normal | grande */
  function chaveUsuario() {
    return (ALIADA.ativo && ALIADA.usuario && ALIADA.usuario.id) ? '_' + ALIADA.usuario.id : '';
  }
  function kProg() { return 'aliada_academia_progresso' + chaveUsuario(); }
  function kExp() { return 'aliada_academia_expandido' + chaveUsuario(); }
  function kUlt() { return 'aliada_academia_ultimo' + chaveUsuario(); }
  function kUltAba() { return 'aliada_academia_ultimo_aba' + chaveUsuario(); }
  var ABAS_VALIDAS = ['teoria', 'flash', 'quiz', 'sim'];
  /* Rótulo da etapa atual na trilha do tópico (breadcrumb):
     “Início > Módulo 1 · … > Tópico 1.1 > Quiz”. */
  var ROTULO_ABA_TRILHA = { teoria: 'Teoria', flash: 'Flashcards', quiz: 'Quiz', sim: 'Simulador de cenário' };

  var DADOS = [];
  /* Progresso/expansões carregados APÓS a configuração da ALIADA (iniciar()),
     pois a chave inclui o id da usuária. */
  var PROGRESSO = {};
  var EXPANDIDOS = [];
  var rotaAtual = { nome: 'inicio', tid: null, aba: 'teoria', bloqueado: false };

  var $ = function (sel) { return document.querySelector(sel); };
  var $conteudo = $('#conteudo');
  var $lateralModulos = $('#lateral-modulos');
  var $lateralProgresso = $('#lateral-progresso');

  /* ===== Integração ALIADA (Fase 2 do plano de integração) =====
     A Academia roda em quadro isolado servido de /academia/ e é aberta pela
     página /aliada/academia, que envia UMA configuração por postMessage:
       { tipo: 'aliada-academia-config', origem: 'aliada',
         usuario: { id, nome }, modulosLiberados: [1] | [1..7],
         tema: 'claro' | 'escuro', urlAliada: '…', urlPlanos: '…' }
     A Academia confirma com 'aliada-academia-pronta' e pode pedir navegação
     ('aliada-academia-navegar': volta à gestão ou abre os planos). Mudanças de
     tema na ALIADA chegam por 'aliada-academia-tema' e são aplicadas na hora.
     Sem origem ALIADA (documento topo ou configuração ausente): aviso simples e
     o curso não carrega — a Academia não roda solta. */
  var ALIADA = { ativo: false, usuario: null, modulosLiberados: [], urlAliada: null, urlPlanos: null };
  var CONFIG_RECEBIDA = false;
  var INICIADA = false;

  function postParaAliada(msg) {
    if (!ALIADA.ativo || window.parent === window) return;
    try { window.parent.postMessage(msg, window.location.origin); } catch (e) { /* noop */ }
  }
  function irParaAliada(destino) {
    postParaAliada({ tipo: 'aliada-academia-navegar', destino: destino === 'planos' ? 'planos' : 'aliada' });
  }
  function moduloLiberado(mid) {
    return !ALIADA.ativo || ALIADA.modulosLiberados.indexOf(mid) !== -1;
  }
  /* Agregados (progresso geral, médias, busca) consideram apenas os módulos
     liberados para o plano da usuária — o número reflete o alcance real. */
  function dadosVisiveis() {
    if (!ALIADA.ativo) return DADOS;
    return DADOS.filter(function (m) { return moduloLiberado(m.id); });
  }
  function nomeSaudacao() {
    var n = ALIADA.ativo && ALIADA.usuario && ALIADA.usuario.nome ? String(ALIADA.usuario.nome).trim().split(/\s+/)[0] : '';
    return n || 'Especialista';
  }
  function temaAplicarAliada(tema) {
    document.documentElement.setAttribute('data-theme', tema === 'escuro' ? 'escuro' : 'claro');
  }
  function aplicarConfigAliada(cfg) {
    if (!cfg || cfg.origem !== 'aliada') return;
    ALIADA.ativo = true;
    ALIADA.usuario = (cfg.usuario && typeof cfg.usuario.id === 'string') ? cfg.usuario : null;
    var liberados = (Array.isArray(cfg.modulosLiberados) && cfg.modulosLiberados.length)
      ? cfg.modulosLiberados.filter(function (n) { return n >= 1 && n <= 7; })
      : [1, 2, 3, 4, 5, 6, 7];
    ALIADA.modulosLiberados = liberados;
    ALIADA.urlAliada = typeof cfg.urlAliada === 'string' ? cfg.urlAliada : '/aliada/hoje';
    ALIADA.urlPlanos = typeof cfg.urlPlanos === 'string' ? cfg.urlPlanos : '/aliada/assinatura';
    if (cfg.tema === 'escuro' || cfg.tema === 'claro') temaAplicarAliada(cfg.tema);
    /* Navegação de volta à gestão (plano de integração, Fase 6): item no menu
       lateral interno e item no menu mobile do rodapé — fora do cabeçalho do
       topo. Aparecem só quando aberta pela ALIADA (sessão existente, sem novo
       login). Fora da ALIADA permanecem escondidos: não há gestão para voltar. */
    ['lateral-gestao-aliada', 'inferior-gestao-aliada'].forEach(function (id) {
      var item = document.getElementById(id);
      if (item) item.hidden = false;
    });
    /* [2.25.0]/C156 (AD-60): o botão de tema fica VISÍVEL no cabeçalho, no mesmo
       padrão do cabeçalho da ALIADA. Dentro da ALIADA ele não grava tema local:
       pede a troca por postMessage ('aliada-academia-tema-pedido') e a ALIADA
       alterna a classe "dark", que volta pelo canal 'aliada-academia-tema' —
       a autoridade do tema continua na ALIADA. */
    var btnTema = document.getElementById('btn-tema');
    if (btnTema) btnTema.hidden = false;
  }
  function mostrarAvisoOrigem() {
    if (INICIADA || CONFIG_RECEBIDA) return;
    var esqueleto = $('#esqueleto');
    if (esqueleto) esqueleto.remove();
    $conteudo.innerHTML = '<div class="aviso-origem" role="alertdialog" aria-labelledby="t-aviso-origem">' +
      '<span class="aviso-marca" aria-hidden="true">' + ico('casa') + '</span>' +
      '<h1 id="t-aviso-origem">Acesse a Academia pelo ambiente ALIADA.</h1>' +
      '<p>A Academia faz parte da ALIADA e abre pela área logada, com o item “Academia” no menu.</p>' +
      '<a class="btn primario" href="/">Abrir a ALIADA</a>' +
      '</div>';
    aplicarRodape();
  }
  window.addEventListener('message', function (ev) {
    if (ev.origin !== window.location.origin) return;
    var d = ev.data;
    if (!d || typeof d.tipo !== 'string') return;
    if (d.tipo === 'aliada-academia-config' && ev.source === window.parent && !CONFIG_RECEBIDA) {
      CONFIG_RECEBIDA = true;
      aplicarConfigAliada(d);
      iniciar();
    } else if (d.tipo === 'aliada-academia-tema' && ALIADA.ativo && (d.tema === 'escuro' || d.tema === 'claro')) {
      temaAplicarAliada(d.tema);
    } else if (d.tipo === 'aliada-academia-certificado-registrado' && ev.source === window.parent) {
      /* [2.26.0]/C161: o registro vem da API (banco canônico). Na emissão, abre a
         página de parabéns; na consulta de entrada, só atualiza a memória. */
      definirCert(d.cert || null, d.origem === 'emissao');
    }
  });

  function carregar(chave, padrao) {
    try {
      var v = localStorage.getItem(chave);
      return v ? JSON.parse(v) : padrao;
    } catch (e) { return padrao; }
  }
  function salvar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* limite cheio */ }
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function semTags(h) { return String(h || '').replace(/<[^>]+>/g, ''); }

  /* Normalização para a busca: minúsculas, sem acentos — “Configuração” == “configuracao”. */
  function normalizar(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  /* ===== Tamanho de texto (token CSS global --lv-tamanho-texto) =====
     14/16/18 px em Ajustes; aplicado também antes da renderização (index.html). */
  var MAPA_FONTE = { pequeno: '14px', normal: '16px', grande: '18px' };
  function fonteAtual() {
    var v = localStorage.getItem(K_FONTE);
    return MAPA_FONTE[v] ? v : 'normal';
  }
  function fonteAplicar(valor) {
    if (!MAPA_FONTE[valor]) valor = 'normal';
    try { localStorage.setItem(K_FONTE, valor); } catch (e) { /* noop */ }
    document.documentElement.style.setProperty('--lv-tamanho-texto', MAPA_FONTE[valor]);
  }

  /* ===== Ícones (linha, 1.8px, grade 24 — diretriz ALIADA) ===== */
  var IC = {
    alvo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    ferramentas: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    frasco: '<path d="M10 2v7.5L4.6 19a2 2 0 0 0 1.7 3h11.4a2 2 0 0 0 1.7-3L14 9.5V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    camadas: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
    casa: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-8h6v8"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/>',
    cifrao: '<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    teoria: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>',
    cartas: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 4h13a1 1 0 0 1 1 1v13"/>',
    quiz: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    simulador: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    baixo: '<path d="m6 9 6 6 6-6"/>',
    direita: '<path d="m9 18 6-6-6-6"/>',
    voltar: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    avancar: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    copiar: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    som: '<path d="M11 5 6 9H2v6h4l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    parar: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    virar: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
    circulo: '<circle cx="12" cy="12" r="9"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    baixar: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    subir: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>'
  };
  function ico(nome, classe) {
    return '<svg viewBox="0 0 24 24" class="icone-gen' + (classe ? ' ' + classe : '') + '" aria-hidden="true">' + (IC[nome] || '') + '</svg>';
  }
  var CORES_PANO = {
    'azul': '#2F6FBF', 'verde': '#3D9970', 'amarelo': '#E9C46A',
    'vermelho': '#C0392B', 'cinza': '#9AA0A6', 'branco': '#F1F1F1'
  };

  /* ===== Ordem variável das alternativas do quiz =====
     A posição da resposta correta varia A CADA CARREGAMENTO: cada pergunta recebe
     uma permutação própria (Fisher–Yates com semente por pergunta + semente da
     sessão). A ordem é estável dentro da mesma sessão (cache) — revisitar o tópico
     não embaralha de novo — e muda a cada recarregamento da página. As letras
     exibidas são sempre A, B, C pela posição; referências "(A)/(B)/(C)" na
     pergunta e na justificativa são remapeadas para a letra exibida no render. */
  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var SESSAO_SEMENTE = (Date.now() ^ (Math.random() * 4294967296)) >>> 0;
  var cacheOrdem = {};
  function ordemQuiz(tid, i, q) {
    var chave = tid + '#' + i;
    var ordem = cacheOrdem[chave];
    if (!ordem) {
      var g = mulberry32(xmur3(tid + '|' + i + '|' + q.pergunta)() ^ SESSAO_SEMENTE);
      ordem = [];
      for (var k = 0; k < q.alternativas.length; k++) ordem.push(k);
      for (var k2 = ordem.length - 1; k2 > 0; k2--) {
        var j = Math.floor(g() * (k2 + 1));
        var tmp = ordem[k2]; ordem[k2] = ordem[j]; ordem[j] = tmp;
      }
      cacheOrdem[chave] = ordem;
    }
    return ordem;
  }
  /* letra nos dados → letra exibida (por posição na ordem baralhada) */
  function mapaLetrasExibidas(q, ordem) {
    var m = {};
    for (var k = 0; k < ordem.length; k++) m[q.alternativas[ordem[k]].letra] = 'ABC'.charAt(k);
    return m;
  }
  /* Reescreve "(A)/(B)/(C)" de perguntas e justificativas para a letra exibida */
  function remapearLetras(txt, mapa) {
    return String(txt).replace(/\((A|B|C)\)/g, function (_, L) { return '(' + (mapa[L] || L) + ')'; });
  }
  /* A alternativa escolhida é identificada pelo TEXTO (estável entre embaralhamentos);
     a letra salva é legado, só informativo. Progresso antigo sem texto não ganha
     marca de erro — evita destacar a opção errada quando a ordem mudou. */
  function escolhidaNoQuiz(p, i, textoAlt) {
    var textos = p.quizTextos;
    if (Array.isArray(textos) && typeof textos[i] === 'string' && textos[i]) return textos[i] === textoAlt;
    return false;
  }

  /* ===== Modelo de progresso =====
     Cada tópico tem 3 quizzes. Estado por quiz: 0 (não feito), 50 (respondido
     com erro) ou 100 (acertou), guardado em p.quizzes[i]. O TEXTO da alternativa
     escolhida fica em p.quizTextos[i] — estável entre embaralhamentos — e a letra
     exibida em p.quizLetras[i] (legado, só informativo). O campo p.quiz (escalar)
     é legado do modelo de 1 quiz por tópico e espelha p.quizzes[0] — mantido para
     compatibilidade com progressos antigos. */
  function prog(tid) {
    var p = PROGRESSO[tid];
    if (!p) return { lido: false, quiz: 0, quizzes: [0, 0, 0], quizLetras: [null, null, null], quizTextos: [null, null, null], sim: null, cards: 0 };
    if (!Array.isArray(p.quizzes)) {
      /* migração no acesso: progresso antigo (1 quiz) vira o estado do Quiz 1 */
      p.quizzes = [p.quiz >= 100 ? 100 : (p.quiz > 0 ? 50 : 0), 0, 0];
      p.quizLetras = [null, null, null];
    }
    if (!Array.isArray(p.quizLetras)) p.quizLetras = [null, null, null];
    if (!Array.isArray(p.quizTextos)) p.quizTextos = [null, null, null];
    return p;
  }
  function notaQuiz(estado) {
    return estado >= 100 ? 1 : (estado > 0 ? 0.5 : 0);
  }
  function quizTodosOk(p, total) {
    if (!Array.isArray(p.quizzes) || !p.quizzes.length) return false;
    for (var i = 0; i < (total || p.quizzes.length); i++) {
      if ((p.quizzes[i] || 0) < 100) return false;
    }
    return true;
  }
  function quizTentados(p) {
    return (p.quizzes || []).filter(function (s) { return s > 0; }).length;
  }
  function quizAgg(p, total) {
    var n = Math.max(total || (p.quizzes || []).length || 3, 1);
    var soma = 0;
    (p.quizzes || []).forEach(function (s) { soma += notaQuiz(s); });
    return Math.round(100 * soma / n);
  }
  function pctTopico(tid) {
    var p = prog(tid);
    var t = topico(tid);
    var leitura = p.lido ? 0.4 : 0;
    var totalQuiz = t ? t.quiz.length : 3;
    var quiz = 0.3 * quizAgg(p, totalQuiz) / 100;
    var sim = p.sim ? 0.2 : 0;
    var totalCards = totalFlash(tid);
    var cards = (totalCards > 0 && p.cards >= totalCards) ? 0.1 : 0;
    return Math.round((leitura + quiz + sim + cards) * 100);
  }
  function totalFlash(tid) {
    var t = topico(tid);
    return t ? t.flashcards.length : 0;
  }
  function topicosModulo(mid) {
    var m = DADOS.find(function (x) { return x.id === mid; });
    return m ? m.topicos : [];
  }
  function statsModulo(m) {
    var lidos = 0, quizOk = 0, quizTotal = 0, quizFeitos = 0, sims = 0, soma = 0;
    m.topicos.forEach(function (t) {
      var p = prog(t.id);
      if (p.lido) lidos++;
      quizTotal += t.quiz.length;
      p.quizzes.forEach(function (s) { if (s >= 100) quizOk++; if (s > 0) quizFeitos++; });
      if (p.sim) sims++;
      soma += pctTopico(t.id);
    });
    return {
      lidos: lidos, total: m.topicos.length, quizOk: quizOk, quizTotal: quizTotal, quizFeitos: quizFeitos,
      sims: sims,
      pct: Math.round(soma / m.topicos.length)
    };
  }
  function statsGerais() {
    var totalT = 0, lidos = 0, quizOk = 0, quizTotal = 0, quizFeitos = 0, sims = 0, cartas = 0, totalCartas = 0, soma = 0;
    dadosVisiveis().forEach(function (m) {
      m.topicos.forEach(function (t) {
        totalT++;
        var p = prog(t.id);
        if (p.lido) lidos++;
        quizTotal += t.quiz.length;
        p.quizzes.forEach(function (s) { if (s >= 100) quizOk++; if (s > 0) quizFeitos++; });
        if (p.sim) sims++;
        totalCartas += t.flashcards.length;
        cartas += Math.min(p.cards, t.flashcards.length);
        soma += pctTopico(t.id);
      });
    });
    return {
      totalT: totalT, lidos: lidos, quizOk: quizOk, quizTotal: quizTotal, quizFeitos: quizFeitos, sims: sims,
      cartas: cartas, totalCartas: totalCartas, pct: totalT ? Math.round(soma / totalT) : 0
    };
  }

  /* ===== Resultado dos quizzes — média de acertos e erros (escala 0–10) =====
     Contagem: cada quiz respondido vale 1 acerto (certo) ou 1 erro (errado);
     quiz ainda não respondido NÃO entra na média (não pune quem ainda não fez).
     Média = acertos ÷ respondidos × 10, arredondada a 1 casa decimal.
     Classificação (regra do negócio): média igual ou superior a 7 é EXCELENTE
     (a média ideal); de 5 a 6,9 é BOM; abaixo de 5 é RUIM. */
  function mediaDe(acertos, respondidos) {
    if (!respondidos) return { media: null, classe: null };
    var media = Math.round(acertos / respondidos * 100) / 10;
    return { media: media, classe: media >= 7 ? 'excelente' : (media >= 5 ? 'bom' : 'ruim') };
  }
  function rotuloClasse(classe) {
    return classe === 'excelente' ? 'Excelente' : classe === 'bom' ? 'Bom' : 'Ruim';
  }
  function seloClasse(classe) {
    return classe === 'excelente' ? 'selo sucesso' : classe === 'bom' ? 'selo ambar' : 'selo erro';
  }
  function mediaFmt(media) { return media === null ? '—' : media.toFixed(1).replace('.', ','); }
  /* Média do curso inteiro ou de um módulo (passe o módulo para o parcial). */
  function resultadoQuizzes(modulo) {
    var acertos = 0, erros = 0, respondidos = 0;
    dadosVisiveis().forEach(function (m) {
      if (modulo && m.id !== modulo.id) return;
      m.topicos.forEach(function (t) {
        var p = prog(t.id);
        (p.quizzes || []).forEach(function (s, i) {
          if (i >= t.quiz.length) return;
          if (s >= 100) { acertos++; respondidos++; }
          else if (s > 0) { erros++; respondidos++; }
        });
      });
    });
    var r = mediaDe(acertos, respondidos);
    r.acertos = acertos; r.erros = erros; r.respondidos = respondidos;
    return r;
  }
  /* Parcial de um tópico: contagem e média dos quizzes respondidos daquele tópico. */
  function resultadoTopico(t) {
    var p = prog(t.id);
    var acertos = 0, erros = 0, respondidos = 0;
    (p.quizzes || []).forEach(function (s, i) {
      if (i >= t.quiz.length) return;
      if (s >= 100) { acertos++; respondidos++; }
      else if (s > 0) { erros++; respondidos++; }
    });
    var r = mediaDe(acertos, respondidos);
    r.acertos = acertos; r.erros = erros; r.respondidos = respondidos;
    return r;
  }
  /* Bloco “Resultado final” do início: média grande + contagens + selo da classe. */
  function htmlResultadoGeral() {
    var r = resultadoQuizzes(null);
    var totalQuiz = 0;
    dadosVisiveis().forEach(function (m) { m.topicos.forEach(function (t) { totalQuiz += t.quiz.length; }); });
    var badge = r.classe ? '<span class="' + seloClasse(r.classe) + '" data-classe="' + r.classe + '">' + rotuloClasse(r.classe) + '</span>' : '';
    var dica = r.respondidos ? '' : '<p class="texto-mini">Responda o primeiro quiz para começar a acompanhar sua média de acertos e erros.</p>';
    return '<div class="resultado-nota" id="resultado-quiz-geral" data-media="' + (r.media === null ? '' : r.media) + '" data-acertos="' + r.acertos + '" data-erros="' + r.erros + '" data-respondidos="' + r.respondidos + '">' +
      '<div class="media-grande"><span>' + mediaFmt(r.media) + '</span><small>média de 10</small></div>' +
      '<div class="contagens">' +
      '<span class="contagem-acerto">' + ico('check') + r.acertos + (r.acertos === 1 ? ' acerto' : ' acertos') + '</span>' +
      '<span class="contagem-erro">' + ico('x') + r.erros + (r.erros === 1 ? ' erro' : ' erros') + '</span>' +
      '<span class="contagem-resp">' + r.respondidos + ' de ' + totalQuiz + ' quizzes respondidos</span>' +
      '</div>' + badge + '</div>' + dica;
  }
  /* ===== Certificado de conclusão ([2.25.0]/C158, revisado [2.26.0]/C161) =====
     Regra do produto: concluída a formação — todos os tópicos dos 7 módulos com
     leitura registrada, simulador respondido e flashcards completos, e os quizzes
     com no mínimo 90% de acertos nas questões (todas respondidas) e média geral
     acima de 7 (excelente) — o curso SOLICITA a emissão à ALIADA por postMessage
     e abre a página dedicada de parabéns com o certificado (nome completo, CPF,
     código e data de conclusão) e o botão de download em PDF.
     O CÓDIGO ÚNICO nasce NO SERVIDOR, na API CRUD (/api/certificados), que grava
     o registro no banco — o certificado NUNCA é salvo no localStorage junto com
     os dados de progressão (pedido explícito do produto). Aqui ele vive só em
     MEMÓRIA, recebido de volta da ALIADA ('aliada-academia-certificado-
     registrado'); a cada entrada do quadro a ALIADA consulta a API. A emissão é
     ÚNICA por conta (idempotente no servidor) — continuar estudando ou
     reimportar progresso não regenera o código nem a data. */
  var CERT = null; /* certificado da conta — só em memória, vindo da API */
  var CERT_FLUXO = false; /* trava contra emissão dupla na mesma sessão */
  function dadosCert() { return CERT; }
  /* Registrar o certificado vindo da ALIADA (API): redesenha a rota atual e,
     quando é emissão nova, abre a página de parabéns. */
  function definirCert(cert, abrir) {
    CERT = (cert && cert.codigo) ? cert : null;
    CERT_FLUXO = false; /* resposta chegou: a via de emissão reabre se falhou */
    if (INICIADA && DADOS.length) {
      renderLateral();
      navegar();
      if (abrir && CERT) location.hash = '#/certificado';
    }
  }
  function certElegibilidade() {
    /* Fora da ALIADA o curso completo está disponível; dentro dela, os 7 módulos
       precisam estar liberados — plano que corta módulos não conclui o curso. */
    if (ALIADA.ativo && ALIADA.modulosLiberados.length < 7) return null;
    if (!DADOS.length) return null;
    var totalT = 0, lidos = 0, sims = 0, cardsOk = 0, acertos = 0, totalQuiz = 0, respondidos = 0;
    DADOS.forEach(function (m) {
      m.topicos.forEach(function (t) {
        var p = prog(t.id);
        totalT++;
        if (p.lido) lidos++;
        if (p.sim) sims++;
        if (!t.flashcards.length || p.cards >= t.flashcards.length) cardsOk++;
        totalQuiz += t.quiz.length;
        (p.quizzes || []).forEach(function (s, i) {
          if (i >= t.quiz.length) return;
          if (s >= 100) { acertos++; respondidos++; }
          else if (s > 0) respondidos++;
        });
      });
    });
    var completo = totalT > 0 && lidos === totalT && sims === totalT && cardsOk === totalT && respondidos === totalQuiz;
    if (!completo) return null;
    var pctAcertos = Math.round(acertos / totalQuiz * 100);
    var r = mediaDe(acertos, respondidos);
    if (pctAcertos < 90 || r.media === null || r.media <= 7) return null;
    return { pctAcertos: pctAcertos, media: r.media, totalQuiz: totalQuiz, acertos: acertos, erros: respondidos - acertos };
  }
  function dataCertFmt(iso) {
    var d = new Date(iso);
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR');
  }
  function emitirCertificadoSeElegivel() {
    if (CERT_FLUXO || dadosCert()) return;
    var resumo = certElegibilidade();
    if (!resumo) return;
    CERT_FLUXO = true;
    /* Solicita a emissão à ALIADA, que registra pela API CRUD (/api/certificados):
       o código único nasce NO SERVIDOR (unicidade conferida no banco) e volta por
       'aliada-academia-certificado-registrado'. O aproveitamento enviado serve ao
       registro; nome, CPF e curso a ALIADA completa do cadastro. */
    postParaAliada({
      tipo: 'aliada-academia-certificado-solicitar',
      cert: { media: resumo.media, pctAcertos: resumo.pctAcertos, dataConclusao: new Date().toISOString() },
    });
  }

  function marcar(tid, campo, valor) {
    var p = prog(tid);
    p[campo] = valor;
    PROGRESSO[tid] = p;
    salvar(kProg(), PROGRESSO);
    atualizarFaixaProgresso(); /* a faixa reflete o avanço no instante em que ele acontece */
    emitirCertificadoSeElegivel(); /* C158: a conclusão é avaliada a cada etapa */
  }
  function marcarQuiz(tid, indice, valor, letra, texto) {
    var p = prog(tid);
    p.quizzes[indice] = valor;
    if (!Array.isArray(p.quizTextos)) p.quizTextos = [];
    p.quizTextos[indice] = typeof texto === 'string' ? texto : null; /* identidade estável da escolha */
    p.quizLetras[indice] = letra || null; /* legado: letra exibida no ato da resposta */
    if (indice === 0) p.quiz = valor; /* espelho legado (quiz 1) para compatibilidade */
    PROGRESSO[tid] = p;
    salvar(kProg(), PROGRESSO);
    atualizarFaixaProgresso();
    emitirCertificadoSeElegivel(); /* C158: a conclusão é avaliada a cada quiz */
  }
  /* Consolida o progresso salvo no modelo de 3 quizzes por tópico. Roda após
     carregar DADOS (para conhecer o tamanho de cada t.quiz) e após importar
     backup — nunca deixa p.quizzes/p.quizLetras inconsistentes. */
  function normalizarProgresso() {
    var mudou = false;
    Object.keys(PROGRESSO).forEach(function (tid) {
      var p = PROGRESSO[tid];
      if (!p || typeof p !== 'object') { delete PROGRESSO[tid]; mudou = true; return; }
      var t = topico(tid);
      var total = t ? t.quiz.length : 3;
      if (!Array.isArray(p.quizzes)) {
        p.quizzes = [];
        while (p.quizzes.length < total) p.quizzes.push(0);
        p.quizzes[0] = p.quiz >= 100 ? 100 : (p.quiz > 0 ? 50 : 0);
        mudou = true;
      }
      if (!Array.isArray(p.quizLetras)) { p.quizLetras = []; mudou = true; }
      while (p.quizLetras.length < total) p.quizLetras.push(null);
      if (!Array.isArray(p.quizTextos)) { p.quizTextos = []; mudou = true; }
      while (p.quizTextos.length < total) p.quizTextos.push(null);
      while (p.quizzes.length < total) { p.quizzes.push(0); p.quizLetras.push(null); p.quizTextos.push(null); }
      if (p.quizzes.length > total) { p.quizzes = p.quizzes.slice(0, total); p.quizLetras = p.quizLetras.slice(0, total); p.quizTextos = p.quizTextos.slice(0, total); }
      if (typeof p.quiz !== 'number') { p.quiz = p.quizzes[0] || 0; mudou = true; }
    });
    if (mudou) salvar(kProg(), PROGRESSO);
  }

  /* ===== Busca de dados ===== */
  function topico(tid) {
    for (var i = 0; i < DADOS.length; i++) {
      var t = DADOS[i].topicos.find(function (x) { return x.id === tid; });
      if (t) return t;
    }
    return null;
  }
  function moduloDe(tid) {
    return DADOS.find(function (m) { return m.id === parseInt(tid, 10); }) || null;
  }
  function vizinhos(tid) {
    var m = moduloDe(tid);
    if (!m) return { anterior: null, proximo: null };
    var idx = m.topicos.findIndex(function (x) { return x.id === tid; });
    return {
      anterior: idx > 0 ? m.topicos[idx - 1] : (DADOS[m.id - 2] ? DADOS[m.id - 2].topicos[DADOS[m.id - 2].topicos.length - 1] : null),
      proximo: idx < m.topicos.length - 1 ? m.topicos[idx + 1] : (DADOS[m.id] ? DADOS[m.id].topicos[0] : null)
    };
  }

  /* ===== Toast ===== */
  function toast(msg, tipo) {
    var box = $('#toasts');
    var div = document.createElement('div');
    div.className = 'toast ' + (tipo || 'informacao');
    div.innerHTML = ico(tipo === 'sucesso' ? 'check' : tipo === 'erro' ? 'alerta' : 'alerta') + '<span>' + esc(msg) + '</span>';
    box.appendChild(div);
    setTimeout(function () { div.remove(); }, 3200);
  }

  /* ===== Renderização de blocos teóricos ===== */
  function renderBlocos(blocos) {
    if (!blocos || !blocos.length) return '';
    var html = '';
    blocos.forEach(function (b) {
      if (b.t === 'p') html += '<p>' + b.html + '</p>';
      else if (b.t === 'h') html += '<h2>' + b.html + '</h2>';
      else if (b.t === 'quote') html += '<blockquote>' + b.html + '</blockquote>';
      else if (b.t === 'ul') html += '<ul>' + b.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>';
      else if (b.t === 'ol') html += '<ol>' + b.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ol>';
      else if (b.t === 'cards') {
        html += '<div class="grade-cartoes">' + b.items.map(function (c) {
          return '<div class="cartao-fator"><span class="n">' + c.n + '</span><div class="titulo">' + esc(c.titulo) + '</div><div class="desc">' + esc(c.desc) + '</div></div>';
        }).join('') + '</div>';
      } else if (b.t === 'table') {
        var cores = b.head[0] && b.head[0].toLowerCase() === 'cor';
        html += '<div class="moldura-tabela"><table><thead><tr>';
        b.head.forEach(function (h) { html += '<th>' + h + '</th>'; });
        html += '</tr></thead><tbody>';
        b.rows.forEach(function (r) {
          html += '<tr>';
          r.forEach(function (c, ci) {
            var extra = '';
            if (cores && ci === 0) {
              var chave = semTags(c).toLowerCase().split(' ')[0];
              if (CORES_PANO[chave]) extra = '<span class="amostra" style="background:' + CORES_PANO[chave] + '"></span>';
            }
            html += '<td>' + (ci === 0 ? extra + c : c) + '</td>';
          });
          html += '</tr>';
        });
        html += '</tbody></table></div>';
      }
    });
    return html;
  }

  /* ===== Narração (TTS — voz feminina pt-BR quando disponível) ===== */
  var Voz = (function () {
    var DICA_F = ['luciana', 'francisca', 'maria', 'leticia', 'léticia', 'heloisa', 'heloísa',
      'fernanda', 'camila', 'beatriz', 'isabela', 'vitória', 'vitoria', 'joana', 'amélia', 'amelia',
      'brenda', 'google português do brasil', 'google português', 'feminina', 'female'];
    var DICA_M = ['antonio', 'antônio', 'ricardo', 'daniel', 'felipe', 'thiago', 'bruno', 'jorge',
      'mateus', 'leandro', 'fabio', 'fábio', 'gustavo'];
    var vozesPt = [];
    var ativo = localStorage.getItem(K_VOZ_ON) === '1';
    var falando = false;

    function recarregar() {
      if (!('speechSynthesis' in window)) return;
      try {
        vozesPt = (window.speechSynthesis.getVoices() || []).filter(function (v) {
          return /^pt([-_]|$)/i.test(v.lang) || /portugu/i.test(v.name);
        });
      } catch (e) { vozesPt = []; }
    }
    if ('speechSynthesis' in window) {
      recarregar();
      window.speechSynthesis.onvoiceschanged = recarregar;
    }
    function escolher() {
      if (!vozesPt.length) recarregar();
      if (!vozesPt.length) return null;
      var salva = localStorage.getItem(K_VOZ);
      if (salva) {
        var achada = vozesPt.find(function (v) { return v.voiceURI === salva || v.name === salva; });
        if (achada) return achada;
      }
      var fem = vozesPt.find(function (v) { return DICA_F.some(function (h) { return v.name.toLowerCase().includes(h); }); });
      var escolhida = fem || vozesPt.find(function (v) { return !DICA_M.some(function (h) { return v.name.toLowerCase().includes(h); }); }) || vozesPt[0];
      try { localStorage.setItem(K_VOZ, escolhida.voiceURI); } catch (e) { /* noop */ }
      return escolhida;
    }
    function nome() {
      var v = escolher();
      return v ? v.name : null;
    }
    function feminina(v) { return Boolean(v && DICA_F.some(function (h) { return v.name.toLowerCase().includes(h); })); }
    function parar() {
      if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) { /* noop */ } }
      falando = false;
      atualizar(); /* o botão volta ao estado “Ouvir conteúdo” no mesmo instante */
    }
    function narrar(partes, aoFim) {
      if (!('speechSynthesis' in window)) { toast('Este navegador não suporta narração por voz.', 'erro'); return; }
      parar();
      var fila = partes.filter(Boolean);
      if (!fila.length) return;
      falando = true;
      atualizar(); /* o botão vira “Parar narração” imediatamente, no mesmo botão */
      var v = escolher();
      function proxima() {
        if (!falando || !fila.length) { falando = false; if (aoFim) aoFim(); atualizar(); return; }
        var texto = fila.shift();
        var u = new SpeechSynthesisUtterance(texto);
        if (v) u.voice = v;
        u.lang = v ? v.lang : 'pt-BR';
        u.rate = 1.02;
        u.pitch = feminina(v) ? 1.05 : 1.18;
        u.onend = proxima;
        u.onerror = proxima;
        window.speechSynthesis.speak(u);
      }
      proxima();
    }
    function narrarTopico(t) {
      var partes = ['Tópico ' + t.id + '. ' + t.titulo + '.'];
      t.conteudo.forEach(function (b) {
        if (b.t === 'p' || b.t === 'h' || b.t === 'quote') partes.push(semTags(b.html));
        else if (b.t === 'ul' || b.t === 'ol') partes.push(b.items.map(semTags).join('. '));
        else if (b.t === 'cards') partes.push(b.items.map(function (c) { return c.titulo + '. ' + c.desc; }).join('. '));
        else if (b.t === 'table') partes.push(b.rows.map(function (r) { return r.map(semTags).join(': '); }).join('. '));
      });
      if (t.frasesChave.length) partes.push('Frases-chave. ' + t.frasesChave.join('. '));
      narrar(partes);
    }
    function alternar(t) {
      if (falando) { parar(); return false; }
      narrarTopico(t);
      return true;
    }
    function atualizar() {
      var btn = document.querySelector('[data-acao="ouvir"]');
      if (btn) {
        btn.innerHTML = falando ? ico('parar') + '<span>Parar narração</span>' : ico('som') + '<span>Ouvir conteúdo</span>';
        btn.setAttribute('aria-pressed', falando ? 'true' : 'false');
      }
    }
    return {
      narrarTopico: narrarTopico, alternar: alternar, parar: parar, nome: nome, narrar: narrar,
      atualizar: atualizar,
      get ativo() { return ativo; }, set ativo(v) { ativo = v; try { localStorage.setItem(K_VOZ_ON, v ? '1' : '0'); } catch (e) { /* noop */ } if (!v) parar(); },
      get falando() { return falando; }
    };
  })();

  /* ===== Tema =====
     Dentro da ALIADA o tema é autoridade da ALIADA (postMessage 'aliada-academia-tema'):
     nada é gravado localmente e nenhum controle próprio fica visível. A lógica
     autônoma abaixo só se aplica fora da ALIADA (uso direto, bloqueado na prática). */
  function temaAplicar(pref) {
    if (ALIADA.ativo) return;
    try { localStorage.setItem(K_TEMA_LOCAL, pref); } catch (e) { /* noop */ }
    var escuro = pref === 'escuro' || (pref === 'sistema' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', escuro ? 'escuro' : 'claro');
  }
  function temaAtual() { return localStorage.getItem(K_TEMA_LOCAL) || 'sistema'; }
  if (window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        if (temaAtual() === 'sistema') temaAplicar('sistema');
      });
    } catch (e) { /* navegadores antigos */ }
  }

  /* ===== Estado dos widgets por tópico ===== */
  var flash = { i: 0, virada: false, vistas: {} };

  /* ===== Vistas ===== */
  function vistaInicio() {
    var g = statsGerais();
    var ultimo = localStorage.getItem(kUlt());
    var alvo = (ultimo && topico(ultimo)) ? topico(ultimo) : null;
    /* Tópico salvo pertence a módulo não liberado? Ignora (progresso de outro plano). */
    if (alvo) { var mAlvo = moduloDe(alvo.id); if (!mAlvo || !moduloLiberado(mAlvo.id)) alvo = null; }
    var proximoIncompleto = null;
    dadosVisiveis().forEach(function (m) {
      if (proximoIncompleto) return;
      m.topicos.forEach(function (t) { if (!proximoIncompleto && pctTopico(t.id) < 100) proximoIncompleto = t; });
    });
    var continuar = alvo || proximoIncompleto || (dadosVisiveis()[0] && dadosVisiveis()[0].topicos[0]);
    /* Retomada fiel: “Continuar” abre o último tópico NA ÚLTIMA ABA visitada. */
    var abaSalva = (alvo && continuar === alvo) ? localStorage.getItem(kUltAba()) : null;
    if (!abaSalva || ABAS_VALIDAS.indexOf(abaSalva) === -1) abaSalva = null;
    var linkContinuar = '#/topico/' + continuar.id + (abaSalva ? '/' + abaSalva : '');
    var modAtual = alvo ? moduloDe(alvo.id) : null;

    var html =
      /* [2.24.0]/C155 (AD-59): o texto da marca do curso saiu do cabeçalho fixo
         (agora no padrão da ALIADA) e abre a página, acima do título. */
      '<div class="curso-selo"><strong>Limpeza Visionária</strong><span>Academia ALIADA · Curso Prático · Nível 1</span></div>' +
      '<h1>Bem-vinda, ' + esc(nomeSaudacao()) + '</h1>' +
      '<p class="subtitulo">' + g.totalT + ' tópicos em ' + dadosVisiveis().length + (dadosVisiveis().length === 1 ? ' módulo' : ' módulos') + ' — técnica, agilidade e visão de negócio, um tópico por vez.</p>' +
      '<div class="linha-acoes">' +
      (continuar ? '<a class="btn primario" href="' + linkContinuar + '">' + ico('avancar') + '<span>' + (g.pct > 0 ? 'Continuar de onde parei' : 'Começar pelo Módulo 1') + '</span></a>' : '') +
      '<a class="btn secundario" href="#/modulos"><span>Ver módulos e tópicos</span></a></div>' +

      /* C158: cartão de conclusão no início — caminho de volta ao certificado. */
      (dadosCert() ? '<section class="cartao destaque cartao-conclusao" aria-labelledby="t-conc">' +
        '<div class="topo-linha"><h2 id="t-conc">Formação concluída</h2><span class="selo sucesso">Concluída</span></div>' +
        '<p class="texto-nota">Você concluiu a formação Limpeza Visionária. O certificado com código único de verificação fica na página de conclusão.</p>' +
        '<div class="linha-acoes"><a class="btn primario" href="#/certificado">' + ico('escudo') + '<span>Ver certificado</span></a></div>' +
        '</section>' : '') +
      '<section class="cartao destaque cartao-progresso-geral" aria-labelledby="t-prog">' +
      '<div class="topo-linha"><h2 id="t-prog">Seu progresso geral</h2><span class="valor-grande">' + g.pct + '%</span></div>' +
      '<div class="barra" role="progressbar" aria-valuenow="' + g.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso geral do curso"><span style="width:' + g.pct + '%"></span></div>' +
      '<div class="etapa-leitura">' +
      '<div class="linha-etapa"><span class="rotulo"><span>Etapa de leitura geral</span><strong>' + g.lidos + ' de ' + g.totalT + ' tópicos</strong></span>' +
      '<div class="barra-mini verde"><span style="width:' + (g.totalT ? Math.round(g.lidos / g.totalT * 100) : 0) + '%"></span></div></div>' +
      (modAtual ? function () {
        var s = statsModulo(modAtual);
        return '<div class="linha-etapa"><span class="rotulo"><span>Etapa de leitura do módulo atual — M' + modAtual.id + ' ' + esc(modAtual.titulo) + '</span><strong>' + s.lidos + ' de ' + s.total + ' tópicos</strong></span>' +
          '<div class="barra-mini"><span style="width:' + (s.total ? Math.round(s.lidos / s.total * 100) : 0) + '%"></span></div></div>';
      }() : '') +
      '</div>' +
      '<div class="estatisticas-dados mt-md">' +
      statBloco(g.lidos + '/' + g.totalT, 'Tópicos lidos') +
      statBloco(g.quizOk + '/' + g.quizTotal, 'Quizzes acertados') +
      statBloco(g.sims + '/' + g.totalT, 'Simuladores concluídos') +
      statBloco(g.cartas + '/' + g.totalCartas, 'Flashcards virados') +
      '</div></section>' +

      '<h2>Módulos do curso</h2><div class="grelha-modulos">' +
      DADOS.map(function (m) {
        if (!moduloLiberado(m.id)) {
          /* Módulo bloqueado fica VISÍVEL, com cadeado e caminho de upgrade
             (plano de integração, Fase 8 — mostrar o bloqueado ajuda a entender
             o valor do plano). */
          return '<article class="cartao cartao-modulo bloqueado">' +
            '<div class="cabeca"><span class="icone-modulo">' + ico(m.icone) + '</span>' +
            '<div><h3>Módulo ' + m.id + ' — ' + esc(m.titulo) + '</h3><p class="resumo">' + esc(m.resumo) + '</p></div></div>' +
            '<div class="aviso-bloqueado" role="note">' + ico('cadeado') +
            '<p>Este módulo está disponível para planos pagos da ALIADA.</p>' +
            '<button class="btn secundario" data-acao="ver-planos"><span>Ver planos</span></button>' +
            '</div></article>';
        }
        var s = statsModulo(m);
        return '<article class="cartao cartao-modulo">' +
          '<div class="cabeca"><span class="icone-modulo">' + ico(m.icone) + '</span>' +
          '<div><h3>Módulo ' + m.id + ' — ' + esc(m.titulo) + '</h3><p class="resumo">' + esc(m.resumo) + '</p></div></div>' +
          '<div class="stats">' +
          '<span class="selo' + (s.lidos === s.total ? ' sucesso' : '') + '">' + s.lidos + '/' + s.total + ' lidos</span>' +
          '<span class="selo' + (s.quizOk === s.quizTotal && s.quizTotal ? ' sucesso' : '') + '">' + s.quizOk + '/' + s.quizTotal + ' quizzes</span>' +
          '<span class="selo' + (s.sims === s.total && s.total ? ' sucesso' : '') + '">' + s.sims + '/' + s.total + ' simuladores</span></div>' +
          '<div class="barra-mini" role="progressbar" aria-valuenow="' + s.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do módulo ' + m.id + '"><span style="width:' + s.pct + '%"></span></div>' +
          '<div class="rodape"><a class="btn terciario" href="#/modulo/' + m.id + '">Abrir módulo ' + ico('direita') + '</a>' +
          '<span class="selo violeta">' + s.pct + '%</span></div></article>';
      }).join('') + '</div>' +

      '<section class="cartao matriz-quizzes" aria-labelledby="t-matriz">' +
      '<h2 id="t-matriz">Resultado dos quizzes — média de acertos e erros</h2>' +
      '<p class="texto-nota">Média em escala de 0 a 10, calculada sobre os quizzes já respondidos. Igual ou acima de 7 é excelente (a média ideal), de 5 a 6,9 é bom e abaixo de 5 é ruim.</p>' +
      htmlResultadoGeral() +
      '<h3 class="titulo-parcial">Resultado parcial por módulo</h3>' +
      dadosVisiveis().map(function (m) {
        var r = resultadoQuizzes(m);
        var badge = r.classe
          ? '<span class="' + seloClasse(r.classe) + '" data-classe-mod="' + m.id + '">' + rotuloClasse(r.classe) + '</span>'
          : '<span class="sem-resposta">sem respostas</span>';
        return '<div class="linha"><span class="nome">M' + m.id + ' · ' + esc(m.titulo) + '</span>' +
          '<div class="dados"><div class="barra-mini"><span style="width:' + (r.media ? r.media * 10 : 0) + '%"></span></div>' +
          '<span class="pct">' + mediaFmt(r.media) + '</span>' + badge + '</div></div>';
      }).join('') + '</section>';
    return html;
  }

  /* ===== Página de conclusão — parabéns + certificado ([2.25.0]/C158) =====
     Tela dedicada que abre no momento da conclusão (e fica acessível depois
     pelo cartão “Formação concluída” do início): parabéns, os dados do
     certificado (nome completo, CPF, código de verificação com cópia, data e
     média) e o download em PDF — que abre a página formal da ALIADA em nova
     aba por postMessage. */
  function vistaCertificado() {
    var cert = dadosCert();
    if (!cert) {
      return '<div class="estado-vazio">' + ico('escudo') +
        '<h1>Certificado ainda não emitido</h1>' +
        '<p>Conclua a formação — todos os tópicos lidos, flashcards virados, simuladores resolvidos e os quizzes com no mínimo 90% de acertos e média acima de 7 — para receber o certificado com código único de verificação.</p>' +
        '<a class="btn primario" href="#/inicio">Voltar ao início</a></div>';
    }
    var primeiro = esc(String(cert.nomeCompleto || '').trim().split(/\s+/)[0] || 'Especialista');
    return '<div class="conclusao-hero">' +
      '<span class="conclusao-selo" aria-hidden="true">' + ico('escudo') + '</span>' +
      '<h1>Parabéns, ' + primeiro + '!</h1>' +
      '<p>Você concluiu a formação <strong>Limpeza Visionária</strong> — todos os módulos e tópicos com leitura, flashcards, simulador e quizzes completos, ' + cert.pctAcertos + '% de acertos nas questões e média ' + mediaFmt(cert.mediaQuizzes) + ' de 10.</p>' +
      '<p class="texto-mini">Seu cadastro ALIADA foi promovido para o <strong>Nível 3 — Destaque Premium</strong>.</p>' +
      '</div>' +
      '<section class="cartao cartao-certificado" aria-labelledby="t-cert">' +
      '<div class="topo-linha"><h2 id="t-cert">Certificado de conclusão</h2><span class="selo violeta">Emitido</span></div>' +
      '<dl class="dados-certificado">' +
      '<div><dt>Nome completo</dt><dd>' + esc(cert.nomeCompleto) + '</dd></div>' +
      '<div><dt>CPF</dt><dd>' + esc(cert.cpf) + '</dd></div>' +
      '<div><dt>Curso</dt><dd>' + esc(cert.curso) + '</dd></div>' +
      '<div><dt>Data de conclusão</dt><dd>' + dataCertFmt(cert.dataConclusao) + '</dd></div>' +
      '<div><dt>Média nos quizzes</dt><dd>' + mediaFmt(cert.mediaQuizzes) + ' de 10 (' + cert.pctAcertos + '% de acertos)</dd></div>' +
      '<div class="campo-codigo"><dt>Código de verificação</dt><dd><code>' + esc(cert.codigo) + '</code>' +
      '<button class="btn terciario" data-acao="copiar" data-texto="' + esc(cert.codigo) + '">' + ico('copiar') + '<span>Copiar código</span></button></dd></div>' +
      '</dl>' +
      '<p class="texto-mini">Validação online: qualquer pessoa pode confirmar este certificado na página pública <strong>“Validar certificado”</strong> da ALIADA, informando o código de verificação acima.</p>' +
      '<div class="linha-acoes">' +
      '<button class="btn primario" data-acao="cert-pdf">' + ico('baixar') + '<span>Baixar certificado em PDF</span></button>' +
      '<a class="btn secundario" href="#/inicio"><span>Voltar ao início</span></a>' +
      '</div>' +
      '</section>';
  }

  function statBloco(valor, rotulo) {
    return '<div class="stat-bloco"><div class="valor">' + valor + '</div><div class="rotulo">' + rotulo + '</div></div>';
  }

  function pillTopico(tid) {
    var p = prog(tid);
    var t = topico(tid);
    var quizOkT = t ? quizTodosOk(p, t.quiz.length) : false;
    var pills = '';
    pills += '<span class="pill-status' + (p.lido ? ' ok' : '') + '">' + (p.lido ? 'Leitura' : 'Ler') + '</span>';
    pills += '<span class="pill-status' + (quizOkT ? ' ok' : '') + '">Quiz</span>';
    pills += '<span class="pill-status' + (p.sim ? ' ok' : '') + '">' + (p.sim ? 'Simulador' : 'Simular') + '</span>';
    return pills;
  }

  var buscaQuery = ''; /* mantém a busca ao expandir/contrair módulos (re-render) */

  function vistaModulos() {
    var resultadoAtual = buscaQuery.trim().length >= 2 ? buscarNoCurso(buscaQuery) : null;
    var buscando = Boolean(resultadoAtual);
    var html = '<h1>Módulos e tópicos</h1>' +
      '<p class="subtitulo">Toque em um módulo para expandir a navegação por tópicos.</p>' +

      /* Busca por título de tópico, módulo e termo de glossário (especificação §13.6). */
      '<div class="busca-caixa">' +
      '<label for="campo-busca">Buscar no curso</label>' +
      '<div class="busca-campo">' + ico('lupa') +
      '<input type="search" id="campo-busca" value="' + esc(buscaQuery) + '" placeholder="Ex.: dilutedor, checklist, sérum…" autocomplete="off">' +
      '</div></div>' +
      '<div id="resultados-busca"' + (buscando ? '' : ' hidden') + '>' + htmlBusca(resultadoAtual) + '</div>' +

      '<div id="lista-modulos"' + (buscando ? ' hidden' : '') + '>' +
      (ALIADA.ativo && ALIADA.modulosLiberados.length < 7
        ? '<p class="texto-mini nota-plano-busca">A busca cobre os módulos disponíveis no seu plano atual.</p>'
        : '') +
      DADOS.map(function (m) {
        var aberto = EXPANDIDOS.indexOf(m.id) !== -1;
        var s = statsModulo(m);
        var liberado = moduloLiberado(m.id);
        return '<section class="modulo-acordeao' + (aberto ? ' aberto' : '') + (liberado ? '' : ' bloqueado') + '" data-modulo="' + m.id + '">' +
          '<button class="cabeca" data-acao="modulo-toggle" data-mod="' + m.id + '" aria-expanded="' + (aberto ? 'true' : 'false') + '">' +
          '<span class="icone-modulo">' + ico(m.icone) + '</span>' +
          '<span class="info"><h2>Módulo ' + m.id + ' — ' + esc(m.titulo) + '</h2><p>' + esc(m.resumo) + '</p></span>' +
          (liberado
            ? '<span class="selo' + (s.pct === 100 ? ' sucesso' : ' violeta') + '">' + s.pct + '%</span>'
            : '<span class="selo bloqueado">' + ico('cadeado') + 'Bloqueado</span>') +
          ico('baixo', 'seta') + '</button>' +
          '<div class="lista-topicos">' +
          (liberado
            ? m.topicos.map(function (t) {
                var p = prog(t.id);
                return '<a class="item-topico" href="#/topico/' + t.id + '" data-topico="' + t.id + '">' +
                  '<span class="num">' + t.id + '</span>' +
                  '<span class="texto"><span class="titulo">' + esc(t.titulo) + '</span>' +
                  '<span class="mini">' + pillTopico(t.id) + '</span></span>' +
                  ico('direita', 'seta') + '</a>';
              }).join('')
            : '<div class="aviso-bloqueado" role="note">' + ico('cadeado') +
              '<p>Este módulo está disponível para planos pagos da ALIADA.</p>' +
              '<button class="btn secundario" data-acao="ver-planos"><span>Ver planos</span></button></div>') +
          '</div></section>';
      }).join('') +
      '</div>';
    return html;
  }

  /* ===== Busca por tópico e por termo de glossário ===== */
  function buscarNoCurso(q) {
    var qn = normalizar(q).trim();
    if (qn.length < 2) return null;
    var topicos = [];
    var termos = [];
    /* A busca cobre apenas os módulos liberados para o plano da usuária. */
    dadosVisiveis().forEach(function (m) {
      var moduloCasa = normalizar(m.titulo + ' ' + m.resumo).indexOf(qn) !== -1;
      m.topicos.forEach(function (t) {
        if (normalizar(t.titulo).indexOf(qn) !== -1 || moduloCasa) topicos.push({ m: m, t: t });
        t.glossario.forEach(function (g) {
          if (normalizar(g.termo + ' ' + semTags(g.definicao)).indexOf(qn) !== -1) termos.push({ m: m, t: t, g: g });
        });
      });
    });
    return { q: q, topicos: topicos, termos: termos };
  }
  function htmlBusca(r) {
    if (!r) return '';
    if (!r.topicos.length && !r.termos.length) {
      return '<div class="resultado-vazio">Nada encontrado para \u201c' + esc(r.q) + '\u201d. Tente outro termo — nome de tópico, módulo ou palavra do glossário.</div>';
    }
    var limiteTermos = 12;
    var html = '';
    if (r.topicos.length) {
      html += '<p class="resultado-grupo">Tópicos (' + r.topicos.length + ')</p>' +
        r.topicos.map(function (x) {
          return '<a class="resultado-item" href="#/topico/' + x.t.id + '">' +
            '<span class="num">' + x.t.id + '</span>' +
            '<span class="texto"><span class="titulo">' + esc(x.t.titulo) + '</span>' +
            '<span class="mini">Módulo ' + x.m.id + ' · ' + esc(x.m.titulo) + '</span></span>' +
            ico('direita', 'seta') + '</a>';
        }).join('');
    }
    if (r.termos.length) {
      html += '<p class="resultado-grupo">Glossário (' + r.termos.length + ')</p>' +
        r.termos.slice(0, limiteTermos).map(function (x) {
          var trecho = semTags(x.g.definicao);
          if (trecho.length > 120) trecho = trecho.slice(0, 117) + '…';
          return '<button class="resultado-item" data-acao="ir-termo" data-tid="' + x.t.id + '" data-termo="' + esc(x.g.termo) + '">' +
            '<span class="num">' + x.t.id + '</span>' +
            '<span class="texto"><span class="titulo"><strong>' + esc(x.g.termo) + '</strong></span>' +
            '<span class="mini">Glossário do tópico ' + x.t.id + ' — ' + esc(trecho) + '</span></span>' +
            ico('direita', 'seta') + '</button>';
        }).join('') +
        (r.termos.length > limiteTermos ? '<p class="texto-mini">E mais ' + (r.termos.length - limiteTermos) + ' termos — refine a busca para reduzir os resultados.</p>' : '');
    }
    return html;
  }

  function vistaTopico(tid, abaInicial) {
    var t = topico(tid);
    if (!t) return '<div class="estado-vazio">' + ico('alerta') + '<h1>Tópico não encontrado</h1><p>Volte aos módulos e escolha um tópico válido.</p><a class="btn primario" href="#/modulos">Ver módulos</a></div>';
    var m = moduloDe(tid);
    var p = prog(tid);
    var total = t.flashcards.length;
    var tentadosQuiz = quizTentados(p);
    var estadoQuiz = quizTodosOk(p, t.quiz.length) ? 'concluído' : (tentadosQuiz > 0 ? 'em andamento' : 'não feito');
    var estadoSim = p.sim ? 'concluído' : 'não feito';
    var estadoCards = (p.cards >= total && total > 0) ? 'concluído' : 'não feito';
    var estadoLido = p.lido ? 'concluído' : 'não feito';
    var viz = vizinhos(tid);

    var html = '<div class="cabecalho-topico">' +
      '<p class="trilha"><a href="#/inicio">Início</a> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg> ' +
      '<a href="#/modulo/' + m.id + '">Módulo ' + m.id + ' · ' + esc(m.titulo) + '</a> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg> Tópico ' + t.id +
      /* Etapa ativa no fim da trilha — a rota completa é visível em qualquer aba.
         O último segmento não é link: é a posição atual (aria-current). */
      ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg> <span class="trilha-atual" aria-current="page">' + (ROTULO_ABA_TRILHA[abaInicial || 'teoria'] || 'Teoria') + '</span></p>' +
      '<h1 id="titulo-topico">Tópico ' + t.id + ' — ' + esc(t.titulo) + '</h1>' +
      '<div class="cartao caixa-objetivos"><h2>Objetivos de aprendizagem</h2><ul>' +
      t.objetivos.map(function (o) { return '<li>' + esc(o.charAt(0).toUpperCase() + o.slice(1)) + '.</li>'; }).join('') +
      '</ul></div>' +
      '</div>' +

      '<div class="fichas-abas" role="tablist" aria-label="Etapas do tópico">' +
      aba('teoria', 'teoria', 'Teoria', estadoLido) +
      aba('flash', 'cartas', 'Flashcards', estadoCards) +
      aba('quiz', 'quiz', 'Quiz avaliativo', estadoQuiz) +
      aba('sim', 'simulador', 'Simulador de cenário', estadoSim) +
      '</div>' +
      '<div id="painel-aba" role="tabpanel" aria-live="polite">' + painelAba(t, abaInicial || 'teoria') + '</div>' +

      '<div class="acoes-topico">' +
      (viz.anterior ? '<a class="btn secundario" href="#/topico/' + viz.anterior.id + '">' + ico('voltar') + '<span>' + viz.anterior.id + '</span></a>' : '<span></span>') +
      (viz.proximo ? '<a class="btn primario" href="#/topico/' + viz.proximo.id + '"><span>Próximo: ' + viz.proximo.id + '</span>' + ico('avancar') + '</a>' : '<a class="btn primario" href="#/inicio"><span>Concluir jornada</span>' + ico('check') + '</a>') +
      '</div>';
    return html;

    function aba(chave, nomeIco, rotulo, estado) {
      var feito = estado === 'concluído';
      return '<button class="ficha-aba" role="tab" id="aba-' + chave + '" aria-selected="' + (rotaAtual.aba === chave ? 'true' : 'false') + '" aria-controls="painel-aba" data-acao="aba" data-aba="' + chave + '">' +
        ico(nomeIco) + '<span>' + rotulo + '</span><span class="ponto' + (feito ? ' ok' : '') + '" aria-hidden="true"></span></button>';
    }
  }

  /* Tópico de módulo fora do plano (deep link direto): visão de bloqueio — o
     conteúdo nunca é renderizado (plano de integração, Fases 2 e 8). */
  function vistaTopicoBloqueado(tid) {
    var m = moduloDe(tid);
    return '<div class="aviso-origem aviso-bloqueio" role="alertdialog" aria-labelledby="t-bloqueio">' +
      '<span class="aviso-marca" aria-hidden="true">' + ico('cadeado') + '</span>' +
      '<h1 id="t-bloqueio">Módulo ' + (m ? m.id + ' — ' + esc(m.titulo) : '') + '</h1>' +
      '<p>Este módulo está disponível para planos pagos da ALIADA.</p>' +
      '<div class="linha-acoes centralizada">' +
      '<button class="btn primario" data-acao="ver-planos"><span>Ver planos</span></button>' +
      '<a class="btn secundario" href="#/inicio"><span>Voltar ao início</span></a>' +
      '</div></div>';
  }

  function painelAba(t, aba) {
    if (aba === 'flash') return painelFlash(t);
    if (aba === 'quiz') return painelQuiz(t);
    if (aba === 'sim') return painelSim(t);
    return painelTeoria(t);
  }

  function painelTeoria(t) {
    var p = prog(t.id);
    /* Sumário do tópico: âncoras para as seções da Teoria — apenas as existentes
       neste tópico (especificação §13.6). */
    var sumario = '<nav class="sumario-topico" aria-label="Sumário do tópico">' +
      '<span class="sumario-rotulo">Neste tópico</span>' +
      botaoSumario('texto-teoria', 'Teoria') +
      (t.frasesChave.length ? botaoSumario('secao-frases', 'Frases-chave') : '') +
      (t.glossario.length ? botaoSumario('secao-glossario', 'Glossário') : '') +
      (t.atividade.length ? botaoSumario('secao-atividade', 'Atividade') : '') +
      '</nav>';
    var html = sumario +
      '<div class="bloco-teoria" id="texto-teoria" tabindex="-1">' + renderBlocos(t.conteudo) + '</div>';
    if (t.frasesChave.length) {
      html += '<section id="secao-frases" aria-labelledby="t-frases" tabindex="-1"><h2 id="t-frases" class="mt-lg">Frases-chave e padrões de ação</h2><div class="frases-lista">' +
        t.frasesChave.map(function (f) {
          return '<div class="frase-item"><blockquote>\u201c' + esc(f) + '\u201d</blockquote>' +
            '<button class="btn-copiar" data-acao="copiar" data-texto="' + esc(f) + '" aria-label="Copiar frase para a área de transferência">' + ico('copiar') + '<span>Copiar</span></button></div>';
        }).join('') + '</div></section>';
    }
    if (t.glossario.length) {
      html += '<section id="secao-glossario" aria-labelledby="t-glos" tabindex="-1"><h2 id="t-glos" class="mt-lg">Glossário do tópico</h2>' +
        t.glossario.map(function (g) {
          return '<details class="detalhe-glossario" data-termo="' + esc(g.termo) + '" data-termo-n="' + esc(normalizar(g.termo)) + '"><summary><span>' + esc(g.termo) + '</span>' + ico('baixo') + '</summary>' +
            '<div class="def">' + g.definicao + '</div></details>';
        }).join('') + '</section>';
    }
    if (t.atividade.length) {
      html += '<section id="secao-atividade" aria-labelledby="t-atv" tabindex="-1" class="cartao destaque cartao-atividade mt-lg">' +
        '<h2 id="t-atv" class="rotulo-secao">' + ico('cartas') + 'Atividade prática</h2>' +
        '<div class="bloco-teoria">' + renderBlocos(t.atividade) + '</div></section>';
    }
    html += '<div class="acoes-leitura">' +
      '<div class="check-leitura"><input type="checkbox" id="chk-lido" data-acao="marcar-lido"' + (p.lido ? ' checked' : '') + '>' +
      '<label for="chk-lido">' + (p.lido ? 'Leitura registrada' : 'Marcar etapa de leitura como concluída') + '</label></div>' +
      '<button class="btn secundario" data-acao="ouvir" aria-pressed="false">' + ico('som') + '<span>Ouvir conteúdo</span></button>' +
      '</div>';
    return html;
  }

  function botaoSumario(alvoId, rotulo) {
    return '<button data-acao="ir-secao" data-alvo="' + alvoId + '">' + rotulo + '</button>';
  }
  /* Rolagem suave até a seção e foco programático (seções têm tabindex="-1"). */
  function irSecao(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  }

  function painelFlash(t) {
    var total = t.flashcards.length;
    if (!total) return '<div class="estado-vazio">' + ico('cartas') + '<h2>Sem flashcards neste tópico</h2></div>';
    if (flash.tid !== t.id) {
      flash.tid = t.id;
      flash.virada = false;
      flash.vistas = {};
      /* O contador inicializa com o progresso salvo entre sessões: as cartas já
         viradas em visitas anteriores contam de imediato (especificação §13.1).
         A carta inicial é a primeira ainda não vista (retomada), ou a 1ª se a
         etapa já está concluída (revisão do início). */
      var salvas = Math.min(prog(t.id).cards || 0, total);
      for (var vi = 0; vi < salvas; vi++) flash.vistas[vi] = true;
      flash.i = (salvas > 0 && salvas < total) ? salvas : 0;
    }
    var c = t.flashcards[flash.i];
    var viradas = Math.min(Object.keys(flash.vistas).length, total);
    var html = '<div class="painel-flash">' +
      '<p class="contador-cartas" id="contador-cartas">Carta ' + (flash.i + 1) + ' de ' + total + ' · ' + viradas + (viradas === 1 ? ' virada' : ' viradas') + '</p>' +
      '<div class="carta-3d' + (flash.virada ? ' virada' : '') + '" id="carta-3d">' +
      '<div class="carta-3d-interna">' +
      '<button class="carta-3d-face frente" data-acao="flash-virar" aria-label="Virar o flashcard">' +
      '<span class="etiqueta">Termo</span><span class="termo">' + esc(c.frente) + '</span>' +
      '<span class="dica">' + ico('virar') + ' Toque para virar</span></button>' +
      '<button class="carta-3d-face tras" data-acao="flash-virar" aria-label="Virar de volta">' +
      '<span class="etiqueta">Definição</span><span class="definicao">' + c.verso + '</span></button>' +
      '</div></div>' +
      '<div class="controles-cartas">' +
      '<button class="btn secundario" data-acao="flash-prev"' + (flash.i === 0 ? ' disabled' : '') + '>' + ico('voltar') + '<span>Anterior</span></button>' +
      '<button class="btn primario" data-acao="flash-virar">' + ico('virar') + '<span>Virar carta</span></button>' +
      '<button class="btn secundario" data-acao="flash-next"' + (flash.i >= total - 1 ? ' disabled' : '') + '><span>Próxima</span>' + ico('avancar') + '</button>' +
      '</div></div>';
    return html;
  }

  /* Registra cada carta VIRADA no armazenamento local, à medida que o usuário
     engaja (progresso parcial também é salvo — mantém o maior valor já alcançado);
     ao virar todas as cartas do tópico, a etapa de flashcards fica concluída. */
  function registrarCartaVista(tid) {
    var t = topico(tid);
    if (!t || !t.flashcards.length) return;
    flash.vistas[flash.i] = true;
    atualizarContadorCartas(t); /* feedback correto NO ATO da virada, sem re-render */
    var viradas = Object.keys(flash.vistas).length;
    var total = t.flashcards.length;
    var salvo = prog(tid).cards || 0;
    if (viradas > salvo) marcar(tid, 'cards', viradas);
    if (viradas >= total && salvo < total) {
      atualizarDotsAba();
      renderLateral();
      toast('Flashcards do tópico concluídos!', 'sucesso');
    }
  }

  /* Atualiza o contador de cartas no DOM, incluindo as viradas salvas de
     sessões anteriores — sem re-render da carta (evita interromper a leitura). */
  function atualizarContadorCartas(t) {
    var el = document.getElementById('contador-cartas');
    if (!el) return;
    var total = t.flashcards.length;
    var viradas = Math.min(Object.keys(flash.vistas).length, total);
    el.textContent = 'Carta ' + (flash.i + 1) + ' de ' + total + ' · ' + viradas + (viradas === 1 ? ' virada' : ' viradas');
  }

  /* Anterior/Próxima trocam a carta SEM rolar a página: só o painel de flashcards
     é re-renderizado, localmente. A rolagem ao topo é exclusiva da navegação entre
     tópicos ("Próximo: 1.2"), onde reposicionar é esperado. O foco volta ao
     controle pressionado (teclado/leitores de tela); se ele ficou desativado na
     nova borda, vai para "Virar carta". */
  function atualizarPainelFlash(botaoOrigem) {
    var t = topico(rotaAtual.tid);
    var painel = document.getElementById('painel-aba');
    if (!t || !painel) return;
    painel.innerHTML = painelFlash(t);
    var carta = document.getElementById('carta-3d');
    if (carta) carta.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); /* só rola se a carta ficou fora da tela */
    var acao = botaoOrigem ? botaoOrigem.getAttribute('data-acao') : null;
    var btn = acao ? painel.querySelector('[data-acao="' + acao + '"]') : null;
    if (!btn || btn.disabled) btn = painel.querySelector('[data-acao="flash-virar"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  function painelQuiz(t) {
    var p = prog(t.id);
    if (!t.quiz.length) return '<div class="estado-vazio">' + ico('quiz') + '<h2>Quiz indisponível</h2></div>';
    var total = t.quiz.length;
    var rt = resultadoTopico(t);
    var html = '';
    t.quiz.forEach(function (q, i) {
      var estado = p.quizzes[i] || 0; /* 0 nunca · 50 errou · 100 acertou */
      var rotuloStatus;
      if (estado >= 100) rotuloStatus = 'Concluído com acerto';
      else if (estado > 0) rotuloStatus = 'Respondido — para recomeçar, use o menu Ajustes';
      else rotuloStatus = 'Responda e receba a explicação';
      /* ordem baralhada desta sessão (estável entre visitas na mesma sessão) */
      var ordem = ordemQuiz(t.id, i, q);
      var mapaL = mapaLetrasExibidas(q, ordem);
      html += '<section class="cartao cartao-quiz" aria-labelledby="t-quiz-' + i + '" data-indice="' + i + '">' +
        '<p class="rotulo-secao" id="t-quiz-' + i + '">Quiz ' + (i + 1) + ' de ' + total + ' · ' + rotuloStatus + '</p>' +
        '<p class="pergunta">' + esc(remapearLetras(q.pergunta, mapaL)) + '</p>' +
        '<div class="opcoes" role="group" aria-label="Alternativas do quiz ' + (i + 1) + '">' +
        ordem.map(function (idxOrig, k) {
          var a = q.alternativas[idxOrig];
          var letraEx = 'ABC'.charAt(k); /* letras exibidas sempre em ordem A, B, C */
          var classe = 'opcao', marca = '<span class="icone-resultado" hidden></span>';
          if (estado > 0) {
            var ehCerta = a.letra === q.correta;
            var ehEscolhida = estado < 100 && escolhidaNoQuiz(p, i, a.texto);
            if (ehCerta) classe += ' certa';
            else if (ehEscolhida) classe += ' errada';
            if (ehCerta || ehEscolhida) {
              marca = ico(ehCerta ? 'check' : 'x', 'icone-resultado');
            }
          }
          return '<button class="' + classe + '" data-acao="quiz-responder" data-quiz="' + i + '" data-letra="' + letraEx + '"' +
            (estado > 0 ? ' disabled aria-disabled="true"' : '') + '>' +
            '<span class="letra">' + letraEx + '</span><span>' + esc(a.texto) + '</span>' +
            marca + '</button>';
        }).join('') + '</div>' +
        (estado > 0
          ? '<div class="explicacao' + (estado >= 100 ? '' : ' erro-respondido') + '">' +
            '<p class="titulo-explicacao">' + ico(estado >= 100 ? 'check' : 'alerta') + (estado >= 100 ? 'Resposta correta! Veja o porquê:' : 'Não foi essa. Entenda a diferença:') + '</p>' +
            '<p>' + esc(remapearLetras(q.justificativa, mapaL)) + '</p></div>'
          : '<div class="caixa-explicacao" data-para="' + i + '"></div>') +
        '</section>';
    });
    /* Resultado parcial do tópico (média de acertos e erros) logo abaixo dos cartões.
       responderQuiz o atualiza no ato de cada resposta, sem re-render do painel. */
    html += '<div id="resultado-quiz-topico" class="resultado-quizzes-topico" data-media="' + (rt.media === null ? '' : rt.media) + '" data-acertos="' + rt.acertos + '" data-erros="' + rt.erros + '">' + htmlResultadoTopico(t) + '</div>';
    /* Nota de reinício uma única vez (política: o quiz não é reiniciado no próprio tópico). */
    html += '<p class="texto-mini mt-sm">Para recomeçar os quizzes é necessário “Reiniciar todo o progresso” — vá ao menu <a href="#/ajustes">Ajustes</a>.</p>';
    return html;
  }

  /* Parcial do tópico renderizado: média 0–10, contagem de acertos/erros e selo
     da classificação (≥ 7 excelente · 5–6,9 bom · < 5 ruim). */
  function htmlResultadoTopico(t) {
    var r = resultadoTopico(t);
    var faltam = t.quiz.length - r.respondidos;
    if (!r.respondidos) {
      return '<p class="texto-mini">Resultado parcial do tópico: responda os quizzes acima para acompanhar sua média de acertos e erros.</p>';
    }
    var badge = '<span class="' + seloClasse(r.classe) + '" data-classe-topico="' + r.classe + '">' + rotuloClasse(r.classe) + '</span>';
    return '<p class="rotulo-resultado-parcial">' + (faltam > 0 ? 'Parcial do tópico' : 'Resultado do tópico') + '</p>' +
      '<p class="linha-media"><strong class="media-topico">' + mediaFmt(r.media) + '</strong><span class="de">de 10 de média</span>' + badge + '</p>' +
      '<p class="contagens-mini">' + r.acertos + (r.acertos === 1 ? ' acerto' : ' acertos') + ' · ' + r.erros + (r.erros === 1 ? ' erro' : ' erros') +
      ' · ' + r.respondidos + ' de ' + t.quiz.length + ' respondidos' +
      (faltam > 0 ? ' · faltam ' + faltam + (faltam === 1 ? ' quiz' : ' quizzes') : '') + '</p>';
  }

  function responderQuiz(t, letra, indice) {
    var i = typeof indice === 'number' ? indice : 0;
    var q = t.quiz[i];
    if (!q) return;
    var p = prog(t.id);
    if ((p.quizzes[i] || 0) > 0) return; /* já respondido — travado */
    var secao = document.querySelector('.cartao-quiz[data-indice="' + i + '"]');
    if (!secao) return;
    var caixa = secao.querySelector('.caixa-explicacao');
    /* as letras exibidas vieram da ordem baralhada da sessão: traduz a letra
       clicada para a alternativa correspondente e compara com q.correta */
    var ordem = ordemQuiz(t.id, i, q);
    var mapaL = mapaLetrasExibidas(q, ordem);
    var letraCertaExibida = mapaL[q.correta];
    var acertou = letra === letraCertaExibida;
    secao.querySelectorAll('.opcao').forEach(function (b) {
      b.disabled = true;
      b.setAttribute('aria-disabled', 'true');
      var l = b.getAttribute('data-letra');
      var marcador = b.querySelector('.icone-resultado');
      if (l === letraCertaExibida) {
        b.classList.add('certa');
        if (marcador) { marcador.hidden = false; marcador.outerHTML = ico('check', 'icone-resultado'); }
      } else if (l === letra) {
        b.classList.add('errada');
        if (marcador) { marcador.hidden = false; marcador.outerHTML = ico('x', 'icone-resultado'); }
      }
    });
    var alternativaEscolhida = q.alternativas[ordem['ABC'.indexOf(letra)]];
    marcarQuiz(t.id, i, acertou ? 100 : 50, letra, alternativaEscolhida ? alternativaEscolhida.texto : null);
    /* rótulo do cartão atualizado no ato (o painel não é re-renderizado) */
    var rotulo = secao.querySelector('.rotulo-secao');
    if (rotulo) rotulo.textContent = 'Quiz ' + (i + 1) + ' de ' + t.quiz.length + ' · ' +
      (acertou ? 'Concluído com acerto' : 'Respondido — para recomeçar, use o menu Ajustes');
    var estadosAtuais = prog(t.id).quizzes;
    var todosOk = quizTodosOk(prog(t.id), t.quiz.length);
    var restantes = t.quiz.filter(function (_, j) { return (estadosAtuais[j] || 0) === 0; }).length;
    var erroAnterior = !todosOk && restantes === 0;
    var rTop = resultadoTopico(t);
    var contagemResumo = rTop.acertos + (rTop.acertos === 1 ? ' acerto' : ' acertos') + ' · ' + rTop.erros + (rTop.erros === 1 ? ' erro' : ' erros');
    var resumoMedia = rTop.media !== null ? ' — média ' + mediaFmt(rTop.media) + ' (' + rotuloClasse(rTop.classe) + ')' : '';
    caixa.className = 'explicacao' + (acertou ? '' : ' erro-respondido');
    var nota;
    if (todosOk) {
      nota = '<p class="nota-final">Etapa de quiz concluída — os ' + t.quiz.length + ' quizzes deste tópico estão certos (resultado: ' + contagemResumo + resumoMedia + '). Siga para o simulador de cenário.</p>';
    } else if (restantes > 0) {
      nota = '<p class="nota-final">Há ' + restantes + ' quiz' + (restantes > 1 ? 'zes restantes neste tópico.' : ' restante neste tópico.') + '</p>';
    } else if (erroAnterior) {
      nota = '<p class="nota-final">Você respondeu todos os ' + t.quiz.length + ' quizzes deste tópico (resultado: ' + contagemResumo + resumoMedia + '). Para tentar de novo o que ficou com erro, use “Reiniciar todo o progresso” em Ajustes.</p>';
    } else { nota = ''; }
    caixa.innerHTML = '<p class="titulo-explicacao">' + ico(acertou ? 'check' : 'alerta') + (acertou ? 'Resposta correta! Veja o porquê:' : 'Não foi essa. Entenda a diferença:') + '</p>' +
      '<p>' + esc(remapearLetras(q.justificativa, mapaL)) + '</p>' + nota;
    /* Resultado parcial do tópico atualizado NO ATO da resposta (sem re-render). */
    var resTopico = document.getElementById('resultado-quiz-topico');
    if (resTopico) {
      resTopico.innerHTML = htmlResultadoTopico(t);
      resTopico.setAttribute('data-media', rTop.media === null ? '' : String(rTop.media));
      resTopico.setAttribute('data-acertos', String(rTop.acertos));
      resTopico.setAttribute('data-erros', String(rTop.erros));
    }
    atualizarDotsAba();
    renderLateral();
    caixa.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function painelSim(t) {
    var p = prog(t.id);
    var s = t.simulacao;
    var html = '<section class="cartao cartao-cenario" aria-labelledby="t-sim">' +
      '<p class="rotulo-secao" id="t-sim">' + ico('simulador') + 'Simulador de cenário imersivo</p>' +
      '<p>' + s.cenario + '</p>' +
      '<p class="pergunta-decisao">' + esc(s.pergunta) + '</p>' +
      '<div id="opcoes-sim"><div class="opcoes" role="group" aria-label="Decisões possíveis">' +
      s.opcoes.map(function (o, i) {
        return '<button class="opcao" data-acao="sim-responder" data-i="' + i + '"><span class="letra">' + 'ABC'.charAt(i) + '</span><span>' + esc(o.texto) + '</span></button>';
      }).join('') + '</div></div>' +
      '<div id="resultado-sim"></div>' +
      (p.sim ? '<p class="texto-mini mt-sm">Melhor decisão registrada: <strong>' + rotuloSim(p.sim) + '</strong>. Você pode explorar as outras rotas quando quiser.</p>' : '') +
      '</section>';
    return html;
  }
  function rotuloSim(av) {
    return av === 'ideal' ? 'decisão ideal' : av === 'atencao' ? 'decisão arriscada' : 'decisão incorreta';
  }
  function responderSim(t, i) {
    var o = t.simulacao.opcoes[i];
    var classe = { ideal: 'ideal', atencao: 'atencao', errada: 'errada' }[o.avaliacao] || 'atencao';
    var ordem = { errada: 0, atencao: 1, ideal: 2 };
    var p = prog(t.id);
    if (!p.sim || ordem[o.avaliacao] > ordem[p.sim]) marcar(t.id, 'sim', o.avaliacao);
    var box = document.getElementById('resultado-sim');
    box.innerHTML = '<div class="resultado-decisao ' + classe + '" role="status">' +
      '<p class="rotulo-resultado">' + ico(o.avaliacao === 'ideal' ? 'check' : o.avaliacao === 'atencao' ? 'alerta' : 'x') + rotuloSim(o.avaliacao) + '</p>' +
      '<p>' + esc(o.consequencia) + '</p></div>' +
      '<div class="acoes-pos-resultado">' +
      '<button class="btn secundario" data-acao="sim-explorar">' + ico('virar') + '<span>Explorar outra decisão</span></button>' +
      '</div>';
    atualizarDotsAba();
    renderLateral();
    var g = statsGerais();
    if (o.avaliacao === 'ideal') toast('Decisão ideal registrada! ' + g.sims + ' de ' + g.totalT + ' simuladores concluídos.', 'sucesso');
  }

  /* ===== Ajustes ===== */
  function vistaAjustes() {
    var g = statsGerais();
    var ra = resultadoQuizzes(null);
    var pref = temaAtual();
    var fonte = fonteAtual();
    var voz = Voz.nome();
    return '<h1>Ajustes</h1>' +
      (ALIADA.ativo
        ? '<section class="cartao grupo-ajuste" aria-labelledby="t-tema">' +
          '<h2 id="t-tema">Aparência</h2>' +
          '<p class="texto-nota">O tema claro/escuro acompanha a ALIADA — ajuste pelo botão de tema no cabeçalho (sol/lua) e a Academia segue na hora.</p>' +
          '</section>'
        : '<section class="cartao grupo-ajuste" aria-labelledby="t-tema">' +
          '<h2 id="t-tema">Aparência</h2><p class="texto-nota">O modo escuro segue a paleta ALIADA e reduz o cansaço visual à noite.</p>' +
          '<div class="opcoes-radio" role="radiogroup" aria-label="Preferência de tema">' +
          radio('sistema', 'Seguir o sistema', 'Detecta automaticamente o modo do aparelho', pref) +
          radio('claro', 'Modo claro', 'Fundo branco frio com violeta e âmbar', pref) +
          radio('escuro', 'Modo escuro', 'Fundo roxo profundo com âmbar luminoso', pref) +
          '</div></section>') +

      '<section class="cartao grupo-ajuste" aria-labelledby="t-fonte">' +
      '<h2 id="t-fonte">Tamanho do texto</h2>' +
      '<p class="texto-nota">Aplica-se a todo o aplicativo — títulos, textos, tabelas e botões. A escolha fica salva neste aparelho.</p>' +
      '<div class="opcoes-radio" role="radiogroup" aria-label="Tamanho do texto">' +
      radioFonte('pequeno', 'Pequeno — 14 px', 'Mais conteúdo por tela', fonte) +
      radioFonte('normal', 'Normal — 16 px', 'Tamanho padrão do curso', fonte) +
      radioFonte('grande', 'Grande — 18 px', 'Leitura ampliada e confortável', fonte) +
      '</div></section>' +

      '<section class="cartao grupo-ajuste" aria-labelledby="t-voz">' +
      '<h2 id="t-voz">Narração por voz</h2>' +
      '<p class="texto-nota">A narração usa voz feminina em português quando disponível no aparelho (Luciana, Francisca, Maria e outras). Se houver apenas voz masculina, ela é usada com tom elevado. Ative pelo botão \u201cOuvir conteúdo\u201d dentro de cada tópico.</p>' +
      '<p class="voz-info">Voz ativa neste aparelho: <strong>' + (voz ? esc(voz) : 'nenhuma voz em português encontrada — usa a padrão do sistema') + '</strong></p>' +
      '<button class="btn secundario" data-acao="voz-teste">' + ico('som') + '<span>Testar narração</span></button>' +
      '</section>' +

      '<section class="cartao grupo-ajuste" aria-labelledby="t-dados">' +
      '<h2 id="t-dados">Seu progresso</h2>' +
      '<div class="estatisticas-dados">' +
      statBloco(g.lidos + '/' + g.totalT, 'Tópicos lidos') +
      statBloco(g.quizOk + '/' + g.quizTotal, 'Quizzes acertados') +
      statBloco(ra.media === null ? '—' : mediaFmt(ra.media) + '/10', 'Média nos quizzes') +
      statBloco(g.sims + '/' + g.totalT, 'Simuladores') +
      statBloco(g.cartas + '/' + g.totalCartas, 'Flashcards') +
      '</div>' +
      (ra.respondidos
        ? '<p class="texto-mini mt-xs">Média de acertos e erros: <strong>' + mediaFmt(ra.media) + '</strong> de 10 (' + ra.acertos + (ra.acertos === 1 ? ' acerto' : ' acertos') + ' · ' + ra.erros + (ra.erros === 1 ? ' erro' : ' erros') + ' em ' + ra.respondidos + ' quizzes respondidos) — classificação: <span class="' + seloClasse(ra.classe) + '">' + rotuloClasse(ra.classe) + '</span>. Igual ou acima de 7 é excelente, de 5 a 6,9 é bom e abaixo de 5 é ruim.</p>'
        : '<p class="texto-mini mt-xs">Sua média de acertos e erros aparece aqui depois que você responder o primeiro quiz.</p>') +
      '<div class="barra mt-md" role="progressbar" aria-valuenow="' + g.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso geral"><span style="width:' + g.pct + '%"></span></div>' +
      '<p class="texto-mini mt-xs">Seu progresso fica salvo neste aparelho (armazenamento local). Nada é enviado para a internet.</p>' +
      /* Backup portátil (especificação §13.8): exporta/importa o progresso como
         arquivo JSON — segurança de longo prazo e migração entre aparelhos. */
      '<div class="linha-acoes mt-md">' +
      '<button class="btn secundario" data-acao="exportar-progresso">' + ico('baixar') + '<span>Exportar progresso</span></button>' +
      '<button class="btn secundario" data-acao="importar-progresso">' + ico('subir') + '<span>Importar progresso</span></button>' +
      '<input type="file" id="input-importar" accept=".json,application/json" hidden>' +
      '</div>' +
      '<p class="texto-mini">O backup reúne leitura, quizzes, simuladores, flashcards, tema e tamanho de texto em um arquivo JSON — para guardar ou levar a outro aparelho.</p>' +
      '<button class="btn perigo" data-acao="abrir-reset">' + ico('x') + '<span>Reiniciar todo o progresso</span></button>' +
      '</section>' +

      '<section class="cartao" aria-labelledby="t-sobre">' +
      '<h2 id="t-sobre">Sobre</h2>' +
      '<p class="texto-nota">A Formação Limpeza Visionária é o acelerador de resultados para quem busca eficiência máxima, padronização de elite e faturamento imediato acima de R$ 3.000,00. Através de uma metodologia baseada na "Ordem de Ouro" e no uso de ferramentas de alta performance, este curso ensina o passo a passo técnico para entregar uma casa impecável em tempo recorde, eliminando o esforço físico desnecessário. É o treinamento definitivo para profissionalizar o "fazer", transformando a limpeza comum em uma operação logística lucrativa, onde cada movimento é estratégico e cada produto é utilizado com precisão científica para garantir o brilho que encanta e fideliza o cliente.</p>' +
      '<p class="texto-nota mt-sm">Está organizado em 7 Módulos Estratégicos, expandidos para cobrir a jornada completa da profissional, do "antes" ao "depois", indo do fundamento técnico à gestão de negócios.</p>' +
      '<p class="texto-nota mt-sm"><strong>Limpeza Visionária</strong> é nosso curso e treinamento estritamente prático e operacional, focada em agilidade, ferramentas manuais e na sobrevivência lucrativa da diarista autônoma, faz parte do ecossistema ALIADA-ZELO.</p>' +
      '<p class="texto-nota mt-sm">A ALIADA é um software de gestão, treinamento e publicidade para profissionais autônomas de serviços residenciais. O ZELO é o módulo onde contratantes encontram essas profissionais e formalizam acordos. A receita provém exclusivamente da assinatura paga pela profissional.</p>' +
      '<p class="texto-mini mt-sm">A plataforma não recebe, retém, intermedia nem processa dinheiro de serviços. Não garante qualidade, pontualidade ou resultado. Não realiza pagamento por danos ou prejuízos. Não decide quem tem razão em desacordos entre as partes.</p>' +
      '</section>';
  }
  function radio(valor, rotulo, desc, pref) {
    return '<label class="opcao-radio"><input type="radio" name="tema" value="' + valor + '" data-acao="tema-radio"' + (pref === valor ? ' checked' : '') + '>' +
      '<span><span>' + rotulo + '</span><span class="desc-radio">' + desc + '</span></span></label>';
  }
  function radioFonte(valor, rotulo, desc, atual) {
    return '<label class="opcao-radio"><input type="radio" name="fonte" value="' + valor + '"' + (atual === valor ? ' checked' : '') + '>' +
      '<span><span>' + rotulo + '</span><span class="desc-radio">' + desc + '</span></span></label>';
  }

  /* ===== Lateral + navegação ativa ===== */
  function renderLateral() {
    var html = DADOS.map(function (m) {
      if (!moduloLiberado(m.id)) {
        /* Módulo fora do plano: cabeçalho com cadeado, sem links de tópicos. */
        return '<div class="lateral-modulo bloqueado" data-modulo="' + m.id + '">' +
          '<button data-acao="modulo-toggle" data-mod="' + m.id + '" aria-expanded="false">' +
          ico('cadeado', 'icone') + '<span>M' + m.id + ' · ' + esc(m.titulo) + '</span>' +
          '<span class="selo bloqueado">Plano pago</span></button>' +
          '<div class="lateral-topicos"><p class="texto-mini nota-lateral-bloqueio">Disponível para planos pagos da ALIADA.</p></div>' +
          '</div>';
      }
      var aberto = EXPANDIDOS.indexOf(m.id) !== -1;
      var s = statsModulo(m);
      return '<div class="lateral-modulo' + (aberto ? ' aberto' : '') + '" data-modulo="' + m.id + '">' +
        '<button data-acao="modulo-toggle" data-mod="' + m.id + '" aria-expanded="' + (aberto ? 'true' : 'false') + '">' +
        ico(m.icone, 'icone') + '<span>M' + m.id + ' · ' + esc(m.titulo) + '</span>' + ico('baixo', 'seta') + '</button>' +
        '<div class="lateral-topicos">' +
        m.topicos.map(function (t) {
          var p = prog(t.id);
          return '<a class="lateral-topico' + (rotaAtual.nome === 'topico' && rotaAtual.tid === t.id ? ' ativo' : '') + '" href="#/topico/' + t.id + '">' +
            '<span class="num">' + t.id + '</span><span>' + esc(t.titulo) + '</span>' +
            '<span class="ler ' + (p.lido ? 'feito' : 'pendente') + '" aria-label="' + (p.lido ? 'Lido' : 'Não lido') + '">' + ico(p.lido ? 'check' : 'circulo') + '</span></a>';
        }).join('') + '</div></div>';
    }).join('');
    $lateralModulos.innerHTML = html;
    var g = statsGerais();
    $lateralProgresso.innerHTML = '<div class="linha-rotulo"><span>Progresso geral</span><strong>' + g.pct + '%</strong></div>' +
      '<div class="barra-mini"><span style="width:' + g.pct + '%"></span></div>' +
      '<p>' + g.lidos + '/' + g.totalT + ' tópicos lidos</p>';
  }
  function marcarAtivos() {
    /* [2.26.0]/C162: o item "Certificado" existe nos menus (lateral e rodapé) e
       fica ativo na própria rota — sem o espelho antigo para "Início". */
    var rota = rotaAtual.nome === 'topico' ? 'modulos' : rotaAtual.nome;
    document.querySelectorAll('.inferior-item').forEach(function (a) {
      a.classList.toggle('ativo', a.getAttribute('data-rota') === rota);
    });
    document.querySelectorAll('.lateral-item').forEach(function (a) {
      a.classList.toggle('ativo', a.getAttribute('data-rota') === rota);
    });
  }

  /* ===== Router ===== */
  function navegar() {
    /* Mensagens avisam sobre a ação que as gerou: não sobrevivem à troca de rota —
       nenhum toast atravessa a troca de tela (especificação §13.2). */
    $('#toasts').innerHTML = '';
    var hash = location.hash.replace(/^#\/?/, '') || 'inicio';
    var partes = hash.split('/');
    var rota = partes[0] || 'inicio';
    if (rota === 'topico' && partes[1]) {
      /* Aba na rota (#/topico/1.1/quiz): deep links completos e retomada na etapa
         de saída. Retrocompatível: rota sem aba abre em Teoria; aba inválida também.
         Tópico de módulo não liberado (deep link direto) abre a visão de bloqueio. */
      var aba = ABAS_VALIDAS.indexOf(partes[2]) !== -1 ? partes[2] : 'teoria';
      var mRota = moduloDe(partes[1]);
      var bloqueado = Boolean(mRota && ALIADA.ativo && !moduloLiberado(mRota.id));
      rotaAtual = { nome: 'topico', tid: partes[1], aba: aba, bloqueado: bloqueado };
      if (!bloqueado) {
        try {
          localStorage.setItem(kUlt(), rotaAtual.tid);
          localStorage.setItem(kUltAba(), aba);
        } catch (e) { /* noop */ }
        if (EXPANDIDOS.indexOf(parseInt(rotaAtual.tid, 10)) === -1) {
          var mid = parseInt(rotaAtual.tid, 10);
          if (EXPANDIDOS.indexOf(mid) === -1) { EXPANDIDOS.push(mid); salvar(kExp(), EXPANDIDOS); }
        }
      }
    } else if (rota === 'modulo' && partes[1]) {
      var mid2 = parseInt(partes[1], 10);
      if (EXPANDIDOS.indexOf(mid2) === -1) { EXPANDIDOS.push(mid2); salvar(kExp(), EXPANDIDOS); }
      rotaAtual = { nome: 'modulos', tid: null, aba: 'teoria' };
      buscaQuery = '';
    } else {
      rotaAtual = { nome: rota, tid: null, aba: 'teoria' };
      if (rota === 'modulos') buscaQuery = '';
    }
    render();
    /* Toda navegação fecha a gaveta lateral — inclusive quando um tópico é
       selecionado. Abrir/fechar pela gaveta NÃO é navegação: o menu permanece
       aberto enquanto o usuário apenas expande módulos para explorar tópicos. */
    fecharGaveta();
  }

  function render() {
    if (Voz.falando) Voz.parar(); /* trocar de tela, tópico ou aba encerra a narração */
    var html;
    if (rotaAtual.nome === 'inicio') html = vistaInicio();
    else if (rotaAtual.nome === 'modulos') html = vistaModulos();
    else if (rotaAtual.nome === 'topico') html = rotaAtual.bloqueado ? vistaTopicoBloqueado(rotaAtual.tid) : vistaTopico(rotaAtual.tid, rotaAtual.aba);
    else if (rotaAtual.nome === 'ajustes') html = vistaAjustes();
    else if (rotaAtual.nome === 'certificado') html = vistaCertificado(); /* C158 */
    else html = vistaInicio();
    $conteudo.innerHTML = html;
    aplicarRodape(); /* aviso de direitos autorais ao fim de cada tela (Fase 1) */
    $conteudo.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    renderLateral();
    marcarAtivos();
    atualizarFaixaProgresso();
    Voz.atualizar();
    aplicarTermoPendente(); /* resultado da busca por glossário: rola e abre o termo */
  }

  /* Termo do glossário escolhido na busca — aplicado após a renderização. */
  var PENDENTE_TERMO = null;
  function aplicarTermoPendente() {
    if (!PENDENTE_TERMO) return;
    if (rotaAtual.nome !== 'topico' || rotaAtual.aba !== 'teoria') return;
    if (PENDENTE_TERMO.tid !== rotaAtual.tid) { PENDENTE_TERMO = null; return; }
    var det = document.querySelector('.detalhe-glossario[data-termo-n="' + normalizar(PENDENTE_TERMO.termo) + '"]');
    PENDENTE_TERMO = null;
    if (!det) return;
    det.open = true;
    det.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var resumo = det.querySelector('summary');
    if (resumo) resumo.focus({ preventScroll: true });
  }
  function irTermo(botao) {
    var tid = botao.getAttribute('data-tid');
    var termo = botao.getAttribute('data-termo');
    PENDENTE_TERMO = { tid: tid, termo: termo };
    if (rotaAtual.nome === 'topico' && rotaAtual.tid === tid && rotaAtual.aba === 'teoria') {
      aplicarTermoPendente(); /* já na tela certa: aplica agora */
    } else {
      location.hash = '#/topico/' + tid + '/teoria'; /* o hashchange aplica */
    }
  }

  /* ===== Faixa de progresso fixa (abaixo do cabeçalho, telas de tópico) =====
     Exibida apenas em telas de conteúdo de tópico. Mostra o percentual geral do
     curso (mesma métrica de "Seu progresso geral" e da lateral), atualizando ao
     vivo a cada etapa concluída — leitura, flashcards, quiz e simulador — para
     dar noção constante de avanço (efeito gradiente-da-meta). */
  function atualizarFaixaProgresso() {
    var faixa = document.getElementById('faixa-progresso');
    if (!faixa) return;
    var visivel = rotaAtual.nome === 'topico' && !rotaAtual.bloqueado;
    faixa.hidden = !visivel;
    document.body.classList.toggle('com-faixa', visivel);
    if (!visivel) return;
    var g = statsGerais();
    var barra = faixa.querySelector('.faixa-barra');
    var span = faixa.querySelector('.faixa-barra > span');
    var rotulo = faixa.querySelector('.faixa-rotulo');
    if (!barra || !span || !rotulo) return;
    barra.setAttribute('aria-valuenow', String(g.pct));
    span.style.width = g.pct + '%';
    rotulo.textContent = g.pct + '% do curso';
  }

  function atualizarDotsAba() {
    var t = rotaAtual.tid && topico(rotaAtual.tid);
    if (!t) return;
    var p = prog(t.id);
    var estados = { teoria: p.lido, flash: p.cards >= t.flashcards.length && t.flashcards.length > 0, quiz: quizTodosOk(p, t.quiz.length), sim: Boolean(p.sim) };
    document.querySelectorAll('.ficha-aba').forEach(function (b) {
      var chave = b.getAttribute('data-aba');
      var ponto = b.querySelector('.ponto');
      if (ponto) ponto.classList.toggle('ok', Boolean(estados[chave]));
    });
  }

  /* ===== Interações ===== */
  document.addEventListener('click', function (ev) {
    var alvo = ev.target.closest('[data-acao]');
    if (!alvo) return;
    var acao = alvo.getAttribute('data-acao');

    if (acao === 'modulo-toggle') {
      var mid = parseInt(alvo.getAttribute('data-mod'), 10);
      var i = EXPANDIDOS.indexOf(mid);
      if (i === -1) EXPANDIDOS.push(mid); else EXPANDIDOS.splice(i, 1);
      salvar(kExp(), EXPANDIDOS);
      ev.stopPropagation();
      /* Alternar módulo NÃO é navegação: atualiza a lateral (e o acordeão da
         vista Módulos) sem fechar a gaveta lateral nem saltar a página. */
      if (rotaAtual.nome === 'modulos') render();
      else { renderLateral(); marcarAtivos(); }
      return;
    }
    if (rotaAtual.nome === 'topico' && rotaAtual.tid) {
      var t = topico(rotaAtual.tid);
      if (t) {
        if (acao === 'aba') { location.hash = '#/topico/' + rotaAtual.tid + '/' + alvo.getAttribute('data-aba'); return; }
        if (acao === 'flash-virar') {
          flash.virada = !flash.virada;
          var c = document.getElementById('carta-3d');
          if (c) c.classList.toggle('virada', flash.virada);
          if (flash.virada) registrarCartaVista(rotaAtual.tid);
          return;
        }
        if (acao === 'flash-next') { var tt = topico(rotaAtual.tid); if (flash.i < tt.flashcards.length - 1) { flash.i++; flash.virada = false; atualizarPainelFlash(alvo); } return; }
        if (acao === 'flash-prev') { if (flash.i > 0) { flash.i--; flash.virada = false; atualizarPainelFlash(alvo); } return; }
        if (acao === 'quiz-responder') { responderQuiz(t, alvo.getAttribute('data-letra'), parseInt(alvo.getAttribute('data-quiz'), 10) || 0); return; }
        if (acao === 'sim-responder') { responderSim(t, parseInt(alvo.getAttribute('data-i'), 10)); return; }
        if (acao === 'sim-explorar') { document.getElementById('resultado-sim').innerHTML = ''; return; }
        if (acao === 'ouvir') { Voz.alternar(t); return; }
        if (acao === 'copiar') { copiar(alvo.getAttribute('data-texto')); return; }
        if (acao === 'ir-secao') { irSecao(alvo.getAttribute('data-alvo')); return; }
      }
    }
    /* Resultado de glossário (vista Módulos → tela do tópico): fora do bloco de
       tópico, pois a busca é feita a partir de #/modulos. */
    if (acao === 'ir-termo') { irTermo(alvo); return; }
    /* Integração ALIADA: volta à gestão sem novo login e caminho de upgrade. */
    if (acao === 'ir-aliada') { irParaAliada('aliada'); return; }
    if (acao === 'ver-planos') { irParaAliada('planos'); return; }
    /* C158: download em PDF do certificado — a página formal é da ALIADA. */
    if (acao === 'cert-pdf') { postParaAliada({ tipo: 'aliada-academia-certificado-pdf' }); return; }
    if (acao === 'tema-radio' || alvo.name === 'tema') { temaAplicar(alvo.value); return; }
    if (alvo.name === 'fonte') { fonteAplicar(alvo.value); return; }
    if (acao === 'exportar-progresso') { exportarProgresso(); return; }
    if (acao === 'importar-progresso') { $('#input-importar').click(); return; }
    if (acao === 'voz-teste') { Voz.narrar(['Olá! Eu sou a narradora do seu curso. Vamos estudar Limpeza Visionária?']); return; }
    if (acao === 'abrir-reset') { abrirModal(); return; }
  });

  document.addEventListener('change', function (ev) {
    var alvo = ev.target;
    if (alvo.getAttribute && alvo.getAttribute('data-acao') === 'marcar-lido' && rotaAtual.tid) {
      marcar(rotaAtual.tid, 'lido', alvo.checked);
      var lbl = document.querySelector('label[for="chk-lido"]');
      if (lbl) lbl.textContent = alvo.checked ? 'Leitura registrada' : 'Marcar etapa de leitura como concluída';
      atualizarDotsAba();
      toast(alvo.checked ? 'Etapa de leitura registrada!' : 'Leitura desmarcada.', alvo.checked ? 'sucesso' : 'informacao');
      renderLateral();
    }
    if (alvo.name === 'tema') temaAplicar(alvo.value);
    if (alvo.name === 'fonte') fonteAplicar(alvo.value);
    if (alvo.id === 'input-importar') {
      importarProgresso(alvo.files && alvo.files[0]);
      alvo.value = ''; /* permite reimportar o mesmo arquivo depois */
    }
  });

  /* Filtro ao digitar: atualiza só os resultados (mantém o foco no campo). */
  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'campo-busca') {
      buscaQuery = ev.target.value;
      var achou = buscaQuery.trim().length >= 2 ? buscarNoCurso(buscaQuery) : null;
      var res = document.getElementById('resultados-busca');
      var lista = document.getElementById('lista-modulos');
      if (!res || !lista) return;
      res.innerHTML = htmlBusca(achou);
      res.hidden = !achou;
      lista.hidden = Boolean(achou);
    }
  });

  function copiar(texto) {
    var feito = function () { toast('Copiado! Cole no WhatsApp ou onde precisar.', 'sucesso'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(feito).catch(function () { copiarFallback(texto, feito); });
    } else copiarFallback(texto, feito);
  }
  function copiarFallback(texto, feito) {
    try {
      var ta = document.createElement('textarea');
      ta.value = texto; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove(); feito();
    } catch (e) { toast('Não foi possível copiar automaticamente.', 'erro'); }
  }

  /* ===== Exportar/Importar progresso (backup JSON portátil) =====
     O progresso vive apenas no localStorage do navegador — invisível a backups e
     apagável pela limpeza do navegador. O arquivo JSON dá portabilidade entre
     aparelhos e segurança de longo prazo (especificação §13.8). */
  function exportarProgresso() {
    var agora = new Date();
    var data = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0') + '-' + String(agora.getDate()).padStart(2, '0');
    var nome = 'limpeza-visionaria-progresso-' + data + '.json';
    var pacote = {
      app: 'limpeza-visionaria',
      versao: 2,
      exportadoEm: agora.toISOString(),
      dados: {
        progresso: PROGRESSO,
        expandidos: EXPANDIDOS,
        ultimo: localStorage.getItem(kUlt()) || null,
        ultimoAba: localStorage.getItem(kUltAba()) || null,
        /* Dentro da ALIADA o tema e o tamanho de texto são da ALIADA — o backup
           não os carrega (importar não sobrescreve o que a ALIADA controla). */
        tema: ALIADA.ativo ? null : temaAtual(),
        fonte: fonteAtual(),
        voz: localStorage.getItem(K_VOZ) || null,
        vozOn: localStorage.getItem(K_VOZ_ON) || null
      }
    };
    try {
      var blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = nome;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('Backup exportado: ' + nome, 'sucesso');
    } catch (e) {
      toast('Não foi possível exportar o backup.', 'erro');
    }
  }
  function importarProgresso(arquivo) {
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () {
      var pacote = null;
      try { pacote = JSON.parse(leitor.result); } catch (e) { pacote = null; }
      var dados = pacote && typeof pacote === 'object' ? pacote.dados : null;
      if (!dados || typeof dados.progresso !== 'object' || dados.progresso === null) {
        toast('Arquivo de progresso inválido — use um backup exportado por este aplicativo.', 'erro');
        return;
      }
      PROGRESSO = dados.progresso;
      normalizarProgresso(); /* compatibiliza backups antigos com 3 quizzes por tópico */
      EXPANDIDOS = Array.isArray(dados.expandidos) ? dados.expandidos : [];
      salvar(kProg(), PROGRESSO);
      salvar(kExp(), EXPANDIDOS);
      try {
        if (dados.ultimo) localStorage.setItem(kUlt(), String(dados.ultimo));
        if (dados.ultimoAba && ABAS_VALIDAS.indexOf(dados.ultimoAba) !== -1) localStorage.setItem(kUltAba(), dados.ultimoAba);
        else localStorage.removeItem(kUltAba());
        if (dados.voz) localStorage.setItem(K_VOZ, String(dados.voz));
        if (dados.vozOn === '0' || dados.vozOn === '1') localStorage.setItem(K_VOZ_ON, dados.vozOn);
      } catch (e) { /* noop */ }
      if (!ALIADA.ativo && dados.tema) temaAplicar(String(dados.tema));
      if (dados.fonte) fonteAplicar(String(dados.fonte));
      flash.tid = null; /* painel de flashcards reinicializa com o progresso importado */
      render();
      emitirCertificadoSeElegivel(); /* C158: progresso importado também pode concluir */
      toast('Progresso importado! Bem-vinda de volta.', 'sucesso');
    };
    leitor.onerror = function () { toast('Não foi possível ler o arquivo.', 'erro'); };
    leitor.readAsText(arquivo);
  }

  /* ===== Gestão de foco (armadilha + restauração) =====
     Modal e gaveta prendem o percurso de Tab dentro do componente e devolvem o
     foco ao elemento que os abriu — teclado e leitores de tela nunca perdem o
     contexto após abrir/fechar (especificação §13.5). */
  var focoOrigemModal = null;
  var focoOrigemGaveta = null;

  function focaveis(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetWidth > 0 || el.offsetHeight > 0; }
    );
  }
  function prenderFoco(container, ev) {
    var lista = focaveis(container);
    if (!lista.length) return;
    var atual = document.activeElement;
    if (!container.contains(atual)) { ev.preventDefault(); lista[0].focus(); return; }
    if (ev.shiftKey && atual === lista[0]) { ev.preventDefault(); lista[lista.length - 1].focus(); }
    else if (!ev.shiftKey && atual === lista[lista.length - 1]) { ev.preventDefault(); lista[0].focus(); }
  }

  /* ===== Gaveta lateral (mobile) ===== */
  var gavetaAberta = false;
  function abrirGaveta() {
    gavetaAberta = true;
    focoOrigemGaveta = document.activeElement;
    $('#lateral').classList.add('aberta');
    $('#cortina').hidden = false;
    $('#btn-menu').setAttribute('aria-expanded', 'true');
    var primeiros = focaveis($('#lateral'));
    if (primeiros.length) primeiros[0].focus(); /* o foco entra na gaveta */
  }
  function fecharGaveta() {
    var estavaAberta = gavetaAberta;
    gavetaAberta = false;
    $('#lateral').classList.remove('aberta');
    $('#cortina').hidden = true;
    $('#btn-menu').setAttribute('aria-expanded', 'false');
    /* Devolve o foco ao hamburger — exceto quando a navegação já reposicionou o
       foco no conteúdo (clique em um link da gaveta → render foca #conteudo). */
    if (estavaAberta) {
      var ativo = document.activeElement;
      if (!ativo || ativo === document.body || $('#lateral').contains(ativo)) $('#btn-menu').focus();
    }
    focoOrigemGaveta = null;
  }
  $('#btn-menu').addEventListener('click', function () { gavetaAberta ? fecharGaveta() : abrirGaveta(); });
  $('#cortina').addEventListener('click', fecharGaveta);
  $lateralModulos.addEventListener('click', function (ev) {
    var a = ev.target.closest('a');
    if (a && window.innerWidth < 1024) fecharGaveta();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (!$('#modal-fundo').hidden) fecharModal();
      else if (gavetaAberta) fecharGaveta();
      else if (Voz.falando) { Voz.parar(); Voz.atualizar(); }
      return;
    }
    if (ev.key !== 'Tab') return;
    if (!$('#modal-fundo').hidden) prenderFoco($('#modal-fundo').querySelector('.modal'), ev);
    else if (gavetaAberta) prenderFoco($('#lateral'), ev);
  });

  /* ===== Modal de reinício (armadilha de foco + restauração) ===== */
  function abrirModal() {
    focoOrigemModal = document.activeElement;
    $('#modal-fundo').hidden = false;
    $('#modal-cancelar').focus(); /* foco inicial no botão seguro (Cancelamento) */
  }
  function fecharModal() {
    $('#modal-fundo').hidden = true;
    if (focoOrigemModal && document.contains(focoOrigemModal)) focoOrigemModal.focus();
    focoOrigemModal = null;
  }
  $('#modal-cancelar').addEventListener('click', fecharModal);
  $('#modal-confirmar').addEventListener('click', function () {
    PROGRESSO = {};
    EXPANDIDOS = [];
    salvar(kProg(), {});
    salvar(kExp(), []);
    try { localStorage.removeItem(kUlt()); localStorage.removeItem(kUltAba()); } catch (e) { /* noop */ }
    flash.tid = null;
    fecharModal();
    rotaAtual = { nome: 'inicio', tid: null, aba: 'teoria' };
    /* Sincroniza a URL com a volta ao Início SEM disparar hashchange (o render
       abaixo já pinta a tela). Sem isto, o hash ficava #/ajustes com a vista
       Início — e clicar em "Ajustes" no menu não fazia nada (mesma URL não
       dispara hashchange). Especificação §7.4: reinício volta ao Início. */
    try { history.replaceState(null, '', '#/inicio'); } catch (e) { location.hash = '#/inicio'; }
    render();
    toast('Progresso reiniciado. Novo começo, mesma meta!', 'sucesso');
  });

  /* ===== Botão de tema do topo =====
     [2.25.0]/C156 (AD-60): dentro da ALIADA o botão pede a troca por postMessage
     ('aliada-academia-tema-pedido') — a ALIADA alterna a classe "dark" no <html>,
     persiste a preferência e devolve o novo tema pelo canal 'aliada-academia-tema'.
     Fora da ALIADA (uso direto) aplica o tema localmente, como antes. */
  $('#btn-tema').addEventListener('click', function () {
    var escuro = document.documentElement.getAttribute('data-theme') === 'escuro';
    if (ALIADA.ativo) { postParaAliada({ tipo: 'aliada-academia-tema-pedido' }); return; }
    temaAplicar(escuro ? 'claro' : 'escuro');
    if (rotaAtual.nome === 'ajustes') render();
  });

  /* ===== Proteção do conteúdo — Fase 1 (plano de proteção, camadas 0 e 1) =====
     • Rodapé de direitos autorais ao fim de cada tela (aviso discreto).
     • Marca d'água estrutural: identificador do pacote (por conta chega na Fase 3).
     • Menu de contexto bloqueado APENAS sobre o conteúdo — nunca sobre campos de
       texto (busca, importação) e nenhum evento de teclado é interceptado
       (salvaguardas de acessibilidade do plano §5.2; WCAG AA mantida). */
  var RODAPE_PROTEGIDO = document.createElement('footer');
  RODAPE_PROTEGIDO.className = 'rodape-protegido';
  RODAPE_PROTEGIDO.innerHTML = '<p>&copy; 2026 ALIADA &middot; Forma&ccedil;&atilde;o Limpeza Vision&aacute;ria &mdash; Conte&uacute;do protegido. Distribui&ccedil;&atilde;o proibida.</p>';
  function aplicarRodape() {
    var antigo = $conteudo.querySelector('.rodape-protegido');
    if (antigo) antigo.remove();
    $conteudo.appendChild(RODAPE_PROTEGIDO);
  }
  /* Marca d'água estrutural removida da UI por decisão do produto ([2.21.0]/AD-56):
     o identificador do pacote continua embutido em js/conteudo.js
     (window.LV_CONTEUDO_META) para rastreabilidade, mas não é mais renderizado. */
  $conteudo.addEventListener('contextmenu', function (e) {
    var alvo = e.target;
    if (alvo && alvo.closest && alvo.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
  });

  /* ===== Carregamento dos dados =====
     Fase 1 do plano de proteção: o conteúdo pedagógico não trafega mais como JSON
     cru — não há fetch de modulos/*.json. Em HTTP e em file:// o app usa apenas o
     pacote embutido js/conteudo.js (window.LV_DADOS), gerado por
     scripts/construir_pacote.js a partir da fonte de edição (pasta modulos/). */
  function carregarDados() {
    if (window.LV_DADOS && window.LV_DADOS.length) return Promise.resolve(window.LV_DADOS);
    return Promise.resolve(null);
  }

  /* ===== Inicialização + porteiro de origem (Fase 2) =====
     Dentro da ALIADA: a configuração chega por postMessage e dispara iniciar()
     (que carrega dados e progresso da usuária). Fora dela: documento topo mostra
     o aviso de origem imediatamente; quadro sem configuração em 3 s também. */
  function iniciar() {
    if (INICIADA) return;
    INICIADA = true;
    PROGRESSO = carregar(kProg(), {});
    EXPANDIDOS = carregar(kExp(), []);
    carregarDados().then(function (mods) {
      var esqueleto = $('#esqueleto');
      if (esqueleto) esqueleto.remove();
      if (!mods) {
        $conteudo.innerHTML = '<div class="estado-vazio">' + ico('alerta') +
          '<h1>Não foi possível carregar os módulos</h1>' +
          '<p>O pacote de conteúdo <code>js/conteudo.js</code> não foi encontrado ou está danificado junto do <code>index.html</code>. Se você editou os JSONs em <code>modulos/</code>, regenere o pacote com <code>bun scripts/construir_pacote.js</code> e recarregue.</p>' +
          '<button class="btn primario" onclick="location.reload()">Tentar novamente</button></div>';
        aplicarRodape();
        renderLateral();
        return;
      }
      DADOS = mods;
      normalizarProgresso(); /* compatibiliza progressos antigos com 3 quizzes por tópico */
      window.addEventListener('hashchange', navegar);
      navegar();
      /* [2.26.0]/C161: consulta à ALIADA — a API devolve o certificado da conta
         (se existir) e o quadro o mantém só em memória, sem cópia no progresso. */
      postParaAliada({ tipo: 'aliada-academia-certificado-consulta' });
      /* C158: progresso já completo (ex.: importado em outra sessão) solicita a
         emissão na entrada — o código nasce uma única vez por conta no servidor. */
      emitirCertificadoSeElegivel();
      /* Confirma à ALIADA que o quadro está pronto (reenvio de configuração à prova de corrida). */
      postParaAliada({ tipo: 'aliada-academia-pronta' });
    });
  }
  if (window.parent === window) {
    setTimeout(mostrarAvisoOrigem, 0); /* documento topo — fora da ALIADA */
  } else {
    setTimeout(function () { if (!CONFIG_RECEBIDA) mostrarAvisoOrigem(); }, 3000);
  }
})();
