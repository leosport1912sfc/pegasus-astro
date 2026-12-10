window.RetificacaoUI = (() => {
  const local = {
    mapaId: null,
    mapa: null,
    container: null,
    callbacks: {},
    categorias: {},
    eventos: [],
    loadingEventos: false,
    executando: false,
    resultado: null,
    comparacao: null,
    horariosComparar: [],
    trutinaView: "retificada", // retificada | concepcao | bailey
    params: {
      modo: "fino",
      margemMinutos: 60,
      turnoInicioHora: 6,
      turnoFimHora: 12,
      gestationMonths: 10,
      primaryKey: "ptolemy",
      conceptionLat: "",
      conceptionLng: "",
      weights: {
        direcoesPrimarias: 1.0,
        profeccoes: 1.0,
        revolucaoSolar: 1.0,
        firdaria: 1.0,
        liberacaoZodiacal: 1.0,
        transitosAngulos: 1.0,
        animodar: 1.0,
        trutina: 1.0,
        horaPlanetaria: 1.0
      }
    },
    bound: false
  };

  function escapeHtml(s = "") {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtData(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
    const [a, m, d] = iso.split("-");
    return `${d}/${m}/${a}`;
  }

  function buildCurveSVG(curva = []) {
    if (!curva.length) return "";
    const W = 740, H = 190, padL = 36, padR = 16, padT = 18, padB = 30;
    const maxS = Math.max(1, ...curva.map((p) => p.score));
    const minS = Math.min(0, ...curva.map((p) => p.score));
    const span = Math.max(1, maxS - minS);
    const xOf = (i) => padL + (i / Math.max(1, curva.length - 1)) * (W - padL - padR);
    const yOf = (v) => padT + (1 - (v - minS) / span) * (H - padT - padB);
    const pts = curva.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.score).toFixed(1)}`).join(" ");
    const area = `${padL},${H - padB} ${pts} ${xOf(curva.length - 1).toFixed(1)},${H - padB}`;

    const stepTick = Math.max(1, Math.floor(curva.length / 7));
    const ticks = [];
    for (let i = 0; i < curva.length; i += stepTick) ticks.push(i);
    if (ticks[ticks.length - 1] !== curva.length - 1) ticks.push(curva.length - 1);

    let bestIdx = 0;
    curva.forEach((p, i) => { if (p.score > curva[bestIdx].score) bestIdx = i; });

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Curva de Retificação">
        <defs>
          <linearGradient id="retifGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c99b42" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#c99b42" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border-strong)" stroke-width="1" />
        <polygon points="${area}" fill="url(#retifGrad)" />
        <polyline points="${pts}" fill="none" stroke="var(--accent-strong)" stroke-width="2.2" />
        <circle cx="${xOf(bestIdx).toFixed(1)}" cy="${yOf(curva[bestIdx].score).toFixed(1)}" r="4.5" fill="#10b981" stroke="#fff" stroke-width="1.5" />
        <text x="${xOf(bestIdx).toFixed(1)}" y="${Math.max(12, yOf(curva[bestIdx].score) - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent-strong)">
          Pico ${curva[bestIdx].horario} (${curva[bestIdx].signoAsc})
        </text>
        ${ticks.map((i) => `<text x="${xOf(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.5" fill="var(--text-secondary)">${curva[i].horario}</text>`).join("")}
      </svg>`;
  }

  async function carregarEventos(mapaId) {
    local.loadingEventos = true;
    draw();
    try {
      const res = await fetch(`/api/mapas/${mapaId}/retificacao/eventos`);
      if (res.ok) {
        const json = await res.json();
        local.eventos = json.eventos || [];
        local.categorias = json.categorias || {};
      }
    } catch (_) { }
    local.loadingEventos = false;
    draw();
  }

  async function executarRetificacao() {
    if (!local.mapa) return;
    local.executando = true;
    draw();
    try {
      const payload = {
        ...local.params,
        conceptionLat: local.params.conceptionLat === "" ? undefined : Number(local.params.conceptionLat),
        conceptionLng: local.params.conceptionLng === "" ? undefined : Number(local.params.conceptionLng)
      };
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/executar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Falha ao executar retificação");
      local.resultado = await res.json();
      local.comparacao = null;
      const sugeridos = (local.resultado.topCandidatos || []).slice(0, 3).map((c) => c.horario);
      if (local.mapa.horaNascimento && !sugeridos.includes(local.mapa.horaNascimento)) {
        sugeridos.push(local.mapa.horaNascimento);
      }
      local.horariosComparar = [...new Set(sugeridos)];
    } catch (err) {
      alert(`Erro na retificação: ${err.message}`);
    } finally {
      local.executando = false;
      draw();
    }
  }

  async function executarComparacao() {
    if (!local.mapa || !local.horariosComparar.length) return;
    try {
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/comparar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          horarios: local.horariosComparar,
          primaryKey: local.params.primaryKey,
          weights: local.params.weights
        })
      });
      if (res.ok) {
        local.comparacao = (await res.json()).comparacao || [];
        draw();
      }
    } catch (_) { }
  }

  async function aplicarHorarioAoMapa(horario) {
    if (!local.mapa || !horario) return;
    if (!confirm(`Aplicar o horário retificado ${horario} ao mapa de ${local.mapa.nome}?`)) return;
    const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/aplicar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ horario })
    });
    if (res.ok) {
      alert(`Horário ${horario} aplicado com sucesso!`);
      if (typeof local.callbacks.onMapaAtualizado === "function") {
        local.callbacks.onMapaAtualizado();
      }
    }
  }

  function renderJanusTrutinaHTML(trutina) {
    if (!trutina) return `<p class="muted">Sem dados da Trutina.</p>`;
    const p = trutina.parametros || {};
    const porMes = trutina.porMesLunar || [];
    const bq = trutina.baileyQuickening;

    return `
      <div class="card-header">
        <div>
          <span class="kicker">PRE-NATAL EPOCH · PADRÃO JANUS (TIPOS A, B, C &amp; D · 3 MESES LUNARES)</span>
          <h2 class="serif-title">Trutina de Hermes &amp; Bailey Quickening</h2>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm ${local.trutinaView === "retificada" ? "btn-primary" : "btn-ghost"}" data-trutina-view="retificada">Carta Retificada (A–D)</button>
          <button type="button" class="btn btn-sm ${local.trutinaView === "concepcao" ? "btn-primary" : "btn-ghost"}" data-trutina-view="concepcao">Carta de Concepção (A–D)</button>
          <button type="button" class="btn btn-sm ${local.trutinaView === "bailey" ? "btn-primary" : "btn-ghost"}" data-trutina-view="bailey">Bailey Quickening (5m)</button>
        </div>
      </div>
      <p class="muted" style="font-size:0.8rem; margin-bottom:10px;">
        Lua Natal: <strong>${p.luaNatal}</strong> (${p.luaAcimaHorizonte ? "Acima do horizonte" : "Abaixo do horizonte"} · ${p.luaCrescente ? "Crescente" : "Minguante"}) ·
        Tipo clássico sugerido: <span class="pill pill-ok">Tipo ${p.tipoClassicoSugerido}</span> ·
        1 mês lunar = 27,321582 dias.
      </p>

      ${local.trutinaView === "bailey" && bq ? `
        <div class="qe-card">
          <h4>Bailey Quickening Chart (5 Meses Lunares = ${bq.diasAntesNascimento} dias antes do nascimento)</h4>
          <p style="margin-top:6px;">
            <strong>Data/Hora:</strong> ${bq.data} às <strong>${bq.hora}</strong> ·
            <strong>ASC:</strong> ${bq.asc} (conjunção ao ASC natal) ·
            <strong>MC:</strong> ${bq.mc} ·
            <strong>Lua:</strong> ${bq.lua}
          </p>
        </div>
      ` : porMes.map((mes) => `
        <details class="interp-item" ${mes.mesesLunares === p.mesesLunaresSelecionados ? "open" : ""} style="margin-bottom:8px;">
          <summary style="cursor:pointer; display:flex; justify-content:space-between; list-style:none;">
            <strong>${mes.mesesLunares} Meses Lunares (~${mes.diasNominal} dias / ~${mes.semanasAprox} semanas)</strong>
            <span class="pill ${mes.mesesLunares === p.mesesLunaresSelecionados ? "pill-ok" : ""}">${mes.mesesLunares === p.mesesLunaresSelecionados ? "Nominal ▾" : "Ver Tipos A–D ▾"}</span>
          </summary>
          <div class="table-wrap" style="margin-top:8px;">
            <table class="data-table">
              <thead>
                ${local.trutinaView === "retificada"
        ? `<tr><th>Tipo</th><th>Horário Retificado</th><th>Δ Base</th><th>ASC / MC</th><th>Gestação</th><th>Ações</th></tr>`
        : `<tr><th>Tipo</th><th>Data/Hora Concepção</th><th>Lua (Concepção)</th><th>ASC (Concepção)</th><th>MC (Concepção)</th></tr>`}
              </thead>
              <tbody>
                ${mes.variantes.map((v) => local.trutinaView === "retificada" ? `
                  <tr style="${v.classico ? "background:var(--accent-soft); font-weight:700;" : ""}">
                    <td><strong>Tipo ${v.tipo}</strong>${v.classico ? ` <span class="pill pill-ok">★</span>` : ""}</td>
                    <td><strong>${v.retificada.horario}</strong></td>
                    <td>${v.retificada.diffMinutos >= 0 ? "+" : ""}${v.retificada.diffMinutos} min</td>
                    <td>${v.retificada.asc} · ${v.retificada.mc}</td>
                    <td>${v.retificada.gestacaoDias}d</td>
                    <td style="display:flex; gap:4px;">
                      <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${v.retificada.horario}">+ Comp.</button>
                      <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${v.retificada.horario}">Aplicar</button>
                    </td>
                  </tr>` : `
                  <tr style="${v.classico ? "background:var(--accent-soft);" : ""}">
                    <td><strong>Tipo ${v.tipo}</strong></td>
                    <td>${v.concepcao.data} ${v.concepcao.hora}</td>
                    <td>${v.concepcao.lua}</td>
                    <td>${v.concepcao.asc}</td>
                    <td>${v.concepcao.mc}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </details>`).join("")}
    `;
  }

  function renderResultadoHTML() {
    const r = local.resultado;
    if (!r) return "";
    const anim = r.nimudharat?.animodar;
    const trut = r.nimudharat?.trutina;
    const top = r.topCandidatos || [];

    return `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">RESULTADO CONSOLIDADO · ${r.parametros.janelaInicio} ATÉ ${r.parametros.janelaFim}</span>
            <h2 class="serif-title">Curva de Convergência &amp; Signos Ascendentes</h2>
          </div>
          <span class="pill pill-ok">${r.parametros.totalEventos} evento(s) · Chave ${r.parametros.primaryKey === "naibod" ? "Naibod" : "Ptolomeu"}</span>
        </div>
        ${buildCurveSVG(r.curva)}
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
          ${(r.rankingSignos || []).slice(0, 6).map((s, idx) => `
            <span class="pill ${idx === 0 ? "pill-ok" : ""}">
              ${idx + 1}º ${s.signo} (${s.melhorHorario} · ${s.melhorScore} pts)
            </span>`).join("")}
        </div>
      </section>

     ${(() => {
        const animPrincipal = anim?.principal || null;
        const animLista = (anim?.candidatos && anim.candidatos.length)
          ? anim.candidatos
          : (anim?.opcoes && anim.opcoes.length)
            ? anim.opcoes
            : (anim?.horarios && anim.horarios.length)
              ? anim.horarios
              : (animPrincipal ? [animPrincipal] : []);
        const sizPos = anim?.sizigia?.formatado || anim?.sizigia?.posicao || anim?.sizigia?.signo || "—";
        const almPos = anim?.almutenSizigia?.formatado || anim?.almutenSizigia?.posicao || anim?.almutenSizigia?.grau || "";
        const labelPonto = (item) => item?.ponto || item?.angulo || item?.alvo || item?.tipo || "Ângulo";

        return `
      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">NIMŪDHĀR · TETRABIBLOS III.2</span><h2 class="serif-title">Animodar de Ptolomeu</h2></div>
          ${animPrincipal ? `<span class="pill pill-ok">${animPrincipal.horario} (${labelPonto(animPrincipal)})</span>` : ""}
        </div>
        <p class="muted" style="font-size:0.82rem; margin-bottom:10px;">
          Sizígia Pré-Natal (${anim?.sizigia?.tipo || "—"}): <strong>${sizPos}</strong> ·
          Almuten da Sizígia: <strong>${anim?.almutenSizigia?.planeta || "—"}</strong>${almPos ? ` (${almPos})` : ""}.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${animLista.length ? animLista.slice(0, 6).map((c) => `
            <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${c.horario}">
              + Comparar ${c.horario} (${labelPonto(c)}${c.almuten ? ` · ${c.almuten}` : ""})
            </button>
            <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${c.horario}">
              Aplicar ${c.horario}
            </button>`).join("") : `<p class="muted">Nenhum candidato na janela.</p>`}
        </div>
      </section>`;
      })()}

      <section class="card col-12">
        ${renderJanusTrutinaHTML(trut)}
      </section>

      <section class="card col-12">
        <div class="card-header">
          <div><span class="kicker">RANKING FINAL</span><h2 class="serif-title">Top Horários Retificados</h2></div>
          <button type="button" class="btn btn-sm btn-primary" id="btn-retif-comparar">⚖ Comparar Selecionados (${local.horariosComparar.length})</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>#</th><th>Horário</th><th>Confiança</th><th>ASC / MC</th><th>Seita · Almuten</th><th>Ações</th></tr>
            </thead>
            <tbody>
              ${top.map((cand, i) => `
                <tr>
                  <td><strong>${i + 1}º</strong></td>
                  <td><strong>${cand.horario}</strong><div class="muted" style="font-size:0.72rem;">Δ ${cand.diffMinutosBase >= 0 ? "+" : ""}${cand.diffMinutosBase} min</div></td>
                  <td><span class="pill ${i === 0 ? "pill-ok" : ""}">${cand.confiancaPct}% (${cand.scoreTotal} pts)</span></td>
                  <td>${cand.asc}<div class="muted" style="font-size:0.74rem;">MC: ${cand.mc}</div></td>
                  <td>${cand.seita} · ${cand.almuten}</td>
                  <td style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-sm btn-ghost" data-retif-add-cmp="${cand.horario}">+ Comparar</button>
                    <button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${cand.horario}">Aplicar</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      ${local.comparacao && local.comparacao.length ? `
        <section class="card col-12">
          <div class="card-header"><div><span class="kicker">CONFRONTO DIRETO</span><h2 class="serif-title">Comparador Lado a Lado</h2></div></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Critério</th>
                  ${local.comparacao.map((c) => `<th>${c.horario}<br/><span class="muted">${c.scoreTotal} pts</span></th>`).join("")}
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Ascendente</strong></td>${local.comparacao.map((c) => `<td>${c.asc}</td>`).join("")}</tr>
                <tr><td><strong>Meio do Céu</strong></td>${local.comparacao.map((c) => `<td>${c.mc}</td>`).join("")}</tr>
                <tr><td><strong>Seita / Almuten</strong></td>${local.comparacao.map((c) => `<td>${c.seita} · ${c.almuten}</td>`).join("")}</tr>
                <tr><td><strong>Dir. Primárias</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.direcoesPrimarias}</td>`).join("")}</tr>
                <tr><td><strong>Profecções / RS</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.profeccoes} / ${c.scoresPorTecnica.revolucaoSolar}</td>`).join("")}</tr>
                <tr><td><strong>Firdaria / ZR</strong></td>${local.comparacao.map((c) => `<td>${c.scoresPorTecnica.firdaria} / ${c.scoresPorTecnica.liberacaoZodiacal}</td>`).join("")}</tr>
                <tr><td><strong>Ação</strong></td>${local.comparacao.map((c) => `<td><button type="button" class="btn btn-sm btn-primary" data-retif-aplicar="${c.horario}">Aplicar ${c.horario}</button></td>`).join("")}</tr>
              </tbody>
            </table>
          </div>
        </section>` : ""}
    `;
  }

  function draw() {
    const container = local.container;
    const mapa = local.mapa;
    if (!container || !mapa) return;

    const catOptions = Object.values(local.categorias).length
      ? Object.values(local.categorias).map((c) => `<option value="${c.id}">${c.label}</option>`).join("")
      : `<option value="carreira">Carreira / Honras</option><option value="casamento">Casamento / Parcerias</option>`;

    const w = local.params.weights;

    container.innerHTML = `
      <div id="retificacao-root" style="display:contents;">
        ${window.GuiasAbasUI?.buildGuideHTML("retificacao") || ""}

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">TAṢḤĪḤ AL-ṬĀLIʿ · TRADIÇÃO HELENÍSTICA, ÁRABE &amp; MEDIEVAL</span>
              <h2 class="serif-title">Retificação do Mapa Natal — ${escapeHtml(mapa.nome)}</h2>
            </div>
            <span class="pill">Horário atual: ${mapa.horaNascimento || "Não informado"}</span>
          </div>
        </section>

        <section class="card col-5">
          <div class="card-header">
            <div><span class="kicker">PASSO 1</span><h2 class="serif-title">Parâmetros da Busca</h2></div>
          </div>
          <div class="form-grid">
            <div class="field field-full">
              <label for="retif-modo">Escopo da Janela</label>
              <select id="retif-modo">
                <option value="fino" ${local.params.modo === "fino" ? "selected" : ""}>Refinamento Fino (em torno do horário atual)</option>
                <option value="turno" ${local.params.modo === "turno" ? "selected" : ""}>Turno Específico (ex: manhã / tarde / noite)</option>
                <option value="dia" ${local.params.modo === "dia" ? "selected" : ""}>Dia Completo (00:00 às 23:59 — horário desconhecido)</option>
              </select>
            </div>

            ${local.params.modo === "dia" && !local.eventos.length ? `
              <div class="field field-full">
                <p class="muted" style="font-size:0.78rem; color:var(--accent-strong);">
                  ⚠ Dica: para varredura de 24h, cadastre ao menos 3 eventos biográficos ao lado para diferenciar os 12 signos ascendentes.
                </p>
              </div>` : ""}

            ${local.params.modo === "fino" ? `
              <div class="field field-full">
                <label for="retif-margem">Margem (± minutos a partir de ${mapa.horaNascimento || "12:00"})</label>
                <select id="retif-margem">
                  <option value="15" ${local.params.margemMinutos === 15 ? "selected" : ""}>± 15 minutos (passo 1 min)</option>
                  <option value="30" ${local.params.margemMinutos === 30 ? "selected" : ""}>± 30 minutos (passo 1 min)</option>
                  <option value="60" ${local.params.margemMinutos === 60 ? "selected" : ""}>± 60 minutos (refino 1 min nos picos)</option>
                  <option value="120" ${local.params.margemMinutos === 120 ? "selected" : ""}>± 2 horas</option>
                </select>
              </div>` : ""}

            ${local.params.modo === "turno" ? `
              <div class="field"><label for="retif-turno-ini">Hora Inicial (0–23)</label><input type="number" id="retif-turno-ini" min="0" max="23" value="${local.params.turnoInicioHora}" /></div>
              <div class="field"><label for="retif-turno-fim">Hora Final (1–24)</label><input type="number" id="retif-turno-fim" min="1" max="24" value="${local.params.turnoFimHora}" /></div>` : ""}

            <div class="field">
              <label for="retif-gestacao-meses">Gestação Trutina (Janus)</label>
              <select id="retif-gestacao-meses">
                <option value="7" ${local.params.gestationMonths === 7 ? "selected" : ""}>7 Meses Lunares (~191d)</option>
                <option value="8" ${local.params.gestationMonths === 8 ? "selected" : ""}>8 Meses Lunares (~219d)</option>
                <option value="9" ${local.params.gestationMonths === 9 ? "selected" : ""}>9 Meses Lunares (~246d)</option>
                <option value="10" ${local.params.gestationMonths === 10 ? "selected" : ""}>10 Meses Lunares (273d / 39 sem.)</option>
                <option value="11" ${local.params.gestationMonths === 11 ? "selected" : ""}>11 Meses Lunares (~301d)</option>
              </select>
            </div>

            <div class="field">
              <label for="retif-chave">Chave Direções Primárias</label>
              <select id="retif-chave">
                <option value="ptolemy" ${local.params.primaryKey === "ptolemy" ? "selected" : ""}>Ptolomeu (1° = 1 ano)</option>
                <option value="naibod" ${local.params.primaryKey === "naibod" ? "selected" : ""}>Naibod (0°59'08" / ano)</option>
              </select>
            </div>

            <div class="field field-full">
              <details class="qe-card" style="padding:10px 12px;">
                <summary style="cursor:pointer; font-weight:600; font-size:0.82rem;">⚙ Ajustes Avançados (Pesos das Técnicas &amp; Local da Concepção)</summary>
                <div class="form-grid" style="margin-top:10px;">
                  <div class="field"><label>Peso Dir. Primárias (${w.direcoesPrimarias})</label><input type="range" min="0" max="2" step="0.25" value="${w.direcoesPrimarias}" data-retif-w="direcoesPrimarias" /></div>
                  <div class="field"><label>Peso Profecções (${w.profeccoes})</label><input type="range" min="0" max="2" step="0.25" value="${w.profeccoes}" data-retif-w="profeccoes" /></div>
                  <div class="field"><label>Peso Rev. Solar (${w.revolucaoSolar})</label><input type="range" min="0" max="2" step="0.25" value="${w.revolucaoSolar}" data-retif-w="revolucaoSolar" /></div>
                  <div class="field"><label>Peso Trutina (${w.trutina})</label><input type="range" min="0" max="2" step="0.25" value="${w.trutina}" data-retif-w="trutina" /></div>
                  <div class="field"><label>Peso Animodar (${w.animodar})</label><input type="range" min="0" max="2" step="0.25" value="${w.animodar}" data-retif-w="animodar" /></div>
                  <div class="field"><label>Peso Lib. Zodiacal (${w.liberacaoZodiacal})</label><input type="range" min="0" max="2" step="0.25" value="${w.liberacaoZodiacal}" data-retif-w="liberacaoZodiacal" /></div>
                  <div class="field"><label>Lat. Concepção (opcional)</label><input type="number" step="0.0001" id="retif-conc-lat" placeholder="${mapa.latitude}" value="${local.params.conceptionLat}" /></div>
                  <div class="field"><label>Lng. Concepção (opcional)</label><input type="number" step="0.0001" id="retif-conc-lng" placeholder="${mapa.longitude}" value="${local.params.conceptionLng}" /></div>
                </div>
              </details>
            </div>

            <div class="field field-full">
              <button type="button" class="btn btn-primary" id="btn-retif-executar" ${local.executando ? "disabled" : ""}>
                ${local.executando ? "Calculando técnicas..." : "▶ Executar Retificação Completa"}
              </button>
            </div>
          </div>
        </section>

        <section class="card col-7">
          <div class="card-header">
            <div><span class="kicker">PASSO 2 · ACCIDENTIA NATI</span><h2 class="serif-title">Eventos Biográficos (${local.eventos.length})</h2></div>
            <span class="muted" style="font-size:0.76rem;">Recomendado: 4 a 8 marcos datados</span>
          </div>

          <form id="retif-form-evento" class="form-grid" style="margin-bottom:12px;">
            <div class="field"><label for="retif-ev-data">Data do Evento</label><input type="date" id="retif-ev-data" required /></div>
            <div class="field"><label for="retif-ev-peso">Relevância</label>
              <select id="retif-ev-peso">
                <option value="3">Alta (marco decisivo)</option>
                <option value="2" selected>Média (importante)</option>
                <option value="1">Complementar</option>
              </select>
            </div>
            <div class="field field-full"><label for="retif-ev-titulo">Descrição curta</label><input type="text" id="retif-ev-titulo" placeholder="Ex: Posse no cargo, Mudança de cidade, Cirurgia, Casamento..." required /></div>
            <div class="field field-full"><label for="retif-ev-cat">Categoria Clássica</label><select id="retif-ev-cat">${catOptions}</select></div>
            <div class="field field-full"><button type="submit" class="btn btn-sm btn-ghost">+ Adicionar Evento Biográfico</button></div>
          </form>

          <div class="card-scroll" style="max-height:240px;">
            ${local.loadingEventos
        ? `<p class="muted">Carregando eventos salvos...</p>`
        : !local.eventos.length
          ? `<p class="muted">Nenhum evento cadastrado ainda. Você já pode rodar o Animodar e a Trutina agora, ou adicionar eventos para validação biográfica completa.</p>`
          : local.eventos.map((ev) => `
                  <div class="aspect-row">
                    <div>
                      <strong>${fmtData(ev.data)} · ${escapeHtml(ev.titulo)}</strong>
                      <div class="muted" style="font-size:0.75rem;">${escapeHtml(local.categorias[ev.categoria]?.label || ev.categoria)} · Peso ${ev.peso}/3</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-ghost" data-retif-del="${ev.id}">✕</button>
                  </div>`).join("")}
          </div>
        </section>

        ${renderResultadoHTML()}
      </div>`;
  }

  function bindGlobalOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (!e.target.closest("#retificacao-root")) return;
      if (e.target.id === "retif-modo") { local.params.modo = e.target.value; draw(); }
      else if (e.target.id === "retif-margem") local.params.margemMinutos = Number(e.target.value);
      else if (e.target.id === "retif-turno-ini") local.params.turnoInicioHora = Number(e.target.value);
      else if (e.target.id === "retif-turno-fim") local.params.turnoFimHora = Number(e.target.value);
      else if (e.target.id === "retif-gestacao-meses") local.params.gestationMonths = Number(e.target.value);
      else if (e.target.id === "retif-chave") local.params.primaryKey = e.target.value;
      else if (e.target.id === "retif-conc-lat") local.params.conceptionLat = e.target.value;
      else if (e.target.id === "retif-conc-lng") local.params.conceptionLng = e.target.value;
      else if (e.target.dataset.retifW) {
        local.params.weights[e.target.dataset.retifW] = Number(e.target.value);
        draw();
      }
    });

    document.addEventListener("click", async (e) => {
      if (!e.target.closest("#retificacao-root")) return;

      if (e.target.id === "btn-retif-executar") { executarRetificacao(); return; }
      if (e.target.id === "btn-retif-comparar") { executarComparacao(); return; }

      const tv = e.target.closest("[data-trutina-view]");
      if (tv) {
        local.trutinaView = tv.dataset.trutinaView;
        draw();
        return;
      }

      const btnDel = e.target.closest("[data-retif-del]");
      if (btnDel && local.mapa) {
        const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/eventos/${btnDel.dataset.retifDel}`, { method: "DELETE" });
        if (res.ok) {
          local.eventos = (await res.json()).eventos || [];
          draw();
        }
        return;
      }

      const btnAddCmp = e.target.closest("[data-retif-add-cmp]");
      if (btnAddCmp) {
        const h = btnAddCmp.dataset.retifAddCmp;
        if (!local.horariosComparar.includes(h)) {
          local.horariosComparar.push(h);
          if (local.horariosComparar.length > 6) local.horariosComparar.shift();
        }
        executarComparacao();
        return;
      }

      const btnAplicar = e.target.closest("[data-retif-aplicar]");
      if (btnAplicar) {
        aplicarHorarioAoMapa(btnAplicar.dataset.retifAplicar);
      }
    });

    document.addEventListener("submit", async (e) => {
      if (e.target.id !== "retif-form-evento" || !local.mapa) return;
      e.preventDefault();
      const payload = {
        data: document.getElementById("retif-ev-data").value,
        titulo: document.getElementById("retif-ev-titulo").value,
        categoria: document.getElementById("retif-ev-cat").value,
        peso: Number(document.getElementById("retif-ev-peso").value)
      };
      const res = await fetch(`/api/mapas/${local.mapa.id}/retificacao/eventos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        local.eventos = (await res.json()).eventos || [];
        e.target.reset();
        draw();
      }
    });
  }

  function render(container, mapa, callbacks = {}) {
    bindGlobalOnce();
    local.container = container;
    local.callbacks = callbacks;
    const trocouMapa = local.mapaId !== mapa.id;
    local.mapaId = mapa.id;
    local.mapa = mapa;
    if (trocouMapa) {
      local.resultado = null;
      local.comparacao = null;
      local.horariosComparar = [];
      carregarEventos(mapa.id);
    } else {
      draw();
    }
  }

  return { render };
})();