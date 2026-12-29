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
    mapas: [],
    mode: "individual", // "individual" | "comparar"
    otherId: "",
    dataRef: new Date().toISOString().slice(0, 10),
    dados: null,
    compDados: null,
    selectedMonth: 0,
    compSelectedMonth: 0,
    selectedYear: new Date().getFullYear(),
    compSelectedYear: new Date().getFullYear(),
    yearWindowStart: Math.max(18, new Date().getFullYear() - 5),
    compYearWindowStart: Math.max(18, new Date().getFullYear() - 5),
    yearWindowSpan: 15,
    compYearWindowSpan: 15,
    compSearch: {
      texto: "",
      mapa: "ambos",
      planeta: "",
      aspecto: "",
      filtro: ""
    },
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


  function buildCompareRadarSVG(radar = [], selectedIdx = 0) {
    if (!radar.length) return "";
    const W = 760, H = 195, padL = 36, padR = 16, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / radar.length;
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

    const bars = radar.map((m, i) => {
      const cx = padL + step * i + step / 2;
      const bw = Math.min(16, step * 0.28);
      const yA = yOf(m.scoreA);
      const yB = yOf(m.scoreB);
      const sel = i === selectedIdx;
      return `
        <g data-par-comp-month="${i}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.44}" y="${padT - 4}" width="${step * 0.88}" height="${plotH + 8}" rx="6" fill="var(--accent-soft)" opacity="0.45"/>` : ""}
          <rect x="${cx - bw - 1.5}" y="${yA}" width="${bw}" height="${Math.max(2, padT + plotH - yA)}" rx="3" fill="var(--accent)" opacity="${sel ? 1 : 0.78}"/>
          <rect x="${cx + 1.5}" y="${yB}" width="${bw}" height="${Math.max(2, padT + plotH - yB)}" rx="3" fill="var(--success)" opacity="${sel ? 1 : 0.78}"/>
          ${m.janelasSync?.length ? `<text x="${cx}" y="${Math.max(12, Math.min(yA, yB) - 4)}" text-anchor="middle" font-size="9.5" fill="var(--accent-strong)">★</text>` : ""}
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

  function buildCompareTimelineSVG(anos = [], selectedYear = null) {
    if (!anos.length) return "";
    const W = 780, H = 205, padL = 36, padR = 16, padT = 22, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / anos.length;
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

    const bars = anos.map((a, i) => {
      const cx = padL + step * i + step / 2;
      const bw = Math.min(18, Math.max(6, step * 0.34));
      const yG = yOf(a.indiceConjunto);
      const sel = a.ano === selectedYear;
      const fillCol = a.ambosPico ? "var(--success)" : "var(--accent)";
      const showLabel = anos.length <= 20 || i % Math.ceil(anos.length / 18) === 0 || sel;
      return `
        <g data-par-comp-year="${a.ano}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.45}" y="${padT - 6}" width="${step * 0.9}" height="${plotH + 10}" rx="6" fill="var(--accent-soft)" opacity="0.55"/>` : ""}
          <rect x="${cx - bw / 2}" y="${yG}" width="${bw}" height="${Math.max(3, padT + plotH - yG)}" rx="3" fill="${fillCol}" opacity="${sel ? 1 : 0.8}"/>
          ${a.ambosPico ? `<text x="${cx}" y="${Math.max(12, yG - 4)}" text-anchor="middle" font-size="10" fill="var(--success)">★</text>` : ""}
          ${showLabel ? `<text x="${cx}" y="${H - 18}" text-anchor="middle" font-size="9.5" fill="${sel ? "var(--accent-strong)" : "var(--text-muted)"}" font-weight="${sel ? "700" : "500"}">${a.ano}</text>
          <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="8" fill="var(--text-muted)">${a.idadeA}/${a.idadeB}a</text>` : ""}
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

  async function fetchCompareData(mapaIdA, mapaIdB, dataRef) {
    if (!mapaIdA || !mapaIdB) return;
    local.loading = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaIdA)}/parcerias/comparar/${encodeURIComponent(mapaIdB)}?data=${encodeURIComponent(dataRef)}`);
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      local.compDados = json;
      local.compSelectedMonth = 0;
      const anoRef = Number(String(dataRef || "").slice(0, 4)) || new Date().getFullYear();
      const tl = json.linhaTempoComparada?.anos || [];
      if (tl.length) {
        const minY = tl[0].ano;
        const maxY = tl[tl.length - 1].ano;
        const clamped = Math.max(minY, Math.min(maxY, anoRef));
        local.compSelectedYear = clamped;
        local.compYearWindowStart = Math.max(minY, Math.min(maxY - local.compYearWindowSpan + 1, clamped - 5));
      }
    } catch (err) {
      local.compDados = { erro: err.message };
    } finally {
      local.loading = false;
      draw();
    }
  }

  function renderModeBarHTML() {
    const outros = (local.mapas || []).filter((m) => m.id !== local.mapaId);
    if (!local.otherId && outros.length) local.otherId = outros[0].id;
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 12px; margin-bottom:12px; border-radius:10px; background:var(--bg-elevated); border:1px solid var(--border);">
        <div class="subtabs" style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm ${local.mode === "individual" ? "btn-primary" : "btn-ghost"}" data-par-mode="individual">Mapa Individual</button>
          <button type="button" class="btn btn-sm ${local.mode === "comparar" ? "btn-primary" : "btn-ghost"}" data-par-mode="comparar">⚖ Comparar 2 Mapas (A × B)</button>
        </div>
        ${local.mode === "comparar" ? `
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            ${outros.length ? `
              <label for="par-select-other" style="font-size:0.78rem;">Comparar com:</label>
              <select id="par-select-other" style="padding:5px 8px; font-size:0.8rem;">
                ${outros.map((m) => `<option value="${m.id}" ${m.id === local.otherId ? "selected" : ""}>${m.nome}</option>`).join("")}
              </select>
              <input type="date" id="par-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
              <button type="button" class="btn btn-sm btn-primary" id="btn-par-comparar">⚖ Comparar</button>
            ` : `<span class="muted" style="font-size:0.79rem;">Cadastre um segundo mapa natal para comparar.</span>`}
          </div>
        ` : `
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <input type="date" id="par-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
            <button type="button" class="btn btn-sm btn-primary" id="btn-par-atualizar">Atualizar Radar</button>
          </div>
        `}
      </div>`;
  }


  function normSearchStr(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function escapeAttrVal(s) {
    return String(s || "").split('"').join("&quot;");
  }

  function buildFullCompareTriggerCard(g, donoNome, donoCor) {
    const aspGlyph = g.aspecto === "Conjunção" ? "☌" : g.aspecto === "Trígono" ? "△" : "⚹";
    return `
      <div style="padding:${g.isForte ? "9px 11px" : "7px 9px"}; border-radius:8px; background:${g.isForte ? "var(--accent-soft)" : "var(--bg-card)"}; border:${g.isForte ? "1px solid var(--accent)" : "1px solid var(--border)"}; border-left:4px solid ${donoCor}; font-size:0.78rem; line-height:1.45;">
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
          <span class="pill" style="font-size:0.68rem; font-weight:700; border-color:${donoCor}; color:${donoCor};">${donoNome}</span>
          <strong>${g.dataBR}</strong>
          ${g.isForte ? `<span class="pill pill-ok" style="font-size:0.69rem; font-weight:700;">★ Gatilho Forte</span>` : ""}
          <span class="pill ${g.cat === "parceria" ? "" : "pill-ok"}" style="font-size:0.69rem;">${g.cat === "parceria" ? "Parceria" : "Romance"}</span>
          <span class="pill ${g.aspecto === "Conjunção" ? "pill-ok" : ""}" style="font-size:0.69rem;">${aspGlyph} ${g.aspecto}</span>
          ${g.isSenhorAno ? `<span class="pill pill-ok" style="font-size:0.69rem;">★ Senhor do Ano</span>` : ""}
          ${g.isDispositorLote ? `<span class="pill pill-ok" style="font-size:0.69rem;">★ Dispositor do Lote</span>` : ""}
          ${(g.estrelasConjugais || []).map((st) => `<span class="pill ${st.categoria === "harmonia" ? "pill-ok" : ""}" style="font-size:0.69rem;" title="Conjunção corporal (≤ 1°) com ${st.estrela} (${st.arabe} · ${st.natureza})">★ Estrela: ${st.estrela}</span>`).join("")}
          <span class="muted" style="font-size:0.72rem;">(orbe ${g.orb}°)</span>
        </div>
        <div style="margin-top:4px; ${g.isForte ? "font-weight:500;" : ""}">${san(g.interpretacao)}</div>
      </div>`;
  }

  function renderCompareSearchResultsHTML(c) {
    const radComp = c?.radarComparado12Meses || [];
    const nA = c?.mapaA?.nome || "Mapa A";
    const nB = c?.mapaB?.nome || "Mapa B";
    const f = local.compSearch || {};
    const q = normSearchStr(f.texto);
    const hasFilter = Boolean(q || f.planeta || f.aspecto || f.filtro || (f.mapa && f.mapa !== "ambos"));

    if (!hasFilter) {
      return `<p class="muted" style="font-size:0.78rem; margin:6px 0 0;">Digite um termo (ex.: <strong>Vênus</strong>, <strong>Eros</strong>, <strong>Casamento</strong>, <strong>Descendente</strong>, <strong>Princeps</strong>) ou selecione um filtro acima para localizar todos os gatilhos correspondentes e as épocas em que ocorrem nos 12 meses.</p>`;
    }

    const matchesByMonth = [];
    let totalHits = 0;

    radComp.forEach((mObj, mIdx) => {
      const monthHits = [];
      const checkList = (list, donoKey, donoNome, donoCor) => {
        if (f.mapa === "A" && donoKey !== "A") return;
        if (f.mapa === "B" && donoKey !== "B") return;
        for (const g of (list || [])) {
          if (f.planeta && g.transito !== f.planeta) continue;
          if (f.aspecto && g.aspecto !== f.aspecto) continue;
          if (f.filtro === "parceria" && g.cat !== "parceria") continue;
          if (f.filtro === "romance" && g.cat !== "romance") continue;
          if (f.filtro === "forte" && !g.isForte) continue;
          if (f.filtro === "estrela" && !(g.estrelasConjugais && g.estrelasConjugais.length)) continue;
          if (q) {
            const hay = normSearchStr(
              `${g.dataBR} ${g.transito} ${g.aspecto} ${g.alvo} ${g.cat} ${g.interpretacao} ${(g.estrelasConjugais || []).map((s) => `${s.estrela} ${s.arabe}`).join(" ")} ${mObj.rotuloCompleto} ${donoNome}`
            );
            if (!hay.includes(q)) continue;
          }
          monthHits.push({ g, donoNome, donoCor });
        }
      };

      checkList(mObj.mesA?.gatilhos, "A", nA, "var(--accent-strong)");
      checkList(mObj.mesB?.gatilhos, "B", nB, "var(--success)");

      if (monthHits.length) {
        monthHits.sort((x, y) => (x.g.dia - y.g.dia) || x.donoNome.localeCompare(y.donoNome));
        totalHits += monthHits.length;
        matchesByMonth.push({ mIdx, mObj, monthHits });
      }
    });

    if (!totalHits) {
      return `<p class="muted" style="font-size:0.79rem; margin:8px 0 0;">Nenhum gatilho encontrado nos 12 meses para os critérios informados.</p>`;
    }

    return `
      <div style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px; font-size:0.78rem;">
          <span>Encontrados <strong>${totalHits}</strong> gatilho(s) em <strong>${matchesByMonth.length}</strong> época(s) dos 12 meses:</span>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${matchesByMonth.map(({ mIdx, mObj, monthHits }) => `
              <button type="button" class="pill pill-ok" data-par-comp-month="${mIdx}" style="cursor:pointer; border:none; font-size:0.71rem;">${mObj.rotuloCurto} (${monthHits.length})</button>
            `).join("")}
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px; max-height:460px; overflow:auto; padding-right:2px;">
          ${matchesByMonth.map(({ mIdx, mObj, monthHits }) => `
            <div style="padding:9px 11px; border-radius:9px; background:var(--bg-elevated); border:1px solid var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                <strong style="font-size:0.81rem;">${mObj.rotuloCompleto} · ${monthHits.length} ocorrência(s)</strong>
                <button type="button" class="btn btn-xs btn-ghost" data-par-comp-month="${mIdx}">Ver mês completo no Radar</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${monthHits.map(({ g, donoNome, donoCor }) => buildFullCompareTriggerCard(g, donoNome, donoCor)).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>`;
  }

  function renderCompareBodyHTML() {
    const outros = (local.mapas || []).filter((m) => m.id !== local.mapaId);
    if (!outros.length) {
      return `<div class="interp-item"><p class="muted" style="margin:0;">Cadastre pelo menos mais um mapa natal no botão <strong>+ Novo</strong> para usar o comparativo de Parcerias (A × B).</p></div>`;
    }
    if (!local.compDados) {
      return `<div class="interp-item"><p class="muted" style="margin:0;">Selecione o segundo mapa acima e clique em <strong>⚖ Comparar</strong> para cruzar Senhor da União, 6 Lotes Relacionais, Estrelas Fixas Conjugais, Liberação de Eros, Linha do Tempo Anual e Radar de 12 Meses.</p></div>`;
    }
    if (local.compDados.erro) {
      return `<p style="color:var(--danger);">Erro ao comparar Parcerias: ${local.compDados.erro}</p>`;
    }

    const c = local.compDados;
    const dA = c.dadosA;
    const dB = c.dadosB;
    const nA = c.mapaA.nome;
    const nB = c.mapaB.nome;

    const tlFull = c.linhaTempoComparada?.anos || [];
    const tlMinY = tlFull[0]?.ano || 2015;
    const tlMaxY = tlFull[tlFull.length - 1]?.ano || 2070;
    const winStart = Math.max(tlMinY, Math.min(tlMaxY - local.compYearWindowSpan + 1, local.compYearWindowStart));
    const winSlice = tlFull.filter((a) => a.ano >= winStart && a.ano < winStart + local.compYearWindowSpan);
    const anoSel = tlFull.find((a) => a.ano === local.compSelectedYear) || winSlice[0] || tlFull[0];

    const radComp = c.radarComparado12Meses || [];
    const mesComp = radComp[local.compSelectedMonth] || radComp[0];

    const renderTriggerCard = (g) => {
      const aspGlyph = g.aspecto === "Conjunção" ? "☌" : g.aspecto === "Trígono" ? "△" : "⚹";
      return `
        <div style="padding:${g.isForte ? "8px 10px" : "6px 8px"}; border-radius:8px; background:${g.isForte ? "var(--accent-soft)" : "var(--bg-card)"}; border:${g.isForte ? "1px solid var(--accent)" : "1px solid var(--border)"}; border-left:${g.isForte ? "4px" : "3px"} solid ${g.cat === "parceria" ? "var(--accent-strong)" : "var(--success)"}; font-size:0.77rem; line-height:1.42;">
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
            <strong>${g.dataBR}</strong>
            ${g.isForte ? `<span class="pill pill-ok" style="font-size:0.68rem;">★ Forte</span>` : ""}
            <span class="pill ${g.cat === "parceria" ? "" : "pill-ok"}" style="font-size:0.68rem;">${g.cat === "parceria" ? "Parceria" : "Romance"}</span>
            <span class="pill ${g.aspecto === "Conjunção" ? "pill-ok" : ""}" style="font-size:0.68rem;">${aspGlyph} ${g.aspecto}</span>
            ${(g.estrelasConjugais || []).map((st) => `<span class="pill pill-ok" style="font-size:0.68rem;">★ ${st.estrela}</span>`).join("")}
            <span class="muted" style="font-size:0.71rem;">(${g.orb}°)</span>
          </div>
          <div style="margin-top:3px;">${san(g.interpretacao)}</div>
        </div>`;
    };

    return `
      <div class="card-header" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
        <div>
          <span class="kicker">COMPARATIVO DE PARCERIAS · ${nA.toUpperCase()} × ${nB.toUpperCase()}</span>
          <h3 class="serif-title" style="margin:2px 0 0;">Alinhamento de Parcerias, Lotes Relacionais &amp; Ciclos Afetivos</h3>
        </div>
        <span class="pill pill-ok" style="font-size:0.82rem; font-weight:700;">Convergência Estrutural: ${c.indiceCompatibilidade}%</span>
      </div>

      <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
        <strong>Síntese Comparativa:</strong> ${san(c.sinteseComparativa)}
      </div>

      <div class="qe-grid-2" style="margin-bottom:14px;">
        ${[
          { nome: nA, d: dA, cor: "var(--accent)" },
          { nome: nB, d: dB, cor: "var(--success)" }
        ].map(({ nome, d, cor }) => `
          <div class="interp-item" style="border-left:3.5px solid ${cor};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kicker">PERFIL DE PARCERIAS · ${nome.toUpperCase()}</span>
              <span class="pill pill-ok">Senhor da União: ${d.lordOfUnion.principal.planeta} (${d.lordOfUnion.principal.pontos} pts)</span>
            </div>
            <p style="font-size:0.79rem; margin:6px 0 4px;">
              ${d.significadoresNaturais?.asc ? `<strong>ASC:</strong> ${d.significadoresNaturais.asc.posicao} (Reg. ${d.significadoresNaturais.asc.regente}, C.${d.significadoresNaturais.asc.regenteCasa}) · ` : ""}
              <strong>DSC (C.7):</strong> ${d.lordOfUnion.descendente.posicao} (Reg. ${d.lordOfUnion.descendente.regente.planeta}, C.${d.lordOfUnion.descendente.regente.casa} · Almuten: ${d.lordOfUnion.descendente.almutemDsc.vencedor})
            </p>
            ${d.significadoresNaturais ? `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:5px; margin:6px 0;">
              ${[
                { glyph: "☉", label: "Sol (Propósito)", obj: d.significadoresNaturais.sol },
                { glyph: "☽", label: "Lua (Convivência)", obj: d.significadoresNaturais.lua },
                { glyph: "♀", label: "Vênus (Afeto)", obj: d.significadoresNaturais.venus },
                { glyph: "♂", label: "Marte (Desejo)", obj: d.significadoresNaturais.marte },
                { glyph: "☿", label: "Mercúrio (Diálogo)", obj: d.significadoresNaturais.mercurio },
                { glyph: "♃", label: "Júpiter (Expansão)", obj: d.significadoresNaturais.jupiter }
              ].filter((x) => x.obj).map(({ glyph, label, obj }) => `
                <div style="padding:5px 7px; border-radius:7px; background:var(--bg-elevated); border:1px solid var(--border); font-size:0.74rem; line-height:1.35;">
                  <strong>${glyph} ${label}:</strong> ${obj.posicao} (C.${obj.casa} SI / C.${obj.casaAlcabitius} Alc.)
                  <div class="muted" style="font-size:0.7rem;">${san(obj.condicaoResumo)}</div>
                </div>`).join("")}
            </div>
            ${d.significadoresNaturais.recepcoesNatal?.length ? `
              <div style="margin:5px 0 6px; padding:6px 8px; border-radius:7px; background:var(--bg-elevated); border-left:3px solid var(--accent); font-size:0.74rem;">
                <strong>Recepções Natais (al-Qabūl):</strong>
                ${d.significadoresNaturais.recepcoesNatal.map((r) => `<div style="margin-top:2px;">✓ ${san(r)}</div>`).join("")}
              </div>` : ""}` : ""}
            <p style="font-size:0.79rem; margin:0 0 6px;"><strong>ZR Eros Atual:</strong> ${d.zrEros?.l1Ativo?.signo || "—"}/${d.zrEros?.l2Ativo?.signo || "—"} ${d.zrEros?.l2Ativo?.isPicoMaximo ? "· ★ Pico Máximo" : d.zrEros?.l2Ativo?.isPico ? "· ★ Pico" : ""}</p>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${(d.perfisParceria || []).map((pf) => `<span class="pill" style="font-size:0.71rem;">${pf.titulo}</span>`).join("")}
            </div>
          </div>`).join("")}
      </div>

      <div class="interp-item" style="margin-bottom:14px; border-left:3.5px solid var(--accent-strong);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <div>
            <span class="kicker">1. EIXO 1–7 (IDENTIDADE–PARCERIA · ASC/DSC) &amp; CONJUNÇÃO EXATA ÂNGULO–PLANETA</span>
            <h4 style="margin:2px 0 0;">Planetas no Signo do ASC/DSC &amp; Contatos Corporais sobre os Graus Angulares</h4>
          </div>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <span class="pill ${(c.eixoIdentidadeParceria || []).length ? "pill-ok" : ""}">${(c.eixoIdentidadeParceria || []).length} no Eixo 1–7</span>
            <span class="pill ${(c.anguloPlanetaExato || []).length ? "pill-ok" : ""}">${(c.anguloPlanetaExato || []).length} Conjunção(ões) Exata(s) (≤ 3°)</span>
            ${c.convergenciaDetalhe ? `<span class="pill pill-ok">Pontuação: ${c.convergenciaDetalhe.scoreEixo17}% (${c.convergenciaDetalhe.pontosEixo17}/50 pts)</span>` : ""}
          </div>
        </div>
        <p class="muted" style="font-size:0.78rem; margin:0 0 8px;">
          Na tradição clássica dos quatro ângulos (<em>al-Awtād</em>), um planeta de um mapa posicionado no <strong>signo inteiro do Ascendente ou Descendente</strong> do outro cria uma <strong>Conexão de Eixo Identidade–Parceria (1–7)</strong>. Quando um planeta pessoal ou significador de parceria ainda pousa diretamente sobre o <strong>grau do ASC ou DSC</strong> (orbe ≤ 3° · Partil ≤ 1°), o impacto torna-se imediato e altamente visível no encontro.
        </p>

        ${c.sobreposicaoAngulos ? `
          <div style="margin-bottom:9px; padding:8px 10px; border-radius:8px; background:var(--accent-soft); border-left:3.5px solid var(--success); font-size:0.79rem;">
            <strong>✦ ${c.sobreposicaoAngulos.tipo}:</strong> ${san(c.sobreposicaoAngulos.leitura)}
          </div>` : ""}

        ${(c.anguloPlanetaExato || []).length ? `
          <div style="margin-bottom:10px;">
            <strong style="font-size:0.8rem; color:var(--accent-strong);">★ Ângulo × Planeta — Conjunções Exatas sobre o Grau do ASC/DSC (Orbe ≤ 3°)</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:5px;">
              ${c.anguloPlanetaExato.map((ax) => `
                <div style="padding:8px 11px; border-radius:8px; background:${ax.partil ? "var(--accent-soft)" : "var(--bg-elevated)"}; border:${ax.partil ? "1px solid var(--accent)" : "1px solid var(--border)"}; border-left:4px solid ${ax.partil ? "var(--success)" : "var(--accent-strong)"}; font-size:0.79rem; line-height:1.45;">
                  <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                    <strong>${ax.direcao}</strong>
                    <span class="pill ${ax.partil ? "pill-ok" : ""}" style="font-size:0.69rem; font-weight:700;">${ax.partil ? "★ " : ""}${ax.faixaOrbe}</span>
                    <span class="pill" style="font-size:0.69rem;">☌ ${ax.planeta} × ${ax.angulo}</span>
                    ${ax.papelResumo ? `<span class="pill" style="font-size:0.68rem;">${ax.papelResumo}</span>` : ""}
                    <span class="muted" style="font-size:0.72rem;">(orbe ${ax.orb.toFixed(2)}°${ax.mesmoSigno ? "" : " · entre signos"})</span>
                  </div>
                  <div style="margin-top:4px;">${san(ax.leitura)}</div>
                </div>`).join("")}
            </div>
          </div>` : `<div style="margin-bottom:9px; padding:7px 9px; border-radius:8px; background:var(--bg-elevated); font-size:0.78rem;" class="muted">Sem conjunções corporais exatas (≤ 3°) de planetas pessoais ou significadores sobre o grau do ASC ou DSC do outro mapa.</div>`}

        ${(c.eixoIdentidadeParceria || []).length ? `
          <div>
            <strong style="font-size:0.8rem;">Conexões de Eixo 1–7 por Signo Inteiro (Planetas no Signo do ASC ou DSC do Outro Mapa)</strong>
            <div class="qe-grid-2" style="margin-top:6px;">
              ${[
                { titulo: `${nA} no Eixo ASC/DSC de ${nB}`, cor: "var(--accent-strong)", itens: c.eixoIdentidadeParceria.filter((e) => e.origemNome === nA) },
                { titulo: `${nB} no Eixo ASC/DSC de ${nA}`, cor: "var(--success)", itens: c.eixoIdentidadeParceria.filter((e) => e.origemNome === nB) }
              ].map((col) => `
                <div>
                  <div style="font-weight:700; font-size:0.78rem; margin-bottom:5px; color:${col.cor};">${col.titulo} (${col.itens.length})</div>
                  ${col.itens.length ? `
                    <div style="display:flex; flex-direction:column; gap:5px;">
                      ${col.itens.map((it) => `
                        <div style="padding:7px 9px; border-radius:8px; background:var(--bg-elevated); border:1px solid var(--border); border-left:3px solid ${col.cor}; font-size:0.77rem; line-height:1.42;">
                          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
                            <strong>${it.planeta}</strong> (${it.planetaPos}) → <strong>${it.angulo}</strong> (${it.anguloSigno})
                            <span class="pill ${it.conjuncaoExata ? "pill-ok" : ""}" style="font-size:0.67rem;">${it.conjuncaoExata ? `★ Exata ${it.orbAoGrau.toFixed(2)}°` : it.casaLabel}</span>
                          </div>
                          <div style="margin-top:3px;">${san(it.leitura)}</div>
                        </div>`).join("")}
                    </div>` : `<div class="muted" style="font-size:0.76rem;">Nenhum planeta clássico no signo do ASC ou DSC neste sentido.</div>`}
                </div>`).join("")}
            </div>
          </div>` : `<p class="muted" style="font-size:0.79rem; margin:0;">Nenhum planeta clássico ocupa o signo inteiro do Ascendente ou Descendente do outro mapa.</p>`}
      </div>

      <div class="interp-item" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="kicker">2. EIXO RELACIONAL, TEMPERAMENTOS &amp; RECEPÇÕES (${nA.toUpperCase()} × ${nB.toUpperCase()})</span>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <span class="pill ${c.temperamentos.iguais ? "pill-ok" : ""}">${c.temperamentos.tempA} × ${c.temperamentos.tempB}</span>
            ${c.convergenciaDetalhe ? `<span class="pill pill-ok">Pontuação: ${c.convergenciaDetalhe.scoreEixoRelacional}% (${c.convergenciaDetalhe.pontosEixoRelacional}/50 pts)</span>` : ""}
          </div>
        </div>
        <p style="font-size:0.8rem; margin:0 0 8px;">${san(c.temperamentos.nota)}${c.perfisComuns?.length ? ` <strong>Arquétipos em comum:</strong> ${c.perfisComuns.join(", ")}.` : ""}</p>
        ${c.recepcoesCruzadas?.length ? `
          <div style="margin-bottom:10px; padding:8px 10px; border-radius:8px; background:var(--accent-soft); border-left:3.5px solid var(--success); font-size:0.78rem;">
            <strong>✓ Recepções Cruzadas (al-Qabūl · ${nA} × ${nB}):</strong>
            ${c.recepcoesCruzadas.map((rc) => `<div style="margin-top:3px;">• <span class="pill ${rc.mutua ? "pill-ok" : ""}" style="font-size:0.68rem;">${rc.tipo}</span> ${san(rc.leitura)}</div>`).join("")}
          </div>` : ""}
        ${c.contatosEixo?.length ? `
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${c.contatosEixo.map((ct) => `
              <div style="padding:7px 10px; border-radius:8px; background:var(--bg-elevated); border-left:3.5px solid ${ct.tom === "harm" ? "var(--success)" : "var(--accent-strong)"}; font-size:0.79rem;">
                <strong>${ct.titulo}</strong> <span class="pill ${ct.tom === "harm" ? "pill-ok" : ""}" style="font-size:0.7rem;">${ct.glyph} ${ct.aspecto} (${ct.orb}°${ct.partil ? " · Partil" : ""})</span>
                <div style="margin-top:3px;">${san(ct.leitura)}</div>
              </div>`).join("")}
          </div>` : `<p class="muted" style="font-size:0.79rem; margin:0;">Sem aspectos ptolomaicos estreitos entre os significadores primários; a conexão apoia-se nos Lotes e ciclos temporais.</p>`}
      </div>

      <div class="interp-item" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="kicker">3. CRUZAMENTO DOS 6 LOTES RELACIONAIS (ORBE ≤ 3°) &amp; ESTRELAS CONJUGAIS</span>
          <span class="pill pill-ok">${c.ativacoesLotes.length} ativação(ões) de Lotes</span>
        </div>
        ${c.ativacoesLotes?.length ? `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:7px;">
            ${c.ativacoesLotes.map((at) => `
              <div style="padding:8px 10px; border-radius:8px; background:var(--bg-elevated); border:1px solid var(--border); border-left:3px solid var(--accent); font-size:0.78rem;">
                <div><strong>${at.direcao}</strong> · <span class="pill pill-ok" style="font-size:0.69rem;">${at.glyph} ${at.aspecto} (${at.orb}°)</span></div>
                <div style="margin-top:3px;">${san(at.leitura)}</div>
              </div>`).join("")}
          </div>` : `<p class="muted" style="font-size:0.79rem; margin:0;">Sem ativações harmônicas estreitas (≤ 3°) entre os planetas e os 6 Lotes Relacionais.</p>`}
        ${c.sinergiaEstrelas?.length ? `
          <div style="margin-top:10px;">
            <strong style="font-size:0.79rem;">★ Conjunções Corporais (≤ 1°) sobre Estrelas Fixas Conjugais:</strong>
            <div style="display:flex; flex-direction:column; gap:5px; margin-top:5px;">
              ${c.sinergiaEstrelas.map((st) => `
                <div style="padding:7px 9px; border-radius:8px; background:var(--accent-soft); border-left:3.5px solid var(--accent-strong); font-size:0.78rem;">
                  <strong>★ ${st.estrela} (${st.arabe})</strong> · ${st.pontoOutro} (${st.orb}°) — ${san(st.leitura)}
                </div>`).join("")}
            </div>
          </div>` : ""}
      </div>

      <div class="interp-item" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="kicker">4. CONVERGÊNCIA DA LIBERAÇÃO ZODIACAL DE EROS (${nA.toUpperCase()} × ${nB.toUpperCase()})</span>
          <span class="pill ${c.ambosPicoEros ? "pill-ok" : ""}">${c.ambosPicoEros ? "★ Ambos em Pico de Eros" : "Ciclos Complementares"}</span>
        </div>
        <p style="font-size:0.81rem; margin:0;">${san(c.resumoErosComparado)}</p>
      </div>

      ${tlFull.length ? `
      <div class="interp-item" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div>
            <span class="kicker">5. LINHA DO TEMPO ANUAL COMPARATIVA (ANOS DE CONVERGÊNCIA DO CASAL)</span>
            <h4 style="margin:2px 0 0;">Sincronia Anual ${nA} × ${nB} (${winSlice[0]?.ano || tlMinY} – ${winSlice[winSlice.length - 1]?.ano || tlMaxY})</h4>
          </div>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-ghost" id="par-comp-tl-prev">← Recuar</button>
            <button type="button" class="btn btn-sm btn-ghost" id="par-comp-tl-now">Fase Atual</button>
            <button type="button" class="btn btn-sm btn-ghost" id="par-comp-tl-next">Avançar →</button>
            <button type="button" class="btn btn-sm ${local.compYearWindowSpan >= tlFull.length ? "btn-primary" : "btn-ghost"}" id="par-comp-tl-all">Vida Inteira</button>
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:8px; font-size:0.76rem;">
          <strong>6 Anos de Maior Convergência do Par:</strong>
          ${(c.linhaTempoComparada.topAnosConjuntos || []).map((t) => `<button type="button" class="pill pill-ok" data-par-comp-jump-year="${t.ano}" style="cursor:pointer; border:none;">★ ${t.ano} (${t.idadeA}/${t.idadeB}a · ${t.indiceConjunto}%)</button>`).join("")}
        </div>
        ${buildCompareTimelineSVG(winSlice, local.compSelectedYear)}
        ${anoSel ? `
          <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong>Ano ${anoSel.ano} (${nA} ${anoSel.idadeA}a · ${nB} ${anoSel.idadeB}a)</strong>
                <div class="muted" style="font-size:0.76rem; margin-top:2px;">${nA}: ${anoSel.profA} · ZR ${anoSel.zrA} | ${nB}: ${anoSel.profB} · ZR ${anoSel.zrB}</div>
              </div>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span class="pill pill-ok">Conjunto ${anoSel.indiceConjunto}% (${nA} ${anoSel.scoreA}% · ${nB} ${anoSel.scoreB}%)</span>
                <button type="button" class="btn btn-sm btn-primary" data-par-comp-open-radar-year="${anoSel.ano}">Abrir Radar Comparado em ${anoSel.ano}</button>
              </div>
            </div>
            <p style="font-size:0.8rem; line-height:1.48; margin:8px 0 6px;">${san(anoSel.leituraAno)}</p>
            ${anoSel.marcosSync?.length ? `<div style="display:flex; gap:5px; flex-wrap:wrap;">${anoSel.marcosSync.map((m) => `<span class="pill">${san(m)}</span>`).join("")}</div>` : ""}
          </div>` : ""}
      </div>` : ""}

      ${radComp.length ? `
      <div class="interp-item">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div>
            <span class="kicker">6. RADAR AFETIVO COMPARADO DE 12 MESES (VARREDURA DIÁRIA A × B)</span>
            <h4 style="margin:2px 0 0;">Clique em qualquer mês para comparar os gatilhos de ${nA} e ${nB} (a partir de ${local.dataRef.split("-").reverse().join("/")})</h4>
          </div>
          <div style="font-size:0.75rem; display:flex; gap:10px; flex-wrap:wrap;">
            <span><strong style="color:var(--accent);">■</strong> ${nA}</span>
            <span><strong style="color:var(--success);">■</strong> ${nB}</span>
          </div>
        </div>
        ${buildCompareRadarSVG(radComp, local.compSelectedMonth)}
        ${mesComp ? `
          <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              <strong>${mesComp.rotuloCompleto} · Convergência Mensal: ${mesComp.indiceConjunto}%</strong>
              <span class="pill pill-ok">${nA} ${mesComp.scoreA}% · ${nB} ${mesComp.scoreB}%</span>
            </div>
            ${mesComp.janelasSync?.length ? `
              <div style="margin-bottom:10px; padding:9px 11px; border-radius:8px; background:var(--accent-soft); border-left:3.5px solid var(--accent-strong); font-size:0.79rem;">
                <strong>★ Janelas de Sincronia Estreita (±3 dias entre gatilhos fortes de ambos):</strong>
                ${mesComp.janelasSync.map((js) => `<div style="margin-top:4px;">• <strong>${js.faixa}:</strong> ${san(js.nota)}</div>`).join("")}
              </div>` : ""}
            <div class="qe-grid-2">
              <div>
                <div style="font-weight:700; font-size:0.81rem; margin-bottom:6px; color:var(--accent-strong);">${nA} · Profecção C.${mesComp.mesA.profMensalCasa} (${mesComp.mesA.gatilhos.length} gatilhos)</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  ${mesComp.mesA.gatilhos?.length ? mesComp.mesA.gatilhos.map(renderTriggerCard).join("") : `<span class="muted" style="font-size:0.78rem;">Sem gatilhos estreitos neste mês.</span>`}
                </div>
              </div>
              <div>
                <div style="font-weight:700; font-size:0.81rem; margin-bottom:6px; color:var(--success);">${nB} · Profecção C.${mesComp.mesB.profMensalCasa} (${mesComp.mesB.gatilhos.length} gatilhos)</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  ${mesComp.mesB.gatilhos?.length ? mesComp.mesB.gatilhos.map(renderTriggerCard).join("") : `<span class="muted" style="font-size:0.78rem;">Sem gatilhos estreitos neste mês.</span>`}
                </div>
              </div>
            </div>
          </div>` : ""}

        <div style="margin-top:12px; padding:12px; border-radius:10px; background:var(--bg-card); border:1px solid var(--border-strong); border-left:3.5px solid var(--accent-strong);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
            <div>
              <span class="kicker">BUSCADOR DE GATILHOS ESPECÍFICOS (VARREDURA NOS 12 MESES)</span>
              <h4 style="margin:2px 0 0; font-size:0.9rem;">Localize um gatilho exato e todas as épocas em que ele aparece</h4>
            </div>
            <button type="button" class="btn btn-xs btn-ghost" id="btn-par-comp-search-clear">Limpar filtros</button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:6px;">
            <input type="text" id="par-comp-search-text" value="${escapeAttrVal(local.compSearch?.texto || "")}" placeholder="Ex.: Vênus, Eros, Casamento, Descendente, Princeps..." style="padding:6px 8px; font-size:0.79rem; grid-column:span 2;" />
            <select id="par-comp-search-who" style="padding:6px 8px; font-size:0.79rem;">
              <option value="ambos" ${local.compSearch?.mapa === "ambos" ? "selected" : ""}>Ambos (${nA} e ${nB})</option>
              <option value="A" ${local.compSearch?.mapa === "A" ? "selected" : ""}>Apenas ${nA}</option>
              <option value="B" ${local.compSearch?.mapa === "B" ? "selected" : ""}>Apenas ${nB}</option>
            </select>
            <select id="par-comp-search-planet" style="padding:6px 8px; font-size:0.79rem;">
              <option value="" ${!local.compSearch?.planeta ? "selected" : ""}>Planeta: Todos</option>
              ${["Vênus", "Júpiter", "Sol", "Mercúrio", "Marte", "Saturno"].map((p) => `<option value="${p}" ${local.compSearch?.planeta === p ? "selected" : ""}>${p}</option>`).join("")}
            </select>
            <select id="par-comp-search-aspect" style="padding:6px 8px; font-size:0.79rem;">
              <option value="" ${!local.compSearch?.aspecto ? "selected" : ""}>Aspecto: Todos</option>
              ${["Conjunção", "Trígono", "Sextil"].map((a) => `<option value="${a}" ${local.compSearch?.aspecto === a ? "selected" : ""}>${a}</option>`).join("")}
            </select>
            <select id="par-comp-search-cat" style="padding:6px 8px; font-size:0.79rem;">
              <option value="" ${!local.compSearch?.filtro ? "selected" : ""}>Tipo: Todos</option>
              <option value="forte" ${local.compSearch?.filtro === "forte" ? "selected" : ""}>★ Somente Gatilho Forte</option>
              <option value="parceria" ${local.compSearch?.filtro === "parceria" ? "selected" : ""}>Parceria</option>
              <option value="romance" ${local.compSearch?.filtro === "romance" ? "selected" : ""}>Romance</option>
              <option value="estrela" ${local.compSearch?.filtro === "estrela" ? "selected" : ""}>★ Com Estrela Fixa</option>
            </select>
          </div>
          <div id="par-comp-search-results">
            ${renderCompareSearchResultsHTML(c)}
          </div>
        </div>
      </div>` : ""}
    `;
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
      el.innerHTML = `<div id="parcerias-root">${renderModeBarHTML()}<div class="muted" style="padding:18px 0;">${local.mode === "comparar" ? "Calculando comparativo completo de Parcerias (A × B), 6 Lotes Relacionais, Estrelas Conjugais, Liberação de Eros, Linha do Tempo e Radar de 12 Meses..." : "Calculando Senhor da União, Almuten do Descendente, Ressonâncias, 6 Lotes Relacionais, Liberação Zodiacal de Eros, Linha do Tempo Anual (18–75 anos) e Radar Afetivo de 12 Meses..."}</div></div>`;
      bindEvents();
      return;
    }

    if (local.mode === "comparar") {
      el.innerHTML = `<div id="parcerias-root">${renderModeBarHTML()}${renderCompareBodyHTML()}</div>`;
      bindEvents();
      if (typeof window.sanitizePegasusContainer === "function") {
        window.sanitizePegasusContainer(el);
      }
      return;
    }

    if (!local.dados || local.dados.erro) {
      el.innerHTML = `<div id="parcerias-root">${renderModeBarHTML()}<p style="color:var(--danger);">Erro ao carregar Parcerias: ${local.dados?.erro || "sem dados"}</p></div>`;
      bindEvents();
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
        ${renderModeBarHTML()}
        <div class="card-header" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
          <div>
            <span class="kicker">AL-TAZWĪJ WA-L-MAḤABBA · ${d.mapa.nome.toUpperCase()} (SEITA ${String(d.mapa.seita || "DIURNA").toUpperCase()})</span>
            <h3 class="serif-title" style="margin:2px 0 0;">Parcerias, Amor, Casamento &amp; Ciclos Afetivos</h3>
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
            <div style="margin-top:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                <strong style="font-size:0.79rem;">★ Estrelas Fixas nos Pontos Afetivos &amp; Lotes de Casamento (Orbe Corporal Estrita · Al-Ṣūfī / Behenianas)</strong>
                <span class="muted" style="font-size:0.72rem;">A dignidade do planeta prevalece sobre a estrela</span>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${res.estrelasPartis.map((e) => `
                  <div style="padding:8px 10px; border-radius:8px; background:var(--bg-elevated); border:1px solid var(--border); border-left:3.5px solid ${e.categoria === "harmonia" ? "var(--success)" : "var(--accent-strong)"}; font-size:0.78rem; line-height:1.45;">
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                      <strong>★ ${e.estrela}${e.arabe ? ` (${e.arabe})` : ""}</strong>
                      <span>☌ <strong>${e.alvo}</strong></span>
                      <span class="pill ${e.categoria === "harmonia" ? "pill-ok" : ""}" style="font-size:0.7rem;">${e.categoriaLabel || "Estrela Fixa"}</span>
                      <span class="muted" style="font-size:0.73rem;">${e.posicao} · orbe ${e.orb}°${e.partil ? " (Partil)" : ""} · ${e.natureza}</span>
                    </div>
                    ${e.efeito ? `<div style="margin-top:4px;">${san(e.efeito)}</div>` : ""}
                    ${e.notaDignidade ? `<div class="muted" style="font-size:0.73rem; margin-top:3px;"><em>${san(e.notaDignidade)}</em></div>` : ""}
                  </div>`).join("")}
              </div>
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
            <div>
              <span class="kicker">6 LOTES RELACIONAIS CLÁSSICOS (AL-SIHĀM · REGRA DE DOIS EIXOS)</span>
              <h4 style="margin:2px 0 0;">Casamento, Desejo (Eros), Amor e Momento do Encontro</h4>
            </div>
            <span class="pill">Regente vê Lote → Lote vê Ascendente</span>
          </div>
          <div class="guide-note" style="color:var(--text-primary); margin-bottom:10px; font-size:0.81rem; line-height:1.5;">
            <strong>Como interpretar os 6 Lotes Relacionais (Sahm):</strong> Na tradição árabe-medieval (Abū Maʿshar, Al-Bīrūnī e Valens), os <strong>Lotes de Casamento</strong> revelam estrutura, formalização e durabilidade do compromisso, enquanto <strong>Eros</strong>, <strong>Amor e Prazer</strong> e <strong>União/Encontro</strong> mostram química, namoro e o ato da aproximação. Observe sempre os <strong>dois eixos</strong>: (1) se o <strong>Dispositor</strong> enxerga o Lote (dando suporte prático) e (2) se o <strong>Lote vê o Ascendente</strong> (dando visibilidade direta na vida).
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
        <div class="interp-item" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">LIBERAÇÃO ZODIACAL DE EROS (VETTIUS VALENS · L1 &amp; L2)</span>
              <h4 style="margin:2px 0 0;">Capítulo Atual: ${zr.l1Ativo?.signo || "—"} (L1) / ${zr.l2Ativo?.signo || "—"} (L2) · Eros em ${zr.erosPos}</h4>
            </div>
            <span class="pill ${zr.l2Ativo?.isPico ? "pill-ok" : ""}">${zr.l2Ativo?.isPicoMaximo ? "★ Pico Máximo Afetivo" : zr.l2Ativo?.isPico ? "★ Período de Pico" : "Fluxo Regular"}</span>
          </div>
          <p style="font-size:0.81rem; margin:0 0 8px;">${san(zr.resumo)}</p>
          <details style="margin-bottom:10px; font-size:0.79rem; line-height:1.48; padding:8px 10px; border-radius:8px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
            <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong);">Entenda a Liberação Zodiacal de Eros (L1, L2, Picos Afetivos e Afrouxamento do Vínculo) ▾</summary>
            <div style="margin-top:6px;">
              <p style="margin:0 0 4px;">• <strong>Nível 1 (L1 — Grandes Capítulos):</strong> Partindo do signo do <strong>Lote de Eros (Sahm al-ʿIshq)</strong>, cada signo governa um longo ciclo de 8 a 30 anos (pelos anos menores do planeta regente), definindo o tom geral da vida amorosa naquela década.</p>
              <p style="margin:0 0 4px;">• <strong>Nível 2 (L2 — Subcapítulos):</strong> Subdivide o capítulo L1 em fases menores (8 meses a 2,5 anos), sinalizando inícios de namoro, reencontros, noivados e mudanças de estágio na relação.</p>
              <p style="margin:0 0 4px;">• <strong>Períodos de Pico (★):</strong> Ocorrem quando o signo ativado forma ângulo com o <strong>Lote da Fortuna</strong> ou ativa diretamente a <strong>Casa 7</strong>, a <strong>Casa 1</strong> ou o signo natal de <strong>Vênus</strong> — momentos de maior visibilidade e acontecimentos afetivos marcantes.</p>
              <p style="margin:0;">• <strong>Afrouxamento do Vínculo (LB — ⚡):</strong> Quando um ciclo L2 completa 12 signos e salta para o signo oposto, ocorre uma virada importante de capítulo nos relacionamentos.</p>
            </div>
          </details>
          <div class="table-wrap" style="max-height:240px; overflow:auto;">
            <table class="data-table" style="font-size:0.77rem;">
              <thead>
                <tr><th>Subcapítulo L2 (dentro de ${zr.l1Ativo?.signo || ""})</th><th>Regente</th><th>Casa Natal</th><th>Período</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${(zr.l2Lista || []).map((row) => `
                  <tr style="${row.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td>${row.signo}${row.isLB ? " (LB ⚡)" : ""}</td>
                    <td>${row.regente}</td>
                    <td>Casa ${row.casaNatal}</td>
                    <td style="white-space:nowrap;">${row.inicioBR} – ${row.fimBR}</td>
                    <td>${row.isPicoMaximo ? "★ Pico Máximo" : row.isPico ? "★ Período de Pico" : "Regular"}${row.ativo ? " · ATUAL" : ""}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>` : ""}

        ${tlFull.length ? `
        <div class="interp-item" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">LINHA DO TEMPO ANUAL · VISÃO INTEGRAL DE PARCERIAS (18 A 75 ANOS)</span>
              <h4 style="margin:2px 0 0;">Ciclos Anuais de Parceria &amp; Romance (${winSlice[0]?.ano || tlMinY} – ${winSlice[winSlice.length - 1]?.ano || tlMaxY})</h4>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-ghost" id="par-tl-prev">← Recuar</button>
              <button type="button" class="btn btn-sm btn-ghost" id="par-tl-now">Fase Atual</button>
              <button type="button" class="btn btn-sm btn-ghost" id="par-tl-next">Avançar →</button>
              <button type="button" class="btn btn-sm ${local.yearWindowSpan >= tlFull.length ? "btn-primary" : "btn-ghost"}" id="par-tl-all">Vida Inteira</button>
            </div>
          </div>

          <p class="muted" style="font-size:0.79rem; margin:0 0 8px;">
            Combine a visão de longo prazo com o detalhe mensal: cada barra integra <strong>Profecção Anual</strong>, <strong>Liberação Zodiacal de Eros (L1/L2)</strong>, <strong>Triplicidades de Doroteu (Casas 7 e 5)</strong> e <strong>Retornos de Júpiter/Saturno</strong>. Clique em qualquer ano para inspecionar o diagnóstico completo ou abrir o Radar de 12 Meses daquele ano.
          </p>

          ${(d.linhaTempoAnual.topAnos || []).length ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:8px; font-size:0.76rem;">
              <strong>Anos de Maior Culminação na Vida:</strong>
              ${(d.linhaTempoAnual.topAnos || []).map((t) => `<button type="button" class="pill pill-ok" data-par-jump-year="${t.ano}" style="cursor:pointer; border:none;">★ ${t.ano} (${t.idade}a · ${t.indiceGeral}%)</button>`).join("")}
            </div>` : ""}

          ${buildLifetimeTimelineSVG(winSlice, local.selectedYear)}

          ${anoSel ? `
          <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong>Ano ${anoSel.ano} (${anoSel.idade} anos) · Profecção Casa ${anoSel.profCasa} (${anoSel.profSigno} · Senhor do Ano: ${anoSel.senhorAno})</strong>
                <div class="muted" style="font-size:0.77rem; margin-top:2px;">ZR Eros: ${anoSel.zrL1}/${anoSel.zrL2} · ${anoSel.faseLabel || "Ciclo de Vida"} (Triplicidade Casamento: ${anoSel.regFaseCas || "—"} | Romance: ${anoSel.regFaseRom || "—"})</div>
              </div>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span class="pill pill-ok">Parceria ${anoSel.scoreParceria}% · Romance ${anoSel.scoreRomance}%</span>
                <button type="button" class="btn btn-sm btn-primary" data-par-open-radar-year="${anoSel.ano}">Abrir Radar de 12 Meses em ${anoSel.ano}</button>
              </div>
            </div>
            ${anoSel.leituraAno ? `<p style="font-size:0.81rem; line-height:1.48; margin:8px 0 6px;">${san(anoSel.leituraAno)}</p>` : ""}
            ${anoSel.marcos?.length ? `
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                ${anoSel.marcos.map((m) => `<span class="pill">${san(m)}</span>`).join("")}
              </div>` : ""}
          </div>` : ""}
        </div>` : ""}

        ${radar.length ? `
        <div class="interp-item">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">RADAR PREDITIVO DE 12 MESES · PARCERIA &amp; ROMANCE</span>
              <h4 style="margin:2px 0 0;">Clique em qualquer mês para ver os gatilhos detalhados (a partir de ${local.dataRef.split("-").reverse().join("/")})</h4>
            </div>
            <div style="font-size:0.75rem; display:flex; gap:10px; flex-wrap:wrap;">
              <span><strong style="color:var(--accent);">■</strong> Parceria (C7/DSC/Casamento/União)</span>
              <span><strong style="color:var(--success);">■</strong> Romance (C5/Vênus/Eros/Amor e Prazer)</span>
            </div>
          </div>
          <p class="muted" style="font-size:0.79rem; margin:0 0 8px;">
            O índice mensal (0–100%) mede a convergência entre a <strong>Profecção Mensal</strong> (Casas 7, 4 e 1 para Parceria; Casas 5 e 11 para Romance) e os <strong>trânsitos exatos</strong> (Conjunção, Sextil e Trígono) de Vênus, Júpiter, Sol, Mercúrio, Marte, do Senhor do Ano e dos Dispositores dos 6 Lotes Relacionais sobre seus pontos natais.
          </p>

          ${buildRadarSVG(radar, local.selectedMonth)}

          ${mes ? `
          <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong>${mes.rotuloCompleto} · Profecção Mensal Casa ${mes.profMensalCasa} (Regente: ${mes.regMensal} · Senhor do Ano: ${mes.senhorAno})</strong>
              <span class="pill pill-ok">Parceria ${mes.scoreParceria}% · Romance ${mes.scoreRomance}%</span>
            </div>
            ${mes.destaques?.length ? `<div style="margin-top:6px; display:flex; gap:5px; flex-wrap:wrap;">${mes.destaques.map((x) => `<span class="pill">${x}</span>`).join("")}</div>` : ""}
            ${mes.gatilhos?.length ? `
              <div class="muted" style="font-size:0.75rem; margin-top:8px;">
                Exibindo todos os <strong>${mes.gatilhos.length}</strong> gatilhos do mês (dia 1 ao fim do mês) · <strong>${mes.gatilhos.filter((g) => g.isForte).length}</strong> em destaque prioritário (★).
              </div>` : ""}
            <div style="margin-top:8px; display:flex; flex-direction:column; gap:7px; font-size:0.8rem;">
              ${mes.gatilhos?.length
                ? mes.gatilhos.map((g) => {
                  const aspGlyph = g.aspecto === "Conjunção" ? "☌" : g.aspecto === "Trígono" ? "△" : "⚹";
                  return `
                  <div style="padding:${g.isForte ? "9px 11px" : "7px 9px"}; border-radius:8px; background:${g.isForte ? "var(--accent-soft)" : "var(--bg-card)"}; border:${g.isForte ? "1px solid var(--accent)" : "1px solid var(--border)"}; border-left:${g.isForte ? "4px" : "3px"} solid ${g.cat === "parceria" ? "var(--accent-strong)" : "var(--success)"}; line-height:1.45;">
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                      <strong>${g.dataBR}</strong>
                      ${g.isForte ? `<span class="pill pill-ok" style="font-weight:700;">★ Gatilho Forte</span>` : ""}
                      <span class="pill ${g.cat === "parceria" ? "" : "pill-ok"}">${g.cat === "parceria" ? "Parceria" : "Romance"}</span>
                      <span class="pill ${g.aspecto === "Conjunção" ? "pill-ok" : ""}">${aspGlyph} ${g.aspecto}</span>
                      ${g.isSenhorAno ? `<span class="pill pill-ok">★ Senhor do Ano</span>` : ""}
                      ${g.isDispositorLote ? `<span class="pill pill-ok">★ Dispositor do Lote</span>` : ""}
                      ${(g.estrelasConjugais || []).map((st) => `<span class="pill ${st.categoria === "harmonia" ? "pill-ok" : ""}" title="Conjunção corporal (≤ 1°) com ${st.estrela} (${st.arabe} · ${st.natureza})">★ Estrela: ${st.estrela}</span>`).join("")}
                      <span class="muted" style="font-size:0.74rem;">(orbe ${g.orb}°)</span>
                    </div>
                    <div style="margin-top:4px; ${g.isForte ? "font-weight:500;" : ""}">${san(g.interpretacao)}</div>
                  </div>`;
                }).join("")
                : `<span class="muted">Mês de manutenção regular sem trânsitos estreitos (≤ 1,2°) sobre os pontos de parceria e romance; ritmo guiado pela Profecção Mensal da Casa ${mes.profMensalCasa}.</span>`}
            </div>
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

    el.querySelectorAll("[data-par-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.parMode;
        if (nextMode === local.mode) return;
        local.mode = nextMode;
        if (local.mode === "comparar" && !local.compDados && local.mapaId && local.otherId) {
          fetchCompareData(local.mapaId, local.otherId, local.dataRef);
        } else {
          draw();
        }
      });
    });

    el.querySelector("#par-select-other")?.addEventListener("change", (e) => {
      local.otherId = e.target.value;
    });

    el.querySelector("#btn-par-comparar")?.addEventListener("click", () => {
      const sel = el.querySelector("#par-select-other")?.value;
      const dt = el.querySelector("#par-data-ref")?.value;
      if (sel) local.otherId = sel;
      if (dt) local.dataRef = dt;
      if (local.mapaId && local.otherId) fetchCompareData(local.mapaId, local.otherId, local.dataRef);
    });

    const bindCompMonthButtons = (rootNode) => {
      rootNode.querySelectorAll("[data-par-comp-month]").forEach((g) => {
        g.addEventListener("click", () => {
          local.compSelectedMonth = Number(g.dataset.parCompMonth) || 0;
          draw();
        });
      });
    };
    bindCompMonthButtons(el);

    const refreshCompSearchResults = () => {
      const box = el.querySelector("#par-comp-search-results");
      if (!box || !local.compDados) return;
      box.innerHTML = renderCompareSearchResultsHTML(local.compDados);
      bindCompMonthButtons(box);
      if (typeof window.sanitizePegasusContainer === "function") {
        window.sanitizePegasusContainer(box);
      }
    };

    el.querySelector("#par-comp-search-text")?.addEventListener("input", (e) => {
      local.compSearch.texto = e.target.value || "";
      refreshCompSearchResults();
    });
    el.querySelector("#par-comp-search-who")?.addEventListener("change", (e) => {
      local.compSearch.mapa = e.target.value || "ambos";
      refreshCompSearchResults();
    });
    el.querySelector("#par-comp-search-planet")?.addEventListener("change", (e) => {
      local.compSearch.planeta = e.target.value || "";
      refreshCompSearchResults();
    });
    el.querySelector("#par-comp-search-aspect")?.addEventListener("change", (e) => {
      local.compSearch.aspecto = e.target.value || "";
      refreshCompSearchResults();
    });
    el.querySelector("#par-comp-search-cat")?.addEventListener("change", (e) => {
      local.compSearch.filtro = e.target.value || "";
      refreshCompSearchResults();
    });
    el.querySelector("#btn-par-comp-search-clear")?.addEventListener("click", () => {
      local.compSearch = { texto: "", mapa: "ambos", planeta: "", aspecto: "", filtro: "" };
      const tEl = el.querySelector("#par-comp-search-text");
      const wEl = el.querySelector("#par-comp-search-who");
      const pEl = el.querySelector("#par-comp-search-planet");
      const aEl = el.querySelector("#par-comp-search-aspect");
      const cEl = el.querySelector("#par-comp-search-cat");
      if (tEl) tEl.value = "";
      if (wEl) wEl.value = "ambos";
      if (pEl) pEl.value = "";
      if (aEl) aEl.value = "";
      if (cEl) cEl.value = "";
      refreshCompSearchResults();
    });

    el.querySelectorAll("[data-par-comp-year]").forEach((g) => {
      g.addEventListener("click", () => {
        local.compSelectedYear = Number(g.dataset.parCompYear);
        draw();
      });
    });

    el.querySelectorAll("[data-par-comp-jump-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.parCompJumpYear);
        local.compSelectedYear = y;
        if (local.compYearWindowSpan < (local.compDados?.linhaTempoComparada?.anos?.length || 58)) {
          local.compYearWindowStart = y - 5;
        }
        draw();
      });
    });

    el.querySelectorAll("[data-par-comp-open-radar-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.parCompOpenRadarYear);
        local.dataRef = `${y}-01-15`;
        if (local.mapaId && local.otherId) fetchCompareData(local.mapaId, local.otherId, local.dataRef);
      });
    });

    el.querySelector("#par-comp-tl-prev")?.addEventListener("click", () => {
      if (local.compYearWindowSpan > 15) local.compYearWindowSpan = 15;
      local.compYearWindowStart -= 10;
      draw();
    });
    el.querySelector("#par-comp-tl-next")?.addEventListener("click", () => {
      if (local.compYearWindowSpan > 15) local.compYearWindowSpan = 15;
      local.compYearWindowStart += 10;
      draw();
    });
    el.querySelector("#par-comp-tl-now")?.addEventListener("click", () => {
      const nowY = new Date().getFullYear();
      local.compYearWindowSpan = 15;
      local.compSelectedYear = nowY;
      local.compYearWindowStart = nowY - 5;
      draw();
    });
    el.querySelector("#par-comp-tl-all")?.addEventListener("click", () => {
      const total = local.compDados?.linhaTempoComparada?.anos?.length || 58;
      if (local.compYearWindowSpan >= total) {
        local.compYearWindowSpan = 15;
        local.compYearWindowStart = local.compSelectedYear - 5;
      } else {
        local.compYearWindowSpan = total;
        local.compYearWindowStart = local.compDados?.linhaTempoComparada?.anos?.[0]?.ano || 2015;
      }
      draw();
    });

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

    el.querySelector("#par-data-ref")?.addEventListener("change", (e) => {
      if (e.target.value) local.dataRef = e.target.value;
    });

    el.querySelectorAll("[data-par-jump-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.parJumpYear);
        local.selectedYear = y;
        if (local.yearWindowSpan < (local.dados?.linhaTempoAnual?.anos?.length || 58)) {
          local.yearWindowStart = y - 5;
        }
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
      if (local.yearWindowSpan > 15) local.yearWindowSpan = 15;
      local.yearWindowStart -= 10;
      draw();
    });
    el.querySelector("#par-tl-next")?.addEventListener("click", () => {
      if (local.yearWindowSpan > 15) local.yearWindowSpan = 15;
      local.yearWindowStart += 10;
      draw();
    });
    el.querySelector("#par-tl-now")?.addEventListener("click", () => {
      const nowY = new Date().getFullYear();
      local.yearWindowSpan = 15;
      local.selectedYear = nowY;
      local.yearWindowStart = nowY - 5;
      draw();
    });
    el.querySelector("#par-tl-all")?.addEventListener("click", () => {
      const total = local.dados?.linhaTempoAnual?.anos?.length || 58;
      if (local.yearWindowSpan >= total) {
        local.yearWindowSpan = 15;
        local.yearWindowStart = local.selectedYear - 5;
      } else {
        local.yearWindowSpan = total;
        local.yearWindowStart = local.dados?.linhaTempoAnual?.anos?.[0]?.ano || 2013;
      }
      draw();
    });
  }

  function render(container, mapa, mapas = []) {
    if (!container || !mapa?.id) return;
    local.host = container;
    local.mapas = Array.isArray(mapas) && mapas.length ? mapas : (window.State?.mapas || []);
    const outros = local.mapas.filter((m) => m.id !== mapa.id);
    if (!local.otherId || local.otherId === mapa.id || !outros.some((m) => m.id === local.otherId)) {
      local.otherId = outros[0]?.id || "";
    }
    if (local.mapaId !== mapa.id || !local.dados) {
      local.mapaId = mapa.id;
      local.compDados = null;
      if (local.mode === "comparar" && local.otherId) {
        fetchCompareData(mapa.id, local.otherId, local.dataRef);
      } else {
        fetchData(mapa.id, local.dataRef);
      }
    } else {
      draw();
    }
  }

  return { render };
})();
