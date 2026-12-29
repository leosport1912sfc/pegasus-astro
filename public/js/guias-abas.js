window.GuiasAbasUI = (() => {
    const GUIAS = {
        natal: {
            kicker: "GUIA DE LEITURA · MAWĀLĪD (AL-BĪRŪNĪ · ABŪ MAʿSHAR · AL-KHAYYĀṬ · IBN EZRA)",
            titulo: "Como Ler e Aproveitar o Mapa Natal Completo",
            finalidade:
                "O Mapa Natal (Mawālīd) estabelece a promessa radical da natividade: temperamento humoral, força essencial e acidental dos sete planetas clássicos, governança das doze casas, estrelas fixas, Partes Árabes e emissores físicos das 28 Mansões Lunares.",
            metodos:
                "Combina Signos Inteiros (regências, tópicos das casas e profecções) com Alcabitius Semi-Arco e Regra dos 5° (angularidade real e força acidental), orbes por mediedades (jirm · Al-Bīrūnī §492), Almuten Figuris sobre os cinco lugares hilegíacos (Ibn Ezra), Cadeia de Dispositores, Doriforia e ótica física de Al-Kindī (De Radiis).",
            passoAPasso:
                "1) Ative '◫ Roda Fixa: ON' no desktop (ou '⊞ Cartões' no celular) para manter a Roda e os 6 KPIs sempre visíveis. 2) Leia na ordem: Pilares Estruturais (Cap. 1) → Planetas (Caps. 2–4) → Dignidades, Casas e Partes (Cap. 5) → Aspectos e Recepção (Cap. 6) → Áreas da Vida e Cap. 9. 3) Ajuste estrelas, partes e orbes em '⚙ Filtros' e use '✎ Modo Editor' para personalizar textos ou imagens antes de exportar o PDF.",
            comoInterpretar:
                "Avalie sempre a dupla camada Essencial × Acidental: dignidade essencial mostra a qualidade natural do planeta (domicílio/exaltação vs. peregrino/queda), enquanto a dignidade acidental (Alcabitius, Hayz, seita e movimento) indica a capacidade prática de agir e gerar resultados visíveis.",
            sinteseLeitor:
                "Tudo o que aparece nas abas de Previsões, Relacionamentos, Carreira e Vitalidade só se concretiza na medida em que encontra raiz aqui no Mapa Natal."
        },
        hoje: {
            kicker: "GUIA DE LEITURA · AL-ʿUBŪR WA-L-SĀʿĀT (AL-BĪRŪNĪ · SAHL IBN BISHR · ABŪ MAʿSHAR)",
            titulo: "Como Usar o Céu de Hoje, Horas Planetárias e Trânsitos",
            finalidade:
                "Acompanhar o clima celeste em tempo real cruzado com a sua natividade: Hora Planetária vigente, fase e velocidade da Lua, Mansão Lunar do dia, 6 Áreas da Vida e trânsitos ativos com foco nos Cronocratores do ano.",
            metodos:
                "Calcula as 24 horas planetárias desiguais locais (do nascer ao pôr do Sol), audita o estado da Lua (Void of Course, Via Combusta, al-Muḥāq), aplica filtro de Cronocratores (orbe estreito ≤ 2°–3°) e monitora ingressos sazonais e retrogradações no Calendário Anual Mundano.",
            passoAPasso:
                "1) Consulte a Hora Planetária ativa e a Síntese de Hoje no topo. 2) Use os controles da Roda Dupla (15 min a 30 dias) para simular qualquer data/horário. 3) Clique nos cartões das 6 Áreas, Trânsitos ou Estrelas Fixas para abrir a análise detalhada. 4) Exporte a agenda (.ics) em '📅 Dia & Semana' ou gere o relatório em PDF deste dia.",
            comoInterpretar:
                "Priorize trânsitos aplicativos (orbe diminuindo) e aqueles que ativam os Senhores do Tempo do ano (Senhor da Profecção ou regente da Firdaria). Evite iniciar ações decisivas quando a Lua estiver Fora de Curso ou na Via Combusta.",
            sinteseLeitor:
                "Use esta aba como painel diário: confira o tom do dia em 30 segundos e, quando precisar escolher o melhor horário de uma semana ou mês, avance para Eleições Astrológicas."
        },
        eleicoes: {
            kicker: "GUIA COMPLETO · AL-IKHTIYĀRĀT (DOROTEU · SAHL IBN BISHR · MĀSHĀʾALLĀH · IBN EZRA)",
            titulo: "Doutrina, Cálculo e Interpretação das Eleições Astrológicas",
            finalidade:
                "A Astrologia Eletiva (al-Ikhtiyārāt) escolhe o instante mais fértil para dar início a um empreendimento — abrir negócio, assinar contrato, marcar noivado ou casamento, iniciar viagem ou propor acordo. Na visão clássica, o mapa do início carrega a semente do desfecho e opera sempre em harmonia com o Mapa Natal.",
            metodos:
                "Cruza seis critérios tradicionais: (1) força do Ascendente e de seu regente (quem age), (2) dignidade e recepção da casa do assunto e de seu regente (o resultado), (3) estado da Lua — livre de curso vazio, fora da Via Combusta e aplicando aspecto benéfico ao significador, (4) concordância da Mansão Lunar (28 Manāzil al-Qamar) com o objetivo, (5) Hora Planetária e anjo regente, e (6) ponte com o Mapa Natal (Ṣilat bi-Kharīṭatik).",
            passoAPasso:
                "1) Escolha a sub-aba: Acontecimentos (16 propósitos), Planetas (cruzamento exato em ASC/MC), Estrelas Fixas (35 estrelas clássicas) ou Ponto do Destino. 2) Defina o intervalo (1 a 6 meses) e a ordenação. 3) Clique no resultado para abrir a Roda Dupla (Natal × Eleição), correspondências, Kamea e agenda (.ics), ou use o Auditor Semáforo abaixo para testar uma data já marcada.",
            comoInterpretar:
                "Priorize janelas acima de 75–80% sem impedimentos lunares. Observe o diálogo entre o Senhor da Casa 1 (você) e o Senhor da Casa 7 ou do assunto (a outra parte): aplicações harmônicas ou com recepção mútua garantem cooperação.",
            sinteseLeitor:
                "Leitura sequencial recomendada: primeiro valide o momento geral do ano em Previsões Astrológicas; depois selecione aqui a janela eletiva de maior pontuação dentro do mês favorável."
        },
        previsoes: {
            kicker: "GUIA COMPLETO · TAḤĀWĪL SINĪ AL-MAWĀLĪD (PTOLOMEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ)",
            titulo: "Doutrina, Relógios Temporais e Interpretação das Previsões Astrológicas",
            finalidade:
                "Os relógios preditivos clássicos organizam o tempo em camadas hierárquicas (Senhores do Tempo / Chronocrators): distinguem capítulos de décadas (macro), anos decisivos (meso) e meses ou semanas de concretização prática (micro).",
            metodos:
                "Integra Firdaria e Subfirdarias (75 anos, com seletor Abū Maʿshar × Bonatti), Direções Primárias no Equador Celeste (Tasyīr · Chave de Naibod) e Divisor (al-Qāsim), Profecções Anuais/Mensais, Revolução Solar com sobreposições natais, Revolução Lunar Mensal (al-Taḥwīl al-Shahrī), Liberação Zodiacal (L1–L3), Decênios e Eclipses.",
            passoAPasso:
                "1) Selecione qualquer data passada ou futura no topo (−5a, −1a, data exata, +1a, +5a). 2) Comece pela 'Síntese Integrada (Regra da Repetição)' para ver quais planetas e casas se repetem em mais de um relógio. 3) Navegue pelas 4 sub-abas sem duplicação (Visão Geral, Anual & Mensal, Grandes Ciclos e Direções & Lotes). 4) Exporte o Boletim Preditivo em PDF para arquivar o estudo.",
            comoInterpretar:
                "Aplique a Regra da Repetição clássica: um evento marcante exige promessa natal + convergência de dois ou mais relógios (Firdaria/Liberação Zodiacal ou Direção Primária abrindo o capítulo, Profecção + Revolução Solar ativando o ano, e Revolução Lunar/Trânsitos disparando o mês).",
            sinteseLeitor:
                "Leia a página como um funil: Macro (Firdaria / ZR) → Meso (Profecção Anual + Revolução Solar + Direções) → Micro (Revolução Lunar + 12 Meses)."
        },
        talismas: {
            kicker: "GUIA COMPLETO · AL-ṬILASMĀT (GHĀYAT AL-ḤAKĪM / PICATRIX · THĀBIT IBN QURRA · AL-KINDĪ)",
            titulo: "Doutrina, Critérios Rigorosos e Uso da Arte Eletiva dos Talismãs",
            finalidade:
                "Localizar instantes celestes de alta pureza astronômica e essencial para confecção ou consagração de selos, imagens, preces ou quadrados mágicos (al-Wafq / Kameas) ligados aos sete planetas clássicos, às 15 Estrelas Behenianas ou às 28 Mansões Lunares.",
            metodos:
                "Exige critérios estritos: em Alcabitius com Regra dos 5° (proibindo Casas 6, 8 e 12), verifica dignidade essencial, angularidade, movimento direto, ausência de combustão, ausência de Graus de Poço (al-Ḥufar), Via Combusta e Lua Fora de Curso, além da elegibilidade natal (bloqueando talismãs permanentes sob maléficos ou retrógrados).",
            passoAPasso:
                "1) Alterne entre Talismãs Planetários, Estrelas Fixas Behenianas e 28 Mansões Lunares. 2) Use a Roda em Tempo Real das 28 Mansões para navegar pelo céu e o Validador Manual para testar qualquer data. 3) Personalize o pedido na Prece Dinâmica e use '💾 Salvar Card' ou '📥 Agenda (.ics)' para guardar a ficha completa da janela.",
            comoInterpretar:
                "O selo '✓ Apto Talismã' indica cumprimento cumulativo das exigências do Picatrix e de Thābit ibn Qurra. Quando aparece 'Bom para Eleição / Prece', o instante continua útil para prece ou suporte temporário em papel, mas não para gravação permanente em metal.",
            sinteseLeitor:
                "Combine três elementos ao escolher um momento: o objetivo do planeta/estrela/mansão, a ausência de impedimentos fatais e as correspondências tradicionais (al-Munāsabāt)."
        },
        retificacao: {
            kicker: "GUIA COMPLETO · TAṢḤĪḤ AL-ṬĀLIʿ (PTOLOMEU · HERMES · VALENS · IBN EZRA · BONATTI)",
            titulo: "Passo a Passo, Métodos e Interpretação da Retificação do Mapa Natal",
            finalidade:
                "Determinar ou refinar ao minuto e segundo o horário real de nascimento (Ascendente e Meio do Céu), corrigindo arredondamentos de certidão hospitalar ou descobrindo o signo ascendente quando o horário é incerto.",
            metodos:
                "Reúne duas frentes complementares: (A) Nimūdhārāt — Animodar de Ptolomeu (Almuten da Sizígia Pré-Natal nos ângulos), Trutina de Hermes (Tipos A, B, C e D) e Hora Planetária de Bonatti; (B) Accidentia Nati — Engenharia Reversa por OA/OD/RA, calibração pela Chave de Naibod (0,985647°/ano), Profecções, Revoluções Solares, Firdaria, Liberação Zodiacal e Zoom de Precisão em Segundos (±2 min, passo de 5s).",
            passoAPasso:
                "1) Salve de 4 a 8 marcos biográficos datados e inequívocos no Diário Biográfico (casamento, posse, mudança, cirurgia, formatura). 2) Escolha o escopo de varredura e ajuste os pesos e a chave (Ptolomeu/Naibod). 3) Compare os horários candidatos lado a lado e refine no Zoom em Segundos antes de clicar em 'Aplicar ao Mapa'.",
            comoInterpretar:
                "Trabalhe do macro para o micro: confirme primeiro a Seita pela Firdaria e Liberação Zodiacal; trave o Signo Ascendente pelas Profecções e Revoluções Solares; por fim, ajuste o grau exato (1° ≈ 4 min) pelos picos das Direções Primárias e convergência com Animodar e Trutina.",
            sinteseLeitor:
                "O horário mais confiável não é o que acerta apenas um evento isolado, mas o que sustenta consenso consistente em todos os seus marcos biográficos de peso máximo."
        },
        vitalidade: {
            kicker: "GUIA COMPLETO · TASYĪR MEDIEVAL · APHESIS DE VALENS · MEDICINA HUMORAL (AL-MIZĀJ)",
            titulo: "Como Ler Tasyīr Medieval, Aphesis de Valens e Medicina Astrológica Humoral",
            finalidade:
                "Reunir os 3 pilares clássicos da vitalidade e longevidade — rigor árabe-medieval, cronocratores helenísticos de Vettius Valens e medicina humoral de Galeno/Ibn Sīnā — com estimativas claras por método e exportação integral dos 3 subgrupos em PDF.",
            metodos:
                "(1) Tasyīr Medieval: Hyleg em Alcabitius, Alcocoden (anos base + modificadores), Divisor (al-Qāsim), Anareta, 4 Lotes de Vitalidade, Direções Primárias (Plácido/Naibod) com Intercepção Benéfica e Estrelas Fixas Dirigidas com precessão natal; (2) Aphesis de Valens: idade máxima pelo Livro III.14K, Seita & Fortuna Corporal, 3 Fases de Triplicidade, Liberação Zodiacal da Fortuna (L1/L2), Termos Egípcios por Ascensão Oblíqua local, Radar de Crises 7º/9º + Climatéricos, Linha do Tempo 0–90a e Radar Mensal diário; (3) Medicina Humoral: Al-Mizāj, Mapa Preventivo do Organismo e 6 Coisas Não-Naturais.",
            passoAPasso:
                "1) Leia os 4 cards executivos no topo e observe a Idade Máxima Estimada em cada sub-aba. 2) Comece em '1. Tasyīr Medieval' para auditar Hyleg, Alcocoden, Arcos Equatoriais e Estrelas Fixas. 3) Em '2. Aphesis de Valens', cruze os Termos Egípcios, o Radar 7º/9º e salte de qualquer ano da Linha do Tempo para o Radar Mensal. 4) Em '3. Medicina Humoral', aplique as 6 Coisas Não-Naturais. 5) Clique em '🖨 Exportar PDF' para gerar o relatório completo com os 3 subgrupos.",
            comoInterpretar:
                "Pela Regra da Repetição, nenhuma técnica isolada define o destino: observe onde Alcocoden, arcos anaretas do Tasyīr, crises do 7º/9º de Valens e Estrelas Fixas convergem, e use o protocolo humoral para fortalecer o organismo.",
            sinteseLeitor:
                "Cruze os anos de convergência entre Tasyīr e Valens com o Radar Mensal diário para planejar check-ups, descanso e manejo preventivo com antecedência."
        },
        relacionamentos: {
            kicker: "GUIA COMPLETO · SINCRONIA & AL-MUWĀFAQA (DOROTEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ · IBN EZRA)",
            titulo: "Sincronia Temporal, Direções no Tempo para Romance e Teste de Vínculo",
            finalidade:
                "Analisa a sincronia temporal para romance (1 Mapa ou Comparativo A × B) e a compatibilidade estrutural entre duas pessoas pelo método clássico de al-Muwāfaqa.",
            metodos:
                "Reúne duas frentes dedicadas: (1) Direções no Tempo para Romance (Profecção dos 3 Lotes, Valens Casa 7, Tasyīr por OA, Liberação Zodiacal de Eros L1–L3 e Revolução Solar); (2) Teste de Vínculo com Termômetro 0–100%, Sinastria pelos 4 Pilares Clássicos, Revolução Solar Comparada do Casal e Calendário de Convergência (Profecções Diárias de 60h).",
            passoAPasso:
                "1) Use 'Direções no Tempo para Romance' para acompanhar as ativações cronocratoras de 1 ou 2 mapas. 2) Em 'Comparar Dois Mapas (Teste de Vínculo)', avalie a compatibilidade estrutural e a convergência mensal. 3) Para estudar a promessa afetiva individual completa, acesse a aba dedicada Parcerias.",
            comoInterpretar:
                "Na sinastria, as janelas mais concretas surgem quando ambos os mapas ativam simultaneamente os lotes ou regentes da Casa 7 e de Vênus.",
            sinteseLeitor:
                "Sequência ideal de estudo: aba Parcerias (estrutura natal individual) → aba Sincronia (Direções no Tempo e Teste de Vínculo A × B com Dossiê em PDF)."
        },
        carreira: {
            kicker: "GUIA COMPLETO · AL-ʿAMAL WA-L-MĀL (PTOLOMEU · DOROTEU · ABŪ MAʿSHAR · AL-BĪRŪNĪ)",
            titulo: "Como Ler o Senhor da Ação, Doriforia, Vocação e Ciclos de Riqueza",
            finalidade:
                "Identificar a vocação natural, a capacidade de liderança e projeção pública, o estilo de geração de renda e as melhores janelas dos próximos 12 meses para decisões profissionais, concursos e finanças.",
            metodos:
                "Calcula o Senhor da Ação (Ṣāḥib al-ʿAmal) avaliando Mercúrio, Vênus e Marte orientais/angulares em Alcabitius e conectados ao Lote do Espírito, soma o Almuten do Meio do Céu, Doriforia (Escolta Solar e Lunar), Triplicidades de Doroteu para as Casas 2 e 10 (fases da vida), 4 Lotes de Carreira/Riqueza (Fortuna, Espírito, Aquisição e Vitória) e Liberação Zodiacal do Espírito.",
            passoAPasso:
                "1) Leia no topo o Senhor da Ação, a Doriforia e os guias expansíveis. 2) Compare as Triplicidades das Casas 10 e 2 e a leitura personalizada dos 4 Lotes. 3) Acompanhe a Liberação Zodiacal do Espírito (L1/L2) e navegue na Linha do Tempo Anual (18–75 anos) para saltar direto ao Radar de 12 Meses (varredura diária com ★ Gatilho Forte). 4) Clique em '🖨 Exportar PDF' para baixar o dossiê de Carreira e Riqueza.",
            comoInterpretar:
                "O Lote do Espírito mostra o que você inicia por escolha e vocação; o Lote da Fortuna e o Lote da Aquisição (Sahm al-Māl) mostram por onde o retorno financeiro se concretiza; o Lote da Vitória (Sahm al-Ghalaba) sinaliza aprovações e êxito em disputas.",
            sinteseLeitor:
                "Quando o Radar 12 Meses destacar meses favoráveis, cruze a semana escolhida com a aba Eleições Astrológicas para definir o dia e a hora exatos de entrevistas, lançamentos ou assinaturas."
        },
        parcerias: {
            kicker: "GUIA COMPLETO · AL-TAZWĪJ WA-L-MAḤABBA (PTOLOMEU · DOROTEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ)",
            titulo: "Como Ler o Senhor da União, Perfis de Parceria, Lotes e Ciclos Afetivos",
            finalidade:
                "Mapeia a promessa afetiva e conjugal individual: quem comanda o eixo de parcerias no mapa, quais dinâmicas e ambientes favorecem encontros duradouros, a evolução por fases da vida e as melhores janelas anuais e diárias.",
            metodos:
                "Integra o Senhor da União (Regente C7, Vênus e Co-significador por Sexo em Alcabitius + SI), Descendente & Almuten C7, Ressonâncias Ocultas (Recepção, Dodecatemórias, Antíscia e Estrelas Partís), Matriz de 6 Perfis de Parceria, Triplicidades de Doroteu (Casa 7 e Casa 5), 6 Lotes Relacionais (regra de dois eixos), Liberação Zodiacal de Eros (L1/L2), Linha do Tempo Anual (18–75 anos) e Radar Afetivo de 12 Meses (varredura diária).",
            passoAPasso:
                "1) Leia no topo o Senhor da União, o Descendente/Almuten e as Ressonâncias Ocultas. 2) Confira os 3 Perfis de Parceria compatíveis, as Triplicidades das Casas 7 e 5 e os 6 Lotes Relacionais. 3) Navegue na Liberação Zodiacal de Eros e na Linha do Tempo Anual (18–75 anos) para saltar direto ao Radar Diário de 12 Meses. 4) Clique em '🖨 Exportar PDF' para baixar o Dossiê de Parcerias.",
            comoInterpretar:
                "Os Lotes de Casamento (Árabe, Valens e Hermes) mostram estrutura e formalização; Eros, Amor e Prazer e União/Encontro indicam química, namoro e o momento da aproximação. Priorize no Radar os itens marcados com ★ Gatilho Forte e Cronocrator.",
            sinteseLeitor:
                "Quando o Radar 12 Meses destacar janelas favoráveis, use a aba Eleições Astrológicas para escolher o melhor dia e hora para encontros ou conversas importantes, e a aba Sincronia para comparar dois mapas."
        }
    };

    function escapeHtml(str = "") {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function buildGuideHTML(tabKey, options = {}) {
        const g = GUIAS[tabKey];
        if (!g) return "";
        const pdfBtn = options.pdfTarget
            ? `<button type="button" class="btn btn-sm btn-ghost btn-export-module-pdf" data-pdf-tab="${escapeHtml(tabKey)}" data-pdf-target="${escapeHtml(options.pdfTarget)}" data-pdf-title="${escapeHtml(options.pdfTitle || g.titulo)}" title="Gerar versão editorial imprimível em PDF deste módulo">🖨 Exportar PDF do Módulo</button>`
            : "";

        return `
      <section class="card col-12 guide-accordion-card">
        <div class="guide-accordion-topbar">
          <details class="guide-accordion-details">
            <summary class="guide-accordion-summary">
              <span class="guide-accordion-title">
                <span class="kicker" style="display:block; margin-bottom:2px;">${g.kicker}</span>
                <strong>📖 ${g.titulo}</strong>
              </span>
              <span class="pill">Como usar ▾</span>
            </summary>
            <div class="guide-accordion-body">
              <div class="qe-grid-2">
                <div class="qe-card guide-step-card">
                  <span class="kicker">1. FINALIDADE &amp; ESCOPO</span>
                  <p>${g.finalidade}</p>
                </div>
                <div class="qe-card guide-step-card">
                  <span class="kicker">2. MÉTODOS &amp; FONTES CLÁSSICAS</span>
                  <p>${g.metodos}</p>
                </div>
                <div class="qe-card guide-step-card">
                  <span class="kicker">3. PASSO A PASSO DE USO</span>
                  <p>${g.passoAPasso}</p>
                </div>
                <div class="qe-card guide-step-card">
                  <span class="kicker">4. COMO INTERPRETAR</span>
                  <p>${g.comoInterpretar}</p>
                </div>
              </div>
              <div class="guide-note" style="margin-top:10px; margin-bottom:0; color:var(--text-primary);">
                <strong>Diretriz para o leitor:</strong> ${g.sinteseLeitor}
              </div>
            </div>
          </details>
          ${pdfBtn ? `<div class="guide-accordion-actions">${pdfBtn}</div>` : ""}
        </div>
      </section>`;
    }

    function exportModulePDF(tabKey, title, targetSelector) {
        const sourceEl = document.querySelector(targetSelector || "#main-content");
        if (!sourceEl) return;

        const clone = sourceEl.cloneNode(true);

        // 1. Remove controles interativos, formulários de busca e elementos de navegação
        clone.querySelectorAll(
            "button, input, select, textarea, form, .form-grid, .checks-inline, .guide-accordion-card, .tab-hero-banner-card, .subtabs, .vit-subtab-bar, .biwheel-control-bar, .wheel-control-panel, .pegasus-wheel-sidebar, .btn-export-module-pdf, #tal-alvos-quickbar, #tal-kameas-rapidas"
        ).forEach((el) => el.remove());

        // Garante que TODOS os subgrupos de Vitalidade (Tasyīr, Valens e Medicina Humoral) saiam no PDF
        clone.querySelectorAll(".vit-subtab-panel").forEach((panel) => {
            panel.classList.remove("vit-panel-hidden");
            panel.style.display = "block";
        });
        clone.querySelectorAll(".vit-pdf-subgroup-divider").forEach((div) => {
            div.style.display = "block";
        });

        // Remove labels órfãos que ficaram fora de .form-grid
        clone.querySelectorAll("label").forEach((lbl) => {
            if (!lbl.querySelector("table, p, div")) lbl.remove();
        });

        // Expande todos os <details> para o relatório impresso sair completo
        clone.querySelectorAll("details").forEach((d) => d.setAttribute("open", "open"));

        // Remove max-height de listas com scroll para mostrar todas as linhas no PDF
        clone.querySelectorAll(".card-scroll, .table-wrap, .vit-list-scroll").forEach((el) => {
            el.style.maxHeight = "none";
            el.style.overflow = "visible";
        });

        // Remove cards/seções que ficaram vazios ou só com avisos de "clique em buscar"
        const emptyHints = [
            "selecione os filtros acima e clique em",
            "configure o propósito e o intervalo acima",
            "configure os filtros acima e clique em",
            "clique em buscar trânsitos ao vértice",
            "escolha um planeta e uma data/hora candidata"
        ];
        clone.querySelectorAll("section, .card").forEach((sec) => {
            const rawTxt = (sec.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (!rawTxt || rawTxt.length < 18) {
                sec.remove();
                return;
            }
            if (emptyHints.some((h) => rawTxt.includes(h)) && !sec.querySelector("table, svg, .election-card, .kamea-grid")) {
                sec.remove();
            }
        });

        // Marca cards extensos para permitir fluxo entre páginas (evita buracos gigantes)
        // e protege tabelas curtas (<= 8 linhas) contra quebra ao meio
        clone.querySelectorAll(".card, .doc-section").forEach((card) => {
            const rows = card.querySelectorAll("tr, .aspect-row, .interp-item").length;
            const txtLen = (card.textContent || "").length;
            if (rows > 7 || txtLen > 1400) {
                card.classList.add("allow-flow");
            }
        });
        clone.querySelectorAll(".table-wrap, table.data-table").forEach((tbl) => {
            const trCount = tbl.querySelectorAll("tbody tr").length;
            if (trCount > 0 && trCount <= 8) {
                tbl.classList.add("keep-table");
            }
        });

        const mapaMeta = document.getElementById("active-map-meta")?.textContent || "";
        const selOpt = document.getElementById("select-mapa-ativo")?.selectedOptions?.[0]?.textContent || "Mapa Ativo";
        const PDF_THEMES = {
    light: {
      isDark: false, bgSolid: "#efe5cc", bgViewport: "#dfd2b2",
      cardBg: "rgba(252, 249, 242, 0.94)", elevBg: "rgba(236, 226, 200, 0.78)",
      blockBg: "rgba(255, 250, 238, 0.72)", monthBg: "rgba(252, 249, 242, 0.94)",
      textPrimary: "#241d15", textMuted: "#5e4e39",
      accent: "#a2711f", accentStrong: "#6e480c", accentSoft: "rgba(156, 108, 28, 0.12)",
      pageNumColor: "#7d5313", pageBorderScreen: "rgba(154, 114, 46, 0.48)",
      cronoTagColor: "#8b5e2b", zebraBg: "rgba(154, 114, 46, 0.045)",
      thBg: "rgba(154, 114, 46, 0.13)", tableBorder: "rgba(154, 114, 46, 0.30)",
      monthBorder: "#d5c5a3", monthHeadBorder: "#e3d6bc", monthDash: "#dfd1b6",
      okCol: "#186b3b", warnCol: "#ad2820",
      starStroke: "%239a722e", starDot: "%237d5313"
    },
    dark: {
      isDark: true, bgSolid: "#1b2538", bgViewport: "#121a29",
      cardBg: "rgba(33, 46, 70, 0.92)", elevBg: "rgba(42, 58, 86, 0.88)",
      blockBg: "rgba(33, 46, 70, 0.60)", monthBg: "rgba(25, 43, 72, 0.88)",
      textPrimary: "#f2ede2", textMuted: "#bcc8dc",
      accent: "#d4a64e", accentStrong: "#f0d58e", accentSoft: "rgba(212, 166, 78, 0.16)",
      pageNumColor: "#e2b85c", pageBorderScreen: "rgba(226, 178, 86, 0.52)",
      cronoTagColor: "#e8c16d", zebraBg: "rgba(255, 255, 255, 0.03)",
      thBg: "rgba(226, 178, 86, 0.14)", tableBorder: "rgba(226, 178, 86, 0.25)",
      monthBorder: "rgba(226, 178, 86, 0.28)", monthHeadBorder: "rgba(226, 178, 86, 0.22)", monthDash: "rgba(226, 178, 86, 0.24)",
      okCol: "#45dfa8", warnCol: "#f87878",
      starStroke: "%23e2b85c", starDot: "%23fff6e0"
    },
    obsidian: {
      isDark: true, bgSolid: "#090c12", bgViewport: "#05070a",
      cardBg: "rgba(16, 20, 30, 0.95)", elevBg: "rgba(22, 28, 42, 0.92)",
      blockBg: "rgba(18, 23, 34, 0.72)", monthBg: "rgba(16, 21, 32, 0.92)",
      textPrimary: "#f6f2e9", textMuted: "#a8b1c4",
      accent: "#e0a82e", accentStrong: "#f8d47a", accentSoft: "rgba(224, 168, 46, 0.17)",
      pageNumColor: "#f8d47a", pageBorderScreen: "rgba(224, 168, 46, 0.56)",
      cronoTagColor: "#f5cc6c", zebraBg: "rgba(255, 255, 255, 0.025)",
      thBg: "rgba(224, 168, 46, 0.15)", tableBorder: "rgba(224, 168, 46, 0.26)",
      monthBorder: "rgba(224, 168, 46, 0.30)", monthHeadBorder: "rgba(224, 168, 46, 0.24)", monthDash: "rgba(224, 168, 46, 0.25)",
      okCol: "#4cc38a", warnCol: "#f07167",
      starStroke: "%23f5d487", starDot: "%23fff6e0"
    },
    emerald: {
      isDark: true, bgSolid: "#071a17", bgViewport: "#04110f",
      cardBg: "rgba(12, 38, 33, 0.94)", elevBg: "rgba(17, 50, 44, 0.92)",
      blockBg: "rgba(13, 40, 35, 0.68)", monthBg: "rgba(12, 36, 31, 0.90)",
      textPrimary: "#f2f6f3", textMuted: "#9ec0b7",
      accent: "#d8b46a", accentStrong: "#f2d99d", accentSoft: "rgba(216, 180, 106, 0.18)",
      pageNumColor: "#f2d99d", pageBorderScreen: "rgba(216, 180, 106, 0.54)",
      cronoTagColor: "#ead092", zebraBg: "rgba(158, 230, 207, 0.035)",
      thBg: "rgba(216, 180, 106, 0.15)", tableBorder: "rgba(216, 180, 106, 0.26)",
      monthBorder: "rgba(216, 180, 106, 0.30)", monthHeadBorder: "rgba(216, 180, 106, 0.24)", monthDash: "rgba(216, 180, 106, 0.25)",
      okCol: "#52d19a", warnCol: "#ec776b",
      starStroke: "%239ee6cf", starDot: "%23f2d99d"
    },
    twilight: {
      isDark: true, bgSolid: "#120d24", bgViewport: "#0b0817",
      cardBg: "rgba(30, 23, 56, 0.94)", elevBg: "rgba(40, 31, 74, 0.92)",
      blockBg: "rgba(32, 24, 60, 0.68)", monthBg: "rgba(27, 21, 52, 0.90)",
      textPrimary: "#f5f2ff", textMuted: "#bab2da",
      accent: "#d9a86c", accentStrong: "#f3d2a4", accentSoft: "rgba(196, 181, 253, 0.18)",
      pageNumColor: "#f3d2a4", pageBorderScreen: "rgba(196, 181, 253, 0.52)",
      cronoTagColor: "#e6c3ff", zebraBg: "rgba(196, 181, 253, 0.04)",
      thBg: "rgba(196, 181, 253, 0.15)", tableBorder: "rgba(196, 181, 253, 0.26)",
      monthBorder: "rgba(196, 181, 253, 0.30)", monthHeadBorder: "rgba(196, 181, 253, 0.24)", monthDash: "rgba(196, 181, 253, 0.25)",
      okCol: "#5cd4a2", warnCol: "#f27b7b",
      starStroke: "%23dcd2ff", starDot: "%23f3d2a4"
    }
  };
        const rawTheme = document.documentElement.getAttribute("data-theme") || "light";
        const theme = PDF_THEMES[rawTheme] ? rawTheme : "light";
        const tp = PDF_THEMES[theme];
        const isDark = tp.isDark;

        const bgSolid = tp.bgSolid;
        const cardBg = tp.cardBg;
        const elevBg = tp.elevBg;
        const textCol = tp.textPrimary;
        const mutedCol = tp.textMuted;
        const accent = tp.accent;
        const accentStrong = tp.accentStrong;
        const borderCol = tp.tableBorder;
        const pageNumColor = tp.pageNumColor;
        const okCol = tp.okCol;
        const warnCol = tp.warnCol;
        const zebraBg = tp.zebraBg;
        const thBg = tp.thBg;

        const starStroke = tp.starStroke;
        const starDot = tp.starDot;
        const starBgSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none'%3E%3Cpath d='M24 18 L25.2 21.8 L29 23 L25.2 24.2 L24 28 L22.8 24.2 L19 23 L22.8 21.8 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.18" : "0.13"}'/%3E%3Cpath d='M92 78 L93 81 L96 82 L93 83 L92 86 L91 83 L88 82 L91 81 Z' fill='${starStroke}' fill-opacity='${isDark ? "0.15" : "0.11"}'/%3E%3Ccircle cx='68' cy='28' r='1.1' fill='${starDot}' fill-opacity='${isDark ? "0.18" : "0.12"}'/%3E%3Ccircle cx='18' cy='88' r='1.0' fill='${starDot}' fill-opacity='${isDark ? "0.14" : "0.10"}'/%3E%3C/g%3E%3C/svg%3E")`;

        const coverArtMap = {
            hoje: "/images/capitulos/hoje.jpg",
            eleicoes: "/images/capitulos/eleicoes.jpg",
            talismas: "/images/capitulos/talismas.jpg",
            retificacao: "/images/capitulos/retificacao.jpg",
            vitalidade: "/images/capitulos/vitalidade.jpg",
            carreira: "/images/capitulos/carreira.jpg",
            parcerias: "/images/capitulos/relacionamentos.jpg"
        };
        const coverArt = coverArtMap[tabKey] || "/images/capitulos/capa.jpg";

        const html = `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pégasus — ${escapeHtml(title)} (${escapeHtml(selOpt)})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Inter:wght@400;500;600;700&family=Noto+Sans+Symbols+2&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 14mm 17mm 14mm;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      @bottom-center {
        content: "— " counter(page) " —";
        font-family: Georgia, serif;
        font-size: 8.5pt;
        color: ${pageNumColor};
      }
    }
    @page :first { margin: 0; @bottom-center { content: none; } }
    * { box-sizing: border-box; }
    :root {
      --bg-page: ${bgSolid}; --bg-card: ${cardBg}; --bg-elevated: ${elevBg};
      --text-primary: ${textCol}; --text-secondary: ${mutedCol};
      --accent: ${accent}; --accent-strong: ${accentStrong};
      --accent-soft: ${isDark ? "rgba(212,166,78,0.16)" : "rgba(156,108,28,0.12)"};
      --border: ${borderCol}; --border-strong: ${accent};
      --success: ${okCol}; --danger: ${warnCol};
    }
    html, body {
      margin: 0; padding: 0;
      background-color: ${bgSolid};
      background-image: ${starBgSvg};
      color: var(--text-primary);
      font-family: 'Inter', 'Noto Sans Symbols 2', 'DejaVu Sans', system-ui, sans-serif;
      font-size: 9pt; line-height: 1.52;
      font-variant-emoji: text;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .print-toolbar {
      position: fixed; top: 14px; right: 20px; z-index: 9999;
      display: flex; gap: 8px; align-items: center;
      background: rgba(19, 35, 59, 0.94); padding: 8px 14px; border-radius: 10px;
      border: 1px solid rgba(226, 178, 86, 0.6); box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    .print-btn {
      background: #d4a64e; color: #161108; border: none; border-radius: 8px;
      padding: 8px 14px; font-weight: 700; cursor: pointer; font-size: 0.84rem;
    }
    .report-sheet { max-width: 820px; margin: 0 auto; padding: 20px 14px 48px; }
    /* Capa Editorial Padrão Pégasus (similar ao Mapa Natal) */
    .pdf-cover {
      min-height: 268mm;
      display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;
      padding: 34px 28px; margin-bottom: 20px;
      background: var(--bg-card); border: 1.5px solid var(--border-strong); border-radius: 14px;
      page-break-after: always; break-after: page;
    }
    .pdf-cover .cover-emblem {
      width: 76px; height: 76px; object-fit: contain; border-radius: 16px;
      background: #070b14; padding: 7px; border: 1.5px solid var(--border-strong); margin-bottom: 18px;
    }
    .pdf-cover .cover-art {
      max-width: 300px; max-height: 240px; width: auto; height: auto; object-fit: cover;
      border-radius: 14px; border: 2px solid var(--border-strong); margin: 20px auto; display: block;
    }
    .pdf-cover h1 {
      font-family: 'Cinzel', Georgia, serif; font-size: 1.85rem; margin: 8px 0 4px;
      color: var(--text-primary); letter-spacing: 0.04em;
    }
    .pdf-cover .cover-sub {
      font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.1rem;
      color: var(--accent-strong); font-weight: 700; margin: 2px 0;
    }
    .pdf-cover .cover-name {
      font-size: 1.05rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--accent-strong); margin-top: 10px;
    }
    .pdf-cover .cover-meta { font-size: 0.82rem; color: var(--text-secondary); margin-top: 6px; max-width: 560px; }

    /* Cards & Seções */
    .card, .doc-section {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: 11px; padding: 14px 16px; margin-bottom: 12px;
      break-inside: avoid; page-break-inside: avoid;
    }
    .card.allow-flow, .doc-section.allow-flow {
      break-inside: auto; page-break-inside: auto;
    }
    .card-header {
      border-bottom: 1px solid var(--border); padding-bottom: 7px; margin-bottom: 10px;
      break-after: avoid; page-break-after: avoid;
    }
    h2, h3, h4, .serif-title {
      font-family: 'Cormorant Garamond', Georgia, serif; color: var(--text-primary);
      margin: 2px 0 6px; break-after: avoid; page-break-after: avoid;
    }
    h2, .serif-title { font-size: 1.2rem; }
    h3 { font-size: 1.04rem; color: var(--accent-strong); }
    h4 { font-size: 0.92rem; }
    .kicker { font-size: 0.66rem; font-weight: 700; letter-spacing: 0.1em; color: var(--accent-strong); text-transform: uppercase; display: block; }
    .muted { color: var(--text-secondary); }
    .guide-note, .interp-item {
      background: var(--bg-elevated); border: 1px solid var(--border);
      border-left: 3.5px solid var(--accent); border-radius: 0 8px 8px 0;
      padding: 9px 12px; margin: 8px 0;
      break-inside: avoid; page-break-inside: avoid;
    }
    .qe-grid-2, .angles-grid, .canopy-deck-grid, .life-areas-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin: 8px 0;
    }
    .qe-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin: 8px 0; }
    .qe-card, .angle-box, .life-area-box, .canopy-deck-card {
      background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 8px;
      padding: 8px 10px; break-inside: avoid; page-break-inside: avoid;
    }
    .pill {
      display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 0.7rem;
      font-weight: 600; border: 1px solid var(--border); background: var(--bg-elevated); margin-right: 4px;
    }
    .pill-ok { color: var(--success); border-color: var(--success); }
    .pill-warn { color: var(--danger); border-color: var(--danger); }
    .aspect-row {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;
      padding: 6px 8px; border-bottom: 1px solid var(--border);
      break-inside: avoid; page-break-inside: avoid;
    }
    .mansion-media { display: flex; gap: 12px; align-items: flex-start; margin-top: 8px; }
    .mansion-img { width: 110px; height: auto; border-radius: 8px; border: 1px solid var(--border-strong); flex-shrink: 0; }

    /* Tabelas blindadas contra quebra feia */
    .table-wrap {
      border: 1px solid var(--border); border-radius: 8px; margin: 8px 0 12px; overflow: visible !important;
    }
    .keep-table { break-inside: avoid; page-break-inside: avoid; }
    .data-table {
      width: 100%; border-collapse: collapse; table-layout: auto; font-size: 8.1pt; line-height: 1.38;
    }
    .data-table thead { display: table-header-group; }
    .data-table th {
      background: ${thBg}; color: var(--accent-strong); text-align: left;
      padding: 6px 8px; border-bottom: 1.5px solid var(--border-strong);
      font-size: 7pt; text-transform: uppercase; letter-spacing: 0.04em;
    }
    .data-table td {
      padding: 6px 8px; border-bottom: 1px solid var(--border);
      vertical-align: top; font-variant-numeric: tabular-nums;
      overflow-wrap: break-word; word-break: normal;
    }
    .data-table tbody tr:nth-child(even) { background: ${zebraBg}; }
    .data-table tbody tr { break-inside: avoid; page-break-inside: avoid; }

    /* Quadrados Mágicos (Kameas / al-Wafq) em grade quadrada perfeita */
    .kamea-grid {
      display: grid !important; gap: 4px; max-width: 340px; margin: 10px auto !important;
      break-inside: avoid; page-break-inside: avoid;
    }
    .kamea-cell {
      aspect-ratio: 1 / 1; display: flex; align-items: center; justify-content: center;
      padding: 6px 4px; border: 1px solid var(--border-strong); border-radius: 5px;
      background: var(--bg-elevated); font-weight: 700; font-size: 0.82rem;
      font-variant-numeric: tabular-nums; text-align: center;
    }

    svg { max-width: 380px !important; width: 100% !important; height: auto !important; display: block; margin: 8px auto; }
    .astro-glyph { font-family: 'Noto Sans Symbols 2', 'DejaVu Sans', 'Segoe UI Symbol', sans-serif; }
    @media print {
      .print-toolbar { display: none !important; }
      .report-sheet { max-width: 100%; padding: 0; }
      .pdf-cover { min-height: 297mm; height: 297mm; border: none; border-radius: 0; margin: 0; background: transparent; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <button type="button" class="print-btn" onclick="window.print()">🖨 Salvar / Imprimir PDF</button>
  </div>
  <div class="report-sheet">
    <section class="pdf-cover">
      <img src="/images/uploads/enif.png" onerror="this.onerror=null;this.src='/enif.ico';" alt="Emblema Pégasus" class="cover-emblem" />
      <span class="kicker" style="letter-spacing:0.16em;">ʿILM AḤKĀM AL-NUJŪM · RELATÓRIO DE MÓDULO</span>
      <h1>${escapeHtml(title).toUpperCase()}</h1>
      <p class="cover-sub">PÉGASUS — ASTROLOGIA ÁRABE &amp; MEDIEVAL</p>
      <img src="${coverArt}" alt="${escapeHtml(title)}" class="cover-art" onerror="this.style.display='none'" />
      <p class="cover-name">${escapeHtml(selOpt)}</p>
      <p class="cover-meta">${mapaMeta ? `${escapeHtml(mapaMeta)} · ` : ""}Gerado em ${new Date().toLocaleDateString("pt-BR")}</p>
    </section>
    <div class="module-report-body">${clone.innerHTML}</div>
  </div>
</body>
</html>`;

        // Em Android/Capacitor, baixa/compartilha o arquivo HTML imprimível
        const isNative = Boolean(window.PegasusBridge?.isCapacitorNative?.());
        if (isNative) {
            const safeTab = String(tabKey || "modulo").replace(/[^a-z0-9_-]/gi, "");
            const fileName = `pegasus-${safeTab}-${new Date().toISOString().slice(0, 10)}.html`;
            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
            window.PegasusBridge?.showOfflineNotice?.("Relatório do módulo salvo. Abra no navegador para imprimir em PDF.");
            return;
        }

        const win = window.open("", "_blank");
        if (!win) {
            alert("Permita pop-ups para abrir a visualização de impressão/PDF.");
            return;
        }
        win.document.open();
        win.document.write(html);
        win.document.close();
    }

    function enhanceTalismas(container) {
        if (!container) return;
        const checksBox = container.querySelector("#tal-alvos-checks");
        if (checksBox && !container.querySelector("#tal-alvos-quickbar")) {
            const bar = document.createElement("div");
            bar.id = "tal-alvos-quickbar";
            bar.style.cssText = "display:flex; gap:6px; margin-bottom:6px;";
            bar.innerHTML = `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-tal-alvos-todos">Marcar todos</button>
        <button type="button" class="btn btn-sm btn-ghost" id="btn-tal-alvos-limpar">Limpar</button>`;
            checksBox.insertAdjacentElement("beforebegin", bar);
            bar.querySelector("#btn-tal-alvos-todos").onclick = () =>
                checksBox.querySelectorAll("input[type=checkbox]").forEach((c) => { c.checked = true; });
            bar.querySelector("#btn-tal-alvos-limpar").onclick = () =>
                checksBox.querySelectorAll("input[type=checkbox]").forEach((c) => { c.checked = false; });
        }

        if (!container.querySelector("#tal-kameas-rapidas")) {
            const sec = document.createElement("section");
            sec.id = "tal-kameas-rapidas";
            sec.className = "card col-12";
            sec.innerHTML = `
        <div class="card-header">
          <div>
            <span class="kicker">AL-WAFQ · QUADRADOS MÁGICOS PLANETÁRIOS</span>
            <h2 class="serif-title">Galeria Rápida de Kameas &amp; Correspondências</h2>
          </div>
        </div>
        <div class="guide-note" style="color:var(--text-primary); margin-bottom:12px;">
          Os Quadrados Mágicos (<strong>al-Wafq</strong>) traduzem numericamente a harmonia de cada esfera planetária na tradição árabe (Ikhwān al-Ṣafāʾ e Picatrix). Clique em qualquer planeta abaixo para consultar a matriz numérica, constantes, inteligência, espírito e material tradicional de gravação.
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"]
                    .map((p) => `<button type="button" class="btn btn-sm btn-ghost" data-open-kamea="${p}">◈ Kamea de ${p}</button>`)
                    .join("")}
        </div>`;
            container.appendChild(sec);
        }
    }

    function exportSingleElectionICS(ev, mapaNome = "Mapa") {
        if (!ev?.dataIso) return;
        const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
        const esc = (s = "") => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
        const dtStart = new Date(ev.dataIso);
        const dtEnd = new Date(dtStart.getTime() + 60 * 60000);
        const titulo = ev.proposito ? ev.proposito.label : `${ev.alvo || "Eleição"} (${ev.anguloTag || ""})`;
        const desc = `Pontuação: ${ev.score}% (${ev.label}) | Janela: ${ev.janelaHora || "—"} | ASC: ${ev.ascFormatado || "—"} | MC: ${ev.mcFormatado || "—"} | ${ev.natalBridge || ""}`;
        const ics = [
            "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pegasus Astrologia Arabe//Eleicao//PT-BR",
            "BEGIN:VEVENT", `UID:pegasus-el-${Date.now()}@pegasus.local`, `DTSTAMP:${fmt(new Date())}`,
            `DTSTART:${fmt(dtStart)}`, `DTEND:${fmt(dtEnd)}`,
            `SUMMARY:${esc(`[Pégasus · ${ev.score}%] ${titulo}`)}`,
            `DESCRIPTION:${esc(desc)}`, "END:VEVENT", "END:VCALENDAR"
        ].join("\r\n");
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `eleicao-${mapaNome.toLowerCase().replace(/\s+/g, "-")}-${ev.dataIso.slice(0, 10)}.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-export-module-pdf");
        if (!btn) return;
        exportModulePDF(btn.dataset.pdfTab, btn.dataset.pdfTitle, btn.dataset.pdfTarget);
    });

    return { buildGuideHTML, enhanceTalismas, exportSingleElectionICS, exportModulePDF };
})();
