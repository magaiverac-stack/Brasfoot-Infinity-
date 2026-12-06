'use strict';

/* ------------------------------------------------------------------ */
/*  Configuração das modalidades                                       */
/* ------------------------------------------------------------------ */

const MODS = {
  megasena:      { nome:'Mega-Sena',      cor:'#209869', range:60,  min:6,  max:20, pick:6,  preco:6.00,  tipo:'numeros' },
  megadaviirada: { nome:'Mega da Virada', cor:'#0e9f6e', range:60,  min:6,  max:20, pick:6,  preco:6.00,  tipo:'numeros', virada:true },
  lotofacil:     { nome:'Lotofácil',      cor:'#a21caf', range:25,  min:15, max:20, pick:15, preco:3.50,  tipo:'numeros' },
  quina:         { nome:'Quina',          cor:'#4f46e5', range:80,  min:5,  max:15, pick:5,  preco:3.00,  tipo:'numeros' },
  lotomania:     { nome:'Lotomania',      cor:'#f78100', range:100, min:50, max:50, pick:50, preco:3.00,  tipo:'numeros', fixo:true },
  timemania:     { nome:'Timemania',      cor:'#0f9d58', range:80,  min:10, max:10, pick:10, preco:3.50,  tipo:'numeros', fixo:true, time:true },
  duplasena:     { nome:'Dupla Sena',     cor:'#dc2626', range:50,  min:6,  max:15, pick:6,  preco:3.00,  tipo:'numeros' },
  diadesorte:    { nome:'Dia de Sorte',   cor:'#ca9a04', range:31,  min:7,  max:15, pick:7,  preco:2.50,  tipo:'numeros', mes:true },
  supersete:     { nome:'Super Sete',     cor:'#0e7490', preco:3.00, tipo:'colunas' },
  maismilionaria:{ nome:'+Milionária',    cor:'#b45309', range:50,  min:6,  max:12, pick:6,  preco:6.00,  tipo:'numeros', trevos:true }
};

const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

const TIMES = [
  'Athletico-PR','Atlético-MG','Bahia/BA','Botafogo-RJ','RB Bragantino/SP','Chapecoense/SC','Corinthians/SP','Coritiba/PR','Cruzeiro/MG','Flamengo/RJ',
  'Fluminense/RJ','Grêmio/RS','Internacional/RS','Mirassol/SP','Palmeiras/SP','Remo/PA','Santos/SP','São Paulo/SP','Vasco da Gama/RJ','Vitória/BA',
  'América-MG','Athletic-MG','Atlético-GO','Avaí/SC','Botafogo-SP','Ceará/CE','CRB/AL','Criciúma/SC','Cuiabá/MT','Fortaleza/CE',
  'Goiás/GO','Juventude/RS','Londrina/PR','Novorizontino/SP','Náutico/PE','Operário-PR','Ponte Preta/SP','Sport/PE','São Bernardo/SP','Vila Nova/GO',
  'Amazonas/AM','Anápolis/GO','Barra-SC','Botafogo-PB','Brusque/SC','Caxias/RS','Confiança/SE','Ferroviária/SP','Figueirense/SC','Floresta/CE',
  'Guarani/SP','Inter de Limeira/SP','Itabaiana/SE','Ituano/SP','Maranhão/MA','Maringá/PR','Paysandu/PA','Santa Cruz/PE','Volta Redonda/RJ','Ypiranga-RS',
  'CSA/AL','Tombense/MG','ABC/RN','Sampaio Corrêa/MA','Retrô/PE','Aparecidense/GO','Ferroviário-CE','América-RN','São José-RS','Manaus/AM',
  'Altos/PI','Nova Iguaçu/RJ','Águia de Marabá/PA','Brasil de Pelotas/RS','Sousa/PB','Tocantinópolis/TO','Cascavel/PR','Brasiliense/DF','ASA/AL','Porto Velho/RO'
];

const ORDER = Object.keys(MODS);

/* ------------------------------------------------------------------ */
/*  Utilidades                                                          */
/* ------------------------------------------------------------------ */

const $ = (s, r=document) => r.querySelector(s);
const view = $('#view');

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function pad2(v){ return String(v).padStart(2,'0'); }
function comb(n,k){
  if(k<0||k>n) return 0;
  k = Math.min(k, n-k);
  let r = 1;
  for(let i=1;i<=k;i++) r = r*(n-k+i)/i;
  return Math.round(r);
}
function brl(v){
  try { return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0); }
  catch(e){ return 'R$ ' + (Number(v)||0).toFixed(2); }
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }

let toastTimer = null;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2300);
}
function beep(){
  try { if(hasAndroid() && Android.vibrate) Android.vibrate(12); } catch(e){}
}
function hasAndroid(){
  return typeof window.Android !== 'undefined' && window.Android && typeof window.Android.loadState === 'function';
}

/* ----- Mega da Virada helpers -------------------------------------- */

function isViradaDate(data){
  return /^31\/12\//.test(String(data||'')) || /^01\/01\//.test(String(data||''));
}
function viradaYearFromData(data){
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(data||''));
  if(!m) return 0;
  const d = Number(m[1]), y = Number(m[3]);
  return d === 31 ? y : y - 1;
}
function parseBR(data){
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(data||''));
  if(!m) return null;
  return new Date(Number(m[3]), Number(m[2])-1, Number(m[1]));
}
function asViradaJS(src, acum){
  const base = src ? Object.assign({}, src)
                   : { dezenas:[], premiacoes:[], ganhadores:[], concurso:0, data:'' };
  base.modalidade = 'megadaviirada';
  base.concursoEspecial = true;
  base.valorAcumuladoConcursoEspecial = Number(acum) || 0;
  base.viradaAno = src ? viradaYearFromData(src.data) : 0;
  return base;
}

/* ------------------------------------------------------------------ */
/*  Estado                                                              */
/* ------------------------------------------------------------------ */

function defaultState(){
  return { settings:{ notify:true, accepted:false, seen:{} }, jogos:[], results:{}, resultsAt:0 };
}
let state = defaultState();

function mergeState(raw){
  const base = defaultState();
  if(!raw || typeof raw !== 'object') return base;
  const s = Object.assign(base, raw);
  s.settings = Object.assign(base.settings, raw.settings || {});
  if(!s.settings.seen || typeof s.settings.seen !== 'object') s.settings.seen = {};
  s.jogos = Array.isArray(raw.jogos) ? raw.jogos : [];
  s.results = (raw.results && typeof raw.results === 'object') ? raw.results : {};
  return s;
}

function loadState(){
  let raw = null;
  try {
    if(hasAndroid()) raw = Android.loadState();
    else raw = localStorage.getItem('sorte_state');
  } catch(e){ raw = null; }
  if(raw && raw.length > 1){
    try { state = mergeState(JSON.parse(raw)); } catch(e){ state = defaultState(); }
  }
}

function saveState(){
  try {
    const raw = JSON.stringify(state);
    if(hasAndroid()) Android.saveState(raw);
    else localStorage.setItem('sorte_state', raw);
  } catch(e){}
}

let tab = 'jogar';
let currentMod = 'megasena';
let ui = {};
let pending = [];
let busy = false;
let jogosFilter = 'all';
let generatorMode = 'random';
let statsCache = {};

function uiFor(mod){
  const m = MODS[mod];
  if(!ui[mod]){
    ui[mod] = {
      sel: new Set(),
      trevos: new Set(),
      nt: 2,
      nd: m.pick,
      qtd: 1,
      cols: [null,null,null,null,null,null,null],
      mes: MONTHS[new Date().getMonth()],
      time: TIMES[Math.floor(Math.random()*TIMES.length)]
    };
  }
  return ui[mod];
}

function precoJogo(mod, nd, nt){
  const m = MODS[mod];
  if(m.tipo === 'colunas') return m.preco;
  let p = m.preco * comb(nd, m.pick);
  if(m.trevos) p *= comb(nt, 2);
  return p;
}

/* ------------------------------------------------------------------ */
/*  Render principal                                                    */
/* ------------------------------------------------------------------ */

function render(){
  view.style.animation = 'none';
  void view.offsetWidth;
  view.style.animation = '';
  if(tab === 'jogar') renderJogar();
  else if(tab === 'jogos') renderJogos();
  else if(tab === 'resultados') renderResultados();
  else renderAjustes();
  updateTabs();
}

function updateTabs(){
  document.querySelectorAll('#tabs .tab').forEach(b=>{
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

/* ------------------------------------------------------------------ */
/*  Tela: Jogar                                                         */
/* ------------------------------------------------------------------ */

function renderJogar(){
  const m = MODS[currentMod];
  const u = uiFor(currentMod);
  const res = state.results[currentMod];
  const isVirada = currentMod === 'megadaviirada';
  const viradaAno = new Date().getFullYear();
  const viradaAcum = isVirada && res ? Number(res.valorAcumuladoConcursoEspecial||0) : 0;
  const proximo = res ? (res.proximoConcurso || (res.concurso ? res.concurso + 1 : null)) : null;
  const custo = precoJogo(currentMod, u.nd, u.nt);

  const chips = ORDER.map(k => {
    const mm = MODS[k];
    return `<button class="modchip ${k===currentMod?'active':''}" style="--c:${mm.cor}" data-action="set-mod" data-mod="${k}">
      <span class="dot"></span>${mm.nome}</button>`;
  }).join('');

  let html = `<div class="chips">${chips}</div>`;
  html += `<div class="card" style="margin-top:12px">
    <div class="row spread"><b style="font-size:14px">Modo de geração</b><span class="tiny muted">Escolha como montar seus jogos</span></div>
    <div class="btnrow" style="margin-top:10px">
      <button class="btn ${generatorMode==='random'?'primary':'ghost'}" data-action="generator-mode" data-mode="random">Aleatório</button>
      <button class="btn ${generatorMode==='stats'?'primary':'ghost'}" data-action="generator-mode" data-mode="stats">Estatístico</button>
    </div>
    <p class="tiny muted" style="margin:9px 0 0">${generatorMode==='random'
      ? 'Gera combinações aleatórias, sem consultar frequência ou histórico.'
      : 'Usa a frequência das dezenas em concursos anteriores para ponderar a geração. Não prevê resultados.'}</p>
  </div>`;

  html += `<section class="hero" style="--mc:${m.cor}">
    <h2>${m.nome}</h2>
    <div class="sub">${heroSub(m)}</div>
    <div class="stats">
      <div class="stat"><b>${isVirada ? '31/12' : (proximo ? '#'+proximo : '—')}</b><span>${isVirada ? 'virada '+viradaAno : 'próximo concurso'}</span></div>
      <div class="stat"><b>${brl(custo)}</b><span>por jogo</span></div>
      <div class="stat"><b>${isVirada ? (viradaAcum>0?brl(viradaAcum):'—') : (res ? (res.acumulou ? 'Acumulou' : brl(res.valorEstimadoProximoConcurso||0)) : '—')}</b><span>${isVirada ? 'prêmio estimado' : (res && res.acumulou ? 'no último' : 'estimativa')}</span></div>
    </div>
  </section>`;

  html += `<div class="card" style="margin-top:12px">`;
  if(!m.fixo && m.tipo === 'numeros'){
    html += stepperRow('Dezenas por jogo', `de ${m.min} a ${m.max}`, 'nd', u.nd);
  }
  if(m.trevos){
    html += stepperRow('Trevos por jogo', 'de 2 a 6', 'nt', u.nt);
  }
  html += stepperRow('Quantidade de jogos', 'para gerar de uma vez', 'qtd', u.qtd);
  html += `</div>`;

  html += `<div class="card" style="margin-top:12px">
    <div class="row spread" style="margin-bottom:2px">
      <b style="font-size:14px">Escolha as dezenas</b>
      <span class="tiny muted" id="selCount">${selLabel()}</span>
    </div>
    ${m.tipo === 'colunas' ? ssGrid() : numGrid()}
    ${extrasBlock()}
    <div class="pricebar">
      <div>
        <div class="lbl">Preço por jogo</div>
        <div class="tiny muted">${priceDetail()}</div>
      </div>
      <div class="big">${brl(custo)}</div>
    </div>
    <div class="btnrow">
      <button class="btn" data-action="gen-one">Surpresinha aleatória</button>
      <button class="btn blue" data-action="add-current">Adicionar jogo manual</button>
    </div>
    <button class="btn primary block" style="margin-top:9px" data-action="${generatorMode==='stats'?'gen-stats':'gen-random'}">
      ${generatorMode==='stats'?'Gerar com estatísticas':'Gerar '+u.qtd+' '+(u.qtd>1?'jogos aleatórios':'jogo aleatório')}
    </button>
    ${generatorMode==='stats' && statsCache[currentMod] ? `<p class="tiny muted" style="margin-top:8px">Análise baseada em ${statsCache[currentMod].draws} concursos consultados.</p>` : ''}
  </div>`;

  if(pending.length){
    html += `<div class="sec-title"><h2>Para salvar</h2><button class="link" data-action="clear-pending">limpar</button></div>`;
    html += pendingHtml();
    html += `<button class="btn primary block" style="margin-top:4px" data-action="save-pending">Salvar ${pending.length} ${pending.length>1?'jogos':'jogo'}</button>`;
  }

  if(!res){
    html += `<p class="tiny dim center" style="margin-top:16px">Sem dados de resultado ainda. Toque em atualizar.</p>`;
  }

  view.innerHTML = html;
}

function heroSub(m){
  if(m.virada) return `Edição especial de fim de ano · sorteio em 31/12 · ${m.range} dezenas, escolha de ${m.min} a ${m.max}`;
  if(m.tipo === 'colunas') return '7 colunas · 1 número de 0 a 9 por coluna';
  if(m.trevos) return `${m.range} números + 6 trevos · escolha de ${m.min} a ${m.max} números e ${m.nt||2} trevos`;
  if(m.fixo) return `${m.range} dezenas · você escolhe ${m.pick}`;
  return `${m.range} dezenas · escolha de ${m.min} a ${m.max}`;
}

function stepperRow(label, hint, key, val){
  return `<div class="stepper" style="margin-bottom:12px">
    <div class="lbl"><b>${label}</b><span>${hint}</span></div>
    <div class="stepctl">
      <button data-action="step" data-key="${key}" data-dir="-1" aria-label="menos">−</button>
      <span class="val">${val}</span>
      <button data-action="step" data-key="${key}" data-dir="1" aria-label="mais">+</button>
    </div>
  </div>`;
}

function selLabel(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  if(m.tipo === 'colunas'){
    const n = u.cols.filter(x=>x!=null).length;
    return `${n}/7 colunas`;
  }
  return `${u.sel.size}/${u.nd} selecionadas`;
}

function numGrid(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  let html = '';
  for(let i=1;i<=m.range;i++){
    html += `<button class="num ${u.sel.has(i)?'on':''}" data-action="num" data-num="${i}">${pad2(i)}</button>`;
  }
  return `<div class="numbers">${html}</div>`;
}

function ssGrid(){
  const u = uiFor(currentMod);
  let html = '';
  for(let c=0;c<7;c++){
    html += `<div class="ss-col"><div class="cn">Col ${c+1}</div><div class="nums">`;
    for(let d=0;d<=9;d++){
      const on = String(u.cols[c]) === String(d);
      html += `<button class="num ${on?'on':''}" data-action="num" data-col="${c}" data-num="${d}">${d}</button>`;
    }
    html += `</div></div>`;
  }
  return `<div class="ss-grid">${html}</div>`;
}

function extrasBlock(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  let html = '';
  if(m.time){
    html += `<div class="field"><label>Time do Coração</label><select id="selTime">`;
    html += TIMES.map(t=>`<option value="${esc(t)}" ${t===u.time?'selected':''}>${esc(t)}</option>`).join('');
    html += `</select></div>`;
  }
  if(m.mes){
    html += `<div class="field"><label>Mês da Sorte</label><select id="selMes">`;
    html += MONTHS.map(t=>`<option value="${esc(t)}" ${t===u.mes?'selected':''}>${esc(t)}</option>`).join('');
    html += `</select></div>`;
  }
  if(m.trevos){
    html += `<div class="field"><label>Trevos (${u.trevos.size}/${u.nt})</label><div class="trevos">`;
    for(let d=1;d<=6;d++){
      html += `<button class="trevo ${u.trevos.has(d)?'on':''}" data-action="trevo" data-t="${d}">${d}</button>`;
    }
    html += `</div></div>`;
  }
  return html ? `<div class="extras">${html}</div>` : '';
}

function priceDetail(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  if(m.tipo === 'colunas') return 'fixo por jogo';
  let c = comb(u.nd, m.pick);
  let s = `${c} combinaç${c>1?'ões':'ão'}`;
  if(m.trevos) s += ` × ${comb(u.nt,2)} trevo(s)`;
  return `${brl(m.preco)} × ${s}`;
}

function pendingHtml(){
  return `<div class="pending">` + pending.map((p,i)=>{
    const mm = MODS[p.modalidade];
    return `<div class="pitem">
      <div class="top">
        <span class="tag" style="color:${mm.cor}">${mm.nome}${p.nd?` · ${p.nd} dezenas`:''}</span>
        <span class="row" style="gap:10px">
          <span class="price">${brl(p.custo)}</span>
          <button class="iconlink danger" data-action="remove-pending" data-i="${i}">remover</button>
        </span>
      </div>
      <div class="balls">${dezenasHtml(p.dezenas, p.modalidade, 'mc')}</div>
      ${pendingExtras(p)}
    </div>`;
  }).join('') + `</div>`;
}

function pendingExtras(p){
  const x = p.extras || {};
  let out = '';
  if(x.trevos && x.trevos.length) out += `<div class="extrasline" style="margin-top:7px"><span class="pill">Trevos: <b>${x.trevos.map(esc).join(', ')}</b></span></div>`;
  if(x.mesSorte) out += `<div class="extrasline" style="margin-top:7px"><span class="pill">Mês: <b>${esc(x.mesSorte)}</b></span></div>`;
  if(x.timeCoracao) out += `<div class="extrasline" style="margin-top:7px"><span class="pill">Time: <b>${esc(x.timeCoracao)}</b></span></div>`;
  return out;
}

/* ------------------------------------------------------------------ */
/*  Tela: Meus jogos                                                    */
/* ------------------------------------------------------------------ */

function renderJogos(){
  const jogos = state.jogos.slice().sort((a,b)=>(b.criado||0)-(a.criado||0));
  const abertos = jogos.filter(j=>j.status!=='conferido').length;
  const gasto = jogos.reduce((s,j)=>s+(Number(j.custo)||0),0);
  const premio = jogos.reduce((s,j)=>s+(j.resultado?Number(j.resultado.premio)||0:0),0);

  let html = `<div class="sec-title" style="margin-top:8px"><h2>Meus jogos</h2></div>`;

  if(!jogos.length){
    html += `<div class="empty">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 9.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V11a2.5 2.5 0 0 0 0 5v1.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V16a2.5 2.5 0 0 0 0-5V9.5z"/><path d="M14 7.5v12" stroke-dasharray="1.5 2.6"/></svg>
      <h3>Nenhum jogo salvo</h3>
      <p>Gere um palpite na aba Jogar e salve para conferir quando sair o resultado.</p>
      <button class="btn primary" style="margin-top:16px" data-action="go-jogar">Criar meu primeiro jogo</button>
    </div>`;
    view.innerHTML = html;
    return;
  }

  html += `<div class="card">
    <div class="row spread" style="gap:6px">
      <div class="stat"><b style="font-size:17px">${jogos.length}</b><span class="tiny muted">jogos</span></div>
      <div class="stat"><b style="font-size:17px">${abertos}</b><span class="tiny muted">aguardando</span></div>
      <div class="stat"><b style="font-size:17px">${brl(gasto)}</b><span class="tiny muted">gasto</span></div>
      <div class="stat"><b style="font-size:17px;color:${premio>0?'var(--gold)':'var(--text)'}">${brl(premio)}</b><span class="tiny muted">prêmios</span></div>
    </div>
    <button class="btn primary block" style="margin-top:14px" data-action="check-now">Conferir agora</button>
  </div>`;

  const present = ['all', ...ORDER.filter(k=>jogos.some(j=>j.modalidade===k))];
  if(present.length > 2){
    html += `<div class="filters" style="margin-top:14px">`;
    html += present.map(f=>`<button class="f ${jogosFilter===f?'on':''}" data-action="set-filter" data-filter="${f}">${f==='all'?'Todos':MODS[f].nome}</button>`).join('');
    html += `</div>`;
  }

  const list = jogos.filter(j=>jogosFilter==='all' || j.modalidade===jogosFilter);
  html += `<div style="margin-top:12px">` + list.map(gameCard).join('') + `</div>`;

  html += `<p class="disclaimer">Os prêmios exibidos são estimativas baseadas no rateio do último resultado. A conferência oficial é sempre a da Caixa.</p>`;

  view.innerHTML = html;
}

function gameCard(j){
  const m = MODS[j.modalidade] || {nome:j.modalidade, cor:'#888'};
  const done = j.status === 'conferido';
  const r = j.resultado;
  const win = r && r.premiado;
  const badge = win
    ? `<span class="badge win">premiado</span>`
    : (done ? `<span class="badge done">conferido</span>` : `<span class="badge open">aguardando</span>`);

  let resHtml = '';
  if(done && r){
    resHtml = `<div class="gresult ${win?'win':''}">
      <div class="row spread"><span><b>${esc(r.faixa||'')}</b></span><span class="tiny muted">concurso ${r.concurso}</span></div>
      <div style="margin-top:3px">${esc(r.texto||'')}</div>
    </div>`;
  } else if(j.modalidade === 'megadaviirada'){
    resHtml = `<div class="gresult">Aguardando a Mega da Virada ${j.especialAno||''} (sorteio em 31/12)</div>`;
  } else {
    resHtml = `<div class="gresult">Aguardando o concurso ${j.concursoAlvo||'—'}${j.concursoAlvo?'':' (defina atualizando)'}</div>`;
  }

  return `<div class="game" style="--mc:${m.cor}">
    <div class="ghead">
      <div class="gname"><span class="dot"></span>${m.nome}</div>
      ${badge}
    </div>
    <div class="balls">${dezenasHtml(j.dezenas, j.modalidade, '')}</div>
    ${pendingExtras({extras:j.extras})}
    <div class="gfoot">
      <span class="gmeta">${brl(j.custo)} · ${j.nd?j.nd+' dezenas':''}</span>
      <span class="row" style="gap:12px">
        <button class="iconlink" data-action="share-jogo" data-id="${esc(j.id)}">compartilhar</button>
        <button class="iconlink danger" data-action="del-jogo" data-id="${esc(j.id)}">excluir</button>
      </span>
    </div>
    ${resHtml}
  </div>`;
}

function dezenasHtml(dezenas, mod, cls){
  const ss = MODS[mod] && MODS[mod].tipo === 'colunas';
  return (dezenas||[]).map(d=>`<span class="ball ${cls}">${ss?esc(d):pad2(d)}</span>`).join('');
}

/* ------------------------------------------------------------------ */
/*  Tela: Resultados                                                    */
/* ------------------------------------------------------------------ */

function renderResultados(){
  const updated = state.resultsAt ? new Date(state.resultsAt) : null;
  let html = `<div class="sec-title" style="margin-top:8px"><h2>Resultados</h2>
    <span class="tiny muted">${updated?('atualizado '+updated.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})):''}</span></div>`;

  html += `<div class="card">
    <div class="row spread">
      <div class="grow">
        <b style="font-size:14px">Avisar quando sair resultado</b>
        <div class="tiny muted" style="margin-top:3px">Verifica a cada ~15 min e notifica mesmo com o app fechado.</div>
      </div>
      <label class="switch"><input type="checkbox" id="swNotify" ${state.settings.notify?'checked':''}>
        <span class="track"></span><span class="thumb"></span></label>
    </div>
    <button class="btn block" style="margin-top:14px" data-action="refresh">Atualizar agora</button>
  </div>`;

  for(const k of ORDER){
    html += (k === 'megadaviirada') ? viradaCard() : resultCard(k);
  }
  html += `<p class="disclaimer">Resultados e valores vêm de fontes públicas (API de resultados e Caixa). Podem haver atrasos; confira sempre no site oficial.</p>`;
  view.innerHTML = html;
}

function viradaCard(){
  const m = MODS.megadaviirada;
  const r = state.results.megadaviirada || {};
  const anoProx = new Date().getFullYear();
  const acum = Number(r.valorAcumuladoConcursoEspecial || 0);
  const seen = Number(state.settings.seen.megadaviirada || 0);
  const isNew = r && r.concurso > seen && r.concurso > 0;
  const next = `31/12/${anoProx}`;

  const head = `<div class="rhead">
    <div>
      <div class="rname"><span class="dot"></span>${m.nome} ${isNew?'<span class="badge new">novo</span>':''}</div>
      <div class="rsub">${r && r.concurso ? `Último sorteio ${r.concurso} · ${esc(r.data)}${r.viradaAno?' (Virada '+r.viradaAno+')':''}` : 'Edição especial de fim de ano'}</div>
    </div>
  </div>`;

  let body = '';
  if(r && r.dezenas && r.dezenas.length){
    body += `<div class="balls" style="margin-top:13px">${dezenasHtml(r.dezenas, 'megadaviirada', 'mc')}</div>`;
  }
  body += `<div class="viradabanner">
    <div class="vb-col"><small>Próxima Mega da Virada</small><div class="val">${next}</div></div>
    <div class="vb-col right"><small>Prêmio estimado</small><div class="val gold">${acum>0?brl(acum):'—'}</div></div>
  </div>`;

  const p0 = (r && r.premiacoes && r.premiacoes[0]) || null;
  let prize;
  if(p0 && p0.ganhadores > 0){
    prize = `<small>Último sorteio · faixa principal</small><div class="val">${p0.ganhadores} ganhador${p0.ganhadores>1?'es':''}</div><div class="tiny muted">${brl(p0.valorPremio)}</div>`;
  } else if(r && r.acumulou){
    prize = `<small>Último sorteio · faixa principal</small><div class="acc">Acumulou</div>`;
  } else if(p0){
    prize = `<small>Último sorteio · faixa principal</small><div class="val">${p0.valorPremio?brl(p0.valorPremio):'—'}</div>`;
  } else {
    prize = `<small>Último sorteio</small><div class="dim">aguardando</div>`;
  }

  return `<div class="res" style="--mc:${m.cor}">
    ${head}
    ${body}
    <div class="rfoot">
      <div class="prize">${prize}</div>
      <button class="btn sm ghost" data-action="check-mod" data-mod="megadaviirada">Conferir</button>
    </div>
  </div>`;
}

function resultCard(k){
  const m = MODS[k];
  const r = state.results[k];
  const seen = Number(state.settings.seen[k] || 0);
  const isNew = r && r.concurso > seen;

  let head = `<div class="rhead">
    <div>
      <div class="rname"><span class="dot"></span>${m.nome} ${isNew?'<span class="badge new">novo</span>':''}</div>
      <div class="rsub">${r ? `Concurso ${r.concurso} · ${esc(r.data)}` : 'sem dados'}</div>
    </div>
  </div>`;

  if(!r){
    return `<div class="res" style="--mc:${m.cor}">${head}
      <div class="skeleton" style="margin-top:12px"></div>
      <div class="btnrow"><button class="btn ghost" disabled>Indisponível</button></div></div>`;
  }

  let body = `<div class="balls" style="margin-top:13px">${dezenasHtml(r.dezenas, k, 'mc')}</div>`;

  if(k === 'duplasena' && r.dezenas2){
    body += `<div class="tiny muted" style="margin-top:10px">2º sorteio</div>
      <div class="balls" style="margin-top:6px">${dezenasHtml(r.dezenas2, k, 'mc')}</div>`;
  }

  let extras = '';
  if(r.trevos && r.trevos.length){
    extras += `<span class="pill">Trevos: ${r.trevos.map(t=>`<b class="ball mini gold" style="display:inline-grid">${esc(t)}</b>`).join(' ')}</span>`;
  }
  if(r.timeCoracao) extras += `<span class="pill">Time: <b>${esc(r.timeCoracao)}</b></span>`;
  if(r.mesSorte) extras += `<span class="pill">Mês: <b>${esc(r.mesSorte)}</b></span>`;
  if(r.valorEstimadoProximoConcurso > 0){
    extras += `<span class="pill">Próximo: <b>${brl(r.valorEstimadoProximoConcurso)}</b></span>`;
  }
  if(extras) body += `<div class="extrasline">${extras}</div>`;

  const p0 = (r.premiacoes && r.premiacoes[0]) || null;
  let prize;
  if(p0 && p0.ganhadores > 0){
    prize = `<small>Faixa principal</small><div class="val">${p0.ganhadores} ganhador${p0.ganhadores>1?'es':''}</div><div class="tiny muted">${brl(p0.valorPremio)}</div>`;
  } else if(r.acumulou){
    prize = `<small>Faixa principal</small><div class="acc">Acumulou</div>`;
  } else if(p0){
    prize = `<small>Faixa principal</small><div class="val">${p0.valorPremio?brl(p0.valorPremio):'—'}</div>`;
  } else {
    prize = `<small>Faixa principal</small><div class="dim">—</div>`;
  }

  return `<div class="res" style="--mc:${m.cor}">
    ${head}
    ${body}
    <div class="rfoot">
      <div class="prize">${prize}</div>
      <button class="btn sm ghost" data-action="check-mod" data-mod="${k}">Conferir</button>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/*  Tela: Ajustes                                                       */
/* ------------------------------------------------------------------ */

function renderAjustes(){
  const versao = hasAndroid() && Android.appVersion ? Android.appVersion() : '1.0';
  let html = `<div class="sec-title" style="margin-top:8px"><h2>Ajustes</h2></div>`;

  html += `<div class="card">
    <div class="srow">
      <div class="txt"><b>Notificações de resultado</b><span>Avisar quando sair o resultado dos jogos salvos.</span></div>
      <label class="switch"><input type="checkbox" id="swNotify2" ${state.settings.notify?'checked':''}>
        <span class="track"></span><span class="thumb"></span></label>
    </div>
    <div class="srow">
      <div class="txt"><b>Conferir meus jogos</b><span>Busca os resultados agora e confere tudo.</span></div>
      <button class="btn sm" data-action="check-now">Conferir</button>
    </div>
    <div class="srow">
      <div class="txt"><b>Site da Caixa</b><span>Abrir os resultados oficiais no navegador.</span></div>
      <button class="btn sm" data-action="open-caixa">Abrir</button>
    </div>
  </div>`;

  html += `<div class="sec-title"><h2>Preços (dez/2026)</h2></div>
  <div class="card"><table class="pricetable">` +
    ORDER.map(k=>{
      const m = MODS[k];
      const p = m.tipo==='colunas' ? `${brl(m.preco)} (1 nº por coluna)` : `${brl(m.preco)} por dezena base`;
      return `<tr><td><span class="mname" style="--c:${m.cor}"><i></i>${m.nome}</span></td><td>${p}</td></tr>`;
    }).join('') +
  `</table>
  <p class="tiny dim" style="margin-top:10px">O preço final depende da quantidade de dezenas escolhidas. Os valores são atualizados no app quando você gera um jogo.</p></div>`;

  html += `<div class="card">
    <div class="srow">
      <div class="txt"><b>Apagar todos os dados</b><span>Remove jogos salvos e preferências deste aparelho.</span></div>
      <button class="btn sm danger" data-action="clear-data">Apagar</button>
    </div>
  </div>`;

  html += `<div class="card">
    <div class="row spread"><b>Sorte na Mão</b><span class="tiny muted">versão ${esc(versao)}</span></div>
    <p class="mbody" style="color:var(--muted);font-size:12.5px;line-height:1.6;margin-top:10px">
      App independente para gerar palpites e conferir jogos das Loterias Caixa. Não somos afiliados à Caixa Econômica Federal.
      Resultados vêm de fontes públicas e podem atrasar. Prêmios exibidos são estimativas.
    </p>
    <p class="tiny dim" style="margin-top:10px">+18 · Jogue com responsabilidade. Jogos de azar podem causar dependência.</p>
    <button class="btn ghost block" style="margin-top:12px" data-action="open-caixa">Ver site oficial da Caixa</button>
  </div>`;

  view.innerHTML = html;
}

/* ------------------------------------------------------------------ */
/*  Ações de seleção / geração                                          */
/* ------------------------------------------------------------------ */

function setMod(mod){
  currentMod = mod;
  render();
}

function toggleNum(btn){
  const m = MODS[currentMod], u = uiFor(currentMod);
  const n = Number(btn.dataset.num);
  if(m.tipo === 'colunas'){
    const c = Number(btn.dataset.col);
    u.cols[c] = String(u.cols[c]) === String(n) ? null : String(n);
    beep(); render(); return;
  }
  if(u.sel.has(n)) u.sel.delete(n);
  else {
    if(u.sel.size >= u.nd){ toast(`Você já escolheu ${u.nd} dezenas. Remova uma para trocar.`); return; }
    u.sel.add(n);
  }
  beep(); render();
}

function toggleTrevo(btn){
  const u = uiFor(currentMod);
  const t = Number(btn.dataset.t);
  if(u.trevos.has(t)) u.trevos.delete(t);
  else {
    if(u.trevos.size >= u.nt){ toast(`Escolha no máximo ${u.nt} trevos.`); return; }
    u.trevos.add(t);
  }
  beep(); render();
}

function step(key, dir){
  const m = MODS[currentMod], u = uiFor(currentMod);
  if(key === 'nd'){
    u.nd = clamp(u.nd + dir, m.min, m.max);
    if(u.sel.size > u.nd){
      const arr = [...u.sel].sort((a,b)=>b-a);
      for(let i=0;i<arr.length && u.sel.size>u.nd;i++) u.sel.delete(arr[i]);
    }
  } else if(key === 'nt'){
    u.nt = clamp(u.nt + dir, 2, 6);
    if(u.trevos.size > u.nt){
      const arr = [...u.trevos].sort((a,b)=>b-a);
      for(let i=0;i<arr.length && u.trevos.size>u.nt;i++) u.trevos.delete(arr[i]);
    }
  } else if(key === 'qtd'){
    u.qtd = clamp(u.qtd + dir, 1, 20);
  }
  render();
}

function currentGame(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  if(m.tipo === 'colunas'){
    if(u.cols.some(c=>c==null)) return null;
    return { modalidade:currentMod, dezenas:u.cols.slice(), extras:{}, custo:m.preco, nd:7 };
  }
  if(u.sel.size !== u.nd) return null;
  if(m.trevos && u.trevos.size !== u.nt) return null;
  const extras = {};
  if(m.trevos) extras.trevos = [...u.trevos].sort((a,b)=>a-b).map(String);
  if(m.mes) extras.mesSorte = u.mes;
  if(m.time) extras.timeCoracao = u.time;
  return {
    modalidade: currentMod,
    dezenas: [...u.sel].sort((a,b)=>a-b).map(x=>pad2(x)),
    extras,
    custo: precoJogo(currentMod, u.nd, u.nt),
    nd: u.nd
  };
}

function addCurrent(){
  const g = currentGame();
  if(!g){
    const m = MODS[currentMod], u = uiFor(currentMod);
    if(m.tipo === 'colunas') toast('Escolha 1 número em cada uma das 7 colunas.');
    else if(u.sel.size !== u.nd) toast(`Selecione exatamente ${u.nd} dezenas.`);
    else if(m.trevos && u.trevos.size !== u.nt) toast(`Selecione ${u.nt} trevos.`);
    else toast('Complete a seleção.');
    return;
  }
  pending.push(g);
  beep(); render();
  toast('Jogo adicionado à lista.');
}

function randomGame(){
  const m = MODS[currentMod], u = uiFor(currentMod);
  if(m.tipo === 'colunas'){
    const cols = [];
    for(let i=0;i<7;i++) cols.push(String(Math.floor(Math.random()*10)));
    return { modalidade:currentMod, dezenas:cols, extras:{}, custo:m.preco, nd:7 };
  }
  const pool = [];
  for(let i=1;i<=m.range;i++) pool.push(i);
  shuffle(pool);
  const pick = pool.slice(0, u.nd).sort((a,b)=>a-b).map(x=>pad2(x));
  const extras = {};
  if(m.trevos){
    const tp = [1,2,3,4,5,6];
    shuffle(tp);
    extras.trevos = tp.slice(0,u.nt).sort((a,b)=>a-b).map(String);
  }
  if(m.mes) extras.mesSorte = MONTHS[Math.floor(Math.random()*MONTHS.length)];
  if(m.time) extras.timeCoracao = TIMES[Math.floor(Math.random()*TIMES.length)];
  return { modalidade:currentMod, dezenas:pick, extras, custo:precoJogo(currentMod,u.nd,u.nt), nd:u.nd };
}


async function loadStats(mod){
  if(statsCache[mod] && Date.now()-statsCache[mod].at < 6*60*60*1000) return statsCache[mod];
  const m = MODS[mod];
  const url = 'https://loteriascaixa-api.herokuapp.com/api/' + mod;
  const res = await fetch(url, {cache:'no-store'});
  if(!res.ok) throw new Error('Não foi possível consultar o histórico.');
  const payload = await res.json();
  const draws = Array.isArray(payload) ? payload : (payload && Array.isArray(payload.concursos) ? payload.concursos : []);
  if(!draws.length) throw new Error('A API não retornou o histórico de concursos.');
  const recent = draws.slice().sort((a,b)=>(Number(a.concurso)||0)-(Number(b.concurso)||0)).slice(-100);
  const freq = Array((m.tipo==='colunas'?9:m.range)+1).fill(0);
  const colFreq = Array.from({length:7},()=>Array(10).fill(0));
  let used = 0;
  for(const d of recent){
    const nums = (d.dezenas||d.listaDezenas||[]).map(v=>parseInt(String(v),10)).filter(Number.isFinite);
    if(!nums.length) continue;
    used++;
    for(const n of nums) if(n>=1 && n<=m.range) freq[n]++;
    if(mod==='supersete') nums.slice(0,7).forEach((n,i)=>{ if(n>=0&&n<=9) colFreq[i][n]++; });
    if(mod==='duplasena'){
      const second=(d.dezenas2||d.listaDezenasSegundoSorteio||[]).map(v=>parseInt(String(v),10)).filter(Number.isFinite);
      for(const n of second) if(n>=1&&n<=m.range) freq[n]++;
      if(nums.length>=12){ for(const n of nums.slice(6)) if(n>=1&&n<=m.range) freq[n]++; }
    }
  }
  if(!used) throw new Error('Não há concursos válidos para calcular estatísticas.');
  const stats={freq,colFreq,draws:used,at:Date.now()};
  statsCache[mod]=stats;
  return stats;
}
function weightedPick(weights, count, allowZero){
  const pool=weights.map((w,i)=>({n:i,w:Math.max(0.05,Number(w)||0)})).filter(x=>allowZero || x.n>0);
  const out=[];
  while(pool.length && out.length<count){
    const total=pool.reduce((a,x)=>a+x.w,0);
    let r=Math.random()*total, idx=0;
    for(;idx<pool.length-1;idx++){ r-=pool[idx].w; if(r<=0) break; }
    out.push(pool[idx].n); pool.splice(idx,1);
  }
  return out.sort((a,b)=>a-b);
}
function statisticalGame(stats){
  const m=MODS[currentMod], u=uiFor(currentMod);
  if(m.tipo==='colunas'){
    const cols=stats.colFreq.map(row=>weightedPick(row.map(v=>v+1),1,true)[0] ?? Math.floor(Math.random()*10));
    return {modalidade:currentMod,dezenas:cols.map(String),extras:{},custo:m.preco,nd:7};
  }
  const weights=stats.freq.map((v,i)=>i===0?0:(v+1));
  const pick=weightedPick(weights,u.nd).map(pad2);
  const extras={};
  if(m.trevos){
    const tw=[0,1,2,3,4,5,6].map((_,i)=>i===0?0:1);
    extras.trevos=weightedPick(tw,u.nt).map(String);
  }
  if(m.mes) extras.mesSorte=MONTHS[Math.floor(Math.random()*MONTHS.length)];
  if(m.time) extras.timeCoracao=TIMES[Math.floor(Math.random()*TIMES.length)];
  return {modalidade:currentMod,dezenas:pick,extras,custo:precoJogo(currentMod,u.nd,u.nt),nd:u.nd};
}
async function genStats(){
  const u=uiFor(currentMod);
  try{
    toast('Analisando histórico de concursos...');
    const stats=await loadStats(currentMod);
    for(let i=0;i<u.qtd;i++) pending.push(statisticalGame(stats));
    beep(); render();
    toast(`${u.qtd} ${u.qtd>1?'jogos estatísticos gerados':'jogo estatístico gerado'} com base em ${stats.draws} concursos.`);
  }catch(e){ toast(e.message||'Falha ao consultar estatísticas.'); }
}

function genOne(){
  pending.push(randomGame());
  beep(); render();
}

function genRandom(){
  const u = uiFor(currentMod);
  for(let i=0;i<u.qtd;i++) pending.push(randomGame());
  beep(); render();
  toast(`${u.qtd} ${u.qtd>1?'jogos gerados':'jogo gerado'}.`);
}

function savePending(){
  if(!pending.length){ toast('Nada para salvar.'); return; }
  const now = Date.now();
  let n = 0;
  for(const p of pending){
    const r = state.results[p.modalidade];
    let alvo = 0, especialAno = 0;
    if(p.modalidade === 'megadaviirada'){
      especialAno = new Date().getFullYear();
    } else {
      alvo = r ? (r.proximoConcurso || (r.concurso ? r.concurso+1 : 0)) : 0;
    }
    state.jogos.push({
      id: 'j' + now + '_' + (n++),
      modalidade: p.modalidade,
      dezenas: p.dezenas,
      extras: p.extras || {},
      custo: p.custo,
      nd: p.nd,
      concursoAlvo: alvo,
      especialAno: especialAno,
      criado: now,
      status: 'aberto',
      resultado: null,
      notificadoConcurso: 0
    });
  }
  pending = [];
  saveState();
  beep();
  toast('Jogos salvos em Meus jogos.');
  tab = 'jogos';
  render();
}

function delJogo(id){
  state.jogos = state.jogos.filter(j=>j.id !== id);
  saveState(); render();
  toast('Jogo excluído.');
}

function shareJogo(id){
  const j = state.jogos.find(x=>x.id===id);
  if(!j) return;
  const m = MODS[j.modalidade] || {nome:j.modalidade};
  const ss = m.tipo === 'colunas';
  const nums = (j.dezenas||[]).map(d=>ss?d:pad2(d)).join(' ');
  const concursoTxt = j.modalidade === 'megadaviirada'
    ? `Mega da Virada ${j.especialAno||''}`.trim()
    : (j.concursoAlvo||'—');
  let txt = `Sorte na Mão · ${m.nome}\nConcurso: ${concursoTxt}\nDezenas: ${nums}`;
  if(j.extras && j.extras.trevos) txt += `\nTrevos: ${j.extras.trevos.join(' ')}`;
  if(j.extras && j.extras.mesSorte) txt += `\nMês: ${j.extras.mesSorte}`;
  if(j.extras && j.extras.timeCoracao) txt += `\nTime: ${j.extras.timeCoracao}`;
  txt += `\nCusto: ${brl(j.custo)}`;
  if(hasAndroid() && Android.shareText){ Android.shareText(txt); return; }
  if(navigator.share){ navigator.share({text:txt}).catch(()=>{}); return; }
  try { navigator.clipboard.writeText(txt); toast('Jogo copiado.'); } catch(e){ toast(txt); }
}

/* ------------------------------------------------------------------ */
/*  Atualização / conferência                                           */
/* ------------------------------------------------------------------ */

function setSpin(on){
  const b = $('#btnRefreshTop');
  if(b) b.classList.toggle('spin', !!on);
}

function doRefresh(){
  if(busy) return;
  busy = true; setSpin(true);
  if(hasAndroid() && Android.refresh){
    window.__onRefresh = onRefreshPayload;
    Android.refresh();
  } else {
    refreshDirect();
  }
  setTimeout(()=>{ if(busy){ busy=false; setSpin(false); } }, 32000);
}

function doCheckNow(){
  if(busy) return;
  busy = true; setSpin(true);
  toast('Conferindo...');
  if(hasAndroid() && Android.checkNow){
    window.__onRefresh = onRefreshPayload;
    Android.checkNow();
  } else {
    refreshDirect(true);
  }
  setTimeout(()=>{ if(busy){ busy=false; setSpin(false); } }, 32000);
}

function onRefreshPayload(raw){
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if(parsed && typeof parsed === 'object'){
      state = mergeState(parsed);
      state.resultsAt = Date.now();
      saveState();
    }
  } catch(e){}
  busy = false; setSpin(false);
  render();
}

window.__onRefresh = onRefreshPayload;

async function refreshDirect(confer){
  try {
    const mods = ORDER.filter(m => m !== 'megadaviirada');
    const entries = await Promise.all(mods.map(async mod=>{
      try {
        const res = await fetch('https://loteriascaixa-api.herokuapp.com/api/' + mod + '/latest', {cache:'no-store'});
        if(!res.ok) return [mod, null];
        const o = await res.json();
        return [mod, normalizeJS(mod, o)];
      } catch(e){ return [mod, null]; }
    }));
    for(const [mod, r] of entries) if(r) state.results[mod] = r;
    const v = await fetchViradaJS();
    if(v) state.results.megadaviirada = v;
    state.resultsAt = Date.now();
    // Se a API já avançou além do concurso-alvo, busca o concurso exato da aposta.
    for(const j of state.jogos){
      if(j.status==='conferido' || j.modalidade==='megadaviirada') continue;
      const target=Number(j.concursoAlvo)||0, latest=state.results[j.modalidade];
      if(target>0 && latest && Number(latest.concurso)>target){
        try{
          const exact=await fetchConcursoJS(j.modalidade,target);
          if(exact && Number(exact.concurso)===target){
            const checked=conferJS(j,exact);
            if(checked){ j.resultado=checked; j.status='conferido'; }
          }
        }catch(e){}
      }
    }
    conferAllJS();
    saveState();
    render();
  } catch(e){}
  busy = false; setSpin(false);
}

async function fetchConcursoJS(mod, c){
  const res = await fetch('https://loteriascaixa-api.herokuapp.com/api/' + mod + '/' + c, {cache:'no-store'});
  if(!res.ok) return null;
  return normalizeJS(mod, await res.json());
}

async function fetchViradaJS(){
  try {
    const res = await fetch('https://loteriascaixa-api.herokuapp.com/api/megasena/latest', {cache:'no-store'});
    if(!res.ok) return null;
    const o = await res.json();
    const ms = normalizeJS('megasena', o);
    const acum = Number(o.valorAcumuladoConcursoEspecial)||0;

    if(ms.concursoEspecial && isViradaDate(ms.data)){
      return asViradaJS(ms, acum);
    }

    const cached = state.results.megadaviirada;
    if(cached && Number(cached.viradaAno||0) >= (new Date().getFullYear()-1) && cached.dezenas && cached.dezenas.length){
      const c = Object.assign({}, cached);
      c.valorAcumuladoConcursoEspecial = acum;
      return c;
    }

    const latestC = Number(ms.concurso)||0;
    if(latestC > 0){
      const now = new Date();
      let boundary = new Date(now.getFullYear(), 11, 31);
      if(now < boundary) boundary = new Date(now.getFullYear()-1, 11, 31);
      let lo = 1, hi = latestC, ans = -1;
      while(lo <= hi){
        const mid = Math.floor((lo+hi)/2);
        const cand = await fetchConcursoJS('megasena', mid);
        if(!cand){ return cached || asViradaJS(null, acum); }
        const d = parseBR(cand.data);
        if(d && d >= boundary){ ans = mid; hi = mid-1; }
        else { lo = mid+1; }
      }
      if(ans > 0){
        const cand = await fetchConcursoJS('megasena', ans);
        if(cand && cand.concursoEspecial && isViradaDate(cand.data)) return asViradaJS(cand, acum);
      }
    }
    return cached || asViradaJS(null, acum);
  } catch(e){ return null; }
}

/* ------------------------------------------------------------------ */
/*  Conferência em JS (funciona fora do app Android)                    */
/* ------------------------------------------------------------------ */

function normalizeJS(mod, o){
  const r = {
    modalidade: mod,
    concurso: Number(o.concurso)||0,
    data: o.data||'',
    local: o.local||'',
    dezenas: (o.dezenas||o.listaDezenas||[]).map(String),
    dezenas2: (o.dezenas2||o.listaDezenasSegundoSorteio||[]).map(String),
    dezenasOrdem: (o.dezenasOrdemSorteio||[]).map(String),
    trevos: (o.trevos||[]).map(String),
    timeCoracao: o.timeCoracao||'',
    mesSorte: o.mesSorte||'',
    acumulou: !!o.acumulou,
    concursoEspecial: !!o.concursoEspecial,
    valorAcumuladoConcursoEspecial: Number(o.valorAcumuladoConcursoEspecial)||0,
    proximoConcurso: Number(o.proximoConcurso)||0,
    dataProximoConcurso: o.dataProximoConcurso||'',
    valorEstimadoProximoConcurso: Number(o.valorEstimadoProximoConcurso)||0,
    premiacoes: (o.premiacoes||[]).map(p=>({descricao:p.descricao||'',faixa:p.faixa,ganhadores:p.ganhadores,valorPremio:p.valorPremio})),
    ganhadores: o.localGanhadores||[]
  };
  if(mod==='duplasena' && r.dezenas.length>=12 && !r.dezenas2.length){
    const h = Math.floor(r.dezenas.length/2);
    r.dezenas2 = r.dezenas.slice(h);
    r.dezenas = r.dezenas.slice(0,h);
  }
  return r;
}

function intSet(arr, from, to){
  const s = new Set();
  const end = Math.min(to==null?arr.length:to, arr.length);
  for(let i=from||0;i<end;i++){ const n = parseInt(arr[i],10); if(!isNaN(n)) s.add(n); }
  return s;
}
function hitsOf(jogo, draw){
  let h = 0;
  for(const d of jogo||[]){ const n = parseInt(d,10); if(!isNaN(n) && draw.has(n)) h++; }
  return h;
}
function prizeOf(r, desc, fmin, fmax){
  for(const p of r.premiacoes||[]){
    const f = Number(p.faixa);
    if(fmin!=null && (f<fmin || f>fmax)) continue;
    if(String(p.descricao).toLowerCase() === String(desc).toLowerCase()) return Number(p.valorPremio)||0;
  }
  return 0;
}
function normStr(s){
  return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
}
function trevoDesc(h,t){
  if(h===6) return t>=2?'6 acertos + 2 trevos':'6 acertos + 1 ou nenhum trevo';
  if(h===5) return t>=2?'5 acertos + 2 trevos':'5 acertos + 1 ou nenhum trevo';
  if(h===4) return t>=2?'4 acertos + 2 trevos':'4 acertos + 1 ou nenhum trevo';
  if(h===3) return t>=2?'3 acertos + 2 trevos':(t===1?'3 acertos + 1 trevo':null);
  if(h===2) return t>=2?'2 acertos + 2 trevos':(t===1?'2 acertos + 1 trevo':null);
  return null;
}

function conferJS(j, r){
  const mod = j.modalidade;
  const extras = j.extras || {};
  let acertos=0, acertos2=-1, trevos=0, time=false, mes=false, premio=0, faixa='', texto='';

  if(mod==='duplasena'){
    const hasSecond = Array.isArray(r.dezenas2) && r.dezenas2.length>0;
    const half = Math.floor(r.dezenas.length/2);
    const a = intSet(r.dezenas,0,hasSecond ? r.dezenas.length : half);
    const b = hasSecond ? intSet(r.dezenas2,0,r.dezenas2.length) : intSet(r.dezenas,half,r.dezenas.length);
    acertos = hitsOf(j.dezenas,a); acertos2 = hitsOf(j.dezenas,b);
    let p1 = acertos>=3?prizeOf(r,acertos+' acertos',1,4):0;
    if(!p1 && acertos>=3) p1=prizeOf(r,acertos+' acertos');
    const p2 = acertos2>=3?prizeOf(r,acertos2+' acertos',5,8):0;
    premio = p1+p2;
    faixa = `1º: ${acertos} acertos / 2º: ${acertos2} acertos`;
    texto = `1º: ${acertos} pontos · 2º: ${acertos2} pontos`;
  } else if(mod==='supersete'){
    const n = Math.min(r.dezenas.length, (j.dezenas||[]).length);
    for(let i=0;i<n;i++){ if(String(r.dezenas[i])===String(j.dezenas[i])) acertos++; }
    premio = acertos>=3?prizeOf(r,acertos+' acertos'):0;
    faixa = acertos+' acertos';
    texto = `${acertos} de 7 colunas`;
  } else if(mod==='maismilionaria'){
    acertos = hitsOf(j.dezenas, intSet(r.dezenas));
    trevos = hitsOf(extras.trevos||[], intSet(r.trevos||[]));
    const d = trevoDesc(acertos,trevos);
    premio = d?prizeOf(r,d):0;
    faixa = d||(acertos+' acertos');
    texto = `${acertos} nº · ${trevos} trevo(s)`;
  } else {
    acertos = hitsOf(j.dezenas, intSet(r.dezenas));
    const desc = acertos+' acertos';
    premio = prizeOf(r,desc);
    faixa = desc;
    texto = `${acertos} pontos`;
    if(mod==='timemania' && normStr(extras.timeCoracao) && normStr(extras.timeCoracao)===normStr(r.timeCoracao)){
      time = true; premio += prizeOf(r,'Time do Coração');
      faixa += ' + Time do Coração'; texto += ' · Time do Coração';
    }
    if(mod==='diadesorte' && normStr(extras.mesSorte) && normStr(extras.mesSorte)===normStr(r.mesSorte)){
      mes = true; premio += prizeOf(r,'Mês da Sorte');
      faixa += ' + Mês da Sorte'; texto += ' · Mês da Sorte';
    }
  }

  const premiado = premio > 0.001;
  texto += premiado ? ` · ${brl(premio)}` : ' · sem prêmio';

  return { concurso:r.concurso, data:r.data, acertos, acertos2, trevos, time, mes, premiado, premio, faixa, texto };
}

function conferAllJS(){
  for(const j of state.jogos){
    if(j.status==='conferido') continue;
    const r = state.results[j.modalidade];
    if(!r) continue;

    if(j.modalidade === 'megadaviirada'){
      const rAno = Number(r.viradaAno||0);
      const alvoAno = Number(j.especialAno||0);
      if(rAno<=0 || !(r.dezenas && r.dezenas.length)) continue;
      if(alvoAno>0 && rAno !== alvoAno) continue;
      const res = conferJS(j, r);
      if(res){ j.resultado = res; j.status = 'conferido'; j.concursoAlvo = r.concurso; }
      continue;
    }

    const target = Number(j.concursoAlvo)||0;
    if(target<=0){ j.concursoAlvo = (r.proximoConcurso||r.concurso+1); continue; }
    if(r.concurso < target) continue;
    if(r.concurso > target) continue; // nunca conferir uma aposta com concurso posterior ao alvo
    const res = conferJS(j, r);
    if(res){ j.resultado = res; j.status = 'conferido'; }
  }
}

/* ------------------------------------------------------------------ */
/*  Preferências / dados                                                */
/* ------------------------------------------------------------------ */

function setNotify(on){
  state.settings.notify = !!on;
  saveState();
  if(hasAndroid() && Android.setBackgroundNotifications){
    Android.setBackgroundNotifications(!!on);
    if(on && Android.requestNotificationPermission) Android.requestNotificationPermission();
  }
  render();
  toast(on ? 'Avisos ativados.' : 'Avisos desativados.');
}

function markSeen(){
  for(const k of ORDER){
    const r = state.results[k];
    if(r && r.concurso) state.settings.seen[k] = r.concurso;
  }
  saveState();
}

function showModal(html){
  const m = $('#modal');
  m.innerHTML = `<div class="backdrop" data-action="close-modal"></div><div class="sheet">${html}</div>`;
  m.classList.add('open');
}
function closeModal(){
  const m = $('#modal');
  m.classList.remove('open');
  m.innerHTML = '';
}

function acceptTerms(){
  state.settings.accepted = true;
  saveState();
  closeModal();
  doRefresh();
}

function confirmClear(){
  showModal(`<div class="grab"></div>
    <h3>Apagar todos os dados?</h3>
    <div class="mbody">Isso remove <b>todos os jogos salvos</b>, resultados em cache e preferências deste aparelho. Não dá para desfazer.</div>
    <div class="btnrow">
      <button class="btn" data-action="close-modal">Cancelar</button>
      <button class="btn danger" data-action="do-clear">Apagar tudo</button>
    </div>`);
}

function doClear(){
  state = defaultState();
  ui = {}; pending = []; jogosFilter = 'all';
  try { if(hasAndroid()) Android.saveState(JSON.stringify(state)); else localStorage.removeItem('sorte_state'); } catch(e){}
  closeModal();
  tab = 'jogar';
  render();
  toast('Dados apagados.');
}

function openCaixa(){
  const url = 'https://loterias.caixa.gov.br';
  if(hasAndroid() && Android.openUrl) Android.openUrl(url);
  else window.open(url, '_blank');
}

/* ------------------------------------------------------------------ */
/*  Navegação / eventos                                                 */
/* ------------------------------------------------------------------ */

function setTab(t){
  if(t === tab){ window.scrollTo({top:0,behavior:'smooth'}); return; }
  if(tab === 'resultados' && t !== 'resultados') markSeen();
  tab = t;
  window.scrollTo(0,0);
  render();
}

document.addEventListener('click', (e) => {
  const tabEl = e.target.closest('#tabs .tab');
  if(tabEl){ setTab(tabEl.dataset.tab); return; }

  const a = e.target.closest('[data-action]');
  if(!a) return;
  const act = a.dataset.action;
  switch(act){
    case 'refresh': doRefresh(); break;
    case 'check-now': doCheckNow(); break;
    case 'check-mod': doCheckNow(); break;
    case 'set-mod': setMod(a.dataset.mod); break;
    case 'generator-mode': generatorMode = a.dataset.mode==='stats'?'stats':'random'; render(); break;
    case 'gen-stats': genStats(); break;
    case 'num': toggleNum(a); break;
    case 'trevo': toggleTrevo(a); break;
    case 'step': step(a.dataset.key, Number(a.dataset.dir)); break;
    case 'add-current': addCurrent(); break;
    case 'gen-one': genOne(); break;
    case 'gen-random': genRandom(); break;
    case 'remove-pending': pending.splice(Number(a.dataset.i),1); render(); break;
    case 'clear-pending': pending = []; render(); break;
    case 'save-pending': savePending(); break;
    case 'del-jogo': delJogo(a.dataset.id); break;
    case 'share-jogo': shareJogo(a.dataset.id); break;
    case 'set-filter': jogosFilter = a.dataset.filter; render(); break;
    case 'go-jogar': setTab('jogar'); break;
    case 'clear-data': confirmClear(); break;
    case 'do-clear': doClear(); break;
    case 'open-caixa': openCaixa(); break;
    case 'close-modal': closeModal(); break;
    case 'accept': acceptTerms(); break;
  }
});

document.addEventListener('change', (e) => {
  if(e.target.id === 'swNotify' || e.target.id === 'swNotify2'){
    setNotify(e.target.checked);
  } else if(e.target.id === 'selMes'){
    uiFor(currentMod).mes = e.target.value;
  } else if(e.target.id === 'selTime'){
    uiFor(currentMod).time = e.target.value;
  }
});

window.onAndroidBack = function(){
  if($('#modal').classList.contains('open')){ closeModal(); return 'handled'; }
  if(tab !== 'jogar'){ setTab('jogar'); return 'handled'; }
  return 'exit';
};

/* ------------------------------------------------------------------ */
/*  Inicialização                                                       */
/* ------------------------------------------------------------------ */

function init(){
  loadState();
  render();

  if(!state.settings.accepted){
    showModal(`<div class="grab"></div>
      <h3>Bem-vindo ao Sorte na Mão</h3>
      <div class="mbody">
        <p>Gere palpites para as Loterias Caixa, salvando seus jogos e conferindo automaticamente quando o resultado sai.</p>
        <p style="margin-top:12px"><b>+18.</b> Jogos de azar podem causar dependência. Jogue com responsabilidade.</p>
        <p style="margin-top:12px">Este app é independente e <b>não tem vínculo com a Caixa</b>. Resultados vêm de fontes públicas e podem atrasar.</p>
      </div>
      <button class="btn primary block" data-action="accept">Tenho 18+ e entendi</button>`);
  }

  if(hasAndroid() && Android.setBackgroundNotifications && state.settings.notify){
    try { Android.setBackgroundNotifications(true); } catch(e){}
  }

  doRefresh();
}

init();
