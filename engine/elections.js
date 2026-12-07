const { norm360, calculateChartPositions } = require("./ephemeris");
const { analyzeTraditionalChart } = require("./traditional");
const { analyzeToday } = require("./today");
const { KAMEAS } = require("./kameas");

const SIGNS_META = [
    { nome: "Áries", regente: "Marte" },
    { nome: "Touro", regente: "Vênus" },
    { nome: "Gêmeos", regente: "Mercúrio" },
    { nome: "Câncer", regente: "Lua" },
    { nome: "Leão", regente: "Sol" },
    { nome: "Virgem", regente: "Mercúrio" },
    { nome: "Libra", regente: "Vênus" },
    { nome: "Escorpião", regente: "Marte" },
    { nome: "Sagitário", regente: "Júpiter" },
    { nome: "Capricórnio", regente: "Saturno" },
    { nome: "Aquário", regente: "Saturno" },
    { nome: "Peixes", regente: "Júpiter" }
];

const HOUSE_TOPICS = {
    1: { nome: "Casa 1", arabe: "al-Ṭāliʿ", tema: "Eu, corpo e vitalidade geral" },
    2: { nome: "Casa 2", arabe: "al-Māl", tema: "Riqueza, recursos e sustento" },
    3: { nome: "Casa 3", arabe: "al-Ikhwah", tema: "Irmãos, comunicação e trajetos curtos" },
    4: { nome: "Casa 4", arabe: "al-Ābāʾ", tema: "Lar, raízes, imóveis e fundações" },
    5: { nome: "Casa 5", arabe: "al-Awlād", tema: "Criatividade, filhos, prazer e fortuna" },
    6: { nome: "Casa 6", arabe: "al-Maraḍ", tema: "Saúde, rotina e serviço" },
    7: { nome: "Casa 7", arabe: "al-Azwāj", tema: "Parcerias, sócios, cônjuge e acordos" },
    8: { nome: "Casa 8", arabe: "al-Mawt", tema: "Bens compartilhados, heranças e crises" },
    9: { nome: "Casa 9", arabe: "al-Safar", tema: "Viagens longas, justiça, fé e estudos" },
    10: { nome: "Casa 10", arabe: "al-Sulṭān", tema: "Carreira, autoridade, honra e ofício" },
    11: { nome: "Casa 11", arabe: "al-Rajāʾ", tema: "Esperanças, amigos e aliados" },
    12: { nome: "Casa 12", arabe: "al-Aʿdāʾ", tema: "Recolhimento, bastidores e provas ocultas" }
};

const PLANET_CORRESPONDENCES = {
    Sol: {
        arabe: "al-Shams",
        incenso: "Olíbano (al-Lubān al-Dhakarī)",
        metal: "Ouro (al-Dhahab)",
        erva: "Açafrão, louro e olíbano",
        cor: "Dourado, amarelo",
        pedra: "Rubi",
        anjo: "Rūqiyāʾīl",
        funcao: "Soberania — Regente supremo da esfera solar; patrono da honra, liderança e petições à autoridade."
    },
    Lua: {
        arabe: "al-Qamar",
        incenso: "Cânfora e sândalo branco (al-Kāfūr)",
        metal: "Prata (al-Fiḍḍa)",
        erva: "Jasmim, salgueiro e mirto",
        cor: "Prata, branco perolado",
        pedra: "Pérola ou pedra da lua",
        anjo: "Jibrāʾīl",
        funcao: "Mensagens e Movimento — Governa os ciclos, viagens, recepção pública e fluxos cotidianos."
    },
    Mercúrio: {
        arabe: "ʿUṭārid",
        incenso: "Mástick e estoraque (al-Maṣṭakā)",
        metal: "Mercúrio / ligas metálicas",
        erva: "Erva-doce, lavanda e manjerona",
        cor: "Tons mesclados, azul-esverdeado",
        pedra: "Ágata ou esmeralda clara",
        anjo: "Mīkāʾīl",
        funcao: "Inteligência e Escrita — Rege contratos, comércio, cálculo, negociação e clareza mental."
    },
    Vênus: {
        arabe: "al-Zuhrah",
        incenso: "Sândalo vermelho, rosa e almíscar",
        metal: "Cobre (al-Nuḥās)",
        erva: "Rosa, mirto e verbena",
        cor: "Verde, rosa suave",
        pedra: "Esmeralda ou lápis-lazúli",
        anjo: "ʿAnyāʾīl",
        funcao: "Harmonia e Afeto — Patrona da concórdia, encontros românticos, artes e alianças agradáveis."
    },
    Marte: {
        arabe: "al-Mirrīkh",
        incenso: "Sangue de dragão e pimenta",
        metal: "Ferro (al-Ḥadīd)",
        erva: "Arruda, absinto e gengibre",
        cor: "Vermelho intenso",
        pedra: "Jaspe vermelho ou cornalina",
        anjo: "Samsamāʾīl",
        funcao: "Coragem e Firmeza — Concede ímpeto decisivo, defesa, corte limpo e vigor."
    },
    Júpiter: {
        arabe: "al-Mushtarī",
        incenso: "Aloés (ʿŪd) e benjoim",
        metal: "Estanho (al-Qaṣdīr)",
        erva: "Sálvia, cravo e noz-moscada",
        cor: "Azul-real, púrpura",
        pedra: "Safira ou ametista",
        anjo: "Ṣarfiyāʾīl",
        funcao: "Prosperidade e Justiça — Governa expansão, honra justa, riqueza estável e concórdia."
    },
    Saturno: {
        arabe: "Zuḥal",
        incenso: "Mirra e estoraque negro (al-Murr)",
        metal: "Chumbo (al-Raṣāṣ)",
        erva: "Cipreste, mirra e cominho negro",
        cor: "Preto, índigo escuro",
        pedra: "Ônix ou obsidiana",
        anjo: "Kasfiyāʾīl",
        funcao: "Estrutura e Paciência — Sustenta obras duradouras, imóveis, disciplina e prudência."
    }
};

const MANSION_ANGELS = [
    "Geniel", "Enediel", "Anixiel", "Azariel", "Gabriel", "Dirachiel", "Scheliel",
    "Amnediel", "Barbiel", "Ardefiel", "Neciel", "Abdizuel", "Jazeriel", "Ergediel",
    "Ataliel", "Azeruel", "Adriel", "Egibiel", "Amutiel", "Kyriel", "Bethnael",
    "Geliel", "Requiel", "Abrinael", "Aziel", "Tagriel", "Alheniel", "Amnixiel"
];

const BEHENIAN_STARS = [
    { nome: "Algol", arabe: "Raʾs al-Ghūl", lon2025: 56.48, natureza: "Saturno / Marte (Maléfica)", pedra: "Diamante" },
    { nome: "Alcíone", arabe: "al-Thurayyā", lon2025: 60.30, natureza: "Lua / Marte (Benéfica)", pedra: "Cristal de rocha" },
    { nome: "Aldebarã", arabe: "al-Dabarān", lon2025: 70.10, natureza: "Marte / Vênus (Real · Leste)", pedra: "Rubi" },
    { nome: "Capella", arabe: "al-ʿAyyūq", lon2025: 82.17, natureza: "Júpiter / Saturno (Benéfica)", pedra: "Safira" },
    { nome: "Sírius", arabe: "al-Shiʿrā al-ʿAbūr", lon2025: 104.40, natureza: "Júpiter / Marte (Benéfica)", pedra: "Berilo" },
    { nome: "Prócion", arabe: "al-Shiʿrā al-Shāmiyyah", lon2025: 116.10, natureza: "Mercúrio / Marte (Benéfica)", pedra: "Ágata" },
    { nome: "Regulus", arabe: "Qalb al-Asad", lon2025: 150.15, natureza: "Marte / Júpiter (Real · Norte)", pedra: "Granada" },
    { nome: "Alkaid", arabe: "al-Qāʾid", lon2025: 177.28, natureza: "Marte / Vênus (Marcial)", pedra: "Magnetita" },
    { nome: "Algorab", arabe: "al-Ghurāb", lon2025: 193.77, natureza: "Marte / Saturno (Maléfica)", pedra: "Ônix" },
    { nome: "Spica", arabe: "al-Simāk al-Aʿzal", lon2025: 204.15, natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Esmeralda" },
    { nome: "Arcturus", arabe: "al-Simāk al-Rāmiḥ", lon2025: 204.55, natureza: "Marte / Júpiter (Benéfica)", pedra: "Jaspe" },
    { nome: "Alphecca", arabe: "al-Fakkah", lon2025: 222.62, natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Topázio" },
    { nome: "Antares", arabe: "Qalb al-ʿAqrab", lon2025: 250.12, natureza: "Marte / Júpiter (Real · Oeste)", pedra: "Ametista" },
    { nome: "Vega", arabe: "al-Nasr al-Wāqiʿ", lon2025: 285.63, natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Crisólita" },
    { nome: "Deneb Algedi", arabe: "Dhanab al-Jady", lon2025: 323.88, natureza: "Saturno / Júpiter (Benéfica)", pedra: "Calcedônia" }
];

const PURPOSES = {
    negocio: {
        label: "Lançar negócio ou produto",
        arabe: "Ibtidāʾ al-Tijārah",
        sobre: "Abertura de empresas, lançamento de produtos, marcas ou iniciativas comerciais com foco em lucro e solidez.",
        casas: [1, 2, 10],
        significadores: ["Mercúrio", "Júpiter"],
        horasBoas: ["Mercúrio", "Júpiter", "Sol"],
        horasHostis: ["Marte", "Saturno"]
    },
    financas: {
        label: "Investimentos e decisões financeiras",
        arabe: "al-Māl wa al-Istithmār",
        sobre: "Alocação de capital, compra de ativos, planejamento patrimonial e acordos financeiros.",
        casas: [1, 2, 8],
        significadores: ["Júpiter", "Mercúrio"],
        horasBoas: ["Júpiter", "Mercúrio", "Sol"],
        horasHostis: ["Marte", "Saturno"]
    },
    negociacao: {
        label: "Negociações e disputas",
        arabe: "al-Mufāwaḍāt",
        sobre: "Mediações, fechamento de propostas, acordos comerciais e conversas estratégicas.",
        casas: [1, 7, 10],
        significadores: ["Mercúrio", "Vênus"],
        horasBoas: ["Mercúrio", "Vênus", "Júpiter"],
        horasHostis: ["Marte"]
    },
    contrato: {
        label: "Firma de contratos e acordos",
        arabe: "al-ʿUqūd wa al-Mawāthīq",
        sobre: "Assinatura de documentos, parcerias formais, escrituras e compromissos de médio ou longo prazo.",
        casas: [1, 3, 7],
        significadores: ["Mercúrio", "Vênus"],
        horasBoas: ["Mercúrio", "Júpiter", "Vênus", "Sol"],
        horasHostis: ["Saturno"]
    },
    acao_judicial: {
        label: "Apresentação de causas judiciais",
        arabe: "Rafʿ al-Daʿwā",
        sobre: "Protocolo de petições, ações formais e demandas legais buscando justiça e clareza.",
        casas: [1, 7, 9],
        significadores: ["Júpiter", "Mercúrio"],
        horasBoas: ["Júpiter", "Mercúrio", "Sol"],
        horasHostis: ["Saturno", "Marte"]
    },
    audiencia: {
        label: "Comparecências judiciais e audiências",
        arabe: "al-Ḥuḍūr fī al-Maḥkamah",
        sobre: "Audiências, sustentações e encontros diante de juízes ou autoridades legais.",
        casas: [1, 9, 10],
        significadores: ["Júpiter"],
        horasBoas: ["Júpiter", "Mercúrio", "Sol"],
        horasHostis: ["Saturno"]
    },
    autoridade: {
        label: "Busca de autoridade e aprovação",
        arabe: "Ṭalab al-Riʾāsah",
        sobre: "Pedidos a superiores, promoções, licenças, cargos públicos e reconhecimento.",
        casas: [1, 10, 11],
        significadores: ["Sol", "Júpiter"],
        horasBoas: ["Sol", "Júpiter"],
        horasHostis: ["Saturno"]
    },
    emprego: {
        label: "Solicitações de emprego e currículos",
        arabe: "Ṭalab al-ʿAmal",
        sobre: "Envio de candidaturas, portfólios e propostas profissionais.",
        casas: [1, 6, 10],
        significadores: ["Mercúrio", "Sol"],
        horasBoas: ["Mercúrio", "Sol", "Júpiter"],
        horasHostis: ["Saturno"]
    },
    entrevista: {
        label: "Entrevistas de trabalho e reuniões",
        arabe: "Muqābalat al-ʿAmal",
        sobre: "Entrevistas, apresentações executivas e reuniões decisivas de carreira.",
        casas: [1, 7, 10],
        significadores: ["Sol", "Júpiter", "Mercúrio"],
        horasBoas: ["Sol", "Júpiter", "Mercúrio"],
        horasHostis: ["Marte"]
    },
    noivado: {
        label: "Propostas de casamento e compromissos",
        arabe: "al-Khiṭbah",
        sobre: "Pedidos de namoro, noivado e formalização de vínculos afetivos.",
        casas: [1, 5, 7],
        significadores: ["Mercúrio", "Vênus"],
        horasBoas: ["Vênus", "Mercúrio", "Lua", "Júpiter"],
        horasHostis: ["Saturno", "Marte"]
    },
    casamento: {
        label: "Dia da boda e matrimônio",
        arabe: "al-Nikāḥ",
        sobre: "Cerimônias de casamento e união civil ou religiosa visando harmonia duradoura.",
        casas: [1, 5, 7],
        significadores: ["Vênus", "Lua"],
        horasBoas: ["Vênus", "Lua", "Júpiter", "Mercúrio"],
        horasHostis: ["Saturno", "Marte"]
    },
    romance: {
        label: "Planejamento de encontros românticos",
        arabe: "Liqāʾ al-Ḥubb",
        sobre: "Primeiros encontros, saídas românticas, reavivar o romance ou qualquer encontro ligado ao amor. Cria atração e conexões memoráveis.",
        casas: [1, 5, 7],
        significadores: ["Vênus", "Lua"],
        horasBoas: ["Vênus", "Lua", "Júpiter", "Sol"],
        horasHostis: ["Saturno", "Marte"]
    },
    amizade: {
        label: "Amizades e alianças",
        arabe: "al-Ṣadāqah wa al-Taḥāluf",
        sobre: "Formação de redes de apoio, reconciliações e fortalecimento de amizades.",
        casas: [1, 7, 11],
        significadores: ["Júpiter", "Vênus", "Mercúrio"],
        horasBoas: ["Júpiter", "Vênus", "Mercúrio", "Lua"],
        horasHostis: ["Saturno", "Marte"]
    },
    viagem: {
        label: "Viagens e travessias",
        arabe: "al-Safar",
        sobre: "Partida de viagens, deslocamentos longos e mudanças buscando trajeto seguro.",
        casas: [1, 3, 9],
        significadores: ["Lua", "Mercúrio"],
        horasBoas: ["Lua", "Mercúrio", "Sol", "Júpiter", "Vênus"],
        horasHostis: ["Saturno", "Marte"]
    },
    saude: {
        label: "Procedimentos médicos e cura",
        arabe: "al-ʿIlāj wa al-Shifāʾ",
        sobre: "Início de tratamentos, consultas e cuidados voltados à recuperação física.",
        casas: [1, 6, 10],
        significadores: ["Lua"],
        horasBoas: ["Júpiter", "Sol", "Vênus", "Lua"],
        horasHostis: ["Marte"]
    },
    imoveis: {
        label: "Propriedades e bens imóveis",
        arabe: "Shirāʾ al-ʿAqār",
        sobre: "Compra, venda, locação ou início de obras em terrenos e imóveis.",
        casas: [1, 4, 7],
        significadores: ["Júpiter"],
        horasBoas: ["Saturno", "Lua", "Júpiter", "Vênus", "Sol"],
        horasHostis: ["Marte", "Mercúrio"]
    }
};

const ASPECTS = [
    { angle: 0, nome: "Conjunção", natureza: "foco" },
    { angle: 60, nome: "Sextil", natureza: "harmonia" },
    { angle: 90, nome: "Quadratura", natureza: "tensão" },
    { angle: 120, nome: "Trígono", natureza: "harmonia" },
    { angle: 180, nome: "Oposição", natureza: "tensão" }
];

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function getPrecessedStarLon(star, date) {
    const year = date.getUTCFullYear() + date.getUTCMonth() / 12;
    const precessionDeg = ((year - 2025) * 50.29) / 3600;
    return norm360(star.lon2025 + precessionDeg);
}

function findNextMoonApplication(transitPlanets) {
    const moon = transitPlanets.Lua;
    let best = null;

    for (const other of Object.values(transitPlanets)) {
        if (other.nome === "Lua") continue;
        for (const asp of ASPECTS) {
            const diff = angularDiff(moon.lon, other.lon);
            const orb = Math.abs(diff - asp.angle);
            if (orb <= 8) {
                const futureDiff = angularDiff(moon.lon + moon.speed * (0.5 / 24), other.lon + other.speed * (0.5 / 24));
                const applying = Math.abs(futureDiff - asp.angle) < orb;
                if (applying && (!best || orb < best.orb)) {
                    best = {
                        planeta: other.nome,
                        arabe: other.arabe,
                        aspecto: asp.nome,
                        natureza: asp.natureza,
                        orb: Number(orb.toFixed(2))
                    };
                }
            }
        }
    }
    return best;
}

function evaluateSpecificMoment(mapa, dateStr, purposeKey = "negocio") {
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const hoje = analyzeToday(mapa, targetDate.toISOString());
    const natal = hoje.natal;
    const transit = hoje.transito;
    const purpose = PURPOSES[purposeKey] || PURPOSES.negocio;
    const sigName = purpose.significadores[0];
    const sig = transit.planetas[sigName];
    const moon = transit.planetas.Lua;
    const sun = transit.planetas.Sol;
    const currentHour = hoje.horasPlanetarias.currentHour;
    const ascSignIdx = transit.angulos.asc.signIndex;

    let score = 50;
    const breakdown = [];
    const highlights = [];

    const addRule = (label, delta, isHighlight = false) => {
        score = Math.max(0, Math.min(100, score + delta));
        breakdown.push({ label, delta });
        if (isHighlight && delta > 0) highlights.push({ label, delta });
    };

    // 1. Condições gerais dos planetas da eleição
    for (const p of Object.values(transit.planetas)) {
        if (p.dignidades.some((d) => d.includes("Exílio"))) {
            breakdown.push({ label: `${p.nome} (${p.arabe}) em exílio (${p.signo})`, delta: p.nome === sigName ? -6 : -2 });
            score = Math.max(0, score - (p.nome === sigName ? 6 : 2));
        } else if (p.dignidades.some((d) => d.includes("Queda"))) {
            breakdown.push({ label: `${p.nome} (${p.arabe}) em queda (${p.signo})`, delta: p.nome === sigName ? -8 : -2 });
            score = Math.max(0, score - (p.nome === sigName ? 8 : 2));
        }
        if (p.retrograde) {
            breakdown.push({ label: `${p.nome} (${p.arabe}) em retrogradação`, delta: p.nome === sigName ? -6 : -2 });
            score = Math.max(0, score - (p.nome === sigName ? 6 : 2));
        }
    }

    // 2. Dignidade essencial do significador
    if (sig.essentialScore > 0) {
        addRule(`${sig.nome} (${sig.arabe}) com dignidade (${sig.dignidades.join(", ")})`, sig.essentialScore * 2, true);
    }
    const sunDist = angularDiff(sig.lon, sun.lon);
    if (sig.nome !== "Sol" && sunDist <= 8.5) {
        addRule(`${sig.nome} em combustão (${sunDist.toFixed(1)}° do Sol)`, -8);
    }

    // 3. Condição Lunar & Aplicação
    if (hoje.lua.foraDeCurso) addRule("Lua fora de curso (Khāliyah al-Masīr)", -8);
    else addRule("Lua em curso com aplicação ativa", +4);

    if (hoje.lua.viaCombusta) addRule("Lua atravessando a Via Combusta", -6);

    const elongation = norm360(moon.lon - sun.lon);
    if (elongation < 180) addRule("Lua crescente (luz em aumento)", +4, true);

    const moonApp = findNextMoonApplication(transit.planetas);
    if (moonApp) {
        const isBenefic = ["Júpiter", "Vênus", "Sol"].includes(moonApp.planeta) && moonApp.natureza !== "tensão";
        addRule(
            `Lua em aplicação por ${moonApp.aspecto.toLowerCase()} a ${moonApp.planeta} (${moonApp.arabe})`,
            isBenefic ? +4 : moonApp.natureza === "tensão" ? -4 : +2,
            isBenefic
        );
    }

    // 4. Mansão Lunar
    if (hoje.lua.mansao.nat === "Saʿd") {
        addRule(`Lua na Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}): favorável para esta eleição`, +5, true);
    } else if (hoje.lua.mansao.nat === "Naḥs") {
        addRule(`Lua na Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}): cautela`, -5);
    }

    // 5. Hora planetária
    if (purpose.horasBoas.includes(currentHour.planeta)) {
        addRule(`Hora planetária favorável (${currentHour.planeta})`, +6, true);
    } else if (purpose.horasHostis.includes(currentHour.planeta)) {
        addRule(`Hora planetária cautelosa (${currentHour.planeta})`, -5);
    }

    // 6. Análise dos regentes das casas-chave do propósito
    const houseRulers = purpose.casas.map((hNum) => {
        const signIdx = (ascSignIdx + hNum - 1) % 12;
        const signMeta = SIGNS_META[signIdx];
        const rulerPlanet = transit.planetas[signMeta.regente];
        return {
            casa: hNum,
            signo: signMeta.nome,
            regente: rulerPlanet.nome,
            regenteArabe: rulerPlanet.arabe,
            emSigno: rulerPlanet.signo,
            emCasa: rulerPlanet.house,
            score: rulerPlanet.totalScore,
            tema: HOUSE_TOPICS[hNum].tema
        };
    });

    // 7. Aspectos entre os senhores (Regente da Casa 1 vs Regente da casa principal do assunto)
    const lordAspects = [];
    if (houseRulers.length >= 2) {
        const r1 = transit.planetas[houseRulers[0].regente];
        const targetHouse = houseRulers[houseRulers.length - 1];
        const rTarget = transit.planetas[targetHouse.regente];
        if (r1 && rTarget && r1.nome !== rTarget.nome) {
            const diff = angularDiff(r1.lon, rTarget.lon);
            for (const asp of ASPECTS) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= 7) {
                    const futDiff = angularDiff(r1.lon + r1.speed * (0.5 / 24), rTarget.lon + rTarget.speed * (0.5 / 24));
                    const applying = Math.abs(futDiff - asp.angle) < orb;
                    lordAspects.push({
                        de: `${r1.nome} (${r1.arabe})`,
                        aspecto: asp.nome,
                        para: `Senhor da Casa ${targetHouse.casa} (${rTarget.nome})`,
                        applying,
                        orb: Number(orb.toFixed(2)),
                        texto: `O Senhor do Ascendente encontra-se com o Senhor da Casa ${targetHouse.casa} — os dois protagonistas do assunto em conversa direta.`
                    });
                    break;
                }
            }
        }
    }

    // 8. Relação com o Mapa Natal (Silat bi-Khāriṭatik)
    const natalHarmonias = [];
    const natalPrecaucoes = [];

    const jupToAsc = angularDiff(transit.planetas.Júpiter.lon, natal.angulos.asc.lon);
    if (Math.abs(jupToAsc - 120) <= 5 || jupToAsc <= 5 || Math.abs(jupToAsc - 60) <= 5) {
        natalHarmonias.push({ texto: "Júpiter (al-Mushtarī) harmoniza com seu Ascendente natal", delta: +8 });
        addRule("Júpiter harmoniza com seu Ascendente natal", +8);
    }

    const moonToBenefic = Math.min(
        angularDiff(moon.lon, natal.planetas.Júpiter.lon),
        angularDiff(moon.lon, natal.planetas.Vênus.lon)
    );
    if (moonToBenefic <= 6 || Math.abs(moonToBenefic - 120) <= 5 || Math.abs(moonToBenefic - 60) <= 5) {
        natalHarmonias.push({ texto: "A Lua da eleição harmoniza com Júpiter/Vênus do seu mapa natal", delta: +6 });
        addRule("Lua da eleição harmoniza com Júpiter/Vênus natal", +6);
    }

    const eleAscInNatalHouse = ((ascSignIdx - natal.angulos.asc.signIndex + 12) % 12) + 1;
    if ([1, 5, 7, 10, 11].includes(eleAscInNatalHouse)) {
        natalHarmonias.push({
            texto: `O Ascendente da eleição cai na sua Casa ${eleAscInNatalHouse}ª natal (${transit.angulos.asc.signo}) — canal favorável`,
            delta: +5
        });
        addRule(`Ascendente da eleição ativa sua Casa ${eleAscInNatalHouse}ª natal`, +5);
    }

    const marsToNatalMoon = angularDiff(transit.planetas.Marte.lon, natal.planetas.Lua.lon);
    if (Math.abs(marsToNatalMoon - 90) <= 5 || Math.abs(marsToNatalMoon - 180) <= 5) {
        natalPrecaucoes.push({ texto: "Marte (al-Mirrīkh) forma aspecto tenso com sua Lua natal", delta: -8 });
        addRule("Marte em tensão com sua Lua natal", -8);
    }

    const satToNatalSun = angularDiff(transit.planetas.Saturno.lon, natal.planetas.Sol.lon);
    if (Math.abs(satToNatalSun - 90) <= 5 || Math.abs(satToNatalSun - 180) <= 5) {
        natalPrecaucoes.push({ texto: "Saturno (Zuḥal) forma aspecto tenso com seu Sol natal", delta: -8 });
        addRule("Saturno em tensão com seu Sol natal", -8);
    }

    // Ponte natal do regente da hora
    const hourPlanetNatal = natal.planetas[currentHour.planeta];
    const natalHouseInfo = HOUSE_TOPICS[hourPlanetNatal?.house || 1];
    const natalBridge = hourPlanetNatal
        ? `${currentHour.planeta} encontra-se na sua Casa ${hourPlanetNatal.house}ª (${hourPlanetNatal.signo} — ${natalHouseInfo.arabe}, ${natalHouseInfo.tema.toLowerCase()}). Considere como esta posição interage com o momento da eleição.`
        : "";

    const label = score >= 70 ? "Excelente" : score >= 50 ? "Bom" : "Desfavorável";

    return {
        dataIso: targetDate.toISOString(),
        proposito: purpose,
        significador: sigName,
        horaRegente: currentHour.planeta,
        horaRegenteArabe: PLANET_CORRESPONDENCES[currentHour.planeta]?.arabe || "",
        janelaHora: `${currentHour.inicio} – ${currentHour.fim}`,
        diaRegente: hoje.horasPlanetarias.regenteDia,
        diaAnjo: hoje.horasPlanetarias.anjoDia.anjo,
        ascFormatado: transit.angulos.asc.formatado,
        mcFormatado: transit.angulos.mc.formatado,
        score,
        label,
        highlights: highlights.slice(0, 3),
        natalBridge,
        breakdown,
        configCeleste: {
            luaSigno: moon.signo,
            luaFormatado: moon.formatado,
            ascFormatado: transit.angulos.asc.formatado,
            mansao: {
                ...hoje.lua.mansao,
                anjo: MANSION_ANGELS[(hoje.lua.mansao.n - 1) % 28]
            },
            aplicacaoLunar: moonApp
        },
        regentesCasas: houseRulers,
        aspectosSenhores: lordAspects,
        relacaoNatal: {
            harmonias: natalHarmonias,
            precaucoes: natalPrecaucoes
        },
        posicoesPlanetarias: Object.values(transit.planetas).map((p) => ({
            nome: p.nome,
            arabe: p.arabe,
            signo: p.signo,
            formatado: p.formatado,
            retrograde: p.retrograde
        })),
        correspondencias: PLANET_CORRESPONDENCES[currentHour.planeta]
    };
}

function searchBestElections(mapa, startIso, endIso, purposeKey = "negocio", limit = 12, sortBy = "qualidade") {
    const start = new Date(startIso || Date.now());
    const end = new Date(endIso || start.getTime() + 30 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 180 * 86400000));

    const results = [];
    const totalDays = Math.max(1, (maxEnd - start) / 86400000);
    const stepHours = totalDays > 90 ? 12 : totalDays > 30 ? 6 : 3;
    const stepMs = stepHours * 3600000;

    for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
        const evalRes = evaluateSpecificMoment(mapa, new Date(ms).toISOString(), purposeKey);
        if (evalRes.score >= 50) results.push(evalRes);
    }

    if (sortBy === "proximo") {
        return results.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso)).slice(0, limit);
    }
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

function searchTalismans(mapa, kind = "planetarios", startIso, endIso, limit = 12) {
    const start = new Date(startIso || Date.now());
    const end = new Date(endIso || start.getTime() + 30 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 90 * 86400000));

    const natalRaw = calculateChartPositions(mapa);
    const natalChart = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });

    const windows = [];
    const stepMs = 2 * 3600000;

    for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
        const dt = new Date(ms);
        const hoje = analyzeToday(mapa, dt.toISOString());
        const hr = hoje.horasPlanetarias.currentHour;
        const moon = hoje.transito.planetas.Lua;
        const sun = hoje.transito.planetas.Sol;
        const elongation = norm360(moon.lon - sun.lon);

        if (hoje.lua.foraDeCurso || hoje.lua.viaCombusta || elongation >= 180) continue;

        if (kind === "planetarios") {
            const p = hoje.transito.planetas[hr.planeta];
            if (!p || p.retrograde) continue;
            if (p.nome !== "Sol" && angularDiff(p.lon, sun.lon) <= 8.5) continue;

            let pts = 0;
            if (hr.planeta === hoje.horasPlanetarias.regenteDia) pts += 4;
            if (p.essentialScore > 0) pts += Math.min(6, p.essentialScore);
            if (angularDiff(p.lon, hoje.transito.angulos.asc.lon) <= 5 || angularDiff(p.lon, hoje.transito.angulos.mc.lon) <= 5) {
                pts += 4;
            }
            if (hoje.lua.mansao.nat === "Saʿd") pts += 2;

            const pct = Math.min(96, 45 + pts * 3);
            if (pct >= 55) {
                const natalHouse = natalChart.planetas[p.nome]?.house || 1;
                windows.push({
                    alvo: `${p.nome} (${p.arabe})`,
                    subtitulo: `Hora de ${p.nome} · ${p.formatado} · Ativa sua Casa ${natalHouse}ª natal`,
                    dataIso: dt.toISOString(),
                    janela: `${hr.inicio} – ${hr.fim}`,
                    diaRegente: hoje.horasPlanetarias.regenteDia,
                    pct,
                    qualidade: pct >= 70 ? "Excelente" : "Boa"
                });
            }
        } else {
            for (const star of BEHENIAN_STARS) {
                const starLon = getPrecessedStarLon(star, dt);
                const ascDiff = angularDiff(starLon, hoje.transito.angulos.asc.lon);
                const mcDiff = angularDiff(starLon, hoje.transito.angulos.mc.lon);
                if (ascDiff <= 2 || mcDiff <= 2) {
                    let pts = 0;
                    if (star.natureza.includes("Benéfica") || star.natureza.includes("Real")) pts += 5;
                    if (hoje.lua.mansao.nat === "Saʿd") pts += 3;
                    const pct = Math.min(95, 52 + pts * 4);

                    windows.push({
                        alvo: `★ ${star.nome} (${star.arabe})`,
                        subtitulo: `${ascDiff <= 2 ? "No ASC" : "No MC"} · ${star.natureza} · Pedra: ${star.pedra}`,
                        dataIso: dt.toISOString(),
                        janela: `${hr.inicio} – ${hr.fim}`,
                        diaRegente: hoje.horasPlanetarias.regenteDia,
                        pct,
                        qualidade: pct >= 70 ? "Excelente" : "Boa"
                    });
                }
            }
        }
    }

    return windows.sort((a, b) => b.pct - a.pct).slice(0, limit);
}

const STAR_LORE = {
    Algol: { erva: "Eléboro negro", sigilo: "Cabeça de guerreiro coroado; protege em crises severas e dá firmeza contra adversários." },
    Alcíone: { erva: "Funcho (erva-doce)", sigilo: "Pequena donzela ou lâmpada gravada em cristal de rocha; fortalece a visão, reúne aliados e revela o oculto." },
    Aldebarã: { erva: "Cardo-mariano", sigilo: "Cavaleiro ou figura coroada sobre rubi; atrai honra, riqueza e favor de autoridades com integridade." },
    Capella: { erva: "Marroio e menta", sigilo: "Figura alegre com instrumento musical em safira; traz confiança, honras e riqueza estável." },
    Sírius: { erva: "Zimbro e artemísia", sigilo: "Cão ou donzela sobre berilo; concede fama, paz entre aliados e proteção." },
    Prócion: { erva: "Calêndula", sigilo: "Galo ou três pequenas figuras em ágata; confere agilidade mental, iniciativa e proteção." },
    Regulus: { erva: "Celidônia e artemísia", sigilo: "Leão ou figura real sobre granada; outorga autoridade legítima, magnanimidade e respeito público." },
    Alkaid: { erva: "Artemísia", sigilo: "Figura de vigia em magnetita; traz resiliência e proteção em viagens ou mudanças." },
    Algorab: { erva: "Bardana e meimendro", sigilo: "Corvo sobre ônix; usado para prudência estratégica e defesa contra intrigas." },
    Spica: { erva: "Sálvia e trevo", sigilo: "Pássaro ou figura carregando espiga em esmeralda; aumenta riqueza, dons artísticos e colheitas." },
    Arcturus: { erva: "Tanchagem", sigilo: "Cavaleiro ou figura em movimento sobre jaspe; favorece viagens, liderança e justiça." },
    Alphecca: { erva: "Alecrim", sigilo: "Coroa de louros em topázio; favorece amor, poesia, arte, amizade e cura." },
    Antares: { erva: "Aristoloquia", sigilo: "Homem armado ou escorpião em ametista; confere coragem estratégica e proteção em disputas." },
    Vega: { erva: "Segurelha", sigilo: "Abutre ou instrumento musical em crisólita; desperta inspiração artística, generosidade e carisma." },
    "Deneb Algedi": { erva: "Manjerona", sigilo: "Cabra ou figura togada em calcedônia; fortalece justiça, contratos, imóveis e obras duradouras." }
};

const VERTEX_TEXTS = {
    Sol: "Um encontro predestinado decisivo que traz reconhecimento e autodescoberta. Quando o Sol toca o Vértice, sua vontade e o rumo externo alinham-se em um marco lembrado como um antes e um depois — muitas vezes via vida pública, figura de autoridade ou projeto criativo.",
    Lua: "Chega um encontro predestinado de grande peso emocional. A Lua em conjunção com o Vértice sinaliza uma conexão imediata que toca necessidades internas, família, lar e memória afetiva, marcando um ponto de inflexão na segurança interior.",
    Mercúrio: "Encontro predestinado de importância intelectual. Ideias, conversas, mensagens, documentos ou um interlocutor específico trazem exatamente a informação ou o acordo que a situação exigia.",
    Vênus: "Ativa-se um destino romântico, estético ou de aliança muito favorável. Na tradição clássica, Vênus no Vértice indica encontros marcados por atração, beleza, parceria significativa ou colaboração criativa de valor duradouro.",
    Marte: "Encontro ou evento súbito que exige coragem, corte limpo ou tomada de posição firme. A energia externa provoca ação imediata e revela onde é preciso defender limites com estratégia.",
    Júpiter: "Abertura predestinada de fortuna, expansão ou proteção. Pode chegar por meio de um mentor, oportunidade legal/acadêmica, viagem ou aliado generoso que amplia seus horizontes.",
    Saturno: "Encontro ou compromisso de peso estrutural e duradouro. Traz responsabilidades sérias, contratos de longo prazo ou figuras experientes que cobram maturidade e consolidam bases sólidas."
};

/**
 * 1) Eleições Planetárias (al-Ikhtiyārāt al-Kawākib) com filtros avançados
 */
function searchPlanetaryElections(mapa, filters = {}) {
    const {
        planetas = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"],
        faseLua = "qualquer",
        movimentoLua = "qualquer",
        angulo = "qualquer",
        mansao = "qualquer",
        casa = "qualquer",
        dignidade = "qualquer",
        de,
        ate,
        ordenarPor = "proximo",
        limit = 20
    } = filters;

    const start = new Date(de || Date.now());
    const end = new Date(ate || start.getTime() + 30 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 90 * 86400000));

    const natalRaw = calculateChartPositions(mapa);
    const natal = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });
    const results = [];
    const stepMs = 2 * 3600000;

    for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
        const dt = new Date(ms);
        const hoje = analyzeToday(mapa, dt.toISOString());
        const transit = hoje.transito;
        const moon = transit.planetas.Lua;
        const sun = transit.planetas.Sol;
        const elong = norm360(moon.lon - sun.lon);

        if (faseLua === "crescente" && elong >= 180) continue;
        if (faseLua === "minguante" && elong < 180) continue;
        if (mansao !== "qualquer" && hoje.lua.mansao.n !== Number(mansao)) continue;

        const moonApp = findNextMoonApplication(transit.planetas);
        if (movimentoLua === "aplicando" && !moonApp) continue;
        if (movimentoLua === "separando" && moonApp) continue;

        for (const pName of planetas) {
            const p = transit.planetas[pName];
            if (!p) continue;

            const ascDiff = angularDiff(p.lon, transit.angulos.asc.lon);
            const mcDiff = angularDiff(p.lon, transit.angulos.mc.lon);
            const onAsc = ascDiff <= 5;
            const onMc = mcDiff <= 5;

            if (angulo === "asc" && !onAsc) continue;
            if (angulo === "mc" && !onMc) continue;
            if (angulo === "angular" && !onAsc && !onMc) continue;
            if (casa !== "qualquer" && p.house !== Number(casa)) continue;

            const isDom = p.dignidades.some((d) => d.includes("Domicílio"));
            const isExalt = p.dignidades.some((d) => d.includes("Exaltação"));
            if (dignidade === "domicilio" && !isDom) continue;
            if (dignidade === "exaltacao" && !isExalt) continue;
            if (dignidade === "dom_ou_exalt" && !isDom && !isExalt) continue;

            let score = 48;
            const breakdown = [];
            const add = (label, delta) => {
                score = Math.max(0, Math.min(100, score + delta));
                breakdown.push({ label, delta });
            };

            if (isDom) add(`${p.nome} em Domicílio (${p.signo})`, +12);
            else if (isExalt) add(`${p.nome} em Exaltação (${p.signo})`, +10);
            else if (p.essentialScore > 0) add(`${p.nome} com dignidade (${p.dignidades.join(", ")})`, +6);
            else if (p.essentialScore < 0) add(`${p.nome} debilitado (${p.dignidades.join(", ")})`, -8);

            if (onAsc) add(`${p.nome} no Ascendente (Casa 1)`, +10);
            else if (onMc) add(`${p.nome} no Meio do Céu (Casa 10)`, +10);
            else if ([1, 4, 7, 10].includes(p.house)) add(`${p.nome} em casa angular (Casa ${p.house})`, +6);

            if (hoje.horasPlanetarias.currentHour.planeta === p.nome) add(`Hora planetária de ${p.nome}`, +8);
            if (hoje.horasPlanetarias.regenteDia === p.nome) add(`Dia regido por ${p.nome}`, +5);
            if (p.retrograde) add(`${p.nome} retrógrado`, -8);
            if (p.nome !== "Sol" && angularDiff(p.lon, sun.lon) <= 8.5) add(`${p.nome} combusto`, -10);

            if (elong < 180) add("Lua crescente (luz em aumento)", +4);
            if (hoje.lua.foraDeCurso) add("Lua fora de curso", -8);
            if (moonApp && moonApp.planeta === p.nome) add(`Lua aplicando ${moonApp.aspecto} a ${p.nome} (${moonApp.orb}°)`, +8);
            if (hoje.lua.mansao.nat === "Saʿd") add(`Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}) benéfica`, +4);

            if (score < 52) continue;

            const natalP = natal.planetas[p.nome];
            const natalHouseInfo = HOUSE_TOPICS[natalP?.house || 1];
            const aptoTalisma = score >= 70 && !p.retrograde && !hoje.lua.foraDeCurso && elong < 180 && (isDom || isExalt) && (onAsc || onMc);

            results.push({
                modo: "planeta",
                alvo: p.nome,
                alvoArabe: p.arabe,
                dataIso: dt.toISOString(),
                janelaHora: `${hoje.horasPlanetarias.currentHour.inicio} – ${hoje.horasPlanetarias.currentHour.fim}`,
                horaRegente: hoje.horasPlanetarias.currentHour.planeta,
                diaRegente: hoje.horasPlanetarias.regenteDia,
                diaAnjo: hoje.horasPlanetarias.anjoDia.anjo,
                signoPlaneta: p.signo,
                casaPlaneta: p.house,
                anguloTag: onAsc ? "ASC" : onMc ? "MC" : `Casa ${p.house}`,
                faseLua: elong < 180 ? "Crescente" : "Minguante",
                ascFormatado: transit.angulos.asc.formatado,
                mcFormatado: transit.angulos.mc.formatado,
                score,
                label: score >= 70 ? "Excelente" : "Bom",
                aptoTalisma,
                natalBridge: `${p.nome} ocupa sua Casa ${natalP.house}ª natal (${natalP.signo} — ${natalHouseInfo.arabe}, ${natalHouseInfo.tema.toLowerCase()}).`,
                breakdown,
                correspondencias: PLANET_CORRESPONDENCES[p.nome],
                kamea: KAMEAS[p.nome],
                mansao: hoje.lua.mansao
            });
        }
    }

    results.sort((a, b) => (ordenarPor === "proximo" ? new Date(a.dataIso) - new Date(b.dataIso) : b.score - a.score));
    return results.slice(0, limit);
}

/**
 * 2) Eleições com Estrelas Fixas (15 Behenianas) com filtros
 */
function searchFixedStarElections(mapa, filters = {}) {
    const {
        estrelas = BEHENIAN_STARS.map((s) => s.nome),
        faseLua = "qualquer",
        angulo = "qualquer",
        mansao = "qualquer",
        de,
        ate,
        ordenarPor = "proximo",
        limit = 20
    } = filters;

    const start = new Date(de || Date.now());
    const end = new Date(ate || start.getTime() + 45 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 90 * 86400000));

    const selectedStars = BEHENIAN_STARS.filter((s) => estrelas.includes(s.nome));
    const results = [];
    const stepMs = 2 * 3600000;

    for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
        const dt = new Date(ms);
        const hoje = analyzeToday(mapa, dt.toISOString());
        const transit = hoje.transito;
        const moon = transit.planetas.Lua;
        const sun = transit.planetas.Sol;
        const elong = norm360(moon.lon - sun.lon);

        if (faseLua === "crescente" && elong >= 180) continue;
        if (faseLua === "minguante" && elong < 180) continue;
        if (mansao !== "qualquer" && hoje.lua.mansao.n !== Number(mansao)) continue;

        for (const star of selectedStars) {
            const starLon = getPrecessedStarLon(star, dt);
            const ascDiff = angularDiff(starLon, transit.angulos.asc.lon);
            const mcDiff = angularDiff(starLon, transit.angulos.mc.lon);
            const onAsc = ascDiff <= 2.2;
            const onMc = mcDiff <= 2.2;

            if (angulo === "asc" && !onAsc) continue;
            if (angulo === "mc" && !onMc) continue;
            if (!onAsc && !onMc) continue;

            let score = 50;
            const breakdown = [];
            const add = (label, delta) => {
                score = Math.max(0, Math.min(100, score + delta));
                breakdown.push({ label, delta });
            };

            add(`${star.nome} ${onAsc ? "no Ascendente" : "no Meio do Céu"} (orbe ${(onAsc ? ascDiff : mcDiff).toFixed(1)}°)`, +12);
            if (star.natureza.includes("Benéfica") || star.natureza.includes("Real")) add(`Natureza favorável (${star.natureza})`, +6);
            if (!hoje.lua.foraDeCurso) add("Lua em curso", +5);
            else add("Lua fora de curso", -10);
            if (elong < 180) add("Lua crescente", +4);
            if (hoje.lua.mansao.nat === "Saʿd") add(`Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}) benéfica`, +4);

            const moonToStar = angularDiff(moon.lon, starLon);
            for (const asp of [0, 60, 120]) {
                if (Math.abs(moonToStar - asp) <= 3) {
                    add(`Lua em ${asp === 0 ? "conjunção" : asp === 60 ? "sextil" : "trígono"} com ${star.nome}`, +8);
                    break;
                }
            }

            const lore = STAR_LORE[star.nome] || {};
            results.push({
                modo: "estrela",
                alvo: star.nome,
                alvoArabe: star.arabe,
                natureza: star.natureza,
                pedra: star.pedra,
                erva: lore.erva || "—",
                sigilo: lore.sigilo || "",
                dataIso: dt.toISOString(),
                janelaHora: `${hoje.horasPlanetarias.currentHour.inicio} – ${hoje.horasPlanetarias.currentHour.fim}`,
                horaRegente: hoje.horasPlanetarias.currentHour.planeta,
                diaRegente: hoje.horasPlanetarias.regenteDia,
                anguloTag: onAsc ? "ASC" : "MC",
                ascFormatado: transit.angulos.asc.formatado,
                mcFormatado: transit.angulos.mc.formatado,
                score,
                label: score >= 70 ? "Excelente" : "Bom",
                breakdown,
                mansao: hoje.lua.mansao
            });
        }
    }

    results.sort((a, b) => (ordenarPor === "proximo" ? new Date(a.dataIso) - new Date(b.dataIso) : b.score - a.score));
    return results.slice(0, limit);
}

/**
 * 3) Trânsitos ao Ponto do Destino (Nuqṭat al-Qadar / Vértice Natal)
 */
function searchVertexTransits(mapa, startIso, endIso) {
    const start = new Date(startIso || Date.now());
    const end = new Date(endIso || start.getTime() + 90 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 185 * 86400000));

    const natalRaw = calculateChartPositions(mapa);
    const natal = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });
    const vertexLon = natal.angulos.vertex.lon;
    const vertexHouse = ((natal.angulos.vertex.signIndex - natal.angulos.asc.signIndex + 12) % 12) + 1;

    const hits = [];
    const lastSeenByPlanet = {};
    const stepMs = 6 * 3600000; // passo de 6h (captura inclusive a Lua)

    for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
        const dt = new Date(ms);
        const hoje = analyzeToday(mapa, dt.toISOString());

        for (const p of Object.values(hoje.transito.planetas)) {
            const orb = angularDiff(p.lon, vertexLon);
            const limitOrb = p.nome === "Lua" ? 4.5 : 1.5;

            if (orb <= limitOrb) {
                const lastMs = lastSeenByPlanet[p.nome] || 0;
                if (ms - lastMs > 3 * 86400000) {
                    const futOrb = angularDiff(p.lon + p.speed * 0.25, vertexLon);
                    const applying = futOrb < orb;
                    const spanHours = p.nome === "Lua" ? 3 : 24;
                    const janelaInicio = new Date(ms - spanHours * 3600000).toISOString();
                    const janelaFim = new Date(ms + spanHours * 3600000).toISOString();

                    hits.push({
                        planeta: p.nome,
                        arabe: p.arabe,
                        dataIso: dt.toISOString(),
                        janelaInicio,
                        janelaFim,
                        orb: Number(orb.toFixed(2)),
                        applying,
                        tag: ["Vênus", "Júpiter"].includes(p.nome) ? "DESTINADO BENÉFICO" : "DESTINADO",
                        texto: VERTEX_TEXTS[p.nome] || ""
                    });
                    lastSeenByPlanet[p.nome] = ms;
                }
            }
        }
    }

    return {
        vertice: natal.angulos.vertex,
        casaNatal: vertexHouse,
        temaCasa: HOUSE_TOPICS[vertexHouse].tema,
        transitos: hits.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso))
    };
}

module.exports = {
    PURPOSES,
    BEHENIAN_STARS,
    KAMEAS,
    evaluateSpecificMoment,
    searchBestElections,
    searchPlanetaryElections,
    searchFixedStarElections,
    searchVertexTransits,
    searchTalismans
};