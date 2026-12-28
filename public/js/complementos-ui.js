window.ComplementosUI = (() => {
  const STORAGE_KEY_MAPAS = "pegasus_mapas_v1";
  const STORAGE_KEY_EVENTOS = "pegasus_diario_eventos_v1";
  const STORAGE_KEY_HORARIAS = "pegasus_horarias_v1";
  const MODAL_ID = "pegasus-complementos-modal";

  let ultimaHoraria = null;

  function readLocalMapas() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MAPAS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalMapas(list) {
    localStorage.setItem(STORAGE_KEY_MAPAS, JSON.stringify(list));
  }

  function getActiveMap() {
    const listaMapas = window.State?.mapas?.length ? window.State.mapas : readLocalMapas();
    return listaMapas.find((m) => String(m.id) === String(window.State?.activeId)) || listaMapas[0] || null;
  }

  function readLocalEventos(mapaId) {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTOS) || "{}");
      return Array.isArray(all[mapaId]) ? all[mapaId] : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalEventos(mapaId, list) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTOS) || "{}");
    all[mapaId] = list;
    localStorage.setItem(STORAGE_KEY_EVENTOS, JSON.stringify(all));
  }

  function readLocalHorarias() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HORARIAS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalHorarias(list) {
    localStorage.setItem(STORAGE_KEY_HORARIAS, JSON.stringify(list));
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildHoraryWheelSvg(chart, theme = "dark") {
    if (!chart || !window.ChartWheel) return "";
    const rawSvg = window.ChartWheel.buildWholeSignDiagramSVG({ ...chart, nomeMapa: "Carta Horária" }, { theme });
    return rawSvg.replace(">MAPA NATAL<", ">CARTA HORÁRIA<");
  }

  /* ==========================================================================
     1. EXPORTAÇÃO DE CARTA HORÁRIA (PDF / IMPRESSÃO & JSON INDIVIDUAL)
     ========================================================================== */
  function exportarHorariaJson(item) {
    if (!item) return;
    const slug = (item.perguntaTexto || item.topic || "carta-horaria")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "carta-horaria";

    const blob = new Blob([JSON.stringify(item, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pegasus-horaria-${item.dataPergunta || new Date().toISOString().slice(0, 10)}-${slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportarHorariaPDF(item) {
    if (!item) return;
    const svgLight = buildHoraryWheelSvg(item.chart, "light");
    const pergunta = escapeHtml(item.perguntaTexto || item.topic || "Consulta Horária");
    const dataFmt = item.dataPergunta ? item.dataPergunta.split("-").reverse().join("/") : "—";
    const horaFmt = (item.horaPergunta || "").slice(0, 5) || "—";

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Carta Horária — ${pergunta}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm 13mm; }
    * { box-sizing: border-box; }
    body { font-family: Georgia, "Times New Roman", serif; color: #221b13; background: #f2ead9; margin: 0; padding: 24px 14px 48px; line-height: 1.5; font-size: 10pt; }
    .wrap { max-width: 790px; margin: 0 auto; background: #fffdf8; padding: 26px 30px; border: 1.5px solid #d4c39c; border-radius: 12px; box-shadow: 0 10px 28px rgba(68,49,18,0.12); }
    .kicker { font-family: system-ui, sans-serif; font-size: 7.4pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #9a6c20; }
    h1 { margin: 4px 0 6px; font-size: 16.5pt; color: #5b3e0d; }
    h2 { font-size: 11.5pt; color: #6c4b14; border-left: 3.5px solid #b58932; padding-left: 9px; margin: 16px 0 8px; }
    .meta { font-family: system-ui, sans-serif; font-size: 8.5pt; color: #625645; margin-bottom: 14px; border-bottom: 1px solid #e3d5b5; padding-bottom: 9px; }
    .box { background: #faf4e6; border: 1px solid #e2d3b2; border-left: 3.5px solid #b88228; border-radius: 8px; padding: 11px 14px; margin-bottom: 12px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 10px; font-family: system-ui, sans-serif; }
    .cell { background: #fffdf8; border: 1px solid #dfd0b0; border-radius: 6px; padding: 7px 9px; font-size: 8.2pt; }
    .cell span { display: block; font-size: 6.8pt; text-transform: uppercase; color: #8c6b32; font-weight: 700; margin-bottom: 2px; }
    .grid-2 { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; align-items: start; margin-top: 10px; }
    .wheel-box { max-width: 390px; margin: 0 auto; }
    table { width: 100%; border-collapse: collapse; font-size: 8.3pt; font-family: system-ui, sans-serif; }
    th, td { border: 1px solid #dfd0b0; padding: 6px 8px; text-align: left; }
    th { background: #f2e7cf; color: #5c4010; text-transform: uppercase; font-size: 7.2pt; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 7.6pt; font-weight: 700; font-family: system-ui, sans-serif; background: #e3f4ea; color: #196b45; }
    .pill-warn { background: #fbe3df; color: #9c2b23; }
    .alert { margin-top: 8px; font-size: 8.3pt; color: #9c2b23; font-family: system-ui, sans-serif; }
    .top-bar { position: fixed; top: 14px; right: 18px; z-index: 99; }
    .btn-print { background: #8b621c; color: #fff; border: none; padding: 9px 15px; border-radius: 9px; cursor: pointer; font-weight: 700; font-family: system-ui, sans-serif; font-size: 0.84rem; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
    @media print {
      body { background: #fff; padding: 0; }
      .wrap { border: none; box-shadow: none; padding: 0; max-width: 100%; }
      .top-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="top-bar">
    <button type="button" class="btn-print" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>
  </div>
  <div class="wrap">
    <div class="kicker">AL-MASĀʾIL · ASTROLOGIA HORÁRIA · PÉGASUS</div>
    <h1>${pergunta}</h1>
    <div class="meta">
      Tema: <strong>${escapeHtml(item.topic)}</strong> · Data da Pergunta: <strong>${dataFmt} às ${horaFmt}</strong> (UTC${escapeHtml(item.fusoHorario || "-03:00")}) ·
      Coordenadas: ${Number(item.latitude || 0).toFixed(4)}, ${Number(item.longitude || 0).toFixed(4)}
    </div>

    <div class="box">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong style="font-size:11pt;">Veredito: ${escapeHtml(item.verdict)}</strong>
        <span class="pill ${item.radicalidade?.radical ? "" : "pill-warn"}">${item.radicalidade?.radical ? "Carta Radical" : "Atenção na Radicalidade"}</span>
      </div>
      <p style="margin:6px 0 0;">${escapeHtml(item.summary)}</p>
      <div class="grid-4">
        <div class="cell"><span>Ascendente</span><strong>${escapeHtml(item.ascendente)}</strong></div>
        <div class="cell"><span>Consulente (C.1)</span><strong>${escapeHtml(item.significadores?.querent?.ruler)} (${escapeHtml(item.significadores?.querent?.pos || "")})</strong></div>
        <div class="cell"><span>Assunto (C.${item.significadores?.quesited?.house || "—"})</span><strong>${escapeHtml(item.significadores?.quesited?.ruler)} (${escapeHtml(item.significadores?.quesited?.pos || "")})</strong></div>
        <div class="cell"><span>Lua (Co-signif.)</span><strong>${escapeHtml(item.significadores?.moon?.formatado)} (C.${item.significadores?.moon?.house || "—"})</strong></div>
      </div>
      ${(item.radicalidade?.alertas || []).length ? `<div class="alert">⚠ ${item.radicalidade.alertas.map(escapeHtml).join(" · ")}</div>` : ""}
    </div>

    ${item.interpretacaoDidatica ? `
    <div class="box" style="background:#fffdf8;">
      <p style="margin:0 0 6px;"><strong>1. Radicalidade &amp; Clima:</strong> ${escapeHtml(item.interpretacaoDidatica.radicalidade)}</p>
      <p style="margin:0 0 6px;"><strong>2. Força dos Significadores:</strong> ${escapeHtml(item.interpretacaoDidatica.significadores)}</p>
      <p style="margin:0 0 6px;"><strong>3. Desenrolar dos Fatos (Lua):</strong> ${escapeHtml(item.interpretacaoDidatica.fluxoLunar)}</p>
      <p style="margin:0;"><strong>4. Orientação Prática:</strong> ${escapeHtml(item.interpretacaoDidatica.orientacao)}</p>
    </div>` : ""}

    <div class="grid-2">
      <div>
        ${((item.dinamicasAvancadas?.impedimentos?.length || 0) + (item.dinamicasAvancadas?.mediacoes?.length || 0)) > 0 ? `
        <div class="box">
          <h2>Dinâmicas Clássicas Avançadas (Māshāʾallāh · Sahl · Bonatti)</h2>
          ${(item.dinamicasAvancadas.impedimentos || []).map((imp) => `<p><strong>⚠ ${escapeHtml(imp.tipo)}:</strong> ${escapeHtml(imp.detalhe)}</p>`).join("")}
          ${(item.dinamicasAvancadas.mediacoes || []).map((med) => `<p><strong>★ ${escapeHtml(med.tipo)}:</strong> ${escapeHtml(med.detalhe)}</p>`).join("")}
        </div>` : ""}
        <h2>Roda da Carta Horária (Signos Inteiros)</h2>
        <div class="wheel-box">${svgLight}</div>
      </div>
      <div>
        <h2>Aspectos Aplicativos no Céu</h2>
        <table>
          <thead><tr><th>Aplicação</th><th>Aspecto</th><th>Orbe</th></tr></thead>
          <tbody>
            ${(item.aspectosAplicativos || []).length
              ? item.aspectosAplicativos.map((a) => `<tr><td><strong>${escapeHtml(a.de)}</strong> → <strong>${escapeHtml(a.para)}</strong></td><td>${escapeHtml(a.glyph)} ${escapeHtml(a.nome)}</td><td>${a.orb}°</td></tr>`).join("")
              : `<tr><td colspan="3">Nenhum aspecto aplicativo estreito (≤ 8,5°).</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</body>
</html>`;

    const win = window.open("", "_blank");
    if (!win) {
      alert("Permita pop-ups no navegador para abrir o PDF da Carta Horária.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  /* ==========================================================================
     2. BACKUP & RESTAURAÇÃO DE MAPAS + EVENTOS + CARTAS HORÁRIAS (.JSON)
     ========================================================================== */
  function exportarBackupJson() {
    const mapas = window.State?.mapas?.length ? window.State.mapas : readLocalMapas();
    const eventos = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTOS) || "{}");
    const horarias = readLocalHorarias();
    const retificacaoLocal = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /retific/i.test(k)) {
        try { retificacaoLocal[k] = JSON.parse(localStorage.getItem(k)); }
        catch (_) { retificacaoLocal[k] = localStorage.getItem(k); }
      }
    }
    const payload = {
      app: "Pégasus Astrologia Árabe & Medieval",
      versao: "2.2",
      exportadoEm: new Date().toISOString(),
      totalMapas: mapas.length,
      totalHorarias: horarias.length,
      mapas,
      diarioEventos: eventos,
      retificacaoEventos: retificacaoLocal,
      cartasHorarias: horarias
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pegasus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importarBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}"));
        const incoming = Array.isArray(data) ? data : data.mapas;
        if (!Array.isArray(incoming) && !Array.isArray(data.cartasHorarias)) {
          alert("Arquivo inválido: não contém mapas nem cartas horárias.");
          return;
        }

        let adicionados = 0;
        let totalFinalMapas = readLocalMapas().length;
        if (Array.isArray(incoming)) {
          const atuais = window.State?.mapas?.length ? [...window.State.mapas] : readLocalMapas();
          const byId = new Map(atuais.map((m) => [String(m.id), m]));
          for (const m of incoming) {
            if (!m || !m.nome || !m.dataNascimento) continue;
            const id = String(m.id || `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
            if (!byId.has(id)) adicionados++;
            byId.set(id, { ...m, id });
          }
          const mesclados = [...byId.values()];
          writeLocalMapas(mesclados);
          totalFinalMapas = mesclados.length;
        }

        if (data.diarioEventos && typeof data.diarioEventos === "object") {
          const evAtuais = JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTOS) || "{}");
          localStorage.setItem(STORAGE_KEY_EVENTOS, JSON.stringify({ ...evAtuais, ...data.diarioEventos }));
        }

        if (data.retificacaoEventos && typeof data.retificacaoEventos === "object") {
          for (const [k, v] of Object.entries(data.retificacaoEventos)) {
            localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
          }
        }

        let horAdicionadas = 0;
        if (Array.isArray(data.cartasHorarias)) {
          const hAtuais = readLocalHorarias();
          const hById = new Map(hAtuais.map((h) => [String(h.id), h]));
          for (const h of data.cartasHorarias) {
            if (!h || !h.verdict) continue;
            const hid = String(h.id || `hor_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
            if (!hById.has(hid)) horAdicionadas++;
            hById.set(hid, { ...h, id: hid });
          }
          writeLocalHorarias([...hById.values()].sort((a, b) => String(b.salvoEm || "").localeCompare(String(a.salvoEm || ""))));
        }

        alert(`Backup importado! +${adicionados} mapas (total: ${totalFinalMapas}) e +${horAdicionadas} cartas horárias. A página será recarregada.`);
        window.location.reload();
      } catch (err) {
        alert(`Erro ao ler arquivo JSON: ${err.message}`);
      }
    };
    reader.readAsText(file);
  }

  /* ==========================================================================
     3. RENDERIZAÇÃO DO RESULTADO HORÁRIO (COM SALVAR, PDF & JSON)
     ========================================================================== */
  function renderHoraryResult(overlay, d) {
    const box = overlay.querySelector("#hor-resultado");
    if (!box || !d) return;
    ultimaHoraria = d;

    const theme = window.State?.theme || "dark";
    const rodaSvg = buildHoraryWheelSvg(d.chart, theme);
    const jaSalva = Boolean(d.id && readLocalHorarias().some((h) => String(h.id) === String(d.id)));

    box.innerHTML = `
      <div class="guide-note" style="background:var(--bg-elevated); padding:14px; border-radius:10px; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1rem;">Veredito: ${escapeHtml(d.verdict)}</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="pill ${d.radicalidade?.radical ? "pill-ok" : "pill-warn"}">${d.radicalidade?.radical ? "Carta Radical" : "Atenção na Radicalidade"}</span>
            <button type="button" class="btn btn-sm ${jaSalva ? "btn-ghost" : "btn-primary"}" id="btn-hor-salvar">${jaSalva ? "✓ Salva no Histórico" : "💾 Salvar Carta"}</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-hor-pdf">🖨 Exportar PDF</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-hor-json">⬇ JSON</button>
          </div>
        </div>
        <p style="margin-top:6px; color:var(--text-primary);">${escapeHtml(d.summary)}</p>
        <div class="angles-grid" style="margin-top:10px;">
          <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Ascendente</span><strong>${escapeHtml(d.ascendente)}</strong></div>
          <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Consulente (C.1)</span><strong>${escapeHtml(d.significadores?.querent?.ruler)} (${escapeHtml(d.significadores?.querent?.pos || "")})</strong></div>
          <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Assunto (C.${d.significadores?.quesited?.house || "—"})</span><strong>${escapeHtml(d.significadores?.quesited?.ruler)} (${escapeHtml(d.significadores?.quesited?.pos || "")})</strong></div>
          <div class="angle-box" style="background:var(--bg-card);"><span class="kicker">Lua (Co-significador)</span><strong>${escapeHtml(d.significadores?.moon?.formatado)} (C.${d.significadores?.moon?.house || "—"})</strong></div>
        </div>
        ${(d.radicalidade?.alertas || []).length ? `<div style="margin-top:8px; font-size:0.8rem; color:var(--danger);">⚠ ${d.radicalidade.alertas.map(escapeHtml).join(" · ")}</div>` : ""}
      </div>

      ${d.interpretacaoDidatica ? `
      <div class="qe-grid-2" style="margin-bottom:12px;">
        <div class="qe-card" style="background:var(--bg-elevated);">
          <span class="kicker">1. RADICALIDADE &amp; CLIMA DA PERGUNTA</span>
          <p style="font-size:0.82rem; margin-top:4px; color:var(--text-primary); line-height:1.55;">${escapeHtml(d.interpretacaoDidatica.radicalidade)}</p>
          <span class="kicker" style="display:block; margin-top:8px;">2. FORÇA DOS SIGNIFICADORES</span>
          <p style="font-size:0.82rem; margin-top:4px; color:var(--text-primary); line-height:1.55;">${escapeHtml(d.interpretacaoDidatica.significadores)}</p>
        </div>
        <div class="qe-card" style="background:var(--bg-elevated);">
          <span class="kicker">3. DESENROLAR DOS FATOS (LUA)</span>
          <p style="font-size:0.82rem; margin-top:4px; color:var(--text-primary); line-height:1.55;">${escapeHtml(d.interpretacaoDidatica.fluxoLunar)}</p>
          <span class="kicker" style="display:block; margin-top:8px;">4. ORIENTAÇÃO PRÁTICA</span>
          <p style="font-size:0.82rem; margin-top:4px; color:var(--text-primary); line-height:1.55;"><strong>${escapeHtml(d.interpretacaoDidatica.orientacao)}</strong></p>
        </div>
      </div>` : ""}

      ${((d.dinamicasAvancadas?.impedimentos?.length || 0) + (d.dinamicasAvancadas?.mediacoes?.length || 0)) > 0 ? `
      <div class="guide-note" style="background:var(--bg-elevated); padding:12px 14px; border-radius:10px; margin-bottom:12px; border-left:3.5px solid ${d.dinamicasAvancadas.impedimentos.length ? "var(--danger)" : "var(--success)"};">
        <span class="kicker">DINÂMICAS CLÁSSICAS AVANÇADAS (MĀSHĀʾALLĀH · SAHL IBN BISHR · BONATTI)</span>
        ${(d.dinamicasAvancadas.impedimentos || []).map((imp) => `
          <p style="font-size:0.81rem; margin-top:5px; color:var(--text-primary);">
            <span class="pill pill-warn">⚠ ${escapeHtml(imp.tipo)}</span> ${escapeHtml(imp.detalhe)}
          </p>`).join("")}
        ${(d.dinamicasAvancadas.mediacoes || []).map((med) => `
          <p style="font-size:0.81rem; margin-top:5px; color:var(--text-primary);">
            <span class="pill pill-ok">★ ${escapeHtml(med.tipo)}</span> ${escapeHtml(med.detalhe)}
          </p>`).join("")}
      </div>` : ""}

      <div class="qe-grid-2" style="align-items:start;">
        <div>
          <span class="kicker" style="display:block; margin-bottom:6px;">RODA DA CARTA HORÁRIA (SIGNOS INTEIROS)</span>
          <div style="max-width:420px; margin:0 auto;">${rodaSvg}</div>
        </div>
        <div>
          <span class="kicker" style="display:block; margin-bottom:6px;">ASPECTOS APLICATIVOS NO CÉU DA PERGUNTA</span>
          <div class="table-wrap">
            <table class="data-table" style="font-size:0.79rem;">
              <thead><tr><th>Aplicação</th><th>Aspecto</th><th>Orbe</th></tr></thead>
              <tbody>
                ${(d.aspectosAplicativos || []).length
                  ? d.aspectosAplicativos.map((a) => `
                    <tr>
                      <td><strong>${escapeHtml(a.de)}</strong> → <strong>${escapeHtml(a.para)}</strong></td>
                      <td>${escapeHtml(a.glyph)} ${escapeHtml(a.nome)}</td>
                      <td>${a.orb}°</td>
                    </tr>`).join("")
                  : `<tr><td colspan="3" class="muted">Nenhum aspecto aplicativo estreito (≤ 8,5°) neste instante.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    box.querySelector("#btn-hor-salvar")?.addEventListener("click", () => {
      const lista = readLocalHorarias();
      const id = d.id || `hor_${Date.now()}`;
      const registro = { ...d, id, salvoEm: new Date().toISOString() };
      const semDup = lista.filter((h) => String(h.id) !== String(id));
      semDup.unshift(registro);
      writeLocalHorarias(semDup);
      ultimaHoraria = registro;
      renderModalContent(overlay, "horaria");
      renderHoraryResult(overlay, registro);
    });

    box.querySelector("#btn-hor-pdf")?.addEventListener("click", () => exportarHorariaPDF(ultimaHoraria));
    box.querySelector("#btn-hor-json")?.addEventListener("click", () => exportarHorariaJson(ultimaHoraria));
  }

  /* ==========================================================================
     4. MODAL UNIFICADO (HORÁRIA · DIÁRIO BIOGRÁFICO · BACKUP & PDF MODULAR)
     ========================================================================== */
  function openModal(initialTab = "horaria") {
    let overlay = document.getElementById(MODAL_ID);
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = MODAL_ID;
      overlay.style.cssText = "position:fixed; inset:0; z-index:9998; background:rgba(7,11,20,0.78); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px;";
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal();
      });
      document.body.appendChild(overlay);
    }
    renderModalContent(overlay, initialTab);
    overlay.style.display = "flex";
  }

  function closeModal() {
    const overlay = document.getElementById(MODAL_ID);
    if (overlay) overlay.style.display = "none";
  }

  function renderModalContent(overlay, activeTab) {
    const mapaAtivo = getActiveMap();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const nowTimeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const eventos = mapaAtivo ? readLocalEventos(mapaAtivo.id) : [];
    const horariasSalvas = readLocalHorarias();

    overlay.innerHTML = `
      <div class="card col-12" style="max-width:980px; width:100%; max-height:92vh; overflow-y:auto; margin:auto; border:1.5px solid var(--border-strong);">
        <div class="card-header" style="position:sticky; top:0; background:var(--bg-card); z-index:5; border-bottom:1px solid var(--border); padding-bottom:10px;">
          <div>
            <span class="kicker">PÉGASUS · FERRAMENTAS COMPLEMENTARES</span>
            <h2 class="serif-title" style="margin-top:2px;">Astrologia Horária, Diário Biográfico &amp; Backup</h2>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btn-comp-fechar">✕ Fechar</button>
        </div>

        <div class="subtabs" style="margin:12px 0;">
          <button type="button" class="btn btn-sm ${activeTab === "horaria" ? "btn-primary" : "btn-ghost"}" data-comp-tab="horaria">⏳ Astrologia Horária (${horariasSalvas.length})</button>
          <button type="button" class="btn btn-sm ${activeTab === "diario" ? "btn-primary" : "btn-ghost"}" data-comp-tab="diario">📅 Diário Biográfico</button>
          <button type="button" class="btn btn-sm ${activeTab === "backup" ? "btn-primary" : "btn-ghost"}" data-comp-tab="backup">💾 Backup &amp; PDF Modular</button>
        </div>

        ${activeTab === "horaria" ? `
          <div class="form-grid" style="grid-template-columns:repeat(3, minmax(0,1fr)); gap:10px;">
            <div class="field" style="grid-column:span 3;">
              <label for="hor-pergunta">Pergunta Objetiva (al-Masāʾil)</label>
              <input type="text" id="hor-pergunta" value="${escapeHtml(ultimaHoraria?.perguntaTexto || "")}" placeholder="Ex.: Vou ser aprovado nesta vaga / esse contrato vai fechar?" />
            </div>
            <div class="field">
              <label for="hor-topico">Tema / Casa</label>
              <select id="hor-topico">
                <option value="emprego_carreira">Emprego, Cargo ou Promoção (C.10)</option>
                <option value="dinheiro_contrato">Dinheiro, Negócio ou Contrato (C.2)</option>
                <option value="relacionamento">Relacionamento ou Parceria (C.7)</option>
                <option value="estudos_viagem">Estudos, Concursos ou Viagem (C.9)</option>
                <option value="objeto_perdido">Objeto Perdido (C.2 / C.4)</option>
                <option value="causa_justica">Justiça ou Decisão Oficial (C.7 / C.10)</option>
              </select>
            </div>
            <div class="field">
              <label for="hor-data">Data da Pergunta</label>
              <input type="date" id="hor-data" value="${ultimaHoraria?.dataPergunta || todayStr}" />
            </div>
            <div class="field">
              <label for="hor-hora">Hora Local</label>
              <input type="time" id="hor-hora" value="${(ultimaHoraria?.horaPergunta || nowTimeStr).slice(0, 5)}" />
            </div>
          </div>
          <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-primary" id="btn-hor-calcular">⚖ Julgar Carta Horária</button>
          </div>
          <div id="hor-resultado" style="margin-top:14px;"></div>

          <div style="margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              <span class="kicker">ARQUIVO DE CARTAS HORÁRIAS SALVAS (${horariasSalvas.length})</span>
              ${horariasSalvas.length ? `<span class="muted" style="font-size:0.76rem;">Salvas automaticamente no seu navegador e incluídas no Backup .json</span>` : ""}
            </div>
            <div class="table-wrap">
              <table class="data-table" style="font-size:0.8rem;">
                <thead><tr><th>Data / Hora</th><th>Pergunta &amp; Tema</th><th>Veredito</th><th>Ações</th></tr></thead>
                <tbody>
                  ${horariasSalvas.length ? horariasSalvas.map((h) => `
                    <tr>
                      <td style="white-space:nowrap;"><strong>${h.dataPergunta ? h.dataPergunta.split("-").reverse().join("/") : "—"}</strong><div class="muted" style="font-size:0.73rem;">${(h.horaPergunta || "").slice(0, 5)} · ASC ${escapeHtml(h.ascendente)}</div></td>
                      <td><strong>${escapeHtml(h.perguntaTexto || h.topic)}</strong><div class="muted" style="font-size:0.73rem;">${escapeHtml(h.topic)}</div></td>
                      <td><span class="pill ${h.radicalidade?.radical ? "pill-ok" : "pill-warn"}">${escapeHtml(h.verdict)}</span></td>
                      <td style="white-space:nowrap;">
                        <button type="button" class="btn btn-sm btn-ghost" data-hor-open="${h.id}">Abrir</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-hor-pdf-id="${h.id}">PDF</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-hor-json-id="${h.id}">JSON</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-hor-del="${h.id}">✕</button>
                      </td>
                    </tr>`).join("") : `<tr><td colspan="4" class="muted">Nenhuma carta horária salva ainda. Julgue uma pergunta acima e clique em <strong>💾 Salvar Carta</strong>.</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        ` : activeTab === "diario" ? `
          <p class="muted" style="font-size:0.82rem; margin-bottom:10px;">
            Mapa ativo: <strong>${mapaAtivo ? escapeHtml(mapaAtivo.nome) : "Nenhum mapa selecionado"}</strong>. Salve datas marcantes para validar Firdaria, Profecções e Retificação.
          </p>
          <div class="form-grid" style="grid-template-columns:1fr 2fr 1fr; gap:8px;">
            <div class="field"><label for="dia-data">Data</label><input type="date" id="dia-data" value="${todayStr}" /></div>
            <div class="field"><label for="dia-titulo">Evento</label><input type="text" id="dia-titulo" placeholder="Ex.: Formatura, Promoção, Mudança..." /></div>
            <div class="field"><label>&nbsp;</label><button type="button" class="btn btn-primary" id="btn-dia-add">+ Salvar</button></div>
          </div>
          <div class="table-wrap" style="margin-top:12px;">
            <table class="data-table">
              <thead><tr><th>Data</th><th>Evento Biográfico</th><th>Ação</th></tr></thead>
              <tbody>
                ${eventos.length ? eventos.map((ev) => `
                  <tr>
                    <td style="white-space:nowrap;"><strong>${ev.data}</strong></td>
                    <td>${escapeHtml(ev.titulo)}</td>
                    <td><button type="button" class="btn btn-sm btn-ghost" data-dia-del="${ev.id}">Remover</button></td>
                  </tr>`).join("") : `<tr><td colspan="3" class="muted">Nenhum evento registrado para este mapa.</td></tr>`}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="qe-grid-2">
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Backup &amp; Restauração (.JSON)</h4>
              <p class="muted" style="font-size:0.8rem; margin:6px 0 10px;">Proteja seu acervo de mapas, eventos biográficos e cartas horárias salvas contra limpeza de cache do navegador.</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-primary" id="btn-comp-export-json">⬇ Exportar Backup (.json)</button>
                <label class="btn btn-sm btn-ghost" style="cursor:pointer;">
                  ⬆ Importar Backup (.json)
                  <input type="file" id="inp-comp-import-json" accept=".json,application/json" style="display:none;" />
                </label>
              </div>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>O que incluir neste PDF? (PDF Modular)</h4>
              <p class="muted" style="font-size:0.8rem; margin:6px 0 8px;">Mapa ativo: <strong>${mapaAtivo ? escapeHtml(mapaAtivo.nome) : "—"}</strong>. Monte um dossiê sob medida:</p>
              <div style="display:flex; flex-direction:column; gap:5px; font-size:0.82rem;">
                <label><input type="checkbox" name="pdf-sec" value="capa" checked /> Capa &amp; Visão do Céu</label>
                <label><input type="checkbox" name="pdf-sec" value="natal" checked /> Carta Natal (Pilares &amp; Planetas · Caps. 1–4)</label>
                <label><input type="checkbox" name="pdf-sec" value="firdaria" checked /> Firdaria &amp; Retornos Planetários (Cap. 10)</label>
                <label><input type="checkbox" name="pdf-sec" value="profeccoes" checked /> Profecções Anuais (Cap. 11)</label>
                <label><input type="checkbox" name="pdf-sec" value="revolucao_solar" checked /> Revolução Solar (Cap. 11)</label>
                <label><input type="checkbox" name="pdf-sec" value="revolucao_lunar" /> Revolução Lunar</label>
                <label><input type="checkbox" name="pdf-sec" value="estrelas_fixas" checked /> Estrelas Fixas &amp; Partes Árabes (Cap. 5)</label>
                <label><input type="checkbox" name="pdf-sec" value="relacionamentos" /> Relacionamentos, Carreira &amp; Raízes (Cap. 7)</label>
              </div>
              <button type="button" class="btn btn-sm btn-primary" id="btn-pdf-modular-go" style="margin-top:10px;">🖨 Gerar PDF Modular</button>
            </div>
          </div>
        `}
      </div>
    `;

    overlay.querySelector("#btn-comp-fechar")?.addEventListener("click", closeModal);
    overlay.querySelectorAll("[data-comp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderModalContent(overlay, btn.dataset.compTab));
    });

    if (activeTab === "horaria") {
      if (ultimaHoraria?.topico) {
        const sel = overlay.querySelector("#hor-topico");
        if (sel) sel.value = ultimaHoraria.topico;
      }

      // Evento: Calcular Horária
      overlay.querySelector("#btn-hor-calcular")?.addEventListener("click", async () => {
        const box = overlay.querySelector("#hor-resultado");
        box.innerHTML = `<p class="muted">Calculando carta horária...</p>`;
        const perguntaTexto = overlay.querySelector("#hor-pergunta")?.value || "";
        const topico = overlay.querySelector("#hor-topico")?.value || "emprego_carreira";
        const dataPergunta = overlay.querySelector("#hor-data")?.value;
        const horaPergunta = `${overlay.querySelector("#hor-hora")?.value || "12:00"}:00`;
        const latitude = mapaAtivo?.latitude ?? -19.9167;
        const longitude = mapaAtivo?.longitude ?? -43.9345;
        const fusoHorario = mapaAtivo?.fusoHorario || "-03:00";

        try {
          const res = await fetch("/api/horaria", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ perguntaTexto, topico, dataPergunta, horaPergunta, latitude, longitude, fusoHorario })
          });
          const d = await res.json();
          if (!res.ok || !d.ok) throw new Error(d.error || "Erro na horária");
          renderHoraryResult(overlay, {
            ...d,
            topico,
            dataPergunta,
            horaPergunta,
            latitude,
            longitude,
            fusoHorario
          });
        } catch (err) {
          box.innerHTML = `<p style="color:var(--danger);">${escapeHtml(err.message)}</p>`;
        }
      });

      // Eventos do Histórico de Cartas Horárias Salvas
      overlay.querySelectorAll("[data-hor-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = readLocalHorarias().find((h) => String(h.id) === String(btn.dataset.horOpen));
          if (!found) return;
          ultimaHoraria = found;
          const inpP = overlay.querySelector("#hor-pergunta");
          const inpT = overlay.querySelector("#hor-topico");
          const inpD = overlay.querySelector("#hor-data");
          const inpH = overlay.querySelector("#hor-hora");
          if (inpP) inpP.value = found.perguntaTexto || "";
          if (inpT && found.topico) inpT.value = found.topico;
          if (inpD && found.dataPergunta) inpD.value = found.dataPergunta;
          if (inpH && found.horaPergunta) inpH.value = found.horaPergunta.slice(0, 5);
          renderHoraryResult(overlay, found);
        });
      });

      overlay.querySelectorAll("[data-hor-pdf-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = readLocalHorarias().find((h) => String(h.id) === String(btn.dataset.horPdfId));
          if (found) exportarHorariaPDF(found);
        });
      });

      overlay.querySelectorAll("[data-hor-json-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = readLocalHorarias().find((h) => String(h.id) === String(btn.dataset.horJsonId));
          if (found) exportarHorariaJson(found);
        });
      });

      overlay.querySelectorAll("[data-hor-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!confirm("Remover esta carta horária salva?")) return;
          const filtrado = readLocalHorarias().filter((h) => String(h.id) !== String(btn.dataset.horDel));
          writeLocalHorarias(filtrado);
          if (ultimaHoraria && String(ultimaHoraria.id) === String(btn.dataset.horDel)) ultimaHoraria = null;
          renderModalContent(overlay, "horaria");
        });
      });
    }

    // Evento: Diário Biográfico
    overlay.querySelector("#btn-dia-add")?.addEventListener("click", () => {
      if (!mapaAtivo) return alert("Selecione um mapa primeiro.");
      const data = overlay.querySelector("#dia-data")?.value;
      const titulo = overlay.querySelector("#dia-titulo")?.value?.trim();
      if (!data || !titulo) return alert("Informe data e descrição do evento.");
      const lista = readLocalEventos(mapaAtivo.id);
      lista.push({ id: `ev_${Date.now()}`, data, titulo });
      lista.sort((a, b) => a.data.localeCompare(b.data));
      writeLocalEventos(mapaAtivo.id, lista);
      renderModalContent(overlay, "diario");
    });

    overlay.querySelectorAll("[data-dia-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!mapaAtivo) return;
        const filtrado = readLocalEventos(mapaAtivo.id).filter((e) => e.id !== btn.dataset.diaDel);
        writeLocalEventos(mapaAtivo.id, filtrado);
        renderModalContent(overlay, "diario");
      });
    });

    // Evento: Backup & PDF Modular
    overlay.querySelector("#btn-comp-export-json")?.addEventListener("click", exportarBackupJson);
    overlay.querySelector("#inp-comp-import-json")?.addEventListener("change", (e) => importarBackupJson(e.target.files?.[0]));
    overlay.querySelector("#btn-pdf-modular-go")?.addEventListener("click", async () => {
      if (!mapaAtivo) return alert("Selecione um mapa para exportar o PDF.");
      const sections = [...overlay.querySelectorAll('input[name="pdf-sec"]:checked')].map((el) => el.value);
      if (!sections.length) return alert("Selecione ao menos uma seção para incluir no PDF.");
      try {
        const resp = await fetch("/api/pdf-modular/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sections })
        });
        const cfg = resp.ok ? await resp.json() : { queryParam: encodeURIComponent(sections.join(",")) };
        window.open(`/relatorio/${encodeURIComponent(mapaAtivo.id)}?sections=${cfg.queryParam}`, "_blank");
      } catch (_) {
        const q = encodeURIComponent(sections.join(","));
        window.open(`/relatorio/${encodeURIComponent(mapaAtivo.id)}?sections=${q}`, "_blank");
      }
    });
  }

  function mountHeaderButtons() {
    if (document.getElementById("btn-abrir-horaria-pegasus")) return;
    const anchor = document.getElementById("btn-abrir-manual-pegasus") || document.getElementById("btn-toggle-theme");
    const parent = anchor?.parentElement || document.querySelector("header");
    if (!parent) return;

    const btnHor = document.createElement("button");
    btnHor.type = "button";
    btnHor.id = "btn-abrir-horaria-pegasus";
    btnHor.className = "btn btn-sm btn-ghost";
    btnHor.textContent = "⏳ Horária";
    btnHor.addEventListener("click", () => openModal("horaria"));

    const btnBkp = document.createElement("button");
    btnBkp.type = "button";
    btnBkp.id = "btn-abrir-backup-pegasus";
    btnBkp.className = "btn btn-sm btn-ghost";
    btnBkp.textContent = "💾 Backup";
    btnBkp.addEventListener("click", () => openModal("backup"));

    if (anchor) {
      parent.insertBefore(btnHor, anchor);
      parent.insertBefore(btnBkp, anchor);
    } else {
      parent.appendChild(btnHor);
      parent.appendChild(btnBkp);
    }
  }

  window.addEventListener("DOMContentLoaded", mountHeaderButtons);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  return { openModal, closeModal, exportarBackupJson, importarBackupJson, exportarHorariaPDF, exportarHorariaJson };
})();