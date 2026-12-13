window.RelacionamentosUI = (() => {
  const local = {
    mapaId: null,
    mapa: null,
    mapas: [],
    otherId: null,
    subMode: "radar", // historico | radar | sinastria
    bioFilter: "futuro15", // passado | atual | futuro15 | todos
    selectedAge: null,
    dataRef: new Date().toISOString().slice(0, 10),
    indDados: null,
    sinDados: null,
    selectedMonthIdx: 0,
    loading: false,
    container: null,
    bound: false,
    histTipoFiltro: "todos", // todos | encontro_identico | direcao_cruzada | profeccao_coincidente
    histJanelaFiltro: "proximo", // passado | proximo | futuro | todos
  };

  async function carregarIndividual() {
    if (!local.mapaId) return;
    local.loading = true;
    draw();
    try {
      const res = await fetch(
        `/api/mapas/${encodeURIComponent(local.mapaId)}/relacionamentos?data=${encodeURIComponent(local.dataRef)}`,
      );
      local.indDados = res.ok ? await res.json() : null;
      local.selectedMonthIdx = 0;
      local.selectedAge = local.indDados?.mapa?.idadeAtual ?? 25;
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
        console.error(
          "[RelacionamentosUI] Falha HTTP na sinastria:",
          res.status,
          errText,
        );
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
        <g data-rel-month="${i}" style="cursor:pointer;">
          <rect x="${(padL + i * slotW + 2).toFixed(1)}" y="${padT - 6}" width="${(slotW - 4).toFixed(1)}" height="${plotH + 30}" rx="6" fill="${isSel ? "var(--accent-soft)" : "transparent"}" />
          <rect x="${(cx - barW - 2).toFixed(1)}" y="${(padT + plotH - hEros).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hEros).toFixed(1)}" rx="3" fill="#e11d48" />
          <rect x="${(cx + 2).toFixed(1)}" y="${(padT + plotH - hCas).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, hCas).toFixed(1)}" rx="3" fill="#c99b42" />
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="9.5" font-weight="${isSel ? "700" : "500"}" fill="var(--text-primary)">${m.rotuloCurto}</text>
        </g>`;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Radar de Movimentação Afetiva">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-strong)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:14px; justify-content:center; font-size:0.78rem; margin-top:4px; flex-wrap:wrap;">
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#e11d48; margin-right:4px;"></span>Paixão / Eros &amp; Encontros</span>
        <span><span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:#c99b42; margin-right:4px;"></span>Compromisso / Casamento</span>
        <span class="muted">(Clique num mês para ver os dias exatos)</span>
      </div>`;
  }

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
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">SUB-ABA 1 · LINHA DO TEMPO BIOGRÁFICA (0 A 85 ANOS)</span>
            <h2 class="serif-title">Histórico da Vida Inteira — ${d.mapa.nome} (Idade atual: ${idadeAtual} anos)</h2>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${local.bioFilter === "passado" ? "btn-primary" : "btn-ghost"}" data-bio-filter="passado">Passado (Validação)</button>
            <button type="button" class="btn btn-sm ${local.bioFilter === "atual" ? "btn-primary" : "btn-ghost"}" data-bio-filter="atual">Momento Atual</button>
            <button type="button" class="btn btn-sm ${local.bioFilter === "futuro15" ? "btn-primary" : "btn-ghost"}" data-bio-filter="futuro15">Futuro (Próximos 15 anos)</button>
            <button type="button" class="btn btn-sm ${local.bioFilter === "todos" ? "btn-primary" : "btn-ghost"}" data-bio-filter="todos">Vida Inteira (0–85a)</button>
          </div>
        </div>

        ${buildBiographySVG(alvoLista, itemSel?.idade)}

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
      </section>

      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">PRINCIPAIS JANELAS NO INTERVALO SELECIONADO</span>
            <h2 class="serif-title">Anos de Maior Destaque Afetivo (${picos.length})</h2>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Idade / Período</th><th>Score</th><th>Foco</th><th>Profecção &amp; Firdaria</th><th>Gatilhos</th></tr></thead>
            <tbody>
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
            </tbody>
          </table>
        </div>
      </section>`;
  }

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

    return `
      <section class="card col-12">
        <div class="card-header">
          <div>
            <span class="kicker">SUB-ABA 2 · FUNDAMENTOS NATAIS &amp; 6 LOTES RELACIONAIS</span>
            <h2 class="serif-title">Promessa Natal: Casa 7, Significadores, Triplicidades &amp; Lotes</h2>
          </div>
          <span class="pill pill-ok">Casa 7: ${c7.signo} · Almutem ${c7.almutemDescendente.vencedor}</span>
        </div>

        ${d.introducao ? `<div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">${d.introducao.texto}</div>` : ""}

        <div class="qe-grid-3" style="margin-bottom:14px;">
          <div class="qe-card">
            <h4>Casa 7 &amp; Regente (${c7.signo})</h4>
            <p style="font-size:0.8rem;"><strong>Natureza:</strong> ${c7.classificacao.fert} · ${c7.classificacao.mod}</p>
            <p style="font-size:0.82rem; margin-top:4px;">${c7.classificacao.nota}</p>
            <p style="font-size:0.82rem; margin-top:5px;"><strong>Regente:</strong> ${c7.regente} em ${c7.regentePosicao}. ${c7.ondeSurgePar}</p>
            ${c7.ocupantes.length ? `<p style="font-size:0.8rem; margin-top:4px;"><strong>Planetas na Casa 7:</strong> ${c7.ocupantes.join(", ")}</p>` : ""}
          </div>
          <div class="qe-card">
            <h4>Vênus &amp; Significadores por Gênero</h4>
            <p style="font-size:0.8rem;"><strong>Vênus:</strong> ${pn.venus.posicao} (Casa ${pn.venus.casa}) · ${pn.venus.condicaoSolar}</p>
            <p style="font-size:0.8rem; margin-top:3px;">${pn.venus.faseSolar}</p>
            <p style="font-size:0.82rem; margin-top:5px;">${pn.significadoresGenero}</p>
          </div>
          <div class="qe-card">
            <h4>Triplicidades da Casa 7 (Doroteu)</h4>
            <p style="font-size:0.8rem;"><strong>1º Regente:</strong> ${pn.triplicidadeCasa7.primeiroRegente.planeta} (C.${pn.triplicidadeCasa7.primeiroRegente.casa} · ${pn.triplicidadeCasa7.primeiroRegente.score} pts)</p>
            <p style="font-size:0.8rem; margin-top:3px;"><strong>2º Regente:</strong> ${pn.triplicidadeCasa7.segundoRegente.planeta} (C.${pn.triplicidadeCasa7.segundoRegente.casa} · ${pn.triplicidadeCasa7.segundoRegente.score} pts)</p>
            <p style="font-size:0.82rem; margin-top:5px;">${pn.triplicidadeCasa7.diagnostico}</p>
          </div>
        </div>

        <h3 class="qe-heading">Os 6 Lotes Árabes Relacionais (com Dispositores)</h3>
        <div class="table-wrap" style="margin-bottom:14px;">
          <table class="data-table">
            <thead><tr><th>Lote</th><th>Posição &amp; Casa</th><th>Dispositor (Regra de Ouro)</th><th>Fórmula</th><th>Significado</th></tr></thead>
            <tbody>
              ${pn.lotes
                .map(
                  (l) => `
                <tr>
                  <td><strong>${l.nome}</strong></td>
                  <td>${l.formatado} (C.${l.house})</td>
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
          <div class="qe-card">
            <h4>Dodecatemórias (Natureza Oculta do Par)</h4>
            <p style="font-size:0.82rem;">• <strong>12ª Parte do Descendente:</strong> ${pn.tecnicasOcultas.dodecatemoriaCasa7.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaCasa7.regente})</p>
            <p style="font-size:0.82rem; margin-top:4px;">• <strong>12ª Parte de Vênus:</strong> ${pn.tecnicasOcultas.dodecatemoriaVenus.formatado} (Regente ${pn.tecnicasOcultas.dodecatemoriaVenus.regente})</p>
          </div>
          <div class="qe-card">
            <h4>Antiscia, Contra-Antiscia &amp; Estrelas Fixas</h4>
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

        <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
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

        ${
          mesSel
            ? `
        <div class="guide-note" style="margin-top:14px; padding:12px; color:var(--text-primary); border-left-color:${mesSel.indiceGeral >= 65 ? "var(--success)" : mesSel.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <strong>${mesSel.rotuloCompleto} · Profecção Mensal Casa ${mesSel.profMensalCasa} (Reg. ${mesSel.regMensal}${mesSel.periodoMensalBR ? ` · ${mesSel.periodoMensalBR}` : ""})</strong>
            <div>
              <span class="pill">Eros/Paixão: ${mesSel.scoreEros}%</span>
              <span class="pill pill-ok">Casamento/Compromisso: ${mesSel.scoreCasamento}%</span>
            </div>
          </div>
          ${mesSel.tagJanela ? `<p style="font-size:0.81rem; margin:0 0 6px;">${mesSel.tagJanela}</p>` : ""}
          ${mesSel.motivosProf.length ? `<div style="font-size:0.79rem; color:var(--accent-strong); margin-bottom:6px;">★ ${mesSel.motivosProf.join(" · ")}</div>` : ""}
          <div style="margin-top:6px;">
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
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:10px;">
          ${d.radar12Meses
            .map((m, i) => {
              const topD = (m.gatilhos || []).slice(0, 3);
              const extD = (m.gatilhos || []).slice(3);
              return `
              <div class="guide-note" data-rel-month="${i}" style="margin:0; padding:10px 12px; cursor:pointer; color:var(--text-primary); border-left-color:${m.indiceGeral >= 65 ? "var(--success)" : m.indiceGeral >= 40 ? "var(--accent)" : "var(--border-strong)"}; ${i === local.selectedMonthIdx ? "background:var(--accent-soft);" : ""}">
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
            })
            .join("")}
        </div>
      </section>`;
  }

  function renderSinastriaHTML() {
    const outros = local.mapas.filter((m) => m.id !== local.mapaId);
    if (!outros.length) {
      return `<section class="card col-12"><p class="muted">Registe pelo menos mais um mapa natal para usar o Comparador de Sinastria e Sincronia de Encontros.</p></section>`;
    }

    const d = local.sinDados;
    const resEst = d?.ressonanciaEstrutural;

    return `
      <section class="card col-12">
        <div class="form-grid" style="align-items:end;">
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

          ${
            d.introducaoSinastria
              ? `
            <div class="qe-grid-2" style="margin-bottom:12px;">
              <div class="guide-note" style="color:var(--text-primary); margin:0;">
                <strong>Método Clássico &amp; Referências (Al-Muwāfaqa):</strong> ${d.introducaoSinastria.metodo}
              </div>
              <div class="guide-note" style="color:var(--text-primary); margin:0;">
                <strong>Leitura Estrutural do Par:</strong> ${d.introducaoSinastria.resumoPar}
                <div class="muted" style="font-size:0.78rem; margin-top:4px;">${d.introducaoSinastria.criterioRessonancia}</div>
              </div>
            </div>`
              : ""
          }

          <div style="height:12px; background:var(--bg-elevated); border-radius:99px; overflow:hidden; border:1px solid var(--border); margin-bottom:12px;">
            <div style="width:${d.termometro.score}%; height:100%; background:${d.termometro.score >= 70 ? "var(--success)" : d.termometro.score >= 50 ? "var(--accent)" : "var(--danger)"};"></div>
          </div>

          <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
            <strong>Temperamento &amp; Seita:</strong> ${d.mapaA.nome} (${d.mapaA.temperamento} · ${d.mapaA.seita}) × ${d.mapaB.nome} (${d.mapaB.temperamento} · ${d.mapaB.seita}). ${d.termometro.temperamentoNota}
            ${d.sizigias ? `<div style="margin-top:6px;"><strong>Sizígia Pré-Natal (SAN):</strong> ${d.mapaA.nome}: ${d.sizigias.a.tipo} em <strong>${d.sizigias.a.formatado}</strong> (${d.sizigias.a.dataBR}) · ${d.mapaB.nome}: ${d.sizigias.b.tipo} em <strong>${d.sizigias.b.formatado}</strong> (${d.sizigias.b.dataBR}).</div>` : ""}
            ${d.sincroniaRevolucaoSolar.length ? `<div style="margin-top:6px;"><strong>Revoluções Solares:</strong> ${d.sincroniaRevolucaoSolar.join(" ")}</div>` : ""}
          </div>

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
              </div>
            </div>`
              : ""
          }

          <div class="interp-list" style="margin-bottom:14px;">
            ${
              d.termometro.testemunhos.length
                ? d.termometro.testemunhos
                    .map(
                      (t) => `
              <div class="aspect-row" style="align-items:flex-start;">
                <div>
                  <span class="pill">${t.categoria}</span> <strong>${t.titulo}</strong>
                  <div class="muted" style="font-size:0.78rem; margin-top:2px;">${t.detalhe}</div>
                </div>
                <span class="pill pill-ok">${t.peso}</span>
              </div>`,
                    )
                    .join("")
                : `<p class="muted">Sem cruzamentos estreitos de eixo 1–7, lotes ou receção mútua.</p>`
            }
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
            <p class="muted" style="font-size:0.76rem; margin:0 0 8px;">Conexões raras por 12ª Parte, 13ª Parte de Vettius Valens, Antiscia e Contra-Antiscia abaixo de 1° (não alteram a nota do Termômetro).</p>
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
                      ["todos", "Vida Inteira"],
                    ]
                      .map(
                        ([k, lbl]) =>
                          `<button type="button" class="btn btn-sm ${local.histJanelaFiltro === k ? "btn-primary" : "btn-ghost"}" data-sin-hwin="${k}">${lbl}</button>`,
                      )
                      .join("")}
                  </div>
                </div>

                <div class="guide-note" style="color:var(--text-primary); margin-bottom:10px; font-size:0.8rem;">
                  <strong>Como ler esta linha do tempo:</strong>
                  <div style="margin-top:3px;">• <strong>Pontos Idênticos (A × B):</strong> Momento raro em que o mesmo ponto de ambos (ex.: Sol × Sol ou Vênus × Vênus) converge no mesmo grau por direção direta/conversa (janela de 60 dias em torno do pico).</div>
                  <div style="margin-top:2px;">• <strong>Direções Primárias Cruzadas (Naibod):</strong> Quando um ponto dirigido de um mapa (≈ 1°/ano) atinge o grau natal de um ponto afetivo do outro, marcando viradas de ciclo.</div>
                  <div style="margin-top:2px;">• <strong>Profecções Coincidentes:</strong> Intervalo exato de dias entre os aniversários em que ambos partilham o mesmo Senhor do Ano ou ativam mutuamente a Casa 7 e o Lote do Casamento.</div>
                </div>

                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:10px;">
                  ${[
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
          })()}
        </section>

        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">BLOCO B · SINCRONIA DE CRONOCRATORES &amp; TRÂNSITOS SIMULTÂNEOS</span>
              <h2 class="serif-title">Calendário de Convergência (Próximos 12 Meses)</h2>
            </div>
          </div>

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
                  <strong>${m.rotuloCompleto}</strong>
                  <span class="pill ${m.syncScore >= 70 ? "pill-ok" : ""}">${m.syncScore}% · ${m.statusTiming}</span>
                </div>
                <div class="muted" style="font-size:0.76rem; margin-bottom:6px;">
                  <div><strong>${d.mapaA.nome}:</strong> ${m.profA}</div>
                  <div><strong>${d.mapaB.nome}:</strong> ${m.profB}</div>
                  ${m.revLunarA ? `<div><strong>Rev. Lunar ${d.mapaA.nome}:</strong> ${m.revLunarA}</div>` : ""}
                  ${m.revLunarB ? `<div><strong>Rev. Lunar ${d.mapaB.nome}:</strong> ${m.revLunarB}</div>` : ""}
                </div>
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
                      })()
                    : ""
                }
              </div>`;
              })
              .join("")}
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
        <section class="card col-12" style="padding:14px 20px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
            <div class="subtabs">
              <button type="button" class="btn btn-sm ${local.subMode === "historico" ? "btn-primary" : "btn-ghost"}" data-rel-mode="historico">Histórico da Vida Inteira (0–85a)</button>
              <button type="button" class="btn btn-sm ${local.subMode === "radar" ? "btn-primary" : "btn-ghost"}" data-rel-mode="radar">Radar de Encontros &amp; Promessa Natal</button>
              <button type="button" class="btn btn-sm ${local.subMode === "sinastria" ? "btn-primary" : "btn-ghost"}" data-rel-mode="sinastria">Comparar Dois Mapas (Sinastria)</button>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <label for="rel-data-ref" style="font-size:0.8rem;">Início dos 12 meses:</label>
              <input type="date" id="rel-data-ref" value="${local.dataRef}" style="padding:5px 8px; font-size:0.82rem;" />
              <button type="button" class="btn btn-sm btn-ghost" id="btn-rel-atualizar-data">Atualizar</button>
            </div>
          </div>
        </section>

        ${
          local.loading
            ? `<section class="card col-12"><p class="muted">A calcular histórico biográfico, lotes, profecções e sincronias temporais...</p></section>`
            : local.subMode === "historico"
              ? renderHistoricoHTML()
              : local.subMode === "radar"
                ? renderRadarIndividualHTML()
                : renderSinastriaHTML()
        }
      </div>`;
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("change", (e) => {
      if (!e.target.closest("#relacionamentos-root")) return;
      if (e.target.id === "rel-select-other") local.otherId = e.target.value;
      else if (e.target.id === "rel-data-ref") local.dataRef = e.target.value;
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#relacionamentos-root")) return;
      if (e.target.closest("details") || e.target.closest("summary")) return;

      const modeBtn = e.target.closest("[data-rel-mode]");
      if (modeBtn) {
        local.subMode = modeBtn.dataset.relMode;
        if (local.subMode === "sinastria" && !local.sinDados && local.otherId)
          carregarSinastria();
        else draw();
        return;
      }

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
        if (local.subMode === "sinastria") carregarSinastria();
        else carregarIndividual();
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
    if (
      !local.otherId ||
      local.otherId === mapa.id ||
      !outros.some((m) => m.id === local.otherId)
    ) {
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
