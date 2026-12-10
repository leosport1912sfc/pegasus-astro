window.PrevisoesAvancadasUI = (() => {
  const local = {
    cacheKey: null,
    data: null,
    subTab: "distribuicoes", // distribuicoes | zr | decenios | sr_lotes | prof_multi | pd_exp | amor
    zrLot: "espirito",
    chaveArco: "ptolemy",
    mapaId: null,
    dataRef: null,
    hostEl: null,
    bound: false
  };

  async function loadAndDraw() {
    if (!local.hostEl || !local.mapaId) return;
    const key = `${local.mapaId}_${local.dataRef}_${local.chaveArco}`;
    if (local.cacheKey !== key) {
      local.hostEl.innerHTML = `<section class="card col-12"><p class="muted">Calculando Distribuições, Liberação Zodiacal, Decênios, Lotes Anuais e Direções Expandidas...</p></section>`;
      try {
        const q = new URLSearchParams({ data: local.dataRef || "", chave: local.chaveArco });
        const res = await fetch(`/api/mapas/${local.mapaId}/previsoes-avancadas?${q.toString()}`);
        if (!res.ok) throw new Error("Erro HTTP");
        local.data = await res.json();
        local.cacheKey = key;
      } catch (_) {
        local.hostEl.innerHTML = `<section class="card col-12"><p class="muted">Não foi possível carregar as técnicas avançadas. Reinicie o servidor Node.</p></section>`;
        return;
      }
    }
    draw();
  }

  function draw() {
    const d = local.data;
    if (!local.hostEl || !d) return;

    const nav = `
      <section class="card col-12" style="padding:16px 20px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <span class="kicker">MÓDULO TRADICIONAL EXPANDIDO · SENHORES DO TEMPO &amp; LOTES</span>
            <h2 class="serif-title">Técnicas Preditivas Clássicas (Helenística, Persa, Árabe &amp; Medieval)</h2>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="muted" style="font-size:0.76rem;">Chave de Arco:</span>
            <select id="pa-chave-arco" style="background:var(--bg-elevated); color:var(--text-primary); border:1px solid var(--border); border-radius:8px; padding:4px 8px; font-size:0.8rem;">
              <option value="ptolemy" ${local.chaveArco === "ptolemy" ? "selected" : ""}>Ptolomeu (1°/ano)</option>
              <option value="naibod" ${local.chaveArco === "naibod" ? "selected" : ""}>Naibod (0°59'08"/ano)</option>
            </select>
          </div>
        </div>
        <div class="subtabs" style="margin-top:10px;">
          <button type="button" class="btn btn-sm ${local.subTab === "distribuicoes" ? "btn-primary" : "btn-ghost"}" data-pa-tab="distribuicoes">Termos &amp; Triplicidades</button>
          <button type="button" class="btn btn-sm ${local.subTab === "zr" ? "btn-primary" : "btn-ghost"}" data-pa-tab="zr">Liberação Zodiacal</button>
          <button type="button" class="btn btn-sm ${local.subTab === "decenios" ? "btn-primary" : "btn-ghost"}" data-pa-tab="decenios">Decênios (129m)</button>
          <button type="button" class="btn btn-sm ${local.subTab === "sr_lotes" ? "btn-primary" : "btn-ghost"}" data-pa-tab="sr_lotes">Rev. Solar &amp; Lotes Anuais</button>
          <button type="button" class="btn btn-sm ${local.subTab === "prof_multi" ? "btn-primary" : "btn-ghost"}" data-pa-tab="prof_multi">Profecções Multi-Ponto</button>
          <button type="button" class="btn btn-sm ${local.subTab === "pd_exp" ? "btn-primary" : "btn-ghost"}" data-pa-tab="pd_exp">Dir. Primárias (Dir/Conv)</button>
          <button type="button" class="btn btn-sm ${local.subTab === "amor" ? "btn-primary" : "btn-ghost"}" data-pa-tab="amor">Funil Amor &amp; Lotes</button>
        </div>
      </section>`;

    let body = "";

    if (local.subTab === "distribuicoes") {
      const dist = d.distribuicoes;
      body = `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">DOROTEU DE SIDON · MĀSHĀʾALLĀH · AL-BĪRŪNĪ</span><h2 class="serif-title">Senhores de Triplicidade da Vida (${dist.triplicidadesVida.luminarSeita} em ${dist.triplicidadesVida.elemento})</h2></div></div>
          <div class="qe-grid-3">
            ${dist.triplicidadesVida.periodos.map((p) => `
              <div class="qe-card"><h4>${p.fase}</h4><p><strong>${p.regente}</strong> · ${p.pos} (Casa ${p.casa}ª)</p></div>
            `).join("")}
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header"><div><span class="kicker">CIRCUNAMBULATIO · ASCENDENTE</span><h2 class="serif-title">Distribuição por Termos (ASC)</h2></div>${dist.ascendente.atual ? `<span class="pill pill-ok">Divisor: ${dist.ascendente.atual.divisor}</span>` : ""}</div>
          <div class="table-wrap card-scroll" style="max-height:300px;">
            <table class="data-table">
              <thead><tr><th>Divisor (Termo)</th><th>Signo</th><th>Idades</th><th>Período</th></tr></thead>
              <tbody>
                ${dist.ascendente.timeline.map((t) => `<tr style="${t.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${t.divisor}</td><td>${t.signo} (${t.faixaGraus})</td><td>${t.idadeInicio}–${t.idadeFim}a</td><td>${t.inicio} – ${t.fim}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header"><div><span class="kicker">CIRCUNAMBULATIO · LOTE DA FORTUNA</span><h2 class="serif-title">Distribuição por Termos (Fortuna)</h2></div>${dist.fortuna.atual ? `<span class="pill pill-ok">Divisor: ${dist.fortuna.atual.divisor}</span>` : ""}</div>
          <div class="table-wrap card-scroll" style="max-height:300px;">
            <table class="data-table">
              <thead><tr><th>Divisor (Termo)</th><th>Signo</th><th>Idades</th><th>Período</th></tr></thead>
              <tbody>
                ${dist.fortuna.timeline.map((t) => `<tr style="${t.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${t.divisor}</td><td>${t.signo} (${t.faixaGraus})</td><td>${t.idadeInicio}–${t.idadeFim}a</td><td>${t.inicio} – ${t.fim}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "zr") {
      const zr = d.liberacaoZodiacal[local.zrLot];
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div><span class="kicker">APHESIS · VETTIUS VALENS (ANTHOLOGIA IV)</span><h2 class="serif-title">Liberação Zodiacal — ${local.zrLot === "espirito" ? "Parte do Espírito (Carreira)" : local.zrLot === "eros" ? "Parte de Eros (Amor)" : "Parte da Fortuna (Corpo &amp; Bens)"}</h2></div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-sm ${local.zrLot === "espirito" ? "btn-primary" : "btn-ghost"}" data-pa-zr="espirito">Espírito</button>
              <button type="button" class="btn btn-sm ${local.zrLot === "fortuna" ? "btn-primary" : "btn-ghost"}" data-pa-zr="fortuna">Fortuna</button>
              <button type="button" class="btn btn-sm ${local.zrLot === "eros" ? "btn-primary" : "btn-ghost"}" data-pa-zr="eros">Eros</button>
            </div>
          </div>
          <p class="muted" style="margin-bottom:10px;">Lote natal em <strong>${zr.lotePos}</strong> · Ativo agora: <strong>L1 ${zr.ativoL1?.signo || "—"}</strong> / <strong>L2 ${zr.ativoL2?.signo || "—"}</strong>${zr.ativoL2?.pico ? ` <span class="pill pill-ok">★ Período de Pico</span>` : ""}${zr.ativoL2?.afrouxamento ? ` <span class="pill pill-warn">Afrouxamento do Vínculo</span>` : ""}</p>
          <div class="qe-grid-2">
            <div>
              <h3 class="qe-heading">Nível 1 (Capítulos Maiores)</h3>
              <div class="table-wrap card-scroll" style="max-height:290px;">
                <table class="data-table"><thead><tr><th>Signo (Reg.)</th><th>Casa</th><th>Anos</th><th>Período</th></tr></thead>
                <tbody>${zr.nivel1.map((x) => `<tr style="${x.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${x.signo} (${x.regente})${x.pico ? " ★" : ""}</td><td>C.${x.casaNatal}ª</td><td>${x.anos}a</td><td>${x.inicio} – ${x.fim}</td></tr>`).join("")}</tbody></table>
              </div>
            </div>
            <div>
              <h3 class="qe-heading">Nível 2 (Subperíodos do L1 Ativo)</h3>
              <div class="table-wrap card-scroll" style="max-height:290px;">
                <table class="data-table"><thead><tr><th>Signo (Reg.)</th><th>Casa</th><th>Período</th><th>Marcador</th></tr></thead>
                <tbody>${zr.nivel2.map((x) => `<tr style="${x.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${x.signo} (${x.regente})</td><td>C.${x.casaNatal}ª</td><td>${x.inicio} – ${x.fim}</td><td>${x.pico ? `<span class="pill pill-ok">Pico</span>` : ""}${x.afrouxamento ? `<span class="pill pill-warn">LB</span>` : ""}</td></tr>`).join("")}</tbody></table>
              </div>
            </div>
          </div>
        </section>`;
    } else if (local.subTab === "decenios") {
      const dec = d.decenios;
      body = `
        <section class="card col-12">
          <div class="card-header">
            <div><span class="kicker">VETTIUS VALENS &amp; FIRMICUS MATERNUS · 10 ANOS E 9 MESES (129 MESES)</span><h2 class="serif-title">Decênios Planetários</h2></div>
            <span class="pill pill-ok">${dec.ativo?.planeta} / ${dec.subAtivo?.sub}</span>
          </div>
          <p class="muted" style="margin-bottom:10px;">Ordem zodiacal na natividade: <strong>${dec.ordemZodiacal.join(" → ")}</strong></p>
          <div class="interp-list">
            ${dec.periodos.map((p) => `
              <details class="interp-item" ${p.ativo ? "open" : ""}>
                <summary style="cursor:pointer; display:flex; justify-content:space-between; list-style:none;">
                  <strong>Decênio de ${p.planeta} (${p.inicio} – ${p.fim})</strong>
                  <span class="pill ${p.ativo ? "pill-ok" : ""}">${p.ativo ? "ATIVO ▾" : "Ver subperíodos ▾"}</span>
                </summary>
                <div class="table-wrap" style="margin-top:8px;">
                  <table class="data-table"><thead><tr><th>Subperíodo</th><th>Duração</th><th>Início</th><th>Término</th></tr></thead>
                  <tbody>${p.subperiodos.map((s) => `<tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${s.major} / <strong>${s.sub}</strong></td><td>${s.meses} meses</td><td>${s.inicio}</td><td>${s.fim}</td></tr>`).join("")}</tbody></table>
                </div>
              </details>`).join("")}
          </div>
        </section>`;
    } else if (local.subTab === "sr_lotes") {
      const sr = d.revolucaoSolarDistribuicao;
      body = `
        <section class="card col-6">
          <div class="card-header"><div><span class="kicker">ABŪ MAʿSHAR · DE REVOLUTIONIBUS NATIVITATUM</span><h2 class="serif-title">Lotes Anuais na Rev. Solar (${sr.ano})</h2></div><span class="pill">ASC RS: ${sr.ascSR} (C.${sr.casaNatalNoAscSR}ª natal)</span></div>
          <div class="table-wrap">
            <table class="data-table"><thead><tr><th>Lote Anual</th><th>Posição RS</th><th>Casa RS / Nat</th><th>Destaque</th></tr></thead>
            <tbody>${sr.lotesAnuais.map((l) => `<tr><td><strong>${l.nome}</strong></td><td>${l.posSR}</td><td>C.${l.casaSR}ª / C.${l.casaNatal}ª</td><td>${l.angularSR ? `<span class="pill pill-ok">Angular RS</span> ` : ""}${l.retornoExato ? `<span class="pill pill-ok">Sobre Natal (${l.orbNatal}°)</span>` : `Orbe ${l.orbNatal}°`}</td></tr>`).join("")}</tbody></table>
          </div>
        </section>
        <section class="card col-6">
          <div class="card-header"><div><span class="kicker">SOLAR RETURN DISTRIBUTION</span><h2 class="serif-title">Distribuição Mensal &amp; Termos (${sr.ano})</h2></div></div>
          <div class="table-wrap card-scroll" style="max-height:310px;">
            <table class="data-table"><thead><tr><th>Mês</th><th>Período</th><th>Signo (Reg.)</th><th>Divisor (Termo)</th><th>Casa Nat.</th></tr></thead>
            <tbody>${sr.distribuicaoMensal.map((m) => `<tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td>${m.mes}º</td><td>${m.inicio}–${m.fim}</td><td>${m.signoMes} (${m.regenteMes})</td><td><strong>${m.divisorTermo}</strong></td><td>C.${m.casaNatal}ª</td></tr>`).join("")}</tbody></table>
          </div>
        </section>`;
    } else if (local.subTab === "prof_multi") {
      const pm = d.profeccoesMultiPonto;
      body = `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">AL-INTIHĀʾ MULTI-PONTO · VALENS &amp; ABŪ MAʿSHAR</span><h2 class="serif-title">Profecção Simultânea de Ângulos, Planetas &amp; Lotes (${pm.idade} anos · ${pm.mesDoAnoSolar}º mês)</h2></div></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Ponto Profectado</th><th>Natal</th><th>Signo Anual (Senhor)</th><th>Casa Anual</th><th>Mensal</th><th>Gatilhos Ativados</th></tr></thead>
              <tbody>${pm.pontos.map((p) => `<tr><td><strong>${p.ponto}</strong><div class="muted" style="font-size:0.73rem;">${p.papel}</div></td><td>${p.posNatal}</td><td>${p.signoAnual} (${p.senhorAnual})</td><td>Casa ${p.casaAnual}ª</td><td>${p.signoMensal} (C.${p.casaMensal}ª)</td><td>${p.contatos.length ? p.contatos.map((c) => `<span class="pill pill-ok">${c}</span>`).join(" ") : "—"}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "pd_exp") {
      const pd = d.direcoesPrimariasExpandidas;
      body = `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">TASYĪR EXPANDIDO · ZODIACAL SEM LATITUDE</span><h2 class="serif-title">Direções Primárias Diretas &amp; Conversas (${pd.chave})</h2></div><span class="pill">Janela: −3 a +5 anos (${pd.idadeReferencia}a)</span></div>
          <div class="table-wrap card-scroll" style="max-height:360px;">
            <table class="data-table">
              <thead><tr><th>Mov.</th><th>Significador</th><th>Aspecto</th><th>Promissor</th><th>Idade</th><th>Data Aprox.</th></tr></thead>
              <tbody>${pd.contatos.map((c) => `<tr style="${c.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}"><td><span class="pill">${c.movimento}</span></td><td><strong>${c.significador}</strong></td><td>${c.aspecto}</td><td><strong>${c.promissor}</strong></td><td>${c.idade}a</td><td>${c.dataAprox}</td></tr>`).join("") || `<tr><td colspan="6" class="muted">Nenhum contato exato nesta janela.</td></tr>`}</tbody>
            </table>
          </div>
        </section>`;
    } else if (local.subTab === "amor") {
      const fa = d.funilRelacionamentos;
      const sn = fa.significadoresNatais;
      body = `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">TRIÂNGULO DE CONFIRMAÇÃO · DOROTEU, VALENS, ABŪ MAʿSHAR &amp; IBN EZRA</span><h2 class="serif-title">Funil Preditivo de Relacionamentos, Casamento &amp; Lotes Árabes</h2></div></div>
          <div class="angles-grid" style="margin-bottom:12px;">
            <div class="angle-box"><span class="kicker">Regente da Casa 7</span><strong>${sn.regente7}</strong></div>
            <div class="angle-box"><span class="kicker">Vênus Natal</span><strong>${sn.venus}</strong></div>
            <div class="angle-box"><span class="kicker">Significador Gênero/Seita</span><strong>${sn.porGeneroSeita}</strong></div>
            <div class="angle-box"><span class="kicker">Lote do Casamento (Hermes)</span><strong>${sn.loteCasamentoHermes}</strong><div class="muted" style="font-size:0.72rem;">Geral: ${sn.loteCasamentoGeral}</div></div>
            <div class="angle-box"><span class="kicker">Lote de Eros (Valens)</span><strong>${sn.loteEros}</strong></div>
          </div>
          <div class="interp-list">
            <div class="interp-item">
              <strong>Confirmações Preditivas Ativas na Data (${d.dataReferencia})</strong>
              ${fa.confirmacoes.length ? fa.confirmacoes.map((c) => `<p style="margin-top:4px;">★ ${c}</p>`).join("") : `<p class="muted" style="margin-top:4px;">Nenhuma convergência maior de relacionamento ativa exatamente nesta data — navegue pelos anos no topo para explorar janelas.</p>`}
            </div>
            <div class="interp-item">
              <strong>Trânsitos &amp; Luações sobre os Lotes (Ponteiro dos Segundos)</strong>
              ${fa.ativacoesLotes.length || fa.luacoesNosLotes.length
                ? [...fa.ativacoesLotes, ...fa.luacoesNosLotes].map((a) => `<p style="margin-top:4px;">• ${a}</p>`).join("")
                : `<p class="muted" style="margin-top:4px;">Sem conjunções exatas (≤ 2.5°) ou Lua Nova/Cheia no signo dos Lotes nesta semana.</p>`}
            </div>
          </div>
        </section>`;
    }

    local.hostEl.innerHTML = `<div id="pa-root" style="display:contents;">${nav}${body}</div>`;
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#pa-root")) return;
      const tab = e.target.closest("[data-pa-tab]");
      if (tab) {
        local.subTab = tab.dataset.paTab;
        draw();
        return;
      }
      const zr = e.target.closest("[data-pa-zr]");
      if (zr) {
        local.zrLot = zr.dataset.paZr;
        draw();
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "pa-chave-arco") {
        local.chaveArco = e.target.value;
        loadAndDraw();
      }
    });
  }

  function mount(hostEl, mapaId, dataRef) {
    bindOnce();
    local.hostEl = hostEl;
    local.mapaId = mapaId;
    local.dataRef = dataRef;
    loadAndDraw();
  }

  return { mount };
})();