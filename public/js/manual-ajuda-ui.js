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
          Todo o motor do Pégasus cobre os <strong>4 pilares clássicos</strong> (Natal, Previsões, Eleições/Talismãs e Horária) sob parâmetros coerentes com <em>Al-Kindī (De Radiis &amp; Quarenta Capítulos)</em>, <em>Al-Bīrūnī</em>, <em>Abū Maʿshar</em>, <em>ʿUmar al-Ṭabarī</em>, <em>Abū Bakr al-Khaṣībī</em>, <em>Māshāʾallāh</em>, <em>Al-Khayyāṭ</em>, <em>Sahl ibn Bishr</em>, <em>al-ʿImrānī</em>, <em>Thābit ibn Qurra</em>, <em>Ibn Abī al-Rijāl</em>, <em>Doroteu de Sídon</em>, <em>Vettius Valens</em>, <em>Ibn Ezra</em>, <em>Guido Bonatti</em>, <em>O Livro dos Nove Juízes</em> e <em>Ghāyat al-Ḥakīm (Picatrix)</em>.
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
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>28 Mansões Lunares (Manāzil al-Qamar):</strong> Divisão tropical de 12°51'26" a partir de 0°00' Áries (<em>Picatrix</em> · <em>Al-Kindī</em>), com avaliação natal estrita pelos <strong>5 Emissores Físicos</strong> (Lua, Regente do ASC, Planetas Angulares, Sol se Hyleg e Almuten se angular) e detecção de transição de cúspide (≤ 30').</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Dignidades, Orbes (Jirm) &amp; Condições Solares</h4>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Dignidades:</strong> Domicílio (+5), Exaltação (+4), Triplicidade de Doroteu (+3/+2), Termos Egípcios (+2), Faces Caldeias (+1), Exílio (−5), Queda (−4).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Mediedades (Jirm · Al-Bīrūnī §492):</strong> Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° (orbe = soma das metades para planetas; metade do planeta físico para Ângulos/Partes; 2°–3° em trânsitos).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Condições Solares:</strong> <strong>Cazimi</strong> (≤ 17') e <strong>Em Sua Carruagem (In Curru Suo)</strong> (em domicílio/exaltação) são tratados como testemunhos positivos (<code>✓</code>), separados de <strong>Combusto</strong> (≤ 8°30'; Lua ≤ 12°), <strong>Sob os Raios</strong> (≤ 15°; Lua ≤ 17°) e <strong>Retrógrado</strong>.</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Direções Primárias:</strong> Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius (Chave de Naibod <code>0,985647°/ano</code>).</p>
              <p style="font-size:0.81rem; margin-top:4px; color:var(--text-primary);">• <strong>Camada Clássica Avançada:</strong> Matriz Essencial × Acidental (Alcabitius), Partes Árabes pela regra de dois eixos (<em>Regente → Parte → Ascendente</em>), Cadeia de Dispositores, Bonificação e Maltrato (<em>al-Suʿūd wa-l-Nuḥūs</em>) e Doriforia (Escolta Solar e Lunar).</p>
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
              <p style="font-size:0.8rem; margin-top:4px;">Leia na ordem: <strong>Seita → Temperamento → Almuten, Cadeia de Dispositores &amp; Doriforia → Tríade → Planetas e Casas Angulares (com Conjunções Partís de Estrelas Fixas ≤ 1° e Mansão Lunar dos Emissores Físicos · Al-Kindī) → Dignidades (SI / Alc., Face/Termo, Cazimi &amp; In Curru Suo) → 12 Casas &amp; Partes Árabes (2 eixos) → Aspectos (Jirm) &amp; Recepção → Relacionamentos, Carreira (8 Trilhas Vocacionais) e Raízes → Cap. 9 (Emissores Físicos, Talismãs de Ressonância, Ṣāḥib al-Sahm, 5 Vetos, Daemon e Duodécimas)</strong>. Use o <strong>Construtor de PDF Modular</strong> (via <code>/api/pdf-modular/config</code>) para escolher exatamente quais blocos entram no dossiê (Capa, Carta Natal, Firdaria, Profecções, RS, RL, Estrelas Fixas e Relacionamentos). No desktop (≥ 1024px), ative <em>◫ Roda Fixa: ON</em>; no celular, use <em>⊞ Cartões</em>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Previsões &amp; Revolução Lunar</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Organizada em <strong>4 sub-abas</strong> sob a hierarquia <strong>Macro → Meso → Micro</strong> e a <strong>Síntese dos 4 Relógios</strong> (Firdaria + Direções/Divisor + Profecção Anual + Revolução Solar): <em>Visão Geral &amp; Síntese</em>, <em>Anual &amp; Mensal</em> (RS, Revolução Lunar e 12 Meses), <em>Grandes Ciclos</em> e <em>Direções &amp; Lotes</em>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Eleições, Talismãs &amp; Mansões</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Valida casas em <strong>Alcabitius + regra dos 5°</strong> (proibindo Casas 6, 8 e 12 para talismãs), aplica os <strong>5 Vetos Clássicos</strong> (sem Grau de Poço <em>al-Ḥufar</em>, sem Via Combusta, sem Lua Fora de Curso, separar maléficos e Dia/Hora Planetária) e exibe na ficha planetária o <strong>Quadrado Mágico (al-Wafq / Kamea)</strong> de Saturno (3×3) até Lua (9×9) com constante de linha/coluna e soma total tradicional; nas 28 Mansões, use <em>💾 Salvar Card</em> ou <em>📥 Agenda (.ics)</em>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Céu de Hoje &amp; Astrologia Horária</h4>
              <p style="font-size:0.8rem; margin-top:4px;">No <strong>Céu de Hoje</strong> acompanhe Hora Planetária, Lua, 6 Áreas, trânsitos filtrados por <strong>Cronocratores</strong> (≤ 2°) e o <strong>Calendário Anual Mundano</strong>. Em <strong>⏳ Horária (al-Masāʾil)</strong> julgue perguntas com radicalidade (incluindo <em>Khāliya al-Sayr</em> com exceção dos signos de força) impedimentos clássicos (Proibição, Frustração, Refranação, Corte/Retorno, Translação e Coleção de Luz) e o <strong>Painel de Consenso dos Mestres</strong> (<em>Al-Kindī · Sahl · Ibn Abī al-Rijāl · Nove Juízes</em>).</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Sincronia, Parcerias &amp; Carreira</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Em <strong>Sincronia</strong>, use as 5 Direções Romance e a sinastria; em <strong>Parcerias</strong> (individual ou comparativo A × B), consulte o Eixo 1–7, Recepções Cruzadas, 10 Estrelas Fixas Conjugais (≤ 1° em trânsito), Radar de 12 Meses e o Buscador de Gatilhos Específicos. Use o <strong>Teste de Vínculo (al-Muwāfaqa)</strong> com os <strong>4 Pilares Clássicos</strong>, a <strong>Revolução Solar Comparada do Casal</strong> (destacando mesmo Ascendente anual, Vênus/Regente C7 angulares simultâneos e sobreposição de lotes da RS ≤ 3°) e o <strong>Dossiê em PDF</strong>. Em <strong>Carreira (al-ʿAmal wa-l-Māl)</strong>, explore o <strong>Senhor da Ação</strong>, <strong>Doriforia</strong>, a <strong>Matriz das 8 Trilhas Vocacionais Especializadas</strong> (Saúde, Rede Pública/Concursos, Engenharia/Sistemas, Direito/Diplomacia, Docência/Pesquisa, Finanças, Psicologia e Artes/Design), Triplicidades C.2/C.10, 4 Lotes com leitura personalizada, <strong>Liberação Zodiacal do Espírito (L1/L2)</strong>, <strong>Linha do Tempo Anual (18–75 anos)</strong> e o <strong>Radar de 12 Meses</strong> com varredura diária e destaque de <strong>★ Gatilho Forte</strong>.</p>
            </div>
            <div class="qe-card" style="background:var(--bg-elevated);">
              <h4>Retificação, Diário &amp; Vitalidade</h4>
              <p style="font-size:0.8rem; margin-top:4px;">Salve datas marcantes no <strong>📅 Diário Biográfico</strong> e use a <strong>Retificação</strong> (Animodar da Sizígia + Engenharia Reversa + Calibração Naibod + Zoom 5s). Em <strong>Vitalidade</strong>, navegue pelas <strong>3 Sub-abas</strong> (cada uma com sua <strong>Idade Máxima Estimada</strong> e incluídas integralmente no PDF): <strong>1. Tasyīr Medieval</strong> (Hyleg/Alcocoden, Divisor, Anareta, Lotes, Direções Primárias e Estrelas Fixas Dirigidas), <strong>2. Aphesis de Valens</strong> (Fortuna Corporal, Triplicidades, ZR Fortuna, Termos Egípcios, Radar 7º/9º + Climatéricos, Linha Anual 0–90a e Radar Mensal diário) e <strong>3. Medicina Humoral</strong> (<em>Al-Mizāj</em>, Mapa Preventivo e 6 Coisas Não-Naturais).</p>
            </div>
          </div>
        </details>

        <!-- 4. PROTOCOLO DE MANUTENÇÃO -->
        <details class="interp-item" style="margin-bottom:0;">
          <summary style="cursor:pointer; font-weight:700; color:var(--accent-strong); list-style:none; display:flex; justify-content:space-between; align-items:center;">
            <span>4. Checklist de Manutenção, Backup, App Android &amp; Auditoria</span>
            <span class="pill">Anti-Regressão ▾</span>
          </summary>
          <div style="margin-top:8px; font-size:0.81rem; line-height:1.55; color:var(--text-primary);">
            <p>• <strong>Backup &amp; Restauração (.json) no Gerenciador de Mapas e em 💾 Backup:</strong> exporte ou importe com um clique o arquivo <code>.json</code> unificado contendo todos os mapas natais, eventos do Diário Biográfico, eventos de Retificação e cartas horárias salvas — ideal para alternar entre PC e celular.</p>
            <p style="margin-top:4px;">• <strong>Fonte Única (Senhores do Tempo &amp; Lotes):</strong> Firdaria e Profecções são consolidados no módulo compartilhado <code>engine/time-lords.js</code> (consumido por <code>predictive.js</code>, <code>predictive-advanced.js</code> e <code>relationships.js</code>); mantenha as fórmulas de lotes sincronizadas e use sempre OA/OD/RA ou <code>placidusArcs</code> em Direções Primárias, preservando 100% de fidelidade árabe-medieval (Al-Bīrūnī, Abū Maʿshar e Guido Bonatti).</p>
            <p style="margin-top:4px;">• <strong>Ponte Stateless, Vercel &amp; App Android (Capacitor):</strong> a ponte <code>local-storage-bridge.js</code> envia <code>mapaJson</code> via <code>POST</code> nas rotas stateless (<code>/revolucao-lunar</code>, <code>/carreira-riqueza</code>, <code>/parcerias</code>, <code>/parcerias/comparar/:idB</code> e <code>/vitalidade</code>, todas em <code>router.all</code>), redireciona <code>/api/...</code> e <code>/relatorio/...</code> para a Vercel, abre relatórios em visualizador interno com exportação via <code>Filesystem + Share</code>, exibe aviso amigável offline e preserva seus mapas no dispositivo; <code>mobile-canopy-ui.js</code> trata o botão <em>Voltar</em> nativo do Android.</p>
            <p style="margin-top:4px;">• <strong>Privacidade (LGPD / Play Store):</strong> consulte a política pública em <a href="/privacidade.html" target="_blank" rel="noopener" style="color:var(--accent-strong); text-decoration:underline;"><code>/privacidade.html</code></a>.</p>
            <p style="margin-top:4px;">• <strong>5 Temas Celestes com Fundo Estrelado &amp; UI Moderna:</strong> alterne em <strong>🎨 Temas ▾</strong> (desktop) ou em <strong>Mais</strong> (mobile/Android) entre <em>Noite Clássica</em>, <em>Pergaminho Celeste</em>, <em>Obsidiana &amp; Ouro</em>, <em>Esmeralda de Bagdá</em> e <em>Crepúsculo Astral</em> — todos com fundo estrelado em CSS puro, barras translúcidas (<em>Liquid Glass</em>), sincronização automática da barra de status no Android e <strong>suporte integral nos 5 temas para todos os geradores de PDF</strong> (Mapa Natal, Boletim Preditivo, Relacionamentos e Módulos).</p>
            <p style="margin-top:4px;">• <strong>Relatórios PDF Unificados, Sanitização &amp; Guias:</strong> todas as 9 abas contam com guia didático recolhível, sanitizador gramatical global (<code>sanitizeAstroText</code> + <code>sanitizePegasusContainer</code>), <code>formatMansionPurpose</code> validado nas 28 Mansões, glifos blindados (<code>Noto Sans Symbols 2</code> + <code>&#xFE0E;</code>) e proteção de tabelas contra quebras — na aba <strong>Vitalidade</strong>, o PDF exporta automaticamente os <strong>3 subgrupos completos</strong> (Tasyīr Medieval, Aphesis de Valens e Medicina Humoral).</p>
            <p style="margin-top:4px;">• <strong>Auditoria Automática:</strong> antes de qualquer commit ou deploy, rode <code>node -c server.js</code> e <code>npm run audit:all</code> (auditoria técnica + auditoria editorial/gramatical em mapa Diurno e Noturno).</p>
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

  /* Tooltips curtos de glossário aplicados automaticamente a termos clássicos visíveis (30 termos) */
  const GLOSSARIO_TOOLTIPS = {
    "al-Qabūl": "Recepção clássica: quando um planeta está hospedado no signo de dignidade do outro, gerando apoio e boa vontade mútua.",
    "al-Waḥsha": "Rejeição Mútua: quando dois planetas ocupam mutuamente o signo de exílio ou queda um do outro.",
    "Hayz": "Domínio próprio: harmonia simultânea de seita, hemisfério e gênero do signo, fortalecendo o planeta.",
    "al-Ḥufar": "Graus Poços: graus clássicos (Al-Bīrūnī §454) que pedem apoio externo ou paciência antes de fluir plenamente.",
    "al-Qāsim": "Divisor: regente do Termo Egípcio atingido pelo Ascendente dirigido nas Direções Primárias.",
    "Tasyīr": "Direção Primária esférica no equador celeste (~1° = 1 ano pela Chave de Naibod).",
    "Hyleg": "Doador da Vida: ponto vital principal da natividade avaliado em Alcabitius.",
    "Alcocoden": "Doador dos Anos: planeta com maior dignidade no grau do Hyleg que o enxerga por aspecto.",
    "Animodar": "Método clássico de retificação baseado na Sizígia Pré-Natal (Ptolomeu, Al-Bīrūnī e Bonatti).",
    "Via Combusta": "Faixa de 15° de Libra a 15° de Escorpião associada a instabilidade lunar em eleições e horária (salvo conjunção a Spica).",
    "Almuten": "Planeta vencedor em pontuação de dignidades essenciais sobre os 5 lugares hilegíacos.",
    "al-Muwāfaqa": "Compatibilidade de naturezas e sincronia temporal no Teste de Vínculo entre dois mapas.",
    "al-Taḥwīl al-Shahrī": "Revolução Lunar Mensal: retorno exato da Lua à longitude natal (~27,3 dias).",
    "al-Munāsabāt": "Correspondências materiais e simbólicas (metal, pedra, cor, erva e incenso) de um planeta ou estrela.",
    "Doriforia": "Escolta Solar e Lunar: planetas orientais ao Sol ou ocidentais à Lua em boa condição, indicando proteção, aliados e destaque profissional.",
    "al-Suʿūd wa-l-Nuḥūs": "Bonificação e Maltrato: condições de cerco (entre benéficos ou maléficos) e superação por quadratura destra dominante.",
    "al-Manʿ": "Proibição na Horária: quando um terceiro planeta intercepta um dos significadores antes da perfeição do aspecto.",
    "Naql al-Nūr": "Translação de Luz: planeta mais rápido que separa de um significador e aplica ao outro, trazendo desfecho por mediação.",
    "Jamʿ al-Nūr": "Coleção de Luz: planeta mais lento que recebe aspectos aplicativos de ambos os significadores, reunindo interesses por meio de terceiros.",
    "Manāzil al-Qamar": "As 28 Mansões Lunares Tropicais (12°51'26\" cada), usadas na tradição árabe para leitura lunar, eleições periódicas e talismãs do Picatrix.",
    "Ṣāḥib al-Sahm": "Senhor da Parte: planeta corporal que rege o signo de um Lote Árabe (como a Parte da Fortuna), atuando como agente físico que entrega seus resultados.",
    "anwāʾ": "Estrelas determinantes de cada Mansão Lunar na astronomia árabe tradicional, cujo contato direto intensifica os efeitos da mansão.",
    "al-Wafq": "Quadrado Mágico planetário (Kamea) traçado e consagrado na hora planetária correspondente para operações talismânicas.",
    "Epikratetor": "Termo helenístico (Vettius Valens) equivalente ao Hyleg: o luminar de seita ou ponto predominante que sustenta a vitalidade.",
    "Aphesis": "Liberação temporal helenística (Valens / Doroteu) pelos Termos Egípcios e signos a partir do Ascendente, Epikratetor ou Fortuna.",
    "Al-Mizāj": "Temperamento humoral clássico (Galeno / Ibn Sīnā / Ibn Ezra) calculado pelas 4 qualidades primitivas: Quente, Úmido, Frio e Seco.",
    "6 Coisas Não-Naturais": "Os 6 pilares externos de saúde na medicina galênica e árabe: alimentação, movimento, sono, clima/ambiente, metabolismo e emoções.",
    "In Curru Suo": "Em Sua Carruagem: planeta sob os raios ou combusto dentro do próprio domicílio ou exaltação, protegido contra o dano solar e atuando com autonomia nos bastidores.",
    "jirm": "Raio de luz próprio de cada planeta (Al-Bīrūnī §492); a soma das metades (moiety) define o orbe clássico de um aspecto.",
    "Khāliya al-Sayr": "Lua Fora de Curso: quando a Lua não aperfeiçoa nenhum aspecto ptolomaico maior antes de deixar o signo atual."
  };

  function applyGlossaryTooltips(rootEl = document.getElementById("main-content")) {
    if (!rootEl) return;
    const keys = Object.keys(GLOSSARIO_TOOLTIPS);
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || ["SCRIPT", "STYLE", "INPUT", "TEXTAREA", "SELECT", "OPTION", "CODE", "ABBR"].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest("[contenteditable='true']")) return NodeFilter.FILTER_REJECT;
        return keys.some((k) => node.nodeValue && node.nodeValue.includes(k)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const rx = new RegExp(`(${escaped})`, "g");

    for (const node of nodes.slice(0, 120)) {
      const txt = node.nodeValue;
      const frag = document.createDocumentFragment();
      let last = 0;
      txt.replace(rx, (match, _g1, offset) => {
        if (offset > last) frag.appendChild(document.createTextNode(txt.slice(last, offset)));
        const abbr = document.createElement("abbr");
        abbr.textContent = match;
        abbr.title = GLOSSARIO_TOOLTIPS[match];
        abbr.style.cssText = "text-decoration:underline dotted var(--accent); cursor:help;";
        frag.appendChild(abbr);
        last = offset + match.length;
      });
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      node.parentNode?.replaceChild(frag, node);
    }
  }

  function observeGlossary() {
    const main = document.getElementById("main-content");
    if (!main) return;
    let t = null;
    const obs = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => applyGlossaryTooltips(main), 180);
    });
    obs.observe(main, { childList: true });
  }

  window.addEventListener("DOMContentLoaded", () => {
    mountTriggerButton();
    observeGlossary();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  return { open, close, applyGlossaryTooltips, GLOSSARIO_TOOLTIPS };
})();
