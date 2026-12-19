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
          Todo o motor do Pégasus cobre os <strong>4 pilares clássicos</strong> (Natal, Previsões, Eleições/Talismãs e Horária) sob parâmetros coerentes com <em>Al-Bīrūnī</em>, <em>Abū Maʿshar</em>, <em>Māshāʾallāh</em>, <em>Sahl ibn Bishr</em>, <em>Doroteu de Sídon</em>, <em>Vettius Valens</em>, <em>Ibn Ezra</em>, <em>Guido Bonatti</em> e <em>Ghāyat al-Ḥakīm (Picatrix)</em>.
        </div>

        <!-- 1. PARÂMETROS BASE -->
        <details class="interp-item" open>
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>1. Parâmetros Astronômicos &amp; Regras Clássicas</span>
            <span class="pill">Base Única ▾</span>
          </summary>
          <div class="qe-grid-2" style="margin-top:10px;">
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Estrutura Celeste &amp; Casas (Abordagem Dupla)</h4>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Zodíaco:</strong> Tropical (0° Áries no equinócio) · Coordenadas geocêntricas.</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Planetas &amp; Nodos:</strong> 7 planetas clássicos + Nodos Lunares Médios (<em>Mean Nodes</em>).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Signos Inteiros + Alcabitius Semi-Arco (Regra dos 5°):</strong> Signos Inteiros para regências, assuntos das casas e profecções; <strong>Alcabitius Semi-Arco</strong> (cúspides reais de quadrante com <em>regra dos 5°</em> antes da cúspide) para força acidental e angularidade no Mapa Natal (<code>Casa SI / Alc.</code>), casas hilegíacas e Alcocoden em Vitalidade, além de Eleições e Talismãs (Casas 6, 8 e 12 proibidas para talismãs).</p>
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
                <tr><td><strong>Aquisição / Substância</strong> (Sahm al-Māl)</td><td>ASC + Cúsp. II − Reg. C2</td><td>ASC + Cúsp. II − Reg. C2</td><td>Não inverte</td></tr>
                <tr><td><strong>Vitória</strong> (Sahm al-Ghalaba)</td><td>ASC + Júpiter − Espírito</td><td>ASC + Espírito − Júpiter</td><td>Sim</td></tr>
                <tr><td><strong>Eros</strong> (Paulo de Alexandria)</td><td>ASC + Vênus − Espírito</td><td>ASC + Espírito − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Amor e Prazer</strong> (Abū Maʿshar)</td><td>ASC + Espírito − Fortuna</td><td>ASC + Fortuna − Espírito</td><td>Sim</td></tr>
                <tr><td><strong>Casamento (Árabe)</strong></td><td>ASC + DSC − Vênus</td><td>ASC + DSC − Vênus</td><td>Não inverte</td></tr>
                <tr><td><strong>Casamento (Valens · Livro II)</strong></td><td>ASC + Vênus − Júpiter</td><td>ASC + Júpiter − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Casamento (Homens · Hermes 7.1)</strong></td><td>ASC + Vênus − Saturno</td><td>ASC + Vênus − Saturno</td><td>Não inverte</td></tr>
                <tr><td><strong>Casamento (Mulheres · Hermes 7.6)</strong></td><td>ASC + Saturno − Vênus</td><td>ASC + Saturno − Vênus</td><td>Não inverte</td></tr>
                <tr><td><strong>União/Encontro</strong> (Abū Maʿshar)</td><td>ASC + Vênus − Sol</td><td>ASC + Sol − Vênus</td><td>Sim</td></tr>
                <tr><td><strong>Facilidade no Casamento</strong> (Abū Maʿshar)</td><td>ASC + Lua − Vênus</td><td>ASC + Lua − Vênus</td><td>Não inverte</td></tr>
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
              <h4>Mapa Natal &amp; PDF Modular</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Leia na ordem: <strong>Seita → Temperamento → Almuten → Tríade → Dignidades (Casa SI / Alc.) → 12 Casas → Aspectos &amp; Recepção → Relacionamentos, Carreira e Raízes</strong>. Use <em>Filtros</em> (salvos por mapa), <em>Modo Editor</em> e o <strong>PDF Modular</strong> em <em>💾 Backup</em>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Previsões &amp; Revolução Lunar</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Cruze <strong>Firdaria</strong> (<em>Abū Maʿshar</em> × <em>Bonatti</em>), <strong>Divisor</strong>, <strong>Profecção Anual</strong>, <strong>Revolução Solar</strong> e a <strong>Revolução Lunar Mensal (al-Taḥwīl al-Shahrī)</strong> com Roda Dupla e navegação entre ciclos.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Eleições, Talismãs &amp; Mansões</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Valida casas em <strong>Alcabitius + regra dos 5°</strong> (proibindo Casas 6, 8 e 12 para talismãs). Em <strong>28 Mansões</strong>, varre de 20 em 20 min com 6 critérios clássicos, <em>Prece Dinâmica</em> e exportação <code>.ics</code>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Céu de Hoje &amp; Astrologia Horária</h4>
              <p style="font-size:0.8rem; margin-top:4px;">No <strong>Céu de Hoje</strong> acompanhe Hora Planetária, Lua e 6 Áreas. Em <strong>⏳ Horária (al-Masāʾil)</strong> julgue perguntas objetivas com radicalidade (Bonatti/Lilly), Roda SVG, leitura didática em 4 blocos, salvamento e exportação em PDF/JSON.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Relacionamentos &amp; Carreira</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Em <strong>Relacionamentos</strong>, use as 5 Direções Romance e o <strong>Teste de Vínculo (al-Muwāfaqa)</strong>. Na aba <strong>Carreira (al-ʿAmal wa-l-Māl)</strong>, veja Senhor da Ação, Triplicidades C.2/C.10, Lotes, Liberação do Espírito e Radar 12 Meses.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Retificação, Diário &amp; Vitalidade</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Salve datas marcantes no <strong>📅 Diário Biográfico</strong> e clique em <em>📥 Puxar do Diário</em> na <strong>Retificação</strong> (Animodar + Engenharia Reversa + Zoom 5s). Em <strong>Vitalidade</strong>, acompanhe Hyleg e Alcocoden em Alcabitius (com trava de Lua combusta), Anos Climatéricos e Radar Preventivo.</p>
            </div>
          </div>
        </details>

        <!-- 4. PROTOCOLO DE MANUTENÇÃO -->
        <details class="interp-item" style="margin-bottom:0;">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>4. Checklist de Manutenção, Backup &amp; Auditoria</span>
            <span class="pill">Anti-Regressão ▾</span>
          </summary>
          <div style="margin-top:8px; font-size:0.81rem; line-height:1.55; color:var(--text-primary);">
            <p>• <strong>Backup Unificado (💾):</strong> exporte periodicamente o arquivo <code>.json</code> contendo todos os mapas natais, eventos do Diário Biográfico e cartas horárias salvas.</p>
            <p style="margin-top:4px;">• <strong>Fonte Única &amp; Direções Esféricas:</strong> mantenha as fórmulas de lotes sincronizadas entre <code>traditional.js</code>, <code>natal-prose.js</code>, <code>relationships.js</code> e <code>career-wealth.js</code>, e use sempre OA/OD/RA ou <code>placidusArcs</code> em Direções Primárias.</p>
            <p style="margin-top:4px;">• <strong>Auditoria Automática:</strong> antes de qualquer commit ou deploy, rode <code>node -c server.js</code> e <code>npm run audit</code> para validar automaticamente um mapa Diurno e um Noturno.</p>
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