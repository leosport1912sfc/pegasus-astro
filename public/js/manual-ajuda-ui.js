window.ManualAjudaUI = (() => {
  const MODAL_ID = "pegasus-manual-overlay";

  function buildManualCardHTML() {
    return `
      <div class="card col-12" style="max-width:980px; width:100%; max-height:90vh; overflow-y:auto; margin:auto; border:1.5px solid var(--border-strong); box-shadow:0 20px 50px rgba(0,0,0,0.45);">
        <div class="card-header" style="position:sticky; top:0; background:var(--bg-card); z-index:5; padding-bottom:12px; border-bottom:1px solid var(--border);">
          <div>
            <span class="kicker">PÉGASUS · REFERÊNCIA TÉCNICA &amp; GUIA OPERACIONAL</span>
            <h2 class="serif-title" style="margin-top:2px;">Manual Clássico (Astrologia Árabe &amp; Medieval)</h2>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btn-fechar-manual-pegasus">✕ Fechar</button>
        </div>

        <div class="guide-note module-intro-box" style="margin-top:12px;">
          <strong>Base Doutrinária Unificada:</strong>
          Todo o motor do Pégasus opera sob parâmetros coerentes com <em>Al-Bīrūnī</em>, <em>Abū Maʿshar</em>, <em>Māshāʾallāh</em>, <em>Sahl ibn Bishr</em>, <em>Doroteu de Sídon</em>, <em>Vettius Valens</em>, <em>Ibn Ezra</em> e <em>Ghāyat al-Ḥakīm (Picatrix)</em> — garantindo consistência entre todas as abas, o PDF e softwares de referência como Janus e Solar Fire.
        </div>

        <!-- 1. PARÂMETROS BASE -->
        <details class="interp-item" open>
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>1. Parâmetros Astronômicos &amp; Regras Clássicas</span>
            <span class="pill">Base Única ▾</span>
          </summary>
          <div class="qe-grid-2" style="margin-top:10px;">
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Estrutura Celeste</h4>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Zodíaco:</strong> Tropical (0° Áries no equinócio) · Coordenadas geocêntricas.</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Planetas &amp; Nodos:</strong> 7 planetas clássicos + Nodos Lunares Médios (<em>Mean Nodes</em>).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Casas:</strong> Signos Inteiros para delineação/profecções + <strong>Angularidade Real ao Grau</strong> (≤ 8° ASC/MC; bloqueio de maléficos ≤ 6°) em Eleições, Talismãs e Mansões.</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>28 Mansões Lunares:</strong> Divisão tropical de 12°51'26" a partir de 0°00' Áries (<em>Picatrix</em>).</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Dignidades, Orbes &amp; Condições Solares</h4>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Dignidades:</strong> Domicílio (+5), Exaltação (+4), Triplicidade de Doroteu (+3/+2), Termos Egípcios (+2), Faces Caldeias (+1), Exílio (−5), Queda (−4).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Mediedades (Moiety):</strong> Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° (orbe = Moiety A + Moiety B; aplicação pela velocidade real).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Condições Solares:</strong> Cazimi ≤ 17' · Combusto ≤ 8°30' (Lua ≤ 12°) · Sob os Raios ≤ 15° (Lua ≤ 17°).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Direções Primárias:</strong> Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius (Chave de Naibod).</p>
            </div>
          </div>
        </details>

        <!-- 2. TABELA UNIFICADA DE LOTES ÁRABES -->
        <details class="interp-item">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>2. Tabela Unificada de Lotes Árabes (al-Sihām)</span>
            <span class="pill">Fórmulas ▾</span>
          </summary>
          <div class="table-wrap" style="margin-top:10px;">
            <table class="data-table">
              <thead>
                <tr><th>Lote</th><th>Diurno (Sol acima)</th><th>Noturno (Sol abaixo)</th><th>Inversão</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>Fortuna</strong> (Sahm al-Saʿāda)</td><td>ASC + Lua − Sol</td><td>ASC + Sol − Lua</td><td>Sim</td></tr>
                <tr><td><strong>Espírito</strong> (Sahm al-Ghayb)</td><td>ASC + Sol − Lua</td><td>ASC + Lua − Sol</td><td>Sim</td></tr>
                <tr><td><strong>Eros</strong> (Paulo de Alexandria)</td><td>ASC + Vênus − Espírito</td><td>ASC + Espírito − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Amor e Prazer</strong> (Abū Maʿshar 5.3)</td><td>ASC + Espírito − Fortuna</td><td>ASC + Fortuna − Espírito</td><td>Sim</td></tr>
                <tr><td><strong>Casamento (Árabe)</strong></td><td>ASC + DSC − Vênus</td><td>ASC + DSC − Vênus</td><td>Não inverte</td></tr>
                <tr><td><strong>Casamento (Valens · Livro II)</strong></td><td>ASC + Vênus − Júpiter</td><td>ASC + Júpiter − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Casamento (Homens · Hermes 7.1)</strong></td><td>ASC + Vênus − Saturno</td><td>ASC + Vênus − Saturno</td><td>Não inverte</td></tr>
                <tr><td><strong>Casamento (Mulheres · Hermes 7.6)</strong></td><td>ASC + Saturno − Vênus</td><td>ASC + Saturno − Vênus</td><td>Não inverte</td></tr>
                <tr><td><strong>União / Encontro</strong> (Abū Maʿshar 7.2)</td><td>ASC + Vênus − Sol</td><td>ASC + Sol − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Facilidade no Casamento</strong> (7.4)</td><td>ASC + Lua − Vênus</td><td>ASC + Lua − Vênus</td><td>Não inverte</td></tr>
                <tr><td><strong>Lote da Morte</strong> (Pars Mortis)</td><td>Saturno + Cúsp. VIII − Lua</td><td>Saturno + Cúsp. VIII − Lua</td><td>Não inverte</td></tr>
              </tbody>
            </table>
          </div>
        </details>

        <!-- 3. GUIA DE USO POR ABA -->
        <details class="interp-item">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>3. Fluxo Recomendado &amp; Melhor Aproveitamento por Aba</span>
            <span class="pill">Como usar ▾</span>
          </summary>
          <div class="qe-grid-3" style="margin-top:10px;">
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Mapa Natal &amp; PDF</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Leia sempre na ordem: <strong>Seita → Temperamento → Almuten → Tríade → Dignidades → Casas → Aspectos</strong>. Use <em>Filtros</em> para escolher estrelas/partes (salvo por mapa) e o <em>Modo Editor</em> antes de exportar o PDF.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Previsões (Regra da Repetição)</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Cruze <strong>Firdaria</strong> (seletor <em>Abū Maʿshar</em> × <em>Bonatti</em> em mapas noturnos), <strong>Divisor</strong>, <strong>Profecção Anual</strong> e <strong>Revolução Solar</strong>. Priorize planetas com Selo de Duplo/Triplo Testemunho e trânsitos de Cronocratores.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Eleições, Talismãs &amp; Mansões</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Use o <strong>Auditor Semáforo</strong> para checar datas prontas. Em <strong>28 Mansões</strong>, o buscador varre de 20 em 20 min com 6 critérios clássicos; marque <em>Somente ✓ Aptas</em> para objetos duradouros e use a <em>Prece Dinâmica</em> + <code>.ics</code>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Céu de Hoje</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Acompanhe a <strong>Hora Planetária</strong> vigente, o status da Lua (VoC, Via Combusta, Mansão), as 6 Áreas da Vida e o painel <em>O Dia e a Semana pela Frente</em> com exportação de agenda.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Relacionamentos &amp; Teste de Vínculo</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Combine a Promessa Natal (Casa 7, Doroteu, 6 Lotes) com as <strong>5 Técnicas de Direções no Tempo</strong> (incluindo Pico Máximo na C.10 da Fortuna). No <strong>Teste de Vínculo (al-Muwāfaqa)</strong>, observe Ângulos × Planetas, Sol × Lua, Recepção, Firdaria/Profecções Coincidentes e o Calendário Bilateral (60h).</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Retificação &amp; Vitalidade</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Se o horário tiver dúvida, valide antes com <strong>Animodar + Engenharia Reversa (OA/OD/RA) + Zoom em Segundos</strong>. Em Vitalidade, o Hyleg respeita a trava de Lua combusta (≤ 12°), com Alcocoden, Intercepção Benéfica, Anos Climatéricos e Radar Preventivo de 12 Meses.</p>
            </div>
          </div>
        </details>

        <!-- 4. PROTOCOLO DE MANUTENÇÃO -->
        <details class="interp-item" style="margin-bottom:0;">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>4. Checklist de Manutenção (Para Futuras Edições)</span>
            <span class="pill">Anti-Regressão ▾</span>
          </summary>
          <div style="margin-top:8px; font-size:0.81rem; line-height:1.55; color:var(--text-primary);">
            <p>• <strong>Fonte Única de Lotes:</strong> ao alterar qualquer fórmula de lote, espelhe em <code>traditional.js</code>, <code>natal-prose.js</code>, <code>relationships.js</code> e <code>predictive-advanced.js</code>.</p>
            <p style="margin-top:4px;">• <strong>Direções Esféricas:</strong> nunca use soma eclíptica simples (Arco Solar) em Direções Primárias — use sempre Ascensão Oblíqua (<code>oa</code>), Descensão Oblíqua (<code>od</code>), Ascensão Reta (<code>ra</code>) ou <code>placidusArcs</code>.</p>
            <p style="margin-top:4px;">• <strong>Validação Rápida:</strong> teste sempre 1 mapa Diurno e 1 Noturno após edições, conferindo se os graus dos lotes batem entre Mapa Natal, PDF, Previsões Avançadas e Relacionamentos, e rode <code>node -c server.js</code> antes do deploy.</p>
          </div>
        </details>
      </div>
    `;
  }

  function open() {
    let overlay = document.getElementById(MODAL_ID);
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = MODAL_ID;
      overlay.style.cssText = "position:fixed; inset:0; z-index:9999; background:rgba(7,11,20,0.78); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px;";
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target.id === "btn-fechar-manual-pegasus") close();
      });
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = buildManualCardHTML();
    overlay.style.display = "flex";
  }

  function close() {
    const overlay = document.getElementById(MODAL_ID);
    if (overlay) overlay.style.display = "none";
  }

  function mountTriggerButton() {
    if (document.getElementById("btn-abrir-manual-pegasus")) return;
    const themeBtn = document.getElementById("btn-toggle-theme");
    const targetParent = themeBtn?.parentElement || document.querySelector("header");
    if (!targetParent) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-abrir-manual-pegasus";
    btn.className = "btn btn-sm btn-ghost";
    btn.textContent = "📖 Manual";
    btn.title = "Abrir Manual Técnico & Guia de Uso do Pégasus";
    btn.addEventListener("click", open);

    if (themeBtn) targetParent.insertBefore(btn, themeBtn);
    else targetParent.appendChild(btn);
  }

  window.addEventListener("DOMContentLoaded", mountTriggerButton);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  return { open, close };
})();