window.RelacionamentosUI = (() => {
  const local = {
    mapaId: null,
    mapa: null,
    mapas: [],
    otherId: null,
<<<<<<< HEAD
    subMode: "direcoes_romance", // direcoes_romance | radar | sinastria
    romanceScope: "individual", // individual | comparar
=======
    subMode: "radar", // historico | radar | sinastria
    bioFilter: "futuro15", // passado | atual | futuro15 | todos
    selectedAge: null,
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
    dataRef: new Date().toISOString().slice(0, 10),
    indDados: null,
    sinDados: null,
    selectedMonthIdx: 0,
    loading: false,
    container: null,
    bound: false,
<<<<<<< HEAD
    histTipoFiltro: "todos",
    histJanelaFiltro: "proximo"
=======
    histTipoFiltro: "todos", // todos | encontro_identico | direcao_cruzada | profeccao_coincidente
    histJanelaFiltro: "proximo", // passado | proximo | futuro | todos
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
  };

  async function carregarIndividual() {
    if (!local.mapaId) return;
    local.loading = true;
    draw();
    try {
<<<<<<< HEAD
      const res = await fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/relacionamentos?data=${encodeURIComponent(local.dataRef)}`);
      local.indDados = res.ok ? await res.json() : null;
      local.selectedMonthIdx = 0;
=======
      const res = await fetch(
        `/api/mapas/${encodeURIComponent(local.mapaId)}/relacionamentos?data=${encodeURIComponent(local.dataRef)}`,
      );
      local.indDados = res.ok ? await res.json() : null;
      local.selectedMonthIdx = 0;
      local.selectedAge = local.indDados?.mapa?.idadeAtual ?? 25;
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
    } catch (err) {
      console.error("[RelacionamentosUI] Erro ao carregar individual:", err);
      local.indDados = null;
    }
    local.loading = false;
    draw();
  }

  async function carregarSinastria() {
    if (!local.mapaId || !local.otherId) return;
    local.loading = true;
    draw();
    try {
      const url = `/api/mapas/${encodeURIComponent(local.mapaId)}/sinastria/${encodeURIComponent(local.otherId)}?data=${encodeURIComponent(local.dataRef)}`;
      const res = await fetch(url);
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
<<<<<<< HEAD
        console.error("[RelacionamentosUI] Falha HTTP na sinastria:", res.status, errText);
=======
        console.error(
          "[RelacionamentosUI] Falha HTTP na sinastria:",
          res.status,
          errText,
        );
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        local.sinDados = null;
      } else {
        local.sinDados = await res.json();
      }
    } catch (err) {
      console.error("[RelacionamentosUI] Erro na sinastria:", err);
      local.sinDados = null;
    }
    local.loading = false;
    draw();
  }

  function buildRadarSVG(radar = [], selectedIdx = 0) {
    if (!radar.length) return "";
<<<<<<< HEAD
    const W = 760, H = 205, padL = 32, padR = 12, padT = 22, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slotW = plotW / radar.length;
    const barW = Math.max(8, Math.min(18, slotW * 0.32));

    const bars = radar.map((m, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const hEros = (m.scoreEros / 100) * plotH;
      const hCas = (m.scoreCasamento / 100) * plotH;
      const isSel = i === selectedIdx;
      return `
=======
    const W = 760,
      H = 200,
      padL = 32,
      padR = 12,
      padT = 22,
      padB = 34;
    const plotW = W - padL - padR,
      plotH = H - padT - padB;
    const slotW = plotW / radar.length;
    const barW = Math.max(8, Math.min(18, slotW * 0.32));

    const bars = radar
      .map((m, i) => {
        const cx = padL + i * slotW + slotW / 2;
        const hEros = (m.scoreEros / 100) * plotH;
        const hCas = (m.scoreCasamento / 100) * plotH;
        const isSel = i === selectedIdx;
        return `
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        <g data-rel-month="${i}" style="cursor:pointer;">
          <rect x="${(padL + i * slotW + 2).toFixed(1)}" y="${padT - 6}" width="${(slotW - 4).toFixed(1)}" height="${plotH + 30}" rx="6" fill="${isSel ? "var(--accent-soft)" : "transparent"}" />
          <rect x="${(cx - barW - 2).toFixed(1)}" y="${(padT + plotH - hEros).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hEros).toFixed(1)}" rx="3" fill="#e11d48" />
          <rect x="${(cx + 2).toFixed(1)}" y="${(padT + plotH - hCas).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hCas).toFixed(1)}" rx="3" fill="#c99b42" />
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="9.5" font-weight="${isSel ? "700" : "500"}" fill="var(--text-primary)">${m.rotuloCurto}</text>
        </g>`;
<<<<<<< HEAD
    }).join("");
=======
      })
      .join("");
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Radar de Movimentação Afetiva">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.78rem; margin-top:6px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#e11d48; margin-right:5px;"></span>Paixão / Eros &amp; Encontros</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#c99b42; margin-right:5px;"></span>Compromisso / Casamento</span>
        <span class="muted">(Clique em qualquer mês para inspecionar os dias exatos)</span>
      </div>`;
  }
<<<<<<< HEAD

  /* ==========================================================================
     MODO INDIVIDUAL (1 MAPA): AS 5 TÉCNICAS DE DIREÇÕES NO TEMPO PARA ROMANCE
     ========================================================================== */
  function renderRomanceFiveTechniquesHTML(dr) {
    if (!dr) {
      return `<section class="card col-12"><p class="muted">Sem dados de Direções no Tempo para Romance calculados.</p></section>`;
    }

    const t1 = dr.tecnica1_profeccaoLotes;
    const t2 = dr.tecnica2_valensCasa7;
    const t3 = dr.tecnica3_tasyirLotes;
    const t4 = dr.tecnica4_liberacaoEros;
    const t5 = dr.tecnica5_revolucaoSolarLotes;

    return `
      <!-- SÍNTESE UNIFICADA + 3 LOTES ESSENCIAIS -->
=======

  function buildBiographySVG(lista = [], selectedAge = 0) {
    if (!lista.length) return "";
    const W = 820,
      H = 195,
      padL = 24,
      padR = 12,
      padT = 18,
      padB = 34;
    const plotW = W - padL - padR,
      plotH = H - padT - padB;
    const slotW = plotW / lista.length;
    const barW = Math.max(4, Math.min(20, slotW * 0.72));
    const labelStep = lista.length > 40 ? 5 : lista.length > 20 ? 2 : 1;

    const bars = lista
      .map((item, idx) => {
        const cx = padL + idx * slotW + slotW / 2;
        const h = (item.scoreAtivacao / 100) * plotH;
        const isSel = item.idade === selectedAge;
        const fill =
          item.scoreAtivacao >= 65
            ? "#10b981"
            : item.scoreAtivacao >= 40
              ? "#c99b42"
              : item.scoreAtivacao >= 20
                ? "#3b82f6"
                : "var(--border-strong)";
        return `
        <g data-rel-age="${item.idade}" style="cursor:pointer;">
          <rect x="${(padL + idx * slotW).toFixed(1)}" y="${padT - 4}" width="${slotW.toFixed(1)}" height="${plotH + 28}" fill="${isSel ? "var(--accent-soft)" : "transparent"}" rx="3" />
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${(padT + plotH - h).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, h).toFixed(1)}" rx="2" fill="${fill}" stroke="${item.atual ? "#ffffff" : "none"}" stroke-width="${item.atual ? "1.4" : "0"}" />
          ${idx % labelStep === 0 || isSel || item.atual ? `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="8.5" font-weight="${isSel || item.atual ? "700" : "500"}" fill="var(--text-primary)">${item.idade}a</text>` : ""}
        </g>`;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Linha do Tempo Biográfica Afetiva">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.76rem; margin-top:4px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#10b981; margin-right:4px;"></span>Pico Maior (≥ 65%)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#c99b42; margin-right:4px;"></span>Janela Favorável (40–64%)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#3b82f6; margin-right:4px;"></span>Moderada (20–39%)</span>
        <span class="muted">(Clique em qualquer ano para abrir os detalhes)</span>
      </div>`;
  }

  function renderHistoricoHTML() {
    const d = local.indDados;
    const hist = d?.historicoVidaInteira || [];
    if (!hist.length)
      return `<section class="card col-12"><p class="muted">Sem dados biográficos calculados.</p></section>`;

    const idadeAtual = d.mapa?.idadeAtual ?? 25;
    const filtrado = hist.filter((x) => {
      if (local.bioFilter === "passado")
        return x.idade >= 14 && x.idade <= idadeAtual;
      if (local.bioFilter === "atual")
        return (
          x.idade >= Math.max(0, idadeAtual - 2) &&
          x.idade <= Math.min(85, idadeAtual + 2)
        );
      if (local.bioFilter === "futuro15")
        return (
          x.idade >= idadeAtual && x.idade <= Math.min(85, idadeAtual + 15)
        );
      return true;
    });

    const alvoLista = filtrado.length ? filtrado : hist;
    const itemSel =
      hist.find((x) => x.idade === local.selectedAge) || alvoLista[0];
    const picos = alvoLista
      .filter((x) => x.scoreAtivacao >= 40)
      .sort((a, b) => b.scoreAtivacao - a.scoreAtivacao)
      .slice(0, 12);

    return `
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">LEITURA INTEGRADA · ${dr.mapa.nome.toUpperCase()} (${dr.mapa.idadeAtual} ANOS · SEITA ${dr.mapa.seita.toUpperCase()})</span>
            <h2 class="serif-title">Síntese Unificada das 5 Técnicas no Momento Atual</h2>
          </div>
          <span class="pill pill-ok">Lote de Eros: ${t4.loteErosPos}</span>
        </div>

        <div class="guide-note module-intro-box" style="margin-bottom:14px;">
          ${(dr.sinteseNarrativa || []).map((p, idx) => `<p style="margin:${idx ? "8px 0 0" : "0"}; line-height:1.65; color:var(--text-primary);">${p}</p>`).join("")}
        </div>

<<<<<<< HEAD
        <h3 class="qe-heading">Os 3 Lotes Fundamentais da Tradição para Vida Afetiva</h3>
        <div class="qe-grid-3" style="margin-bottom:16px;">
          ${(dr.tresLotes || []).map((l) => `
            <div class="qe-card" style="background:var(--bg-elevated); border-color:var(--border-strong);">
              <span class="kicker">${l.papel}</span>
              <h4 style="margin-top:4px; font-size:0.94rem; color:var(--text-primary);">${l.nome}</h4>
              <p style="margin-top:6px; color:var(--text-primary);"><strong>${l.formatado}</strong> (Casa ${l.casa}) · Dispositor: <strong>${l.dispositor}</strong> (C.${l.dispositorCasa})</p>
              <p class="muted" style="font-size:0.75rem; margin-top:3px;">Fórmula: ${l.formula}</p>
              <p style="margin-top:6px;">${l.descricao}</p>
            </div>`).join("")}
        </div>

        <details>
          <summary style="cursor:pointer; font-size:0.84rem; color:var(--accent-strong); font-weight:600;">
            ⓘ Guia Comparativo: Quando usar cada uma das 5 técnicas tradicionais ▾
          </summary>
          <div class="table-wrap" style="margin-top:10px;">
            <table class="data-table">
              <thead><tr><th>Técnica Clássica</th><th>Velocidade / Escala</th><th>Melhor Uso na Vida Afetiva</th></tr></thead>
              <tbody>
                ${(dr.resumoComparativoTecnicas || []).map((r) => `
                  <tr>
                    <td><strong>${r.tecnica}</strong></td>
                    <td><span class="pill">${r.escala}</span></td>
                    <td>${r.uso}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </details>
=======
        ${
          itemSel
            ? `
        <div class="interp-item" style="margin-top:14px; border-left:3.5px solid var(--accent);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong>${itemSel.idade} anos (${itemSel.periodo}) — ${itemSel.classificacao}</strong>
            <div>
              <span class="pill ${itemSel.scoreAtivacao >= 65 ? "pill-ok" : ""}">Ativação: ${itemSel.scoreAtivacao}%</span>
              ${itemSel.atual ? `<span class="pill pill-ok">ANO ATUAL</span>` : ""}
            </div>
          </div>
          <div class="angles-grid" style="margin-top:10px;">
            <div class="angle-box"><span class="kicker">Profecção do Ascendente</span><strong>Casa ${itemSel.casaProfeccao} (${itemSel.signoProfeccao})</strong><span class="muted" style="font-size:0.75rem;">Senhor do Ano: ${itemSel.senhorAno}</span></div>
            <div class="angle-box"><span class="kicker">Profecção Lote Casamento</span><strong>Casa ${itemSel.loteCasamentoProfCasa} (${itemSel.loteCasamentoProfSigno})</strong><span class="muted" style="font-size:0.75rem;">Eros: C.${itemSel.loteErosProfCasa} (${itemSel.loteErosProfSigno})</span></div>
            <div class="angle-box"><span class="kicker">Firdaria / Subfirdaria</span><strong>${itemSel.firdaria}</strong><span class="muted" style="font-size:0.75rem;">Foco: ${itemSel.focoPredominante.join(", ")}</span></div>
          </div>
          <div style="margin-top:10px;">
            <strong>Gatilhos Ativos neste Ano:</strong>
            ${itemSel.gatilhos.length ? itemSel.gatilhos.map((g) => `<div style="font-size:0.83rem; margin-top:3px;">• ${g}</div>`).join("") : `<p class="muted" style="font-size:0.82rem; margin-top:4px;">Sem ativações fortes de relacionamento neste ano.</p>`}
          </div>
        </div>`
            : ""
        }
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
      </section>

      <!-- TÉCNICA 1: PROFECÇÃO ANUAL E MENSAL DOS LOTES (ABŪ MAʿSHAR) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 1 · ABŪ MAʿSHAR · 1 SIGNO/ANO E 1 SIGNO/MÊS</span>
            <h2 class="serif-title">Profecção Anual e Mensal dos Lotes Afetivos</h2>
          </div>
          <span class="pill">Idade: ${dr.mapa.idadeAtual} anos</span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t1.introducao}
        </div>

        <div class="qe-grid-3" style="margin-bottom:16px;">
          ${(t1.anoAtualLotes || []).map((item) => `
            <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid ${item.score >= 55 ? "var(--success)" : item.score >= 30 ? "var(--accent)" : "var(--border-strong)"};">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <span class="kicker">${item.papel}</span>
                <span class="pill ${item.score >= 55 ? "pill-ok" : ""}">${item.nivel}</span>
              </div>
              <h4 style="margin-top:4px; font-size:0.94rem; color:var(--text-primary);">${item.lote}</h4>
              <p style="margin-top:6px; color:var(--text-primary);"><strong>${item.signo}</strong> (Casa ${item.casaNatal} natal) · Senhor do Ano: <strong>${item.senhor}</strong> (C.${item.senhorCasaNatal})</p>
              <p style="margin-top:6px;">${item.interpretacao}</p>
              ${item.aspSenhor.length ? `<div style="margin-top:6px; font-size:0.77rem; color:var(--accent-strong);">★ ${item.aspSenhor.slice(0, 2).join(" · ")}</div>` : ""}
            </div>`).join("")}
        </div>

        <div class="qe-grid-2">
          <div>
            <h3 class="qe-heading">Sub-períodos Mensais no Ano Atual (12 meses de 30 dias)</h3>
            <div class="table-wrap card-scroll" style="max-height:310px;">
              <table class="data-table">
                <thead><tr><th>Mês</th><th>Período</th><th>Eros</th><th>Casamento</th><th>Gatilho</th></tr></thead>
                <tbody>
                  ${(t1.mensaisAnoAtual || []).map((m) => `
                    <tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : m.destaque ? "background:rgba(79,184,134,0.08);" : ""}">
                      <td>${m.mesNum}º${m.ativo ? " ★" : ""}</td>
                      <td style="white-space:nowrap;">${m.periodo}</td>
                      <td>${m.eros}</td>
                      <td>${m.casamento}</td>
                      <td style="font-size:0.77rem;">${m.nota}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 class="qe-heading">Horizonte de 6 Anos (Profecção Simultânea dos 3 Lotes)</h3>
            <div class="table-wrap card-scroll" style="max-height:310px;">
              <table class="data-table">
                <thead><tr><th>Idade / Ano</th><th>Lote de Eros</th><th>Lote Casamento</th><th>Lote Fortuna</th></tr></thead>
                <tbody>
                  ${(t1.panorama6Anos || []).map((a) => `
                    <tr style="${a.atual ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td style="white-space:nowrap;"><strong>${a.idade}a</strong> (${a.periodo})</td>
                      <td>${a.eros.signo} (${a.eros.senhor})${a.eros.score >= 45 ? " ★" : ""}</td>
                      <td>${a.casamento.signo} (${a.casamento.senhor})${a.casamento.score >= 45 ? " ★" : ""}</td>
                      <td>${a.fortuna.signo} (${a.fortuna.senhor})${a.fortuna.score >= 45 ? " ★" : ""}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <!-- TÉCNICA 2: PROFECÇÃO DA CASA 7 & TRANSFERÊNCIA (VETTIUS VALENS) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 2 · VETTIUS VALENS · ZODIACAL APHESIS &amp; TRANSFERÊNCIA</span>
            <h2 class="serif-title">Profecção a partir da Casa 7 e Encontro de Significadores</h2>
          </div>
          <span class="pill ${t2.atual.score >= 60 ? "pill-ok" : ""}">${t2.atual.classe} (${t2.atual.score}%)</span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t2.introducao}
        </div>

        <div class="angles-grid" style="margin-bottom:12px;">
          <div class="angle-box"><span class="kicker">Casa 7 Profectada</span><strong>${t2.atual.profCasa7}</strong></div>
          <div class="angle-box"><span class="kicker">Vênus Profectada</span><strong>${t2.atual.profVenus}</strong></div>
          <div class="angle-box"><span class="kicker">Casamento Profectado</span><strong>${t2.atual.profCasamento}</strong></div>
          <div class="angle-box"><span class="kicker">Eros Profectado</span><strong>${t2.atual.profEros}</strong></div>
        </div>

        <div class="interp-item" style="margin-bottom:14px;">
          <strong>Diagnóstico de Valens para o Ano Atual (${t2.atual.idade} anos · ${t2.atual.periodo})</strong>
          ${[...(t2.atual.encontrosSignificadores || []), ...(t2.atual.transferencias || [])].length
        ? [...(t2.atual.encontrosSignificadores || []), ...(t2.atual.transferencias || [])].map((x) => `<p style="margin-top:4px; color:var(--text-primary);">★ ${x}</p>`).join("")
        : `<p class="muted" style="margin-top:4px;">Sem encontro direto entre Casa 7, Vênus e Lote do Casamento profectados neste ano — confira abaixo os próximos anos críticos do ciclo de 12 anos.</p>`}
        </div>

        <h3 class="qe-heading">Ciclo de 12 Anos — Anos Críticos de Valens</h3>
        <div class="table-wrap card-scroll" style="max-height:300px;">
          <table class="data-table">
            <thead><tr><th>Idade / Ano</th><th>Status</th><th>Casa 7 Prof.</th><th>Vênus / Casam.</th><th>Encontros &amp; Transferências</th></tr></thead>
            <tbody>
<<<<<<< HEAD
              ${(t2.ciclo12Anos || []).map((y) => {
          const notas = [...(y.encontrosSignificadores || []), ...(y.transferencias || [])];
          return `
                <tr style="${y.atual ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td style="white-space:nowrap;"><strong>${y.idade}a</strong> (${y.periodo})</td>
                  <td><span class="pill ${y.score >= 60 ? "pill-ok" : ""}">${y.classe}</span></td>
                  <td>${y.profCasa7}</td>
                  <td style="font-size:0.78rem;">${y.profVenus} / ${y.profCasamento}</td>
                  <td style="font-size:0.78rem;">${notas.length ? notas.slice(0, 2).join(" · ") : "Fluxo regular"}</td>
                </tr>`;
        }).join("")}
=======
              ${
                picos.length
                  ? picos
                      .map(
                        (p) => `
                <tr data-rel-age="${p.idade}" style="cursor:pointer; ${p.idade === itemSel?.idade ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td><strong>${p.idade} anos</strong> (${p.periodo})</td>
                  <td><span class="pill ${p.scoreAtivacao >= 65 ? "pill-ok" : ""}">${p.scoreAtivacao}%</span></td>
                  <td style="font-size:0.78rem;">${p.focoPredominante.join(", ")}</td>
                  <td style="font-size:0.78rem;">C.${p.casaProfeccao} (${p.senhorAno}) · ${p.firdaria}</td>
                  <td style="font-size:0.78rem;">${p.gatilhos.slice(0, 2).join(" · ")}</td>
                </tr>`,
                      )
                      .join("")
                  : `<tr><td colspan="5" class="muted">Nenhum pico acima de 40% neste recorte.</td></tr>`
              }
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
            </tbody>
          </table>
        </div>
      </section>

      <!-- TÉCNICA 3: TASYĪR (DIREÇÕES DOS LOTES) & TERMOS EGÍPCIOS -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 3 · AL-BĪRŪNĪ &amp; ʿUMAR AL-ṬABARĪ · ~1°/ANO (ASCENSÃO / NAIBOD)</span>
            <h2 class="serif-title">Distribuição (Tasyīr) dos Lotes &amp; Regentes dos Termos Egípcios</h2>
          </div>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t3.introducao}
        </div>

        <div class="qe-grid-3" style="margin-bottom:16px;">
          ${(t3.termosAtuais || []).map((tm) => `
            <div class="qe-card" style="background:var(--bg-elevated);">
              <span class="kicker">TERMO EGÍPCIO VIGENTE</span>
              <h4 style="margin-top:4px; color:var(--text-primary);">${tm.lote}</h4>
              <p style="margin-top:6px; color:var(--text-primary);">Grau dirigido: <strong>${tm.posicaoDirigida}</strong></p>
              <p style="margin-top:4px; color:var(--text-primary);">Divisor (Termo): <span class="pill pill-ok">${tm.regenteTermo}</span> (${tm.faixaTermo})</p>
              <p style="margin-top:5px;">Na vida amorosa, ${tm.regenteTermo} ${tm.qualidade}.</p>
              <p class="muted" style="font-size:0.75rem; margin-top:5px;">Próxima mudança de fase: entra no termo de <strong>${tm.proximoRegente}</strong> (${tm.proximoSigno}) em ~${tm.anosAteTroca} anos (~${tm.anoAproxTroca}).</p>
            </div>`).join("")}
        </div>

        <h3 class="qe-heading">Contatos Exatos por Grau — Lotes ↔ Planetas/Ângulos (−3 a +14 anos)</h3>
        <div class="table-wrap card-scroll" style="max-height:310px;">
          <table class="data-table">
            <thead><tr><th>Idade / Data</th><th>Sentido</th><th>Direção (Tasyīr)</th><th>Leitura Prática</th></tr></thead>
            <tbody>
              ${(t3.contatos || []).length ? t3.contatos.map((ct) => `
                <tr style="${ct.ativoAgora ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td style="white-space:nowrap;"><strong>${ct.idade}a</strong> (${ct.mesAno})${ct.ativoAgora ? " ★" : ""}</td>
                  <td><span class="pill">${ct.sentido}</span></td>
                  <td><strong>${ct.origem}</strong> ${ct.glyph} ${ct.aspecto} <strong>${ct.destino}</strong></td>
                  <td style="font-size:0.78rem;">${ct.nota}</td>
                </tr>`).join("") : `<tr><td colspan="4" class="muted">Nenhum contato exato de Tasyīr nesta faixa de idade.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <!-- TÉCNICA 4: LIBERAÇÃO ZODIACAL A PARTIR DO LOTE DE EROS -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 4 · VETTIUS VALENS (ANTHOLOGIA IV) · ZODIACAL RELEASING DE EROS</span>
            <h2 class="serif-title">Liberação Zodiacal a partir do Lote de Eros</h2>
          </div>
          <span class="pill ${t4.l2Ativo?.isPico || t4.l2Ativo?.isLB ? "pill-ok" : ""}">
            L1 ${t4.l1Ativo?.signo} · L2 ${t4.l2Ativo?.signo} · L3 ${t4.l3Ativo?.signo}
          </span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t4.introducao}
        </div>

        <div class="qe-grid-3" style="margin-bottom:14px;">
          <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid var(--accent);">
            <span class="kicker">NÍVEL 1 · CAPÍTULO MAIOR (ANOS)</span>
            <h4 style="margin-top:4px; color:var(--text-primary);">${t4.l1Ativo?.signo} (${t4.l1Ativo?.regente}) — ${t4.l1Ativo?.anos} anos</h4>
            <p style="margin-top:5px;">${t4.l1Ativo?.inicioBR} a ${t4.l1Ativo?.fimBR} (${t4.l1Ativo?.idadeInicio}a–${t4.l1Ativo?.idadeFim}a)</p>
            <p style="margin-top:5px;">Regência de ${t4.l1Ativo?.regente}: ${t4.l1Ativo?.qualidade}.</p>
            ${(t4.l1Ativo?.marcos || []).length ? `<div style="margin-top:6px;">${t4.l1Ativo.marcos.map((mk) => `<span class="pill pill-ok">${mk}</span>`).join("")}</div>` : ""}
          </div>
          <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid ${t4.l2Ativo?.isPico || t4.l2Ativo?.isLB ? "var(--success)" : "var(--accent)"};">
            <span class="kicker">NÍVEL 2 · SUBPERÍODO ATUAL (MESES)</span>
            <h4 style="margin-top:4px; color:var(--text-primary);">${t4.l2Ativo?.signo} (${t4.l2Ativo?.regente})</h4>
            <p style="margin-top:5px;">${t4.l2Ativo?.inicioBR} a ${t4.l2Ativo?.fimBR} · Casa ${t4.l2Ativo?.casaNatal} natal</p>
            <p style="margin-top:5px;">Regência de ${t4.l2Ativo?.regente}: ${t4.l2Ativo?.qualidade}.</p>
            ${(t4.l2Ativo?.marcos || []).length ? `<div style="margin-top:6px;">${t4.l2Ativo.marcos.map((mk) => `<span class="pill ${mk.includes("⚡") ? "pill-warn" : "pill-ok"}">${mk}</span>`).join("")}</div>` : ""}
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <span class="kicker">NÍVEL 3 · SUBPERÍODO FINO (SEMANAS/DIAS)</span>
            <h4 style="margin-top:4px; color:var(--text-primary);">${t4.l3Ativo?.signo} (${t4.l3Ativo?.regente})</h4>
            <p style="margin-top:5px;">${t4.l3Ativo?.inicioBR} a ${t4.l3Ativo?.fimBR}</p>
            <p style="margin-top:5px;"><strong>Próximos Picos / Viradas (L2):</strong></p>
            ${(t4.proximosPicos || []).length
        ? t4.proximosPicos.slice(0, 3).map((pk) => `<div style="font-size:0.76rem; margin-top:3px;">• <strong>${pk.signo}</strong> (${pk.inicioBR}–${pk.fimBR}): ${pk.marcos.slice(0, 2).join(", ")}</div>`).join("")
        : `<p class="muted" style="font-size:0.76rem;">Sem picos adicionais neste capítulo L1.</p>`}
          </div>
        </div>

        <div class="qe-grid-2">
          <div>
            <h3 class="qe-heading">Capítulos Maiores da Vida Amorosa (Nível 1)</h3>
            <div class="table-wrap card-scroll" style="max-height:290px;">
              <table class="data-table">
                <thead><tr><th>Signo (Reg.)</th><th>Duração</th><th>Período</th><th>Marcos (Fortuna)</th></tr></thead>
                <tbody>
                  ${(t4.capitulosL1 || []).map((c) => `
                    <tr style="${c.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                      <td><strong>${c.signo}</strong> (${c.regente})</td>
                      <td>${c.anos}a</td>
                      <td style="white-space:nowrap;">${c.inicioBR} – ${c.fimBR}</td>
                      <td style="font-size:0.76rem;">${c.marcos.length ? c.marcos.join(" · ") : `C.${c.casaNatal} natal`}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 class="qe-heading">Subperíodos de Nível 2 (dentro de ${t4.l1Ativo?.signo})</h3>
            <div class="table-wrap card-scroll" style="max-height:290px;">
              <table class="data-table">
                <thead><tr><th>Signo (Reg.)</th><th>Período</th><th>Marcos (Pico / LB)</th></tr></thead>
                <tbody>
                  ${(t4.subperiodosL2 || []).map((s) => `
                    <tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : s.isLB ? "background:rgba(229,107,96,0.10);" : ""}">
                      <td><strong>${s.signo}</strong> (${s.regente})</td>
                      <td style="white-space:nowrap;">${s.inicioBR} – ${s.fimBR}</td>
                      <td style="font-size:0.76rem;">${s.marcos.length ? s.marcos.map((mk) => `<span class="pill ${mk.includes("⚡") ? "pill-warn" : "pill-ok"}">${mk}</span>`).join("") : "—"}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <details style="margin-top:12px;">
          <summary style="cursor:pointer; font-size:0.82rem; color:var(--accent-strong); font-weight:600;">
            ⏱ Abrir Subperíodos Finos de Nível 3 dentro de ${t4.l2Ativo?.signo} (${(t4.subperiodosL3 || []).length} janelas) ▾
          </summary>
          <div class="table-wrap" style="margin-top:8px; max-height:240px; overflow:auto;">
            <table class="data-table">
              <thead><tr><th>Signo (Reg.)</th><th>Início</th><th>Fim</th><th>Marcos</th></tr></thead>
              <tbody>
                ${(t4.subperiodosL3 || []).map((s) => `
                  <tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td><strong>${s.signo}</strong> (${s.regente})</td>
                    <td>${s.inicioBR}</td>
                    <td>${s.fimBR}</td>
                    <td style="font-size:0.76rem;">${s.marcos.length ? s.marcos.join(" · ") : "—"}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <!-- TÉCNICA 5: REVOLUÇÃO SOLAR SOBRE OS LOTES PROFECTADOS (ABŪ MAʿSHAR) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 5 · ABŪ MAʿSHAR (KITĀB TAḤĀWĪL SINĪ AL-MAWĀLĪD)</span>
            <h2 class="serif-title">Revolução Solar (${t5.anoRS}) sobre os Lotes Profectados</h2>
          </div>
          <span class="pill ${t5.confirmacaoForte ? "pill-ok" : ""}">${t5.confirmacaoForte ? "★ Confirmação Forte na RS" : "Ativação Discreta na RS"}</span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t5.introducao}
        </div>

        <div class="qe-grid-3" style="margin-bottom:12px;">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>1. Planetas da RS em ${t5.signoProfectadoCasamento} / ${t5.signoProfectadoEros}</h4>
            ${(t5.check1PlanetasNoSigno || []).length
        ? t5.check1PlanetasNoSigno.map((x) => `<p style="margin-top:5px; color:var(--text-primary);">★ ${x}</p>`).join("")
        : `<p class="muted" style="margin-top:5px;">Nenhum planeta da RS ocupa diretamente os signos profectados de Casamento (${t5.signoProfectadoCasamento}) ou Eros (${t5.signoProfectadoEros}).</p>`}
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>2. Estado de ${t5.regenteProfectadoCasamento} na RS</h4>
            <p style="margin-top:5px; color:var(--text-primary);">${t5.check2RegenteNaRS || "Dados da Revolução Solar indisponíveis para esta data."}</p>
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>3. Sobreposição dos Lotes da RS</h4>
            ${(t5.check3LotesDaRS || []).length
        ? t5.check3LotesDaRS.map((sl) => `<p style="margin-top:5px; color:var(--text-primary);"><strong>${sl.nome}:</strong> ${sl.posicao} — ${sl.nota}</p>`).join("")
        : `<p class="muted" style="margin-top:5px;">Sem sobreposição direta de lotes da RS.</p>`}
          </div>
        </div>

        <div class="interp-item" style="border-left-color:${t5.confirmacaoForte ? "var(--success)" : "var(--accent)"};">
          <strong>Veredito de Abū Maʿshar para o Ano Solar (${t5.anoRS}${t5.dataRS ? ` · ${t5.dataRS}` : ""})</strong>
          <p style="margin-top:4px; color:var(--text-primary);">${t5.veredito}</p>
        </div>
      </section>`;
  }
<<<<<<< HEAD

  /* ==========================================================================
     MODO COMPARATIVO (2 MAPAS): AS 5 TÉCNICAS COMPLETAS LADO A LADO (A × B)
     ========================================================================== */
  function renderRomanceComparativeFullHTML(sin) {
    const comp = sin?.direcoesRomanceComparativo;
    const drA = sin?.direcoesRomanceA;
    const drB = sin?.direcoesRomanceB;
    if (!comp || !drA || !drB) {
      return `<section class="card col-12"><p class="muted">Clique em <strong>Comparar Direções no Tempo</strong> acima para gerar o dossiê comparativo completo das 5 técnicas.</p></section>`;
    }

    const nA = drA.mapa.nome;
    const nB = drB.mapa.nome;
    const t1A = drA.tecnica1_profeccaoLotes, t1B = drB.tecnica1_profeccaoLotes;
    const t2A = drA.tecnica2_valensCasa7, t2B = drB.tecnica2_valensCasa7;
    const t3A = drA.tecnica3_tasyirLotes, t3B = drB.tecnica3_tasyirLotes;
    const t4A = drA.tecnica4_liberacaoEros, t4B = drB.tecnica4_liberacaoEros;
    const t5A = drA.tecnica5_revolucaoSolarLotes, t5B = drB.tecnica5_revolucaoSolarLotes;

    // Unifica contatos de Tasyīr de A e B em ordem cronológica por ano civil
    const tasyirBilateral = [
      ...(t3A.contatos || []).map((c) => ({ ...c, mapaNome: nA, badgeMapa: "Mapa A" })),
      ...(t3B.contatos || []).map((c) => ({ ...c, mapaNome: nB, badgeMapa: "Mapa B" }))
    ].sort((x, y) => (x.anoAprox - y.anoAprox) || (x.idade - y.idade));

    // Alinha ciclo de 12 anos de Valens por ano civil (ano inicial do período)
    const valensMapA = new Map((t2A.ciclo12Anos || []).map((y) => [Number(String(y.periodo).slice(0, 4)), y]));
    const valensMapB = new Map((t2B.ciclo12Anos || []).map((y) => [Number(String(y.periodo).slice(0, 4)), y]));
    const anosValens = [...new Set([...valensMapA.keys(), ...valensMapB.keys()])].sort((a, b) => a - b);

    return `
      <!-- 0. SÍNTESE COMPARATIVA UNIFICADA DAS 5 TÉCNICAS (A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">LEITURA COMPARATIVA INTEGRADA · ${nA.toUpperCase()} (${drA.mapa.idadeAtual}A · ${drA.mapa.seita.toUpperCase()}) × ${nB.toUpperCase()} (${drB.mapa.idadeAtual}A · ${drB.mapa.seita.toUpperCase()})</span>
            <h2 class="serif-title">Síntese Comparativa Unificada das 5 Técnicas no Momento Atual</h2>
          </div>
          <span class="pill pill-ok">Termômetro Natal: ${sin.termometro.score}% · ${sin.termometro.classificacao}</span>
        </div>

        <div class="guide-note module-intro-box" style="margin-bottom:14px;">
          <p style="margin:0; line-height:1.68; color:var(--text-primary);"><strong>Convergência Bilateral dos Relógios:</strong> ${comp.sinteseComparativa}</p>
          <p style="margin:8px 0 0; line-height:1.65; color:var(--text-primary);"><strong>Panorama de ${nA}:</strong> ${(drA.sinteseNarrativa || []).slice(0, 2).join(" ")}</p>
          <p style="margin:8px 0 0; line-height:1.65; color:var(--text-primary);"><strong>Panorama de ${nB}:</strong> ${(drB.sinteseNarrativa || []).slice(0, 2).join(" ")}</p>
        </div>

        <h3 class="qe-heading">Os 3 Lotes Fundamentais da Tradição — Comparativo Lado a Lado (${nA} × ${nB})</h3>
        <div class="table-wrap" style="margin-bottom:14px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Lote Afetivo &amp; Função</th>
                <th>${nA} (Posição · Casa · Dispositor)</th>
                <th>${nB} (Posição · Casa · Dispositor)</th>
                <th>Sintonia Estrutural</th>
              </tr>
            </thead>
            <tbody>
              ${(drA.tresLotes || []).map((lA, idx) => {
      const lB = drB.tresLotes?.[idx];
      const mesmoSigno = lB && lA.signo === lB.signo;
      const mesmoDisp = lB && lA.dispositor === lB.dispositor;
      const sintonia = mesmoSigno
        ? `★ Mesmo signo (${lA.signo}) e mesmo dispositor (${lA.dispositor})!`
        : mesmoDisp
          ? `★ Mesmo planeta dispositor (${lA.dispositor}) regendo ambos os lotes.`
          : `Dispositores distintos (${lA.dispositor} × ${lB?.dispositor || "—"}); observe ativações mútuas nos ciclos abaixo.`;
      return `
                <tr style="${mesmoSigno ? "background:var(--accent-soft);" : ""}">
                  <td><strong>${lA.nome}</strong><div class="muted" style="font-size:0.74rem;">${lA.papel}</div></td>
                  <td><strong>${lA.formatado}</strong> (C.${lA.casa})<div class="muted" style="font-size:0.75rem;">Disp.: ${lA.dispositor} (C.${lA.dispositorCasa})</div></td>
                  <td>${lB ? `<strong>${lB.formatado}</strong> (C.${lB.casa})<div class="muted" style="font-size:0.75rem;">Disp.: ${lB.dispositor} (C.${lB.dispositorCasa})</div>` : "—"}</td>
                  <td style="font-size:0.79rem;">${sintonia}</td>
                </tr>`;
    }).join("")}
            </tbody>
          </table>
        </div>

        <details>
          <summary style="cursor:pointer; font-size:0.84rem; color:var(--accent-strong); font-weight:600;">
            ⓘ Guia Comparativo: Como cruzar as 5 técnicas clássicas entre dois mapas ▾
          </summary>
          <div class="table-wrap" style="margin-top:10px;">
            <table class="data-table">
              <thead><tr><th>Técnica Clássica</th><th>Velocidade / Escala</th><th>Como Ler na Comparação de 2 Mapas</th></tr></thead>
              <tbody>
                ${(drA.resumoComparativoTecnicas || []).map((r) => `
                  <tr>
                    <td><strong>${r.tecnica}</strong></td>
                    <td><span class="pill">${r.escala}</span></td>
                    <td>${r.uso}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <!-- TÉCNICA 1 COMPARATIVA: PROFECÇÃO ANUAL E MENSAL DOS LOTES (ABŪ MAʿSHAR · A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 1 COMPARATIVA · ABŪ MAʿSHAR · 1 SIGNO/ANO E 1 SIGNO/MÊS</span>
            <h2 class="serif-title">Profecção Anual e Mensal dos 3 Lotes Afetivos (${nA} × ${nB})</h2>
          </div>
          <span class="pill">${nA}: ${drA.mapa.idadeAtual}a · ${nB}: ${drB.mapa.idadeAtual}a</span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t1A.introducao} Na leitura a dois, janelas de forte encontro surgem quando ambos profectam o mesmo signo, partilham o mesmo Senhor do Ano do lote ou quando o lote profectado de um visita a Casa 7, o Ascendente ou a Vênus natal do outro.
        </div>

        <div class="interp-item" style="margin-bottom:14px; border-left-color:${(comp.alinhamentosProf || []).length ? "var(--success)" : "var(--accent)"};">
          <strong>Alinhamentos Diretos nas Profecções dos Lotes (Ano Atual)</strong>
          ${(comp.alinhamentosProf || []).length
        ? comp.alinhamentosProf.map((x) => `<p style="margin-top:4px; color:var(--text-primary);">★ ${x}</p>`).join("")
        : `<p class="muted" style="margin-top:4px;">Neste ano civil, os lotes profectados percorrem signos distintos em cada mapa — observe a seguir a ativação individual de cada um e o horizonte bilateral de 6 anos.</p>`}
        </div>

        <div class="qe-grid-2" style="margin-bottom:16px;">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <span class="kicker">MAPA A · ${nA.toUpperCase()} (${drA.mapa.idadeAtual} ANOS)</span>
            <h4 style="margin-top:4px; color:var(--text-primary);">Profecção Anual dos 3 Lotes</h4>
            ${(t1A.anoAtualLotes || []).map((item) => `
              <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong>${item.lote}</strong>
                  <span class="pill ${item.score >= 55 ? "pill-ok" : ""}">${item.signo} · ${item.senhor} (${item.nivel})</span>
                </div>
                <p style="margin-top:4px; color:var(--text-primary);">${item.interpretacao}</p>
                ${item.aspSenhor.length ? `<div style="margin-top:4px; font-size:0.76rem; color:var(--accent-strong);">★ ${item.aspSenhor.slice(0, 2).join(" · ")}</div>` : ""}
              </div>`).join("")}
          </div>

          <div class="qe-card" style="background:var(--bg-elevated);">
            <span class="kicker">MAPA B · ${nB.toUpperCase()} (${drB.mapa.idadeAtual} ANOS)</span>
            <h4 style="margin-top:4px; color:var(--text-primary);">Profecção Anual dos 3 Lotes</h4>
            ${(t1B.anoAtualLotes || []).map((item) => `
              <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong>${item.lote}</strong>
                  <span class="pill ${item.score >= 55 ? "pill-ok" : ""}">${item.signo} · ${item.senhor} (${item.nivel})</span>
                </div>
                <p style="margin-top:4px; color:var(--text-primary);">${item.interpretacao}</p>
                ${item.aspSenhor.length ? `<div style="margin-top:4px; font-size:0.76rem; color:var(--accent-strong);">★ ${item.aspSenhor.slice(0, 2).join(" · ")}</div>` : ""}
              </div>`).join("")}
          </div>
        </div>

        <h3 class="qe-heading">Sub-períodos Mensais Comparados (12 Meses de 30 Dias · Ano Solar Atual)</h3>
        <div class="qe-grid-2" style="margin-bottom:16px;">
          <div>
            <div class="kicker" style="margin-bottom:6px;">${nA.toUpperCase()}</div>
            <div class="table-wrap card-scroll" style="max-height:290px;">
              <table class="data-table">
                <thead><tr><th>Mês</th><th>Período</th><th>Eros / Casamento</th><th>Gatilho</th></tr></thead>
                <tbody>
                  ${(t1A.mensaisAnoAtual || []).map((m) => `
                    <tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : m.destaque ? "background:rgba(79,184,134,0.08);" : ""}">
                      <td>${m.mesNum}º${m.ativo ? " ★" : ""}</td>
                      <td style="white-space:nowrap;">${m.periodo}</td>
                      <td style="font-size:0.78rem;">${m.eros} / ${m.casamento}</td>
                      <td style="font-size:0.76rem;">${m.nota}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <div class="kicker" style="margin-bottom:6px;">${nB.toUpperCase()}</div>
            <div class="table-wrap card-scroll" style="max-height:290px;">
              <table class="data-table">
                <thead><tr><th>Mês</th><th>Período</th><th>Eros / Casamento</th><th>Gatilho</th></tr></thead>
                <tbody>
                  ${(t1B.mensaisAnoAtual || []).map((m) => `
                    <tr style="${m.ativo ? "background:var(--accent-soft); font-weight:700;" : m.destaque ? "background:rgba(79,184,134,0.08);" : ""}">
                      <td>${m.mesNum}º${m.ativo ? " ★" : ""}</td>
                      <td style="white-space:nowrap;">${m.periodo}</td>
                      <td style="font-size:0.78rem;">${m.eros} / ${m.casamento}</td>
                      <td style="font-size:0.76rem;">${m.nota}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <h3 class="qe-heading">Horizonte Bilateral de 6 Anos — Profecções dos Lotes Sincronizadas</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ano / Idades</th><th>${nA} (Eros / Casamento)</th><th>${nB} (Eros / Casamento)</th><th>Status Valens (A × B)</th><th>Convergência</th></tr></thead>
            <tbody>
              ${(comp.anosSincronizados || []).map((a) => `
                <tr style="${a.destaque ? "background:var(--accent-soft);" : ""}">
                  <td><strong>${a.ano}</strong><div class="muted" style="font-size:0.73rem;">${a.idades}</div></td>
                  <td style="font-size:0.8rem;">${a.lotesA}</td>
                  <td style="font-size:0.8rem;">${a.lotesB}</td>
                  <td style="font-size:0.77rem;">${a.valensA} × ${a.valensB}</td>
                  <td style="font-size:0.8rem;">${a.sinergia}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- TÉCNICA 2 COMPARATIVA: PROFECÇÃO DA CASA 7 & TRANSFERÊNCIA (VETTIUS VALENS · A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 2 COMPARATIVA · VETTIUS VALENS · ZODIACAL APHESIS &amp; TRANSFERÊNCIA</span>
            <h2 class="serif-title">Profecção da Casa 7 e Encontro de Significadores (${nA} × ${nB})</h2>
          </div>
          <span class="pill ${t2A.atual.score >= 60 || t2B.atual.score >= 60 ? "pill-ok" : ""}">
            ${nA}: ${t2A.atual.score}% · ${nB}: ${t2B.atual.score}%
          </span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t2A.introducao} Na comparação de dois mapas, quando ambos entram em anos de alta pontuação de Valens no mesmo período civil, a convergência para namoro sério ou formalização multiplica-se.
        </div>

        <div class="qe-grid-2" style="margin-bottom:16px;">
          ${[[nA, t2A.atual], [nB, t2B.atual]].map(([nome, v]) => {
          const lista = [...(v.encontrosSignificadores || []), ...(v.transferencias || [])];
          return `
            <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid ${v.score >= 60 ? "var(--success)" : v.score >= 30 ? "var(--accent)" : "var(--border-strong)"};">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <strong>${nome} (${v.idade}a · ${v.periodo})</strong>
                <span class="pill ${v.score >= 60 ? "pill-ok" : ""}">${v.classe} (${v.score}%)</span>
              </div>
              <div class="angles-grid" style="margin-top:10px; grid-template-columns:repeat(2, minmax(0,1fr));">
                <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Casa 7 Prof.</span><strong>${v.profCasa7}</strong></div>
                <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Vênus Prof.</span><strong>${v.profVenus}</strong></div>
                <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Casamento Prof.</span><strong>${v.profCasamento}</strong></div>
                <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Eros Prof.</span><strong>${v.profEros}</strong></div>
              </div>
              <div style="margin-top:10px;">
                ${lista.length ? lista.map((x) => `<p style="margin-top:4px; color:var(--text-primary);">★ ${x}</p>`).join("") : `<p class="muted" style="margin-top:4px;">Sem encontro direto entre Casa 7, Vênus e Lote do Casamento neste ano.</p>`}
              </div>
            </div>`;
        }).join("")}
        </div>

        <h3 class="qe-heading">Ciclo Comparativo de 12 Anos — Anos Críticos de Valens (A × B)</h3>
        <div class="table-wrap card-scroll" style="max-height:330px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ano Civil</th>
                <th>${nA} (Idade · Status · Casa 7 Prof.)</th>
                <th>${nB} (Idade · Status · Casa 7 Prof.)</th>
                <th>Sinergia / Destaques do Ano</th>
              </tr>
            </thead>
            <tbody>
              ${anosValens.map((ano) => {
          const vA = valensMapA.get(ano);
          const vB = valensMapB.get(ano);
          const ambosFortes = (vA?.score || 0) >= 35 && (vB?.score || 0) >= 35;
          const atual = vA?.atual || vB?.atual;
          const nA_txt = vA ? [...(vA.encontrosSignificadores || []), ...(vA.transferencias || [])][0] : null;
          const nB_txt = vB ? [...(vB.encontrosSignificadores || []), ...(vB.transferencias || [])][0] : null;
          return `
                <tr style="${atual ? "background:var(--accent-soft); font-weight:700;" : ambosFortes ? "background:rgba(79,184,134,0.10);" : ""}">
                  <td style="white-space:nowrap;"><strong>${ano}–${ano + 1}</strong>${atual ? " ★" : ""}</td>
                  <td style="font-size:0.79rem;">${vA ? `<strong>${vA.idade}a</strong> · <span class="pill ${vA.score >= 60 ? "pill-ok" : ""}">${vA.classe}</span><div class="muted" style="font-size:0.74rem; margin-top:2px;">C7: ${vA.profCasa7} · Cas.: ${vA.profCasamento}</div>` : "—"}</td>
                  <td style="font-size:0.79rem;">${vB ? `<strong>${vB.idade}a</strong> · <span class="pill ${vB.score >= 60 ? "pill-ok" : ""}">${vB.classe}</span><div class="muted" style="font-size:0.74rem; margin-top:2px;">C7: ${vB.profCasa7} · Cas.: ${vB.profCasamento}</div>` : "—"}</td>
                  <td style="font-size:0.78rem;">
                    ${ambosFortes ? `<div style="color:var(--success); font-weight:700; margin-bottom:2px;">★ Convergência Bilateral de Valens</div>` : ""}
                    ${nA_txt ? `<div>• ${nA}: ${nA_txt}</div>` : ""}
                    ${nB_txt ? `<div>• ${nB}: ${nB_txt}</div>` : ""}
                    ${!nA_txt && !nB_txt ? `<span class="muted">Fluxo regular</span>` : ""}
                  </td>
                </tr>`;
        }).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- TÉCNICA 3 COMPARATIVA: TASYĪR (DIREÇÕES DOS LOTES) & TERMOS EGÍPCIOS (A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 3 COMPARATIVA · AL-BĪRŪNĪ &amp; ʿUMAR AL-ṬABARĪ · ~1°/ANO</span>
            <h2 class="serif-title">Distribuição (Tasyīr) dos Lotes &amp; Termos Egípcios (${nA} × ${nB})</h2>
          </div>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t3A.introducao} Na leitura comparativa, verifica-se se os Lotes do Casamento e de Eros dirigidos de ambos compartilham o mesmo regente de Termo Egípcio (ou termos benéficos simultâneos) e quais contatos exatos por grau acontecem nos mesmos anos civis.
        </div>

        <div class="interp-item" style="margin-bottom:14px; border-left-color:${(comp.alinhamentosTasyir || []).length ? "var(--success)" : "var(--accent)"};">
          <strong>Convergência nos Termos Egípcios (Divisores Afetivos Atuais)</strong>
          ${(comp.alinhamentosTasyir || []).length
        ? comp.alinhamentosTasyir.map((x) => `<p style="margin-top:4px; color:var(--text-primary);">★ ${x}</p>`).join("")
        : `<p class="muted" style="margin-top:4px;">Os Lotes dirigidos percorrem Termos Egípcios de planetas distintos no momento — compare abaixo a qualidade do termo de cada um e as próximas mudanças de fase.</p>`}
        </div>

        <div class="qe-grid-2" style="margin-bottom:16px;">
          ${[[nA, t3A.termosAtuais], [nB, t3B.termosAtuais]].map(([nome, lista]) => `
            <div class="qe-card" style="background:var(--bg-elevated);">
              <span class="kicker">TERMOS EGÍPCIOS VIGENTES · ${nome.toUpperCase()}</span>
              ${(lista || []).map((tm) => `
                <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                    <strong>${tm.lote}</strong>
                    <span class="pill pill-ok">Termo: ${tm.regenteTermo}</span>
                  </div>
                  <p style="margin-top:4px; color:var(--text-primary);">Grau dirigido: <strong>${tm.posicaoDirigida}</strong> (${tm.faixaTermo})</p>
                  <p style="margin-top:3px;">Na vida amorosa, ${tm.regenteTermo} ${tm.qualidade}.</p>
                  <p class="muted" style="font-size:0.75rem; margin-top:3px;">Próxima troca de fase: <strong>${tm.proximoRegente}</strong> (${tm.proximoSigno}) em ~${tm.anosAteTroca}a (~${tm.anoAproxTroca}).</p>
                </div>`).join("")}
            </div>`).join("")}
        </div>

        <h3 class="qe-heading">Linha do Tempo Unificada de Contatos Exatos por Grau — Tasyīr (${nA} + ${nB})</h3>
        <div class="table-wrap card-scroll" style="max-height:330px;">
          <table class="data-table">
            <thead><tr><th>Data / Idade</th><th>Mapa</th><th>Sentido</th><th>Direção (Tasyīr)</th><th>Leitura Prática</th></tr></thead>
            <tbody>
              ${tasyirBilateral.length ? tasyirBilateral.slice(0, 32).map((ct) => `
                <tr style="${ct.ativoAgora ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td style="white-space:nowrap;"><strong>${ct.mesAno}</strong> (${ct.idade}a)${ct.ativoAgora ? " ★" : ""}</td>
                  <td><span class="pill ${ct.badgeMapa === "Mapa A" ? "pill-ok" : ""}">${ct.mapaNome}</span></td>
                  <td><span class="pill">${ct.sentido}</span></td>
                  <td><strong>${ct.origem}</strong> ${ct.glyph} ${ct.aspecto} <strong>${ct.destino}</strong></td>
                  <td style="font-size:0.78rem;">${ct.nota}</td>
                </tr>`).join("") : `<tr><td colspan="5" class="muted">Nenhum contato exato de Tasyīr nesta faixa de anos.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <!-- TÉCNICA 4 COMPARATIVA: LIBERAÇÃO ZODIACAL A PARTIR DO LOTE DE EROS (VALENS · A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 4 COMPARATIVA · VETTIUS VALENS · ZODIACAL RELEASING DE EROS</span>
            <h2 class="serif-title">Liberação Zodiacal a partir do Lote de Eros (${nA} × ${nB})</h2>
          </div>
          <span class="pill pill-ok">
            ${nA}: ${t4A.l1Ativo?.signo}/${t4A.l2Ativo?.signo} · ${nB}: ${t4B.l1Ativo?.signo}/${t4B.l2Ativo?.signo}
          </span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t4A.introducao} Na comparação bilateral, as janelas mais marcantes acontecem quando ambos atravessam simultaneamente Períodos de Pico (angulares à Fortuna), um Afrouxamento do Vínculo (LB) ou signos governados pelo mesmo planeta ou pelos benéficos (Vênus/Júpiter).
        </div>

        <div class="qe-grid-2" style="margin-bottom:16px;">
          ${[[nA, t4A], [nB, t4B]].map(([nome, zr]) => `
            <div class="qe-card" style="background:var(--bg-elevated);">
              <span class="kicker">${nome.toUpperCase()} · EROS EM ${zr.loteErosPos} · FORTUNA EM ${zr.loteFortunaPos}</span>
              <div class="angles-grid" style="margin-top:8px;">
                <div class="angle-box" style="background:var(--bg-card);">
                  <span class="kicker">Nível 1 (Anos)</span>
                  <strong>${zr.l1Ativo?.signo} (${zr.l1Ativo?.regente}) · ${zr.l1Ativo?.anos}a</strong>
                  <span class="muted" style="font-size:0.73rem;">${zr.l1Ativo?.inicioBR} – ${zr.l1Ativo?.fimBR}</span>
                </div>
                <div class="angle-box" style="background:var(--bg-card);">
                  <span class="kicker">Nível 2 (Meses)</span>
                  <strong>${zr.l2Ativo?.signo} (${zr.l2Ativo?.regente})</strong>
                  <span class="muted" style="font-size:0.73rem;">${zr.l2Ativo?.inicioBR} – ${zr.l2Ativo?.fimBR}</span>
                </div>
                <div class="angle-box" style="background:var(--bg-card);">
                  <span class="kicker">Nível 3 (Semanas)</span>
                  <strong>${zr.l3Ativo?.signo} (${zr.l3Ativo?.regente})</strong>
                  <span class="muted" style="font-size:0.73rem;">${zr.l3Ativo?.inicioBR} – ${zr.l3Ativo?.fimBR}</span>
                </div>
              </div>
              <p style="margin-top:8px; color:var(--text-primary);"><strong>Qualidade atual (L2):</strong> ${zr.l2Ativo?.regente} ${zr.l2Ativo?.qualidade}.</p>
              ${(zr.l2Ativo?.marcos || []).length ? `<div style="margin-top:6px;">${zr.l2Ativo.marcos.map((mk) => `<span class="pill ${mk.includes("⚡") ? "pill-warn" : "pill-ok"}">${mk}</span>`).join("")}</div>` : ""}
            </div>`).join("")}
        </div>

        <h3 class="qe-heading">Janelas de Convergência Bilateral no Nível 2 (Próximos 4 Anos)</h3>
        <div class="table-wrap card-scroll" style="max-height:300px; margin-bottom:16px;">
          <table class="data-table">
            <thead><tr><th>Período em Comum</th><th>${nA} (Eros L2)</th><th>${nB} (Eros L2)</th><th>Sinergia (Picos &amp; Viradas)</th></tr></thead>
            <tbody>
              ${(comp.janelasZREros || []).length ? comp.janelasZREros.map((j) => `
                <tr style="${j.ativoAgora ? "background:var(--accent-soft); font-weight:700;" : j.destaqueForte ? "background:rgba(79,184,134,0.09);" : ""}">
                  <td style="white-space:nowrap;"><strong>${j.periodo}</strong>${j.ativoAgora ? " ★" : ""}</td>
                  <td>${j.a}</td>
                  <td>${j.b}</td>
                  <td style="font-size:0.79rem;">${j.sinergia}</td>
                </tr>`).join("") : `<tr><td colspan="4" class="muted">Sem janelas simultâneas de destaque nos próximos 4 anos.</td></tr>`}
            </tbody>
          </table>
        </div>

        <div class="qe-grid-2">
          ${[[nA, t4A], [nB, t4B]].map(([nome, zr]) => `
            <div>
              <h3 class="qe-heading">Subperíodos L2 de ${nome} (dentro de ${zr.l1Ativo?.signo})</h3>
              <div class="table-wrap card-scroll" style="max-height:260px;">
                <table class="data-table">
                  <thead><tr><th>Signo (Reg.)</th><th>Período</th><th>Marcos</th></tr></thead>
                  <tbody>
                    ${(zr.subperiodosL2 || []).map((s) => `
                      <tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : s.isLB ? "background:rgba(229,107,96,0.10);" : ""}">
                        <td><strong>${s.signo}</strong> (${s.regente})</td>
                        <td style="white-space:nowrap;">${s.inicioBR} – ${s.fimBR}</td>
                        <td style="font-size:0.75rem;">${s.marcos.length ? s.marcos.map((mk) => `<span class="pill ${mk.includes("⚡") ? "pill-warn" : "pill-ok"}">${mk}</span>`).join("") : "—"}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
              <details style="margin-top:8px;">
                <summary style="cursor:pointer; font-size:0.78rem; color:var(--accent-strong); font-weight:600;">⏱ Ver Nível 1 (${(zr.capitulosL1 || []).length}) e Nível 3 (${(zr.subperiodosL3 || []).length}) de ${nome} ▾</summary>
                <div class="table-wrap" style="margin-top:6px; max-height:220px; overflow:auto;">
                  <table class="data-table" style="font-size:0.75rem;">
                    <thead><tr><th>Nível 3 (${zr.l2Ativo?.signo})</th><th>Início</th><th>Fim</th><th>Marcos</th></tr></thead>
                    <tbody>
                      ${(zr.subperiodosL3 || []).map((s) => `
                        <tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                          <td>${s.signo} (${s.regente})</td><td>${s.inicioBR}</td><td>${s.fimBR}</td><td>${s.marcos.join(" · ") || "—"}</td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </details>
            </div>`).join("")}
        </div>
      </section>

      <!-- TÉCNICA 5 COMPARATIVA: REVOLUÇÃO SOLAR SOBRE OS LOTES PROFECTADOS (ABŪ MAʿSHAR · A × B) -->
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 5 COMPARATIVA · ABŪ MAʿSHAR (KITĀB TAḤĀWĪL SINĪ AL-MAWĀLĪD)</span>
            <h2 class="serif-title">Revolução Solar sobre os Lotes Profectados (${nA} × ${nB})</h2>
          </div>
          <span class="pill ${t5A.confirmacaoForte && t5B.confirmacaoForte ? "pill-ok" : ""}">
            ${t5A.confirmacaoForte && t5B.confirmacaoForte ? "★ Confirmação Dupla nas RS!" : (t5A.confirmacaoForte || t5B.confirmacaoForte) ? "Confirmação em 1 das RS" : "Ativação Discreta nas RS"}
          </span>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t5A.introducao} Quando a verificação anual de Abū Maʿshar acusa confirmação forte simultânea na Revolução Solar de ambos os nativos, o ano torna-se altamente propício à concretização do vínculo.
        </div>

        <div class="qe-grid-2">
          ${[[nA, t5A], [nB, t5B]].map(([nome, t5]) => `
            <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid ${t5.confirmacaoForte ? "var(--success)" : "var(--accent)"};">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
                <h4 style="margin:0; font-size:0.96rem; color:var(--text-primary);">${nome} · RS ${t5.anoRS}${t5.dataRS ? ` (${t5.dataRS})` : ""}</h4>
                <span class="pill ${t5.confirmacaoForte ? "pill-ok" : ""}">${t5.confirmacaoForte ? "★ Confirmação Forte" : "Ativação Discreta"}</span>
              </div>
              <div style="padding-top:6px; border-top:1px dashed var(--border);">
                <strong style="font-size:0.81rem;">1. Planetas da RS em ${t5.signoProfectadoCasamento} / ${t5.signoProfectadoEros}:</strong>
                ${(t5.check1PlanetasNoSigno || []).length
            ? t5.check1PlanetasNoSigno.map((x) => `<p style="margin-top:4px; color:var(--text-primary);">★ ${x}</p>`).join("")
            : `<p class="muted" style="margin-top:4px;">Sem planeta da RS ocupando diretamente ${t5.signoProfectadoCasamento} ou ${t5.signoProfectadoEros}.</p>`}
              </div>
              <div style="margin-top:8px; padding-top:6px; border-top:1px dashed var(--border);">
                <strong style="font-size:0.81rem;">2. Estado de ${t5.regenteProfectadoCasamento} na RS:</strong>
                <p style="margin-top:4px; color:var(--text-primary);">${t5.check2RegenteNaRS || "Dados indisponíveis."}</p>
              </div>
              <div style="margin-top:8px; padding-top:6px; border-top:1px dashed var(--border);">
                <strong style="font-size:0.81rem;">3. Sobreposição dos Lotes da RS:</strong>
                ${(t5.check3LotesDaRS || []).length
            ? t5.check3LotesDaRS.map((sl) => `<p style="margin-top:4px; color:var(--text-primary);"><strong>${sl.nome}:</strong> ${sl.posicao} — ${sl.nota}</p>`).join("")
            : `<p class="muted" style="margin-top:4px;">Sem sobreposição direta de lotes na RS.</p>`}
              </div>
              <div class="interp-item" style="margin-top:10px; background:var(--bg-card);">
                <strong>Veredito para ${nome}</strong>
                <p style="margin-top:3px; color:var(--text-primary);">${t5.veredito}</p>
              </div>
            </div>`).join("")}
        </div>
      </section>`;
  }

  /* ==========================================================================
     SUB-ABA 1: DIREÇÕES NO TEMPO PARA ROMANCE (1 MAPA OU COMPARAR 2 MAPAS)
     ========================================================================== */
  function renderDirecoesRomanceHTML() {
    const outros = local.mapas.filter((m) => m.id !== local.mapaId);
    const drInd = local.indDados?.direcoesRomance;

    const selectorHeader = `
      <section class="card col-12">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <span class="kicker">SUB-ABA 1 · PROFECÇÕES DE LOTES · VALENS · TASYĪR · LIBERAÇÃO DE EROS · REVOLUÇÃO SOLAR</span>
            <h2 class="serif-title">Direções no Tempo para Romance</h2>
          </div>
          <div class="subtabs">
            <button type="button" class="btn btn-sm ${local.romanceScope === "individual" ? "btn-primary" : "btn-ghost"}" data-rom-scope="individual">👤 1 Mapa (${local.mapa?.nome || "Ativo"})</button>
            <button type="button" class="btn btn-sm ${local.romanceScope === "comparar" ? "btn-primary" : "btn-ghost"}" data-rom-scope="comparar" ${outros.length ? "" : "disabled"}>⚖ Comparar 2 Mapas</button>
          </div>
        </div>
        <div class="guide-note" style="color:var(--text-primary); margin:0;">
          ${drInd?.introducaoGeral || "Na tradição helenística, árabe e medieval, profecções de lotes, direções (Tasyīr), Liberação Zodiacal de Eros e Revolução Solar permitem datar com precisão encontros, namoros, paixões e casamentos."}
        </div>
      </section>`;

    if (local.romanceScope === "individual") {
      return `${selectorHeader}${renderRomanceFiveTechniquesHTML(drInd)}`;
    }

    if (!outros.length) {
      return `${selectorHeader}<section class="card col-12"><p class="muted">Cadastre pelo menos mais um mapa natal para comparar as Direções no Tempo para Romance entre duas pessoas.</p></section>`;
    }

    const pickerCard = `
      <section class="card col-12">
        <div class="form-grid" style="align-items:end; grid-template-columns:repeat(3, minmax(0,1fr));">
          <div class="field">
            <label>Mapa A (Ativo)</label>
            <input type="text" value="${local.mapa?.nome || ""}" disabled />
          </div>
          <div class="field">
            <label for="rel-select-other">Mapa B (Comparar Direções com)</label>
            <select id="rel-select-other">
              ${outros.map((m) => `<option value="${m.id}" ${m.id === local.otherId ? "selected" : ""}>${m.nome} (${m.dataNascimento})</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <button type="button" class="btn btn-primary" id="btn-rel-calc-sinastria">⚖ Comparar Direções no Tempo</button>
          </div>
        </div>
      </section>`;

    return `${selectorHeader}${pickerCard}${renderRomanceComparativeFullHTML(local.sinDados)}`;
  }

  /* ==========================================================================
     SUB-ABA 2: RADAR DE ENCONTROS & PROMESSA NATAL
     ========================================================================== */
  function renderRadarIndividualHTML() {
    const d = local.indDados;
    if (!d) return `<section class="card col-12"><p class="muted">Sem dados individuais calculados.</p></section>`;
    const pn = d.promessaNatal;
    const c7 = pn.casa7;
    const ct = d.camadasTempo;
    const mesSel = d.radar12Meses[local.selectedMonthIdx] || d.radar12Meses[0];
    const topGatilhos = (mesSel?.gatilhos || []).slice(0, 3);
    const extraGatilhos = (mesSel?.gatilhos || []).slice(3);

=======

  function renderRadarIndividualHTML() {
    const d = local.indDados;
    if (!d)
      return `<section class="card col-12"><p class="muted">Sem dados individuais calculados.</p></section>`;
    const pn = d.promessaNatal;
    const c7 = pn.casa7;
    const ct = d.camadasTempo;
    const mesSel = d.radar12Meses[local.selectedMonthIdx] || d.radar12Meses[0];
    const topGatilhos = (mesSel?.gatilhos || []).slice(0, 3);
    const extraGatilhos = (mesSel?.gatilhos || []).slice(3);

>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
    return `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">SUB-ABA 2 · FUNDAMENTOS NATAIS &amp; 6 LOTES RELACIONAIS</span>
            <h2 class="serif-title">Promessa Natal: Casa 7, Significadores, Triplicidades &amp; Lotes</h2>
          </div>
          <span class="pill pill-ok">Casa 7: ${c7.signo} · Almutem ${c7.almutemDescendente.vencedor}</span>
        </div>

        ${d.introducao ? `<div class="guide-note module-intro-box">${d.introducao.texto}</div>` : ""}
        ${d.sintesePromessaRadar ? `<div class="interp-item" style="margin-bottom:14px;"><strong>Síntese Executiva (Promessa + Radar 12 Meses)</strong><p style="margin-top:4px; color:var(--text-primary);">${d.sintesePromessaRadar}</p></div>` : ""}

        <div class="qe-grid-3" style="margin-bottom:16px;">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Casa 7 &amp; Regente (${c7.signo})</h4>
            <p style="font-size:0.81rem;"><strong>Natureza:</strong> ${c7.classificacao.fert} · ${c7.classificacao.mod}</p>
            <p style="font-size:0.83rem; margin-top:5px;">${c7.classificacao.nota}</p>
            <p style="font-size:0.83rem; margin-top:6px; color:var(--text-primary);"><strong>Regente:</strong> ${c7.regente} em ${c7.regentePosicao}. ${c7.ondeSurgePar}</p>
            ${c7.ocupantes.length ? `<p style="font-size:0.81rem; margin-top:5px;"><strong>Planetas na Casa 7:</strong> ${c7.ocupantes.join(", ")}</p>` : ""}
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Vênus &amp; Significadores por Gênero</h4>
            <p style="font-size:0.81rem; color:var(--text-primary);"><strong>Vênus:</strong> ${pn.venus.posicao} (Casa ${pn.venus.casa}) · ${pn.venus.condicaoSolar}</p>
            <p style="font-size:0.81rem; margin-top:4px;">${pn.venus.faseSolar}</p>
            <p style="font-size:0.83rem; margin-top:6px;">${pn.significadoresGenero}</p>
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Triplicidades da Casa 7 (Doroteu)</h4>
            <p style="font-size:0.81rem; color:var(--text-primary);"><strong>1º Regente:</strong> ${pn.triplicidadeCasa7.primeiroRegente.planeta} (C.${pn.triplicidadeCasa7.primeiroRegente.casa} · ${pn.triplicidadeCasa7.primeiroRegente.score} pts)</p>
            <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);"><strong>2º Regente:</strong> ${pn.triplicidadeCasa7.segundoRegente.planeta} (C.${pn.triplicidadeCasa7.segundoRegente.casa} · ${pn.triplicidadeCasa7.segundoRegente.score} pts)</p>
            <p style="font-size:0.83rem; margin-top:6px;">${pn.triplicidadeCasa7.diagnostico}</p>
          </div>
        </div>

        <h3 class="qe-heading">Os 6 Lotes Árabes Relacionais (com Dispositores)</h3>
        <div class="table-wrap" style="margin-bottom:16px;">
          <table class="data-table">
            <thead><tr><th>Lote</th><th>Posição &amp; Casa</th><th>Dispositor (Regra de Ouro)</th><th>Fórmula</th><th>Significado</th></tr></thead>
            <tbody>
              ${pn.lotes
                .map(
                  (l) => `
                <tr>
                  <td><strong>${l.nome}</strong></td>
                  <td style="white-space:nowrap;">${l.formatado} (C.${l.house})</td>
                  <td><strong>${l.dispositor}</strong> (C.${l.dispositorCasa})<div class="muted" style="font-size:0.72rem;">${l.dispositorDignidade}</div></td>
                  <td style="font-size:0.76rem;">${l.formula}</td>
                  <td style="font-size:0.8rem;">${l.foco}</td>
                </tr>`,
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="qe-grid-2">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Dodecatemórias (Natureza Oculta do Par)</h4>
            <p style="font-size:0.83rem; margin-top:4px;">• <strong>12ª Parte do Descendente:</strong> ${pn.tecnicasOcultas.dodecatemoriaCasa7.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaCasa7.regente})</p>
            <p style="font-size:0.83rem; margin-top:5px;">• <strong>12ª Parte de Vênus:</strong> ${pn.tecnicasOcultas.dodecatemoriaVenus.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaVenus.regente})</p>
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Antiscia, Contra-Antiscia &amp; Estrelas Fixas</h4>
<<<<<<< HEAD
            ${pn.tecnicasOcultas.antiscia.length ? pn.tecnicasOcultas.antiscia.slice(0, 3).map((a) => `<p style="font-size:0.81rem; margin-top:3px;">• ${a.texto}</p>`).join("") : `<p class="muted" style="font-size:0.81rem;">Sem contatos partil de Antiscia aos pontos afetivos.</p>`}
            ${pn.tecnicasOcultas.estrelasFixas.length ? pn.tecnicasOcultas.estrelasFixas.slice(0, 3).map((s) => `<p style="font-size:0.81rem; margin-top:4px;">★ <strong>${s.estrela}</strong> ☌ ${s.ponto} (${s.orb}°): ${s.natureza}</p>`).join("") : ""}
=======
            ${
              pn.tecnicasOcultas.antiscia.length
                ? pn.tecnicasOcultas.antiscia
                    .slice(0, 3)
                    .map((a) => `<p style="font-size:0.8rem;">• ${a.texto}</p>`)
                    .join("")
                : `<p class="muted" style="font-size:0.8rem;">Sem contatos partil de Antiscia aos pontos afetivos.</p>`
            }
            ${
              pn.tecnicasOcultas.estrelasFixas.length
                ? pn.tecnicasOcultas.estrelasFixas
                    .slice(0, 3)
                    .map(
                      (s) =>
                        `<p style="font-size:0.8rem; margin-top:3px;">★ <strong>${s.estrela}</strong> ☌ ${s.ponto} (${s.orb}°): ${s.natureza}</p>`,
                    )
                    .join("")
                : ""
            }
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
          </div>
        </div>
      </section>

      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">RADAR DE ENCONTROS &amp; DATAS EXATAS (12 MESES)</span>
            <h2 class="serif-title">Movimentação Mensal &amp; Dias de Trânsito sobre Lotes</h2>
          </div>
          <span class="pill ${ct.firdaria.ativa ? "pill-ok" : ""}">Firdaria: ${ct.firdaria.maior}/${ct.firdaria.sub} · Senhor do Ano: ${ct.profeccaoAtual.senhorAno}</span>
        </div>

        <div class="guide-note module-intro-box">
          <p><strong>Firdaria:</strong> ${ct.firdaria.nota}</p>
          ${
            ct.direcoesAfetivas.length
              ? `<p style="margin-top:5px;"><strong>Direções Primárias (Naibod · próximos anos):</strong> ${ct.direcoesAfetivas
                  .slice(0, 4)
                  .map(
                    (dr) =>
                      `${dr.significador} → ${dr.promissor} (${dr.sentido}, ~${dr.anoAprox} / ${dr.idade}a)`,
                  )
                  .join(" · ")}</p>`
              : ""
          }
          ${ct.revolucaoSolarNota.length ? `<p style="margin-top:5px;"><strong>Revolução Solar:</strong> ${ct.revolucaoSolarNota.join(" ")}</p>` : ""}
        </div>

        ${buildRadarSVG(d.radar12Meses, local.selectedMonthIdx)}

<<<<<<< HEAD
        ${mesSel ? `
        <div class="guide-note" style="margin-top:14px; padding:14px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${mesSel.indiceGeral >= 65 ? "var(--success)" : mesSel.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"};">
=======
        ${
          mesSel
            ? `
        <div class="guide-note" style="margin-top:14px; padding:12px; color:var(--text-primary); border-left-color:${mesSel.indiceGeral >= 65 ? "var(--success)" : mesSel.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"};">
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <strong>${mesSel.rotuloCompleto} · Profecção Mensal Casa ${mesSel.profMensalCasa} (Reg. ${mesSel.regMensal}${mesSel.periodoMensalBR ? ` · ${mesSel.periodoMensalBR}` : ""})</strong>
            <div>
              <span class="pill">Eros/Paixão: ${mesSel.scoreEros}%</span>
              <span class="pill pill-ok">Casamento/Compromisso: ${mesSel.scoreCasamento}%</span>
            </div>
          </div>
          ${mesSel.tagJanela ? `<p style="font-size:0.83rem; margin:0 0 6px;">${mesSel.tagJanela}</p>` : ""}
          ${mesSel.motivosProf.length ? `<div style="font-size:0.8rem; color:var(--accent-strong); margin-bottom:6px;">★ ${mesSel.motivosProf.join(" · ")}</div>` : ""}
          <div style="margin-top:6px;">
<<<<<<< HEAD
            ${topGatilhos.length ? topGatilhos.map((g) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.81rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                <span><strong>${g.dataBR}</strong> — ${g.transito}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>
                <span class="pill ${g.cat === "casamento" ? "pill-ok" : ""}">${g.orb}°</span>
              </div>`).join("") : `<p class="muted" style="margin-top:4px; font-size:0.81rem;">Sem cruzamentos exatos (≤ 1°) neste mês.</p>`}
            ${extraGatilhos.length ? `
              <details style="margin-top:6px;">
                <summary style="cursor:pointer; font-size:0.78rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extraGatilhos.length} ${extraGatilhos.length === 1 ? "data exata" : "datas exatas"}</summary>
                ${extraGatilhos.map((g) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.8rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
=======
            ${
              topGatilhos.length
                ? topGatilhos
                    .map(
                      (g) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.8rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                <span><strong>${g.dataBR}</strong> — ${g.transito}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>
                <span class="pill ${g.cat === "casamento" ? "pill-ok" : ""}">${g.orb}°</span>
              </div>`,
                    )
                    .join("")
                : `<p class="muted" style="margin-top:4px; font-size:0.8rem;">Sem cruzamentos exatos (≤ 1°) neste mês.</p>`
            }
            ${
              extraGatilhos.length
                ? `
              <details style="margin-top:6px;">
                <summary style="cursor:pointer; font-size:0.77rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extraGatilhos.length} ${extraGatilhos.length === 1 ? "data exata" : "datas exatas"}</summary>
                ${extraGatilhos
                  .map(
                    (g) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.79rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                    <span><strong>${g.dataBR}</strong> — ${g.transito}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>
                    <span class="pill ${g.cat === "casamento" ? "pill-ok" : ""}">${g.orb}°</span>
                  </div>`,
                  )
                  .join("")}
              </details>`
                : ""
            }
          </div>
        </div>`
            : ""
        }

        <h3 class="qe-heading" style="margin-top:16px;">Panorama Compacto dos 12 Meses</h3>
<<<<<<< HEAD
        <div class="qe-grid-3">
          ${d.radar12Meses.map((m, i) => {
      const topD = (m.gatilhos || []).slice(0, 3);
      const extD = (m.gatilhos || []).slice(3);
      return `
              <div class="guide-note" data-rel-month="${i}" style="margin:0; padding:12px; cursor:pointer; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${m.indiceGeral >= 65 ? "var(--success)" : m.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"}; ${i === local.selectedMonthIdx ? "outline:1.5px solid var(--accent);" : ""}">
=======
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:10px;">
          ${d.radar12Meses
            .map((m, i) => {
              const topD = (m.gatilhos || []).slice(0, 3);
              const extD = (m.gatilhos || []).slice(3);
              return `
              <div class="guide-note" data-rel-month="${i}" style="margin:0; padding:10px 12px; cursor:pointer; color:var(--text-primary); border-left-color:${m.indiceGeral >= 65 ? "var(--success)" : m.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"}; ${i === local.selectedMonthIdx ? "background:var(--accent-soft);" : ""}">
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.indiceGeral >= 65 ? "pill-ok" : ""}">${m.indiceGeral}%</span>
                </div>
                <div class="muted" style="font-size:0.75rem; margin-bottom:4px;">C.${m.profMensalCasa} (${m.regMensal}${m.periodoMensalBR ? ` · ${m.periodoMensalBR}` : ""}) · Eros ${m.scoreEros}% · Casam. ${m.scoreCasamento}%</div>
                ${topD.length ? topD.map((g) => `<div style="font-size:0.78rem; margin-top:3px; padding-top:3px; border-top:1px dashed var(--border);"><strong>${g.dataBR}:</strong> ${g.transito} ${g.aspecto} ${g.alvo}</div>`).join("") : `<div class="muted" style="font-size:0.77rem;">Sem gatilhos exatos (≤ 1°).</div>`}
                ${
                  extD.length
                    ? `
                  <details style="margin-top:5px;">
                    <summary style="cursor:pointer; font-size:0.75rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extD.length} ${extD.length === 1 ? "data" : "datas"}</summary>
                    ${extD.map((g) => `<div style="font-size:0.77rem; margin-top:3px; padding-top:3px; border-top:1px dashed var(--border);"><strong>${g.dataBR}:</strong> ${g.transito} ${g.aspecto} ${g.alvo}</div>`).join("")}
                  </details>`
                    : ""
                }
              </div>`;
<<<<<<< HEAD
    }).join("")}
=======
            })
            .join("")}
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        </div>
      </section>`;
  }

<<<<<<< HEAD
  /* ==========================================================================
     SUB-ABA 3: COMPARAR DOIS MAPAS (SINASTRIA & SINCRONIA)
     ========================================================================== */
  function renderSinastriaHTML() {
    const outros = local.mapas.filter((m) => m.id !== local.mapaId);
    if (!outros.length) {
      return `<section class="card col-12"><p class="muted">Cadastre pelo menos mais um mapa natal para usar o Comparador de Sinastria e Sincronia de Encontros.</p></section>`;
=======
  function renderSinastriaHTML() {
    const outros = local.mapas.filter((m) => m.id !== local.mapaId);
    if (!outros.length) {
      return `<section class="card col-12"><p class="muted">Registe pelo menos mais um mapa natal para usar o Comparador de Sinastria e Sincronia de Encontros.</p></section>`;
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
    }

    const d = local.sinDados;
    const resEst = d?.ressonanciaEstrutural;

    return `
      <section class="card col-12">
        <div class="form-grid" style="align-items:end; grid-template-columns:repeat(3, minmax(0,1fr));">
          <div class="field">
            <label>Mapa A (Ativo)</label>
            <input type="text" value="${local.mapa?.nome || ""}" disabled />
          </div>
          <div class="field">
            <label for="rel-select-other">Mapa B (Comparar com)</label>
            <select id="rel-select-other">
              ${outros.map((m) => `<option value="${m.id}" ${m.id === local.otherId ? "selected" : ""}>${m.nome} (${m.dataNascimento})</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <button type="button" class="btn btn-primary" id="btn-rel-calc-sinastria">⚖ Calcular Sinastria &amp; Sincronia</button>
          </div>
        </div>
      </section>

      ${
        d
          ? `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO A · TESTE DE VÍNCULO &amp; RESSONÂNCIA DE PONTOS / LOTES</span>
              <h2 class="serif-title">Termômetro de Vínculo Tradicional: ${d.mapaA.nome} × ${d.mapaB.nome}</h2>
            </div>
            <span class="pill pill-ok" style="font-size:0.95rem;">${d.termometro.score}% · ${d.termometro.classificacao}</span>
          </div>

<<<<<<< HEAD
          ${d.sinteseSinastriaUnificada ? `
            <div class="interp-item" style="margin-bottom:14px;">
              <strong>Síntese Integrada da Sinastria &amp; Convergência</strong>
              <p style="margin-top:4px; color:var(--text-primary);">${d.sinteseSinastriaUnificada}</p>
            </div>` : ""}

          ${d.introducaoSinastria ? `
=======
          ${
            d.introducaoSinastria
              ? `
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
            <div class="qe-grid-2" style="margin-bottom:12px;">
              <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px;">
                <strong>Método Clássico &amp; Referências (Al-Muwāfaqa):</strong> ${d.introducaoSinastria.metodo}
              </div>
              <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px;">
                <strong>Leitura Estrutural do Par:</strong> ${d.introducaoSinastria.resumoPar}
                <div class="muted" style="font-size:0.78rem; margin-top:4px;">${d.introducaoSinastria.criterioRessonancia}</div>
              </div>
            </div>`
              : ""
          }

          <div style="height:12px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; border:1px solid var(--border); margin-bottom:12px;">
            <div style="width:${d.termometro.score}%; height:100%; background:${d.termometro.score >= 70 ? "var(--success)" : d.termometro.score >= 50 ? "var(--accent)" : "var(--danger)"};"></div>
          </div>

          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; background:var(--bg-elevated); padding:12px; border-radius:10px;">
            <strong>Temperamento &amp; Seita:</strong> ${d.mapaA.nome} (${d.mapaA.temperamento} · ${d.mapaA.seita}) × ${d.mapaB.nome} (${d.mapaB.temperamento} · ${d.mapaB.seita}). ${d.termometro.temperamentoNota}
            ${d.sizigias ? `<div style="margin-top:6px;"><strong>Sizígia Pré-Natal (SAN):</strong> ${d.mapaA.nome}: ${d.sizigias.a.tipo} em <strong>${d.sizigias.a.formatado}</strong> (${d.sizigias.a.dataBR}) · ${d.mapaB.nome}: ${d.sizigias.b.tipo} em <strong>${d.sizigias.b.formatado}</strong> (${d.sizigias.b.dataBR}).</div>` : ""}
            ${d.sincroniaRevolucaoSolar.length ? `<div style="margin-top:6px;"><strong>Revoluções Solares:</strong> ${d.sincroniaRevolucaoSolar.join(" ")}</div>` : ""}
          </div>

<<<<<<< HEAD
          ${d.distribuicoesSync || d.deceniosSync || (d.estrelasCompartilhadas && d.estrelasCompartilhadas.length) ? `
            <div class="qe-grid-3" style="margin-bottom:14px;">
              ${d.distribuicoesSync ? `
                <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px; border-left-color:${d.distribuicoesSync.mesmoDivisor || d.distribuicoesSync.ambosBeneficos ? "var(--success)" : "var(--accent)"};">
                  <strong>Distribuições / Divisores (Termos Egípcios):</strong> ${d.distribuicoesSync.nota}
                </div>` : ""}
              ${d.deceniosSync ? `
                <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px; border-left-color:${d.deceniosSync.destaque ? "var(--success)" : "var(--accent)"};">
                  <strong>Decênios (Aphesis · Vettius Valens):</strong> ${d.deceniosSync.nota}
                </div>` : ""}
              <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px;">
                <strong>Estrelas Fixas Compartilhadas (≤ 1°):</strong>
                ${(d.estrelasCompartilhadas || []).length
            ? d.estrelasCompartilhadas.map((st) => `<div style="font-size:0.8rem; margin-top:3px;">★ <strong>${st.estrela}</strong> (${st.natureza}): ${d.mapaA.nome} [${st.emA}] × ${d.mapaB.nome} [${st.emB}]</div>`).join("")
            : `<span class="muted"> Nenhuma estrela fixa compartilhada em conjunção partil (≤ 1°) entre os pontos pessoais.</span>`}
=======
          ${
            d.distribuicoesSync ||
            d.deceniosSync ||
            (d.estrelasCompartilhadas && d.estrelasCompartilhadas.length)
              ? `
            <div class="qe-grid-3" style="margin-bottom:12px;">
              ${
                d.distribuicoesSync
                  ? `
                <div class="guide-note" style="color:var(--text-primary); margin:0; border-left-color:${d.distribuicoesSync.mesmoDivisor || d.distribuicoesSync.ambosBeneficos ? "var(--success)" : "var(--accent)"};">
                  <strong>Distribuições / Divisores (Termos Egípcios):</strong> ${d.distribuicoesSync.nota}
                </div>`
                  : ""
              }
              ${
                d.deceniosSync
                  ? `
                <div class="guide-note" style="color:var(--text-primary); margin:0; border-left-color:${d.deceniosSync.destaque ? "var(--success)" : "var(--accent)"};">
                  <strong>Decênios (Aphesis · Vettius Valens):</strong> ${d.deceniosSync.nota}
                </div>`
                  : ""
              }
              <div class="guide-note" style="color:var(--text-primary); margin:0;">
                <strong>Estrelas Fixas Compartilhadas (≤ 1°):</strong>
                ${
                  (d.estrelasCompartilhadas || []).length
                    ? d.estrelasCompartilhadas
                        .map(
                          (st) =>
                            `<div style="font-size:0.8rem; margin-top:3px;">★ <strong>${st.estrela}</strong> (${st.natureza}): ${d.mapaA.nome} [${st.emA}] × ${d.mapaB.nome} [${st.emB}]</div>`,
                        )
                        .join("")
                    : `<span class="muted"> Nenhuma estrela fixa compartilhada em conjunção partil (≤ 1°) entre os pontos pessoais.</span>`
                }
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
              </div>
            </div>`
              : ""
          }

          <div class="interp-list" style="margin-bottom:16px;">
            ${d.termometro.testemunhos.length ? d.termometro.testemunhos.map((t) => `
              <div class="aspect-row" style="align-items:flex-start;">
                <div>
                  <span class="pill">${t.categoria}</span> <strong>${t.titulo}</strong>
                  <div class="muted" style="font-size:0.79rem; margin-top:2px;">${t.detalhe}</div>
                </div>
                <span class="pill pill-ok">${t.peso}</span>
              </div>`).join("") : `<p class="muted">Sem cruzamentos estreitos de eixo 1–7, lotes ou recepção mútua.</p>`}
          </div>

          <h3 class="qe-heading">Ressonância Direta: Mesmos Graus, Signos e Lotes (${resEst?.totalRessonancias || 0})</h3>
          <div class="table-wrap card-scroll" style="max-height:290px;">
            <table class="data-table">
              <thead><tr><th>Tipo de Ressonância</th><th>${d.mapaA.nome}</th><th>${d.mapaB.nome}</th><th>Orbe</th><th>Efeito em Trânsitos</th></tr></thead>
              <tbody>
                ${
                  (resEst?.conexoesSimultaneas || []).length
                    ? resEst.conexoesSimultaneas
                        .map(
                          (r) => `
                  <tr>
                    <td><span class="pill ${r.prioridade === 1 ? "pill-ok" : ""}">${r.tipoConexao}</span></td>
                    <td style="font-size:0.8rem;"><strong>${r.pontoA}</strong></td>
                    <td style="font-size:0.8rem;"><strong>${r.pontoB}</strong></td>
                    <td>${r.orb}°</td>
                    <td style="font-size:0.78rem;">${r.significado}</td>
                  </tr>`,
                        )
                        .join("")
                    : `<tr><td colspan="5" class="muted">Sem ressonâncias exatas de grau ou lotes no mesmo signo.</td></tr>`
                }
              </tbody>
            </table>
          </div>

          <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
            <h3 class="qe-heading" style="margin:0 0 4px;">Sobreposições Ocultas (&lt; 1°): Dodecatemórias 12x, Valens 13x &amp; Espelhos (${(d.sobreposicoesOcultas || []).length})</h3>
            <p class="muted" style="font-size:0.77rem; margin:0 0 8px;">Conexões sutis por 12ª Parte, 13ª Parte de Vettius Valens, Antiscia e Contra-Antiscia abaixo de 1° (complementares, não alteram o Termômetro).</p>
            <div class="table-wrap card-scroll" style="max-height:260px;">
              <table class="data-table">
                <thead><tr><th>Método</th><th>Ponto Derivado</th><th>Ponto Natal Alvo</th><th>Orbe</th></tr></thead>
                <tbody>
                  ${
                    (d.sobreposicoesOcultas || []).length
                      ? d.sobreposicoesOcultas
                          .map(
                            (ov) => `
                    <tr>
                      <td><span class="pill ${ov.orb <= 0.35 ? "pill-ok" : ""}">${ov.metodo}</span></td>
                      <td style="font-size:0.79rem;"><strong>${ov.origem}</strong></td>
                      <td style="font-size:0.79rem;"><strong>${ov.alvo}</strong></td>
                      <td>${ov.orb}°</td>
                    </tr>`,
                          )
                          .join("")
                      : `<tr><td colspan="4" class="muted">Nenhuma sobreposição oculta abaixo de 1°.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>

          ${(() => {
<<<<<<< HEAD
          const anoAtual = new Date().getFullYear();
          const listaHist = (d.contatosHistoricos || []).filter((item) => {
            if (local.histTipoFiltro !== "todos" && item.tipo !== local.histTipoFiltro) return false;
            if (local.histJanelaFiltro === "passado") return item.ano < anoAtual;
            if (local.histJanelaFiltro === "proximo") return item.ano >= anoAtual - 2 && item.ano <= anoAtual + 4;
            if (local.histJanelaFiltro === "futuro") return item.ano > anoAtual;
            return true;
          });
          return `
=======
            const anoAtual = new Date().getFullYear();
            const listaHist = (d.contatosHistoricos || []).filter((item) => {
              if (
                local.histTipoFiltro !== "todos" &&
                item.tipo !== local.histTipoFiltro
              )
                return false;
              if (local.histJanelaFiltro === "passado")
                return item.ano < anoAtual;
              if (local.histJanelaFiltro === "proximo")
                return item.ano >= anoAtual - 2 && item.ano <= anoAtual + 4;
              if (local.histJanelaFiltro === "futuro")
                return item.ano > anoAtual;
              return true;
            });
            return `
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
              <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                  <div>
                    <h3 class="qe-heading" style="margin:0;">Encontros na História: Pontos que se Tocam no Tempo (${listaHist.length})</h3>
                    <div class="muted" style="font-size:0.77rem;">Mês exato, janela de dias ativos e interpretação tradicional de cada encontro</div>
                  </div>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    ${[
<<<<<<< HEAD
              ["passado", "Passado"],
              ["proximo", `Atual (${anoAtual - 2}–${anoAtual + 4})`],
              ["futuro", "Futuro"],
              ["todos", "Vida Inteira"]
            ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.histJanelaFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-hwin="${k}">${lbl}</button>`).join("")}
=======
                      ["passado", "Passado"],
                      ["proximo", `Atual (${anoAtual - 2}–${anoAtual + 4})`],
                      ["futuro", "Futuro"],
                      ["todos", "Vida Inteira"],
                    ]
                      .map(
                        ([k, lbl]) =>
                          `<button type="button" class="btn btn-sm ${local.histJanelaFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-hwin="${k}">${lbl}</button>`,
                      )
                      .join("")}
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                  </div>
                </div>

                <div class="guide-note" style="color:var(--text-primary); margin-bottom:10px; font-size:0.8rem;">
                  <strong>Como ler esta linha do tempo:</strong>
                  <div style="margin-top:3px;">• <strong>Pontos Idênticos (A × B):</strong> Momento raro em que o mesmo ponto de ambos converge no mesmo grau por direção direta/conversa (janela de 60 dias).</div>
                  <div style="margin-top:2px;">• <strong>Direções Primárias Cruzadas (Naibod):</strong> Quando um ponto dirigido de um mapa (~1°/ano) atinge o grau natal de um ponto afetivo do outro.</div>
                  <div style="margin-top:2px;">• <strong>Profecções Coincidentes:</strong> Intervalo de dias entre aniversários em que ambos partilham o mesmo Senhor do Ano ou ativam mutuamente a Casa 7 e o Lote do Casamento.</div>
                </div>

                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:10px;">
                  ${[
<<<<<<< HEAD
              ["todos", "Todos os Contatos"],
              ["encontro_identico", "Pontos Idênticos (A × B)"],
              ["direcao_cruzada", "Direções Primárias Cruzadas"],
              ["profeccao_coincidente", "Profecções Coincidentes"]
            ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.histTipoFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-htipo="${k}">${lbl}</button>`).join("")}
=======
                    ["todos", "Todos os Contatos"],
                    ["encontro_identico", "Pontos Idênticos (A × B)"],
                    ["direcao_cruzada", "Direções Primárias Cruzadas"],
                    ["profeccao_coincidente", "Profecções Coincidentes"],
                  ]
                    .map(
                      ([k, lbl]) =>
                        `<button type="button" class="btn btn-sm ${local.histTipoFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-htipo="${k}">${lbl}</button>`,
                    )
                    .join("")}
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                </div>

                <div class="table-wrap card-scroll" style="max-height:360px;">
                  <table class="data-table">
                    <thead><tr><th>Mês &amp; Período (Dias)</th><th>Mecanismo &amp; Idades</th><th>Contato &amp; Significado</th></tr></thead>
                    <tbody>
                      ${
                        listaHist.length
                          ? listaHist
                              .slice(0, 40)
                              .map(
                                (ev) => `
                        <tr style="${Math.abs(ev.ano - anoAtual) <= 1 ? "background:var(--accent-soft);" : ""}">
                          <td style="min-width:175px;">
                            <strong>${ev.mesAno || ev.ano}</strong>
                            <div class="muted" style="font-size:0.74rem; margin-top:2px;">${ev.periodoDias || "—"}</div>
                          </td>
                          <td style="min-width:150px;">
                            <span class="pill ${ev.tipo === "encontro_identico" ? "pill-ok" : ""}">${ev.badge}</span>
                            <div class="muted" style="font-size:0.74rem; margin-top:3px;">${ev.idades}</div>
                          </td>
                          <td style="font-size:0.8rem;">
                            <strong>${ev.titulo}</strong>
                            <div class="muted" style="font-size:0.75rem; margin-top:2px;">${ev.detalhe}</div>
                            ${ev.significado ? `<div style="font-size:0.78rem; margin-top:4px; color:var(--text-primary);"><em>Significado:</em> ${ev.significado}</div>` : ""}
                          </td>
                        </tr>`,
                              )
                              .join("")
                          : `<tr><td colspan="3" class="muted">Nenhum contato histórico encontrado para este filtro.</td></tr>`
                      }
                    </tbody>
                  </table>
                </div>
              </div>`;
<<<<<<< HEAD
        })()}
=======
          })()}
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO B · SINCRONIA DE CRONOCRATORES &amp; TRÂNSITOS SIMULTÂNEOS</span>
              <h2 class="serif-title">Calendário de Convergência (Próximos 12 Meses)</h2>
            </div>
          </div>

<<<<<<< HEAD
          ${d.ingressoAries ? `
            <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; background:var(--bg-elevated); padding:12px; border-radius:10px; border-left-color:${(d.ingressoAries.ativacoes || []).length ? "var(--success)" : "var(--accent)"};">
              <strong>Revolução do Ano do Mundo — Ingresso de Áries ${d.ingressoAries.ano} (Taḥwīl Sinī al-ʿĀlam):</strong>
              ${d.ingressoAries.dataBR} às ${d.ingressoAries.horaBR} · ASC <strong>${d.ingressoAries.ascFormatado}</strong> · DSC <strong>${d.ingressoAries.dscFormatado}</strong> · MC <strong>${d.ingressoAries.mcFormatado}</strong>.
              ${(d.ingressoAries.ativacoes || []).length
            ? `<div style="margin-top:4px; color:var(--accent-strong);">★ <strong>Ativações no Casal:</strong> ${d.ingressoAries.ativacoes.join(" · ")}</div>`
            : `<div class="muted" style="font-size:0.78rem; margin-top:3px;">Sem conjunção estreita (≤ 3°) dos ângulos do Ingresso de Áries aos ângulos ou lotes do casal neste ano.</div>`}
            </div>` : ""}

          ${d.notaGatilhoDiario ? `<p class="muted" style="font-size:0.82rem; margin-bottom:10px;">${d.notaGatilhoDiario}</p>` : ""}
          <div class="qe-grid-3">
            ${d.calendarioConvergencia.map((m) => {
              const topDatas = (m.datasExatas || []).slice(0, 3);
              const extraDatas = (m.datasExatas || []).slice(3);
              return `
              <div class="guide-note" style="margin:0; padding:12px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${m.syncScore >= 70 ? "var(--success)" : m.syncScore >= 45 ? "var(--accent)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; flex-wrap:wrap;">
=======
          ${
            d.ingressoAries
              ? `
            <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; border-left-color:${(d.ingressoAries.ativacoes || []).length ? "var(--success)" : "var(--accent)"};">
              <strong>Revolução do Ano do Mundo — Ingresso de Áries ${d.ingressoAries.ano} (Taḥwīl Sinī al-ʿĀlam):</strong>
              ${d.ingressoAries.dataBR} às ${d.ingressoAries.horaBR} · ASC <strong>${d.ingressoAries.ascFormatado}</strong> · DSC <strong>${d.ingressoAries.dscFormatado}</strong> · MC <strong>${d.ingressoAries.mcFormatado}</strong>.
              ${
                (d.ingressoAries.ativacoes || []).length
                  ? `<div style="margin-top:4px; color:var(--accent-strong);">★ <strong>Ativações no Casal:</strong> ${d.ingressoAries.ativacoes.join(" · ")}</div>`
                  : `<div class="muted" style="font-size:0.78rem; margin-top:3px;">Sem conjunção estreita (≤ 3°) dos ângulos do Ingresso de Áries aos ângulos ou lotes do casal neste ano.</div>`
              }
            </div>`
              : ""
          }

          ${d.notaGatilhoDiario ? `<p class="muted" style="font-size:0.82rem; margin-bottom:10px;">${d.notaGatilhoDiario}</p>` : ""}
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:12px;">
            ${d.calendarioConvergencia
              .map((m) => {
                const topDatas = (m.datasExatas || []).slice(0, 3);
                const extraDatas = (m.datasExatas || []).slice(3);
                return `
              <div class="guide-note" style="margin:0; padding:12px; color:var(--text-primary); border-left-color:${m.syncScore >= 70 ? "var(--success)" : m.syncScore >= 45 ? "var(--accent)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.syncScore >= 70 ? "pill-ok" : ""}">${m.syncScore}% · ${m.statusTiming}</span>
                </div>
                <div class="muted" style="font-size:0.75rem; margin-bottom:6px;">
                  <div><strong>${d.mapaA.nome}:</strong> ${m.profA}</div>
                  <div><strong>${d.mapaB.nome}:</strong> ${m.profB}</div>
                  ${m.revLunarA ? `<div><strong>Rev. Lunar ${d.mapaA.nome}:</strong> ${m.revLunarA}</div>` : ""}
                  ${m.revLunarB ? `<div><strong>Rev. Lunar ${d.mapaB.nome}:</strong> ${m.revLunarB}</div>` : ""}
                </div>
<<<<<<< HEAD
                ${(m.eventosEmComum || []).slice(0, 3).map((ev) => `<div style="font-size:0.78rem; color:var(--accent-strong); margin-bottom:3px;">★ ${ev}</div>`).join("")}
                ${topDatas.length ? topDatas.map((dt) => `
                  <div style="font-size:0.79rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
=======
                ${(m.eventosEmComum || [])
                  .slice(0, 3)
                  .map(
                    (ev) =>
                      `<div style="font-size:0.79rem; color:var(--accent-strong); margin-bottom:3px;">★ ${ev}</div>`,
                  )
                  .join("")}
                ${
                  topDatas.length
                    ? topDatas
                        .map(
                          (dt) => `
                  <div style="font-size:0.8rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                    <strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}
                  </div>`,
                        )
                        .join("")
                    : `<p class="muted" style="font-size:0.78rem; margin-top:4px;">Sem gatilhos diários simultâneos (≤ 1°) neste mês.</p>`
                }
                ${
                  extraDatas.length
                    ? `
                  <details style="margin-top:6px;">
                    <summary style="cursor:pointer; font-size:0.77rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extraDatas.length} ${extraDatas.length === 1 ? "data exata" : "datas exatas"}</summary>
<<<<<<< HEAD
                    ${extraDatas.map((dt) => `
                      <div style="font-size:0.78rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                        <strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}
                      </div>`).join("")}
                  </details>` : ""}
                ${(m.profeccoesDiarias || []).length ? (() => {
                  const destaques = m.profeccoesDiarias.filter((p) => p.destaque);
                  return `
=======
                    ${extraDatas
                      .map(
                        (dt) => `
                      <div style="font-size:0.79rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                        <strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}
                      </div>`,
                      )
                      .join("")}
                  </details>`
                    : ""
                }
                ${
                  (m.profeccoesDiarias || []).length
                    ? (() => {
                        const destaques = m.profeccoesDiarias.filter(
                          (p) => p.destaque,
                        );
                        return `
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
                    <details style="margin-top:6px;">
                      <summary style="cursor:pointer; font-size:0.77rem; color:var(--accent-strong); font-weight:600;">
                        ⏱ Profecções Diárias (60h) — ${destaques.length} ${destaques.length === 1 ? "janela de destaque" : "janelas de destaque"}
                      </summary>
                      <div class="table-wrap" style="margin-top:6px; max-height:240px; overflow:auto;">
                        <table class="data-table" style="font-size:0.74rem;">
                          <thead>
                            <tr>
                              <th>Intervalo</th>
                              <th>${d.mapaA.nome}</th>
                              <th>${d.mapaB.nome}</th>
                              <th>Destaque</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${m.profeccoesDiarias
                              .map(
                                (p) => `
                              <tr style="${p.destaque ? "background:var(--accent-soft);" : ""}">
                                <td style="white-space:nowrap;"><strong>${p.intervalo}</strong></td>
                                <td>${p.a}</td>
                                <td>${p.b}</td>
                                <td>${p.sinergia}</td>
                              </tr>`,
                              )
                              .join("")}
                          </tbody>
                        </table>
                      </div>
                    </details>`;
<<<<<<< HEAD
                })() : ""}
              </div>`;
            }).join("")}
=======
                      })()
                    : ""
                }
              </div>`;
              })
              .join("")}
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
          </div>
        </section>`
          : `<section class="card col-12"><p class="muted">Selecione o segundo mapa acima e clique em <strong>Calcular Sinastria &amp; Sincronia</strong>.</p></section>`
      }
    `;
  }

  function draw() {
    if (!local.container) return;
    local.container.innerHTML = `
      <div id="relacionamentos-root" style="display:contents;">
        ${window.GuiasAbasUI?.buildGuideHTML("relacionamentos") || ""}
        <section class="card col-12" style="padding:14px 20px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
            <div class="subtabs">
              <button type="button" class="btn btn-sm ${local.subMode === "direcoes_romance" ? "btn-primary" : "btn-ghost"}" data-rel-mode="direcoes_romance">Direções no Tempo para Romance</button>
              <button type="button" class="btn btn-sm ${local.subMode === "radar" ? "btn-primary" : "btn-ghost"}" data-rel-mode="radar">Radar de Encontros &amp; Promessa Natal</button>
              <button type="button" class="btn btn-sm ${local.subMode === "sinastria" ? "btn-primary" : "btn-ghost"}" data-rel-mode="sinastria">Comparar Dois Mapas (Sinastria)</button>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <label for="rel-data-ref" style="font-size:0.8rem;">Data de referência:</label>
              <input type="date" id="rel-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.82rem;" />
              <button type="button" class="btn btn-sm btn-ghost" id="btn-rel-atualizar-data">Atualizar</button>
            </div>
          </div>
        </section>

<<<<<<< HEAD
        ${local.loading
        ? `<section class="card col-12"><p class="muted">Calculando Direções no Tempo, Lotes, Liberação Zodiacal de Eros, Revolução Solar e sincronias...</p></section>`
        : (local.subMode === "direcoes_romance"
          ? renderDirecoesRomanceHTML()
          : local.subMode === "radar"
            ? renderRadarIndividualHTML()
            : renderSinastriaHTML())}
=======
        ${
          local.loading
            ? `<section class="card col-12"><p class="muted">A calcular histórico biográfico, lotes, profecções e sincronias temporais...</p></section>`
            : local.subMode === "historico"
              ? renderHistoricoHTML()
              : local.subMode === "radar"
                ? renderRadarIndividualHTML()
                : renderSinastriaHTML()
        }
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
      </div>`;
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (!e.target.closest("#relacionamentos-root")) return;
<<<<<<< HEAD
      if (e.target.id === "rel-select-other") {
        local.otherId = e.target.value;
      } else if (e.target.id === "rel-data-ref") {
        local.dataRef = e.target.value;
      }
=======
      if (e.target.id === "rel-select-other") local.otherId = e.target.value;
      else if (e.target.id === "rel-data-ref") local.dataRef = e.target.value;
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#relacionamentos-root")) return;
      if (e.target.closest("details") || e.target.closest("summary")) return;

      const modeBtn = e.target.closest("[data-rel-mode]");
      if (modeBtn) {
        local.subMode = modeBtn.dataset.relMode;
<<<<<<< HEAD
        if (local.subMode === "sinastria" && !local.sinDados && local.otherId) carregarSinastria();
=======
        if (local.subMode === "sinastria" && !local.sinDados && local.otherId)
          carregarSinastria();
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        else draw();
        return;
      }

<<<<<<< HEAD
      const scopeBtn = e.target.closest("[data-rom-scope]");
      if (scopeBtn) {
        local.romanceScope = scopeBtn.dataset.romScope;
        if (local.romanceScope === "comparar" && !local.sinDados && local.otherId) carregarSinastria();
        else draw();
=======
      const bioBtn = e.target.closest("[data-bio-filter]");
      if (bioBtn) {
        local.bioFilter = bioBtn.dataset.bioFilter;
        draw();
        return;
      }

      const ageEl = e.target.closest("[data-rel-age]");
      if (ageEl) {
        local.selectedAge = Number(ageEl.dataset.relAge);
        draw();
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        return;
      }

      const hWinBtn = e.target.closest("[data-sin-hwin]");
      if (hWinBtn) {
        local.histJanelaFiltro = hWinBtn.dataset.sinHwin;
        draw();
        return;
      }

      const hTipoBtn = e.target.closest("[data-sin-htipo]");
      if (hTipoBtn) {
        local.histTipoFiltro = hTipoBtn.dataset.sinHtipo;
        draw();
        return;
      }

      if (e.target.id === "btn-rel-atualizar-data") {
<<<<<<< HEAD
        if (local.subMode === "sinastria" || (local.subMode === "direcoes_romance" && local.romanceScope === "comparar")) {
          carregarIndividual();
          carregarSinastria();
        } else {
          carregarIndividual();
        }
=======
        if (local.subMode === "sinastria") carregarSinastria();
        else carregarIndividual();
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
        return;
      }

      if (e.target.id === "btn-rel-calc-sinastria") {
        carregarSinastria();
        return;
      }

      const mBar = e.target.closest("[data-rel-month]");
      if (mBar) {
        local.selectedMonthIdx = Number(mBar.dataset.relMonth);
        draw();
      }
    });
  }

  function render(container, mapa, mapas = []) {
    bindOnce();
    local.container = container;
    local.mapas = mapas;
    const trocou = local.mapaId !== mapa.id;
    local.mapaId = mapa.id;
    local.mapa = mapa;
    const outros = mapas.filter((m) => m.id !== mapa.id);
<<<<<<< HEAD
    if (!local.otherId || local.otherId === mapa.id || !outros.some((m) => m.id === local.otherId)) {
=======
    if (
      !local.otherId ||
      local.otherId === mapa.id ||
      !outros.some((m) => m.id === local.otherId)
    ) {
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
      local.otherId = outros[0]?.id || null;
    }
    if (trocou || !local.indDados) {
      local.indDados = null;
      local.sinDados = null;
      carregarIndividual();
    } else {
      draw();
    }
  }

  return { render };
<<<<<<< HEAD
})();
=======
})();
>>>>>>> ac36f1f2fa9684a0f2fba57338c3e870fba73466
