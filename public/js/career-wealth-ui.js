window.CareerWealthUI = (() => {
  const local = {
    mapaId: null,
    dataRef: new Date().toISOString().slice(0, 10),
    dados: null,
    selectedMonthIdx: 0,
    loading: false,
    container: null
  };

  function buildRadarSVG(radar = [], selectedIdx = 0) {
    if (!radar.length) return "";
    const W = 760, H = 200, padL = 32, padR = 12, padT = 20, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slotW = plotW / radar.length;
    const barW = Math.max(8, Math.min(18, slotW * 0.32));

    const bars = radar.map((m, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const hCar = (m.scoreCarreira / 100) * plotH;
      const hRiq = (m.scoreRiqueza / 100) * plotH;
      const isSel = i === selectedIdx;
      return `
        <g data-cw-month="${i}" style="cursor:pointer;">
          <rect x="${(padL + i * slotW + 2).toFixed(1)}" y="${padT - 6}" width="${(slotW - 4).toFixed(1)}" height="${plotH + 30}" rx="6" fill="${isSel ? "var(--accent-soft)" : "transparent"}" />
          <rect x="${(cx - barW - 2).toFixed(1)}" y="${(padT + plotH - hCar).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hCar).toFixed(1)}" rx="3" fill="#2563eb" />
          <rect x="${(cx + 2).toFixed(1)}" y="${(padT + plotH - hRiq).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hRiq).toFixed(1)}" rx="3" fill="#c99b42" />
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="9.5" font-weight="${isSel ? "700" : "500"}" fill="var(--text-primary)">${m.rotuloCurto}</text>
        </g>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Radar de Carreira e Riqueza 12 Meses">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.78rem; margin-top:6px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#2563eb; margin-right:5px;"></span>Carreira, Cargo &amp; Honra (C.10 / MC / Espírito)</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#c99b42; margin-right:5px;"></span>Riqueza, Ganhos &amp; Bens (C.2 / Fortuna / Aquisição)</span>
        <span class="muted">(Clique em um mês para ver os gatilhos)</span>
      </div>`;
  }

  async function carregar(mapa) {
    if (!mapa?.id) return;
    local.mapaId = mapa.id;
    local.loading = true;
    draw(mapa);
    try {
      const res = await fetch(`/api/mapas/${encodeURIComponent(mapa.id)}/carreira-riqueza?data=${encodeURIComponent(local.dataRef)}`);
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Erro ao calcular Carreira & Riqueza.");
      local.dados = json;
      local.selectedMonthIdx = 0;
    } catch (err) {
      console.error("[CareerWealthUI]", err);
      local.dados = { erro: err.message };
    }
    local.loading = false;
    draw(mapa);
  }

  function draw(mapa) {
    const el = local.container;
    if (!el) return;

    if (!mapa) {
      el.innerHTML = `<p class="muted">Selecione um mapa natal para visualizar Carreira &amp; Riqueza.</p>`;
      return;
    }

    if (local.loading) {
      el.innerHTML = `<p class="muted">Calculando Senhor da Ação, Triplicidades (C.2/C.10), Lotes, Liberação Zodiacal do Espírito e Radar 12 Meses...</p>`;
      return;
    }

    if (!local.dados || local.dados.erro) {
      el.innerHTML = `<p style="color:var(--danger);">${local.dados?.erro || "Sem dados calculados."}</p>`;
      return;
    }

    const d = local.dados;
    const la = d.lordOfAction;
    const tc = d.triplicidadeCarreira;
    const tr = d.triplicidadeRiqueza;
    const zr = d.zrEspirito;
    const mesSel = d.radar12Meses?.[local.selectedMonthIdx] || d.radar12Meses?.[0];

    el.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <div>
          <span class="kicker">AL-ʿAMAL WA-L-MĀL · ${d.mapa.nome.toUpperCase()} (SEITA ${d.mapa.seita.toUpperCase()})</span>
          <h3 class="serif-title" style="margin:2px 0 0;">Vocação, Senhor da Ação &amp; Fluxo de Riqueza</h3>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <input type="date" id="cw-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.8rem;" />
          <button type="button" class="btn btn-sm btn-ghost" id="btn-cw-atualizar">Atualizar</button>
        </div>
      </div>

      <div class="guide-note module-intro-box" style="margin-bottom:14px;">
        <strong>Síntese Executiva:</strong> ${d.sinteseExecutiva}
      </div>

      <!-- 1. SENHOR DA AÇÃO + MEIO DO CÉU -->
      <div class="qe-grid-2" style="margin-bottom:14px;">
        <div class="qe-card" style="background:var(--bg-elevated); border-left:3.5px solid var(--accent);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="kicker">SENHOR DA AÇÃO (PTOLOMEU / DOROTEU)</span>
            <span class="pill pill-ok">${la.principal.planeta} · ${la.principal.pontos} pts</span>
          </div>
          <h4 style="margin-top:4px; color:var(--text-primary);">${la.principal.perfil.titulo}</h4>
          <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);"><strong>Posição:</strong> ${la.principal.posicao} (Casa ${la.principal.casa}) · <strong>Apoio:</strong> ${la.secundario.planeta} (${la.secundario.pontos} pts)</p>
          <p style="font-size:0.81rem; margin-top:5px;"><strong>Áreas naturais:</strong> ${la.principal.perfil.areas}</p>
          <p style="font-size:0.81rem; margin-top:4px;">${la.principal.perfil.estilo}</p>
          <div class="muted" style="font-size:0.76rem; margin-top:6px;">
            <strong>Por que venceu:</strong> ${la.principal.planeta} superou ${la.secundario.planeta} (${la.principal.pontos} vs. ${la.secundario.pontos} pts) por somar ${la.principal.motivos.slice(0, 2).join(" e ")}.
          </div>
          <div class="muted" style="font-size:0.74rem; margin-top:3px;">Critérios completos: ${la.principal.motivos.join(" · ")}</div>
        </div>

        <div class="qe-card" style="background:var(--bg-elevated);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="kicker">MEIO DO CÉU &amp; ALMUTEM DA CARREIRA</span>
            <span class="pill">Almutem MC: ${la.almutemMc.vencedor} (${la.almutemMc.pontos} pts)</span>
          </div>
          <h4 style="margin-top:4px; color:var(--text-primary);">Regente do MC: ${la.regenteMc.planeta} (${la.regenteMc.posicao}, C.${la.regenteMc.casa})</h4>
          <p style="font-size:0.81rem; margin-top:4px;"><strong>Dignidades:</strong> ${la.regenteMc.dignidades}</p>
          <p style="font-size:0.81rem; margin-top:5px;"><strong>Vocação institucional:</strong> ${la.regenteMc.perfil.areas}</p>
          <p style="font-size:0.81rem; margin-top:4px;">${la.regenteMc.perfil.estilo}</p>
        </div>
      </div>

      <!-- 1B. DORIFORIA (ESCOLTA SOLAR & LUNAR — PTOLOMEU / VALENS / ABŪ MAʿSHAR) -->
      ${d.doriforia ? `
      <div class="qe-card" style="background:var(--bg-elevated); margin-bottom:14px; border-left:3.5px solid ${d.doriforia.nivel === "Forte" ? "var(--success)" : "var(--accent)"};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="kicker">DORIFORIA (ESCOLTA SOLAR &amp; LUNAR · PTOLOMEU / VALENS / ABŪ MAʿSHAR)</span>
          <span class="pill ${d.doriforia.nivel === "Forte" ? "pill-ok" : ""}">Escolta ${d.doriforia.nivel} · Luminar ${d.doriforia.luminarPrincipal}</span>
        </div>
        <p style="font-size:0.81rem; margin-top:6px; color:var(--text-primary);">${d.doriforia.resumo}</p>
        <div class="qe-grid-2" style="margin-top:8px;">
          <div style="font-size:0.78rem;">
            <strong>Escolta Solar (orientais ao Sol):</strong>
            ${(d.doriforia.escoltaSolar || []).length
              ? d.doriforia.escoltaSolar.map((x) => `<div style="margin-top:2px;">• <strong>${x.planeta}</strong> (${x.posicao}, C.${x.casa}) · ${x.distancia}° antes do Sol · <span class="pill">${x.qualidade}</span></div>`).join("")
              : `<div class="muted" style="margin-top:2px;">Nenhum planeta qualificado na escolta solar.</div>`}
          </div>
          <div style="font-size:0.78rem;">
            <strong>Escolta Lunar (ocidentais à Lua):</strong>
            ${(d.doriforia.escoltaLunar || []).length
              ? d.doriforia.escoltaLunar.map((x) => `<div style="margin-top:2px;">• <strong>${x.planeta}</strong> (${x.posicao}, C.${x.casa}) · ${x.distancia}° após a Lua · <span class="pill">${x.qualidade}</span></div>`).join("")
              : `<div class="muted" style="margin-top:2px;">Nenhum planeta qualificado na escolta lunar.</div>`}
          </div>
        </div>
      </div>` : ""}

      <!-- 2. TRIPLICIDADES DA CASA 10 (CARREIRA) E CASA 2 (RIQUEZA) -->
      <div class="qe-grid-2" style="margin-bottom:14px;">
        ${[
          ["Trajetória de Carreira (Triplicidade C.10)", tc],
          ["Trajetória de Riqueza (Triplicidade C.2)", tr]
        ].map(([titulo, obj]) => `
          <div class="qe-card" style="background:var(--bg-elevated);">
            <span class="kicker">${titulo.toUpperCase()} · ${obj.signo.toUpperCase()} (${obj.elemento.toUpperCase()})</span>
            <p style="font-size:0.81rem; margin-top:6px; color:var(--text-primary);">${obj.diagnostico}</p>
            <div class="table-wrap" style="margin-top:8px;">
              <table class="data-table" style="font-size:0.76rem;">
                <thead><tr><th>Fase da Vida</th><th>Regente</th><th>Casa</th><th>Força</th></tr></thead>
                <tbody>
                  ${obj.fases.map((f) => `
                    <tr>
                      <td>${f.fase}</td>
                      <td><strong>${f.planeta}</strong> (${f.posicao})</td>
                      <td>C.${f.casa}</td>
                      <td><span class="pill ${f.status === "Forte" ? "pill-ok" : ""}">${f.status} (${f.score})</span></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`).join("")}
      </div>

      <!-- 3. OS 4 LOTES CLÁSSICOS DE CARREIRA & RIQUEZA -->
      <h4 class="qe-heading">Lotes Clássicos de Fortuna, Espírito, Aquisição e Vitória</h4>
      <div class="table-wrap" style="margin-bottom:14px;">
        <table class="data-table" style="font-size:0.8rem;">
          <thead><tr><th>Lote</th><th>Posição &amp; Casa</th><th>Dispositor</th><th>Fórmula</th><th>Aplicação Prática</th></tr></thead>
          <tbody>
            ${(d.lotes || []).map((l) => `
              <tr>
                <td><strong>${l.nome}</strong><div class="muted" style="font-size:0.72rem;">${l.arabe}</div></td>
                <td style="white-space:nowrap;">${l.formatado} (C.${l.house})</td>
                <td><strong>${l.dispositor}</strong> (C.${l.dispositorCasa})${l.dispositorDignidade ? `<div class="muted" style="font-size:0.72rem;">${l.dispositorDignidade}</div>` : ""}</td>
                <td style="font-size:0.75rem;">${l.formula}</td>
                <td>${l.uso}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <!-- 4. LIBERAÇÃO ZODIACAL DO ESPÍRITO (PICOS PROFISSIONAIS) -->
      <div class="qe-card" style="background:var(--bg-elevated); margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <div>
            <span class="kicker">LIBERAÇÃO ZODIACAL DO ESPÍRITO (VETTIUS VALENS)</span>
            <h4 style="margin-top:2px; color:var(--text-primary);">Capítulos Profissionais · Espírito em ${zr.espiritoPos} (Picos pela Fortuna em ${zr.fortunaPos})</h4>
          </div>
          <span class="pill ${zr.l2Ativo?.isPico || zr.l2Ativo?.isLB ? "pill-ok" : ""}">
            L1 ${zr.l1Ativo?.signo || "—"} · L2 ${zr.l2Ativo?.signo || "—"}
          </span>
        </div>
        <div class="table-wrap card-scroll" style="margin-top:8px; max-height:220px;">
          <table class="data-table" style="font-size:0.77rem;">
            <thead><tr><th>Subperíodo Nível 2</th><th>Período</th><th>Casa Natal</th><th>Status (Fortuna)</th></tr></thead>
            <tbody>
              ${(zr.l2Proximos || []).map((s) => `
                <tr style="${s.ativo ? "background:var(--accent-soft); font-weight:700;" : ""}">
                  <td><strong>${s.signo}</strong> (${s.regente})${s.ativo ? " ★" : ""}</td>
                  <td style="white-space:nowrap;">${s.inicioBR} – ${s.fimBR}</td>
                  <td>Casa ${s.casaNatal}</td>
                  <td>
                    ${s.isLB ? `<span class="pill pill-warn">⚡ Virada (LB)</span>` : ""}
                    ${s.isPicoMaximo ? `<span class="pill pill-ok">★ Pico Máximo (C.10 Fortuna)</span>` : s.isPico ? `<span class="pill pill-ok">★ Pico (C.${s.casaFortuna} Fortuna)</span>` : `<span class="muted">Construção (C.${s.casaFortuna})</span>`}
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 5. RADAR DE 12 MESES PARA CARREIRA & FINANÇAS -->
      <div class="qe-card" style="background:var(--bg-elevated);">
        <span class="kicker">RADAR PREDITIVO DE 12 MESES · CARREIRA &amp; FINANÇAS</span>
        <h4 style="margin:2px 0 10px; color:var(--text-primary);">Janelas Mensais de Promoção, Contratos e Ganhos</h4>
        ${buildRadarSVG(d.radar12Meses, local.selectedMonthIdx)}
        ${mesSel ? `
          <div class="guide-note" style="margin-top:12px; padding:12px; background:var(--bg-card); border-radius:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong>${mesSel.rotuloCompleto} · Profecção Mensal C.${mesSel.profMensalCasa} (Reg. ${mesSel.regMensal})</strong>
              <div>
                <span class="pill">Carreira: ${mesSel.scoreCarreira}%</span>
                <span class="pill pill-ok">Riqueza: ${mesSel.scoreRiqueza}%</span>
              </div>
            </div>
            ${mesSel.destaques?.length ? `<div style="font-size:0.78rem; color:var(--accent-strong); margin-top:4px;">★ ${mesSel.destaques.join(" · ")}</div>` : ""}
            <div style="margin-top:6px;">
              ${(mesSel.gatilhos || []).length ? mesSel.gatilhos.map((g) => `
                <div style="display:flex; justify-content:space-between; font-size:0.79rem; margin-top:3px; padding-top:3px; border-top:1px dashed var(--border);">
                  <div><span><strong>${g.dataBR}</strong> — ${g.transito}${g.isDispositorLote ? " (Dispositor do Lote)" : ""}${g.isSenhorAno ? " (Senhor do Ano)" : ""} <strong>${g.aspecto}</strong> ${g.alvo}</span>${g.interpretacao ? `<div class="muted" style="font-size:0.75rem; margin-top:2px;">${g.interpretacao}</div>` : ""}</div>
                  <span class="pill ${g.cat === "riqueza" ? "pill-ok" : ""}">${g.orb}°</span>
                </div>`).join("") : `<p class="muted" style="font-size:0.79rem; margin-top:4px;">Sem gatilhos exatos (≤ 1,2°) neste mês.</p>`}
            </div>
          </div>` : ""}
      </div>
    `;

    el.querySelector("#cw-data-ref")?.addEventListener("change", (e) => {
      local.dataRef = e.target.value;
    });
    el.querySelector("#btn-cw-atualizar")?.addEventListener("click", () => carregar(mapa));
    el.querySelectorAll("[data-cw-month]").forEach((node) => {
      node.addEventListener("click", () => {
        local.selectedMonthIdx = Number(node.dataset.cwMonth);
        draw(mapa);
      });
    });
  }

  function render(container, mapa) {
    local.container = container;
    if (!mapa) {
      draw(null);
      return;
    }
    if (local.mapaId !== mapa.id || !local.dados || local.dados.erro) {
      carregar(mapa);
    } else {
      draw(mapa);
    }
  }

  return { render };
})();