'use strict';

/* ==========================================================
   Secar 90 — lógica do app (sem dependências)
   Dados salvos só no aparelho (localStorage).
   ========================================================== */

const STORE_KEY = 'secar90_v1';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- estado ---------- */
function estadoPadrao() {
  return { config: null, dias: {}, pesos: {}, cintura: {}, cargas: {}, trocas: { fixas: {}, dia: {} }, compras: {} };
}
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    const base = estadoPadrao();
    if (!s) return base;
    return { ...base, ...s, trocas: { ...base.trocas, ...(s.trocas || {}) } };
  } catch (e) { return estadoPadrao(); }
}
let S = carregar();
function salvar() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast('Não foi possível salvar os dados neste aparelho.'); }
}

/* ---------- datas ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDias = (a, b) => Math.round((parse(iso(b)) - parse(iso(a))) / 86400000);
const hojeISO = () => iso(new Date());
const fmtData = s => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
const fmtDataLonga = s => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const fmtDataCurta = s => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)}`; };
const DIAS_NOME = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/* ---------- números ---------- */
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const fmt1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
const fmtKg = n => `${fmt1(n)} kg`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtSeg = s => s >= 60 ? `${Math.floor(s / 60)}:${pad(s % 60)}` : `${s}s`;

/* ---------- ícones ---------- */
const ICONES_CARDIO = {
  bike: `<svg viewBox="0 0 64 64" fill="none" stroke="#4da3ff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 56h44"/><path d="M18 56l8-18h14l6 18"/><circle cx="40" cy="40" r="8"/><path d="M26 38 22 22"/><path d="M15 21h12"/><path d="M42 32l6-15"/><path d="M44 16h10"/></svg>`,
  esteira: `<svg viewBox="0 0 64 64" fill="none" stroke="#ff8a3d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 50h42l8-4"/><path d="M10 50l-3 7M44 50l3 7"/><path d="M52 46l2-30"/><path d="M47 15h12"/><circle cx="34" cy="10" r="4"/><path d="M32 16l-4 14"/><path d="M30 20l-7 5M30 20l7 5"/><path d="M28 30l-6 9-6-2M28 30l6 8-2 8"/></svg>`,
  inclinada: `<svg viewBox="0 0 64 64" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 56l44-14"/><path d="M10 55l-2 5M46 43l2 5"/><path d="M50 42l3-28"/><path d="M47 13h11"/><circle cx="30" cy="14" r="4"/><path d="M29 20l-1 14"/><path d="M28 24l-6 6M28 24l7 4"/><path d="M28 34l-6 12M28 34l6 10"/><path d="M10 40a14 14 0 0 1 6-8" stroke-dasharray="2 4"/></svg>`,
  corrida: `<svg viewBox="0 0 64 64" fill="none" stroke="#ff5c8a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="38" cy="10" r="5"/><path d="M36 17l-6 16"/><path d="M34 21l-10 4M34 21l9 6"/><path d="M30 33l-9 10-8-2M30 33l8 9-3 10"/><path d="M6 58h52" stroke-dasharray="6 5"/></svg>`,
  caminhada: `<svg viewBox="0 0 64 64" fill="none" stroke="#3ddc84" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="10" r="5"/><path d="M30 17v17"/><path d="M30 21l-7 9M30 21l7 9"/><path d="M30 34l-6 18M30 34l6 18"/><path d="M6 56h52"/><path d="M50 56V40"/><path d="M44 44l6-10 6 10z"/></svg>`
};
const ICONE_HALTER = `<svg viewBox="0 0 64 64" fill="#8d9bb0"><rect x="6" y="24" width="8" height="16" rx="2"/><rect x="14" y="18" width="8" height="28" rx="2"/><rect x="22" y="29" width="20" height="6" rx="2"/><rect x="42" y="18" width="8" height="28" rx="2"/><rect x="50" y="24" width="8" height="16" rx="2"/></svg>`;

/* imagem do exercício com fallback para ícone */
window.imgFalhou = function (el) {
  const div = document.createElement('div');
  div.className = el.dataset.fallbackClass || '';
  div.innerHTML = ICONE_HALTER;
  el.replaceWith(div);
};
function thumbExercicio(ex) {
  if (!ex.img) return ICONE_HALTER;
  return `<img loading="lazy" alt="" src="${IMG_BASE}${ex.img}/0.jpg" onerror="imgFalhou(this)">`;
}
function linkVideo(ex) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`como fazer ${ex.nome} técnica correta`);
}

/* ---------- cálculos do plano ---------- */
function infoPlano() {
  const c = S.config;
  const ini = parse(c.inicio), fim = parse(c.fim);
  const total = diffDias(ini, fim) + 1;
  const diaReal = diffDias(ini, new Date()) + 1;
  const status = diaReal < 1 ? 'antes' : diaReal > total ? 'depois' : 'durante';
  const dia = Math.min(Math.max(diaReal, 1), total);
  const semana = Math.floor((dia - 1) / 7) + 1;
  const fase = FASES.find(f => dia >= f.de && dia <= f.ate) || FASES[FASES.length - 1];
  const deload = status === 'durante' && SEMANAS_DELOAD.includes(semana);
  return { ini, fim, total, diaReal, dia, status, semana, fase, deload, restantes: Math.max(total - Math.max(diaReal, 0), 0) };
}

function pesosOrdenados() {
  return Object.entries(S.pesos).map(([d, kg]) => ({ d, kg })).sort((a, b) => a.d.localeCompare(b.d));
}
function pesoAtual() {
  const p = pesosOrdenados().filter(x => x.d <= hojeISO());
  return p.length ? p[p.length - 1] : null;
}

function infoPeso() {
  const c = S.config;
  const ip = infoPlano();
  const atualObj = pesoAtual();
  const atual = atualObj ? atualObj.kg : c.pesoInicial;
  const totalPerder = c.pesoInicial - c.pesoMeta;
  const perdido = c.pesoInicial - atual;
  const falta = atual - c.pesoMeta;
  const pct = totalPerder > 0 ? Math.min(Math.max(perdido / totalPerder, 0), 1) : 0;
  // linha ideal: reta do peso inicial até a meta ao longo do período
  const fracTempo = Math.min(Math.max((ip.diaReal - 1) / Math.max(ip.total - 1, 1), 0), 1);
  const ideal = c.pesoInicial - totalPerder * fracTempo;
  const semanasRest = Math.max(ip.restantes / 7, 0.01);
  const porSemanaNecessario = falta > 0 ? falta / semanasRest : 0;
  // projeção: regressão linear dos últimos 21 dias
  let projecao = null, ritmoSemana = null;
  const limite = iso(addDias(new Date(), -21));
  const recentes = pesosOrdenados().filter(x => x.d >= limite && x.d <= hojeISO());
  if (recentes.length >= 4 && diffDias(parse(recentes[0].d), parse(recentes[recentes.length - 1].d)) >= 6) {
    const xs = recentes.map(r => diffDias(ip.ini, parse(r.d)));
    const ys = recentes.map(r => r.kg);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let nume = 0, den = 0;
    xs.forEach((x, i) => { nume += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    const incl = den ? nume / den : 0; // kg por dia
    ritmoSemana = -incl * 7;
    if (incl < 0 && falta > 0) {
      const b = my - incl * mx;
      const diaMeta = (c.pesoMeta - b) / incl;
      projecao = iso(addDias(ip.ini, Math.ceil(diaMeta)));
    }
  }
  return { atual, atualObj, perdido, falta, pct, ideal, porSemanaNecessario, projecao, ritmoSemana, totalPerder };
}

function mediasSemanais() {
  const ip = infoPlano();
  const sem = [];
  const nSem = Math.ceil(ip.total / 7);
  for (let k = 0; k < nSem; k++) {
    const de = addDias(ip.ini, k * 7), ate = addDias(ip.ini, k * 7 + 6);
    const deS = iso(de), ateS = iso(ate);
    const vals = pesosOrdenados().filter(x => x.d >= deS && x.d <= ateS).map(x => x.kg);
    if (!vals.length) continue;
    sem.push({ k: k + 1, deS, ateS, media: vals.reduce((a, b) => a + b) / vals.length, n: vals.length, completa: ateS < hojeISO() });
  }
  return sem;
}

function mensagemAjuste() {
  const ip = infoPlano();
  const sem = mediasSemanais().filter(s => s.completa);
  const msgs = [];
  if (ip.semana <= 2 && ip.status === 'durante') {
    msgs.push({ cor: 'blue', txt: 'Semanas 1–2: a creatina e a troca de alimentação mexem com a água do corpo. O peso pode oscilar 1–2 kg. Olhe a média da semana, não o número do dia.' });
  }
  if (sem.length < 2) {
    msgs.push({ cor: 'blue', txt: 'Pese-se todo dia em jejum. Com 2 semanas completas de registros, o app passa a sugerir ajustes.' });
    return msgs;
  }
  const consecutivas = (a, b) => b.k === a.k + 1;
  const n = sem.length;
  const ult = sem[n - 1], pen = sem[n - 2];
  const perdaUlt = consecutivas(pen, ult) ? pen.media - ult.media : null;
  let perdaPen = null;
  if (n >= 3 && consecutivas(sem[n - 3], pen)) perdaPen = sem[n - 3].media - pen.media;

  if (perdaUlt === null) {
    msgs.push({ cor: 'blue', txt: 'Faltam registros em alguma semana. Registre o peso com frequência para comparar semanas seguidas.' });
    return msgs;
  }
  const txtPerda = `Última semana: ${perdaUlt >= 0 ? '−' : '+'}${fmt1(Math.abs(perdaUlt))} kg na média.`;
  if (perdaPen !== null && perdaUlt < 0.4 && perdaPen < 0.4) {
    msgs.push({ cor: 'orange', txt: `${txtPerda} Ritmo abaixo de 0,4 kg/semana por 2 semanas. Primeiro confira se seguiu a dieta. Se seguiu: corte ~150 kcal (tire ~40 g de carboidrato, por exemplo 2 col. de arroz e meia banana do lanche/ceia) OU some 10 min de cardio por dia. Nunca os dois juntos.` });
  } else if (perdaPen !== null && perdaUlt > 1.1 && perdaPen > 1.1) {
    msgs.push({ cor: 'pink', txt: `${txtPerda} Perda acima de 1,1 kg/semana por 2 semanas: está rápido demais. Some ~150–200 kcal em carboidrato (ex.: +2 col. de arroz e +1 fruta).` });
  } else if (perdaUlt >= 0.5 && perdaUlt <= 0.9) {
    msgs.push({ cor: 'green', txt: `${txtPerda} Perfeito, dentro do alvo de 0,5–0,9 kg/semana. Mantenha tudo como está.` });
  } else if (perdaUlt < 0.4) {
    msgs.push({ cor: 'orange', txt: `${txtPerda} Abaixo do alvo. Se a próxima semana também ficar abaixo de 0,4 kg, o app vai sugerir um ajuste. Não mude nada ainda.` });
  } else if (perdaUlt > 1.1) {
    msgs.push({ cor: 'orange', txt: `${txtPerda} Acima do alvo. Se repetir na próxima semana, aumente um pouco as calorias.` });
  } else {
    msgs.push({ cor: 'green', txt: `${txtPerda} Ritmo bom. Siga o plano.` });
  }
  return msgs;
}

/* ---------- exercício efetivo (com trocas) ---------- */
function exDoSlot(slot, original) {
  const d = S.trocas.dia[hojeISO()] || {};
  return d[slot] || S.trocas.fixas[slot] || original;
}
function topoReps(reps) {
  if (/s\b/.test(reps)) return null;
  const nums = (reps.match(/\d+/g) || []).map(Number);
  return nums.length ? nums[nums.length - 1] : null;
}
function ultimaSessao(exKey) {
  const datas = Object.keys(S.cargas).filter(d => d < hojeISO()).sort().reverse();
  for (const d of datas) {
    const sets = (S.cargas[d] || {})[exKey];
    if (sets && sets.some(s => s && (s.kg || s.reps))) return { d, sets };
  }
  return null;
}
function diaDados(d = hojeISO()) {
  if (!S.dias[d]) S.dias[d] = { refeicoes: {}, agua: 0, cardio: false, treino: false, creatina: false };
  return S.dias[d];
}

/* ==========================================================
   RENDERIZAÇÃO
   ========================================================== */
let abaAtual = 'hoje';
let treinoDiaSel = new Date().getDay();

function render() {
  const view = $('#view');
  const tabbar = $('.tabbar');
  if (!S.config) {
    tabbar.hidden = true;
    $('#topbarTitle').textContent = 'Bem-vindo';
    $('#topbarSub').textContent = 'Vamos configurar seu plano';
    view.innerHTML = telaBoasVindas();
    atualizarResumoConfig();
    return;
  }
  tabbar.hidden = false;
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === abaAtual));
  const ip = infoPlano();
  const hoje = new Date();
  const titulos = { hoje: 'Hoje', treino: 'Treino', dieta: 'Dieta', progresso: 'Progresso' };
  $('#topbarTitle').textContent = titulos[abaAtual];
  const diaTxt = ip.status === 'antes' ? `começa em ${1 - ip.diaReal} dia(s)` : ip.status === 'depois' ? 'plano concluído' : `Dia ${ip.dia} de ${ip.total}`;
  $('#topbarSub').textContent = `${DIAS_NOME[hoje.getDay()]}, ${fmtData(hojeISO())} · ${diaTxt}`;
  const telas = { hoje: telaHoje, treino: telaTreino, dieta: telaDieta, progresso: telaProgresso };
  view.innerHTML = telas[abaAtual]() + `<p class="footer-note">${esc(AVISO)}</p>`;
}

/* ---------- boas-vindas / configuração ---------- */
function formConfig(c) {
  const ini = c ? c.inicio : hojeISO();
  const fim = c ? c.fim : iso(addDias(parse(ini), PADRAO_CONFIG.duracaoDias - 1));
  return `
    <div class="field"><label for="cfgInicio">Data de início</label><input id="cfgInicio" type="date" value="${ini}"></div>
    <div class="field"><label for="cfgFim">Data final</label><input id="cfgFim" type="date" value="${fim}"></div>
    <div class="row" style="gap:8px;margin:-4px 0 14px;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" data-act="dur" data-n="60">60 dias</button>
      <button class="btn btn-ghost btn-sm" data-act="dur" data-n="90">90 dias</button>
      <button class="btn btn-ghost btn-sm" data-act="dur" data-n="120">120 dias</button>
    </div>
    <div class="grid2">
      <div class="field"><label for="cfgPesoIni">Peso inicial (kg)</label><input id="cfgPesoIni" type="text" inputmode="decimal" value="${c ? fmt1(c.pesoInicial) : fmt1(PADRAO_CONFIG.pesoInicial)}"></div>
      <div class="field"><label for="cfgPesoMeta">Meta de peso (kg)</label><input id="cfgPesoMeta" type="text" inputmode="decimal" value="${c ? fmt1(c.pesoMeta) : fmt1(PADRAO_CONFIG.pesoMeta)}"></div>
    </div>
    <p class="small muted" id="cfgResumo"></p>
    <button class="btn btn-primary btn-block" data-act="salvarConfig">${c ? 'Salvar alterações' : 'Começar meu plano'}</button>`;
}
function telaBoasVindas() {
  return `
    <div class="card card-hero">
      <h2>💪 Secar 90</h2>
      <p>Seu plano de treino, cardio e dieta no bolso. Defina as datas e a meta de peso para acompanhar dia a dia.</p>
    </div>
    <div class="card">${formConfig(null)}</div>
    <p class="footer-note">${esc(AVISO)}</p>`;
}
function atualizarResumoConfig() {
  const el = $('#cfgResumo'); if (!el) return;
  const i = $('#cfgInicio').value, f = $('#cfgFim').value;
  const pi = num($('#cfgPesoIni').value), pm = num($('#cfgPesoMeta').value);
  if (!i || !f) { el.textContent = ''; return; }
  const dias = diffDias(parse(i), parse(f)) + 1;
  let t = dias > 0 ? `${dias} dias (${fmt1(dias / 7)} semanas).` : 'A data final precisa ser depois do início.';
  if (dias > 0 && pi && pm && pi > pm) {
    const ps = (pi - pm) / (dias / 7);
    t += ` Perder ${fmt1(pi - pm)} kg = ${fmt1(ps)} kg/semana.`;
    if (ps > 1) t += ' ⚠️ Acima de 1 kg/semana é agressivo; considere mais dias ou meta menor.';
  }
  el.textContent = t;
}
function salvarConfig() {
  const inicio = $('#cfgInicio').value, fim = $('#cfgFim').value;
  const pesoInicial = num($('#cfgPesoIni').value), pesoMeta = num($('#cfgPesoMeta').value);
  if (!inicio || !fim) return toast('Preencha as datas.');
  if (diffDias(parse(inicio), parse(fim)) < 6) return toast('O plano precisa ter pelo menos 7 dias.');
  if (!pesoInicial || pesoInicial < 30 || pesoInicial > 300) return toast('Peso inicial inválido.');
  if (!pesoMeta || pesoMeta >= pesoInicial) return toast('A meta precisa ser menor que o peso inicial.');
  const novo = !S.config;
  S.config = { inicio, fim, pesoInicial, pesoMeta };
  if (inicio <= hojeISO() && S.pesos[inicio] === undefined) S.pesos[inicio] = pesoInicial;
  salvar();
  fecharSheet();
  toast(novo ? 'Plano criado! Bora 💪' : 'Meta atualizada.');
  render();
  window.scrollTo(0, 0);
}

/* ---------- HOJE ---------- */
function cardContador() {
  const ip = infoPlano(), pw = infoPeso(), c = S.config;
  let topo;
  if (ip.status === 'antes') {
    topo = `<div class="daycount"><span class="big">${1 - ip.diaReal}</span><span class="of">dia(s) para começar</span></div>`;
  } else if (ip.status === 'depois') {
    topo = `<div class="daycount"><span class="big">🏁</span><span class="of">Plano concluído!</span></div>`;
  } else {
    topo = `<div class="daycount"><span class="big">Dia ${ip.dia}</span><span class="of">de ${ip.total}</span></div>`;
  }
  const pctDias = ip.status === 'antes' ? 0 : ip.status === 'depois' ? 100 : Math.round(ip.dia / ip.total * 100);
  return `
  <div class="card card-hero">
    ${topo}
    <div class="bar" style="margin:12px 0 8px"><i style="width:${pctDias}%"></i></div>
    <div class="row-between small muted"><span>Início ${fmtData(c.inicio)}</span><span>${ip.status === 'durante' ? `faltam ${ip.restantes} dias` : ''}</span><span>Fim ${fmtData(c.fim)}</span></div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:10px">
      <span class="pill green">${esc(ip.fase.nome)}</span>
      <span class="pill blue">Semana ${ip.semana}</span>
      ${ip.deload ? '<span class="pill orange">Semana de deload</span>' : ''}
    </div>
    <div class="grid3" style="margin-top:12px">
      <div class="stat"><div class="v">${fmt1(pw.atual)}</div><div class="l">peso atual</div></div>
      <div class="stat"><div class="v" style="color:${pw.perdido < -0.05 ? 'var(--pink)' : 'var(--green)'}">${Math.abs(pw.perdido) < 0.05 ? '' : pw.perdido > 0 ? '−' : '+'}${fmt1(Math.abs(pw.perdido))}</div><div class="l">kg perdidos</div></div>
      <div class="stat"><div class="v">${fmt1(Math.max(pw.falta, 0))}</div><div class="l">kg p/ meta (${fmt1(c.pesoMeta)})</div></div>
    </div>
    <div class="bar" style="margin-top:12px"><i style="width:${Math.round(pw.pct * 100)}%"></i></div>
    <div class="small muted" style="margin-top:6px">${Math.round(pw.pct * 100)}% do caminho até a meta</div>
  </div>`;
}

function cardPesoRapido() {
  const hoje = S.pesos[hojeISO()];
  return `
  <div class="card">
    <h2>⚖️ Peso de hoje <span class="small muted" style="font-weight:500">(em jejum)</span></h2>
    <div class="inline-input">
      <input id="pesoHoje" type="text" inputmode="decimal" placeholder="ex.: 89,4" value="${hoje !== undefined ? fmt1(hoje) : ''}">
      <button class="btn btn-primary" data-act="salvarPesoHoje">${hoje !== undefined ? 'Atualizar' : 'Salvar'}</button>
    </div>
  </div>`;
}

function cardCardio(diaSemana, comCheck) {
  const s = SEMANA[diaSemana];
  const cd = CARDIOS[s.cardio];
  const ip = infoPlano();
  const dd = diaDados();
  return `
  <div class="card">
    <div class="row-between"><h2 style="margin:0">🏃 Cardio ${comCheck ? 'do dia' : ''}</h2>
      ${comCheck ? `<button class="check ${dd.cardio ? 'on' : ''}" data-act="toggleCardio" aria-label="Cardio feito"></button>` : ''}
    </div>
    <div class="row" style="margin-top:12px;align-items:flex-start">
      <div class="cardio-icon">${ICONES_CARDIO[cd.icone]}</div>
      <div>
        <div style="font-size:19px;font-weight:800">${esc(cd.titulo)}</div>
        <div class="row" style="gap:6px;margin:4px 0;flex-wrap:wrap"><span class="pill orange">⏱ ${esc(cd.duracao)}</span><span class="pill">manhã, antes do café</span></div>
        <div class="small muted">${esc(cd.intensidade)}</div>
      </div>
    </div>
    ${ip.deload ? '<div class="banner orange">Semana de deload: faça o cardio em ritmo leve.</div>' : ''}
    <ol class="steps">${cd.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
  </div>`;
}

function listaExercicios(treinoKey) {
  const t = TREINOS[treinoKey];
  const ip = infoPlano();
  return `<div class="list">${t.itens.map((it, i) => {
    const slot = `${treinoKey}:${i}`;
    const key = exDoSlot(slot, it.ex);
    const ex = EXERCICIOS[key];
    const series = ip.deload ? Math.ceil(it.series / 2) : it.series;
    const feitos = ((S.cargas[hojeISO()] || {})[key] || []).filter(s => s && s.ok).length;
    const trocado = key !== it.ex;
    return `<button class="item ${feitos >= series ? 'done' : ''}" data-act="abrirEx" data-slot="${slot}">
      <div class="thumb">${thumbExercicio(ex)}</div>
      <div class="meta"><div class="t">${esc(ex.nome)}</div>
      <div class="s">${series} × ${esc(it.reps)} · descanso ${fmtSeg(it.desc)}${trocado ? ' · <span style="color:var(--orange)">trocado</span>' : ''}${feitos ? ` · ${feitos}/${series} ✓` : ''}</div></div>
      <span class="chev">›</span></button>`;
  }).join('')}</div>`;
}

function cardTreino(diaSemana, comCheck) {
  const s = SEMANA[diaSemana];
  const dd = diaDados();
  if (!s.treino) {
    return `<div class="card"><h2>🧘 Descanso ativo</h2><p class="muted" style="margin:0">Hoje não tem musculação. Faça a caminhada, alongue e durma bem: é aqui que o músculo se recupera.</p></div>`;
  }
  const t = TREINOS[s.treino];
  return `
  <div class="card">
    <div class="row-between"><div><h2 style="margin:0">🏋️ ${esc(t.nome)}</h2><div class="small muted">${esc(t.foco)} · à tarde</div></div>
      ${comCheck ? `<button class="check ${dd.treino ? 'on' : ''}" data-act="toggleTreino" aria-label="Treino concluído"></button>` : ''}
    </div>
    <div class="small muted" style="margin:8px 0 10px">Aquecimento: 5–8 min de bike/esteira + 2 séries leves do 1º exercício.</div>
    ${infoPlano().deload ? '<div class="banner orange">Semana de deload: metade das séries, mesma carga.</div>' : ''}
    ${listaExercicios(s.treino)}
  </div>`;
}

function kcalRefeicao(r, diaSemana) {
  if (diaSemana === 6 && r.id === 'jantar') return { kcal: 900, p: 40 };
  return { kcal: r.kcal, p: r.p };
}

function cardRefeicoes() {
  const dd = diaDados();
  const ds = new Date().getDay();
  return `
  <div class="card">
    <h2>🍽️ Refeições de hoje</h2>
    <div class="list">${REFEICOES.map(r => {
      const on = !!dd.refeicoes[r.id];
      const livre = ds === 6 && r.id === 'jantar';
      return `<div class="item ${on ? 'done' : ''}" style="cursor:default">
        <button class="check ${on ? 'on' : ''}" data-act="toggleRef" data-id="${r.id}" aria-label="Comi ${esc(r.nome)}"></button>
        <div class="meta" data-act="irDieta" style="cursor:pointer"><div class="t">${r.hora} · ${esc(r.nome)}</div>
        <div class="s">${livre ? 'Refeição livre (~800–1.000 kcal)' : `${r.kcal} kcal · ${r.p} g proteína`}</div></div>
      </div>`;
    }).join('')}</div>
  </div>`;
}

function cardAgua() {
  const dd = diaDados();
  const pct = Math.min(dd.agua / METAS.aguaMl * 100, 100);
  return `
  <div class="card">
    <div class="row-between"><h2 style="margin:0">💧 Água</h2><b>${fmt1(dd.agua / 1000)} / ${fmt1(METAS.aguaMl / 1000)} L</b></div>
    <div class="water-glass" style="margin:12px 0"><i style="width:${pct}%"></i></div>
    <div class="grid3">
      <button class="btn btn-ghost" data-act="agua" data-ml="-250">−250</button>
      <button class="btn btn-ghost" data-act="agua" data-ml="250">+250 ml</button>
      <button class="btn btn-primary" data-act="agua" data-ml="500">+500 ml</button>
    </div>
  </div>`;
}

function cardResumo() {
  const dd = diaDados();
  const ds = new Date().getDay();
  let kcal = 0, p = 0;
  REFEICOES.forEach(r => { if (dd.refeicoes[r.id]) { const k = kcalRefeicao(r, ds); kcal += k.kcal; p += k.p; } });
  return `
  <div class="card">
    <h2>📊 Resumo do dia</h2>
    <div class="row-between small"><span>Calorias</span><b>${kcal} / ${METAS.kcal} kcal</b></div>
    <div class="bar orange" style="margin:6px 0 12px"><i style="width:${Math.min(kcal / METAS.kcal * 100, 100)}%"></i></div>
    <div class="row-between small"><span>Proteína</span><b>${p} / ${METAS.proteina} g</b></div>
    <div class="bar blue" style="margin:6px 0 12px"><i style="width:${Math.min(p / METAS.proteina * 100, 100)}%"></i></div>
    <div class="item" style="cursor:default">
      <button class="check ${dd.creatina ? 'on' : ''}" data-act="toggleCreatina" aria-label="Tomei creatina"></button>
      <div class="meta"><div class="t">Creatina 3–5 g</div><div class="s">qualquer horário</div></div>
    </div>
  </div>`;
}

function telaHoje() {
  const ds = new Date().getDay();
  return cardContador() + cardPesoRapido() + cardCardio(ds, true) + cardTreino(ds, true) + cardRefeicoes() + cardAgua() + cardResumo();
}

/* ---------- TREINO ---------- */
function telaTreino() {
  const hojeDs = new Date().getDay();
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  const chips = ordem.map(d => {
    const s = SEMANA[d];
    const sub = s.treino ? TREINOS[s.treino].nome : 'Descanso';
    return `<button class="chip ${d === treinoDiaSel ? 'active' : ''} ${d === hojeDs ? 'today' : ''}" data-act="diaTreino" data-d="${d}"><b>${s.curto}</b><span>${sub}</span></button>`;
  }).join('');
  return `<div class="chips">${chips}</div>
    ${treinoDiaSel !== hojeDs ? `<div class="banner blue">Vendo ${SEMANA[treinoDiaSel].dia}. Registros de carga ficam salvos na data de hoje.</div>` : ''}
    ${cardTreino(treinoDiaSel, treinoDiaSel === hojeDs)}
    ${cardCardio(treinoDiaSel, treinoDiaSel === hojeDs)}
    <div class="card">
      <h2>📈 Como progredir</h2>
      <ul class="steps" style="margin-top:0">
        <li>Termine cada série com 1 a 3 repetições "sobrando" (RIR).</li>
        <li>Completou o topo da faixa em todas as séries? Suba 2–5% da carga no próximo treino.</li>
        <li>Semanas ${SEMANAS_DELOAD.join(' e ')}: deload (metade das séries, mesma carga).</li>
        <li>Dor na articulação: troque o exercício por uma das alternativas.</li>
      </ul>
    </div>`;
}

/* ---------- DIETA ---------- */
function blocoColheres(it) {
  if (it.colheres) return `<div class="spoons">${it.colheres}<small>col. sopa</small></div>`;
  return `<div class="spoons plain">•</div>`;
}
function telaDieta() {
  const ds = new Date().getDay();
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  return `
  <div class="card">
    <h2>🎯 Metas diárias</h2>
    <div class="grid3">
      <div class="stat"><div class="v">${METAS.kcal}</div><div class="l">kcal</div></div>
      <div class="stat"><div class="v">${METAS.proteina} g</div><div class="l">proteína</div></div>
      <div class="stat"><div class="v">${METAS.carbo} g</div><div class="l">carboidrato</div></div>
      <div class="stat"><div class="v">${METAS.gordura} g</div><div class="l">gordura</div></div>
      <div class="stat"><div class="v">${METAS.fibras}+ g</div><div class="l">fibras</div></div>
      <div class="stat"><div class="v">${fmt1(METAS.aguaMl / 1000)} L</div><div class="l">água</div></div>
    </div>
  </div>

  <div class="card">
    <h2>🥩 Carne de hoje</h2>
    <div style="font-size:18px;font-weight:800">${esc(SEMANA[ds].carne)}</div>
    <h3>Rodízio da semana</h3>
    <table class="table">${ordem.map(d => `<tr${d === ds ? ' style="color:var(--green);font-weight:700"' : ''}><td>${SEMANA[d].curto}</td><td>${esc(SEMANA[d].carne)}</td></tr>`).join('')}</table>
  </div>

  <div class="section-title">Cardápio · toque em "Trocar" para ver equivalentes</div>
  ${REFEICOES.map(r => {
    const livre = ds === 6 && r.id === 'jantar';
    return `
    <div class="card meal">
      <div class="meal-head"><span class="time">${r.hora}</span><span class="name">${esc(r.nome)}</span>${livre ? '<span class="pill pink">LIVRE hoje</span>' : ''}</div>
      <div class="meal-macros"><span class="pill orange">${r.kcal} kcal</span><span class="pill blue">P ${r.p} g</span><span class="pill yellow">C ${r.c} g</span><span class="pill">G ${r.g} g</span></div>
      ${r.itens.map(it => `
        <div class="food">
          ${blocoColheres(it)}
          <div class="info"><div class="a">${esc(it.alimento)}</div><div class="q">${esc(it.qtd)}</div></div>
          ${it.troca ? `<button class="btn btn-ghost btn-sm" data-act="troca" data-g="${it.troca}">Trocar</button>` : ''}
        </div>`).join('')}
    </div>`;
  }).join('')}

  <div class="card">
    <h2>🍕 Refeição livre (sábado)</h2>
    <ul class="steps" style="margin-top:0">
      <li>1 refeição só, no jantar de sábado (~800–1.000 kcal).</li>
      <li>Até 2 doses de álcool, se quiser.</li>
      <li>Não pule refeições nem faça jejum para "compensar".</li>
    </ul>
  </div>

  <div class="card">
    <h2>🥄 Guia de medidas</h2>
    <table class="table">${GUIA_MEDIDAS.map(([a, b]) => `<tr><td>${esc(a)}</td><td class="r"><b>${esc(b)}</b></td></tr>`).join('')}</table>
    <p class="small muted" style="margin-bottom:0">Dica: na primeira semana, pese uma vez o arroz e a carne para calibrar sua colher.</p>
  </div>

  <div class="card">
    <div class="row-between"><h2 style="margin:0">🛒 Lista de compras (semana)</h2><button class="btn btn-ghost btn-sm" data-act="limparCompras">Limpar</button></div>
    <div class="list" style="margin-top:12px">${LISTA_COMPRAS.map((c, i) => {
      const on = !!S.compras[i];
      return `<div class="item ${on ? 'done' : ''}" style="cursor:default"><button class="check ${on ? 'on' : ''}" data-act="toggleCompra" data-i="${i}" aria-label="Comprado"></button><div class="meta"><div class="t" style="font-weight:600">${esc(c)}</div></div></div>`;
    }).join('')}</div>
    <p class="small muted" style="margin-bottom:0">Meal prep: domingo e quarta, cozinhe e porcione carne (130 g), arroz e feijão.</p>
  </div>`;
}

/* ---------- PROGRESSO ---------- */
function graficoPeso() {
  const c = S.config, ip = infoPlano();
  const pts = pesosOrdenados().filter(p => p.d >= c.inicio && p.d <= c.fim);
  const W = 340, H = 210, L = 36, R = 10, T = 12, B = 26;
  const vals = pts.map(p => p.kg).concat([c.pesoInicial, c.pesoMeta]);
  const yMin = Math.floor(Math.min(...vals) - 1), yMax = Math.ceil(Math.max(...vals) + 1);
  const xOf = dia => L + (W - L - R) * (dia / Math.max(ip.total - 1, 1));
  const yOf = kg => T + (H - T - B) * (1 - (kg - yMin) / Math.max(yMax - yMin, 1));
  let g = '';
  const passo = Math.max(1, Math.round((yMax - yMin) / 5));
  for (let y = yMin; y <= yMax; y += passo) {
    g += `<line x1="${L}" x2="${W - R}" y1="${yOf(y)}" y2="${yOf(y)}" stroke="#263243" stroke-width="1"/>`;
    g += `<text x="${L - 6}" y="${yOf(y) + 4}" fill="#8d9bb0" font-size="10" text-anchor="end">${y}</text>`;
  }
  // rótulos de data
  [[0, 'start'], [Math.floor((ip.total - 1) / 2), 'middle'], [ip.total - 1, 'end']].forEach(([d, anc]) => {
    g += `<text x="${xOf(d)}" y="${H - 8}" fill="#8d9bb0" font-size="10" text-anchor="${anc}">${fmtData(iso(addDias(ip.ini, d)))}</text>`;
  });
  // meta
  g += `<line x1="${L}" x2="${W - R}" y1="${yOf(c.pesoMeta)}" y2="${yOf(c.pesoMeta)}" stroke="#3ddc84" stroke-width="1.5" stroke-dasharray="2 4"/>`;
  // linha ideal
  g += `<line x1="${xOf(0)}" y1="${yOf(c.pesoInicial)}" x2="${xOf(ip.total - 1)}" y2="${yOf(c.pesoMeta)}" stroke="#ffd23f" stroke-width="1.5" stroke-dasharray="6 5" opacity=".8"/>`;
  // hoje
  if (ip.status === 'durante') {
    const xh = xOf(ip.dia - 1);
    g += `<line x1="${xh}" x2="${xh}" y1="${T}" y2="${H - B}" stroke="#ff8a3d" stroke-width="1" opacity=".6"/>`;
  }
  // pesos
  if (pts.length) {
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${xOf(diffDias(ip.ini, parse(p.d))).toFixed(1)},${yOf(p.kg).toFixed(1)}`).join(' ');
    g += `<path d="${path}" fill="none" stroke="#4da3ff" stroke-width="2.5" stroke-linejoin="round"/>`;
    pts.forEach(p => { g += `<circle cx="${xOf(diffDias(ip.ini, parse(p.d))).toFixed(1)}" cy="${yOf(p.kg).toFixed(1)}" r="3" fill="#4da3ff"/>`; });
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico do peso">${g}</svg>
    <div class="legend"><span><i style="background:#4da3ff"></i>seu peso</span><span><i style="background:#ffd23f"></i>ritmo ideal</span><span><i style="background:#3ddc84"></i>meta</span><span><i style="background:#ff8a3d"></i>hoje</span></div>`;
}

function telaProgresso() {
  const c = S.config, ip = infoPlano(), pw = infoPeso();
  const sem = mediasSemanais();
  const historico = pesosOrdenados().reverse().slice(0, 14);
  const cint = Object.entries(S.cintura).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 8);
  const adiantado = pw.atual <= pw.ideal;
  const msgs = mensagemAjuste();
  return `
  <div class="card card-hero">
    <div class="row-between"><h2 style="margin:0">🎯 Minha meta</h2><button class="btn btn-ghost btn-sm" data-act="editarConfig">Editar</button></div>
    <div class="grid2" style="margin-top:12px">
      <div class="stat"><div class="v">${fmtData(c.inicio)}</div><div class="l">início (${fmtDataLonga(c.inicio).slice(-4)})</div></div>
      <div class="stat"><div class="v">${fmtData(c.fim)}</div><div class="l">fim (${fmtDataLonga(c.fim).slice(-4)})</div></div>
      <div class="stat"><div class="v">${fmt1(c.pesoInicial)}</div><div class="l">peso inicial (kg)</div></div>
      <div class="stat"><div class="v" style="color:var(--green)">${fmt1(c.pesoMeta)}</div><div class="l">meta (kg)</div></div>
    </div>
    <div class="row-between" style="margin-top:14px"><b>${ip.status === 'durante' ? `Dia ${ip.dia} de ${ip.total}` : ip.status === 'antes' ? `Começa em ${1 - ip.diaReal} dia(s)` : 'Concluído'}</b><span class="muted small">${ip.status === 'durante' ? `${ip.restantes} dias restantes` : ''}</span></div>
    <div class="bar" style="margin:8px 0 14px"><i style="width:${ip.status === 'antes' ? 0 : Math.round(ip.dia / ip.total * 100)}%"></i></div>
    <div class="row-between"><b>${fmtKg(pw.atual)} agora</b><span class="muted small">${pw.falta > 0 ? `faltam ${fmtKg(pw.falta)}` : 'meta atingida! 🎉'}</span></div>
    <div class="bar" style="margin:8px 0 0"><i style="width:${Math.round(pw.pct * 100)}%"></i></div>
  </div>

  <div class="card">
    <h2>🧭 Ritmo</h2>
    <div class="grid2">
      <div class="stat"><div class="v">${fmt1(pw.ideal)}</div><div class="l">peso ideal hoje (kg)</div></div>
      <div class="stat"><div class="v">${pw.falta > 0 ? fmt1(pw.porSemanaNecessario) : '0,0'}</div><div class="l">kg/semana p/ bater a meta</div></div>
      <div class="stat"><div class="v">${pw.ritmoSemana !== null ? fmt1(pw.ritmoSemana) : '—'}</div><div class="l">seu ritmo (kg/sem, 21 dias)</div></div>
      <div class="stat"><div class="v" style="${pw.projecao && pw.projecao > c.fim ? 'color:var(--orange)' : pw.projecao ? 'color:var(--green)' : ''}">${pw.projecao ? fmtDataCurta(pw.projecao) : '—'}</div><div class="l">${pw.projecao && pw.projecao > c.fim ? 'previsão (depois do prazo)' : 'previsão p/ meta'}</div></div>
    </div>
    ${ip.status === 'durante' && pw.atualObj ? `<div class="banner ${adiantado ? 'green' : 'orange'}">${adiantado ? `Você está ${fmt1(pw.ideal - pw.atual)} kg à frente do ritmo ideal.` : `Você está ${fmt1(pw.atual - pw.ideal)} kg atrás do ritmo ideal. Siga firme e veja o ajuste semanal abaixo.`}</div>` : ''}
    ${pw.porSemanaNecessario > 1.1 ? '<div class="banner pink">Para bater a meta na data seria preciso perder mais de 1,1 kg/semana. Considere estender a data final (Editar) em vez de cortar mais comida.</div>' : ''}
  </div>

  <div class="card">
    <h2>⚖️ Registrar peso</h2>
    <div class="grid2">
      <div class="field"><label for="pesoData">Data</label><input id="pesoData" type="date" value="${hojeISO()}"></div>
      <div class="field"><label for="pesoValor">Peso (kg, em jejum)</label><input id="pesoValor" type="text" inputmode="decimal" placeholder="ex.: 89,4"></div>
    </div>
    <button class="btn btn-primary btn-block" data-act="salvarPeso">Salvar peso</button>
    <p class="small muted" style="margin-bottom:0">Creatina pode somar 1–2 kg de água nas primeiras semanas. Isso não é gordura.</p>
  </div>

  <div class="card">
    <h2>📉 Evolução</h2>
    ${graficoPeso()}
  </div>

  <div class="card">
    <h2>🛠️ Ajuste da semana</h2>
    ${msgs.map(m => `<div class="banner ${m.cor}">${esc(m.txt)}</div>`).join('')}
    <p class="small muted" style="margin-bottom:0">Força caindo mais de 10%, sono ruim ou tontura? Reduza o cardio, faça um deload e suba um pouco as calorias.</p>
  </div>

  <div class="card">
    <h2>📅 Médias semanais</h2>
    ${sem.length ? `<table class="table"><tr><th>Sem.</th><th>Período</th><th class="r">Média</th><th class="r">Variação</th></tr>
      ${sem.map((s, i) => {
        const ant = i > 0 && sem[i - 1].k === s.k - 1 ? sem[i - 1].media : null;
        const v = ant !== null ? s.media - ant : null;
        return `<tr><td>${s.k}</td><td>${fmtData(s.deS)}–${fmtData(s.ateS)}</td><td class="r"><b>${fmt1(s.media)}</b></td><td class="r" style="color:${v === null ? 'inherit' : v <= 0 ? 'var(--green)' : 'var(--pink)'}">${v === null ? '—' : `${v <= 0 ? '−' : '+'}${fmt1(Math.abs(v))}`}</td></tr>`;
      }).join('')}</table>` : '<div class="empty">Sem registros ainda.</div>'}
  </div>

  <div class="card">
    <h2>📏 Cintura (1x por semana)</h2>
    <p class="small muted" style="margin-top:0">Meça na altura do umbigo, sempre no mesmo ponto, de manhã.</p>
    <div class="inline-input">
      <input id="cinturaValor" type="text" inputmode="decimal" placeholder="cm, ex.: 98,5">
      <button class="btn btn-primary" data-act="salvarCintura">Salvar</button>
    </div>
    ${cint.length ? `<table class="table" style="margin-top:10px">${cint.map(([d, v], i) => {
      const prox = cint[i + 1];
      const dv = prox ? v - prox[1] : null;
      return `<tr><td>${fmtDataLonga(d)}</td><td class="r"><b>${fmt1(v)} cm</b></td><td class="r" style="color:${dv === null ? 'inherit' : dv <= 0 ? 'var(--green)' : 'var(--pink)'}">${dv === null ? '' : `${dv <= 0 ? '−' : '+'}${fmt1(Math.abs(dv))}`}</td><td class="r"><button class="btn btn-ghost btn-sm" data-act="delCintura" data-d="${d}" aria-label="Apagar">✕</button></td></tr>`;
    }).join('')}</table>` : ''}
  </div>

  <div class="card">
    <h2>🗒️ Histórico de peso</h2>
    ${historico.length ? `<table class="table">${historico.map(p => `<tr><td>${fmtDataLonga(p.d)}</td><td class="r"><b>${fmtKg(p.kg)}</b></td><td class="r"><button class="btn btn-ghost btn-sm" data-act="delPeso" data-d="${p.d}" aria-label="Apagar">✕</button></td></tr>`).join('')}</table>` : '<div class="empty">Nenhum peso registrado.</div>'}
  </div>

  <div class="card">
    <h2>💾 Backup</h2>
    <p class="small muted" style="margin-top:0">Seus dados ficam só neste celular. Exporte um backup de vez em quando (ou antes de trocar de aparelho).</p>
    <div class="grid2">
      <button class="btn btn-ghost" data-act="exportar">Exportar</button>
      <button class="btn btn-ghost" data-act="importar">Importar</button>
    </div>
    <input id="arquivoImport" type="file" accept="application/json,.json" hidden>
  </div>`;
}

/* ==========================================================
   PAINEL (sheet)
   ========================================================== */
let animTimer = null;
function abrirSheet(html, aoAbrir) {
  $('#sheetBody').innerHTML = html;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  if (aoAbrir) aoAbrir();
}
function fecharSheet() {
  $('#sheet').hidden = true;
  $('#sheetBody').innerHTML = '';
  document.body.style.overflow = '';
  clearInterval(animTimer);
}

let slotAberto = null;
function abrirExercicio(slot) {
  slotAberto = slot;
  const [treinoKey, idx] = slot.split(':');
  const it = TREINOS[treinoKey].itens[+idx];
  const key = exDoSlot(slot, it.ex);
  const ex = EXERCICIOS[key];
  const ip = infoPlano();
  const series = ip.deload ? Math.ceil(it.series / 2) : it.series;
  const hoje = (S.cargas[hojeISO()] || {})[key] || [];
  const ult = ultimaSessao(key);
  const topo = topoReps(it.reps);
  let subir = false;
  if (ult && topo) {
    const validos = ult.sets.filter(s => s && s.reps);
    subir = validos.length >= Math.min(series, it.series) && validos.every(s => +s.reps >= topo);
  }
  const trocado = key !== it.ex;
  const media = ex.img
    ? `<img id="exImg" alt="Demonstração: ${esc(ex.nome)}" src="${IMG_BASE}${ex.img}/0.jpg" data-base="${IMG_BASE}${ex.img}/"><span class="tag">posição inicial ⇄ final</span>`
    : `<div class="fallback">${ICONE_HALTER}</div>`;

  const linhas = Array.from({ length: series }, (_, i) => {
    const s = hoje[i] || {};
    const u = ult && ult.sets[i] ? ult.sets[i] : {};
    return `<div class="set-row">
      <span class="n">${i + 1}</span>
      <input type="text" inputmode="decimal" data-set="${i}" data-f="kg" placeholder="${u.kg ? esc(u.kg) : 'kg'}" value="${s.kg ? esc(s.kg) : ''}" aria-label="Carga série ${i + 1}">
      <input type="text" inputmode="numeric" data-set="${i}" data-f="reps" placeholder="${u.reps ? esc(u.reps) : 'reps'}" value="${s.reps ? esc(s.reps) : ''}" aria-label="Repetições série ${i + 1}">
      <button class="check ${s.ok ? 'on' : ''}" data-act="okSerie" data-set="${i}" aria-label="Série ${i + 1} feita"></button>
    </div>`;
  }).join('');

  abrirSheet(`
    <div class="ex-media">${media}</div>
    <div class="ex-title">${esc(ex.nome)}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill green">${esc(ex.musculo)}</span>${trocado ? `<span class="pill orange">trocado (original: ${esc(EXERCICIOS[it.ex].nome)})</span>` : ''}</div>
    <div class="ex-specs">
      <div class="stat"><div class="v">${series}</div><div class="l">séries</div></div>
      <div class="stat"><div class="v">${esc(it.reps)}</div><div class="l">reps</div></div>
      <div class="stat"><div class="v">${fmtSeg(it.desc)}</div><div class="l">descanso</div></div>
      <div class="stat"><div class="v">${esc(it.rir)}</div><div class="l">RIR</div></div>
    </div>
    ${ip.deload ? '<div class="banner orange">Deload: metade das séries, mesma carga.</div>' : ''}
    ${subir ? '<div class="banner green">🔥 Hora de subir a carga! Você bateu o topo das repetições na última vez. Aumente 2–5%.</div>' : ''}
    <p style="margin:6px 0 12px">${esc(ex.dica)}</p>
    <div class="grid2">
      <a class="btn btn-ghost" href="${linkVideo(ex)}" target="_blank" rel="noopener">▶ Ver vídeo</a>
      <button class="btn btn-ghost" data-act="abrirTrocaEx">⇄ Trocar exercício</button>
    </div>
    ${trocado ? '<button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px" data-act="voltarOriginal">↺ Voltar ao exercício original</button>' : ''}
    <h3 style="font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin:18px 0 6px">Registro de hoje</h3>
    ${ult ? `<div class="small muted" style="margin-bottom:8px">Última vez (${fmtData(ult.d)}): ${ult.sets.filter(s => s && (s.kg || s.reps)).map(s => `${s.kg || '–'} kg × ${s.reps || '–'}`).join(' · ')}</div>` : '<div class="small muted" style="margin-bottom:8px">Primeira vez: comece com uma carga que permita fazer as repetições com 2–3 sobrando.</div>'}
    <div class="set-head"><span>#</span><span>carga (kg)</span><span>reps</span><span>✓</span></div>
    <div class="sets">${linhas}</div>
    <p class="small muted">Marque ✓ ao terminar a série: o timer de descanso (${fmtSeg(it.desc)}) começa sozinho.</p>
  `, () => {
    const img = $('#exImg');
    if (!img) return;
    let frame = 0, tem1 = true;
    img.onerror = () => {
      if (frame === 1) { tem1 = false; frame = 0; img.src = img.dataset.base + '0.jpg'; return; }
      clearInterval(animTimer);
      img.parentElement.innerHTML = `<div class="fallback">${ICONE_HALTER}</div>`;
    };
    clearInterval(animTimer);
    animTimer = setInterval(() => {
      if (!tem1 || !document.body.contains(img)) return;
      frame = 1 - frame;
      img.src = img.dataset.base + frame + '.jpg';
    }, 1300);
  });
}

function salvarSerie(i, campo, valor) {
  const [treinoKey, idx] = slotAberto.split(':');
  const it = TREINOS[treinoKey].itens[+idx];
  const key = exDoSlot(slotAberto, it.ex);
  const d = hojeISO();
  S.cargas[d] = S.cargas[d] || {};
  S.cargas[d][key] = S.cargas[d][key] || [];
  S.cargas[d][key][i] = S.cargas[d][key][i] || {};
  S.cargas[d][key][i][campo] = valor;
  salvar();
  return { it, key };
}

let trocaEscopo = 'hoje';
function abrirTrocaEx() {
  const [treinoKey, idx] = slotAberto.split(':');
  const it = TREINOS[treinoKey].itens[+idx];
  const original = EXERCICIOS[it.ex];
  const atual = exDoSlot(slotAberto, it.ex);
  const opcoes = [it.ex, ...original.trocas];
  abrirSheet(`
    <h2 style="margin:4px 0 4px">Trocar exercício</h2>
    <p class="small muted" style="margin-top:0">Mesmo músculo, equipamento comum de academia.</p>
    <div class="grid2" style="margin-bottom:12px">
      <button class="btn ${trocaEscopo === 'hoje' ? 'btn-primary' : 'btn-ghost'}" data-act="escopo" data-v="hoje">Só hoje</button>
      <button class="btn ${trocaEscopo === 'sempre' ? 'btn-primary' : 'btn-ghost'}" data-act="escopo" data-v="sempre">Sempre</button>
    </div>
    <div class="list">${opcoes.map(k => {
      const ex = EXERCICIOS[k];
      return `<button class="item" data-act="escolherEx" data-k="${k}">
        <div class="thumb">${thumbExercicio(ex)}</div>
        <div class="meta"><div class="t">${esc(ex.nome)}${k === it.ex ? ' <span class="pill" style="font-size:11px">original</span>' : ''}</div><div class="s">${esc(ex.musculo)}</div></div>
        ${k === atual ? '<span class="pill green">atual</span>' : '<span class="chev">›</span>'}
      </button>`;
    }).join('')}</div>
  `);
}
function escolherEx(k) {
  const [treinoKey, idx] = slotAberto.split(':');
  const it = TREINOS[treinoKey].itens[+idx];
  const d = hojeISO();
  if (trocaEscopo === 'sempre') {
    if (k === it.ex) delete S.trocas.fixas[slotAberto]; else S.trocas.fixas[slotAberto] = k;
    if (S.trocas.dia[d]) delete S.trocas.dia[d][slotAberto];
  } else {
    S.trocas.dia[d] = S.trocas.dia[d] || {};
    S.trocas.dia[d][slotAberto] = k;
  }
  salvar();
  toast(trocaEscopo === 'sempre' ? 'Troca salva para sempre.' : 'Troca só para hoje.');
  render();
  abrirExercicio(slotAberto);
}

function abrirTrocaComida(g) {
  const t = TROCAS[g];
  abrirSheet(`
    <h2 style="margin:4px 0 12px">${esc(t.titulo)}</h2>
    <div class="list">${t.opcoes.map((o, i) => `<div class="item" style="cursor:default"><span class="pill ${i === 0 ? 'green' : ''}">${i === 0 ? 'padrão' : '='}</span><div class="meta"><div class="t" style="font-weight:600">${esc(o)}</div></div></div>`).join('')}</div>
    <p class="small muted">As opções têm calorias parecidas. Escolha uma por refeição.</p>`);
}

/* ==========================================================
   TIMER DE DESCANSO
   ========================================================== */
let timerFim = 0, timerInt = null;
function iniciarTimer(seg) {
  timerFim = Date.now() + seg * 1000;
  $('#timer').hidden = false;
  document.body.classList.add('timer-on');
  clearInterval(timerInt);
  tickTimer();
  timerInt = setInterval(tickTimer, 250);
}
function tickTimer() {
  const rest = Math.max(0, Math.round((timerFim - Date.now()) / 1000));
  $('#timerTime').textContent = `${Math.floor(rest / 60)}:${pad(rest % 60)}`;
  $('#timer').classList.toggle('ending', rest <= 5);
  if (rest <= 0) {
    clearInterval(timerInt);
    try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { /* sem vibração */ }
    bip();
    toast('Descanso acabou! Próxima série 💪');
    setTimeout(pararTimer, 1200);
  }
}
function pararTimer() { clearInterval(timerInt); $('#timer').hidden = true; document.body.classList.remove('timer-on'); }
function bip() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach(t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.18);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
    });
  } catch (e) { /* sem áudio */ }
}

/* ---------- toast ---------- */
let toastT = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 2400);
}

/* ==========================================================
   EVENTOS
   ========================================================== */
function irPara(aba) {
  abaAtual = aba;
  if (aba === 'treino') treinoDiaSel = new Date().getDay();
  render();
  window.scrollTo(0, 0);
}

document.addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if (tab) return irPara(tab.dataset.tab);
  if (e.target.closest('[data-close]')) return fecharSheet();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const dd = () => diaDados();
  switch (act) {
    case 'dur': {
      const i = $('#cfgInicio').value || hojeISO();
      $('#cfgFim').value = iso(addDias(parse(i), +el.dataset.n - 1));
      atualizarResumoConfig();
      break;
    }
    case 'salvarConfig': salvarConfig(); break;
    case 'editarConfig':
      abrirSheet(`<h2 style="margin:4px 0 14px">Minha meta e datas</h2>${formConfig(S.config)}`, atualizarResumoConfig);
      break;
    case 'salvarPesoHoje': {
      const v = num($('#pesoHoje').value);
      if (!v || v < 30 || v > 300) return toast('Digite um peso válido.');
      S.pesos[hojeISO()] = v; salvar(); toast('Peso salvo.'); render();
      break;
    }
    case 'salvarPeso': {
      const d = $('#pesoData').value, v = num($('#pesoValor').value);
      if (!d) return toast('Escolha a data.');
      if (!v || v < 30 || v > 300) return toast('Digite um peso válido.');
      S.pesos[d] = v; salvar(); toast('Peso salvo.'); render();
      break;
    }
    case 'delPeso':
      if (confirm(`Apagar o peso de ${fmtDataLonga(el.dataset.d)}?`)) { delete S.pesos[el.dataset.d]; salvar(); render(); }
      break;
    case 'salvarCintura': {
      const v = num($('#cinturaValor').value);
      if (!v || v < 40 || v > 250) return toast('Digite a medida em cm.');
      S.cintura[hojeISO()] = v; salvar(); toast('Cintura salva.'); render();
      break;
    }
    case 'delCintura':
      if (confirm(`Apagar a medida de ${fmtDataLonga(el.dataset.d)}?`)) { delete S.cintura[el.dataset.d]; salvar(); render(); }
      break;
    case 'toggleCardio': dd().cardio = !dd().cardio; salvar(); render(); if (dd().cardio) toast('Cardio feito ✅'); break;
    case 'toggleTreino': dd().treino = !dd().treino; salvar(); render(); if (dd().treino) toast('Treino concluído 🏆'); break;
    case 'toggleCreatina': dd().creatina = !dd().creatina; salvar(); render(); break;
    case 'toggleRef': { const r = dd().refeicoes; r[el.dataset.id] = !r[el.dataset.id]; salvar(); render(); break; }
    case 'irDieta': irPara('dieta'); break;
    case 'agua': dd().agua = Math.max(0, dd().agua + +el.dataset.ml); salvar(); render(); break;
    case 'diaTreino': treinoDiaSel = +el.dataset.d; render(); break;
    case 'abrirEx': abrirExercicio(el.dataset.slot); break;
    case 'okSerie': {
      const i = +el.dataset.set;
      const on = !el.classList.contains('on');
      // salva também os valores digitados
      $$(`.set-row input[data-set="${i}"]`).forEach(inp => salvarSerie(i, inp.dataset.f, inp.value.trim()));
      const { it } = salvarSerie(i, 'ok', on);
      el.classList.toggle('on', on);
      if (on) iniciarTimer(it.desc);
      render();
      break;
    }
    case 'abrirTrocaEx': abrirTrocaEx(); break;
    case 'escopo': trocaEscopo = el.dataset.v; abrirTrocaEx(); break;
    case 'escolherEx': escolherEx(el.dataset.k); break;
    case 'voltarOriginal': {
      const d = hojeISO();
      if (S.trocas.dia[d]) delete S.trocas.dia[d][slotAberto];
      delete S.trocas.fixas[slotAberto];
      salvar(); render(); abrirExercicio(slotAberto);
      break;
    }
    case 'troca': abrirTrocaComida(el.dataset.g); break;
    case 'toggleCompra': S.compras[el.dataset.i] = !S.compras[el.dataset.i]; salvar(); render(); break;
    case 'limparCompras': S.compras = {}; salvar(); render(); break;
    case 'exportar': exportar(); break;
    case 'importar': $('#arquivoImport').click(); break;
  }
});

document.addEventListener('input', e => {
  if (['cfgInicio', 'cfgFim', 'cfgPesoIni', 'cfgPesoMeta'].includes(e.target.id)) atualizarResumoConfig();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('.set-row input') && slotAberto) {
    salvarSerie(+t.dataset.set, t.dataset.f, t.value.trim());
  }
  if (t.id === 'arquivoImport' && t.files[0]) importar(t.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) fecharSheet();
});

$('#timerStop').addEventListener('click', pararTimer);
$('#timerPlus').addEventListener('click', () => { timerFim += 15000; tickTimer(); });
$('#timerMinus').addEventListener('click', () => { timerFim = Math.max(Date.now(), timerFim - 15000); tickTimer(); });

/* ---------- backup ---------- */
function exportar() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `secar90-backup-${hojeISO()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Backup exportado.');
}
function importar(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const dados = JSON.parse(r.result);
      if (!dados || typeof dados !== 'object' || !('pesos' in dados)) throw new Error('formato');
      if (!confirm('Importar este backup vai substituir os dados atuais deste celular. Continuar?')) return;
      const base = estadoPadrao();
      S = { ...base, ...dados, trocas: { ...base.trocas, ...(dados.trocas || {}) } };
      salvar(); toast('Backup importado.'); render();
    } catch (err) { toast('Arquivo inválido.'); }
  };
  r.readAsText(file);
}

/* ---------- virada de dia com o app aberto ---------- */
let diaRender = hojeISO();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && diaRender !== hojeISO()) { diaRender = hojeISO(); treinoDiaSel = new Date().getDay(); render(); }
});

/* ---------- iniciar ---------- */
render();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
