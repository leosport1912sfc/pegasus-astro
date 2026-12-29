/**
 * public/js/career-wealth-ui.js
 * Módulo visual de Carreira, Vocação & Riqueza (al-ʿAmal wa-l-Māl)
 * Inclui textos didáticos completos, significados contextuais dos aspectos e
 * Linha do Tempo Anual interativa de vida inteira (18 a 75 anos).
 */

window.CareerWealthUI = (() => {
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
      const yC = yOf(m.scoreCarreira);
      const yR = yOf(m.scoreRiqueza);
      const sel = i === selectedIdx;
      return `
        <g data-cw-month="${i}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.44}" y="${padT - 4}" width="${step * 0.88}" height="${plotH + 8}" rx="6" fill="var(--accent-soft)" opacity="0.45"/>` : ""}
          <rect x="${cx - bw - 1.5}" y="${yC}" width="${bw}" height="${Math.max(2, padT + plotH - yC)}" rx="3" fill="var(--accent)" opacity="${sel ? 1 : 0.78}"/>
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
      const fillCol = a.isPicoMaximo ? "var(--success)" : (a.isPico ? "var(--accent-strong)" : "var(--accent)");
      const showLabel = anos.length <= 20 || i % Math.ceil(anos.length / 18) === 0 || sel;
      return `
        <g data-cw-year="${a.ano}" style="cursor:pointer;">
          ${sel ? `<rect x="${cx - step * 0.45}" y="${padT - 6}" width="${step * 0.9}" height="${plotH + 10}" rx="6" fill="var(--accent-soft)" opacity="0.55"/>` : ""}
          <rect x="${cx - bw / 2}" y="${yG}" width="${bw}" height="${Math.max(3, padT + plotH - yG)}" rx="3" fill="${fillCol}" opacity="${sel ? 1 : 0.8}"/>
          ${a.isPicoMaximo ? `<text x="${cx}" y="${Math.max(12, yG - 4)}" text-anchor="middle" font-size="10" fill="var(--success)">★</text>` : (a.isLB ? `<text x="${cx}" y="${Math.max(12, yG - 4)}" text-anchor="middle" font-size="9" fill="var(--accent-strong)">⚡</text>` : "")}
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

  async function carregar(mapa) {
    if (!mapa?.id) return;
    local.loading = true;
    local.mapaId = mapa.id;
    draw(mapa);
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapa.id)}/carreira-riqueza?data=${encodeURIComponent(local.dataRef)}`);
      const json = await res.json();
      local.dados = res.ok && json.ok ? json : { erro: json.error || "Falha ao calcular Carreira & Riqueza." };
      local.selectedMonth = 0;
      if (local.dados?.linhaTempoAnual?.anos?.length) {
        const refY = Number(String(local.dataRef || "").slice(0, 4)) || local.dados.linhaTempoAnual.anoAtual;
        const anos = local.dados.linhaTempoAnual.anos;
        const found = anos.find((a) => a.ano === refY) || anos.find((a) => a.isAtual) || anos[0];
        local.selectedYear = found.ano;
        local.yearWindowStart = Math.max(anos[0].ano, found.ano - 5);
      }
    } catch (err) {
      local.dados = { erro: err.message };
    }
    local.loading = false;
    draw(mapa);
  }

  function draw(mapa) {
    const el = local.host;
    if (!el) return;

    if (local.loading) {
      el.innerHTML = `<section class="card col-12"><p class="muted">Calculando Senhor da Ação, Lotes de Riqueza, Liberação do Espírito, Linha do Tempo Anual e Radar de 12 Meses...</p></section>`;
      return;
    }
    if (!local.dados || local.dados.erro) {
      el.innerHTML = `<section class="card col-12"><p style="color:var(--danger);">${local.dados?.erro || "Sem dados de carreira."}</p></section>`;
      return;
    }

    const d = local.dados;
    const la = d.lordOfAction;
    const zr = d.zrEspirito;
    const radar = d.radar12Meses || [];
    const mesSel = radar[local.selectedMonth] || radar[0];

    const lta = d.linhaTempoAnual;
    const todosAnos = lta?.anos || [];
    const minAno = todosAnos[0]?.ano || 2000;
    const maxAno = todosAnos[todosAnos.length - 1]?.ano || 2070;
    const winStart = Math.max(minAno, Math.min(maxAno - local.yearWindowSpan + 1, local.yearWindowStart));
    const anosVisiveis = local.yearWindowSpan >= todosAnos.length
      ? todosAnos
      : todosAnos.filter((a) => a.ano >= winStart && a.ano < winStart + local.yearWindowSpan);
    const anoSel = todosAnos.find((a) => a.ano === local.selectedYear) || anosVisiveis[0] || todosAnos[0];

    el.innerHTML = `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">AL-ʿAMAL WA-L-MĀL · ${d.mapa.nome.toUpperCase()} (SEITA ${d.mapa.seita.toUpperCase()})</span>
            <h3 class="serif-title" style="margin:2px 0 0;">Vocação, Senhor da Ação &amp; Fluxo de Riqueza</h3>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="date" id="cw-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
            <button type="button" class="btn btn-sm btn-primary" id="btn-cw-atualizar">Atualizar Radar</button>
          </div>
        </div>

        <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
          <strong>Síntese Executiva:</strong> ${window.sanitizeAstroText ? window.sanitizeAstroText(d.sinteseExecutiva) : d.sinteseExecutiva}
        </div>

        <details class="interp-item" style="margin-bottom:14px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong);">Como ler esta seção: Vocação, Senhor da Ação, Doriforia e Triplicidades ▾</summary>
          <div style="margin-top:8px; font-size:0.81rem; line-height:1.52;">
            <p style="margin:0 0 6px;">• <strong>Senhor da Ação (Ptolomeu IV.4 / Doroteu / Abū Maʿshar):</strong> Na astrologia clássica, <strong>Mercúrio</strong> (intelecto/dados/escrita), <strong>Vênus</strong> (artes/diplomacia/estética) e <strong>Marte</strong> (execução/engenharia/liderança) são os três significadores naturais do ofício. O sistema pontua quem tem contato direto com o <strong>Meio do Céu (MC)</strong>, ocupa a Casa 10, nasce antes do Sol (<em>orientalidade</em>, que dá visibilidade) e possui maior dignidade essencial.</p>
            <p style="margin:0 0 6px;">• <strong>Meio do Céu &amp; Almutem da Carreira:</strong> O signo do MC mostra a reputação pública; seu <strong>Regente</strong> e seu <strong>Almutem</strong> (planeta com maior soma de dignidades naquele grau) revelam quem sustenta de fato a autoridade profissional.</p>
            <p style="margin:0 0 6px;">• <strong>Doriforia (Escolta Solar &amp; Lunar):</strong> Planetas que acompanham o Sol ou a Lua em posição favorável funcionam como "guarda de honra", trazendo aliados, credibilidade e respaldo institucional.</p>
            <p style="margin:0;">• <strong>Triplicidades de Doroteu (Casa 10 e Casa 2):</strong> Dividem a vida em <strong>3 grandes etapas</strong> (juventude, maturidade e consolidação). Quando o regente de uma fase está bem dignificado e em boa casa, aquela etapa tende a ser mais próspera e estável.</p>
          </div>
        </details>

        <div class="qe-grid-2" style="margin-bottom:14px;">
          <div class="interp-item" style="border-left:3.5px solid var(--accent);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kicker">SENHOR DA AÇÃO (PTOLOMEU / DOROTEU)</span>
              <span class="pill pill-ok">${la?.principal?.planeta || "—"} · ${la?.principal?.pontos ?? 0} pts</span>
            </div>
            <h4 style="margin:4px 0;">${la?.principal?.perfil?.titulo || "—"}</h4>
            <p style="font-size:0.82rem; margin:0 0 6px;"><strong>Posição:</strong> ${la?.principal?.posicao || "—"} (Casa ${la?.principal?.casa || "—"}) · <strong>Apoio:</strong> ${la?.secundario?.planeta || "—"} (${la?.secundario?.pontos ?? 0} pts)</p>
            <p style="font-size:0.81rem; margin:0 0 6px;"><strong>Áreas Naturais:</strong> ${la?.principal?.perfil?.areas || "—"}</p>
            <p style="font-size:0.81rem; margin:0 0 6px;"><strong>Estilo de Atuação:</strong> ${la?.principal?.perfil?.estilo || "—"}</p>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
              ${(la?.principal?.motivos || []).map((m) => `<span class="pill">${m}</span>`).join("")}
            </div>
            ${la?.secundario ? `<p class="muted" style="font-size:0.77rem; margin-top:8px;"><strong>Co-Significador Secundário:</strong> ${la.secundario.planeta} (${la.secundario.pontos ?? 0} pts) — ${la.secundario.perfil?.titulo || ""}.</p>` : ""}
          </div>

          <div class="interp-item">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="kicker">MEIO DO CÉU &amp; ALMUTEM DA CARREIRA</span>
              <span class="pill">Almutem MC: ${la?.almutemMc?.vencedor || "—"} (${la?.almutemMc?.pontos ?? 0} pts)</span>
            </div>
            <h4 style="margin:4px 0;">Regente do MC: ${la?.regenteMc?.planeta || "—"} (${la?.regenteMc?.posicao || "—"}, C.${la?.regenteMc?.casa || "—"})</h4>
            <p style="font-size:0.81rem; margin:0 0 5px;"><strong>Dignidades:</strong> ${la?.regenteMc?.dignidades || "Peregrino"}</p>
            <p style="font-size:0.81rem; margin:0 0 5px;"><strong>Vocação institucional:</strong> ${la?.regenteMc?.perfil?.areas || "—"}</p>
            <p style="font-size:0.8rem; margin:0 0 8px;">${la?.regenteMc?.perfil?.estilo || ""}</p>
            <div style="margin-top:6px;">
              <strong style="font-size:0.78rem;">Ranking dos 3 Significadores Naturais do Ofício:</strong>
              ${(la?.ranking || []).map((r) => `
                <div style="display:flex; justify-content:space-between; font-size:0.79rem; padding:4px 0; border-bottom:1px dashed var(--border);">
                  <span><strong>${r.planeta}</strong> (${r.posicao}, C.${r.casa})</span>
                  <span class="pill ${r.planeta === la?.principal?.planeta ? "pill-ok" : ""}">${r.pontos ?? 0} pts</span>
                </div>`).join("")}
            </div>
          </div>
        </div>

        ${d.doriforia ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3px solid ${d.doriforia.temDoriforia ? "var(--success)" : "var(--border)"};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="kicker">DORIFORIA (ESCOLTA SOLAR &amp; LUNAR · PTOLOMEU / VALENS / ABŪ MAʿSHAR)</span>
            <span class="pill ${d.doriforia.temDoriforia ? "pill-ok" : ""}">${d.doriforia.nivel}</span>
          </div>
          <p style="font-size:0.82rem; margin:6px 0 0;">${d.doriforia.resumo}</p>
          ${d.doriforia.escoltas?.length ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
              ${d.doriforia.escoltas.map((e) => `<span class="pill ${e.dignidade > 0 ? "pill-ok" : ""}" title="${e.motivo}">${e.planeta} → ${e.luminar} (${e.distancia}°, ${e.orientacao})</span>`).join("")}
            </div>` : ""}
        </div>` : ""}

        ${Array.isArray(d.trilhasVocacionais) && d.trilhasVocacionais.length ? `
        <div class="interp-item" style="margin-bottom:14px; border-left:3.5px solid var(--accent-strong);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="kicker">TRILHAS VOCACIONAIS ESPECIALIZADAS (MATRIZ DAS 8 CARREIRAS)</span>
            <span class="pill pill-ok">Top ${d.trilhasVocacionais.length} Compatíveis</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px; margin-top:8px;">
            ${d.trilhasVocacionais.map((t, idx) => `
              <div style="padding:8px 10px; border-radius:9px; border:1px solid var(--border); background:var(--bg-elevated);">
                <div style="font-weight:700; font-size:0.82rem; color:var(--accent-strong);">${idx + 1}. ${t.titulo}</div>
                <div style="font-size:0.78rem; margin-top:3px; line-height:1.42;">${window.sanitizeAstroText ? window.sanitizeAstroText(t.areas) : t.areas}</div>
                ${t.motivo ? `<div class="muted" style="font-size:0.73rem; margin-top:4px;">Base no mapa: ${t.motivo}</div>` : ""}
              </div>`).join("")}
          </div>
        </div>` : ""}

        <div class="qe-grid-2" style="margin-bottom:14px;">
          ${[
            { titulo: "Trajetória da Carreira (Triplicidade C10)", obj: d.triplicidadeCarreira },
            { titulo: "Trajetória da Riqueza (Triplicidade C2)", obj: d.triplicidadeRiqueza }
          ].filter(({ obj }) => obj).map(({ titulo, obj }) => `
            <div class="interp-item">
              <span class="kicker">${titulo.toUpperCase()} · ${(obj.signo || "").toUpperCase()} (${(obj.elemento || "").toUpperCase()})</span>
              <p style="font-size:0.8rem; margin:4px 0 8px;">${obj.diagnostico || obj.resumo || ""}</p>
              <div class="table-wrap">
                <table class="data-table" style="font-size:0.76rem;">
                  <thead><tr><th>Fase da Vida</th><th>Regente</th><th>Casa / Dignidade</th><th>Força</th></tr></thead>
                  <tbody>
                    ${(obj.fases || []).map((f) => `
                      <tr>
                        <td><strong>${f.fase || "—"}</strong></td>
                        <td><strong>${f.planeta || f.regente || "—"}</strong>${f.posicao ? ` <span class="muted">(${f.posicao})</span>` : ""}</td>
                        <td>C.${f.casa || "—"} · ${f.dignidades || f.dignidade || "Peregrino"}</td>
                        <td><span class="pill ${f.status === "Forte" || f.qualidade?.includes("Alta") ? "pill-ok" : ""}">${f.status ? `${f.status} (${f.score ?? 0})` : (f.qualidade || "—")}</span></td>
                      </tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </div>`).join("")}
        </div>

        <h3 class="qe-heading">Lotes Clássicos de Fortuna, Espírito, Aquisição e Vitória</h3>
        <div class="guide-note" style="color:var(--text-primary); margin-bottom:10px; font-size:0.81rem; line-height:1.5;">
          <strong>Como interpretar os 4 Lotes Árabes (Sahm):</strong> Os Lotes combinam o Ascendente com dois pontos-chave do mapa para revelar áreas práticas específicas. Para lê-los corretamente, observe sempre <strong>dois fatores</strong>: (1) a <strong>Casa onde o Lote cai</strong> (onde o assunto se manifesta) e (2) o <strong>Dispositor</strong> (o regente do signo do Lote, que atua como o "executor" concreto daquela promessa). Quando trânsitos ou profecções tocam o grau do Lote ou seu Dispositor, o tema ganha movimento imediato.
        </div>
        <div class="table-wrap" style="margin-bottom:10px;">
          <table class="data-table" style="font-size:0.8rem;">
            <thead><tr><th>Lote (Árabe)</th><th>Posição &amp; Casa</th><th>Dispositor</th><th>Fórmula</th><th>Aplicação Prática</th></tr></thead>
            <tbody>
              ${(d.lotes || []).map((l) => `
                <tr>
                  <td><strong>${l.nome}</strong><div class="muted" style="font-size:0.72rem;">${l.arabe}</div></td>
                  <td style="white-space:nowrap;">${l.formatado} (C.${l.house})</td>
                  <td>${l.dispositor} (C.${l.dispositorCasa})<div class="muted" style="font-size:0.72rem;">${l.dispositorDignidade || "Peregrino"}</div></td>
                  <td style="font-size:0.75rem;">${l.formula}</td>
                  <td>
                    <div>${l.uso}</div>
                    ${l.leituraPersonalizada ? `<div class="muted" style="font-size:0.75rem; margin-top:3px;">${l.leituraPersonalizada}</div>` : ""}
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="interp-item" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">LIBERAÇÃO ZODIACAL DO ESPÍRITO (VETTIUS VALENS)</span>
              <h4 style="margin:2px 0 0;">Capítulo Atual: ${zr.l1Ativo?.signo || "—"} (L1) / ${zr.l2Ativo?.signo || "—"} (L2)</h4>
            </div>
            <span class="pill ${zr.l2Ativo?.isPico ? "pill-ok" : ""}">${zr.l2Ativo?.isPicoMaximo ? "★ Pico Máximo de Ação" : zr.l2Ativo?.isPico ? "★ Período de Pico" : "Fluxo Regular"}</span>
          </div>
          <p style="font-size:0.81rem; margin:0 0 8px;">${zr?.resumo || ""}</p>
          <details style="margin-bottom:10px; font-size:0.79rem; line-height:1.48; padding:8px 10px; border-radius:8px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
            <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong);">Entenda o método da Liberação Zodiacal (L1, L2, Picos e Afrouxamento do Vínculo) ▾</summary>
            <div style="margin-top:6px;">
              <p style="margin:0 0 4px;">• <strong>Nível 1 (L1 — Grandes Capítulos):</strong> Cada signo governa um longo ciclo de 8 a 30 anos (segundo os anos menores de seu planeta regente), definindo o grande cenário vocacional daquela década.</p>
              <p style="margin:0 0 4px;">• <strong>Nível 2 (L2 — Subcapítulos):</strong> Divide o L1 em fases menores (de 8 meses a 2,5 anos), marcando promoções, mudanças de cargo, aprovações e entregas específicas.</p>
              <p style="margin:0 0 4px;">• <strong>Períodos de Pico (★):</strong> Na técnica de Valens, os picos são medidos pelos signos angulares (1º, 4º, 7º e 10º) a partir do <strong>Lote da Fortuna</strong> — especialmente o 10º e o 1º (<em>Pico Máximo</em>), quando o esforço profissional ganha máxima visibilidade e reconhecimento.</p>
              <p style="margin:0;">• <strong>Afrouxamento do Vínculo (LB — ⚡):</strong> Quando um ciclo L2 completa 12 signos e salta para o signo oposto, ocorre uma virada de direção importante na carreira ou na estratégia de vida.</p>
            </div>
          </details>
          <div class="table-wrap" style="max-height:240px; overflow:auto;">
            <table class="data-table" style="font-size:0.77rem;">
              <thead><tr><th>Subcapítulo L2 (dentro de ${zr.l1Ativo?.signo || ""})</th><th>Regente</th><th>Período</th><th>Status</th></tr></thead>
              <tbody>
                ${(zr?.l2Lista || zr?.l2Proximos || []).map((p) => `
                  <tr style="${p.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td>${p.signo}${p.isLB ? " (LB ⚡)" : ""}</td>
                    <td>${p.regente}</td>
                    <td style="white-space:nowrap;">${p.inicioBR} – ${p.fimBR}</td>
                    <td>${p.isPicoMaximo ? "★ Pico Máximo" : p.isPico ? "★ Período de Pico" : "Regular"}${p.ativo ? " · ATUAL" : ""}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${todosAnos.length ? `
        <div class="interp-item" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">LINHA DO TEMPO ANUAL · VISÃO INTEGRAL DA CARREIRA (18 A 75 ANOS)</span>
              <h4 style="margin:2px 0 0;">Ciclos Anuais de Carreira &amp; Riqueza (${anosVisiveis[0]?.ano || minAno} – ${anosVisiveis[anosVisiveis.length - 1]?.ano || maxAno})</h4>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-ghost" data-cw-yr-nav="prev">← Recuar</button>
              <button type="button" class="btn btn-sm btn-ghost" data-cw-yr-nav="atual">Fase Atual</button>
              <button type="button" class="btn btn-sm btn-ghost" data-cw-yr-nav="next">Avançar →</button>
              <button type="button" class="btn btn-sm ${local.yearWindowSpan >= todosAnos.length ? "btn-primary" : "btn-ghost"}" data-cw-yr-nav="all">Vida Inteira</button>
            </div>
          </div>

          <p class="muted" style="font-size:0.79rem; margin:0 0 8px;">
            Combine a visão de longo prazo com o detalhe mensal: cada barra integra <strong>Profecção Anual</strong>, <strong>Liberação Zodiacal do Espírito (L1/L2)</strong>, <strong>Triplicidades de Doroteu</strong> e <strong>Retornos de Júpiter/Saturno</strong>. Clique em qualquer ano para inspecionar o diagnóstico completo ou abrir o Radar de 12 Meses daquele ano.
          </p>

          ${(lta.topAnosVida || []).length ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:8px; font-size:0.76rem;">
              <strong>Anos de Maior Culminação na Vida:</strong>
              ${lta.topAnosVida.map((ta) => `<button type="button" class="pill pill-ok" data-cw-year="${ta.ano}" style="cursor:pointer; border:none;">★ ${ta.ano} (${ta.idade}a · ${ta.indiceGeral}%)</button>`).join("")}
            </div>` : ""}

          ${buildLifetimeTimelineSVG(anosVisiveis, anoSel?.ano)}

          ${anoSel ? `
            <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated); border-left:3px solid var(--accent);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <strong>Ano ${anoSel.ano} (${anoSel.idade} anos) · Profecção Casa ${anoSel.profCasa} (${anoSel.profSigno} · Senhor do Ano: ${anoSel.senhorAno})</strong>
                  <div class="muted" style="font-size:0.77rem; margin-top:2px;">ZR Espírito: ${anoSel.zrL1}/${anoSel.zrL2} · ${anoSel.faseLabel} (Triplicidade Carreira: ${anoSel.regFaseCar} | Riqueza: ${anoSel.regFaseRiq})</div>
                </div>
                <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                  <span class="pill pill-ok">Carreira ${anoSel.scoreCarreira}% · Finanças ${anoSel.scoreRiqueza}%</span>
                  <button type="button" class="btn btn-sm btn-primary" id="btn-cw-ir-radar-ano" data-target-year="${anoSel.ano}">Abrir Radar de 12 Meses em ${anoSel.ano}</button>
                </div>
              </div>
              <p style="font-size:0.81rem; line-height:1.48; margin:8px 0 6px;">${anoSel.leituraAno}</p>
              ${anoSel.marcos?.length ? `
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  ${anoSel.marcos.map((mk) => `<span class="pill">${mk}</span>`).join("")}
                </div>` : ""}
            </div>` : ""}
        </div>` : ""}

        <div class="interp-item">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <span class="kicker">RADAR PREDITIVO DE 12 MESES · CARREIRA &amp; FINANÇAS</span>
              <h4 style="margin:2px 0 0;">Clique em qualquer mês para ver os gatilhos detalhados (a partir de ${local.dataRef.split("-").reverse().join("/")})</h4>
            </div>
            <div style="font-size:0.75rem; display:flex; gap:10px;">
              <span><strong style="color:var(--accent);">■</strong> Carreira (C10/MC/Espírito/Vitória)</span>
              <span><strong style="color:var(--success);">■</strong> Finanças (C2/C11/Fortuna/Aquisição)</span>
            </div>
          </div>
          <p class="muted" style="font-size:0.79rem; margin:0 0 8px;">
            O índice mensal (0–100%) mede a convergência entre a <strong>Profecção Mensal</strong> (Casas 10, 6 e 9 para Carreira; Casas 2, 11 e 8 para Finanças) e os <strong>trânsitos exatos</strong> (Conjunção, Sextil e Trígono) de Júpiter, Sol, Vênus, Mercúrio, do Senhor do Ano e dos Dispositores dos 4 Lotes sobre seus pontos natais.
          </p>
          ${buildRadarSVG(radar, local.selectedMonth)}
          ${mesSel ? `
            <div style="margin-top:10px; padding:12px; border-radius:10px; background:var(--bg-elevated);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <strong>${mesSel.rotuloCompleto} · Profecção Mensal Casa ${mesSel.profMensalCasa} (Regente: ${mesSel.regMensal} · Senhor do Ano: ${mesSel.senhorAno})</strong>
                <span class="pill pill-ok">Carreira ${mesSel.scoreCarreira}% · Finanças ${mesSel.scoreRiqueza}%</span>
              </div>
              ${mesSel.destaques?.length ? `<div style="margin-top:6px; display:flex; gap:5px; flex-wrap:wrap;">${mesSel.destaques.map((dk) => `<span class="pill">${dk}</span>`).join("")}</div>` : ""}
              ${mesSel.gatilhos?.length ? `
                <div class="muted" style="font-size:0.75rem; margin-top:8px;">
                  Exibindo todos os <strong>${mesSel.gatilhos.length}</strong> gatilhos do mês (dia 1 ao fim do mês) · <strong>${mesSel.gatilhos.filter((g) => g.isForte).length}</strong> em destaque prioritário (★).
                </div>` : ""}
              <div style="margin-top:8px; display:flex; flex-direction:column; gap:7px; font-size:0.8rem;">
                ${mesSel.gatilhos?.length
                  ? mesSel.gatilhos.map((g) => `
                    <div style="padding:${g.isForte ? "9px 11px" : "7px 9px"}; border-radius:8px; background:${g.isForte ? "var(--accent-soft)" : "var(--bg-card)"}; border:${g.isForte ? "1px solid var(--accent)" : "1px solid var(--border)"}; border-left:${g.isForte ? "4px" : "3px"} solid ${g.cat === "carreira" ? "var(--accent-strong)" : "var(--success)"}; line-height:1.45;">
                      <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                        <strong>${g.dataBR}</strong>
                        ${g.isForte ? `<span class="pill pill-ok" style="font-weight:700;">★ Gatilho Forte</span>` : ""}
                        <span class="pill ${g.cat === "carreira" ? "" : "pill-ok"}">${g.cat === "carreira" ? "Carreira" : "Finanças"}</span>
                        ${g.aspecto === "Conjunção" ? `<span class="pill pill-ok">☌ Conjunção</span>` : ""}
                        ${g.isSenhorAno ? `<span class="pill pill-ok">★ Senhor do Ano</span>` : ""}
                        ${g.isDispositorLote ? `<span class="pill pill-ok">★ Dispositor do Lote</span>` : ""}
                        <span class="muted" style="font-size:0.74rem;">(orbe ${g.orb}°)</span>
                      </div>
                      <div style="margin-top:4px; ${g.isForte ? "font-weight:500;" : ""}">${g.interpretacao}</div>
                    </div>`).join("")
                  : `<span class="muted">Mês de manutenção regular sem trânsitos estreitos (≤ 1,2°) sobre os pontos de carreira e riqueza.</span>`}
              </div>
            </div>` : ""}
        </div>
      </section>
    `;

    el.querySelector("#cw-data-ref")?.addEventListener("change", (e) => {
      local.dataRef = e.target.value || local.dataRef;
    });
    el.querySelector("#btn-cw-atualizar")?.addEventListener("click", () => carregar(mapa));
    el.querySelectorAll("[data-cw-month]").forEach((node) => {
      node.addEventListener("click", () => {
        local.selectedMonth = Number(node.dataset.cwMonth) || 0;
        draw(mapa);
      });
    });
    el.querySelectorAll("[data-cw-year]").forEach((node) => {
      node.addEventListener("click", () => {
        const y = Number(node.dataset.cwYear);
        if (!Number.isNaN(y)) {
          local.selectedYear = y;
          if (local.yearWindowSpan < todosAnos.length && (y < winStart || y >= winStart + local.yearWindowSpan)) {
            local.yearWindowStart = Math.max(minAno, y - 5);
          }
          draw(mapa);
        }
      });
    });
    el.querySelectorAll("[data-cw-yr-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.cwYrNav;
        if (mode === "prev") {
          local.yearWindowSpan = 15;
          local.yearWindowStart = Math.max(minAno, local.yearWindowStart - 10);
        } else if (mode === "next") {
          local.yearWindowSpan = 15;
          local.yearWindowStart = Math.min(maxAno - 14, local.yearWindowStart + 10);
        } else if (mode === "atual") {
          local.yearWindowSpan = 15;
          const curY = lta?.anoAtual || new Date().getFullYear();
          local.selectedYear = curY;
          local.yearWindowStart = Math.max(minAno, curY - 5);
        } else if (mode === "all") {
          local.yearWindowSpan = todosAnos.length;
          local.yearWindowStart = minAno;
        }
        draw(mapa);
      });
    });
    el.querySelector("#btn-cw-ir-radar-ano")?.addEventListener("click", (e) => {
      const targetY = e.currentTarget.dataset.targetYear;
      if (targetY) {
        local.dataRef = `${targetY}-01-01`;
        carregar(mapa);
      }
    });
  }

  function render(container, mapa) {
    local.host = container;
    if (!mapa?.id) {
      container.innerHTML = `<section class="card col-12"><p class="muted">Selecione um mapa natal para analisar Carreira &amp; Riqueza.</p></section>`;
      return;
    }
    if (local.mapaId !== mapa.id || !local.dados) {
      carregar(mapa);
    } else {
      draw(mapa);
    }
  }

  return { render };
})();
