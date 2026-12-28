window.GerenciadorMapasUI = (() => {
  const CAPITULOS_OPCOES = [
    { id: "intro", label: "Introdução ao Mapa Natal" },
    { id: "visao", label: "Visão do Céu & Tríade Pessoal" },
    { id: "cap1", label: "Cap. 1: Pilares, Almuten e Temperamento" },
    { id: "cap2", label: "Cap. 2: Sol, Lua e Ascendente" },
    { id: "cap3", label: "Cap. 3: Mercúrio, Vênus e Marte" },
    { id: "cap4", label: "Cap. 4: Júpiter, Saturno e Nodos" },
    { id: "cap5", label: "Cap. 5: 12 Casas, Estrelas e Partes" },
    { id: "cap6", label: "Cap. 6: Aspectos e Recepção" },
    { id: "cap7", label: "Cap. 7: Relacionamentos, Carreira e Raízes" },
    { id: "cap8", label: "Cap. 8: Corpo Físico e Saúde" },
    { id: "cap9", label: "Cap. 9: Mansão Lunar, Daemon e Duodécimas" },
    { id: "cap10", label: "Cap. 10: Firdaria e Retornos" },
    { id: "cap11", label: "Cap. 11: Profecções, Rev. Solar e Direções" },
    { id: "cap12", label: "Cap. 12: Conclusão" },
    { id: "bib", label: "Bibliografia Clássica" }
  ];

  const TITULOS_GLOBAIS = [
    { key: "brand_kicker", label: "Subtítulo da Marca", def: "ASTROLOGIA ÁRABE & MEDIEVAL" },
    { key: "title_intro", label: "Título da Introdução", def: "Introdução ao Mapa Natal por Pégasus" },
    { key: "title_visao", label: "Título Visão do Céu", def: "Mapa Natal: Visão do Céu no Nascimento" },
    { key: "title_cap1", label: "Título Cap. 1", def: "Capítulo 1: Pilares Estruturais e Escopo Geral do Mapa" },
    { key: "title_cap5", label: "Título Cap. 5", def: "Capítulo 5: As 12 Casas, Estrelas Fixas e Partes Árabes" },
    { key: "title_cap10", label: "Título Cap. 10", def: "Capítulo 10: Firdaria, Subfirdarias e Retornos Planetários" },
    { key: "title_cap11", label: "Título Cap. 11", def: "Capítulo 11: Profecções, Revolução Solar, Direções e Trânsitos" },
    { key: "title_cap12", label: "Título Cap. 12", def: "Capítulo 12: Conclusão e Reflexões Finais" }
  ];

  const IMAGENS_SLOTS = [
    { key: "brand_logo", label: "Emblema / Logo Principal" },
    { key: "capa_banner", label: "Capa do Relatório" }
  ];

  const local = {
    container: null,
    subTab: "lista", // lista | formulario | conteudo | textos | imagens
    editandoId: null,
    selectedTz: "America/Sao_Paulo",
    geoTimer: null,
    bound: false,
    api: null
  };

  function getSavedSecoes(mapId) {
    try {
      const raw = localStorage.getItem(`pegasus_secoes_${mapId}`);
      return raw ? JSON.parse(raw) : CAPITULOS_OPCOES.map((c) => c.id);
    } catch (_) {
      return CAPITULOS_OPCOES.map((c) => c.id);
    }
  }

  function saveSecoes(mapId, ids) {
    localStorage.setItem(`pegasus_secoes_${mapId}`, JSON.stringify(ids));
  }

  async function buscarMunicipios(query, data, hora) {
    if (!query || query.trim().length < 2) return { ok: true, resultados: [] };
    try {
      const params = new URLSearchParams({ q: query.trim(), data: data || "", hora: hora || "12:00" });
      const res = await fetch(`/api/geo/buscar?${params.toString()}`);
      if (!res.ok) {
        return {
          ok: false,
          erro: res.status === 404
            ? "Rota /api/geo/buscar não encontrada. Verifique se app.use('/api/geo', require('./routes/geo')()) está em server.js e reinicie o servidor."
            : `Erro ${res.status} ao consultar geolocalização.`
        };
      }
      const json = await res.json();
      return { ok: true, resultados: json.resultados || [] };
    } catch (err) {
      return { ok: false, erro: `Falha de conexão: ${err.message}` };
    }
  }

  async function recalcularFusoPorData(tz, data, hora) {
    if (!tz) return null;
    const params = new URLSearchParams({ tz, data: data || "", hora: hora || "12:00" });
    const res = await fetch(`/api/geo/fuso?${params.toString()}`);
    if (!res.ok) return null;
    return (await res.json()).fusoHorario;
  }

  /* Acopla autocomplete automático de cidade + fuso histórico em qualquer formulário de mapa */
  function attachCityAutocomplete({ cityInputId, latInputId, lngInputId, fusoInputId, dateInputId, timeInputId, resultsBoxId }) {
    const inpCity = document.getElementById(cityInputId);
    const box = document.getElementById(resultsBoxId);
    if (!inpCity || !box || inpCity.dataset.geoBound) return;
    inpCity.dataset.geoBound = "1";

    // Cria botão "🔍 Buscar" logo abaixo/ao lado para disparar busca manual mesmo em campos já preenchidos
    const btnId = `${cityInputId}-btn-buscar`;
    let btnBuscar = document.getElementById(btnId);
    if (!btnBuscar) {
      btnBuscar = document.createElement("button");
      btnBuscar.type = "button";
      btnBuscar.id = btnId;
      btnBuscar.className = "btn btn-sm btn-ghost";
      btnBuscar.style.marginTop = "6px";
      btnBuscar.textContent = "🔍 Buscar coordenadas e fuso";
      inpCity.insertAdjacentElement("afterend", btnBuscar);
    }

    let currentTz = "America/Sao_Paulo";
    let timer = null;

    const executarBusca = async () => {
      const val = inpCity.value.trim();
      if (val.length < 2) {
        box.innerHTML = "";
        box.classList.add("hidden");
        return;
      }

      box.innerHTML = `<div class="muted" style="padding:8px 10px; font-size:0.8rem;">Buscando "${val}"...</div>`;
      box.classList.remove("hidden");

      const dt = document.getElementById(dateInputId)?.value || "";
      const hr = document.getElementById(timeInputId)?.value || "12:00";
      const resp = await buscarMunicipios(val, dt, hr);

      if (!resp.ok) {
        box.innerHTML = `<div style="padding:8px 10px; font-size:0.8rem; color:var(--danger);">${resp.erro}</div>`;
        return;
      }

      const lista = resp.resultados;
      if (!lista.length) {
        box.innerHTML = `<div class="muted" style="padding:8px 10px; font-size:0.8rem;">Nenhum município encontrado para "${val}". Tente digitar apenas o nome da cidade (ex.: Bicas).</div>`;
        return;
      }

      box.innerHTML = lista.map((item, idx) => `
        <button type="button" class="btn btn-sm btn-ghost" data-geo-pick="${idx}" style="width:100%; justify-content:space-between; text-align:left; border-radius:6px; margin-bottom:2px;">
          <span><strong>${item.nome}</strong>${item.estado ? `, ${item.estado}` : ""} — ${item.pais}</span>
          <span class="muted" style="font-size:0.74rem;">${item.latitude}, ${item.longitude} · UTC${item.fusoHorario}</span>
        </button>`).join("");

      box.onclick = (e) => {
        const btn = e.target.closest("[data-geo-pick]");
        if (!btn) return;
        const pick = lista[Number(btn.dataset.geoPick)];
        if (!pick) return;
        inpCity.value = pick.label;
        document.getElementById(latInputId).value = pick.latitude;
        document.getElementById(lngInputId).value = pick.longitude;
        document.getElementById(fusoInputId).value = pick.fusoHorario;
        currentTz = pick.timezone;
        local.selectedTz = pick.timezone;
        box.innerHTML = `<div style="padding:6px 10px; font-size:0.78rem; color:var(--success);">✓ Preenchido: ${pick.label} (${pick.latitude}, ${pick.longitude} · UTC${pick.fusoHorario})</div>`;
      };
    };

    inpCity.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(executarBusca, 350);
    });

    btnBuscar.addEventListener("click", executarBusca);

    const onDateOrTimeChange = async () => {
      const dt = document.getElementById(dateInputId)?.value || "";
      const hr = document.getElementById(timeInputId)?.value || "12:00";
      if (!dt || !currentTz) return;
      const novoFuso = await recalcularFusoPorData(currentTz, dt, hr);
      if (novoFuso) document.getElementById(fusoInputId).value = novoFuso;
    };
    document.getElementById(dateInputId)?.addEventListener("change", onDateOrTimeChange);
    document.getElementById(timeInputId)?.addEventListener("change", onDateOrTimeChange);
  }

  /* Injeta autocomplete também no modal padrão (+ Novo / Editar) e o botão no banner do Modo Editor */
  function bootstrapDomHooks(api) {
    local.api = api;

    const modalCity = document.getElementById("campo-cidade");
    if (modalCity && !document.getElementById("modal-geo-results")) {
      const box = document.createElement("div");
      box.id = "modal-geo-results";
      box.className = "hidden";
      box.style.cssText = "margin-top:4px; max-height:170px; overflow-y:auto; border:1px solid var(--border); border-radius:8px; padding:4px; background:var(--bg-elevated);";
      modalCity.insertAdjacentElement("afterend", box);
      attachCityAutocomplete({
        cityInputId: "campo-cidade",
        latInputId: "campo-lat",
        lngInputId: "campo-lng",
        fusoInputId: "campo-fuso",
        dateInputId: "campo-data",
        timeInputId: "campo-hora",
        resultsBoxId: "modal-geo-results"
      });
    }

    const banner = document.getElementById("editor-banner");
    if (banner && !document.getElementById("btn-abrir-gerenciador-mapas")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "btn-abrir-gerenciador-mapas";
      btn.className = "btn btn-sm btn-primary";
      btn.textContent = "🗂 Gerenciar Mapas";
      btn.addEventListener("click", () => api.openManagerTab());
      banner.appendChild(btn);
    }
  }

  function draw() {
    const c = local.container;
    if (!c || !local.api) return;
    const mapas = local.api.getMapas();
    const activeMapa = local.api.getActiveMap();
    const cms = local.api.getCms();

    const mapaEdit = local.editandoId ? mapas.find((m) => m.id === local.editandoId) : null;
    const secoesAtivas = activeMapa ? getSavedSecoes(activeMapa.id) : [];

    c.innerHTML = `
      <div id="gerenciador-root" style="display:contents;">
        <section class="card col-12">
          <div class="card-header">
            <div>
              <span class="kicker">ESTÚDIO EDITORIAL &amp; ACERVO · PÉGASUS</span>
              <h2 class="serif-title">Gerenciador de Mapas, Conteúdo, Textos e Imagens</h2>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-primary" id="gm-btn-novo">+ Adicionar Novo Mapa</button>
              <button type="button" class="btn btn-sm btn-ghost" id="gm-btn-export-backup">⬇ Exportar Backup (.json)</button>
              <label class="btn btn-sm btn-ghost" style="cursor:pointer; margin:0;">
                ⬆ Importar Backup (.json)
                <input type="file" id="gm-inp-import-backup" accept=".json,application/json" style="display:none;" />
              </label>
              <button type="button" class="btn btn-sm btn-ghost" id="gm-btn-voltar">← Voltar ao Mapa</button>
            </div>
          </div>
          <div class="subtabs" style="margin-top:8px;">
            <button type="button" class="btn btn-sm ${local.subTab === "lista" ? "btn-primary" : "btn-ghost"}" data-gm-tab="lista">Mapas Guardados (${mapas.length})</button>
            <button type="button" class="btn btn-sm ${local.subTab === "formulario" ? "btn-primary" : "btn-ghost"}" data-gm-tab="formulario">${mapaEdit ? "Editando Dados" : "Novo Mapa (Auto-Localização)"}</button>
            <button type="button" class="btn btn-sm ${local.subTab === "conteudo" ? "btn-primary" : "btn-ghost"}" data-gm-tab="conteudo">Conteúdo &amp; Seções</button>
            <button type="button" class="btn btn-sm ${local.subTab === "textos" ? "btn-primary" : "btn-ghost"}" data-gm-tab="textos">Textos &amp; Títulos</button>
            <button type="button" class="btn btn-sm ${local.subTab === "imagens" ? "btn-primary" : "btn-ghost"}" data-gm-tab="imagens">Imagens</button>
          </div>
        </section>

        ${local.subTab === "lista" ? `
          <section class="card col-12">
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Nome</th><th>Nascimento</th><th>Município &amp; Coordenadas</th><th>Fuso</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  ${mapas.map((m) => `
                    <tr style="${activeMapa?.id === m.id ? "background:var(--accent-soft);" : ""}">
                      <td><strong>${m.nome}</strong> ${activeMapa?.id === m.id ? `<span class="pill pill-ok">ATIVO</span>` : ""}</td>
                      <td>${m.dataNascimento} ${m.horaNascimento || "(sem hora)"}</td>
                      <td>${m.cidade}<div class="muted" style="font-size:0.74rem;">Lat ${m.latitude} · Lng ${m.longitude}</div></td>
                      <td>UTC${m.fusoHorario}</td>
                      <td style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-sm btn-ghost" data-gm-ativar="${m.id}">Abrir</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-gm-editar="${m.id}">Editar Dados</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-gm-excluir="${m.id}" style="color:var(--danger);">Excluir</button>
                      </td>
                    </tr>`).join("") || `<tr><td colspan="5" class="muted">Nenhum mapa salvo.</td></tr>`}
                </tbody>
              </table>
            </div>
          </section>` : ""}

        ${local.subTab === "formulario" ? `
          <section class="card col-12">
            <div class="card-header">
              <div><span class="kicker">DADOS DA NATIVIDADE · GEOLOCALIZAÇÃO AUTOMÁTICA</span><h2 class="serif-title">${mapaEdit ? `Editar: ${mapaEdit.nome}` : "Cadastrar Novo Mapa"}</h2></div>
            </div>
            <form id="gm-form-mapa" class="form-grid">
              <input type="hidden" id="gm-id" value="${mapaEdit?.id || ""}" />
              <div class="field"><label for="gm-nome">Nome Completo</label><input type="text" id="gm-nome" value="${mapaEdit?.nome || ""}" required /></div>
              <div class="field"><label for="gm-sexo">Sexo</label>
                <select id="gm-sexo">
                  <option value="nao_informado" ${mapaEdit?.sexo === "nao_informado" ? "selected" : ""}>Não informado</option>
                  <option value="masculino" ${mapaEdit?.sexo === "masculino" ? "selected" : ""}>Masculino</option>
                  <option value="feminino" ${mapaEdit?.sexo === "feminino" ? "selected" : ""}>Feminino</option>
                </select>
              </div>
              <div class="field"><label for="gm-data">Data de Nascimento</label><input type="date" id="gm-data" value="${mapaEdit?.dataNascimento || ""}" required /></div>
              <div class="field"><label for="gm-hora">Horário (HH:MM ou HH:MM:SS)</label><input type="text" id="gm-hora" placeholder="09:05:01" value="${mapaEdit?.horaNascimento || ""}" /></div>
              <div class="field field-full">
                <label for="gm-cidade">Município (digite para preencher Latitude, Longitude e Fuso automaticamente)</label>
                <input type="text" id="gm-cidade" autocomplete="off" placeholder="Ex: Belo Horizonte, São João del-Rei, Juiz de Fora..." value="${mapaEdit?.cidade || ""}" required />
                <div id="gm-geo-results" class="hidden" style="margin-top:4px; max-height:190px; overflow-y:auto; border:1px solid var(--border); border-radius:8px; padding:4px; background:var(--bg-elevated);"></div>
              </div>
              <div class="field"><label for="gm-lat">Latitude</label><input type="number" step="0.0001" id="gm-lat" value="${mapaEdit?.latitude ?? -19.9167}" required /></div>
              <div class="field"><label for="gm-lng">Longitude</label><input type="number" step="0.0001" id="gm-lng" value="${mapaEdit?.longitude ?? -43.9345}" required /></div>
              <div class="field"><label for="gm-fuso">Fuso Horário (UTC na data)</label><input type="text" id="gm-fuso" value="${mapaEdit?.fusoHorario || "-03:00"}" required /></div>
              <div class="field"><label for="gm-seita">Seita</label>
                <select id="gm-seita">
                  <option value="auto" ${(mapaEdit?.seitaModo || "auto") === "auto" ? "selected" : ""}>Automática</option>
                  <option value="diurna" ${mapaEdit?.seitaModo === "diurna" ? "selected" : ""}>Forçar Diurna</option>
                  <option value="noturna" ${mapaEdit?.seitaModo === "noturna" ? "selected" : ""}>Forçar Noturna</option>
                </select>
              </div>
              <div class="field field-full"><label for="gm-notas">Notas</label><textarea id="gm-notas" rows="2">${mapaEdit?.notas || ""}</textarea></div>
              <div class="field field-full" style="display:flex; gap:8px;">
                <button type="submit" class="btn btn-primary">Salvar Mapa</button>
                <button type="button" class="btn btn-ghost" data-gm-tab="lista">Cancelar</button>
              </div>
            </form>
          </section>` : ""}

        ${local.subTab === "conteudo" ? `
          <section class="card col-12">
            <div class="card-header">
              <div><span class="kicker">PERSONALIZAÇÃO DO CONTEÚDO GERADO</span><h2 class="serif-title">Capítulos &amp; Filtros — ${activeMapa?.nome || ""}</h2></div>
              <button type="button" class="btn btn-sm btn-primary" id="gm-gerar-pdf-custom">📄 Gerar PDF com Seleção</button>
            </div>
            <p class="muted" style="margin-bottom:10px;">Escolha quais seções entram na visualização e no relatório PDF deste mapa:</p>
            <div class="checks-inline" id="gm-secoes-checks">
              ${CAPITULOS_OPCOES.map((sec) => `
                <label><input type="checkbox" value="${sec.id}" ${secoesAtivas.includes(sec.id) ? "checked" : ""} /> ${sec.label}</label>
              `).join("")}
            </div>
            <div style="margin-top:14px; display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-ghost" id="gm-abrir-filtros">⚙ Filtrar Estrelas Fixas, Partes e Aspectos</button>
            </div>
          </section>` : ""}

        ${local.subTab === "textos" ? `
          <section class="card col-12">
            <div class="card-header">
              <div><span class="kicker">CMS · TEXTOS E TÍTULOS</span><h2 class="serif-title">Editar Títulos Globais &amp; Textos do Mapa</h2></div>
              <button type="button" class="btn btn-sm btn-primary" id="gm-salvar-titulos">Salvar Títulos</button>
            </div>
            <div class="form-grid">
              ${TITULOS_GLOBAIS.map((t) => `
                <div class="field field-full">
                  <label for="gm-txt-${t.key}">${t.label}</label>
                  <input type="text" id="gm-txt-${t.key}" data-gm-title-key="${t.key}" value="${(cms.global?.[t.key] || t.def).replace(/"/g, "&quot;")}" />
                </div>`).join("")}
            </div>
            <p class="muted" style="margin-top:12px;">Para editar parágrafos internos de qualquer capítulo diretamente na página, ative o <strong>Modo Editor</strong> e clique sobre o texto desejado no Mapa Natal.</p>
          </section>` : ""}

        ${local.subTab === "imagens" ? `
          <section class="card col-12">
            <div class="card-header">
              <div><span class="kicker">GALERIA EDITORIAL</span><h2 class="serif-title">Trocar Imagens da Aplicação &amp; Relatório</h2></div>
            </div>
            <div class="qe-grid-2">
              ${IMAGENS_SLOTS.map((slot) => `
                <div class="qe-card">
                  <h4>${slot.label}</h4>
                  ${cms.images?.[slot.key] ? `<img src="${cms.images[slot.key]}" style="max-height:110px; border-radius:8px; margin:8px 0; display:block;" />` : `<p class="muted" style="margin:8px 0;">Usando imagem padrão.</p>`}
                  <input type="file" accept="image/*" data-gm-img-upload="${slot.key}" />
                </div>`).join("")}
            </div>
          </section>` : ""}
      </div>`;

    if (local.subTab === "formulario") {
      attachCityAutocomplete({
        cityInputId: "gm-cidade",
        latInputId: "gm-lat",
        lngInputId: "gm-lng",
        fusoInputId: "gm-fuso",
        dateInputId: "gm-data",
        timeInputId: "gm-hora",
        resultsBoxId: "gm-geo-results"
      });
    }
  }

  function bindOnce() {
    if (local.bound) return;
    local.bound = true;

    document.addEventListener("click", async (e) => {
      if (!e.target.closest("#gerenciador-root")) return;

      const tabBtn = e.target.closest("[data-gm-tab]");
      if (tabBtn) {
        local.subTab = tabBtn.dataset.gmTab;
        if (local.subTab !== "formulario") local.editandoId = null;
        draw();
        return;
      }

      if (e.target.id === "gm-btn-novo") {
        local.editandoId = null;
        local.subTab = "formulario";
        draw();
        return;
      }

      if (e.target.id === "gm-btn-export-backup") {
        if (window.ComplementosUI?.exportarBackupJson) {
          window.ComplementosUI.exportarBackupJson();
        }
        return;
      }

      if (e.target.id === "gm-btn-voltar") {
        local.api.backToNatal();
        return;
      }

      const btnAtivar = e.target.closest("[data-gm-ativar]");
      if (btnAtivar) {
        await local.api.selectMapa(btnAtivar.dataset.gmAtivar);
        local.api.backToNatal();
        return;
      }

      const btnEditar = e.target.closest("[data-gm-editar]");
      if (btnEditar) {
        local.editandoId = btnEditar.dataset.gmEditar;
        local.subTab = "formulario";
        draw();
        return;
      }

      const btnExcluir = e.target.closest("[data-gm-excluir]");
      if (btnExcluir) {
        const id = btnExcluir.dataset.gmExcluir;
        const m = local.api.getMapas().find((x) => x.id === id);
        if (!m || !confirm(`Excluir o mapa "${m.nome}"?`)) return;
        await fetch(`/api/mapas/${id}`, { method: "DELETE" });
        await local.api.reloadMapas();
        draw();
        return;
      }

      if (e.target.id === "gm-abrir-filtros") {
        local.api.openFiltros();
        return;
      }

      if (e.target.id === "gm-gerar-pdf-custom") {
        const active = local.api.getActiveMap();
        if (!active) return;
        const sec = getSavedSecoes(active.id).join(",");
        window.open(`/relatorio/${active.id}?theme=${local.api.getTheme()}&secoes=${encodeURIComponent(sec)}`, "_blank");
        return;
      }

      if (e.target.id === "gm-salvar-titulos") {
        const globalPatch = {};
        document.querySelectorAll("[data-gm-title-key]").forEach((inp) => {
          globalPatch[inp.dataset.gmTitleKey] = inp.value;
        });
        await local.api.saveCmsPatch({ global: globalPatch });
        alert("Títulos salvos com sucesso!");
      }
    });

    document.addEventListener("change", async (e) => {
      if (!e.target.closest("#gerenciador-root")) return;

      if (e.target.closest("#gm-secoes-checks")) {
        const active = local.api.getActiveMap();
        if (!active) return;
        const checked = Array.from(document.querySelectorAll("#gm-secoes-checks input:checked")).map((c) => c.value);
        saveSecoes(active.id, checked);
      }

      const imgKey = e.target.dataset?.gmImgUpload;
      if (imgKey && e.target.files?.[0]) {
        const reader = new FileReader();
        reader.onload = async () => {
          await local.api.saveCmsPatch({ images: { [imgKey]: reader.result } });
          draw();
        };
        reader.readAsDataURL(e.target.files[0]);
      }
    });

    document.addEventListener("submit", async (e) => {
      if (e.target.id !== "gm-form-mapa") return;
      e.preventDefault();
      const id = document.getElementById("gm-id").value;
      const payload = {
        nome: document.getElementById("gm-nome").value,
        sexo: document.getElementById("gm-sexo").value,
        seitaModo: document.getElementById("gm-seita").value,
        dataNascimento: document.getElementById("gm-data").value,
        horaNascimento: document.getElementById("gm-hora").value,
        cidade: document.getElementById("gm-cidade").value,
        latitude: Number(document.getElementById("gm-lat").value),
        longitude: Number(document.getElementById("gm-lng").value),
        fusoHorario: document.getElementById("gm-fuso").value,
        notas: document.getElementById("gm-notas").value
      };
      const res = await fetch(id ? `/api/mapas/${id}` : "/api/mapas", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const salvo = await res.json();
        local.editandoId = null;
        local.subTab = "lista";
        await local.api.reloadMapas(salvo.id);
        draw();
      }
    });
  }

  document.addEventListener("change", (e) => {
    if (e.target?.id === "gm-inp-import-backup") {
      const file = e.target.files?.[0];
      if (file && window.ComplementosUI?.importarBackupJson) {
        window.ComplementosUI.importarBackupJson(file);
      }
    }
  });

  function render(container, api) {
    bindOnce();
    local.container = container;
    local.api = api;
    draw();
  }

  return { render, bootstrapDomHooks };
})();