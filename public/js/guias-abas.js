window.GuiasAbasUI = (() => {
    const GUIAS = {
        eleicoes: {
            kicker: "GUIA COMPLETO · AL-IKHTIYĀRĀT (DOROTEU · SAHL IBN BISHR · MĀSHĀʾALLĀH · IBN EZRA)",
            titulo: "Doutrina, Cálculo e Interpretação das Eleições Astrológicas",
            finalidade:
                "A Astrologia Eletiva (al-Ikhtiyārāt) escolhe o instante mais fértil para dar início a um empreendimento — abrir negócio, assinar contrato, marcar noivado ou casamento, iniciar viagem ou propor acordo. Na visão clássica, o mapa do início carrega a semente do desfecho e opera sempre em harmonia com o Mapa Natal: desobstrui caminhos e potencializa o que já está prometido.",
            metodos:
                "Cruza seis critérios tradicionais: (1) força do Ascendente e de seu regente (quem age), (2) dignidade e recepção da casa do assunto e de seu regente (o resultado), (3) estado da Lua — livre de curso vazio, fora da Via Combusta e aplicando aspecto benéfico ao significador, (4) concordância da Mansão Lunar (28 Manāzil al-Qamar) com o objetivo, (5) Hora Planetária e anjo regente, e (6) ponte com o Mapa Natal (Ṣilat bi-Kharīṭatik).",
            passoAPasso:
                "1) Escolha o módulo: Acontecimentos (16 propósitos), Planetas (cruzamento exato em ASC/MC), Estrelas Fixas (35 estrelas clássicas) ou Ponto do Destino. 2) Defina o intervalo (1 a 6 meses) e a ordenação. 3) Clique no resultado para abrir a Roda Dupla (Natal × Eleição), o confronto Senhor da 1 vs. Senhor da 7, correspondências, Kamea e exportação para agenda (.ics).",
            comoInterpretar:
                "Priorize janelas acima de 75–80% sem impedimentos lunares. Observe o diálogo entre o Senhor da Casa 1 (você) e o Senhor da Casa 7 ou do assunto (a outra parte): aplicações harmônicas ou com recepção mútua garantem cooperação. Confirme na ponte natal se os ângulos da eleição ativam seus benéficos e preservam seus luminares.",
            sinteseLeitor:
                "Leitura sequencial recomendada: primeiro valide o momento geral do ano em Previsões Astrológicas; depois selecione aqui a janela eletiva de maior pontuação dentro do mês favorável e verifique o detalhe completo da carta antes de agir."
        },
        previsoes: {
            kicker: "GUIA COMPLETO · TAḤĀWĪL SINĪ AL-MAWĀLĪD (PTOLOMEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ)",
            titulo: "Doutrina, Relógios Temporais e Interpretação das Previsões Astrológicas",
            finalidade:
                "Os relógios preditivos clássicos organizam o tempo em camadas hierárquicas (Senhores do Tempo / Chronocrators): distinguem capítulos de décadas (macro), anos decisivos (médio) e meses ou semanas de concretização prática (micro), substituindo palpites isolados por uma leitura encadeada.",
            metodos:
                "Integra Firdaria e Subfirdarias (75 anos por seita), Direções Primárias no Equador Celeste (Tasyīr — chaves de Ptolomeu e Naibod, Direto e Converso), Distribuições por Termos Egípcios (Divisor / al-Qāsim) e Triplicidades da Vida, Profecções Anuais/Mensais Multi-Ponto, Revolução Solar com Lotes Anuais, Liberação Zodiacal (Espírito, Fortuna e Eros), Decênios (129 meses) e Calendário de Eclipses/Lunações.",
            passoAPasso:
                "1) Selecione qualquer data passada ou futura no topo (−5a, −1a, data exata, +1a, +5a). 2) Comece pela 'Síntese Integrada (Regra da Repetição)' para ver quais planetas e casas se repetem em mais de um relógio. 3) Avance pelos cards principais, pelos Selos de Duplo/Triplo Testemunho e pelas 7 sub-abas técnicas. 4) Use 'Exportar Previsão do Período (PDF)' para guardar o boletim consolidado.",
            comoInterpretar:
                "Aplique o Triângulo de Confirmação clássico: um evento marcante exige promessa natal + convergência de dois ou mais relógios (Firdaria/Liberação Zodiacal ou Direção Primária abrindo o capítulo, Profecção + Revolução Solar ativando o ano, e Eclipses/Trânsitos sobre os Senhores do Tempo disparando o mês e a semana exatos).",
            sinteseLeitor:
                "Leia a página de cima para baixo como um funil: (1) Capítulo de anos na Firdaria e Liberação Zodiacal → (2) Foco do ano na Profecção e Revolução Solar → (3) Selos de Repetição e Eclipses → (4) Datas práticas no Calendário Dinâmico dos 12 Meses."
        },
        talismas: {
            kicker: "GUIA COMPLETO · AL-ṬILASMĀT (GHĀYAT AL-ḤAKĪM / PICATRIX · THĀBIT IBN QURRA)",
            titulo: "Doutrina, Critérios Rigorosos e Uso da Arte Eletiva dos Talismãs",
            finalidade:
                "Localizar instantes celestes de alta pureza astronômica e essencial para confecção ou consagração de selos, anéis, imagens ou quadrados mágicos (al-Wafq / Kameas) ligados aos sete planetas clássicos ou às quinze Estrelas Fixas Behenianas.",
            metodos:
                "Exige critérios muito mais estritos que uma eleição comum: o planeta ou estrela fixa deve estar angular (nascendo no ASC ou culminando no MC dentro de orbe estreito), o planeta precisa ter dignidade essencial (domicílio ou exaltação), movimento direto e estar livre de combustão; a Lua deve estar livre de curso vazio, fora da Via Combusta e preferencialmente aplicando aspecto benéfico ao alvo.",
            passoAPasso:
                "1) Verifique 'A Semana pela Frente' para oportunidades imediatas. 2) Alterne entre Talismãs Planetários e Estrelas Fixas Behenianas, selecione os alvos e o período desejado. 3) Clique na janela qualificada para inspecionar o minuto exato, o sigilo, as correspondências tradicionais (metal, pedra, erva, incenso, cor, anjo) e a Kamea.",
            comoInterpretar:
                "O selo '✓ Apto Talismã' indica o cumprimento cumulativo das exigências do Picatrix e de Thābit ibn Qurra. Quando aparece 'Período apenas para Eleição', o instante continua útil para iniciativas práticas comuns, mas não cumpre o rigor exigido para gravação talismânica.",
            sinteseLeitor:
                "Combine três elementos ao escolher um momento: o objetivo do planeta/estrela, o selo '✓ Apto Talismã' (sem aflições lunares) e a ficha de correspondências (al-Munāsabāt) junto à Galeria de Kameas ao final da aba."
        },
        relacionamentos: {
            kicker: "GUIA COMPLETO · AL-MUWĀFAQA & PROFECÇÕES AFETIVAS (DOROTEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ · IBN EZRA)",
            titulo: "Doutrina, Lotes Relacionais, Direções no Tempo e Sinastria Clássica",
            finalidade:
                "Mapeia tanto a promessa afetiva individual (perfil do parceiro, onde o vínculo surge e janelas exatas de namoro ou casamento) quanto a compatibilidade estrutural e a sincronia temporal entre duas pessoas (al-Muwāfaqa).",
            metodos:
                "Reúne três frentes complementares: (1) Direções no Tempo para Romance — Profecção Anual e Mensal dos 3 Lotes (Eros, Casamento e Fortuna), Profecção da Casa 7 e Transferência de Valens, Tasyīr com Termos Egípcios, Liberação Zodiacal de Eros (Níveis 1–3, Picos e Afrouxamento do Vínculo) e validação pela Revolução Solar (individual ou comparada); (2) Promessa Natal & Radar 12 Meses; (3) Sinastria completa com Termômetro de Vínculo, Sizígia Pré-Natal (SAN), Decênios, Distribuições, Ingresso de Áries, Estrelas Compartilhadas, Sobreposições Ocultas e Calendário de Convergência com Profecções Diárias (60h).",
            passoAPasso:
                "1) Comece em 'Direções no Tempo para Romance' para enxergar o capítulo amoroso atual (1 Mapa ou Comparar 2 Mapas). 2) Consulte 'Radar de Encontros & Promessa Natal' para ler os 6 Lotes Árabes e os dias exatos de trânsito nos próximos 12 meses. 3) Abra 'Comparar Dois Mapas (Sinastria)' para avaliar compatibilidade natal, encontros históricos e convergência diária.",
            comoInterpretar:
                "Distinga sempre o tipo de fenômeno pelo Lote ativado: Lote de Eros indica atração, paixão e início de namoro; Lote do Casamento indica aliança formal e convivência duradoura; Lote da Fortuna aponta circunstâncias materiais favoráveis. Na sinastria, as janelas mais concretas surgem quando ambos os mapas apresentam ativação simultânea.",
            sinteseLeitor:
                "Sequência ideal de estudo: Promessa Natal (o que o mapa promete) → Direções no Tempo para Romance (em qual capítulo e ano isso amadurece) → Radar 12 Meses / Sinastria (em quais meses e dias surgem as janelas práticas)."
        },
        retificacao: {
            kicker: "GUIA COMPLETO · TAṢḤĪḤ AL-ṬĀLIʿ (PTOLOMEU · HERMES · VALENS · IBN EZRA · BONATTI)",
            titulo: "Passo a Passo, Métodos e Interpretação da Retificação do Mapa Natal",
            finalidade:
                "Determinar ou refinar ao minuto e segundo o horário real de nascimento (Ascendente e Meio do Céu), corrigindo arredondamentos de certidão hospitalar ou descobrindo o signo ascendente quando o horário é incerto.",
            metodos:
                "Reúne duas frentes complementares: (A) Nimūdhārāt (técnicas pré-natais e horárias) — Animodar de Ptolomeu (Almuten da Sizígia Pré-Natal nos ângulos), Trutina de Hermes (Cartas de Concepção e Retificação Tipos A, B, C e D) e Hora Planetária de Bonatti; (B) Accidentia Nati (validação biográfica) — Direções Primárias (Tasyīr), Profecções Anuais/Mensais, Revoluções Solares, Firdaria, Liberação Zodiacal e Trânsitos/Eclipses nos ângulos e na Fortuna.",
            passoAPasso:
                "1) Escolha o escopo (Refinamento Fino ±15 a ±120 min, Turno ou Dia Completo 24h) e ajuste pesos e chave (Ptolomeu/Naibod). 2) Cadastre de 4 a 8 marcos biográficos datados e inequívocos (casamento, posse, mudança, cirurgia, formatura, luto). 3) Execute a retificação, inspecione a curva de pontuação e o detalhamento por evento. 4) Compare os melhores candidatos lado a lado antes de clicar em 'Aplicar ao Mapa'.",
            comoInterpretar:
                "Trabalhe do macro para o micro: confirme primeiro a Seita pela Firdaria e Liberação Zodiacal; trave o Signo Ascendente pelas Profecções e Revoluções Solares; por fim, ajuste o grau exato (1° ≈ 4 min) pelos picos das Direções Primárias, Trânsitos/Eclipses nos ângulos e convergência com a Trutina de Hermes e o Animodar.",
            sinteseLeitor:
                "O horário mais confiável não é o que acerta apenas um evento isolado, mas o que sustenta consenso consistente em todos os seus marcos biográficos de peso máximo."
        }
    };

    function buildGuideHTML(tabKey) {
        const g = GUIAS[tabKey];
        if (!g) return "";
        return `
      <section class="card col-12 guide-accordion-card">
        <details>
          <summary class="guide-accordion-summary">
            <div>
              <span class="kicker">${g.kicker}</span>
              <strong style="display:block; margin-top:3px; font-size:0.96rem; color:var(--text-primary);">ⓘ ${g.titulo}</strong>
            </div>
            <span class="pill">Finalidade · Métodos · Passo a Passo · Interpretação ▾</span>
          </summary>
          <div class="qe-grid-2" style="margin-top:14px;">
            <div class="qe-card" style="background:var(--bg-elevated);"><h4 style="color:var(--accent-strong);">1. Finalidade da Técnica</h4><p>${g.finalidade}</p></div>
            <div class="qe-card" style="background:var(--bg-elevated);"><h4 style="color:#a78bfa;">2. Métodos &amp; Cálculos Utilizados</h4><p>${g.metodos}</p></div>
            <div class="qe-card" style="background:var(--bg-elevated);"><h4 style="color:#60a5fa;">3. Passo a Passo de Uso</h4><p>${g.passoAPasso}</p></div>
            <div class="qe-card" style="background:var(--bg-elevated);"><h4 style="color:var(--success);">4. Como Interpretar com Segurança</h4><p>${g.comoInterpretar}</p></div>
          </div>
          ${g.sinteseLeitor ? `
            <div class="interp-item" style="margin-top:12px;">
              <strong>Roteiro de Leitura Integrada</strong>
              <p style="margin-top:4px; color:var(--text-primary);">${g.sinteseLeitor}</p>
            </div>` : ""}
        </details>
      </section>`;
    }

    /* Enriquecimento da aba Talismãs */
    function enhanceTalismas(container) {
        const checksBox = container.querySelector("#tal-alvos-checks");
        if (checksBox && !container.querySelector("#btn-tal-alvos-todos")) {
            const bar = document.createElement("div");
            bar.style.cssText = "display:flex; gap:6px; margin-bottom:8px; flex-wrap:wrap;";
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

    return { buildGuideHTML, enhanceTalismas, exportSingleElectionICS };
})();