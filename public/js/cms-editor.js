(() => {
    const state = {
        ativo: false,
        styles: {
            fontHeading: "'Cinzel', Georgia, serif",
            fontBody: "'Lora', Georgia, serif",
            titleScale: "1",
            baseSize: "16px"
        },
        images: {},      // { "/images/capitulos/cap1.png": "/images/uploads/123.png", "brand_logo": "..." }
        htmlBlocks: {}   // { "chave_bloco": "Texto com <b>negrito</b> e <i>itálico</i>" }
    };

    let imagemAlvoAtual = null;

    // 1. Input oculto para selecionar imagem do computador
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";
    document.body.appendChild(fileInput);

    // 2. Barra flutuante do Modo Editor
    const toolbar = document.createElement("div");
    toolbar.id = "cms-rich-toolbar";
    toolbar.style.cssText = `
        position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
        z-index: 9999; display: none; flex-wrap: wrap; align-items: center; gap: 8px;
        background: #181613; color: #f3ead8; border: 1px solid #c9a24b;
        border-radius: 10px; padding: 10px 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.45);
        font-family: 'Inter', sans-serif; font-size: 13px; max-width: 96vw;
    `;

    toolbar.innerHTML = `
        <div style="display:flex; gap:4px; border-right:1px solid #3a3328; padding-right:8px;">
            <button type="button" data-cmd="bold" title="Negrito (Ctrl+B)" style="font-weight:700;">B</button>
            <button type="button" data-cmd="italic" title="Itálico (Ctrl+I)" style="font-style:italic;">I</button>
            <button type="button" data-cmd="underline" title="Sublinhado (Ctrl+U)" style="text-decoration:underline;">U</button>
            <button type="button" data-cmd="foreColor" data-val="#c9a24b" title="Destaque Dourado" style="color:#c9a24b; font-weight:700;">A</button>
            <button type="button" data-cmd="insertUnorderedList" title="Lista">• Lista</button>
            <button type="button" data-cmd="removeFormat" title="Limpar Formatação">Tx</button>
        </div>

        <label style="display:flex; align-items:center; gap:4px;">
            <span>Títulos:</span>
            <select id="cms-sel-font-heading">
                <option value="'Cinzel', Georgia, serif">Cinzel</option>
                <option value="'Cormorant Garamond', Georgia, serif">Cormorant Garamond</option>
                <option value="'Playfair Display', Georgia, serif">Playfair Display</option>
                <option value="'EB Garamond', Georgia, serif">EB Garamond</option>
                <option value="'Inter', sans-serif">Inter</option>
            </select>
        </label>

        <label style="display:flex; align-items:center; gap:4px;">
            <span>Escala Títulos:</span>
            <input type="range" id="cms-range-title-scale" min="0.8" max="1.4" step="0.05" value="1" style="width:75px;">
            <span id="cms-lbl-title-scale">100%</span>
        </label>

        <label style="display:flex; align-items:center; gap:4px; border-left:1px solid #3a3328; padding-left:8px;">
            <span>Texto:</span>
            <select id="cms-sel-font-body">
                <option value="'Lora', Georgia, serif">Lora</option>
                <option value="'EB Garamond', Georgia, serif">EB Garamond</option>
                <option value="'Cormorant Garamond', Georgia, serif">Cormorant Garamond</option>
                <option value="'Inter', sans-serif">Inter</option>
            </select>
            <select id="cms-sel-base-size" title="Tamanho do texto">
                <option value="14px">14px</option>
                <option value="15px">15px</option>
                <option value="16px" selected>16px</option>
                <option value="17px">17px</option>
                <option value="18px">18px</option>
            </select>
        </label>

        <span style="color:#c9a24b; font-size:12px; border-left:1px solid #3a3328; padding-left:8px;">
            Clique em qualquer imagem para trocar
        </span>

        <button type="button" id="cms-btn-salvar-tudo" style="background:#c9a24b; color:#181613; font-weight:700; border:none; border-radius:6px; padding:6px 12px; cursor:pointer;">
            Salvar Alterações
        </button>
    `;

    // Estilo uniforme para os botões da toolbar
    toolbar.querySelectorAll("button[data-cmd]").forEach((btn) => {
        btn.style.cssText += "background:#26221d; color:#f3ead8; border:1px solid #443c30; border-radius:5px; padding:4px 9px; cursor:pointer;";
        // onmousedown com preventDefault evita perder a seleção do texto ao clicar no botão
        btn.addEventListener("mousedown", (e) => {
            e.preventDefault();
            const cmd = btn.dataset.cmd;
            const val = btn.dataset.val || null;
            document.execCommand(cmd, false, val);
        });
    });

    toolbar.querySelectorAll("select").forEach((sel) => {
        sel.style.cssText = "background:#26221d; color:#f3ead8; border:1px solid #443c30; border-radius:5px; padding:4px 6px;";
    });

    document.body.appendChild(toolbar);

    // 3. Aplicar estilos e imagens salvas
    function aplicarEstilos() {
        const root = document.documentElement;
        root.style.setProperty("--cms-font-heading", state.styles.fontHeading);
        root.style.setProperty("--cms-font-body", state.styles.fontBody);
        root.style.setProperty("--cms-title-scale", state.styles.titleScale);
        root.style.setProperty("--cms-base-size", state.styles.baseSize);

        document.getElementById("cms-sel-font-heading").value = state.styles.fontHeading;
        document.getElementById("cms-sel-font-body").value = state.styles.fontBody;
        document.getElementById("cms-range-title-scale").value = state.styles.titleScale;
        document.getElementById("cms-lbl-title-scale").textContent = `${Math.round(Number(state.styles.titleScale) * 100)}%`;
        document.getElementById("cms-sel-base-size").value = state.styles.baseSize;
    }

    function obterChaveImagem(img) {
        if (img.dataset.cmsImg) return img.dataset.cmsImg;
        if (!img.dataset.origSrc) {
            img.dataset.origSrc = new URL(img.src, window.location.origin).pathname;
        }
        return img.dataset.origSrc;
    }

    function aplicarImagensNaPagina() {
        document.querySelectorAll("img").forEach((img) => {
            const chave = obterChaveImagem(img);
            if (state.images[chave] && img.getAttribute("src") !== state.images[chave]) {
                img.src = state.images[chave];
            }
        });
    }

    function aplicarTextosNaPagina() {
        document.querySelectorAll("[data-cms], [data-cms-global]").forEach((el) => {
            const chave = el.dataset.cms || el.dataset.cmsGlobal;
            if (chave && state.htmlBlocks[chave]) {
                el.innerHTML = state.htmlBlocks[chave];
            }
        });
    }

    // 4. Interceptar clique em QUALQUER imagem quando o Modo Editor estiver ligado
    document.addEventListener("click", (e) => {
        if (!state.ativo) return;
        const img = e.target.closest("img");
        if (!img) return;

        e.preventDefault();
        e.stopPropagation();
        imagemAlvoAtual = img;
        fileInput.value = "";
        fileInput.click();
    }, true);

    fileInput.addEventListener("change", async () => {
        if (!fileInput.files.length || !imagemAlvoAtual) return;
        const formData = new FormData();
        formData.append("image", fileInput.files[0]);

        try {
            const resp = await fetch("/api/cms/upload", { method: "POST", body: formData });
            const data = await resp.json();
            if (data.url) {
                const chave = obterChaveImagem(imagemAlvoAtual);
                state.images[chave] = data.url;
                imagemAlvoAtual.src = data.url;
            }
        } catch (err) {
            alert("Erro ao enviar a imagem.");
            console.error(err);
        }
    });

    // 5. Controles de fonte e tamanho em tempo real
    document.getElementById("cms-sel-font-heading").addEventListener("change", (e) => {
        state.styles.fontHeading = e.target.value;
        aplicarEstilos();
    });

    document.getElementById("cms-sel-font-body").addEventListener("change", (e) => {
        state.styles.fontBody = e.target.value;
        aplicarEstilos();
    });

    document.getElementById("cms-range-title-scale").addEventListener("input", (e) => {
        state.styles.titleScale = e.target.value;
        aplicarEstilos();
    });

    document.getElementById("cms-sel-base-size").addEventListener("change", (e) => {
        state.styles.baseSize = e.target.value;
        aplicarEstilos();
    });

    // 6. Alternar Modo Editor (ativa contenteditable nos textos e exibe toolbar)
    function alternarModoEditor(forcarEstado) {
        state.ativo = typeof forcarEstado === "boolean" ? forcarEstado : !state.ativo;
        document.body.classList.toggle("editor-ativo", state.ativo);
        toolbar.style.display = state.ativo ? "flex" : "none";

        // Torna editáveis os blocos do CMS, títulos e parágrafos descritivos
        const editaveis = document.querySelectorAll("[data-cms], [data-cms-global], h1, h2, h3, p, td");
        editaveis.forEach((el) => {
            if (toolbar.contains(el)) return;
            el.contentEditable = state.ativo ? "true" : "false";
        });
    }

    // Conecta automaticamente ao seu botão "Modo Editor" existente
    document.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (btn && btn.textContent.trim().includes("Modo Editor")) {
            alternarModoEditor();
        }
    });

    // 7. Salvar tudo no backend
    document.getElementById("cms-btn-salvar-tudo").addEventListener("click", async () => {
        document.querySelectorAll("[data-cms], [data-cms-global]").forEach((el) => {
            const chave = el.dataset.cms || el.dataset.cmsGlobal;
            if (chave) state.htmlBlocks[chave] = el.innerHTML;
        });

        try {
            await fetch("/api/cms/visual", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    styles: state.styles,
                    images: state.images,
                    htmlBlocks: state.htmlBlocks
                })
            });
            alert("Alterações visuais, fontes e imagens salvas com sucesso!");
        } catch (err) {
            alert("Erro ao salvar alterações.");
            console.error(err);
        }
    });

    // 8. Observa imagens/textos carregados dinamicamente (ex: ao trocar de mapa ou capítulo)
    const observer = new MutationObserver(() => {
        aplicarImagensNaPagina();
        if (state.ativo) {
            document.querySelectorAll("[data-cms], [data-cms-global], h1, h2, h3, p, td").forEach((el) => {
                if (!toolbar.contains(el) && el.contentEditable !== "true") {
                    el.contentEditable = "true";
                }
            });
        }
    });

    // Inicialização ao abrir a página
    window.addEventListener("DOMContentLoaded", async () => {
        try {
            const resp = await fetch("/api/cms/visual");
            const saved = await resp.json();
            if (saved.styles) Object.assign(state.styles, saved.styles);
            if (saved.images) state.images = saved.images;
            if (saved.htmlBlocks) state.htmlBlocks = saved.htmlBlocks;

            aplicarEstilos();
            aplicarImagensNaPagina();
            aplicarTextosNaPagina();
        } catch (e) {
            console.warn("Configuração visual inicial padrão carregada.");
        }

        observer.observe(document.body, { childList: true, subtree: true });
    });

    // Garante o funcionamento dos botões do Sumário e de Ocultar/Exibir
document.addEventListener("click", (e) => {
    // 1. Links ou botões dos capítulos no Sumário (ex: href="#doc-cap8" ou data-target)
    const linkSumario = e.target.closest('a[href^="#doc-"], [data-scroll-target], .toc-link, .sumario-item');
    if (linkSumario) {
        // Se o Modo Editor estiver ativo, não faz o scroll para permitir editar o texto do link
        if (document.body.classList.contains("editor-ativo")) return;

        const seletor = linkSumario.getAttribute("href") || linkSumario.dataset.scrollTarget;
        if (seletor && seletor.startsWith("#")) {
            const destino = document.querySelector(seletor);
            if (destino) {
                e.preventDefault();
                destino.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", seletor);
            }
        }
        return;
    }
});
})();