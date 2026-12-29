/**
 * public/js/partnerships-ui.js
 * Módulo visual independente de Parcerias, Amor & Casamento (al-Tazwīj wa-l-Maḥabba)
 * Estrutura completa espelhada em Carreira & Riqueza:
 * - Senhor da União & Significadores Afetivos + Descendente & Almuten C7
 * - Ressonâncias Ocultas (Recepção, Dodecatemórias, Antíscia e Estrelas Fixas Partís)
 * - Matriz de Dinâmicas & Perfis de Parceria (Top 3 Arquétipos)
 * - Triplicidades de Doroteu (Casa 7 e Casa 5)
 * - 6 Lotes Relacionais Clássicos (Regra de Dois Eixos)
 * - Liberação Zodiacal de Eros (L1/L2 + Picos ★ + LB ⚡)
 * - Linha do Tempo Anual Afetiva (18–75 anos · SVG interativo) + Radar 12 Meses (varredura diária)
 */

window.PartnershipsUI = (() => {
  const local = {
    mapaId: null,
    dataRef: new Date().toISOString().slice(0, 10),
    dados: null,
    selectedMonth: 0,
    selectedYear: new Date().getFullYear(),
    yearWindowStart: Math.max(18, new Date().getFullYear() - 5),
    yearWindowSpan: 15,
    loading: false,
    host: null
  };

  const san = (s) => (window.sanitizeAstroText ? window.sanitizeAstroText(s) : String(s || ""));

  function buildRadarSVG(radar = [], selectedIdx = 0) {
    if (!radar.length) return "";
    const W = 760, H = 195, padL = 36, padR = 16, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / radar.length;
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

    const bars = radar.map((m, i) => {
      const cx = padL + step * i + step / 2;
      const bw = Math.min(16, step * 0.28);
      const yP = yOf(m.scoreParceria);
      const yR = yOf(m.scoreRomance);
      const sel = i === selectedIdx;
      return `
        <g data-par-month="${i}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.44}" y="${padT - 4}" width="${step * 0.88}" height="${plotH + 8}" rx="6" fill="var(--accent-soft)" opacity="0.45"/>` : ""}
          <rect x="${cx - bw - 1.5}" y="${yP}" width="${bw}" height="${Math.max(2, padT + plotH - yP)}" rx="3" fill="var(--accent)" opacity="${sel ? 1 : 0.78}"/>
          <rect x="${cx + 1.5}" y="${yR}" width="${bw}" height="${Math.max(2, padT + plotH - yR)}" rx="3" fill="var(--success)" opacity="${sel ? 1 : 0.78}"/>
          <text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10" fill="${sel ? "var(--accent-strong)" : "var(--text-muted)"}" font-weight="${sel ? "700" : "500"}">${m.rotuloCurto}</text>
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        ${[0, 50, 100].map((g) => `
          <line x1="${padL}" y1="${yOf(g)}" x2="${W - padR}" y2="${yOf(g)}" stroke="var(--border)" stroke-dasharray="${g === 0 ? "" : "3,3"}" opacity="0.7"/>
          <text x="${padL - 6}" y="${yOf(g) + 3}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${g}%</text>
        `).join("")}
        ${bars}
      </svg>`;
  }

  function buildLifetimeTimelineSVG(anos = [], selectedYear = null) {
    if (!anos.length) return "";
    const W = 780, H = 205, padL = 36, padR = 16, padT = 22, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / anos.length;
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

    const bars = anos.map((a, i) => {
      const cx = padL + step * i + step / 2;
      const bw = Math.min(18, Math.max(6, step * 0.34));
      const yG = yOf(a.indiceGeral);
      const sel = a.ano === selectedYear;
      const fillCol = a.zrPicoMax ? "var(--success)" : (a.zrPico ? "var(--accent-strong)" : "var(--accent)");
      const showLabel = anos.length <= 20 || i % Math.ceil(anos.length / 18) === 0 || sel;
      return `
        <g data-par-year="${a.ano}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.45}" y="${padT - 6}" width="${step * 0.9}" height="${plotH + 10}" rx="6" fill="var(--accent-soft)" opacity="0.55"/>` : ""}
          <rect x="${cx - bw / 2}" y="${yG}" width="${bw}" height="${Math.max(3, padT + plotH - yG)}" rx="3" fill="${fillCol}" opacity="${sel ? 1 : 0.8}"/>
          ${a.zrPicoMax ? `<text x="${cx}" y="${Math.max(12, yG - 4)}" text-anchor="middle" font-size="10" fill="var(--success)">★</text>` : (a.zrLB ? `<text x="${cx}" y="${Math.max(12, yG - 4)}" text-anchor="middle" font-size="9" fill="var(--accent-strong)">⚡</text>` : "")}
          ${showLabel ? `<text x="${cx}" y="${H - 18}" text-anchor="middle" font-size="9.5" fill="${sel ? "var(--accent-strong)" : "var(--text-muted)"}" font-weight="${sel ? "700" : "500"}">${a.ano}</text>
          <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">${a.idade}a</text>` : ""}
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        ${[0, 50, 100].map((g) => `
          <line x1="${padL}" y1="${yOf(g)}" x2="${W - padR}" y2="${yOf(g)}" stroke="var(--border)" stroke-dasharray="${g === 0 ? "" : "3,3"}" opacity="0.7"/>
          <text x="${padL - 6}" y="${yOf(g) + 3}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${g}%</text>
        `).join("")}
        ${bars}
      </svg>`;
  }

  async function fetchData(mapaId, dataRef) {
    local.loading = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/parcerias?data=${encodeURIComponent(dataRef)}`);
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      local.dados = json;
      local.selectedMonth = 0;
      const anoRef = Number(String(dataRef || "").slice(0, 4)) || new Date().getFullYear();
      local.selectedYear = anoRef;
      const tl = json.linhaTempoAnual?.anos || [];
      if (tl.length) {
        const minY = tl[0].ano;
        const maxY = tl[tl.length - 1].ano;
        const clamped = Math.max(minY, Math.min(maxY, anoRef));
        local.selectedYear = clamped;
        local.yearWindowStart = Math.max(minY, Math.min(maxY - local.yearWindowSpan + 1, clamped - 5));
      }
    } catch (err) {
      local.dados = { erro: err.message };
    } finally {
      local.loading = false;
      draw();
    }
  }

  function draw() {
    const el = local.host;
    if (!el) return;

    if (local.loading) {
      el.innerHTML = `<div class="muted" style="padding:18px 0;">Calculando Senhor da União, Almuten do Descendente, Ressonâncias, 6 Lotes Relacionais, Liberação Zodiacal de Eros, Linha do Tempo Anual (18–75 anos) e Radar Afetivo de 12 Meses...</div>`;
      return;
    }
    if (!local.dados || local.dados.erro) {
      el.innerHTML = `<p style="color:var(--danger);">Erro ao carregar Parcerias: ${local.dados?.erro || "sem dados"}</p>`;
      return;
    }

    const d = local.dados;
    const lu = d.lordOfUnion;
    const dsc = lu?.descendente;
    const res = d.ressonancias;
    const zr = d.zrEros;
    const radar = d.radar12Meses || [];
    const mes = radar[local.selectedMonth] || radar[0];

    const tlFull = d.linhaTempoAnual?.anos || [];
    const tlMinY = tlFull[0]?.ano || 2013;
    const tlMaxY = tlFull[tlFull.length - 1]?.ano || 2070;
    const winStart = Math.max(tlMinY, Math.min(tlMaxY - local.yearWindowSpan + 1, local.yearWindowStart));
    const winSlice = tlFull.filter((a) => a.ano >= winStart && a.ano < winStart + local.yearWindowSpan);
    const anoSel = tlFull.find((a) => a.ano === local.selectedYear) || winSlice[0] || tlFull[0];

    el.innerHTML = `
      <div id="parcerias-root">
        <div class="card-header" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
          <div>
            <span class="kicker">AL-TAZWĪJ WA-L-MAḤABBA · ${d.mapa.nome.toUpperCase()} (SEITA ${String(d.mapa.seita || "DIURNA").toUpperCase()})</span>
            <h3 class="serif-title" style="margin:2px 0 0;">Parcerias, Amor, Casamento &amp; Ciclos Afetivos</h3>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="date" id="par-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
            <button type="button" class="btn btn-sm btn-primary" id="btn-par-atualizar">Atualizar Radar</button>
          </div>
        </div>

        <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
          <strong>Síntese Executiva:</strong> ${san(d.sinteseExecutiva)}
        </div>

        <details class="interp-item" style="margin-bottom:14px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong);">Como ler esta seção: Senhor da União, Descendente, Ressonâncias e Triplicidades ▾</summary>
          <div style="margin-top:8px; font-size:0.81rem; line-height:1.52;">
            <p style="margin:0 0 6px;">• <strong>Senhor da União &amp; Significadores Afetivos (Ptolomeu IV.5 / Doroteu / Abū Maʿshar):</strong> Cruza o <strong>Regente da Casa 7</strong>, <strong>Vênus</strong> (significadora universal do amor e concórdia) e o <strong>Co-significador por Sexo</strong> (Lua em cartas masculinas; Sol e Marte em cartas femininas), pontuando angularidade em Alcabitius, dignidades essenciais e ligação aos Lotes Relacionais.</p>
            <p style="margin:0 0 6px;">• <strong>Descendente (Casa 7) &amp; Almuten do Descendente:</strong> O signo da Casa 7 revela o estilo de parceria que você busca; seu <strong>Regente</strong> e o <strong>Almuten do grau do Descendente</strong> indicam quem sustenta de fato a estabilidade do compromisso.</p>
            <p style="margin:0 0 6px;">• <strong>Ressonâncias Ocultas (Recepção, Dodecatemórias, Antíscia &amp; Estrelas Fixas Partís):</strong> Mostram conexões discretas que reforçam a afinidade e explicam encontros marcantes além dos aspectos visíveis.</p>
            <p style="margin:0;">• <strong>Triplicidades de Doroteu (Casa 7 e Casa 5):</strong> Dividem o amadurecimento afetivo e conjugal em <strong>3 fases da vida</strong> (juventude, maturidade e apoio contínuo).</p>
          </div>
        </details>

        <div class="qe-grid-2" style="margin-bottom:14px;">
          <div class="interp-item" style="border-left:3.5px solid var(--accent);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kicker">SENHOR DA UNIÃO (SIGNIFICADOR DOMINANTE)</span>
              <span class="pill pill-ok">${lu?.principal?.planeta || "—"} · ${lu?.principal?.pontos ?? 0} pts</span>
            </div>
            <h4 style="margin:4px 0;">${lu?.principal?.perfil?.titulo || "—"}</h4>
            <p style="font-size:0.82rem; margin:0 0 6px;"><strong>Posição:</strong> ${lu?.principal?.posicao || "—"} (Casa ${lu?.principal?.casa || "—"} SI / C.${lu?.principal?.casaAlcabitius || "—"} Alc.) · <strong>Condição:</strong> ${san(lu?.principal?.condicaoResumo || "—")}</p>
            <p style="font-size:0.81rem; margin:0 0 6px;"><strong>Estilo no Vínculo:</strong> ${san(lu?.principal?.perfil?.estilo || "—")}</p>
            <p style="font-size:0.81rem; margin:0 0 6px;"><strong>Ambientes Favoráveis:</strong> ${san(lu?.principal?.perfil?.ambiente || "—")}</p>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
              ${(lu?.principal?.motivos || []).map((m) => `<span class="pill">${m}</span>`).join("")}
            </div>
            <p class="muted" style="font-size:0.77rem; margin-top:8px;"><strong>Critério de Desempate:</strong> ${san(lu?.criterioDesempate || "")}</p>
          </div>

          <div class="interp-item">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kicker">DESCENDENTE (CASA 7) &amp; ALMUTEM DA PARCERIA</span>
              <span class="pill">Almutem DSC: ${dsc?.almutemDsc?.vencedor || "—"} (${dsc?.almutemDsc?.pontos ?? 0} pts)</span>
            </div>
            <h4 style="margin:4px 0;">Descendente em ${dsc?.signo || "—"} (${dsc?.posicao || "—"}) · Regente: ${dsc?.regente?.planeta || "—"}</h4>
            <p style="font-size:0.81rem; margin:0 0 5px;"><strong>Posição do Regente C7:</strong> ${dsc?.regente?.posicao || "—"} (Casa ${dsc?.regente?.casa || "—"} SI / C.${dsc?.regente?.casaAlcabitius || "—"} Alc.)</p>
            <p style="font-size:0.81rem; margin:0 0 5px;"><strong>Condição:</strong> ${san(dsc?.regente?.condicaoResumo || "—")}</p>
            <p style="font-size:0.8rem; margin:0 0 8px;"><strong>Ocupantes na Casa 7:</strong> ${dsc?.ocupantes?.length ? dsc.ocupantes.join(", ") : "Nenhum planeta residente (ritmo guiado diretamente pelo Regente C7)."}</p>
            <div style="margin-top:6px;">
              <strong style="font-size:0.78rem;">Ranking dos Significadores Afetivos do Mapa:</strong>
              ${(lu?.ranking || []).map((r) => `
                <div style="display:flex; justify-content:space-between; font-size:0.79rem; padding:4px 0; border-bottom:1px dashed var(--border);">
                  <span><strong>${r.planeta}</strong> (${r.posicao}, C.${r.casa})</span>
                  <span class="pill ${r.planeta === lu?.principal?.planeta ? "pill-ok" : ""}">${r.pontos ?? 0} pts</span>
                </div>`).join("")}
            </div>
          </div>
        </div>

        ${res ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3px solid ${res.nivel === "Forte" ? "var(--success)" : "var(--border)"};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="kicker">RESSONÂNCIAS OCULTAS &amp; TESTEMUNHOS DE APOIO (RECEPÇÃO · DODECATEMÓRIA · ANTÍSCIA · ESTRELAS PARTÍS)</span>
            <span class="pill ${res.nivel === "Forte" ? "pill-ok" : ""}">${res.nivel}</span>
          </div>
          <p style="font-size:0.82rem; margin:6px 0 8px;">${san(res.resumo)}</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px;">
            ${(res.dodecatemorias || []).map((dod) => `
              <div style="padding:7px 9px; border-radius:8px; border:1px solid var(--border); background:var(--bg-elevated); font-size:0.78rem;">
                <strong>Dodecatemória · ${dod.origem}:</strong> ${dod.posicao} (Casa ${dod.casa}, reg. ${dod.regente})
                <div class="muted" style="font-size:0.73rem; margin-top:2px;">Conecta a ${dod.tema}.</div>
              </div>`).join("")}
          </div>
          ${res.recepcoes?.length ? `<div style="margin-top:8px; font-size:0.79rem;">${res.recepcoes.map((r) => `<p style="margin:3px 0;">✓ ${san(r)}</p>`).join("")}</div>` : ""}
          ${res.antisciaHits?.length ? `<div style="margin-top:6px; font-size:0.79rem;">${res.antisciaHits.map((a) => `<p style="margin:3px 0;">✦ ${san(a.nota)}</p>`).join("")}</div>` : ""}
          ${res.estrelasPartis?.length ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
              ${res.estrelasPartis.map((e) => `<span class="pill pill-ok">★ ${e.estrela} ☌ ${e.alvo} (${e.orb}° · ${e.natureza})</span>`).join("")}
            </div>` : ""}
        </div>` : ""}

        ${Array.isArray(d.perfisParceria) && d.perfisParceria.length ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3.5px solid var(--accent-strong);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="kicker">DINÂMICAS &amp; PERFIS DE PARCERIA (MATRIZ DOS 6 ARQUÉTIPOS RELACIONAIS)</span>
            <span class="pill pill-ok">Top ${d.perfisParceria.length} Compatíveis</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:8px; margin-top:8px;">
            ${d.perfisParceria.map((pf, idx) => `
              <div style="padding:9px 11px; border-radius:9px; border:1px solid var(--border); background:var(--bg-elevated);">
                <div style="font-weight:700; font-size:0.82rem; color:var(--accent-strong);">${idx + 1}. ${pf.titulo}</div>
                <div style="font-size:0.78rem; margin-top:4px; line-height:1.42;">${san(pf.perfil)}</div>
                <div style="font-size:0.75rem; margin-top:4px;"><strong>Onde floresce:</strong> ${san(pf.ambiente)}</div>
                ${pf.motivo ? `<div class="muted" style="font-size:0.72rem; margin-top:4px;">Base no mapa: ${pf.motivo}</div>` : ""}
              </div>`).join("")}
          </div>
        </div>` : ""}

        <div class="qe-grid-2" style="margin-bottom:14px;">
          ${[
            { titulo: "Trajetória do Casamento (Triplicidade Casa 7)", obj: d.triplicidadeCasamento },
            { titulo: "Trajetória do Romance (Triplicidade Casa 5)", obj: d.triplicidadeRomance }
          ].filter(({ obj }) => obj).map(({ titulo, obj }) => `
            <div class="interp-item">
              <span class="kicker">${titulo.toUpperCase()} · ${(obj.signo || "").toUpperCase()} (${(obj.elemento || "").toUpperCase()})</span>
              <p style="font-size:0.8rem; margin:4px 0 8px;">${san(obj.diagnostico || obj.tendencia || "")}</p>
              ${(obj.fases || []).map((f) => `
                <div style="padding:6px 8px; border-radius:7px; border:1px solid var(--border); margin-bottom:5px; font-size:0.78rem;">
                  <strong>${f.fase}:</strong> ${f.planeta} (${f.posicao}, C.${f.casa})
                  <div class="muted" style="font-size:0.74rem; margin-top:2px;">${san(f.status)}</div>
                </div>`).join("")}
            </div>`).join("")}
        </div>

        <div class="interp-item" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
            <span class="kicker">6 LOTES RELACIONAIS CLÁSSICOS (AL-SIHĀM · REGRA DE DOIS EIXOS)</span>
            <span class="pill">Regente vê Lote → Lote vê Ascendente</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:8px;">
            ${(d.lotes || []).map((l) => `
              <div style="padding:9px 11px; border-radius:9px; border:1px solid var(--border); background:var(--bg-elevated);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong style="font-size:0.83rem; color:var(--accent-strong);">${l.nome}</strong>
                  <span class="pill ${l.regenteVeLote && l.loteVeAsc ? "pill-ok" : ""}" style="font-size:0.7rem;">${l.posicao} · C.${l.casa}</span>
                </div>
                <div class="muted" style="font-size:0.73rem; font-style:italic; margin:2px 0 5px;">${l.arabe} · Dispositor: ${l.dispositor} (C.${l.dispositorCasa}) · ${l.formula}</div>
                <p style="font-size:0.78rem; margin:0; line-height:1.45;">${san(l.leituraPersonalizada)}</p>
              </div>`).join("")}
          </div>
        </div>

        ${zr ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3px solid var(--accent);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="kicker">LIBERAÇÃO ZODIACAL DE EROS (VETTIUS VALENS · L1 &amp; L2)</span>
            <span class="pill pill-ok">Eros: ${zr.erosPos}</span>
          </div>
          <p style="font-size:0.81rem; margin:6px 0 8px;">${san(zr.resumo)}</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Subcapítulo L2</th><th>Regente</th><th>Casa Natal</th><th>Período</th><th>Sinalização</th></tr>
              </thead>
              <tbody>
                ${(zr.l2Lista || []).map((row) => `
                  <tr style="${row.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td>${row.signo}${row.ativo ? " (Ativo)" : ""}</td>
                    <td>${row.regente}</td>
                    <td>Casa ${row.casaNatal}</td>
                    <td>${row.inicioBR} – ${row.fimBR}</td>
                    <td>${row.isPicoMaximo ? "★ Pico Máximo" : row.isPico ? "★ Período de Pico" : "Fluxo Regular"}${row.isLB ? " · ⚡ LB" : ""}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>` : ""}

        ${tlFull.length ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3.5px solid var(--accent);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <div>
              <span class="kicker">LINHA DO TEMPO ANUAL AFETIVA DE VIDA INTEIRA (18 A 75 ANOS)</span>
              <h4 style="margin:2px 0 0;">Grandes Ciclos de Parceria &amp; Romance (${winStart}–${Math.min(tlMaxY, winStart + local.yearWindowSpan - 1)})</h4>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="btn btn-xs btn-ghost" id="par-tl-prev">◀ −15 anos</button>
              <button type="button" class="btn btn-xs btn-ghost" id="par-tl-now">Ano Atual</button>
              <button type="button" class="btn btn-xs btn-ghost" id="par-tl-next">+15 anos ▶</button>
            </div>
          </div>

          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px; align-items:center;">
            <span class="muted" style="font-size:0.75rem;"><strong>6 Anos de Maior Culminação Afetiva:</strong></span>
            ${(d.linhaTempoAnual.topAnos || []).map((t) => `
              <button type="button" class="btn btn-xs ${t.ano === local.selectedYear ? "btn-primary" : "btn-ghost"}" data-par-jump-year="${t.ano}">★ ${t.ano} (${t.idade}a · ${t.indiceGeral}%)</button>
            `).join("")}
          </div>

          ${buildLifetimeTimelineSVG(winSlice, local.selectedYear)}

          ${anoSel ? `
          <div style="margin-top:8px; padding:10px 12px; border-radius:9px; border:1px solid var(--border-strong); background:var(--bg-elevated);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong>${anoSel.ano} (${anoSel.idade} anos) · Profecção Casa ${anoSel.profCasa} (${anoSel.profSigno}, Senhor do Ano ${anoSel.senhorAno}) · ZR Eros ${anoSel.zrL1}/${anoSel.zrL2}</strong>
              <div style="display:flex; gap:6px; align-items:center;">
                <span class="pill pill-ok">Índice ${anoSel.indiceGeral}% (Parceria ${anoSel.scoreParceria}% · Romance ${anoSel.scoreRomance}%)</span>
                <button type="button" class="btn btn-xs btn-primary" data-par-open-radar-year="${anoSel.ano}">Ver Radar Mensal de ${anoSel.ano}</button>
              </div>
            </div>
            <ul style="margin:6px 0 0 18px; font-size:0.79rem; line-height:1.45;">
              ${(anoSel.marcos || []).map((m) => `<li>${san(m)}</li>`).join("")}
            </ul>
          </div>` : ""}
        </div>` : ""}

        ${radar.length ? `
        <div class="interp-item" style="border-left:3.5px solid var(--success);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <div>
              <span class="kicker">RADAR AFETIVO DE 12 MESES (VARREDURA DIÁRIA · DIA 1 AO FIM DO MÊS)</span>
              <h4 style="margin:2px 0 0;">Gatilhos Exatos de Parceria (Dourado) &amp; Romance (Verde)</h4>
            </div>
            <span class="pill pill-ok">Clique em um mês no gráfico</span>
          </div>

          ${buildRadarSVG(radar, local.selectedMonth)}

          ${mes ? `
          <div style="margin-top:10px; padding:11px 13px; border-radius:10px; border:1px solid var(--border); background:var(--bg-elevated);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              <strong>${mes.rotuloCompleto} · Profecção Mensal Casa ${mes.profMensalCasa} (${mes.regMensal}) · Senhor do Ano: ${mes.senhorAno}</strong>
              <span class="pill pill-ok">Índice ${mes.indiceGeral}% (Parceria ${mes.scoreParceria}% · Romance ${mes.scoreRomance}%)</span>
            </div>
            ${mes.destaques?.length ? `<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;">${mes.destaques.map((x) => `<span class="pill">${x}</span>`).join("")}</div>` : ""}
            ${mes.gatilhos?.length ? `
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${mes.gatilhos.map((g) => `
                  <div style="padding:7px 10px; border-radius:8px; border:1px solid ${g.isForte ? "var(--border-strong)" : "var(--border)"}; background:var(--bg-card); font-size:0.79rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span><strong>${g.dataBR}</strong> · <strong>${g.transito}</strong> em ${g.aspecto} com <strong>${g.alvo}</strong> (orbe ${g.orb}°)</span>
                      <span>
                        ${g.isForte ? `<span class="pill pill-ok" style="font-size:0.69rem;">★ Gatilho Forte</span>` : ""}
                        ${g.isSenhorAno ? `<span class="pill" style="font-size:0.69rem;">Cronocrator</span>` : ""}
                        ${g.isDispositorLote ? `<span class="pill" style="font-size:0.69rem;">Dispositor do Lote</span>` : ""}
                      </span>
                    </div>
                    <p style="margin:4px 0 0; line-height:1.45;">${san(g.interpretacao)}</p>
                  </div>`).join("")}
              </div>` : `<p class="muted" style="font-size:0.8rem; margin:4px 0 0;">Sem trânsitos partís sobre os pontos afetivos neste mês; ritmo guiado pela Profecção Mensal da Casa ${mes.profMensalCasa}.</p>`}
          </div>` : ""}
        </div>` : ""}
      </div>
    `;

    bindEvents();
    if (typeof window.sanitizePegasusContainer === "function") {
      window.sanitizePegasusContainer(el);
    }
  }

  function bindEvents() {
    const el = local.host;
    if (!el) return;

    el.querySelector("#btn-par-atualizar")?.addEventListener("click", () => {
      const val = el.querySelector("#par-data-ref")?.value;
      if (val) local.dataRef = val;
      if (local.mapaId) fetchData(local.mapaId, local.dataRef);
    });

    el.querySelectorAll("[data-par-month]").forEach((g) => {
      g.addEventListener("click", () => {
        local.selectedMonth = Number(g.dataset.parMonth) || 0;
        draw();
      });
    });

    el.querySelectorAll("[data-par-year]").forEach((g) => {
      g.addEventListener("click", () => {
        local.selectedYear = Number(g.dataset.parYear);
        draw();
      });
    });

    el.querySelectorAll("[data-par-jump-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.parJumpYear);
        local.selectedYear = y;
        local.yearWindowStart = y - 5;
        draw();
      });
    });

    el.querySelectorAll("[data-par-open-radar-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.parOpenRadarYear);
        local.dataRef = `${y}-01-15`;
        if (local.mapaId) fetchData(local.mapaId, local.dataRef);
      });
    });

    el.querySelector("#par-tl-prev")?.addEventListener("click", () => {
      local.yearWindowStart -= local.yearWindowSpan;
      draw();
    });
    el.querySelector("#par-tl-next")?.addEventListener("click", () => {
      local.yearWindowStart += local.yearWindowSpan;
      draw();
    });
    el.querySelector("#par-tl-now")?.addEventListener("click", () => {
      const nowY = new Date().getFullYear();
      local.selectedYear = nowY;
      local.yearWindowStart = nowY - 5;
      draw();
    });
  }

  function render(container, mapa) {
    if (!container || !mapa?.id) return;
    local.host = container;
    if (local.mapaId !== mapa.id || !local.dados) {
      local.mapaId = mapa.id;
      fetchData(mapa.id, local.dataRef);
    } else {
      draw();
    }
  }

  return { render };
})();
