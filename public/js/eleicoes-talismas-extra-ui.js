window.EleicoesTalismasExtraUI = (() => {
  function getLocalDateTimeInputValue(dateObj = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
  }

  const local = {
    auditRes: null,
    topRes: null,
    talValRes: null,
    talMansaoRes: null,
    ficha: null,
    elxObjetivo: "negocios",
    elxDataHora: getLocalDateTimeInputValue(),
    elxDias: 15,
    elxCruzarNatal: true,
    planetaFicha: "Vênus",
    talDataHora: getLocalDateTimeInputValue(),
    talMansaoNum: 6,
    loadingElx: false,
    loadingTal: false,
    loadingMansao: false,
    bound: false
  };

  function getCtx() {
    const tab = document.querySelector(".tab-btn.active")?.dataset.tab;
    const mapaId = document.getElementById("select-mapa-ativo")?.value;
    return { tab, mapaId };
  }

  function ensureHost(id) {
    const main = document.getElementById("main-content");
    if (!main) return null;
    let host = document.getElementById(id);
    if (!host) {
      host = document.createElement("div");
      host.id = id;
      host.style.display = "contents";
      main.appendChild(host);
    }
    return host;
  }

  function syncElxInputsFromDOM() {
    const objEl = document.getElementById("elx-objetivo");
    const dtEl = document.getElementById("elx-datahora");
    const diasEl = document.getElementById("elx-dias");
    const natalEl = document.getElementById("elx-cruzar-natal");
    if (objEl) local.elxObjetivo = objEl.value;
    if (dtEl && dtEl.value) local.elxDataHora = dtEl.value;
    if (diasEl) local.elxDias = Number(diasEl.value) || 15;
    if (natalEl) local.elxCruzarNatal = Boolean(natalEl.checked);
  }

  function syncTalInputsFromDOM() {
    const planEl = document.getElementById("talx-planeta");
    const dtEl = document.getElementById("talx-datahora");
    const manEl = document.getElementById("talx-mansao");
    if (planEl) local.planetaFicha = planEl.value;
    if (dtEl && dtEl.value) local.talDataHora = dtEl.value;
    if (manEl) local.talMansaoNum = Number(manEl.value) || 6;
  }

  function renderEleicoesExtra() {
    const { tab, mapaId } = getCtx();
    if (tab !== "eleicoes" || !mapaId) return;
    const host = ensureHost("el-extra-host");
    if (!host) return;

    const a = local.auditRes;
    const objetivos = [
      ["comunicacao", "Comunicação, Mensagem & Escritos (Casa 3 · Mercúrio)"],
      ["amor", "Amor, Encontro & Casamento (Casa 7 · Vênus)"],
      ["negocios", "Negócios, Finanças & Contratos (Casa 2 · Júpiter)"],
      ["carreira", "Carreira, Autoridade & Aprovação (Casa 10 · Sol)"],
      ["viagem", "Viagens & Mudanças (Casa 9 · Mercúrio)"],
      ["saude", "Saúde, Cirurgia & Encerramentos (Casa 6 · Marte)"]
    ];

    host.innerHTML = `
      <div id="el-extra-root" style="display:contents;">
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">CHECKLIST AUTOMÁTICO · 10 REGRAS DE OURO (SAHL IBN BISHR &amp; DOROTEU DE SIDON)</span>
              <h2 class="serif-title">Auditor Semáforo &amp; Buscador Top 10 (Com Sincronia Natal)</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Como funciona o Auditor Semáforo:</strong>
            Na doutrina eletiva de Sahl ibn Bishr e Doroteu, uma boa data não depende apenas de um aspecto bonito, mas da ausência de impedimentos clássicos (Lua Fora de Curso, Via Combusta, regente do Ascendente combusto ou retrógrado, maléfico angular). O semáforo separa automaticamente <strong>Pontos Fortes (verde)</strong>, <strong>Alertas Moderados (amarelo)</strong> e <strong>Impedimentos Clássicos (vermelho)</strong>, cruzando o instante com o seu Mapa Natal.
          </div>

          <div class="form-grid form-grid-4" style="margin-bottom:14px; align-items:end;">
            <div class="field">
              <label for="elx-objetivo">Objetivo da Eleição</label>
              <select id="elx-objetivo">
                ${objetivos.map(([val, lbl]) => `<option value="${val}" ${val === local.elxObjetivo ? "selected" : ""}>${lbl}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="elx-datahora">Data/Hora para Auditar</label>
              <input type="datetime-local" id="elx-datahora" value="${local.elxDataHora}" />
            </div>
            <div class="field">
              <label for="elx-dias">Intervalo da Busca Top 10</label>
              <select id="elx-dias">
                ${[7, 15, 30].map((d) => `<option value="${d}" ${Number(local.elxDias) === d ? "selected" : ""}>Próximos ${d} dias</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label style="display:flex; align-items:center; gap:6px; cursor:pointer; min-height:38px;">
                <input type="checkbox" id="elx-cruzar-natal" ${local.elxCruzarNatal ? "checked" : ""} />
                Sincronizar com o Mapa Natal ativo
              </label>
            </div>
            <div class="field field-full" style="display:flex; flex-direction:row; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="btn-elx-auditar">🚦 Auditar Data/Hora (Semáforo)</button>
              <button type="button" class="btn btn-ghost" id="btn-elx-buscar">🔍 Buscar Top 10 Janelas</button>
            </div>
          </div>

          ${local.loadingElx ? `<p class="muted">Processando auditoria clássica das 10 regras...</p>` : ""}

          ${a ? `
            <div class="interp-item" style="margin-bottom:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <strong>${a.objetivo} · ${a.dataLocal}</strong>
                <div>
                  <span class="pill ${a.score >= 70 ? "pill-ok" : a.score < 50 ? "pill-warn" : ""}">${a.score}% · ${a.statusGeral}</span>
                  <span class="pill">ASC ${a.ascFormatado} · Hora ${a.horaPlanetaria.regenteHora}</span>
                </div>
              </div>
              <p class="muted" style="font-size:0.81rem; margin-top:5px;">
                Lua ${a.lua.fase} · Mansão #${a.lua.mansao.numero} ${a.lua.mansao.nome} (${a.lua.mansao.sad})
              </p>
              <div class="qe-grid-3" style="margin-top:10px;">
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--success);">
                  <h4 style="color:var(--success);">🟢 Pontos Fortes (${a.semaforo.verdes.length})</h4>
                  ${a.semaforo.verdes.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Nenhum ponto forte adicional.</p>`}
                </div>
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--accent);">
                  <h4 style="color:var(--accent-strong);">🟡 Alertas Moderados (${a.semaforo.amarelos.length})</h4>
                  ${a.semaforo.amarelos.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Nenhum alerta moderado.</p>`}
                </div>
                <div class="qe-card" style="background:var(--bg-card); border-color:var(--danger);">
                  <h4 style="color:var(--danger);">🔴 Impedimentos Clássicos (${a.semaforo.vermelhos.length})</h4>
                  ${a.semaforo.vermelhos.map((v) => `<p style="font-size:0.8rem; margin-top:4px; color:var(--text-primary);">• ${v}</p>`).join("") || `<p class="muted" style="font-size:0.79rem;">Sem impedimentos graves.</p>`}
                </div>
              </div>
            </div>` : ""}

          ${Array.isArray(local.topRes) ? `
            <h3 class="qe-heading">Ranking Top ${local.topRes.length} Janelas Encontradas</h3>
            <div class="table-wrap card-scroll" style="max-height:340px;">
              <table class="data-table">
                <thead><tr><th>Data/Hora</th><th>Score</th><th>ASC / Hora</th><th>Lua &amp; Mansão</th><th>Status</th></tr></thead>
                <tbody>
                  ${local.topRes.length ? local.topRes.map((r) => `
                    <tr>
                      <td style="white-space:nowrap;"><strong>${r.dataLocal}</strong></td>
                      <td><span class="pill ${r.score >= 70 ? "pill-ok" : ""}">${r.score}%</span></td>
                      <td style="font-size:0.8rem;">${r.ascFormatado} · ${r.horaPlanetaria.regenteHora}</td>
                      <td style="font-size:0.79rem;">${r.lua.fase} · #${r.lua.mansao.numero} ${r.lua.mansao.nome}</td>
                      <td><span class="pill">${r.statusGeral}</span></td>
                    </tr>`).join("") : `<tr><td colspan="5" class="muted">Nenhuma janela com pontuação ≥ 55% neste intervalo.</td></tr>`}
                </tbody>
              </table>
            </div>` : ""}
        </section>
      </div>`;
  }

  async function carregarFicha(mapaId, planeta) {
    local.planetaFicha = planeta;
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/ficha/${encodeURIComponent(planeta)}`);
      local.ficha = res.ok ? await res.json() : null;
    } catch (_) {
      local.ficha = null;
    }
    renderTalismasExtra();
  }

  function renderTalismasExtra() {
    const { tab, mapaId } = getCtx();
    if (tab !== "talismas" || !mapaId) return;
    const host = ensureHost("tal-extra-host");
    if (!host) return;

    const f = local.ficha;
    const tv = local.talValRes;

    const kameaHtml = f?.kamea?.matriz ? `
      <div style="margin-top:10px;">
        <strong>Quadrado Mágico (al-Wafq · ${f.correspondencias.ordem} · Constante ${f.correspondencias.constante}):</strong>
        <div class="kamea-grid" style="grid-template-columns:repeat(${f.kamea.ordem}, minmax(28px, 1fr)); max-width:340px; margin-top:8px;">
          ${f.kamea.matriz.flat().map((n) => `<div class="kamea-cell">${n}</div>`).join("")}
        </div>
      </div>` : "";

    const mansoesLista = f?.mansoes || Array.from({ length: 28 }, (_, i) => ({ numero: i + 1, nome: `Mansão ${i + 1}`, sad: "" }));

    host.innerHTML = `
      <div id="tal-extra-root" style="display:contents;">
        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">GHĀYAT AL-ḤAKĪM (PICATRIX) · AUDITORIA RÍGIDA</span>
              <h2 class="serif-title">Validar Momento Talismânico &amp; Ficha al-Munāsabāt</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>Auditoria do Picatrix:</strong>
            Verifica se um horário candidato atende às exigências estritas para consagração planetária (dignidade essencial, angularidade, movimento direto, ausência de combustão e apoio lunar) e exibe as correspondências materiais (<strong>al-Munāsabāt</strong>) e o Quadrado Mágico do planeta.
          </div>

          <div class="form-grid" style="margin-bottom:12px; align-items:end;">
            <div class="field">
              <label for="talx-planeta">Planeta Clássico</label>
              <select id="talx-planeta">
                ${["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"].map((p) => `<option value="${p}" ${p === local.planetaFicha ? "selected" : ""}>${p}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="talx-datahora">Data/Hora Candidata</label>
              <input type="datetime-local" id="talx-datahora" value="${local.talDataHora}" />
            </div>
            <div class="field field-full">
              <button type="button" class="btn btn-primary" id="btn-talx-validar">⚖ Validar Pelas Regras Rígidas do Picatrix</button>
            </div>
          </div>

          ${local.loadingTal ? `<p class="muted">Validando momento talismânico...</p>` : ""}

          ${tv ? `
            <div class="interp-item" style="border-left:3.5px solid ${tv.aprovadoTalisma ? "var(--success)" : "var(--danger)"}; margin-bottom:12px;">
              <strong>${tv.planeta} · ${tv.posicao} — ${tv.aprovadoTalisma ? "✓ APROVADO PARA TALISMÃ" : "✕ NÃO APROVADO"} (${tv.scoreTalismanico}%)</strong>
              <p class="muted" style="font-size:0.79rem; margin-top:2px;">Hora Planetária: ${tv.horaPlanetaria}</p>
              ${tv.pontosFortes.map((x) => `<div style="font-size:0.8rem; color:var(--success); margin-top:4px;">✓ ${x}</div>`).join("")}
              ${tv.impedimentosFatais.map((x) => `<div style="font-size:0.8rem; color:var(--danger); margin-top:4px;">✕ ${x}</div>`).join("")}
            </div>` : ""}

          ${f ? `
            <div class="guide-note module-intro-box" style="margin:0 !important;">
              <strong>Correspondências (${f.planeta} · ${f.correspondencias.arabe} · Anjo ${f.correspondencias.anjo})</strong>
              <p style="font-size:0.82rem; margin-top:5px; color:var(--text-primary);"><strong>Dia:</strong> ${f.correspondencias.dia} · <strong>Metal:</strong> ${f.correspondencias.metal} · <strong>Pedra:</strong> ${f.correspondencias.pedra}</p>
              <p style="font-size:0.82rem; margin-top:3px; color:var(--text-primary);"><strong>Cor:</strong> ${f.correspondencias.cor} · <strong>Incenso:</strong> ${f.correspondencias.incenso}</p>
              ${kameaHtml}
            </div>` : `<p class="muted">Carregando correspondências...</p>`}
        </section>

        <section class="card col-6">
          <div class="card-header">
            <div>
              <span class="kicker">MODO 2 · MANĀZIL AL-QAMAR</span>
              <h2 class="serif-title">Talismãs das 28 Mansões Lunares</h2>
            </div>
          </div>

          <div class="guide-note module-intro-box">
            <strong>As 28 Mansões Lunares (Picatrix · Livro I):</strong>
            Cada Mansão governa uma faixa de 12°51' do zodíaco com propósitos específicos (<em>Saʿd</em>). O buscador localiza os próximos momentos limpos (próximos 28 dias) em que a Lua percorre a Mansão escolhida sem aflições severas de Marte ou Saturno.
          </div>

          <div class="form-grid" style="margin-bottom:12px;">
            <div class="field field-full">
              <label for="talx-mansao">Escolha a Mansão Lunar (Propósito Saʿd)</label>
              <select id="talx-mansao">
                ${mansoesLista.map((m) => `<option value="${m.numero}" ${Number(m.numero) === Number(local.talMansaoNum) ? "selected" : ""}>#${m.numero} ${m.nome}${m.sad ? ` — ${m.sad}` : ""}</option>`).join("")}
              </select>
            </div>
            <div class="field field-full">
              <button type="button" class="btn btn-primary" id="btn-talx-mansao">🌙 Buscar Próximas Janelas desta Mansão (28 dias)</button>
            </div>
          </div>

          ${local.loadingMansao ? `<p class="muted">Varrendo trânsitos lunares dos próximos 28 dias...</p>` : ""}

          ${Array.isArray(local.talMansaoRes) ? `
            <div class="table-wrap card-scroll" style="max-height:330px;">
              <table class="data-table">
                <thead><tr><th>Data/Hora</th><th>Posição da Lua</th><th>Hora Planetária</th></tr></thead>
                <tbody>
                  ${local.talMansaoRes.length ? local.talMansaoRes.map((j) => `
                    <tr>
                      <td style="white-space:nowrap;"><strong>${j.dataLocal}</strong></td>
                      <td style="font-size:0.81rem;">${j.posicaoLua}</td>
                      <td style="font-size:0.79rem;">${j.horaRegente}</td>
                    </tr>`).join("") : `<tr><td colspan="3" class="muted">Nenhuma janela limpa (angular/sucedente sem Marte/Saturno) nos próximos 28 dias.</td></tr>`}
                </tbody>
              </table>
            </div>` : `<p class="muted" style="font-size:0.82rem;">Selecione uma das 28 Mansões Lunares acima e clique em buscar para encontrar o instante limpo em que a Lua transita por ela.</p>`}
        </section>
      </div>`;
  }

  function init() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (e.target.id === "elx-objetivo") local.elxObjetivo = e.target.value;
      else if (e.target.id === "elx-datahora") local.elxDataHora = e.target.value;
      else if (e.target.id === "elx-dias") local.elxDias = Number(e.target.value) || 15;
      else if (e.target.id === "elx-cruzar-natal") local.elxCruzarNatal = Boolean(e.target.checked);
      else if (e.target.id === "talx-datahora") local.talDataHora = e.target.value;
      else if (e.target.id === "talx-mansao") local.talMansaoNum = Number(e.target.value) || 6;
      else if (e.target.id === "talx-planeta") {
        syncTalInputsFromDOM();
        const { mapaId } = getCtx();
        if (mapaId) carregarFicha(mapaId, e.target.value);
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "elx-datahora") local.elxDataHora = e.target.value;
      else if (e.target.id === "talx-datahora") local.talDataHora = e.target.value;
    });

    document.addEventListener("click", async (e) => {
      const { mapaId } = getCtx();
      if (!mapaId) return;

      if (e.target.id === "btn-elx-auditar") {
        syncElxInputsFromDOM();
        const dtIso = new Date(local.elxDataHora).toISOString();
        local.loadingElx = true;
        renderEleicoesExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/eleicoes-extra/auditar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            objetivo: local.elxObjetivo,
            dataHora: dtIso,
            cruzarNatal: local.elxCruzarNatal
          })
        });
        local.auditRes = res.ok ? await res.json() : null;
        local.loadingElx = false;
        renderEleicoesExtra();
        return;
      }

      if (e.target.id === "btn-elx-buscar") {
        syncElxInputsFromDOM();
        local.loadingElx = true;
        renderEleicoesExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/eleicoes-extra/buscar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            objetivo: local.elxObjetivo,
            dias: local.elxDias,
            cruzarNatal: local.elxCruzarNatal
          })
        });
        local.topRes = res.ok ? await res.json() : [];
        local.loadingElx = false;
        renderEleicoesExtra();
        return;
      }

      if (e.target.id === "btn-talx-validar") {
        syncTalInputsFromDOM();
        const dtIso = new Date(local.talDataHora).toISOString();
        local.loadingTal = true;
        renderTalismasExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/validar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planeta: local.planetaFicha || "Vênus",
            dataHora: dtIso
          })
        });
        local.talValRes = res.ok ? await res.json() : null;
        local.loadingTal = false;
        renderTalismasExtra();
        return;
      }

      if (e.target.id === "btn-talx-mansao") {
        syncTalInputsFromDOM();
        local.loadingMansao = true;
        renderTalismasExtra();
        const res = await fetch(`/api/mapas/${encodeURIComponent(mapaId)}/talismas-extra/mansao`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mansaoNum: local.talMansaoNum,
            dias: 28
          })
        });
        local.talMansaoRes = res.ok ? await res.json() : [];
        local.loadingMansao = false;
        renderTalismasExtra();
      }
    });

    const main = document.getElementById("main-content");
    if (!main) return;
    const obs = new MutationObserver(() => {
      const { tab, mapaId } = getCtx();
      if (tab === "eleicoes" && mapaId && !document.getElementById("el-extra-host")) {
        renderEleicoesExtra();
      } else if (tab === "talismas" && mapaId && !document.getElementById("tal-extra-host")) {
        if (!local.ficha) carregarFicha(mapaId, local.planetaFicha);
        else renderTalismasExtra();
      }
    });
    obs.observe(main, { childList: true });
  }

  window.addEventListener("DOMContentLoaded", init);
  return { renderEleicoesExtra, renderTalismasExtra };
})();