window.GuiasAbasUI = (() => {
    const GUIAS = {
        eleicoes: {
            kicker: "GUIA COMPLETO · AL-IKHTIYĀRĀT (DOROTEU · SAHL IBN BISHR · MĀSHĀʾALLĀH · IBN EZRA)",
            titulo: "Doutrina, Cálculo e Interpretação das Eleições Astrológicas",
            finalidade:
                "A Astrologia Eletiva (al-Ikhtiyārāt) busca o instante mais fértil para dar início a um empreendimento — abrir negócio, assinar contrato, marcar casamento, fazer viagem, apresentar candidatura ou propor acordo. Na visão clássica, o mapa do início carrega a semente do desfecho e atua sempre em subordinação ao Mapa Natal: ele não fabrica o que a natividade nega, mas desobstrui caminhos e potencializa o que já está prometido.",
            metodos:
                "O motor cruza seis camadas tradicionais: (1) fortificação do Ascendente e do seu regente (você / a iniciativa), (2) dignidade e recepção da Casa do propósito e do seu regente (o resultado), (3) estado da Lua — livre de curso vazio, fora da Via Combusta e aplicando aspecto benéfico ao significador, (4) concordância da Mansão Lunar (28 Manāzil al-Qamar) com o objetivo, (5) Hora Planetária e anjo regente, e (6) ponte com o seu Mapa Natal (Ṣilat bi-Kharīṭatik).",
            passoAPasso:
                "1) Escolha o módulo: Acontecimentos (16 propósitos), Planetas (cruzamento exato em ASC/MC), Estrelas Fixas (35 estrelas clássicas/behenianas) ou Ponto do Destino. 2) Defina o intervalo de busca (1 a 6 meses) e a ordenação. 3) Clique no card do resultado para abrir a Roda Dupla (Natal × Eleição), o confronto Senhor da 1 vs. Senhor da 7, as correspondências, a Kamea e o botão de exportar para agenda (.ics).",
            comoInterpretar:
                "Prefira janelas acima de 75–80% sem impedimentos lunares. Observe sempre quem vence o equilíbrio entre o Senhor da Casa 1 (quem inicia) e o Senhor da Casa 7 ou da casa do tema (a outra parte): aspectos aplicativos harmônicos ou com recepção mútua garantem cooperação. Por fim, confira a ponte natal para confirmar que os ângulos da eleição ativam seus benéficos e preservam seus luminares."
        },
        previsoes: {
            kicker: "GUIA COMPLETO · TAḤĀWĪL SINĪ AL-MAWĀLĪD (PTOLOMEU · VALENS · ABŪ MAʿSHAR · AL-BĪRŪNĪ)",
            titulo: "Doutrina, Relógios Temporais e Interpretação das Previsões Astrológicas",
            finalidade:
                "As técnicas preditivas clássicas funcionam como um sistema de engrenagens hierárquicas (Senhores do Tempo / Chronocrators): distinguem os grandes capítulos de décadas (macro), os anos decisivos (médio) e os meses ou semanas de manifestação concreta (micro), evitando leituras fragmentadas por trânsitos isolados.",
            metodos:
                "Integra os principais métodos da Antiguidade à Idade Média: Firdaria e Subfirdarias (75 anos por seita), Direções Primárias no Equador Celeste (Tasyīr — Ascensão Oblíqua/Reta nas chaves de Ptolomeu 1°/ano e Naibod 0°59'08\"/ano, Direto e Converso), Distribuições por Termos Egípcios (Divisor / al-Qāsim) e Triplicidades da Vida, Profecções Anuais/Mensais Multi-Ponto (ASC, Luminares, Vênus, Regente 7 e Lotes), Revolução Solar com Lotes Anuais, Liberação Zodiacal (Fortuna, Espírito e Eros) e Decênios (129 meses).",
            passoAPasso:
                "1) Escolha qualquer data passada ou futura nos controles do topo (−5a, −1a, data exata, +1a, +5a). 2) Leia primeiro a 'Síntese Integrada (Regra da Repetição)' para identificar quais planetas e casas se repetem em mais de um relógio. 3) Navegue pelos cartões principais e pelas 7 sub-abas do módulo avançado para cruzar o ano, o mês e o Funil de Relacionamentos.",
            comoInterpretar:
                "Aplique o Triângulo de Confirmação clássico: um grande acontecimento exige promessa natal + convergência de pelo menos dois ou três relógios (por exemplo, Direção Primária ou Liberação Zodiacal abrindo o capítulo, Profecção + Revolução Solar ativando o ano e a casa correspondente, e Trânsitos/Luações sobre os Senhores do Tempo disparando o mês e a semana exatos)."
        },
        talismas: {
            kicker: "GUIA COMPLETO · AL-ṬILASMĀT (GHĀYAT AL-ḤAKĪM / PICATRIX · THĀBIT IBN QURRA)",
            titulo: "Doutrina, Critérios Rigorosos e Uso da Arte Eletiva dos Talismãs",
            finalidade:
                "Localizar janelas celestes de alta pureza para consagração de selos, anéis, imagens ou quadrados mágicos (al-Wafq / Kameas) ligados aos sete planetas clássicos ou às quinze Estrelas Fixas Behenianas.",
            metodos:
                "Aplica filtros mais estritos que uma eleição comum: exige que o planeta ou estrela fixa esteja angular (ascendendo no ASC ou culminando no MC dentro de orbe estreito), com o planeta dignificado essencialmente, direto e livre de combustão, e a Lua livre de curso vazio, fora da Via Combusta e idealmente aplicando aspecto benéfico ao alvo.",
            passoAPasso:
                "1) Consulte o radar 'A Semana pela Frente' para oportunidades imediatas. 2) Escolha entre Talismãs Planetários ou Estrelas Behenianas, selecione os alvos e o período desejado. 3) Abra qualquer janela qualificada para conferir o minuto exato, o sigilo, as correspondências tradicionais (metal, gema, planta, incenso, anjo) e a Kamea.",
            comoInterpretar:
                "O selo '✓ Apto Talismã' confirma o cumprimento cumulativo das regras clássicas. Quando a janela traz 'Período apenas para Eleição', o instante serve para ações práticas, mas não atinge o rigor exigido para gravação talismânica."
        },
        retificacao: {
            kicker: "GUIA COMPLETO · TAṢḤĪḤ AL-ṬĀLIʿ (PTOLOMEU · HERMES · VALENS · IBN EZRA · BONATTI)",
            titulo: "Passo a Passo, Métodos e Interpretação da Retificação do Mapa Natal",
            finalidade:
                "Determinar ou refinar ao minuto e segundo o horário real de nascimento (Ascendente e Meio do Céu), corrigindo arredondamentos de certidão hospitalar ou descobrindo o signo ascendente quando o horário é incerto.",
            metodos:
                "Reúne duas frentes complementares: (A) Nimūdhārāt (técnicas pré-natais e horárias) — Animodar de Ptolomeu (Almuten da Sizígia Pré-Natal nos ângulos), Trutina de Hermes no padrão Janus (Cartas de Concepção e Retificação Tipos A, B, C e D em 3 meses lunares de 27,321582 dias + Bailey Quickening Chart de 5 meses lunares) e Hora Planetária de Bonatti; (B) Accidentia Nati (validação biográfica) — Direções Primárias (Tasyīr), Profecções Anuais/Mensais, Revoluções Solares, Firdaria, Liberação Zodiacal e Trânsitos/Eclipses nos ângulos e na Parte da Fortuna.",
            passoAPasso:
                "1) Escolha o escopo (Refinamento Fino ±15 a ±120 min, Turno ou Dia Completo 24h) e ajuste pesos, chave (Ptolomeu/Naibod) e gestação (meses lunares). 2) Cadastre de 4 a 8 marcos biográficos datados e inequívocos (casamento, posse, mudança de cidade, cirurgia, formatura, luto). 3) Execute a retificação completa, inspecione a curva de pontuação e o detalhamento por evento. 4) Envie os 3–5 melhores horários (incluindo candidatos da Trutina e Animodar) ao Comparador Lado a Lado antes de clicar em 'Aplicar ao Mapa'.",
            comoInterpretar:
                "Trabalhe do macro para o micro: primeiro confirme a Seita (Diurna/Noturna) pela Firdaria e Liberação Zodiacal; em seguida trave o Signo Ascendente (~2h) pelas Profecções e Revoluções Solares; por fim, ajuste o grau exato (1° ≈ 4 min) pelos picos das Direções Primárias, Trânsitos/Eclipses nos ângulos e convergência com a Trutina de Hermes e o Animodar. O horário mais confiável não é o que acerta apenas uma técnica isolada, mas o que sustenta consenso consistente em todos os seus marcos de peso 3."
        }
    };

    function buildGuideHTML(tabKey) {
        const g = GUIAS[tabKey];
        if (!g) return "";
        return `
      <section class="card col-12" style="padding:14px 20px;">
        <details>
          <summary style="cursor:pointer; list-style:none; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <div>
              <span class="kicker">${g.kicker}</span>
              <strong style="display:block; margin-top:2px; font-size:0.95rem;">ⓘ ${g.titulo}</strong>
            </div>
            <span class="pill">Finalidade · Métodos · Passo a Passo · Interpretação ▾</span>
          </summary>
          <div class="qe-grid-2" style="margin-top:12px;">
            <div class="qe-card"><h4 style="color:var(--accent-strong);">1. Finalidade da Técnica</h4><p>${g.finalidade}</p></div>
            <div class="qe-card"><h4 style="color:#a78bfa;">2. Métodos &amp; Cálculos Utilizados</h4><p>${g.metodos}</p></div>
            <div class="qe-card"><h4 style="color:#60a5fa;">3. Passo a Passo de Uso</h4><p>${g.passoAPasso}</p></div>
            <div class="qe-card"><h4 style="color:var(--success);">4. Como Interpretar com Segurança</h4><p>${g.comoInterpretar}</p></div>
          </div>
        </details>
      </section>`;
    }

    /* Injeta automaticamente melhorias pontuais nas abas sem inflar main.js */
    function enhanceTalismas(container) {
        const checksBox = container.querySelector("#tal-alvos-checks");
        if (checksBox && !container.querySelector("#btn-tal-alvos-todos")) {
            const bar = document.createElement("div");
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
          <div><span class="kicker">AL-WAFQ · ACESSO DIRETO</span><h2 class="serif-title">Galeria Rápida de Kameas Planetárias</h2></div>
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