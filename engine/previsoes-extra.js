const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon } = require("./traditional");
const { angularDiff } = require("./today");

const ZR_YEARS = {
    Áries: 15, Touro: 8, Gêmeos: 20, Câncer: 25,
    Leão: 19, Virgem: 20, Libra: 8, Escorpião: 15,
    Sagitário: 12, Capricórnio: 27, Aquário: 30, Peixes: 12
};

const MESES_PT = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function getHouseSI(ascSignIdx, lon) {
    return ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
}

function getSignName(lon) {
    return SIGNS[Math.floor(norm360(lon) / 30)].nome;
}

/* 1. Profecções Múltiplas: Ascendente, Fortuna, Espírito e Casamento */
function calcMultipleProfections(calculo, idade) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const fortuna = (calculo.partes || []).find((p) => p.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((p) => p.nome === "Espírito") || calculo.partes?.[1];
    const casamento = (calculo.partes || []).find((p) => String(p.nome || "").toLowerCase().includes("casamento"))
        || { lon: norm360(calculo.angulos.asc.lon + calculo.angulos.dsc.lon - calculo.planetas.Vênus.lon) };

    const profectar = (lonBase, tema) => {
        const sIdx = (Math.floor(norm360(lonBase) / 30) + idade) % 12;
        const casaNatal = ((sIdx - ascSignIdx + 12) % 12) + 1;
        return {
            tema,
            signo: SIGNS[sIdx].nome,
            casaNatal,
            regente: SIGNS[sIdx].regente
        };
    };

    return {
        ascendente: profectar(calculo.angulos.asc.lon, "Identidade & Rumo Geral"),
        fortuna: profectar(fortuna?.lon ?? calculo.angulos.asc.lon, "Finanças, Recursos & Saúde"),
        espirito: profectar(espirito?.lon ?? calculo.angulos.mc.lon, "Carreira, Vocação & Ações"),
        casamento: profectar(casamento.lon, "Relacionamentos & Parcerias")
    };
}

/* 2. Motor de Duplo e Triplo Testemunho + Alerta de Seita RS vs Natal */
function calcConvergenceAndSR(calculo, profMult) {
    const counts = {};
    const addVote = (planeta, fonte) => {
        if (!planeta || String(planeta).startsWith("Nodo")) return;
        if (!counts[planeta]) counts[planeta] = [];
        if (!counts[planeta].includes(fonte)) counts[planeta].push(fonte);
    };

    const fAtivo = calculo.firdaria?.ativo?.planeta;
    const fSub = calculo.firdaria?.subAtivo?.subRegente;
    const senhorAno = calculo.profeccoes?.atual?.senhorAno;
    const divisor = calculo.direcoesPrimarias?.divisor;

    addVote(fAtivo, "Firdaria Maior");
    addVote(fSub, "Subfirdaria");
    addVote(senhorAno, "Senhor do Ano (Profecção ASC)");
    addVote(divisor, "Divisor (Direção Primária)");
    addVote(profMult.fortuna.regente, "Profecção da Fortuna");
    addVote(profMult.espirito.regente, "Profecção do Espírito");
    addVote(profMult.casamento.regente, "Profecção do Casamento");

    const rs = calculo.revolucaoSolar || null;
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const sobreposicoesRS = [];
    let alertaSeitaRS = null;

    if (rs) {
        const seitaNatal = calculo.seita || "Diurna";
        const seitaRS = rs.seitaSR || rs.seita || seitaNatal;
        if (seitaRS !== seitaNatal) {
            alertaSeitaRS = {
                divergente: true,
                titulo: `Mapa Natal ${seitaNatal} vs. Revolução Solar ${seitaRS}`,
                texto: seitaRS === "Noturna"
                    ? "Embora o seu mapa natal seja Diurno, a Revolução Solar deste ano é Noturna: Lua, Vênus e Marte ganham protagonismo extra e sensibilidade prática durante este ciclo anual."
                    : "Embora o seu mapa natal seja Noturno, a Revolução Solar deste ano é Diurna: Sol, Júpiter e Saturno assumem maior visibilidade e peso executivo ao longo deste ano."
            };
        } else {
            alertaSeitaRS = {
                divergente: false,
                titulo: `Harmonia de Seita (Natal e Revolução Solar ${seitaNatal})`,
                texto: `A Revolução Solar mantém a mesma seita ${seitaNatal.toLowerCase()} do seu nascimento, reforçando o ritmo natural dos seus planetas principais.`
            };
        }

        const casaAscRS = Number(rs.ascSRNaCasaNatal || rs.casaNatalDoAscSR);
        if (casaAscRS) {
            sobreposicoesRS.push({
                destaque: [1, 4, 7, 10].includes(casaAscRS),
                titulo: `Ascendente da Revolução Solar cai na Casa ${casaAscRS} Natal`,
                detalhe: [1, 4, 7, 10].includes(casaAscRS)
                    ? "Posição angular de alto relevo: os temas desta casa dominam a rotina e decisões do ano."
                    : "Ativa os assuntos desta casa como pano de fundo prático do ano."
            });
        }

        const planetasRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : [];
        const pontosNataisChave = [
            { nome: "Ascendente Natal", lon: calculo.angulos.asc.lon },
            { nome: "Meio do Céu Natal", lon: calculo.angulos.mc.lon },
            { nome: "Descendente Natal", lon: calculo.angulos.dsc.lon },
            { nome: "Sol Natal", lon: calculo.planetas.Sol.lon },
            { nome: "Lua Natal", lon: calculo.planetas.Lua.lon }
        ];

        for (const pr of planetasRS) {
            if (pr.lon === undefined) continue;
            if ([1, 10, 7, 4].includes(Number(pr.casaSR))) {
                addVote(pr.nome, `Angular na RS (Casa ${pr.casaSR})`);
            }
            for (const pn of pontosNataisChave) {
                const diff = angularDiff(pr.lon, pn.lon);
                if (diff <= 3.0) {
                    sobreposicoesRS.push({
                        destaque: true,
                        titulo: `${pr.nome} da Revolução Solar em Conjunção ao ${pn.nome} (${diff.toFixed(1)}°)`,
                        detalhe: "Sobreposição direta entre o mapa do aniversário e um pilar vital do nascimento."
                    });
                }
            }
        }
    }

    const selosTestemunho = Object.entries(counts)
        .filter(([, fontes]) => fontes.length >= 2)
        .map(([planeta, fontes]) => {
            const p = calculo.planetas[planeta];
            const grau = fontes.length >= 3 ? "Triplo Testemunho (Alta Probabilidade)" : "Duplo Testemunho";
            return {
                planeta,
                casaNatal: p?.house || 1,
                signoNatal: p?.signo || "",
                nivel: fontes.length,
                selo: grau,
                fontes,
                explicacao: `${planeta} (Casa ${p?.house || 1} natal) aparece simultaneamente em ${fontes.length} camadas temporais (${fontes.join(" + ")}), tornando os assuntos desta casa inevitáveis e prioritários neste período.`
            };
        })
        .sort((a, b) => b.nivel - a.nivel);

    return { selosTestemunho, alertaSeitaRS, sobreposicoesRS: sobreposicoesRS.slice(0, 8) };
}

/* 3. Calendário de Eclipses e Lunações (12 meses) sobre o Mapa Natal */
function calcLunationsAndEclipses(calculo, refDate = new Date()) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const pontosNatais = [
        { nome: "Ascendente", lon: calculo.angulos.asc.lon },
        { nome: "Descendente", lon: calculo.angulos.dsc.lon },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon },
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon })),
        ...(calculo.partes || []).slice(0, 2).map((pt) => ({ nome: `Lote da ${pt.nome}`, lon: pt.lon }))
    ];

    const startMs = refDate.getTime();
    const endMs = startMs + 365 * 86400000;
    const eventos = [];

    const searchPhases = (targetPhase, labelBase) => {
        let cur = new Date(startMs);
        while (cur.getTime() < endMs) {
            const found = Astronomy.SearchMoonPhase(targetPhase, cur, 35);
            if (!found) break;
            const dt = found.date;
            if (dt.getTime() > endMs) break;

            const tm = Astronomy.MakeTime(dt);
            const moonLon = getPlanetLon("Moon", tm);
            const jd = dt.getTime() / 86400000 + 2440587.5;
            const T = (jd - 2451545.0) / 36525.0;
            const nnLon = norm360(125.04452 - 1934.136261 * T);
            const distNode = Math.min(angularDiff(moonLon, nnLon), angularDiff(moonLon, norm360(nnLon + 180)));
            const isEclipse = distNode <= (targetPhase === 0 ? 16.5 : 11.5);
            const tipo = isEclipse ? (targetPhase === 0 ? "Eclipse Solar (Lua Nova)" : "Eclipse Lunar (Lua Cheia)") : labelBase;

            const contatos = [];
            for (const pt of pontosNatais) {
                const diff = angularDiff(moonLon, pt.lon);
                if (diff <= 3.0) {
                    contatos.push(`Conjunção a ${pt.nome} (${diff.toFixed(1)}°)`);
                } else if (Math.abs(diff - 180) <= 3.0) {
                    contatos.push(`Oposição a ${pt.nome} (${Math.abs(diff - 180).toFixed(1)}°)`);
                }
            }

            if (contatos.length || isEclipse) {
                const pos = decomposeLon(moonLon);
                const casa = getHouseSI(ascSignIdx, moonLon);
                eventos.push({
                    dataIso: dt.toISOString().slice(0, 10),
                    dataBR: dt.toLocaleDateString("pt-BR"),
                    tipo,
                    isEclipse,
                    posicao: pos.formatado,
                    signo: pos.signo,
                    casaNatal: casa,
                    contatos: contatos.length ? contatos : [`Ativa a Casa ${casa} natal (${pos.signo})`],
                    efeito: targetPhase === 0
                        ? "Semente e abertura de novos ciclos práticos nesta casa."
                        : "Culminação, colheita de resultados ou encerramento de pendências."
                });
            }
            cur = new Date(dt.getTime() + 25 * 86400000);
        }
    };

    searchPhases(0, "Lua Nova");
    searchPhases(180, "Lua Cheia");

    return eventos.sort((a, b) => a.dataIso.localeCompare(b.dataIso));
}

/* 4. Liberação Zodiacal (Zodiacal Releasing) — Nível 1 e Nível 2 */
function calcZodiacalReleasingForLot(lotSignIdx, fortuneSignIdx, birthDateStr, refDate = new Date()) {
    const birthMs = new Date(`${birthDateStr}T12:00:00Z`).getTime();
    const refMs = refDate.getTime();
    const DAY_MS = 86400000;
    const YEAR_DAYS = 360; // Ano profético egípcio (360 dias)

    const isPeak = (sIdx) => [0, 3, 6, 9].includes((sIdx - fortuneSignIdx + 12) % 12);

    let cursorMs = birthMs;
    let sIdx = lotSignIdx;
    let l1Ativo = null;
    const l1Timeline = [];

    for (let i = 0; i < 16; i++) {
        const sNome = SIGNS[sIdx].nome;
        const durYears = ZR_YEARS[sNome];
        const endMs = cursorMs + durYears * YEAR_DAYS * DAY_MS;
        const ativo = refMs >= cursorMs && refMs < endMs;
        const entry = {
            signo: sNome,
            signIndex: sIdx,
            regente: SIGNS[sIdx].regente,
            anos: durYears,
            inicio: new Date(cursorMs).toISOString().slice(0, 10),
            fim: new Date(endMs).toISOString().slice(0, 10),
            culminacao: isPeak(sIdx),
            ativo,
            startMs: cursorMs,
            endMs
        };
        l1Timeline.push(entry);
        if (ativo) l1Ativo = entry;
        cursorMs = endMs;
        sIdx = (sIdx + 1) % 12;
        if (cursorMs > refMs + 30 * 365 * DAY_MS) break;
    }

    // Nível 2 dentro do L1 ativo (incluindo Loosing of the Bond após 12 signos)
    const l2Lista = [];
    if (l1Ativo) {
        let cur2 = l1Ativo.startMs;
        let idx2 = l1Ativo.signIndex;
        let steps = 0;
        while (cur2 < l1Ativo.endMs && steps < 24) {
            let lb = false;
            if (steps === 12) {
                idx2 = (idx2 + 6) % 12; // Afrouxamento de Vínculos (Loosing of the Bond)
                lb = true;
            }
            const sNome = SIGNS[idx2].nome;
            const durMeses = ZR_YEARS[sNome]; // em meses de 30 dias
            const end2 = Math.min(l1Ativo.endMs, cur2 + durMeses * 30 * DAY_MS);
            const ativo2 = refMs >= cur2 && refMs < end2;
            l2Lista.push({
                signo: sNome,
                regente: SIGNS[idx2].regente,
                meses: durMeses,
                inicio: new Date(cur2).toISOString().slice(0, 10),
                fim: new Date(end2).toISOString().slice(0, 10),
                culminacao: isPeak(idx2),
                loosingOfBond: lb,
                ativo: ativo2
            });
            cur2 = end2;
            idx2 = (idx2 + 1) % 12;
            steps++;
        }
    }

    return {
        l1Ativo: l1Ativo ? { ...l1Ativo, startMs: undefined, endMs: undefined } : null,
        l2Ativo: l2Lista.find((x) => x.ativo) || null,
        l2Proximos: l2Lista.filter((x) => x.fim >= refDate.toISOString().slice(0, 10)).slice(0, 6),
        l1Proximos: l1Timeline.filter((x) => x.fim >= refDate.toISOString().slice(0, 10)).slice(0, 5).map(({ startMs, endMs, ...r }) => r)
    };
}

/* 5. Enriquecimento Dinâmico dos 12 Meses (ingresso real do Sol + classificação temática e lento/rápido) */
function enrichDynamic12Months(proximos12Meses, calculo, refDate = new Date()) {
    const ascSignIdx = calculo.angulos.asc.signIndex;
    const baseY = refDate.getUTCFullYear(), baseM = refDate.getUTCMonth();

    const classifyTheme = (a) => {
        const nat = String(a.natal || "").toLowerCase();
        if (a.isRelationshipLot || nat.includes("casamento") || nat.includes("eros") || nat.includes("união") || nat.includes("descendente") || [5, 7].includes(Number(a.natalCasa))) return "relacionamentos";
        if (nat.includes("meio do céu") || [2, 10, 11].includes(Number(a.natalCasa))) return "carreira";
        if (nat === "lua" || nat === "ascendente" || [1, 6, 8, 12].includes(Number(a.natalCasa))) return "saude";
        return "geral";
    };

    return (proximos12Meses || []).map((mes, idx) => {
        const dtIni = new Date(Date.UTC(baseY, baseM + idx, 2, 12, 0, 0));
        const dtFim = new Date(Date.UTC(baseY, baseM + idx + 1, 0, 12, 0, 0));
        const solIniLon = getPlanetLon("Sun", Astronomy.MakeTime(dtIni));
        const solFimLon = getPlanetLon("Sun", Astronomy.MakeTime(dtFim));
        const sIni = getSignName(solIniLon), sFim = getSignName(solFimLon);
        const cIni = getHouseSI(ascSignIdx, solIniLon), cFim = getHouseSI(ascSignIdx, solFimLon);

        const solDinamico = sIni === sFim
            ? `O Sol percorre ${sIni} (Casa ${cIni} natal)`
            : `O Sol transita de ${sIni} (Casa ${cIni}) para ${sFim} (Casa ${cFim})`;

        const venLon = getPlanetLon("Venus", Astronomy.MakeTime(new Date(Date.UTC(baseY, baseM + idx, 15, 12, 0, 0))));
        const marLon = getPlanetLon("Mars", Astronomy.MakeTime(new Date(Date.UTC(baseY, baseM + idx, 15, 12, 0, 0))));
        const climaDinamico = `${solDinamico}, enquanto Vênus atua em ${getSignName(venLon)} (Casa ${getHouseSI(ascSignIdx, venLon)}) e Marte movimenta ${getSignName(marLon)} (Casa ${getHouseSI(ascSignIdx, marLon)}).`;

        const fonte = Array.isArray(mes.todosAspectos) && mes.todosAspectos.length ? mes.todosAspectos : (mes.aspectos || []);
        const enriquecidos = fonte.map((a) => ({
            ...a,
            tema: classifyTheme(a),
            velocidade: ["Saturno", "Júpiter", "Nodo Norte", "Nodo Sul"].includes(a.transito) ? "lento" : "rapido"
        }));

        return {
            ...mes,
            climaDinamico,
            aspectosEnriquecidos: enriquecidos
        };
    });
}

function buildPrevisoesExtra(calculo, mapa, refDate = new Date()) {
    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    let idade = refDate.getUTCFullYear() - bYear;
    if (refDate.getUTCMonth() + 1 < bMonth || (refDate.getUTCMonth() + 1 === bMonth && refDate.getUTCDate() < bDay)) idade -= 1;
    idade = Math.max(0, idade);

    const profMult = calcMultipleProfections(calculo, idade);
    const conv = calcConvergenceAndSR(calculo, profMult);
    const lunacoes = calcLunationsAndEclipses(calculo, refDate);

    const fort = (calculo.partes || []).find((p) => p.nome === "Fortuna") || calculo.partes?.[0];
    const esp = (calculo.partes || []).find((p) => p.nome === "Espírito") || calculo.partes?.[1];
    const fortIdx = fort?.signIndex ?? calculo.angulos.asc.signIndex;
    const espIdx = esp?.signIndex ?? calculo.angulos.mc.signIndex;

    const liberacaoZodiacal = {
        fortuna: calcZodiacalReleasingForLot(fortIdx, fortIdx, mapa.dataNascimento, refDate),
        espirito: calcZodiacalReleasingForLot(espIdx, fortIdx, mapa.dataNascimento, refDate)
    };

    const mesesDinamicos = enrichDynamic12Months(calculo.proximos12Meses, calculo, refDate);

    return {
        dataReferencia: refDate.toISOString().slice(0, 10),
        idade,
        profeccoesMultiplas: profMult,
        selosTestemunho: conv.selosTestemunho,
        alertaSeitaRS: conv.alertaSeitaRS,
        sobreposicoesRS: conv.sobreposicoesRS,
        lunacoesEclipses: lunacoes,
        liberacaoZodiacal,
        mesesDinamicos
    };
}

/* 6. Boletim Preditivo Personalizado (HTML curto para PDF de 2 a 4 páginas) */
function buildPredictiveBulletinHTML(mapa, calculo, extra) {
    const f = calculo.firdaria;
    const pr = calculo.profeccoes;
    const rs = calculo.revolucaoSolar;
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Boletim Preditivo — ${mapa.nome}</title>
  <style>
    @page { size: A4 portrait; margin: 16mm 14mm; }
    body { font-family: Georgia, serif; color: #1f1a14; background: #faf6ec; margin: 0; padding: 20px; line-height: 1.5; font-size: 10.5pt; }
    .wrap { max-width: 780px; margin: 0 auto; background: #fffdf8; padding: 24px 28px; border: 1px solid #d4c39c; border-radius: 10px; }
    h1 { margin: 0 0 4px; font-size: 18pt; color: #6e4e18; }
    h2 { font-size: 12.5pt; color: #7b571b; border-left: 3.5px solid #b58932; padding-left: 10px; margin: 18px 0 8px; }
    .meta { font-size: 9pt; color: #625645; margin-bottom: 14px; }
    .box { background: #f8f2e4; border: 1px solid #dfd0b0; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; break-inside: avoid; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 9pt; }
    th, td { border: 1px solid #dfd0b0; padding: 6px 8px; text-align: left; }
    th { background: #f2e7cf; color: #5c4010; }
    .btn-print { position: fixed; top: 14px; right: 18px; background: #8b621c; color: #fff; border: none; padding: 9px 14px; border-radius: 8px; cursor: pointer; font-weight: 700; }
    @media print { body { background: #fff; padding: 0; } .wrap { border: none; padding: 0; } .btn-print { display: none; } }
  </style>
</head>
<body>
  <button class="btn-print" onclick="window.print()">🖨 Guardar / Imprimir Boletim PDF</button>
  <div class="wrap">
    <h1>Boletim Preditivo — ${mapa.nome}</h1>
    <div class="meta">Referência: ${extra.dataReferencia} (${extra.idade} anos) · Seita Natal: ${calculo.seita} · Gerado por Pégasus (Astrologia Árabe &amp; Medieval)</div>

    <h2>1. Panorama Integrado &amp; Selos de Convergência</h2>
    <div class="box">
      <p><strong>Firdaria Vigente:</strong> ${f?.ativo?.planeta || "—"}${f?.subAtivo ? ` / ${f.subAtivo.subRegente}` : ""} · <strong>Profecção Anual:</strong> Casa ${pr?.atual?.casa || "—"} (${pr?.atual?.signo || "—"} · Senhor do Ano: ${pr?.atual?.senhorAno || "—"}) · <strong>Revolução Solar:</strong> ASC ${rs?.ascendenteSR || "—"} (Casa ${rs?.ascSRNaCasaNatal || "—"} natal).</p>
      ${extra.alertaSeitaRS ? `<p><strong>Seita RS × Natal:</strong> ${extra.alertaSeitaRS.texto}</p>` : ""}
      ${extra.selosTestemunho.length ? `<p><strong>Selos de Convergência:</strong> ${extra.selosTestemunho.map((s) => `${s.planeta} [${s.selo}: ${s.fontes.join(" + ")}]`).join(" · ")}</p>` : ""}
    </div>

    <h2>2. Profecções Múltiplas &amp; Liberação Zodiacal</h2>
    <table>
      <thead><tr><th>Ponto Profectado</th><th>Tema</th><th>Signo Ativado</th><th>Casa Natal</th><th>Regente</th></tr></thead>
      <tbody>
        ${Object.entries(extra.profeccoesMultiplas).map(([k, v]) => `<tr><td><strong>${k.toUpperCase()}</strong></td><td>${v.tema}</td><td>${v.signo}</td><td>Casa ${v.casaNatal}</td><td>${v.regente}</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="box">
      <strong>Liberação Zodiacal (Atual):</strong>
      Espírito (Carreira): Nível 1 <strong>${extra.liberacaoZodiacal.espirito.l1Ativo?.signo || "—"}</strong> / Nível 2 <strong>${extra.liberacaoZodiacal.espirito.l2Ativo?.signo || "—"}</strong> ·
      Fortuna (Saúde/Finanças): Nível 1 <strong>${extra.liberacaoZodiacal.fortuna.l1Ativo?.signo || "—"}</strong> / Nível 2 <strong>${extra.liberacaoZodiacal.fortuna.l2Ativo?.signo || "—"}</strong>.
    </div>

    <h2>3. Eclipses e Lunações sobre o Mapa Natal (12 Meses)</h2>
    <table>
      <thead><tr><th>Data</th><th>Evento</th><th>Posição &amp; Casa</th><th>Ativação Natal</th></tr></thead>
      <tbody>
        ${extra.lunacoesEclipses.slice(0, 10).map((l) => `<tr><td>${l.dataBR}</td><td><strong>${l.tipo}</strong></td><td>${l.posicao} (C.${l.casaNatal})</td><td>${l.contatos.join("; ")}</td></tr>`).join("")}
      </tbody>
    </table>

    <h2>4. Próximos 12 Meses — Clima Dinâmico &amp; Gatilhos</h2>
    ${extra.mesesDinamicos.map((m) => `
      <div class="box">
        <strong>${m.rotuloMes}</strong> — ${m.cabecalhoCurto}
        <p style="margin:4px 0;">${m.climaDinamico}</p>
        <ul style="margin:4px 0 0; padding-left:16px; font-size:9pt;">
          ${(m.aspectos || []).slice(0, 4).map((a) => `<li><strong>${a.transito} ${a.glyph} ${a.natal}</strong> (${a.aspecto}, ${a.faixa}) — ${a.texto}</li>`).join("")}
        </ul>
      </div>`).join("")}
  </div>
</body>
</html>`;
}

module.exports = {
    buildPrevisoesExtra,
    buildPredictiveBulletinHTML
};