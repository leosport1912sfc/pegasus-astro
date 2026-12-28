window.RelacionamentosUI = (() => {
    const local = {
        mapaId: null,
        mapa: null,
        mapas: [],
        otherId: null,
        subMode: "direcoes_romance", // direcoes_romance | radar | sinastria
        romanceScope: "individual", // individual | comparar
        dataRef: new Date().toISOString().slice(0, 10),
        indDados: null,
        sinDados: null,
        rlA: null,
        rlB: null,
        rlCacheKey: "",
        selectedMonthIdx: 0,
        loading: false,
        container: null,
        bound: false,
        histTipoFiltro: "todos",
        histJanelaFiltro: "proximo"
    };

    async function carregarIndividual() {
        if (!local.mapaId) return;
        local.loading = true;
        draw();
        try {
            const res = await fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/relacionamentos?data=${encodeURIComponent(local.dataRef)}`);
            local.indDados = res.ok ? await res.json() : null;
            local.selectedMonthIdx = 0;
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
                console.error("[RelacionamentosUI] Falha HTTP no Teste de Vínculo:", res.status, errText);
                local.sinDados = null;
            } else {
                local.sinDados = await res.json();
            }
        } catch (err) {
            console.error("[RelacionamentosUI] Erro no Teste de Vínculo:", err);
            local.sinDados = null;
        }
        local.loading = false;
        draw();
    }

    function buildRadarSVG(radar = [], selectedIdx = 0) {
        if (!radar.length) return "";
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
        <g data-rel-month="${i}" style="cursor:pointer;">
          <rect x="${(padL + i * slotW + 2).toFixed(1)}" y="${padT - 6}" width="${(slotW - 4).toFixed(1)}" height="${plotH + 30}" rx="6" fill="${isSel ? "var(--accent-soft)" : "transparent"}" />
          <rect x="${(cx - barW - 2).toFixed(1)}" y="${(padT + plotH - hEros).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hEros).toFixed(1)}" rx="3" fill="#e11d48" />
          <rect x="${(cx + 2).toFixed(1)}" y="${(padT + plotH - hCas).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hCas).toFixed(1)}" rx="3" fill="#c99b42" />
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="9.5" font-weight="${isSel ? "700" : "500"}" fill="var(--text-primary)">${m.rotuloCurto}</text>
        </g>`;
        }).join("");

        return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Radar de Movimentação Afetiva">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.78rem; margin-top:6px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#e11d48; margin-right:5px;"></span>Paixão / Eros (química, paquera e encontros)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#c99b42; margin-right:5px;"></span>Casamento (definição, estabilidade e compromisso)</span>
        <span class="muted">(Clique em qualquer mês para inspecionar os dias exatos)</span>
      </div>`;
    }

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
      </section>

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
            </tbody>
          </table>
        </div>
      </section>

      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 3 · AL-BĪRŪNĪ &amp; ʿUMAR AL-ṬABARĪ · ASCENSÃO OBLÍQUA (NAIBOD)</span>
            <h2 class="serif-title">Distribuição (Tasyīr) dos Lotes &amp; Regentes dos Termos Egípcios</h2>
          </div>
        </div>

        <div class="guide-note module-intro-box">
          <strong>Fundamento e Método:</strong> ${t3.introducao}
          <div style="margin-top:4px; font-size:0.8rem;"><em>Na prática:</em> o <strong>Divisor (Termo Egípcio)</strong> é o planeta que dá o "clima" de fundo da sua vida afetiva durante aquela faixa de anos; quando o termo troca, muda também o tipo de experiência amorosa.</div>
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
          <div style="margin-top:4px; font-size:0.8rem;"><em>Legenda rápida:</em> <strong>★ Pico</strong> = fase de maior movimento e visibilidade afetiva (a Casa 10 da Fortuna marca o <em>Pico Máximo / Culminação</em>) · <strong>⚡ Afrouxamento do Vínculo (LB)</strong> = ponto de virada de capítulo na história amorosa.</div>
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

        const tasyirBilateral = [
            ...(t3A.contatos || []).map((c) => ({ ...c, mapaNome: nA, badgeMapa: "Mapa A" })),
            ...(t3B.contatos || []).map((c) => ({ ...c, mapaNome: nB, badgeMapa: "Mapa B" }))
        ].sort((x, y) => (x.anoAprox - y.anoAprox) || (x.idade - y.idade));

        const valensMapA = new Map((t2A.ciclo12Anos || []).map((y) => [Number(String(y.periodo).slice(0, 4)), y]));
        const valensMapB = new Map((t2B.ciclo12Anos || []).map((y) => [Number(String(y.periodo).slice(0, 4)), y]));
        const anosValens = [...new Set([...valensMapA.keys(), ...valensMapB.keys()])].sort((a, b) => a - b);

        return `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">LEITURA COMPARATIVA INTEGRADA · ${nA.toUpperCase()} (${drA.mapa.idadeAtual}A · ${drA.mapa.seita.toUpperCase()}) × ${nB.toUpperCase()} (${drB.mapa.idadeAtual}A · ${drB.mapa.seita.toUpperCase()})</span>
            <h2 class="serif-title">Síntese Comparativa Unificada das 5 Técnicas no Momento Atual</h2>
          </div>
          <span class="pill pill-ok">Teste de Vínculo: ${sin.termometro.score}% · ${sin.termometro.classificacao}</span>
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

      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">TÉCNICA 3 COMPARATIVA · AL-BĪRŪNĪ &amp; ʿUMAR AL-ṬABARĪ · ASCENSÃO OBLÍQUA</span>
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
            <label for="rel-mapa-a-ativo">Mapa A (Ativo)</label>
            <input type="text" id="rel-mapa-a-ativo" name="relMapaAAtivo" value="${local.mapa?.nome || ""}" disabled />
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
              ${pn.lotes.map((l) => `
                <tr>
                  <td><strong>${l.nome}</strong></td>
                  <td style="white-space:nowrap;">${l.formatado} (C.${l.house})</td>
                  <td><strong>${l.dispositor}</strong> (C.${l.dispositorCasa})<div class="muted" style="font-size:0.72rem;">${l.dispositorDignidade}</div></td>
                  <td style="font-size:0.76rem;">${l.formula}</td>
                  <td style="font-size:0.8rem;">${l.foco}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="qe-grid-2">
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Dodecatemórias (Natureza Oculta do Par)</h4>
            <p class="muted" style="font-size:0.76rem; margin-top:2px;">Revelam nuances discretas e traços íntimos do parceiro que ficam nas entrelinhas do signo principal.</p>
            <p style="font-size:0.83rem; margin-top:4px;">• <strong>12ª Parte do Descendente:</strong> ${pn.tecnicasOcultas.dodecatemoriaCasa7.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaCasa7.regente})</p>
            <p style="font-size:0.83rem; margin-top:5px;">• <strong>12ª Parte de Vênus:</strong> ${pn.tecnicasOcultas.dodecatemoriaVenus.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaVenus.regente})</p>
          </div>
          <div class="qe-card" style="background:var(--bg-elevated);">
            <h4>Antiscia, Contra-Antiscia &amp; Estrelas Fixas</h4>
            <p class="muted" style="font-size:0.76rem; margin-top:2px;">Antiscia indica afinidades de bastidores por simetria de luz solar; Estrelas Fixas marcam contatos de forte destaque simbólico.</p>
            ${pn.tecnicasOcultas.antiscia.length ? pn.tecnicasOcultas.antiscia.slice(0, 3).map((a) => `<p style="font-size:0.81rem; margin-top:3px;">• ${a.texto}</p>`).join("") : `<p class="muted" style="font-size:0.81rem;">Sem contatos partil de Antiscia aos pontos afetivos.</p>`}
            ${pn.tecnicasOcultas.estrelasFixas.length ? pn.tecnicasOcultas.estrelasFixas.slice(0, 3).map((s) => `<p style="font-size:0.81rem; margin-top:4px;">★ <strong>${s.estrela}</strong> ☌ ${s.ponto} (${s.orb}°): ${s.natureza}</p>`).join("") : ""}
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
          ${ct.direcoesAfetivas.length ? `<p style="margin-top:5px;"><strong>Direções Primárias (Naibod · próximos anos):</strong> ${ct.direcoesAfetivas.slice(0, 4).map((dr) => `${dr.significador} → ${dr.promissor} (${dr.sentido}, ~${dr.anoAprox} / ${dr.idade}a)`).join(" · ")}</p>` : ""}
          ${ct.revolucaoSolarNota.length ? `<p style="margin-top:5px;"><strong>Revolução Solar:</strong> ${ct.revolucaoSolarNota.join(" ")}</p>` : ""}
        </div>

        ${buildRadarSVG(d.radar12Meses, local.selectedMonthIdx)}

        ${mesSel ? `
        <div class="guide-note" style="margin-top:14px; padding:14px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${mesSel.indiceGeral >= 65 ? "var(--success)" : mesSel.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"};">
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
            ${topGatilhos.length ? topGatilhos.map((g) => `
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; font-size:0.81rem; margin-top:5px; padding-top:5px; border-top:1px dashed var(--border);">
                <div>
                  <span><strong>${g.dataBR}</strong> — ${g.transito}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>
                  ${g.interpretacao ? `<div class="muted" style="font-size:0.75rem; margin-top:2px;">${g.interpretacao}</div>` : ""}
                </div>
                <span class="pill ${g.cat === "casamento" ? "pill-ok" : ""}">${g.orb}°</span>
              </div>`).join("") : `<p class="muted" style="margin-top:4px; font-size:0.81rem;">Sem cruzamentos exatos (≤ 1°) neste mês.</p>`}
            ${extraGatilhos.length ? `
              <details style="margin-top:6px;">
                <summary style="cursor:pointer; font-size:0.78rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extraGatilhos.length} ${extraGatilhos.length === 1 ? "data exata" : "datas exatas"}</summary>
                ${extraGatilhos.map((g) => `
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; font-size:0.8rem; margin-top:5px; padding-top:5px; border-top:1px dashed var(--border);">
                    <div>
                      <span><strong>${g.dataBR}</strong> — ${g.transito}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>
                      ${g.interpretacao ? `<div class="muted" style="font-size:0.74rem; margin-top:2px;">${g.interpretacao}</div>` : ""}
                    </div>
                    <span class="pill ${g.cat === "casamento" ? "pill-ok" : ""}">${g.orb}°</span>
                  </div>`).join("")}
              </details>` : ""}
          </div>
        </div>` : ""}

        <h3 class="qe-heading" style="margin-top:16px;">Panorama Compacto dos 12 Meses</h3>
        <div class="qe-grid-3">
          ${d.radar12Meses.map((m, i) => {
            const topD = (m.gatilhos || []).slice(0, 3);
            const extD = (m.gatilhos || []).slice(3);
            return `
              <div class="guide-note" data-rel-month="${i}" style="margin:0; padding:12px; cursor:pointer; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${m.indiceGeral >= 65 ? "var(--success)" : m.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"}; ${i === local.selectedMonthIdx ? "outline:1.5px solid var(--accent);" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.indiceGeral >= 65 ? "pill-ok" : ""}">${m.indiceGeral}%</span>
                </div>
                <div class="muted" style="font-size:0.75rem; margin-bottom:4px;">C.${m.profMensalCasa} (${m.regMensal}${m.periodoMensalBR ? ` · ${m.periodoMensalBR}` : ""}) · Eros ${m.scoreEros}% · Casam. ${m.scoreCasamento}%</div>
                ${topD.length ? topD.map((g) => `<div style="font-size:0.78rem; margin-top:3px; padding-top:3px; border-top:1px dashed var(--border);"><strong>${g.dataBR}:</strong> ${g.transito} ${g.aspecto} ${g.alvo}</div>`).join("") : `<div class="muted" style="font-size:0.77rem;">Sem gatilhos exatos (≤ 1°).</div>`}
                ${extD.length ? `
                  <details style="margin-top:5px;">
                    <summary style="cursor:pointer; font-size:0.75rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extD.length} ${extD.length === 1 ? "data" : "datas"}</summary>
                    ${extD.map((g) => `<div style="font-size:0.77rem; margin-top:3px; padding-top:3px; border-top:1px dashed var(--border);"><strong>${g.dataBR}:</strong> ${g.transito} ${g.aspecto} ${g.alvo}</div>`).join("")}
                  </details>` : ""}
              </div>`;
        }).join("")}
        </div>
      </section>`;
    }

    /* ==========================================================================
       SUB-ABA 3: COMPARAR DOIS MAPAS (TESTE DE VÍNCULO & SINCRONIA)
       ========================================================================== */
    function renderSinastriaHTML() {
        const outros = local.mapas.filter((m) => m.id !== local.mapaId);
        if (!outros.length) {
            return `<section class="card col-12"><p class="muted">Cadastre pelo menos mais um mapa natal para usar o Comparador de Teste de Vínculo e Sincronia de Encontros.</p></section>`;
        }

        const d = local.sinDados;
        const resEst = d?.ressonanciaEstrutural;

        return `
      <section class="card col-12">
        <div class="form-grid" style="align-items:end; grid-template-columns:repeat(3, minmax(0,1fr));">
          <div class="field">
            <label for="rel-mapa-a-ativo">Mapa A (Ativo)</label>
            <input type="text" id="rel-mapa-a-ativo" name="relMapaAAtivo" value="${local.mapa?.nome || ""}" disabled />
          </div>
          <div class="field">
            <label for="rel-select-other">Mapa B (Comparar com)</label>
            <select id="rel-select-other">
              ${outros.map((m) => `<option value="${m.id}" ${m.id === local.otherId ? "selected" : ""}>${m.nome} (${m.dataNascimento})</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <button type="button" class="btn btn-primary" id="btn-rel-calc-sinastria">⚖ Calcular Teste de Vínculo &amp; Sincronia</button>
          </div>
        </div>
      </section>

      ${d ? `
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO A · TESTE DE VÍNCULO &amp; RESSONÂNCIA DE PONTOS / LOTES</span>
              <h2 class="serif-title">Termômetro de Vínculo Tradicional: ${d.mapaA.nome} × ${d.mapaB.nome}</h2>
            </div>
            <span class="pill pill-ok" style="font-size:0.95rem;">${d.termometro.score}% · ${d.termometro.classificacao}</span>
          </div>

          ${d.sinteseSinastriaUnificada ? `
            <div class="interp-item" style="margin-bottom:14px;">
              <strong>Síntese Integrada do Teste de Vínculo &amp; Convergência</strong>
              <p style="margin-top:4px; color:var(--text-primary);">${d.sinteseSinastriaUnificada}</p>
            </div>` : ""}

          ${d.introducaoSinastria ? `
            <div class="qe-grid-2" style="margin-bottom:12px;">
              <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px;">
                <strong>Método Clássico &amp; Referências (Al-Muwāfaqa):</strong> ${d.introducaoSinastria.metodo}
              </div>
              <div class="guide-note" style="color:var(--text-primary); margin:0; background:var(--bg-elevated); padding:12px; border-radius:10px;">
                <strong>Leitura Estrutural do Par:</strong> ${d.introducaoSinastria.resumoPar}
                <div class="muted" style="font-size:0.78rem; margin-top:4px;">${d.introducaoSinastria.criterioRessonancia}</div>
              </div>
            </div>` : ""}

          ${(() => {
            const p = d.termometro.pilares;
            if (!p) {
              return `<div style="height:12px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; border:1px solid var(--border); margin-bottom:12px;">
                <div style="width:${d.termometro.score}%; height:100%; background:${d.termometro.score >= 70 ? "var(--success)" : d.termometro.score >= 50 ? "var(--accent)" : "var(--danger)"};"></div>
              </div>`;
            }
            const segs = [
              { label: "Eixo 1–7 & Luminares", val: p.eixo || 0, color: "#3b82f6" },
              { label: "Ângulos, Lotes & Ressonâncias", val: p.lotes || 0, color: "#10b981" },
              { label: "Significadores Afetivos", val: p.afetivos || 0, color: "#e5a93c" },
              { label: "Recepção (al-Qabūl)", val: p.recepcao || 0, color: "#8b5cf6" },
              { label: "Seita & Temperamento", val: (p.temperamento || 0) + (p.bonusDensidade || 0), color: "#06b6d4" }
            ];
            return `
              <div style="margin-bottom:12px;">
                <div style="display:flex; height:14px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; border:1px solid var(--border);" title="Composição dos 5 Pilares Clássicos do Teste de Vínculo">
                  ${segs.map((s) => s.val > 0 ? `<div style="width:${Math.min(100, s.val)}%; background:${s.color}; height:100%;" title="${s.label}: +${s.val} pts"></div>` : "").join("")}
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:7px; font-size:0.75rem;">
                  ${segs.map((s) => `<span style="display:inline-flex; align-items:center; gap:5px;"><span style="width:9px; height:9px; border-radius:50%; background:${s.color}; display:inline-block;"></span><strong>${s.label}:</strong> ${s.val} pts</span>`).join("")}
                  ${p.ajusteMalefico > 0 ? `<span style="color:var(--danger);"><strong>Ajuste suave:</strong> −${p.ajusteMalefico} pts</span>` : ""}
                </div>
              </div>`;
          })()}

          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; background:var(--bg-elevated); padding:12px; border-radius:10px;">
            <strong>Temperamento &amp; Seita:</strong> ${d.mapaA.nome} (${d.mapaA.temperamento} · ${d.mapaA.seita}) × ${d.mapaB.nome} (${d.mapaB.temperamento} · ${d.mapaB.seita}). ${d.termometro.temperamentoNota}
            ${d.sizigias ? `<div style="margin-top:6px;"><strong>Sizígia Pré-Natal (SAN):</strong> ${d.mapaA.nome}: ${d.sizigias.a.tipo} em <strong>${d.sizigias.a.formatado}</strong> (${d.sizigias.a.dataBR}) · ${d.mapaB.nome}: ${d.sizigias.b.tipo} em <strong>${d.sizigias.b.formatado}</strong> (${d.sizigias.b.dataBR}).</div>` : ""}
            ${d.sincroniaRevolucaoSolar.length ? `<div style="margin-top:6px;"><strong>Revoluções Solares:</strong> ${d.sincroniaRevolucaoSolar.join(" ")}</div>` : ""}
          </div>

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
              </div>
            </div>` : ""}

          <div class="interp-list" style="margin-bottom:16px;">
            ${d.termometro.testemunhos.length ? d.termometro.testemunhos.map((t) => {
              const isAjuste = String(t.peso || "").startsWith("-") || String(t.peso || "").startsWith("−");
              return `
              <div class="aspect-row" style="align-items:flex-start;">
                <div>
                  <span class="pill ${isAjuste ? "pill-warn" : ""}">${t.categoria}</span> <strong>${t.titulo}</strong>
                  <div class="muted" style="font-size:0.79rem; margin-top:2px;">${t.detalhe}</div>
                </div>
                <span class="pill ${isAjuste ? "pill-warn" : "pill-ok"}">${t.peso}</span>
              </div>`;
            }).join("") : `<p class="muted">Sem cruzamentos estreitos de eixo 1–7, ângulos, lotes ou recepção mútua.</p>`}
          </div>

          <h3 class="qe-heading">Ressonância Direta: Mesmos Graus, Signos e Lotes (${resEst?.totalRessonancias || 0})</h3>
          <div class="table-wrap card-scroll" style="max-height:290px;">
            <table class="data-table">
              <thead><tr><th>Tipo de Ressonância</th><th>${d.mapaA.nome}</th><th>${d.mapaB.nome}</th><th>Orbe</th><th>Efeito em Trânsitos</th></tr></thead>
              <tbody>
                ${(resEst?.conexoesSimultaneas || []).length ? resEst.conexoesSimultaneas.map((r) => `
                  <tr style="${r.isRaro ? "background:var(--accent-soft); font-weight:600;" : ""}">
                    <td>
                      <span class="pill ${r.isRaro || r.prioridade === 1 ? "pill-ok" : ""}">${r.isRaro ? "★ Raro · " : ""}${r.tipoConexao}</span>
                    </td>
                    <td style="font-size:0.8rem;"><strong>${r.pontoA}</strong></td>
                    <td style="font-size:0.8rem;"><strong>${r.pontoB}</strong></td>
                    <td style="white-space:nowrap;">${r.orb}°</td>
                    <td style="font-size:0.78rem;">${r.significado}</td>
                  </tr>`).join("") : `<tr><td colspan="5" class="muted">Sem ressonâncias exatas de grau ou lotes no mesmo signo.</td></tr>`}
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
                  ${(d.sobreposicoesOcultas || []).length ? d.sobreposicoesOcultas.map((ov) => `
                    <tr>
                      <td><span class="pill ${ov.orb <= 0.35 ? "pill-ok" : ""}">${ov.metodo}</span></td>
                      <td style="font-size:0.79rem;"><strong>${ov.origem}</strong></td>
                      <td style="font-size:0.79rem;"><strong>${ov.alvo}</strong></td>
                      <td>${ov.orb}°</td>
                    </tr>`).join("") : `<tr><td colspan="4" class="muted">Nenhuma sobreposição oculta abaixo de 1°.</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>

          ${(() => {
                    const anoAtual = new Date().getFullYear();
                    const listaHist = (d.contatosHistoricos || []).filter((item) => {
                        if (local.histTipoFiltro !== "todos" && item.tipo !== local.histTipoFiltro) return false;
                        if (local.histJanelaFiltro === "passado") return item.ano < anoAtual;
                        if (local.histJanelaFiltro === "proximo") return item.ano >= anoAtual - 2 && item.ano <= anoAtual + 4;
                        if (local.histJanelaFiltro === "futuro") return item.ano > anoAtual;
                        return true;
                    });
                    return `
              <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                  <div>
                    <h3 class="qe-heading" style="margin:0;">Encontros na História: Pontos que se Tocam no Tempo (${listaHist.length})</h3>
                    <div class="muted" style="font-size:0.77rem;">Mês exato, janela de dias ativos e interpretação tradicional de cada encontro</div>
                  </div>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    ${[
                            ["passado", "Passado"],
                            ["proximo", `Atual (${anoAtual - 2}–${anoAtual + 4})`],
                            ["futuro", "Futuro"],
                            ["todos", "Vida Inteira"]
                        ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.histJanelaFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-hwin="${k}">${lbl}</button>`).join("")}
                  </div>
                </div>

                <div class="guide-note" style="color:var(--text-primary); margin-bottom:10px; font-size:0.8rem;">
                  <strong>Como ler esta linha do tempo (Técnicas Clássicas + Recurso Geométrico):</strong>
                  <div style="margin-top:3px;">• <strong>Profecções Coincidentes (Clássica):</strong> Intervalo real entre aniversários em que ambos partilham o mesmo Senhor do Ano ou ativam mutuamente a Casa 7, a Fortuna e o Lote do Casamento.</div>
                  <div style="margin-top:2px;">• <strong>Firdaria Coincidente (Clássica Árabe):</strong> Anos em que os grandes ciclos planetários (Firdāriyāt) de ambos ativam simultaneamente Vênus, Júpiter ou os Regentes da Casa 7.</div>
                  <div style="margin-top:2px;">• <strong>Direções Primárias Cruzadas (OA/RA · Naibod):</strong> Extensão comparativa por arco equatorial primário quando um ponto dirigido de um mapa atinge um ponto afetivo natal do outro.</div>
                  <div style="margin-top:2px;">• <strong>Ressonância Direta &amp; Rev. Lunares:</strong> <em>Senhor do Ano Cruzado</em> (≤ 2° · <em>Ângulos (ASC/DSC)</em>, <em>Ângulos (MC/IC)</em>, <em>Lote da Fortuna</em>, <em>Lote da Facilidade no Casamento</em>, <em>Regente C7</em>, <em>Lua</em>, <em>Júpiter</em> ou <em>Saturno</em> natais de B e vice-versa), <em>Dispositor / Senhor do Ano Cruzado · Lote das Núpcias e Celebração (Al-Bīrūnī)</em>, <em>Lote do Casamento (Vettius Valens, Livro II)</em>, <em>Amor e Prazer (Abū Maʿshar)</em>, <em>Lote Hermético de Eros</em>, <em>Lote da União/Encontro (Abū Maʿshar)</em> e <em>Lote do Casamento (Valens)</em> (≤ 3°), além de <em>Lote dos Filhos (Sahm al-Awlād)</em>, <em>Parte do Casamento do Homem e da Mulher (Hermes)</em>, <em>Lote da Época do Casamento (Hermes)</em>, <em>Lote da Época e Quantidade de Filhos</em> e <em>Lotes do Casamento por Gênero (Hermes e Valens — apenas para nativos de sexos diferentes)</em> (≤ 2° · ativação simultânea dos dois nativos no mesmo período em qualquer combinação entre Dispositor e Senhor do Ano), <em>Eclipse Solar Compartilhado</em> (≤ 2.5° ativando simultaneamente A e B), <em>★ Dod. DSC · ★ Dod. DSC</em> (≤ 2° · ativado em pontos do mapa natal dos nativos), além de conjunções (≤ 2°) do <em>ASC da Revolução Lunar</em> de um nativo com ângulos ou planetas natais do outro.</div>
                </div>

                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:10px;">
                  ${[
                            ["todos", "Todos os Contatos"],
                            ["profeccao_coincidente", "Profecções Coincidentes"],
                            ["firdaria_coincidente", "Firdaria Coincidente"],
                            ["direcao_cruzada", "Direções Primárias (OA/RA)"],
                            ["ressonancia_direta", "Ressonância Direta & Rev. Lunares"]
                        ].map(([k, lbl]) => `<button type="button" class="btn btn-sm ${local.histTipoFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-htipo="${k}">${lbl}</button>`).join("")}
                </div>

                <div class="table-wrap card-scroll" style="max-height:520px;">
                  <table class="data-table">
                    <thead><tr><th>Mês &amp; Período (Dias)</th><th>Mecanismo &amp; Idades</th><th>Contato &amp; Significado</th></tr></thead>
                    <tbody>
                      ${listaHist.length ? listaHist.map((ev) => `
                        <tr style="${Math.abs(ev.ano - anoAtual) <= 1 ? "background:var(--accent-soft);" : ""}">
                          <td style="min-width:175px;">
                            <strong>${ev.mesAno || ev.ano}</strong>
                            <div class="muted" style="font-size:0.74rem; margin-top:2px;">${ev.periodoDias || "—"}</div>
                          </td>
                          <td style="min-width:150px;">
                            <span class="pill ${["profeccao_coincidente", "firdaria_coincidente", "ressonancia_direta"].includes(ev.tipo) ? "pill-ok" : ""}">${ev.badge}</span>
                            <div class="muted" style="font-size:0.74rem; margin-top:3px;">${ev.idades}</div>
                          </td>
                          <td style="font-size:0.8rem;">
                            <strong>${ev.titulo}</strong>
                            <div class="muted" style="font-size:0.75rem; margin-top:2px;">${ev.detalhe}</div>
                            ${ev.significado ? `<div style="font-size:0.78rem; margin-top:4px; color:var(--text-primary);"><em>Significado:</em> ${ev.significado}</div>` : ""}
                          </td>
                        </tr>`).join("") : `<tr><td colspan="3" class="muted">Nenhum contato histórico encontrado para este filtro.</td></tr>`}
                    </tbody>
                  </table>
                </div>
              </div>`;
                })()}
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO B · SINCRONIA DE CRONOCRATORES &amp; TRÂNSITOS SIMULTÂNEOS</span>
              <h2 class="serif-title">Calendário de Convergência (Próximos 12 Meses)</h2>
            </div>
          </div>

          ${d.ingressoAries ? `
            <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; background:var(--bg-elevated); padding:12px; border-radius:10px; border-left-color:${(d.ingressoAries.ativacoes || []).length ? "var(--success)" : "var(--accent)"};">
              <strong>Revolução do Ano do Mundo — Ingresso de Áries ${d.ingressoAries.ano} (Taḥwīl Sinī al-ʿĀlam):</strong>
              ${d.ingressoAries.dataBR} às ${d.ingressoAries.horaBR} · ASC <strong>${d.ingressoAries.ascFormatado}</strong> · DSC <strong>${d.ingressoAries.dscFormatado}</strong> · MC <strong>${d.ingressoAries.mcFormatado}</strong>.
              ${(d.ingressoAries.ativacoes || []).length
                    ? `<div style="margin-top:4px; color:var(--accent-strong);">★ <strong>Ativações no Casal:</strong> ${d.ingressoAries.ativacoes.join(" · ")}</div>`
                    : `<div class="muted" style="font-size:0.78rem; margin-top:3px;">Sem conjunção estreita (≤ 3°) dos ângulos do Ingresso de Áries aos ângulos ou lotes do casal neste ano.</div>`}
            </div>` : ""}

          ${d.notaGatilhoDiario ? `<p class="muted" style="font-size:0.82rem; margin-bottom:8px;">${d.notaGatilhoDiario}</p>` : ""}
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px; font-size:0.8rem; padding:10px 12px;">
            <strong>O que significa a Revolução Lunar (al-Taḥwīl al-Shahrī) nos trânsitos?</strong>
            A Revolução Lunar ocorre a cada ~27,3 dias, no instante exato em que a Lua em trânsito retorna ao mesmo grau e minuto da sua Lua natal. Ela funciona como o <em>relógio emocional e prático do mês</em>: o signo do <strong>Ascendente (ASC)</strong> da Revolução Lunar mostra qual área da vida ganha foco imediato naquelas 4 semanas — quando o ASC lunar de um cai na Casa 1, Casa 7 ou sobre pontos afetivos do outro, abre-se uma janela concreta para encontros, mensagens ou definições.
          </div>
          <div id="rel-secao-5-lunar-mensal" style="margin-bottom:14px;"></div>
          <div class="qe-grid-3">
            ${d.calendarioConvergencia.map((m) => {
                    const topDatas = (m.datasExatas || []).slice(0, 3);
                    const extraDatas = (m.datasExatas || []).slice(3);
                    return `
              <div class="guide-note" style="margin:0; padding:12px; background:var(--bg-elevated); border-radius:10px; color:var(--text-primary); border-left-color:${m.syncScore >= 70 ? "var(--success)" : m.syncScore >= 45 ? "var(--accent)" : "var(--border-strong)"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px; flex-wrap:wrap;">
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.syncScore >= 70 ? "pill-ok" : ""}">${m.syncScore}% · ${m.statusTiming}</span>
                </div>
                <div class="muted" style="font-size:0.75rem; margin-bottom:6px;">
                  <div><strong>${d.mapaA.nome}:</strong> ${m.profA}</div>
                  <div><strong>${d.mapaB.nome}:</strong> ${m.profB}</div>
                  ${m.revLunarA ? `<div><strong>Rev. Lunar ${d.mapaA.nome}:</strong> ${m.revLunarA}</div>` : ""}
                  ${m.revLunarB ? `<div><strong>Rev. Lunar ${d.mapaB.nome}:</strong> ${m.revLunarB}</div>` : ""}
                </div>
                ${(m.eventosEmComum || []).slice(0, 3).map((ev) => `<div style="font-size:0.78rem; color:var(--accent-strong); margin-bottom:3px;">★ ${ev}</div>`).join("")}
                ${topDatas.length ? topDatas.map((dt) => `
                  <div style="font-size:0.79rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                    <strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}
                  </div>`).join("") : `<p class="muted" style="font-size:0.78rem; margin-top:4px;">Sem gatilhos diários simultâneos (≤ 1°) neste mês.</p>`}
                ${extraDatas.length ? `
                  <details style="margin-top:6px;">
                    <summary style="cursor:pointer; font-size:0.77rem; color:var(--accent-strong); font-weight:600;">+ Ver mais ${extraDatas.length} ${extraDatas.length === 1 ? "data exata" : "datas exatas"}</summary>
                    ${extraDatas.map((dt) => `
                      <div style="font-size:0.78rem; margin-top:4px; padding-top:4px; border-top:1px dashed var(--border);">
                        <strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}
                      </div>`).join("")}
                  </details>` : ""}
                ${(m.profeccoesDiarias || []).length ? (() => {
                            const destaques = m.profeccoesDiarias.filter((p) => p.destaque);
                            return `
                    <details style="margin-top:6px;">
                      <summary style="cursor:pointer; font-size:0.77rem; color:var(--accent-strong); font-weight:600;">
                        ⏱ Profecções Diárias (60h) — ${destaques.length} ${destaques.length === 1 ? "janela de destaque" : "janelas de destaque"}
                      </summary>
                      <div class="muted" style="font-size:0.73rem; margin-top:4px;">Regra de Abū Maʿshar: cada mês profectado de 30 dias divide-se em 12 signos de 2,5 dias (60 horas) a partir da hora natal.</div>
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
                            ${m.profeccoesDiarias.map((p) => `
                              <tr style="${p.destaque ? "background:var(--accent-soft);" : ""}">
                                <td style="white-space:nowrap;"><strong>${p.intervalo}</strong></td>
                                <td>${p.a}</td>
                                <td>${p.b}</td>
                                <td>${p.sinergia}</td>
                              </tr>`).join("")}
                          </tbody>
                        </table>
                      </div>
                    </details>`;
                        })() : ""}
              </div>`;
                }).join("")}
          </div>
        </section>` : `<section class="card col-12"><p class="muted">Selecione o segundo mapa acima e clique em <strong>Calcular Teste de Vínculo &amp; Sincronia</strong>.</p></section>`}
    `;
    }

    async function exportarRelacionamentosPDF() {
        if (!local.mapaId) return;
        const PDF_THEMES = {
    light: {
      isDark: false, bgSolid: "#efe5cc", bgViewport: "#dfd2b2",
      cardBg: "rgba(252, 249, 242, 0.94)", elevBg: "rgba(236, 226, 200, 0.78)",
      blockBg: "rgba(255, 250, 238, 0.72)", monthBg: "rgba(252, 249, 242, 0.94)",
      textPrimary: "#241d15", textMuted: "#5e4e39",
      accent: "#a2711f", accentStrong: "#6e480c", accentSoft: "rgba(156, 108, 28, 0.12)",
      pageNumColor: "#7d5313", pageBorderScreen: "rgba(154, 114, 46, 0.48)",
      cronoTagColor: "#8b5e2b", zebraBg: "rgba(154, 114, 46, 0.045)",
      thBg: "rgba(154, 114, 46, 0.13)", tableBorder: "rgba(154, 114, 46, 0.30)",
      monthBorder: "#d5c5a3", monthHeadBorder: "#e3d6bc", monthDash: "#dfd1b6",
      okCol: "#186b3b", warnCol: "#ad2820",
      starStroke: "%239a722e", starDot: "%237d5313"
    },
    dark: {
      isDark: true, bgSolid: "#1b2538", bgViewport: "#121a29",
      cardBg: "rgba(33, 46, 70, 0.92)", elevBg: "rgba(42, 58, 86, 0.88)",
      blockBg: "rgba(33, 46, 70, 0.60)", monthBg: "rgba(25, 43, 72, 0.88)",
      textPrimary: "#f2ede2", textMuted: "#bcc8dc",
      accent: "#d4a64e", accentStrong: "#f0d58e", accentSoft: "rgba(212, 166, 78, 0.16)",
      pageNumColor: "#e2b85c", pageBorderScreen: "rgba(226, 178, 86, 0.52)",
      cronoTagColor: "#e8c16d", zebraBg: "rgba(255, 255, 255, 0.03)",
      thBg: "rgba(226, 178, 86, 0.14)", tableBorder: "rgba(226, 178, 86, 0.25)",
      monthBorder: "rgba(226, 178, 86, 0.28)", monthHeadBorder: "rgba(226, 178, 86, 0.22)", monthDash: "rgba(226, 178, 86, 0.24)",
      okCol: "#45dfa8", warnCol: "#f87878",
      starStroke: "%23e2b85c", starDot: "%23fff6e0"
    },
    obsidian: {
      isDark: true, bgSolid: "#090c12", bgViewport: "#05070a",
      cardBg: "rgba(16, 20, 30, 0.95)", elevBg: "rgba(22, 28, 42, 0.92)",
      blockBg: "rgba(18, 23, 34, 0.72)", monthBg: "rgba(16, 21, 32, 0.92)",
      textPrimary: "#f6f2e9", textMuted: "#a8b1c4",
      accent: "#e0a82e", accentStrong: "#f8d47a", accentSoft: "rgba(224, 168, 46, 0.17)",
      pageNumColor: "#f8d47a", pageBorderScreen: "rgba(224, 168, 46, 0.56)",
      cronoTagColor: "#f5cc6c", zebraBg: "rgba(255, 255, 255, 0.025)",
      thBg: "rgba(224, 168, 46, 0.15)", tableBorder: "rgba(224, 168, 46, 0.26)",
      monthBorder: "rgba(224, 168, 46, 0.30)", monthHeadBorder: "rgba(224, 168, 46, 0.24)", monthDash: "rgba(224, 168, 46, 0.25)",
      okCol: "#4cc38a", warnCol: "#f07167",
      starStroke: "%23f5d487", starDot: "%23fff6e0"
    },
    emerald: {
      isDark: true, bgSolid: "#071a17", bgViewport: "#04110f",
      cardBg: "rgba(12, 38, 33, 0.94)", elevBg: "rgba(17, 50, 44, 0.92)",
      blockBg: "rgba(13, 40, 35, 0.68)", monthBg: "rgba(12, 36, 31, 0.90)",
      textPrimary: "#f2f6f3", textMuted: "#9ec0b7",
      accent: "#d8b46a", accentStrong: "#f2d99d", accentSoft: "rgba(216, 180, 106, 0.18)",
      pageNumColor: "#f2d99d", pageBorderScreen: "rgba(216, 180, 106, 0.54)",
      cronoTagColor: "#ead092", zebraBg: "rgba(158, 230, 207, 0.035)",
      thBg: "rgba(216, 180, 106, 0.15)", tableBorder: "rgba(216, 180, 106, 0.26)",
      monthBorder: "rgba(216, 180, 106, 0.30)", monthHeadBorder: "rgba(216, 180, 106, 0.24)", monthDash: "rgba(216, 180, 106, 0.25)",
      okCol: "#52d19a", warnCol: "#ec776b",
      starStroke: "%239ee6cf", starDot: "%23f2d99d"
    },
    twilight: {
      isDark: true, bgSolid: "#120d24", bgViewport: "#0b0817",
      cardBg: "rgba(30, 23, 56, 0.94)", elevBg: "rgba(40, 31, 74, 0.92)",
      blockBg: "rgba(32, 24, 60, 0.68)", monthBg: "rgba(27, 21, 52, 0.90)",
      textPrimary: "#f5f2ff", textMuted: "#bab2da",
      accent: "#d9a86c", accentStrong: "#f3d2a4", accentSoft: "rgba(196, 181, 253, 0.18)",
      pageNumColor: "#f3d2a4", pageBorderScreen: "rgba(196, 181, 253, 0.52)",
      cronoTagColor: "#e6c3ff", zebraBg: "rgba(196, 181, 253, 0.04)",
      thBg: "rgba(196, 181, 253, 0.15)", tableBorder: "rgba(196, 181, 253, 0.26)",
      monthBorder: "rgba(196, 181, 253, 0.30)", monthHeadBorder: "rgba(196, 181, 253, 0.24)", monthDash: "rgba(196, 181, 253, 0.25)",
      okCol: "#5cd4a2", warnCol: "#f27b7b",
      starStroke: "%23dcd2ff", starDot: "%23f3d2a4"
    }
  };
        const rawTheme = document.documentElement.getAttribute("data-theme") || window.State?.theme || "dark";
        const theme = PDF_THEMES[rawTheme] ? rawTheme : "dark";
        const tp = PDF_THEMES[theme];
        const isDark = tp.isDark;
        const isNative = Boolean(window.PegasusBridge?.isCapacitorNative?.());
        const win = isNative ? null : window.open("", "_blank");
        if (win) {
            win.document.open();
            win.document.write(`<!DOCTYPE html><html lang="pt-BR"><body style="font-family:Georgia,serif;padding:36px;background:${isDark ? "#1b2538" : "#efe5cc"};color:${isDark ? "#f2ede2" : "#241d15"};"><h3>Gerando Dossiê em PDF (Teste de Vínculo &amp; Direções para Romance)...</h3><p>Aguarde enquanto a capa, os diagramas natais e as tabelas são paginados.</p></body></html>`);
            win.document.close();
        }

        try {
            if (!local.indDados) {
                const rInd = await fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/relacionamentos?data=${encodeURIComponent(local.dataRef)}`);
                if (rInd.ok) local.indDados = await rInd.json();
            }
            if (local.otherId && (!local.sinDados || local.sinDados?.mapaB?.id !== local.otherId)) {
                const rSin = await fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/sinastria/${encodeURIComponent(local.otherId)}?data=${encodeURIComponent(local.dataRef)}`);
                if (rSin.ok) local.sinDados = await rSin.json();
            }

            const [rCalcA, rRlA] = await Promise.all([
                fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/calcular`),
                fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/revolucao-lunar?data=${encodeURIComponent(local.dataRef)}`).catch(() => null)
            ]);
            const calcAData = rCalcA && rCalcA.ok ? await rCalcA.json() : null;
            const rlADataRaw = rRlA && rRlA.ok ? await rRlA.json().catch(() => null) : null;
            const rlA = rlADataRaw && rlADataRaw.ok ? rlADataRaw : null;

            let calcBData = null;
            let rlB = null;
            if (local.otherId && local.sinDados) {
                const [rCalcB, rRlB] = await Promise.all([
                    fetch(`/api/mapas/${encodeURIComponent(local.otherId)}/calcular`),
                    fetch(`/api/mapas/${encodeURIComponent(local.otherId)}/revolucao-lunar?data=${encodeURIComponent(local.dataRef)}`).catch(() => null)
                ]);
                calcBData = rCalcB && rCalcB.ok ? await rCalcB.json() : null;
                const rlBDataRaw = rRlB && rRlB.ok ? await rRlB.json().catch(() => null) : null;
                rlB = rlBDataRaw && rlBDataRaw.ok ? rlBDataRaw : null;
            }

            const svgA = calcAData?.calculo && window.ChartWheel
                ? window.ChartWheel.buildWholeSignDiagramSVG({ ...calcAData.calculo, nomeMapa: calcAData.mapa?.nome || local.mapa?.nome }, { theme })
                : "";
            const svgB = calcBData?.calculo && window.ChartWheel
                ? window.ChartWheel.buildWholeSignDiagramSVG({ ...calcBData.calculo, nomeMapa: calcBData.mapa?.nome }, { theme })
                : "";

            const sin = local.sinDados;
            const dr = local.indDados?.direcoesRomance;
            const nomeA = calcAData?.mapa?.nome || local.mapa?.nome || "Nativo A";
            const nomeB = calcBData?.mapa?.nome || sin?.mapaB?.nome || "";
            const tituloDoc = sin && nomeB
                ? `Teste de Vínculo & Direções para Romance — ${nomeA} × ${nomeB}`
                : `Direções no Tempo para Romance — ${nomeA}`;
            const dataRefBR = local.dataRef.split("-").reverse().join("/");

            const bgSolid = tp.bgSolid;
            const bgViewport = tp.bgViewport;
            const pageNumColor = tp.pageNumColor;
            const pageBorderScreen = tp.pageBorderScreen;
            const textPrimary = tp.textPrimary;
            const textMuted = tp.textMuted;
            const accent = tp.accent;
            const accentStrong = tp.accentStrong;
            const blockBg = tp.blockBg;
            const cardBg = tp.cardBg;
            const zebraBg = tp.zebraBg;
            const thBg = tp.thBg;
            const tableBorder = tp.tableBorder;
            const starStroke = tp.starStroke;
            const starDot = tp.starDot;
            const starBgSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none'%3E%3Cpath d='M24 18 L25.2 21.8 L29 23 L25.2 24.2 L24 28 L22.8 24.2 L19 23 L22.8 21.8 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.18" : "0.13"}'/%3E%3Cpath d='M92 78 L93 81 L96 82 L93 83 L92 86 L91 83 L88 82 L91 81 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.15" : "0.11"}'/%3E%3Ccircle cx='68' cy='28' r='1.1' fill='${starDot}' fill-opacity='${isDark ? "0.18" : "0.12"}'/%3E%3Ccircle cx='18' cy='88' r='1.0' fill='${starDot}' fill-opacity='${isDark ? "0.14" : "0.10"}'/%3E%3C/g%3E%3C/svg%3E")`;

            const sinSectionHtml = sin ? `
              <section class="page-break">
                <span class="kicker">SEÇÃO 1 · AL-MUWĀFAQA (TESTE DE VÍNCULO)</span>
                <h2 class="chapter-title">${sin.mapaA.nome} × ${sin.mapaB.nome} — ${sin.termometro.score}% (${sin.termometro.classificacao})</h2>
                <div class="editorial-block allow-flow">
                  <h3>Síntese Integrada do Vínculo</h3>
                  <p>${sin.sinteseSinastriaUnificada || ""}</p>
                  ${sin.introducaoSinastria?.resumoPar ? `<p><strong>Composição dos 5 Pilares:</strong> ${sin.introducaoSinastria.resumoPar}</p>` : ""}
                  <p><strong>Temperamento &amp; Seita:</strong> ${sin.mapaA.nome} (${sin.mapaA.temperamento} · ${sin.mapaA.seita}) × ${sin.mapaB.nome} (${sin.mapaB.temperamento} · ${sin.mapaB.seita}). ${sin.termometro.temperamentoNota}</p>
                </div>
                <h3 class="sub-heading">Principais Testemunhos do Vínculo</h3>
                <div class="table-card allow-split">
                  <table class="data-table tbl-pilares">
                    <thead><tr><th>Pilar</th><th>Testemunho &amp; Leitura</th><th>Peso</th></tr></thead>
                    <tbody>
                      ${(sin.termometro.testemunhos || []).map((t) => `<tr><td><strong>${t.categoria}</strong></td><td><strong>${t.titulo}</strong><div style="font-size:7.3pt;color:${textMuted};margin-top:2px;">${t.detalhe}</div></td><td><strong>${t.peso}</strong></td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </section>

              <section class="page-break">
                <span class="kicker">SEÇÃO 2 · SINCRONIA DE CRONOCRATORES &amp; TRÂNSITOS SIMULTÂNEOS</span>
                <h2 class="chapter-title">Calendário de Convergência (Próximos 12 Meses)</h2>
                ${sin.ingressoAries ? `
                <div class="editorial-block">
                  <h3>Revolução do Ano do Mundo — Ingresso de Áries ${sin.ingressoAries.ano} (Taḥwīl Sinī al-ʿĀlam)</h3>
                  <p>${sin.ingressoAries.dataBR} às ${sin.ingressoAries.horaBR} · ASC <strong>${sin.ingressoAries.ascFormatado}</strong> · DSC <strong>${sin.ingressoAries.dscFormatado}</strong> · MC <strong>${sin.ingressoAries.mcFormatado}</strong>.</p>
                  <p style="margin-top:4px;">${(sin.ingressoAries.ativacoes || []).length
                    ? `<strong>★ Ativações no Casal:</strong> ${sin.ingressoAries.ativacoes.join(" · ")}`
                    : "Sem conjunção estreita (≤ 3°) dos ângulos do Ingresso de Áries aos ângulos ou lotes do casal neste ano."}</p>
                </div>` : ""}
                ${sin.notaGatilhoDiario ? `<p style="font-size:8pt; color:${textMuted}; margin:0 0 6px;">${sin.notaGatilhoDiario}</p>` : ""}
                <div class="editorial-block">
                  <h3>O que significa a Revolução Lunar (al-Taḥwīl al-Shahrī) nos trânsitos?</h3>
                  <p>A Revolução Lunar acontece a cada ~27,3 dias, quando a Lua em trânsito retorna ao grau exato da Lua natal, regendo o clima emocional e os acontecimentos práticos das 4 semanas seguintes. Quando o Ascendente (ASC) da Revolução Lunar ativa a Casa 1, a Casa 7 ou pontos afetivos do parceiro, indica um mês concreto de maior abertura para encontros, diálogo e aproximação.</p>
                </div>

                <h3 class="sub-heading">Tabela de Revoluções Lunares (Próximos 12 Meses)</h3>
                <div class="table-card allow-split">
                  <table class="data-table tbl-rl">
                    <thead>
                      <tr>
                        <th>Mês</th>
                        <th>Rev. Lunar · ${sin.mapaA.nome}</th>
                        <th>Rev. Lunar · ${sin.mapaB.nome}</th>
                        <th>Ativações Lunares</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${(sin.calendarioConvergencia || []).map((m) => {
                        const rlHits = (m.eventosEmComum || []).filter((ev) => /revolu[çc][aã]o lunar/i.test(ev));
                        return `<tr><td><strong>${m.rotuloCompleto}</strong></td><td>${m.revLunarA || "—"}</td><td>${m.revLunarB || "—"}</td><td>${rlHits.length ? rlHits.join(" · ") : "Ciclo regular"}</td></tr>`;
                      }).join("")}
                    </tbody>
                  </table>
                </div>

                <h3 class="sub-heading">Panorama Resumido dos 12 Meses</h3>
                <div class="table-card allow-split">
                  <table class="data-table tbl-conv">
                    <thead><tr><th>Mês</th><th>Sincronia</th><th>Status</th><th>Destaques em Comum</th></tr></thead>
                    <tbody>
                      ${(sin.calendarioConvergencia || []).map((m) => `<tr><td><strong>${m.rotuloCompleto}</strong></td><td><strong>${m.syncScore}%</strong></td><td>${m.statusTiming}</td><td>${(m.eventosEmComum || []).slice(0, 3).join(" · ") || "Fluxo regular"}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>

                <h3 class="sub-heading">Detalhamento Mês a Mês (Profecções, Revoluções Lunares, Datas Exatas &amp; Janelas de 60h)</h3>
                ${(sin.calendarioConvergencia || []).map((m) => {
                    const datas = m.datasExatas || [];
                    const profs60 = (m.profeccoesDiarias || []).filter((p) => p.destaque);
                    return `
                  <div class="pdf-conv-card">
                    <div class="pdf-conv-head">
                      <span>${m.rotuloCompleto}</span>
                      <span class="pdf-conv-badge">${m.syncScore}% · ${m.statusTiming}</span>
                    </div>
                    <div class="pdf-conv-meta">
                      <div><strong>${sin.mapaA.nome}:</strong> ${m.profA || "—"}${m.revLunarA ? ` · <strong>Rev. Lunar:</strong> ${m.revLunarA}` : ""}</div>
                      <div><strong>${sin.mapaB.nome}:</strong> ${m.profB || "—"}${m.revLunarB ? ` · <strong>Rev. Lunar:</strong> ${m.revLunarB}` : ""}</div>
                    </div>
                    ${(m.eventosEmComum || []).length ? `<div class="pdf-conv-comum">${m.eventosEmComum.map((ev) => `<div>★ ${ev}</div>`).join("")}</div>` : ""}
                    ${datas.length
                      ? `<ul class="pdf-conv-list">${datas.map((dt) => `<li><strong>${dt.dataBR} [${dt.tipo}]:</strong> ${dt.texto}</li>`).join("")}</ul>`
                      : `<p class="pdf-conv-empty">Sem gatilhos diários simultâneos (≤ 1°) neste mês.</p>`}
                    ${profs60.length ? `
                      <div class="pdf-conv-60h">
                        <strong>⏱ Profecções Diárias (60h · Destaques):</strong>
                        ${profs60.map((p) => `<span><strong>${p.intervalo}:</strong> ${p.sinergia} (${sin.mapaA.nome}: ${p.a} · ${sin.mapaB.nome}: ${p.b})</span>`).join(" · ")}
                      </div>` : ""}
                  </div>`;
                }).join("")}
              </section>

              ${(() => {
                const anoRefPdf = Number(String(local.dataRef || "").slice(0, 4)) || new Date().getFullYear();
                const histAtualPdf = (sin.contatosHistoricos || []).filter((item) => item.ano >= anoRefPdf - 2 && item.ano <= anoRefPdf + 4);
                return `
              <section class="page-break">
                <span class="kicker">SEÇÃO 3 · ENCONTROS NA HISTÓRIA (${anoRefPdf - 2}–${anoRefPdf + 4})</span>
                <h2 class="chapter-title">Pontos que se Tocam no Tempo — Período Atual (${histAtualPdf.length})</h2>
                <div class="editorial-block">
                  <h3>Cobertura desta Linha do Tempo</h3>
                  <p>Reúne os marcos do período atual (${anoRefPdf - 2} a ${anoRefPdf + 4}) entre <strong>${sin.mapaA.nome}</strong> e <strong>${sin.mapaB.nome}</strong>: Profecções Coincidentes, Firdaria Coincidente, Direções Primárias Cruzadas (OA/RA · Naibod), Ressonância Direta (Senhor do Ano Cruzado, Lotes Relacionais simultâneos, Eclipse Solar Compartilhado e Dod. DSC) e conjunções do <strong>ASC da Revolução Lunar</strong> (≤ 2°) com ângulos e planetas natais.</p>
                </div>
                ${(() => {
                  if (!histAtualPdf.length) {
                    return `<div class="editorial-block"><p>Nenhum contato histórico registrado para o período ${anoRefPdf - 2}–${anoRefPdf + 4}.</p></div>`;
                  }
                  const chunks = [];
                  for (let i = 0; i < histAtualPdf.length; i += 18) {
                    chunks.push(histAtualPdf.slice(i, i + 18));
                  }
                  return chunks.map((chunk) => `
                <div class="table-card allow-split">
                  <table class="data-table tbl-hist">
                    <thead>
                      <tr>
                        <th>Mês &amp; Período</th>
                        <th>Mecanismo &amp; Idades</th>
                        <th>Contato &amp; Significado</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${chunk.map((ev) => `
                        <tr>
                          <td><strong>${ev.mesAno || ev.ano}</strong><div style="font-size:7.1pt;color:${textMuted};margin-top:2px;">${ev.periodoDias || "—"}</div></td>
                          <td><strong>${ev.badge}</strong><div style="font-size:7.1pt;color:${textMuted};margin-top:2px;">${ev.idades || ""}</div></td>
                          <td><strong>${ev.titulo}</strong><div style="font-size:7.2pt;color:${textMuted};margin-top:2px;">${ev.detalhe || ""}</div>${ev.significado ? `<div style="font-size:7.3pt;margin-top:2px;"><em>Significado:</em> ${ev.significado}</div>` : ""}</td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>`).join("");
                })()}
              </section>`;
              })()}` : "";

            const drSectionHtml = dr ? `
              <section class="page-break">
                <span class="kicker">${sin ? "SEÇÃO 4" : "SEÇÃO 1"} · DIREÇÕES NO TEMPO PARA ROMANCE</span>
                <h2 class="chapter-title">${dr.mapa.nome} (${dr.mapa.idadeAtual} anos · Seita ${dr.mapa.seita})</h2>
                <div class="editorial-block allow-flow">
                  <h3>Síntese das 5 Técnicas Clássicas</h3>
                  ${(dr.sinteseNarrativa || []).map((p) => `<p>${p}</p>`).join("")}
                </div>
                <h3 class="sub-heading">Os 3 Lotes Afetivos Fundamentais</h3>
                <div class="table-card">
                  <table class="data-table tbl-lotes">
                    <thead><tr><th>Lote</th><th>Posição &amp; Casa</th><th>Dispositor</th><th>Papel na Vida Afetiva</th></tr></thead>
                    <tbody>
                      ${(dr.tresLotes || []).map((l) => `<tr><td><strong>${l.nome}</strong></td><td>${l.formatado} (C.${l.casa})</td><td>${l.dispositor} (C.${l.dispositorCasa})</td><td>${l.papel}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
                <h3 class="sub-heading">Técnica 1 — Profecção Anual dos Lotes (${dr.mapa.idadeAtual} anos)</h3>
                <div class="table-card">
                  <table class="data-table tbl-lotes">
                    <thead><tr><th>Lote</th><th>Signo / Casa</th><th>Senhor do Ano</th><th>Nível</th></tr></thead>
                    <tbody>
                      ${(dr.tecnica1_profeccaoLotes?.anoAtualLotes || []).map((it) => `<tr><td><strong>${it.lote}</strong></td><td>${it.signo} (C.${it.casaNatal})</td><td>${it.senhor} (C.${it.senhorCasaNatal})</td><td><strong>${it.nivel}</strong></td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
                <div class="editorial-block allow-flow">
                  <h3>Técnicas 2 a 5 — Valens, Tasyīr, Liberação de Eros &amp; Revolução Solar</h3>
                  <p><strong>Valens (Casa 7):</strong> ${dr.tecnica2_valensCasa7?.atual?.classe || "—"} (${dr.tecnica2_valensCasa7?.atual?.score ?? "—"}%) · Casa 7 Profectada: ${dr.tecnica2_valensCasa7?.atual?.profCasa7 || "—"}.</p>
                  <p><strong>Tasyīr (Termos Egípcios Vigentes):</strong> ${(dr.tecnica3_tasyirLotes?.termosAtuais || []).map((tm) => `${tm.lote}: ${tm.posicaoDirigida} (Termo de ${tm.regenteTermo})`).join(" · ")}.</p>
                  <p><strong>Liberação Zodiacal de Eros:</strong> Nível 1 em ${dr.tecnica4_liberacaoEros?.l1Ativo?.signo || "—"} (${dr.tecnica4_liberacaoEros?.l1Ativo?.inicioBR || ""}–${dr.tecnica4_liberacaoEros?.l1Ativo?.fimBR || ""}) · Nível 2 em ${dr.tecnica4_liberacaoEros?.l2Ativo?.signo || "—"} (${dr.tecnica4_liberacaoEros?.l2Ativo?.inicioBR || ""}–${dr.tecnica4_liberacaoEros?.l2Ativo?.fimBR || ""}).</p>
                  <p><strong>Revolução Solar (${dr.tecnica5_revolucaoSolarLotes?.anoRS || ""}):</strong> ${dr.tecnica5_revolucaoSolarLotes?.veredito || ""}</p>
                </div>
                ${sin?.direcoesRomanceComparativo ? `
                <div class="editorial-block allow-flow">
                  <h3>Convergência Comparativa das Direções para Romance (${nomeA} × ${nomeB})</h3>
                  <p>${sin.direcoesRomanceComparativo.sinteseComparativa}</p>
                </div>` : ""}
              </section>` : "";

            const buildLunarReturnPdfBlock = (rl, nomeNativo, secLabel) => {
                if (!rl) return "";
                const svgRl = rl.chartRL && window.ChartWheel
                    ? window.ChartWheel.buildWholeSignDiagramSVG({ ...rl.chartRL, nomeMapa: `RL ${nomeNativo} (${rl.dataInicioBR})` }, { theme })
                    : "";
                return `
              <section class="page-break">
                <span class="kicker">${secLabel} · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span>
                <h2 class="chapter-title">Revolução Lunar Mensal — ${nomeNativo} (${rl.dataInicioBR} a ${rl.dataFimBR})</h2>
                <div class="editorial-block allow-flow">
                  <h3>Síntese do Mês Lunar (${rl.dataInicioBR} às ${rl.horaInicioBR} · Seita ${rl.seitaRL})</h3>
                  <p>${rl.sinteseMensal || ""}</p>
                </div>
                ${(rl.ordemPrioridade || []).length ? `
                <div class="editorial-block allow-flow" style="margin-top:6px;">
                  <h3>Ordem de Prioridade na Revolução Lunar (Os 4 Fatores que Mandam no Mês)</h3>
                  ${rl.ordemPrioridade.map((f) => `<p style="margin:3px 0;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</p>`).join("")}
                </div>` : ""}
                <div class="rl-kpi-grid">
                  <div class="rl-kpi-box"><span class="kicker">ASC da Revolução Lunar</span><strong>${rl.ascRL} (Casa ${rl.ascRLNaCasaNatal} natal)</strong></div>
                  <div class="rl-kpi-box"><span class="kicker">Regente do Mês Lunar</span><strong>${rl.regenteAscRL} (Casa ${rl.regenteAscRLCasa} RL)</strong></div>
                  <div class="rl-kpi-box"><span class="kicker">Senhor do Ano na RL</span><strong>${rl.senhorAno} · ${rl.senhorAnoPosRL} (C.${rl.senhorAnoCasaRL} RL)</strong></div>
                  <div class="rl-kpi-box"><span class="kicker">Lua no Retorno</span><strong>${rl.luaRLPos} (Casa ${rl.luaRLCasa} RL)</strong></div>
                </div>
                ${svgRl ? `<div class="chart-cell rl-chart-cell" style="margin:8px auto 12px; max-width:340px;"><span class="kicker" style="margin-bottom:5px;">MAPA DA REVOLUÇÃO LUNAR · ${nomeNativo.toUpperCase()}</span>${svgRl}</div>` : ""}
                <h3 class="sub-heading">Planetas na Revolução Lunar (Casa RL / Natal)</h3>
                <div class="table-card allow-split">
                  <table class="data-table tbl-rl-planets">
                    <thead><tr><th>Planeta</th><th>Posição RL</th><th>Casa RL / Nat</th><th>Dignidades</th></tr></thead>
                    <tbody>
                      ${(rl.planetasRL || []).map((p) => `
                        <tr style="${p.angularRL ? `background:${thBg}; font-weight:600;` : ""}">
                          <td><strong>${p.nome}</strong>${p.angularRL ? " ★" : ""}</td>
                          <td style="white-space:nowrap;">${p.formatado}${p.retrograde ? " ℞" : ""}</td>
                          <td>C.${p.casaRL} / C.${p.casaNoNatal}</td>
                          <td>${p.dignidades || "—"}</td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>
                ${rl.luaRetornoAnalise ? `
                <div class="editorial-block allow-flow" style="margin-top:8px;">
                  <h3>Lua de Retorno (Casa ${rl.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${rl.luaRetornoAnalise.dignidadeNatal})</h3>
                  <p style="margin:3px 0;">${rl.luaRetornoAnalise.resumoInterpretativo || `Campo prático do mês: ${rl.luaRetornoAnalise.temaCasaRL}.`}</p>
                  ${(rl.luaRetornoAnalise.separativos || []).length ? `
                    <p style="margin:5px 0 2px;"><strong>Aspectos Separativos (impulso recente em curso):</strong></p>
                    ${rl.luaRetornoAnalise.separativos.map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}` : ""}
                  ${(rl.luaRetornoAnalise.aplicativos || []).length ? `
                    <p style="margin:5px 0 2px;"><strong>Aspectos Aplicativos (próximas semanas):</strong></p>
                    ${rl.luaRetornoAnalise.aplicativos.map((a) => `<p style="margin:2px 0;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</p>`).join("")}` : ""}
                </div>` : ""}
                ${(rl.sobreposicoes || []).length ? `
                <div class="editorial-block allow-flow" style="margin-top:8px;">
                  <h3>Sobreposições Exatas (Revolução Lunar × Natal &amp; Solar de ${nomeNativo})</h3>
                  ${rl.sobreposicoes.map((s) => `<p style="margin:3px 0;">★ ${s}</p>`).join("")}
                </div>` : ""}
                ${(() => {
                    const ascAspectosPdf = getLunarReturnAscAspects(rl, nomeNativo);
                    if (!ascAspectosPdf.length) return "";
                    return `
                <div class="editorial-block allow-flow" style="margin-top:8px;">
                  <h3>Ativações do ASC da Revolução Lunar no Mapa do Par (${ascAspectosPdf.length})</h3>
                  ${ascAspectosPdf.map((ev) => `
                    <div style="margin:6px 0; padding:6px 8px; border-left:2.5px solid ${accent}; background:${blockBg}; border-radius:4px;">
                      <p style="margin:0 0 3px; font-weight:700;">${ev.titulo || ""}</p>
                      ${ev.detalhe ? `<p style="margin:0 0 3px;">${ev.detalhe}</p>` : ""}
                      ${ev.significado ? `<p style="margin:0;"><strong>Significado:</strong> ${ev.significado}</p>` : ""}
                    </div>`).join("")}
                </div>`;
                })()}
                ${(rl.cronologiaInterna || []).length ? `
                <h3 class="sub-heading" style="margin-top:10px;">Cronologia Interna do Mês — Movimento da Lua na RL (${rl.cronologiaInterna.length} gatilhos)</h3>
                <div class="table-card allow-split">
                  <table class="data-table tbl-rl-crono">
                    <thead><tr><th>Data &amp; Hora</th><th>Gatilho &amp; Prioridade</th><th>Leitura Prática</th></tr></thead>
                    <tbody>
                      ${rl.cronologiaInterna.map((ev) => `
                        <tr style="${ev.prioridade === "alta" ? `background:${thBg};` : ""}">
                          <td><strong>${ev.dataBR}</strong><br/><span style="font-size:0.85em; opacity:0.8;">${ev.horaBR}</span></td>
                          <td><strong>${ev.simbolo} ${ev.alvo}</strong><br/><span style="font-size:0.82em; font-weight:600;">${ev.prioridadeLabel || ev.papel}</span><br/><span style="font-size:0.8em; opacity:0.82;">${ev.papel} · Lua ${ev.luaPos}</span></td>
                          <td>${ev.descricao || ""}</td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>` : ""}
              </section>`;
            };

            const rlSecNum = sin ? 5 : 2;
            const rlSectionHtml = [
                rlA ? buildLunarReturnPdfBlock(rlA, nomeA, `SEÇÃO ${rlSecNum}`) : "",
                rlB ? buildLunarReturnPdfBlock(rlB, nomeB, `SEÇÃO ${rlSecNum}B`) : ""
            ].join("");

            const htmlDoc = `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" href="/enif.ico" type="image/x-icon" />
  <title>${tituloDoc}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Symbols+2&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 17mm 14mm;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      @bottom-center {
        content: "— " counter(page) " —";
        font-family: Georgia, serif;
        font-size: 8.5pt;
        color: ${pageNumColor};
      }
    }
    @page :first { margin: 0; @bottom-center { content: none; } }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      color: ${textPrimary};
      font-family: Georgia, "Palatino Linotype", "Book Antiqua", serif;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-toolbar {
      position: fixed;
      top: 14px;
      right: 20px;
      z-index: 9999;
      display: flex;
      gap: 8px;
      align-items: center;
      background: rgba(19, 35, 59, 0.94);
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid rgba(226, 178, 86, 0.6);
      box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    .print-btn {
      background: #d4a64e;
      color: #161108;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-weight: 700;
      cursor: pointer;
      font-size: 0.84rem;
    }
    .report-sheet { max-width: 820px; margin: 0 auto; padding: 20px 14px 48px; }
    .pdf-cover {
      min-height: 268mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 34px 28px;
      margin-bottom: 20px;
      background: ${cardBg};
      border: 1.5px solid ${accent};
      border-radius: 14px;
      page-break-after: always;
      break-after: page;
    }
    .cover-emblem {
      width: 78px;
      height: 78px;
      object-fit: contain;
      border-radius: 16px;
      background: #070b14;
      padding: 8px;
      border: 1.5px solid ${accent};
      margin-bottom: 18px;
    }
    .cover-art {
      max-width: 300px;
      width: 100%;
      max-height: 250px;
      object-fit: cover;
      border-radius: 14px;
      border: 2px solid ${accent};
      margin: 20px auto;
      display: block;
    }
    .kicker {
      font-family: Inter, system-ui, sans-serif;
      font-size: 7.4pt;
      font-weight: 700;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: ${accentStrong};
      display: block;
    }
    .cover-title {
      font-family: Cinzel, Georgia, serif;
      font-size: 19.5pt;
      letter-spacing: 0.04em;
      margin: 8px 0 4px;
      color: ${textPrimary};
    }
    .cover-sub { font-family: Cinzel, Georgia, serif; font-size: 10.5pt; color: ${accentStrong}; margin: 0; }
    .cover-native { font-family: Inter, system-ui, sans-serif; font-size: 11.2pt; font-weight: 700; letter-spacing: 0.1em; color: ${accentStrong}; margin: 12px 0 6px; }
    .cover-meta { font-family: Inter, system-ui, sans-serif; font-size: 8.6pt; color: ${textMuted}; margin: 0; line-height: 1.5; }
    .page-break { break-before: page; page-break-before: always; }
    .chapter-title {
      font-family: Cinzel, Georgia, serif;
      font-size: 12.6pt;
      font-weight: 600;
      color: ${textPrimary};
      border-left: 3.5px solid ${accent};
      padding-left: 11px;
      margin: 4px 0 11px;
    }
    .sub-heading { font-family: Cinzel, Georgia, serif; font-size: 10pt; color: ${accentStrong}; margin: 14px 0 6px; }
    .charts-row {
      display: grid;
      grid-template-columns: ${svgA && svgB ? "1fr 1fr" : "1fr"};
      gap: 12px;
      margin: 10px 0 16px;
      break-inside: avoid;
    }
    .chart-cell {
      text-align: center;
      background: ${blockBg};
      border: 1px solid ${tableBorder};
      border-radius: 10px;
      padding: 9px;
    }
    .chart-cell svg { max-width: ${svgA && svgB ? "325px" : "400px"} !important; width: 100% !important; height: auto !important; margin: 0 auto; display: block; }
    .editorial-block {
      background: ${blockBg};
      border: 1px solid ${tableBorder};
      border-left: 3.5px solid ${accent};
      border-radius: 0 8px 8px 0;
      padding: 9px 13px;
      margin-bottom: 11px;
      break-inside: avoid;
    }
    .editorial-block.allow-flow { break-inside: auto; }
    .editorial-block h3 { font-family: Georgia, serif; font-size: 9.6pt; color: ${accentStrong}; margin: 0 0 5px; }
    .editorial-block p { font-size: 8.5pt; line-height: 1.52; margin: 4px 0; text-align: justify; }
    .table-card { border: 1px solid ${tableBorder}; border-radius: 6px; margin: 6px 0 13px; break-inside: avoid; }
    .table-card.allow-split { break-inside: auto; border: none; border-radius: 0; }
    table.data-table { width: 100%; table-layout: fixed; border-collapse: collapse; font-family: Inter, system-ui, sans-serif; }
    table.data-table th {
      background: ${thBg};
      color: ${accentStrong};
      font-size: 6.9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 5.5px 6px;
      border-top: 1px solid ${tableBorder};
      border-bottom: 1.3px solid ${accent};
      text-align: left;
    }
    table.data-table td {
      padding: 5px 6px;
      font-size: 7.8pt;
      line-height: 1.36;
      border-bottom: 1px solid ${tableBorder};
      vertical-align: top;
      overflow-wrap: break-word;
      color: ${textPrimary};
    }
    table.data-table tbody tr:nth-child(even) { background: ${zebraBg}; }
    .sub-heading, .sec-title { break-after: avoid; page-break-after: avoid; }
    table.data-table thead { display: table-header-group; }
    table.data-table tbody tr { break-inside: avoid; page-break-inside: avoid; }
    table.data-table td, table.data-table th { vertical-align: top; font-variant-numeric: tabular-nums; }
    body { font-variant-emoji: text; }
    .tbl-pilares th:nth-child(1), .tbl-pilares td:nth-child(1) { width: 22%; }
    .tbl-pilares th:nth-child(2), .tbl-pilares td:nth-child(2) { width: 66%; }
    .tbl-pilares th:nth-child(3), .tbl-pilares td:nth-child(3) { width: 12%; text-align: right; white-space: nowrap; }
    .tbl-conv th:nth-child(1), .tbl-conv td:nth-child(1) { width: 20%; }
    .tbl-conv th:nth-child(2), .tbl-conv td:nth-child(2) { width: 11%; white-space: nowrap; }
    .tbl-conv th:nth-child(3), .tbl-conv td:nth-child(3) { width: 18%; }
    .tbl-conv th:nth-child(4), .tbl-conv td:nth-child(4) { width: 51%; }
    .tbl-lotes th:nth-child(1), .tbl-lotes td:nth-child(1) { width: 24%; }
    .tbl-lotes th:nth-child(2), .tbl-lotes td:nth-child(2) { width: 20%; }
    .tbl-lotes th:nth-child(3), .tbl-lotes td:nth-child(3) { width: 20%; }
    .tbl-lotes th:nth-child(4), .tbl-lotes td:nth-child(4) { width: 36%; }
    .tbl-rl th:nth-child(1), .tbl-rl td:nth-child(1) { width: 18%; }
    .tbl-rl th:nth-child(2), .tbl-rl td:nth-child(2) { width: 27%; }
    .tbl-rl th:nth-child(3), .tbl-rl td:nth-child(3) { width: 27%; }
    .tbl-rl th:nth-child(4), .tbl-rl td:nth-child(4) { width: 28%; }
    .tbl-hist th:nth-child(1), .tbl-hist td:nth-child(1) { width: 22%; }
    .tbl-hist th:nth-child(2), .tbl-hist td:nth-child(2) { width: 22%; }
    .tbl-hist th:nth-child(3), .tbl-hist td:nth-child(3) { width: 56%; }
    .rl-kpi-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      margin: 8px 0 11px;
      break-inside: avoid;
    }
    .rl-kpi-box {
      background: ${blockBg};
      border: 1px solid ${tableBorder};
      border-radius: 7px;
      padding: 6px 9px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 7.8pt;
      line-height: 1.35;
    }
    .rl-kpi-box strong { display: block; margin-top: 2px; color: ${textPrimary}; font-size: 8.2pt; }
    .rl-chart-cell { break-inside: avoid; page-break-inside: avoid; }
    .rl-chart-cell svg { max-width: 315px !important; width: 100% !important; height: auto !important; margin: 0 auto; display: block; }
    .tbl-rl-planets th:nth-child(1), .tbl-rl-planets td:nth-child(1) { width: 24%; }
    .tbl-rl-planets th:nth-child(2), .tbl-rl-planets td:nth-child(2) { width: 26%; white-space: nowrap; }
    .tbl-rl-planets th:nth-child(3), .tbl-rl-planets td:nth-child(3) { width: 20%; white-space: nowrap; }
    .tbl-rl-planets th:nth-child(4), .tbl-rl-planets td:nth-child(4) { width: 30%; }
    .tbl-rl-crono { table-layout: fixed; width: 100%; }
    .tbl-rl-crono th, .tbl-rl-crono td { white-space: normal !important; word-wrap: break-word; overflow-wrap: break-word; vertical-align: top; }
    .tbl-rl-crono th:nth-child(1), .tbl-rl-crono td:nth-child(1) { width: 14%; }
    .tbl-rl-crono th:nth-child(2), .tbl-rl-crono td:nth-child(2) { width: 25%; }
    .tbl-rl-crono th:nth-child(3), .tbl-rl-crono td:nth-child(3) { width: 61%; }
    .pdf-conv-card {
      background: ${blockBg};
      border: 1px solid ${tableBorder};
      border-left: 3.5px solid ${accent};
      border-radius: 0 7px 7px 0;
      padding: 7px 10px;
      margin-bottom: 8px;
      break-inside: auto;
      page-break-inside: auto;
    }
    .pdf-conv-head { break-after: avoid; page-break-after: avoid; }
    .pdf-conv-list li { break-inside: avoid; page-break-inside: avoid; }
    .pdf-conv-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      border-bottom: 1px solid ${tableBorder};
      padding-bottom: 3px;
      margin-bottom: 4px;
      font-weight: 700;
      font-size: 8.8pt;
      color: ${accentStrong};
    }
    .pdf-conv-badge {
      font-size: 7.5pt;
      font-weight: 700;
      color: ${textPrimary};
      white-space: nowrap;
    }
    .pdf-conv-meta {
      font-size: 7.4pt;
      line-height: 1.32;
      color: ${textMuted};
      margin-bottom: 4px;
    }
    .pdf-conv-comum {
      font-size: 7.6pt;
      line-height: 1.32;
      color: ${accentStrong};
      margin-bottom: 4px;
      font-weight: 600;
    }
    .pdf-conv-list {
      margin: 3px 0 3px;
      padding-left: 13px;
    }
    .pdf-conv-list li {
      font-size: 7.5pt;
      line-height: 1.3;
      margin-bottom: 2px;
      color: ${textPrimary};
    }
    .pdf-conv-empty {
      font-size: 7.4pt;
      color: ${textMuted};
      margin: 2px 0;
    }
    .pdf-conv-60h {
      margin-top: 4px;
      padding-top: 4px;
      border-top: 1px dashed ${tableBorder};
      font-size: 7.2pt;
      line-height: 1.32;
      color: ${textMuted};
    }
    @media print {
      .print-toolbar { display: none !important; }
      .report-sheet { max-width: 100%; padding: 0; }
      .pdf-cover { min-height: 297mm; height: 297mm; border: none; border-radius: 0; margin: 0; background: transparent; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <button type="button" class="print-btn" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>
  </div>
  <div class="report-sheet">
    <!-- CAPA EDITORIAL -->
    <section class="pdf-cover">
      <img src="/images/uploads/enif.png" onerror="this.onerror=null;this.src='/enif.ico';" alt="Emblema Pégasus" class="cover-emblem" />
      <span class="kicker">AL-MUWĀFAQA &amp; DIREÇÕES NO TEMPO PARA ROMANCE</span>
      <h1 class="cover-title">DOSSIÊ DE RELACIONAMENTOS</h1>
      <p class="cover-sub">PÉGASUS · ASTROLOGIA ÁRABE &amp; MEDIEVAL</p>
      <img src="/images/capitulos/relacionamentos.jpg" onerror="this.style.display='none'" alt="Relacionamentos" class="cover-art" />
      <p class="cover-native">${sin && nomeB ? `${nomeA.toUpperCase()} × ${nomeB.toUpperCase()}` : nomeA.toUpperCase()}</p>
      <p class="cover-meta">Data de Referência: <strong>${dataRefBR}</strong>${sin ? ` · Termômetro Clássico: <strong>${sin.termometro.score}% (${sin.termometro.classificacao})</strong>` : ""}</p>
    </section>

    <!-- DIAGRAMAS NATAIS -->
    ${(svgA || svgB) ? `
    <section class="page-break">
      <span class="kicker">KHARĪṬAT AL-MAWLID · BASE ASTRONÔMICA</span>
      <h2 class="chapter-title">${svgA && svgB ? `Cartas Natais Comparadas (${nomeA} × ${nomeB})` : `Carta Natal — ${nomeA}`}</h2>
      <div class="charts-row">
        ${svgA ? `<div class="chart-cell"><span class="kicker" style="margin-bottom:5px;">MAPA NATAL — ${nomeA.toUpperCase()}</span>${svgA}</div>` : ""}
        ${svgB ? `<div class="chart-cell"><span class="kicker" style="margin-bottom:5px;">MAPA NATAL — ${nomeB.toUpperCase()}</span>${svgB}</div>` : ""}
      </div>
    </section>` : ""}

    ${sinSectionHtml}
    ${drSectionHtml}
    ${rlSectionHtml}
  </div>

</body>
</html>`;

            if (isNative) {
                const fileName = `pegasus-relacionamentos-${local.dataRef || new Date().toISOString().slice(0, 10)}.html`;
                const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 2000);
                window.PegasusBridge?.showOfflineNotice?.("Dossiê de Relacionamentos salvo. Abra no navegador para imprimir em PDF.");
                return;
            }

            if (win && !win.closed) {
                win.document.open();
                win.document.write(htmlDoc);
                win.document.close();
            } else {
                alert("Permita pop-ups para abrir a visualização de impressão/PDF.");
            }
        } catch (err) {
            console.error("[RelacionamentosPDF]", err);
            if (win && !win.closed) {
                win.document.open();
                win.document.write(`<!DOCTYPE html><html lang="pt-BR"><body style="font-family:system-ui,sans-serif;padding:30px;"><h3>Erro ao gerar PDF de Relacionamentos</h3><p>${err.message}</p></body></html>`);
                win.document.close();
            }
        }
    }


    function getLunarReturnAscAspects(rl, nomeNativo) {
        const lista = local.sinDados?.contatosHistoricos || [];
        if (!rl || !rl.dataInicioBR || !lista.length) return [];
        const alvoBadge = `★ Revolução Lunar (${nomeNativo})`;
        const dataIni = String(rl.dataInicioBR).trim();
        return lista.filter((item) => {
            const isRlDono = item.badge === alvoBadge || String(item.titulo || "").includes(`ASC da Revolução Lunar de ${nomeNativo}`);
            if (!isRlDono) return false;
            return String(item.periodoDias || "").includes(dataIni) || String(item.detalhe || "").includes(dataIni);
        });
    }

    function buildLunarReturnSideCard(rl, nomeNativo, secLabel, theme) {
        if (!rl) {
            return `<div class="guide-note" style="margin:0; padding:12px;"><span class="kicker">${secLabel} · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span><p class="muted" style="margin:6px 0 0; font-size:0.8rem;">Revolução Lunar de ${nomeNativo} indisponível para a data selecionada.</p></div>`;
        }
        const svgRl = rl.chartRL && window.ChartWheel
            ? window.ChartWheel.buildWholeSignDiagramSVG({ ...rl.chartRL, nomeMapa: `RL ${nomeNativo} (${rl.dataInicioBR})` }, { theme })
            : "";
        const planetas = Array.isArray(rl.planetasRL) ? rl.planetasRL : [];
        const sobreposicoes = Array.isArray(rl.sobreposicoes) ? rl.sobreposicoes : [];
        const ascAspectos = getLunarReturnAscAspects(rl, nomeNativo);
        const cronologia = Array.isArray(rl.cronologiaInterna) ? rl.cronologiaInterna : [];
        return `
          <div class="guide-note" style="margin:0; padding:14px; background:var(--bg-elevated); border-radius:12px; color:var(--text-primary); border:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
              <div>
                <span class="kicker">${secLabel} · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span>
                <h4 style="margin:2px 0 0; color:var(--accent-strong);">Revolução Lunar Mensal — ${nomeNativo} (${rl.dataInicioBR || ""} a ${rl.dataFimBR || ""})</h4>
              </div>
              <span class="pill">${rl.seitaRL ? `Seita ${rl.seitaRL}` : "Ciclo Lunar"}</span>
            </div>
            ${rl.sinteseMensal ? `<p style="font-size:0.8rem; line-height:1.48; margin:0 0 10px;">${rl.sinteseMensal}</p>` : ""}
            ${(rl.ordemPrioridade || []).length ? `
              <div style="margin:0 0 10px; padding:9px 11px; border-radius:8px; background:var(--bg-card); border-left:3px solid var(--accent); font-size:0.75rem; line-height:1.44;">
                <strong style="color:var(--accent-strong);">Ordem de Prioridade (Os 4 Fatores que Mandam no Mês):</strong>
                ${rl.ordemPrioridade.map((f) => `<div style="margin-top:4px;"><strong>${f.ordem}. ${f.titulo}:</strong> ${f.texto}</div>`).join("")}
              </div>` : ""}
            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px; margin-bottom:10px; font-size:0.76rem;">
              <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
                <div class="muted" style="font-size:0.68rem;">ASC DA REVOLUÇÃO LUNAR</div>
                <strong>${rl.ascRL || "—"}</strong> <span class="muted">(C.${rl.ascRLNaCasaNatal || "?"} natal)</span>
              </div>
              <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
                <div class="muted" style="font-size:0.68rem;">REGENTE DO MÊS LUNAR</div>
                <strong>${rl.regenteAscRL || "—"}</strong> <span class="muted">(C.${rl.regenteAscRLCasa || "?"} RL)</span>
              </div>
              <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
                <div class="muted" style="font-size:0.68rem;">SENHOR DO ANO NA RL</div>
                <strong>${rl.senhorAno || "—"}</strong> <span class="muted">· ${rl.senhorAnoPosRL || ""} (C.${rl.senhorAnoCasaRL || "?"})</span>
              </div>
              <div style="padding:7px 9px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border);">
                <div class="muted" style="font-size:0.68rem;">LUA NO RETORNO</div>
                <strong>${rl.luaRLPos || "—"}</strong> <span class="muted">(C.${rl.luaRLCasa || "?"} RL)</span>
              </div>
            </div>
            ${svgRl ? `<div style="overflow-x:auto; margin:8px 0 10px; text-align:center;"><div style="max-width:320px; margin:0 auto;">${svgRl}</div></div>` : ""}
            ${planetas.length ? `
              <div class="table-wrap" style="margin:6px 0 8px; max-height:220px; overflow:auto;">
                <table class="data-table" style="font-size:0.75rem;">
                  <thead><tr><th>Planeta</th><th>Posição RL</th><th>C. RL/Nat</th><th>Dignidades</th></tr></thead>
                  <tbody>
                    ${planetas.map((p) => `
                      <tr>
                        <td><strong>${p.nome}</strong>${p.angularRL ? " ★" : ""}</td>
                        <td style="white-space:nowrap;">${p.formatado || ""}${p.retrograde ? " ℞" : ""}</td>
                        <td>C.${p.casaRL || "?"}/C.${p.casaNoNatal || "?"}</td>
                        <td>${p.dignidades || "—"}</td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>` : ""}
            ${rl.luaRetornoAnalise ? `
              <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.76rem; line-height:1.45;">
                <strong style="color:var(--accent-strong);">Lua de Retorno (Casa ${rl.luaRetornoAnalise.casaRL} RL · Dignidade Natal: ${rl.luaRetornoAnalise.dignidadeNatal}):</strong>
                <div style="margin-top:3px;">${rl.luaRetornoAnalise.resumoInterpretativo || `Palco prático do mês: ${rl.luaRetornoAnalise.temaCasaRL}.`}</div>
                ${(rl.luaRetornoAnalise.separativos || []).length ? `
                  <div style="margin-top:5px;">
                    <strong>Separativos (em curso):</strong>
                    ${rl.luaRetornoAnalise.separativos.map((a) => `<div class="muted" style="margin-top:3px;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
                  </div>` : ""}
                ${(rl.luaRetornoAnalise.aplicativos || []).length ? `
                  <div style="margin-top:5px;">
                    <strong>Aplicativos (próximas semanas):</strong>
                    ${rl.luaRetornoAnalise.aplicativos.map((a) => `<div style="margin-top:3px;">• <strong>${a.titulo || a.planeta}:</strong> ${a.interpretacao || a.texto}</div>`).join("")}
                  </div>` : ""}
              </div>` : ""}
            ${sobreposicoes.length ? `
              <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border); font-size:0.76rem;">
                <strong style="color:var(--accent-strong);">Sobreposições Exatas (RL × Natal &amp; Solar):</strong>
                ${sobreposicoes.map((s) => `<div style="margin-top:2px;">★ ${s}</div>`).join("")}
              </div>` : ""}
            ${ascAspectos.length ? `
              <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.76rem;">
                <strong style="color:var(--accent-strong);">Ativações do ASC da Revolução Lunar no Mapa do Par (${ascAspectos.length}):</strong>
                ${ascAspectos.map((ev) => `
                  <div style="margin-top:6px; padding:8px 10px; border-radius:8px; background:var(--bg-card); border-left:3px solid var(--accent);">
                    <div style="font-weight:700; color:var(--text-primary);">${ev.titulo || ""}</div>
                    ${ev.detalhe ? `<div style="margin-top:3px; line-height:1.42;">${ev.detalhe}</div>` : ""}
                    ${ev.significado ? `<div class="muted" style="margin-top:3px; line-height:1.42;"><strong>Significado:</strong> ${ev.significado}</div>` : ""}
                  </div>`).join("")}
              </div>` : ""}
            ${cronologia.length ? `
              <div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.75rem;">
                <strong style="color:var(--accent-strong);">Cronologia Interna do Mês — Movimento da Lua na RL (${cronologia.length}):</strong>
                <div class="table-wrap" style="margin-top:6px; max-height:280px; overflow:auto;">
                  <table class="data-table" style="font-size:0.73rem;">
                    <thead><tr><th>Data &amp; Hora</th><th>Gatilho &amp; Interpretação</th><th>Papel</th></tr></thead>
                    <tbody>
                      ${cronologia.map((ev) => `
                        <tr style="${ev.tipo === "angulo" ? "background:var(--accent-soft);" : ""}">
                          <td style="white-space:nowrap; vertical-align:top;"><strong>${ev.dataBR}</strong><div class="muted" style="font-size:0.69rem;">${ev.horaBR}</div></td>
                          <td style="line-height:1.4;">
                            <strong>${ev.simbolo} ${ev.alvo}</strong> <span class="muted" style="font-size:0.69rem;">(Lua ${ev.luaPos})</span>
                            ${ev.descricao ? `<div style="margin-top:2px; font-size:0.71rem;">${ev.descricao}</div>` : ""}
                          </td>
                          <td style="vertical-align:top;"><span class="pill ${ev.prioridade === "alta" ? "pill-ok" : (ev.prioridade === "cautela" ? "pill-warn" : "")}" style="font-size:0.66rem;">${ev.prioridadeLabel || ev.papel}</span><div class="muted" style="font-size:0.68rem; margin-top:2px;">${ev.papel}</div></td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </div>` : ""}
          </div>`;
    }

    async function carregarSecao5LunarMensal() {
        const host = document.getElementById("rel-secao-5-lunar-mensal");
        if (!host || !local.mapaId) return;
        const nomeA = local.sinDados?.mapaA?.nome || local.mapa?.nome || "Nativo A";
        const nomeB = local.sinDados?.mapaB?.nome || (local.mapas || []).find((m) => m.id === local.otherId)?.nome || "Nativo B";
        const temPar = Boolean(local.otherId && local.otherId !== local.mapaId);
        const cacheKey = `${local.mapaId}|${temPar ? local.otherId : ""}|${local.dataRef}`;
        const theme = window.State?.theme === "dark" ? "dark" : "light";

        if (local.rlCacheKey !== cacheKey) {
            host.innerHTML = `<div class="guide-note" style="padding:10px 12px; font-size:0.8rem;"><span class="kicker">SEÇÃO 5 · AL-TAḤWĪL AL-SHAHRĪ (~27,3 DIAS)</span><span class="muted">Carregando Revolução Lunar Mensal de ${nomeA}${temPar ? ` e ${nomeB}` : ""}...</span></div>`;
            const [resA, resB] = await Promise.all([
                fetch(`/api/mapas/${encodeURIComponent(local.mapaId)}/revolucao-lunar?data=${encodeURIComponent(local.dataRef)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
                temPar
                    ? fetch(`/api/mapas/${encodeURIComponent(local.otherId)}/revolucao-lunar?data=${encodeURIComponent(local.dataRef)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
                    : Promise.resolve(null)
            ]);
            local.rlA = resA && resA.ok ? resA : null;
            local.rlB = resB && resB.ok ? resB : null;
            local.rlCacheKey = cacheKey;
        }

        const cardA = buildLunarReturnSideCard(local.rlA, nomeA, "SEÇÃO 5", theme);
        const cardB = temPar ? buildLunarReturnSideCard(local.rlB, nomeB, "SEÇÃO 5B", theme) : "";
        host.innerHTML = temPar
            ? `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:14px; align-items:start;">${cardA}${cardB}</div>`
            : cardA;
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
              <button type="button" class="btn btn-sm ${local.subMode === "sinastria" ? "btn-primary" : "btn-ghost"}" data-rel-mode="sinastria">Comparar Dois Mapas (Teste de Vínculo)</button>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <label for="rel-data-ref" style="font-size:0.8rem;">Data de referência:</label>
              <input type="date" id="rel-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.82rem;" />
              <button type="button" class="btn btn-sm btn-ghost" id="btn-rel-atualizar-data">Atualizar</button>
              <button type="button" class="btn btn-sm btn-primary" id="btn-rel-exportar-pdf">📄 Exportar PDF</button>
            </div>
          </div>
        </section>

        ${local.loading
                ? `<section class="card col-12"><p class="muted">Calculando Direções no Tempo, Lotes, Liberação Zodiacal de Eros, Revolução Solar e sincronias...</p></section>`
                : (local.subMode === "direcoes_romance"
                    ? renderDirecoesRomanceHTML()
                    : local.subMode === "radar"
                        ? renderRadarIndividualHTML()
                        : renderSinastriaHTML())}
      </div>`;
        carregarSecao5LunarMensal();
    }

    function bindOnce() {
        if (local.bound) return;
        local.bound = true;

        document.addEventListener("change", (e) => {
            if (!e.target.closest("#relacionamentos-root")) return;
            if (e.target.id === "rel-select-other") {
                local.otherId = e.target.value;
            } else if (e.target.id === "rel-data-ref") {
                local.dataRef = e.target.value;
            }
        });

        document.addEventListener("click", (e) => {
            if (!e.target.closest("#relacionamentos-root")) return;
            if (e.target.closest("details") || e.target.closest("summary")) return;

            const modeBtn = e.target.closest("[data-rel-mode]");
            if (modeBtn) {
                local.subMode = modeBtn.dataset.relMode;
                if (local.subMode === "sinastria" && !local.sinDados && local.otherId) carregarSinastria();
                else draw();
                return;
            }

            const scopeBtn = e.target.closest("[data-rom-scope]");
            if (scopeBtn) {
                local.romanceScope = scopeBtn.dataset.romScope;
                if (local.romanceScope === "comparar" && !local.sinDados && local.otherId) carregarSinastria();
                else draw();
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
                if (local.subMode === "sinastria" || (local.subMode === "direcoes_romance" && local.romanceScope === "comparar")) {
                    carregarIndividual();
                    carregarSinastria();
                } else {
                    carregarIndividual();
                }
                return;
            }

            if (e.target.id === "btn-rel-calc-sinastria") {
                carregarSinastria();
                return;
            }

            if (e.target.id === "btn-rel-exportar-pdf") {
                exportarRelacionamentosPDF();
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
        if (!local.otherId || local.otherId === mapa.id || !outros.some((m) => m.id === local.otherId)) {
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
})();