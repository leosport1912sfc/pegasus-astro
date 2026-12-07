const Astronomy = require("astronomy-engine");
const {
    norm360,
    calculateChartPositions,
    getPlanetLon,
    getPlanetSpeed,
    findExactAngleCrossing
} = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS } = require("./traditional");
const { analyzeToday, MANSION_ANGELS } = require("./today");
const { KAMEAS } = require("./kameas");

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
    Sol: { arabe: "al-Shams", incenso: "Olíbano (al-Lubān al-Dhakarī)", metal: "Ouro (al-Dhahab)", erva: "Açafrão, louro e olíbano", cor: "Dourado, amarelo", pedra: "Rubi", anjo: "Rūqiyāʾīl", funcao: "Soberania — Regente supremo da esfera solar; patrono da honra, liderança e petições à autoridade." },
    Lua: { arabe: "al-Qamar", incenso: "Cânfora e sândalo branco (al-Kāfūr)", metal: "Prata (al-Fiḍḍa)", erva: "Jasmim, salgueiro e mirto", cor: "Prata, branco perolado", pedra: "Pérola ou pedra da lua", anjo: "Jibrāʾīl", funcao: "Mensagens e Movimento — Governa os ciclos, viagens, recepção pública e fluxos cotidianos." },
    Mercúrio: { arabe: "ʿUṭārid", incenso: "Mástick e estoraque (al-Maṣṭakā)", metal: "Mercúrio / ligas metálicas", erva: "Erva-doce, lavanda e manjerona", cor: "Tons mesclados, azul-esverdeado", pedra: "Ágata ou esmeralda clara", anjo: "Mīkāʾīl", funcao: "Inteligência e Escrita — Rege contratos, comércio, cálculo, negociação e clareza mental." },
    Vênus: { arabe: "al-Zuhrah", incenso: "Sândalo vermelho, rosa e almíscar", metal: "Cobre (al-Nuḥās)", erva: "Rosa, mirto e verbena", cor: "Verde, rosa suave", pedra: "Esmeralda ou lápis-lazúli", anjo: "ʿAnyāʾīl", funcao: "Harmonia e Afeto — Patrona da concórdia, encontros românticos, artes e alianças agradáveis." },
    Marte: { arabe: "al-Mirrīkh", incenso: "Sangue de dragão e pimenta", metal: "Ferro (al-Ḥadīd)", erva: "Arruda, absinto e gengibre", cor: "Vermelho intenso", pedra: "Jaspe vermelho ou cornalina", anjo: "Samsamāʾīl", funcao: "Coragem e Firmeza — Concede ímpeto decisivo, defesa, corte limpo e vigor." },
    Júpiter: { arabe: "al-Mushtarī", incenso: "Aloés (ʿŪd) e açafrão", metal: "Estanho (al-Qaṣdīr)", erva: "Sálvia, cravo e açafrão", cor: "Azul-real, púrpura", pedra: "Safira ou ametista", anjo: "Ṣarfiyāʾīl", funcao: "Prosperidade e Justiça — Governa expansão, honra justa, riqueza estável e concórdia." },
    Saturno: { arabe: "Zuḥal", incenso: "Mirra e estoraque negro (al-Murr)", metal: "Chumbo (al-Raṣāṣ)", erva: "Cipreste, mirra e cominho negro", cor: "Preto, índigo escuro", pedra: "Ônix ou obsidiana", anjo: "Kasfiyāʾīl", funcao: "Estrutura e Paciência — Sustenta obras duradouras, imóveis, disciplina e prudência." }
};

const BEHENIAN_STARS = [
    { nome: "Algol", arabe: "Raʾs al-Ghūl", lon2025: 56.48, regenteNat: "Saturno", natureza: "Saturno / Júpiter (Intensa)", pedra: "Diamante", erva: "Eléboro negro", sigilo: "Cabeça de guerreiro coroado; protege em crises severas e dá firmeza contra adversários." },
    { nome: "Alcíone", arabe: "al-Thurayyā", lon2025: 60.30, regenteNat: "Lua", natureza: "Lua / Marte (Benéfica)", pedra: "Cristal de rocha", erva: "Funcho (erva-doce)", sigilo: "Pequena donzela ou lâmpada gravada em cristal de rocha; fortalece a visão, reúne aliados e revela o oculto." },
    { nome: "Aldebarã", arabe: "al-Dabarān", lon2025: 70.10, regenteNat: "Marte", natureza: "Marte / Vênus (Real · Leste)", pedra: "Rubi", erva: "Cardo-mariano", sigilo: "Cavaleiro ou figura coroada sobre rubi; atrai honra, riqueza e favor de autoridades com integridade." },
    { nome: "Capella", arabe: "al-ʿAyyūq", lon2025: 82.17, regenteNat: "Mercúrio", natureza: "Marte / Mercúrio (Benéfica)", pedra: "Safira", erva: "Marroio e menta", sigilo: "Figura alegre com instrumento musical em safira; traz confiança, honras e riqueza estável." },
    { nome: "Sírius", arabe: "al-Shiʿrā al-ʿAbūr", lon2025: 104.40, regenteNat: "Júpiter", natureza: "Júpiter / Marte (Benéfica)", pedra: "Berilo", erva: "Zimbro e artemísia", sigilo: "Cão ou donzela sobre berilo; concede fama, paz entre aliados e proteção." },
    { nome: "Prócion", arabe: "al-Shiʿrā al-Shāmiyyah", lon2025: 116.10, regenteNat: "Mercúrio", natureza: "Mercúrio / Marte (Benéfica)", pedra: "Ágata", erva: "Calêndula", sigilo: "Galo ou três pequenas figuras em ágata; confere agilidade mental, iniciativa e proteção." },
    { nome: "Regulus", arabe: "Qalb al-Asad", lon2025: 150.15, regenteNat: "Sol", natureza: "Marte / Júpiter (Real · Norte)", pedra: "Granada", erva: "Celidônia e artemísia", sigilo: "Leão ou figura real sobre granada; outorga autoridade legítima, magnanimidade e respeito público." },
    { nome: "Alkaid", arabe: "al-Qāʾid", lon2025: 177.28, regenteNat: "Vênus", natureza: "Marte / Vênus (Marcial)", pedra: "Magnetita", erva: "Artemísia", sigilo: "Figura de vigia em magnetita; traz resiliência e proteção em viagens ou mudanças." },
    { nome: "Algorab", arabe: "al-Ghurāb", lon2025: 193.77, regenteNat: "Saturno", natureza: "Marte / Saturno (Cautela)", pedra: "Ônix", erva: "Bardana e meimendro", sigilo: "Corvo sobre ônix; usado para prudência estratégica e defesa contra intrigas." },
    { nome: "Spica", arabe: "al-Simāk al-Aʿzal", lon2025: 204.15, regenteNat: "Vênus", natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Esmeralda", erva: "Sálvia e trevo", sigilo: "Pássaro ou figura carregando espiga em esmeralda; aumenta riqueza, dons artísticos e colheitas." },
    { nome: "Arcturus", arabe: "al-Simāk al-Rāmiḥ", lon2025: 204.55, regenteNat: "Júpiter", natureza: "Marte / Júpiter (Benéfica)", pedra: "Jaspe", erva: "Tanchagem", sigilo: "Cavaleiro ou figura em movimento sobre jaspe; favorece viagens, liderança e justiça." },
    { nome: "Alphecca", arabe: "al-Fakkah", lon2025: 222.62, regenteNat: "Vênus", natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Topázio", erva: "Alecrim", sigilo: "Coroa de louros em topázio; favorece amor, poesia, arte, amizade e cura." },
    { nome: "Antares", arabe: "Qalb al-ʿAqrab", lon2025: 250.12, regenteNat: "Marte", natureza: "Marte / Júpiter (Real · Oeste)", pedra: "Ametista", erva: "Aristoloquia", sigilo: "Homem armado ou escorpião em ametista; confere coragem estratégica e proteção em disputas." },
    { nome: "Vega", arabe: "al-Nasr al-Wāqiʿ", lon2025: 285.63, regenteNat: "Vênus", natureza: "Vênus / Mercúrio (Benéfica)", pedra: "Crisólita", erva: "Segurelha", sigilo: "Abutre ou instrumento musical em crisólita; desperta inspiração artística, generosidade e carisma." },
    { nome: "Deneb Algedi", arabe: "Dhanab al-Jady", lon2025: 323.88, regenteNat: "Saturno", natureza: "Saturno / Júpiter (Benéfica)", pedra: "Calcedônia", erva: "Manjerona", sigilo: "Cabra ou figura togada em calcedônia; fortalece justiça, contratos, imóveis e obras duradouras." }
];

const PURPOSES = {
    negocio: { label: "Lançar negócio ou produto", arabe: "Ibtidāʾ al-Tijārah", sobre: "Abertura de empresas, lançamento de produtos, marcas ou iniciativas comerciais com foco em lucro e solidez.", casas: [1, 2, 10], significadores: ["Mercúrio", "Júpiter"], horasBoas: ["Mercúrio", "Júpiter", "Sol"], horasHostis: ["Marte", "Saturno"] },
    financas: { label: "Investimentos e decisões financeiras", arabe: "al-Māl wa al-Istithmār", sobre: "Alocação de capital, compra de ativos, planejamento patrimonial e acordos financeiros.", casas: [1, 2, 8], significadores: ["Júpiter", "Mercúrio"], horasBoas: ["Júpiter", "Mercúrio", "Sol"], horasHostis: ["Marte", "Saturno"] },
    negociacao: { label: "Negociações e disputas", arabe: "al-Mufāwaḍāt", sobre: "Mediações, fechamento de propostas, acordos comerciais e conversas estratégicas.", casas: [1, 7, 10], significadores: ["Mercúrio", "Vênus"], horasBoas: ["Mercúrio", "Vênus", "Júpiter"], horasHostis: ["Marte"] },
    contrato: { label: "Firma de contratos e acordos", arabe: "al-ʿUqūd wa al-Mawāthīq", sobre: "Assinatura de documentos, parcerias formais, escrituras e compromissos de médio ou longo prazo.", casas: [1, 3, 7], significadores: ["Mercúrio", "Vênus"], horasBoas: ["Mercúrio", "Júpiter", "Vênus", "Sol"], horasHostis: ["Saturno"] },
    acao_judicial: { label: "Apresentação de causas judiciais", arabe: "Rafʿ al-Daʿwā", sobre: "Protocolo de petições, ações formais e demandas legais buscando justiça e clareza.", casas: [1, 7, 9], significadores: ["Júpiter", "Mercúrio"], horasBoas: ["Júpiter", "Mercúrio", "Sol"], horasHostis: ["Saturno", "Marte"] },
    audiencia: { label: "Comparecências judiciais e audiências", arabe: "al-Ḥuḍūr fī al-Maḥkamah", sobre: "Audiências, sustentações e encontros diante de juízes ou autoridades legais.", casas: [1, 9, 10], significadores: ["Júpiter"], horasBoas: ["Júpiter", "Mercúrio", "Sol"], horasHostis: ["Saturno"] },
    autoridade: { label: "Busca de autoridade e aprovação", arabe: "Ṭalab al-Riʾāsah", sobre: "Pedidos a superiores, promoções, licenças, cargos públicos e reconhecimento.", casas: [1, 10, 11], significadores: ["Sol", "Júpiter"], horasBoas: ["Sol", "Júpiter"], horasHostis: ["Saturno"] },
    emprego: { label: "Solicitações de emprego e currículos", arabe: "Ṭalab al-ʿAmal", sobre: "Envio de candidaturas, portfólios e propostas profissionais.", casas: [1, 6, 10], significadores: ["Mercúrio", "Sol"], horasBoas: ["Mercúrio", "Sol", "Júpiter"], horasHostis: ["Saturno"] },
    entrevista: { label: "Entrevistas de trabalho e reuniões", arabe: "Muqābalat al-ʿAmal", sobre: "Entrevistas, apresentações executivas e reuniões decisivas de carreira.", casas: [1, 7, 10], significadores: ["Sol", "Júpiter", "Mercúrio"], horasBoas: ["Sol", "Júpiter", "Mercúrio"], horasHostis: ["Marte"] },
    noivado: { label: "Propostas de casamento e compromissos", arabe: "al-Khiṭbah", sobre: "Pedidos de namoro, noivado e formalização de vínculos afetivos.", casas: [1, 5, 7], significadores: ["Mercúrio", "Vênus"], horasBoas: ["Vênus", "Mercúrio", "Lua", "Júpiter"], horasHostis: ["Saturno", "Marte"] },
    casamento: { label: "Dia da boda e matrimônio", arabe: "al-Nikāḥ", sobre: "Cerimônias de casamento e união civil ou religiosa visando harmonia duradoura.", casas: [1, 5, 7], significadores: ["Vênus", "Lua"], horasBoas: ["Vênus", "Lua", "Júpiter", "Mercúrio"], horasHostis: ["Saturno", "Marte"] },
    romance: { label: "Planejamento de encontros românticos", arabe: "Liqāʾ al-Ḥubb", sobre: "Primeiros encontros, saídas românticas ou encontros ligados ao amor. Cria atração e conexões memoráveis.", casas: [1, 5, 7], significadores: ["Vênus", "Lua"], horasBoas: ["Vênus", "Lua", "Júpiter", "Sol"], horasHostis: ["Saturno", "Marte"] },
    amizade: { label: "Amizades e alianças", arabe: "al-Ṣadāqah wa al-Taḥāluf", sobre: "Formação de redes de apoio, reconciliações e fortalecimento de amizades.", casas: [1, 7, 11], significadores: ["Júpiter", "Vênus", "Mercúrio"], horasBoas: ["Júpiter", "Vênus", "Mercúrio", "Lua"], horasHostis: ["Saturno", "Marte"] },
    viagem: { label: "Viagens e travessias", arabe: "al-Safar", sobre: "Partida de viagens, deslocamentos longos e mudanças buscando trajeto seguro.", casas: [1, 3, 9], significadores: ["Lua", "Mercúrio"], horasBoas: ["Lua", "Mercúrio", "Sol", "Júpiter", "Vênus"], horasHostis: ["Saturno", "Marte"] },
    saude: { label: "Procedimentos médicos e cura", arabe: "al-ʿIlāj wa al-Shifāʾ", sobre: "Início de tratamentos, consultas e cuidados voltados à recuperação física.", casas: [1, 6, 10], significadores: ["Lua"], horasBoas: ["Júpiter", "Sol", "Vênus", "Lua"], horasHostis: ["Marte"] },
    imoveis: { label: "Propriedades e bens imóveis", arabe: "Shirāʾ al-ʿAqār", sobre: "Compra, venda, locação ou início de obras em terrenos e imóveis.", casas: [1, 4, 7], significadores: ["Júpiter"], horasBoas: ["Saturno", "Lua", "Júpiter", "Vênus", "Sol"], horasHostis: ["Marte", "Mercúrio"] }
};

const VERTEX_TEXTS = {
    Sol: "Encontro predestinado decisivo que traz reconhecimento e autodescoberta: a vontade pessoal e os acontecimentos externos alinham-se em um marco duradouro.",
    Lua: "Encontro de peso emocional que toca necessidades internas, família, lar e memória afetiva, sinalizando um ponto de inflexão.",
    Mercúrio: "Conversa, mensagem, documento ou interlocutor específico que traz exatamente a informação ou o acordo necessário.",
    Vênus: "Ativação favorável para vínculos afetivos, harmonia estética, parcerias ou colaboração criativa significativa.",
    Marte: "Evento súbito que exige coragem, corte limpo ou defesa estratégica de limites.",
    Júpiter: "Abertura de fortuna, proteção ou expansão — frequentemente via mentor, oportunidade acadêmica/legal ou aliado generoso.",
    Saturno: "Compromisso estrutural de longo prazo ou encontro com figuras experientes que consolidam maturidade e bases sólidas."
};

const ASPECTS = [
    { angle: 0, nome: "Conjunção", natureza: "foco" },
    { angle: 60, nome: "Sextil", natureza: "harmonia" },
    { angle: 90, nome: "Quadratura", natureza: "tensão" },
    { angle: 120, nome: "Trígono", natureza: "harmonia" },
    { angle: 180, nome: "Oposição", natureza: "tensão" }
];

const BODY_MAP = {
    Sol: "Sun", Lua: "Moon", Mercúrio: "Mercury", Vênus: "Venus",
    Marte: "Mars", Júpiter: "Jupiter", Saturno: "Saturn"
};

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function parseOffsetMin(offsetStr = "-03:00") {
    const m = String(offsetStr).match(/^([+-])(\d{2}):(\d{2})$/);
    return m ? (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3])) : -180;
}

function fmtHHMM(dateObj, offsetMin) {
    const d = new Date(dateObj.getTime() + offsetMin * 60000);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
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
                    best = { planeta: other.nome, arabe: other.arabe, aspecto: asp.nome, natureza: asp.natureza, orb: Number(orb.toFixed(2)) };
                }
            }
        }
    }
    return best;
}

function buildHouseRulersAndAspects(transit, casasList) {
    const ascSignIdx = transit.angulos.asc.signIndex;
    const regentesCasas = casasList.map((hNum) => {
        const signIdx = (ascSignIdx + hNum - 1) % 12;
        const signMeta = SIGNS[signIdx];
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

    const aspectosSenhores = [];
    const r1 = transit.planetas[regentesCasas[0].regente];
    const moon = transit.planetas.Lua;

    if (r1 && r1.nome !== "Lua") {
        const diff = angularDiff(moon.lon, r1.lon);
        for (const asp of ASPECTS) {
            const orb = Math.abs(diff - asp.angle);
            if (orb <= 7) {
                const fut = angularDiff(moon.lon + moon.speed * (0.5 / 24), r1.lon + r1.speed * (0.5 / 24));
                aspectosSenhores.push({
                    de: "Lua (al-Qamar)",
                    aspecto: asp.nome,
                    para: `Senhor do Ascendente (${r1.nome})`,
                    applying: Math.abs(fut - asp.angle) < orb,
                    orb: Number(orb.toFixed(2)),
                    texto: "A Lua toca o Senhor do Ascendente: sua luz mobiliza diretamente o significador de quem age."
                });
                break;
            }
        }
    }

    if (regentesCasas.length >= 2) {
        const targetHouse = regentesCasas[regentesCasas.length - 1];
        const rTarget = transit.planetas[targetHouse.regente];
        if (r1 && rTarget && r1.nome !== rTarget.nome) {
            const diff = angularDiff(r1.lon, rTarget.lon);
            for (const asp of ASPECTS) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= 7) {
                    const fut = angularDiff(r1.lon + r1.speed * (0.5 / 24), rTarget.lon + rTarget.speed * (0.5 / 24));
                    aspectosSenhores.push({
                        de: `${r1.nome} (${r1.arabe})`,
                        aspecto: asp.nome,
                        para: `Senhor da Casa ${targetHouse.casa} (${rTarget.nome})`,
                        applying: Math.abs(fut - asp.angle) < orb,
                        orb: Number(orb.toFixed(2)),
                        texto: `O Senhor do Ascendente conversa com o Senhor da Casa ${targetHouse.casa} — os dois protagonistas do assunto em contato direto.`
                    });
                    break;
                }
            }
        }
    }

    return { regentesCasas, aspectosSenhores };
}

function buildCompactChartData(chart) {
    return {
        angulos: chart.angulos,
        planetas: chart.planetas
    };
}

/* ==========================================================================
   1) ACONTECIMENTOS (AVALIAR MOMENTO ESPECÍFICO & BUSCAR MELHORES MOMENTOS)
   ========================================================================== */
function evaluateSpecificMoment(mapa, dateStr, purposeKey = "negocio") {
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const hoje = analyzeToday(mapa, targetDate.toISOString(), { lightweight: true });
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

    for (const p of Object.values(transit.planetas)) {
        if (p.dignidades.some((d) => d.includes("Exílio"))) addRule(`${p.nome} (${p.arabe}) em exílio (${p.signo})`, p.nome === sigName ? -6 : -2);
        else if (p.dignidades.some((d) => d.includes("Queda"))) addRule(`${p.nome} (${p.arabe}) em queda (${p.signo})`, p.nome === sigName ? -8 : -2);
        if (p.retrograde) addRule(`${p.nome} (${p.arabe}) em retrogradação`, p.nome === sigName ? -6 : -2);
    }

    if (sig.essentialScore > 0) addRule(`${sig.nome} (${sig.arabe}) com dignidade (${sig.dignidades.join(", ")})`, sig.essentialScore * 2, true);
    const sunDist = angularDiff(sig.lon, sun.lon);
    if (sig.nome !== "Sol" && sunDist <= 8.5) addRule(`${sig.nome} em combustão (${sunDist.toFixed(1)}° do Sol)`, -8);

    if (hoje.lua.foraDeCurso) addRule("Lua fora de curso (Khāliyah al-Masīr)", -8);
    else addRule("Lua em curso com aplicação ativa", +4);

    if (hoje.lua.viaCombusta) addRule("Lua atravessando a Via Combusta", -6);
    if (norm360(moon.lon - sun.lon) < 180) addRule("Lua crescente (luz em aumento)", +4, true);

    const moonApp = findNextMoonApplication(transit.planetas);
    if (moonApp) {
        const isBenefic = ["Júpiter", "Vênus", "Sol"].includes(moonApp.planeta) && moonApp.natureza !== "tensão";
        addRule(`Lua em aplicação por ${moonApp.aspecto.toLowerCase()} a ${moonApp.planeta} (${moonApp.arabe})`, isBenefic ? +5 : moonApp.natureza === "tensão" ? -4 : +2, isBenefic);
    }

    if (hoje.lua.mansao.nat === "Saʿd") addRule(`Lua na Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}): favorável`, +5, true);
    else if (hoje.lua.mansao.nat === "Naḥs") addRule(`Lua na Mansão ${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}): cautela`, -5);

    if (purpose.horasBoas.includes(currentHour.planeta)) addRule(`Hora planetária favorável (${currentHour.planeta})`, +6, true);
    else if (purpose.horasHostis.includes(currentHour.planeta)) addRule(`Hora planetária cautelosa (${currentHour.planeta})`, -5);

    const { regentesCasas, aspectosSenhores } = buildHouseRulersAndAspects(transit, purpose.casas);

    const natalHarmonias = [];
    const natalPrecaucoes = [];
    const jupToAsc = angularDiff(transit.planetas.Júpiter.lon, natal.angulos.asc.lon);
    if (Math.abs(jupToAsc - 120) <= 5 || jupToAsc <= 5 || Math.abs(jupToAsc - 60) <= 5) {
        natalHarmonias.push({ texto: "Júpiter (al-Mushtarī) harmoniza com seu Ascendente natal", delta: +8 });
        addRule("Júpiter harmoniza com seu Ascendente natal", +8);
    }
    const moonToBenefic = Math.min(angularDiff(moon.lon, natal.planetas.Júpiter.lon), angularDiff(moon.lon, natal.planetas.Vênus.lon));
    if (moonToBenefic <= 6 || Math.abs(moonToBenefic - 120) <= 5 || Math.abs(moonToBenefic - 60) <= 5) {
        natalHarmonias.push({ texto: "A Lua da eleição harmoniza com Júpiter/Vênus do seu mapa natal", delta: +6 });
        addRule("Lua da eleição harmoniza com Júpiter/Vênus natal", +6);
    }
    const eleAscInNatalHouse = ((ascSignIdx - natal.angulos.asc.signIndex + 12) % 12) + 1;
    if ([1, 5, 7, 10, 11].includes(eleAscInNatalHouse)) {
        natalHarmonias.push({ texto: `Ascendente da eleição cai na sua Casa ${eleAscInNatalHouse}ª natal (${transit.angulos.asc.signo})`, delta: +5 });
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

    const hourPlanetNatal = natal.planetas[currentHour.planeta];
    const natalHouseInfo = HOUSE_TOPICS[hourPlanetNatal?.house || 1];
    const natalBridge = hourPlanetNatal
        ? `${currentHour.planeta} ocupa sua Casa ${hourPlanetNatal.house}ª natal (${hourPlanetNatal.signo} — ${natalHouseInfo.arabe}, ${natalHouseInfo.tema.toLowerCase()}).`
        : "";

    const label = score >= 70 ? "Excelente" : score >= 50 ? "Bom" : "Desfavorável";

    return {
        modo: "acontecimento",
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
            mansao: { ...hoje.lua.mansao, anjo: MANSION_ANGELS[(hoje.lua.mansao.n - 1) % 28] },
            aplicacaoLunar: moonApp
        },
        regentesCasas,
        aspectosSenhores,
        relacaoNatal: { harmonias: natalHarmonias, precaucoes: natalPrecaucoes },
        posicoesPlanetarias: Object.values(transit.planetas).map((p) => ({
            nome: p.nome, arabe: p.arabe, signo: p.signo, formatado: p.formatado, house: p.house, retrograde: p.retrograde
        })),
        correspondencias: PLANET_CORRESPONDENCES[currentHour.planeta],
        kamea: KAMEAS[currentHour.planeta] || null,
        chartNatal: buildCompactChartData(natal),
        chartEleicao: buildCompactChartData(transit)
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

    if (sortBy === "proximo") return results.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso)).slice(0, limit);
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

/* ==========================================================================
   2) ELEIÇÕES PLANETÁRIAS (SOLVER EXATO DE ASC/MC + DADOS CANOPY COMPLETOS)
   ========================================================================== */
function searchPlanetaryElections(mapa, filters = {}) {
    const {
        planetas = ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"],
        faseLua = "qualquer",
        movimentoLua = "qualquer",
        angulo = "qualquer",
        mansao = "qualquer",
        casa = "qualquer",
        dignidade = "qualquer",
        somenteTalisma = false,
        de,
        ate,
        ordenarPor = "proximo",
        limit = 24
    } = filters;

    const start = new Date(de ? `${de}T00:00:00Z` : Date.now());
    const end = new Date(ate ? `${ate}T23:59:59Z` : start.getTime() + 30 * 86400000);
    const maxDays = Math.min(90, Math.max(1, Math.ceil((end - start) / 86400000)));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);

    const natalRaw = calculateChartPositions(mapa);
    const natal = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });
    const results = [];

    const angleKeys = angulo === "asc" ? ["asc"] : angulo === "mc" ? ["mc"] : ["asc", "mc"];

    for (let day = 0; day < maxDays; day++) {
        const dayStartMs = start.getTime() + day * 86400000;
        const midTime = Astronomy.MakeTime(new Date(dayStartMs + 12 * 3600000));

        for (const pName of planetas) {
            const body = BODY_MAP[pName];
            if (!body) continue;
            const approxLon = getPlanetLon(body, midTime);

            // Candidatos exatos: cruzamento do planeta no ASC e/ou MC (ou passo de 4h se filtrou casa não angular)
            const candidateDates = [];
            if (casa === "qualquer" || ["1", "10"].includes(String(casa))) {
                for (const ak of angleKeys) {
                    const hit = findExactAngleCrossing(approxLon, dayStartMs, mapa.latitude, mapa.longitude, ak);
                    if (hit && hit >= start && hit <= end) candidateDates.push({ dt: hit, tag: ak === "asc" ? "ASC" : "MC" });
                }
            } else {
                for (let h = 2; h < 24; h += 4) {
                    const dt = new Date(dayStartMs + h * 3600000);
                    if (dt >= start && dt <= end) candidateDates.push({ dt, tag: `Casa ${casa}` });
                }
            }

            for (const cand of candidateDates) {
                const hoje = analyzeToday(mapa, cand.dt.toISOString(), { lightweight: true });
                const transit = hoje.transito;
                const p = transit.planetas[pName];
                const moon = transit.planetas.Lua;
                const sun = transit.planetas.Sol;
                const elong = norm360(moon.lon - sun.lon);

                if (faseLua === "crescente" && elong >= 180) continue;
                if (faseLua === "minguante" && elong < 180) continue;
                if (mansao !== "qualquer" && hoje.lua.mansao.n !== Number(mansao)) continue;
                if (casa !== "qualquer" && p.house !== Number(casa)) continue;

                const moonApp = findNextMoonApplication(transit.planetas);
                if (movimentoLua === "aplicando" && !moonApp) continue;
                if (movimentoLua === "separando" && moonApp) continue;

                const isDom = p.dignidades.some((d) => d.includes("Domicílio"));
                const isExalt = p.dignidades.some((d) => d.includes("Exaltação"));
                if (dignidade === "domicilio" && !isDom) continue;
                if (dignidade === "exaltacao" && !isExalt) continue;
                if (dignidade === "dom_ou_exalt" && !isDom && !isExalt) continue;

                const ascDiff = angularDiff(p.lon, transit.angulos.asc.lon);
                const mcDiff = angularDiff(p.lon, transit.angulos.mc.lon);
                const onAsc = ascDiff <= 3.5;
                const onMc = mcDiff <= 3.5;

                let score = 46;
                const breakdown = [];
                const add = (label, delta) => {
                    score = Math.max(0, Math.min(100, score + delta));
                    breakdown.push({ label, delta });
                };

                if (isDom) add(`${p.nome} em Domicílio (${p.signo})`, +12);
                else if (isExalt) add(`${p.nome} em Exaltação (${p.signo})`, +10);
                else if (p.essentialScore > 0) add(`${p.nome} com dignidade (${p.dignidades.join(", ")})`, +6);
                else if (p.essentialScore < 0) add(`${p.nome} debilitado (${p.dignidades.join(", ")})`, -8);

                if (onAsc) add(`${p.nome} no Ascendente (orbe ${ascDiff.toFixed(1)}°)`, +10);
                else if (onMc) add(`${p.nome} no Meio do Céu (orbe ${mcDiff.toFixed(1)}°)`, +10);
                else if ([1, 4, 7, 10].includes(p.house)) add(`${p.nome} em casa angular (Casa ${p.house})`, +6);

                if (hoje.horasPlanetarias.currentHour.planeta === p.nome) add(`Hora planetária de ${p.nome}`, +8);
                if (hoje.horasPlanetarias.regenteDia === p.nome) add(`Dia regido por ${p.nome}`, +5);
                if (p.retrograde) add(`${p.nome} retrógrado`, -9);
                if (p.nome !== "Sol" && angularDiff(p.lon, sun.lon) <= 8.5) add(`${p.nome} combusto`, -12);

                if (elong < 180) add("Lua crescente (luz em aumento)", +4);
                else add("Lua minguante", -2);
                if (hoje.lua.foraDeCurso) add("Lua fora de curso", -9);
                else add("Lua não vazia de curso", +3);
                if (hoje.lua.viaCombusta) add("Lua na Via Combusta", -7);

                if (moonApp && moonApp.planeta === p.nome) {
                    add(`Lua em aplicação por ${moonApp.aspecto.toLowerCase()} a ${p.nome} (${moonApp.orb}°)`, moonApp.natureza === "tensão" ? -2 : +8);
                }
                if (hoje.lua.mansao.nat === "Saʿd") add(`Mansão #${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}) benéfica`, +4);

                const aptoTalisma =
                    !p.retrograde &&
                    (p.nome === "Sol" || angularDiff(p.lon, sun.lon) > 8.5) &&
                    !hoje.lua.foraDeCurso &&
                    !hoje.lua.viaCombusta &&
                    (isDom || isExalt || p.essentialScore >= 2) &&
                    (onAsc || onMc) &&
                    score >= 62;

                if (somenteTalisma && !aptoTalisma) continue;
                if (score < 52) continue;

                const natalP = natal.planetas[p.nome];
                const natalHouseInfo = HOUSE_TOPICS[natalP?.house || 1];
                const { regentesCasas, aspectosSenhores } = buildHouseRulersAndAspects(transit, [1, 7]);
                const winIni = fmtHHMM(new Date(cand.dt.getTime() - 10 * 60000), offsetMin);
                const winFim = fmtHHMM(new Date(cand.dt.getTime() + 10 * 60000), offsetMin);
                const horaExata = fmtHHMM(cand.dt, offsetMin);

                results.push({
                    modo: somenteTalisma ? "talisma_planeta" : "planeta",
                    alvo: p.nome,
                    alvoArabe: p.arabe,
                    dataIso: cand.dt.toISOString(),
                    horaExata,
                    janelaHora: `${winIni} – ${winFim}`,
                    horaRegente: hoje.horasPlanetarias.currentHour.planeta,
                    diaRegente: hoje.horasPlanetarias.regenteDia,
                    diaAnjo: hoje.horasPlanetarias.anjoDia.anjo,
                    signoPlaneta: p.signo,
                    casaPlaneta: p.house,
                    anguloTag: onAsc ? "ASC" : onMc ? "MC" : `Casa ${p.house}`,
                    faseLua: elong < 180 ? "Crescente" : "Minguante",
                    aplicacaoLua: moonApp ? `${moonApp.aspecto} ${moonApp.planeta} (${moonApp.orb}°)` : "Sem aplicação próxima",
                    ascFormatado: transit.angulos.asc.formatado,
                    mcFormatado: transit.angulos.mc.formatado,
                    score,
                    label: score >= 70 ? "Excelente" : "Bom",
                    aptoTalisma,
                    natalBridge: `${p.nome} ocupa sua Casa ${natalP.house}ª natal (${natalP.signo} — ${natalHouseInfo.arabe}, ${natalHouseInfo.tema.toLowerCase()}) em ${natalP.dignidades.join(", ")}.`,
                    breakdown,
                    regentesCasas,
                    aspectosSenhores,
                    posicoesPlanetarias: Object.values(transit.planetas).map((pl) => ({
                        nome: pl.nome, arabe: pl.arabe, signo: pl.signo, formatado: pl.formatado, house: pl.house, retrograde: pl.retrograde
                    })),
                    correspondencias: PLANET_CORRESPONDENCES[p.nome],
                    kamea: KAMEAS[p.nome],
                    mansao: { ...hoje.lua.mansao, anjo: MANSION_ANGELS[(hoje.lua.mansao.n - 1) % 28] },
                    chartNatal: buildCompactChartData(natal),
                    chartEleicao: buildCompactChartData(transit)
                });
            }
        }
    }

    results.sort((a, b) => (ordenarPor === "proximo" ? new Date(a.dataIso) - new Date(b.dataIso) : b.score - a.score));
    return results.slice(0, limit);
}

/* ==========================================================================
   3) ESTRELAS FIXAS BEHENIANAS (SOLVER EXATO DE ASC/MC — 100% FUNCIONAL)
   ========================================================================== */
function searchFixedStarElections(mapa, filters = {}) {
    const {
        estrelas = BEHENIAN_STARS.map((s) => s.nome),
        faseLua = "qualquer",
        movimentoLua = "qualquer",
        angulo = "qualquer",
        mansao = "qualquer",
        somenteTalisma = false,
        de,
        ate,
        ordenarPor = "proximo",
        limit = 24
    } = filters;

    const start = new Date(de ? `${de}T00:00:00Z` : Date.now());
    const end = new Date(ate ? `${ate}T23:59:59Z` : start.getTime() + 45 * 86400000);
    const maxDays = Math.min(90, Math.max(1, Math.ceil((end - start) / 86400000)));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);

    const natalRaw = calculateChartPositions(mapa);
    const natal = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });
    const selectedStars = BEHENIAN_STARS.filter((s) => estrelas.includes(s.nome));
    const angleKeys = angulo === "asc" ? ["asc"] : angulo === "mc" ? ["mc"] : ["asc", "mc"];

    const results = [];

    for (let day = 0; day < maxDays; day++) {
        const dayStartMs = start.getTime() + day * 86400000;
        const refDt = new Date(dayStartMs + 12 * 3600000);

        for (const star of selectedStars) {
            const starLon = getPrecessedStarLon(star, refDt);

            for (const ak of angleKeys) {
                const hit = findExactAngleCrossing(starLon, dayStartMs, mapa.latitude, mapa.longitude, ak);
                if (!hit || hit < start || hit > end) continue;

                const hoje = analyzeToday(mapa, hit.toISOString(), { lightweight: true });
                const transit = hoje.transito;
                const moon = transit.planetas.Lua;
                const sun = transit.planetas.Sol;
                const elong = norm360(moon.lon - sun.lon);

                if (faseLua === "crescente" && elong >= 180) continue;
                if (faseLua === "minguante" && elong < 180) continue;
                if (mansao !== "qualquer" && hoje.lua.mansao.n !== Number(mansao)) continue;

                // Aspecto da Lua à estrela fixa
                const moonToStar = angularDiff(moon.lon, starLon);
                let moonStarAsp = null;
                for (const asp of [
                    { deg: 0, nome: "Conjunção" },
                    { deg: 60, nome: "Sextil" },
                    { deg: 120, nome: "Trígono" }
                ]) {
                    const orb = Math.abs(moonToStar - asp.deg);
                    if (orb <= 4.5) {
                        const futDiff = angularDiff(moon.lon + moon.speed * (0.5 / 24), starLon);
                        const applying = Math.abs(futDiff - asp.deg) < orb;
                        moonStarAsp = { aspecto: asp.nome, orb: Number(orb.toFixed(1)), applying };
                        break;
                    }
                }

                if (movimentoLua === "aplicando" && (!moonStarAsp || !moonStarAsp.applying)) continue;
                if (movimentoLua === "separando" && moonStarAsp && moonStarAsp.applying) continue;
                if (somenteTalisma && (hoje.lua.foraDeCurso || hoje.lua.viaCombusta || !moonStarAsp)) continue;

                let score = 50;
                const breakdown = [];
                const add = (label, delta) => {
                    score = Math.max(0, Math.min(100, score + delta));
                    breakdown.push({ label, delta });
                };

                const exactOrb = angularDiff(starLon, ak === "asc" ? transit.angulos.asc.lon : transit.angulos.mc.lon);
                add(`${star.nome} ${ak === "asc" ? "no Ascendente" : "no Meio do Céu"} (orbe ${exactOrb.toFixed(1)}°)`, +12);
                if (star.natureza.includes("Benéfica") || star.natureza.includes("Real")) add(`Natureza favorável (${star.natureza})`, +6);
                if (!hoje.lua.foraDeCurso) add("Lua não vazia de curso", +4);
                else add("Lua fora de curso", -10);
                if (elong < 180) add("Lua crescente (luz em aumento)", +4);
                else add("Lua minguante", -1);
                if (hoje.lua.mansao.nat === "Saʿd") add(`Mansão #${hoje.lua.mansao.n} (${hoje.lua.mansao.nome}) benéfica`, +4);
                if (moonStarAsp) add(`Lua ${moonStarAsp.applying ? "em aplicação" : "em separação"} por ${moonStarAsp.aspecto.toLowerCase()} a ${star.nome} (${moonStarAsp.orb}°)`, moonStarAsp.applying ? +10 : +4);

                const natReg = natal.planetas[star.regenteNat];
                const natHouseInfo = HOUSE_TOPICS[natReg?.house || 1];
                const winIni = fmtHHMM(new Date(hit.getTime() - 4 * 60000), offsetMin);
                const winFim = fmtHHMM(new Date(hit.getTime() + 5 * 60000), offsetMin);

                results.push({
                    modo: somenteTalisma ? "talisma_estrela" : "estrela",
                    alvo: star.nome,
                    alvoArabe: star.arabe,
                    natureza: star.natureza,
                    regenteNat: star.regenteNat,
                    pedra: star.pedra,
                    erva: star.erva,
                    sigilo: star.sigilo,
                    dataIso: hit.toISOString(),
                    horaExata: fmtHHMM(hit, offsetMin),
                    janelaHora: `${winIni} – ${winFim}`,
                    horaRegente: hoje.horasPlanetarias.currentHour.planeta,
                    diaRegente: hoje.horasPlanetarias.regenteDia,
                    diaAnjo: hoje.horasPlanetarias.anjoDia.anjo,
                    anguloTag: ak === "asc" ? "ASC" : "MC",
                    faseLua: elong < 180 ? "Crescente" : "Minguante",
                    luaAspectoEstrela: moonStarAsp ? `${moonStarAsp.applying ? "Em aplicação" : "Separativo"} · ${moonStarAsp.aspecto} (${moonStarAsp.orb}°)` : "Sem aspecto lunar estreito",
                    ascFormatado: transit.angulos.asc.formatado,
                    mcFormatado: transit.angulos.mc.formatado,
                    score,
                    label: score >= 70 ? "Excelente" : "Bom",
                    aptoTalisma: !hoje.lua.foraDeCurso && !hoje.lua.viaCombusta && Boolean(moonStarAsp),
                    natalBridge: natReg
                        ? `${star.regenteNat} (natureza de ${star.nome}) ocupa sua Casa ${natReg.house}ª natal (${natReg.signo} — ${natHouseInfo.arabe}, ${natHouseInfo.tema.toLowerCase()}) em ${natReg.dignidades.join(", ")}.`
                        : "",
                    breakdown,
                    posicoesPlanetarias: Object.values(transit.planetas).map((pl) => ({
                        nome: pl.nome, arabe: pl.arabe, signo: pl.signo, formatado: pl.formatado, house: pl.house, retrograde: pl.retrograde
                    })),
                    mansao: { ...hoje.lua.mansao, anjo: MANSION_ANGELS[(hoje.lua.mansao.n - 1) % 28] },
                    chartNatal: buildCompactChartData(natal),
                    chartEleicao: buildCompactChartData(transit)
                });
            }
        }
    }

    results.sort((a, b) => (ordenarPor === "proximo" ? new Date(a.dataIso) - new Date(b.dataIso) : b.score - a.score));
    return results.slice(0, limit);
}

/* ==========================================================================
   4) TALISMÃS (PLANETÁRIOS, ESTRELAS FIXAS E RESUMO SEMANAL)
   ========================================================================== */
function searchTalismans(mapa, params = {}) {
    const tipo = typeof params === "string" ? params : (params.tipo || "planetarios");
    const filtros = typeof params === "string" ? {} : params;

    if (tipo === "estrelas") {
        return searchFixedStarElections(mapa, {
            ...filtros,
            somenteTalisma: true,
            limit: filtros.limit || 20
        });
    }
    return searchPlanetaryElections(mapa, {
        ...filtros,
        somenteTalisma: true,
        limit: filtros.limit || 20
    });
}

/* ==========================================================================
   5) PONTO DO DESTINO / VÉRTICE NATAL (CRUZAMENTOS DIÁRIOS + TRÂNSITOS EXATOS)
   ========================================================================== */
function searchVertexTransits(mapa, startIso, endIso) {
    const start = new Date(startIso ? `${startIso}T00:00:00Z` : Date.now());
    const end = new Date(endIso ? `${endIso}T23:59:59Z` : start.getTime() + 90 * 86400000);
    const maxEnd = new Date(Math.min(end.getTime(), start.getTime() + 185 * 86400000));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);

    const natalRaw = calculateChartPositions(mapa);
    const natal = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });
    const vertexLon = natal.angulos.vertex.lon;
    const antivertexLon = norm360(vertexLon + 180);
    const vertexHouse = ((natal.angulos.vertex.signIndex - natal.angulos.asc.signIndex + 12) % 12) + 1;

    // 1. Cruzamentos diários exatos do ASC e MC sobre o Vértice no dia inicial
    const ascCross = findExactAngleCrossing(vertexLon, start.getTime(), mapa.latitude, mapa.longitude, "asc");
    const mcCross = findExactAngleCrossing(vertexLon, start.getTime(), mapa.latitude, mapa.longitude, "mc");
    const cruzamentosDiarios = [
        ascCross ? { angulo: "Ascendente (ASC)", horario: fmtHHMM(ascCross, offsetMin), dataIso: ascCross.toISOString(), texto: `O horizonte oriental alinha-se ao Vértice natal às ${fmtHHMM(ascCross, offsetMin)}.` } : null,
        mcCross ? { angulo: "Meio do Céu (MC)", horario: fmtHHMM(mcCross, offsetMin), dataIso: mcCross.toISOString(), texto: `O Meio do Céu culmina sobre o Vértice natal às ${fmtHHMM(mcCross, offsetMin)}.` } : null
    ].filter(Boolean);

    // 2. Varredura limpa (detectando o mínimo local de orbe por passagem — zero duplicações!)
    const bodies = [
        ["Lua", "Moon", "al-Qamar", 4, 4.0],
        ["Mercúrio", "Mercury", "ʿUṭārid", 12, 1.5],
        ["Vênus", "Venus", "al-Zuhrah", 12, 1.5],
        ["Sol", "Sun", "al-Shams", 12, 1.2],
        ["Marte", "Mars", "al-Mirrīkh", 24, 1.5],
        ["Júpiter", "Jupiter", "al-Mushtarī", 24, 1.5],
        ["Saturno", "Saturn", "Zuḥal", 24, 1.5]
    ];

    const points = [
        { key: "Vértice", lon: vertexLon, asp: "Conjunção ao Vértice" },
        { key: "Antivértice", lon: antivertexLon, asp: "Oposição (Antivértice)" }
    ];

    const hits = [];

    for (const [pNome, body, arabe, stepH, orbLim] of bodies) {
        const stepMs = stepH * 3600000;
        for (const pt of points) {
            let inPass = false;
            let bestPass = null;

            for (let ms = start.getTime(); ms <= maxEnd.getTime(); ms += stepMs) {
                const dt = new Date(ms);
                const pLon = getPlanetLon(body, Astronomy.MakeTime(dt));
                const orb = angularDiff(pLon, pt.lon);

                if (orb <= orbLim) {
                    inPass = true;
                    if (!bestPass || orb < bestPass.orb) {
                        bestPass = { ms, orb };
                    }
                } else if (inPass && bestPass) {
                    const exactDt = new Date(bestPass.ms);
                    const spd = getPlanetSpeed(body, exactDt);
                    hits.push({
                        planeta: pNome,
                        arabe,
                        ponto: pt.key,
                        aspecto: pt.asp,
                        dataIso: exactDt.toISOString(),
                        horario: fmtHHMM(exactDt, offsetMin),
                        orb: Number(bestPass.orb.toFixed(2)),
                        retrograde: spd < 0,
                        tag: ["Vênus", "Júpiter"].includes(pNome) ? "DESTINADO BENÉFICO" : "DESTINADO",
                        texto: VERTEX_TEXTS[pNome] || ""
                    });
                    inPass = false;
                    bestPass = null;
                }
            }
            if (inPass && bestPass) {
                const exactDt = new Date(bestPass.ms);
                const spd = getPlanetSpeed(body, exactDt);
                hits.push({
                    planeta: pNome, arabe, ponto: pt.key, aspecto: pt.asp,
                    dataIso: exactDt.toISOString(), horario: fmtHHMM(exactDt, offsetMin),
                    orb: Number(bestPass.orb.toFixed(2)), retrograde: spd < 0,
                    tag: ["Vênus", "Júpiter"].includes(pNome) ? "DESTINADO BENÉFICO" : "DESTINADO",
                    texto: VERTEX_TEXTS[pNome] || ""
                });
            }
        }
    }

    return {
        vertice: natal.angulos.vertex,
        antivertex: natal.angulos.antivertex,
        casaNatal: vertexHouse,
        temaCasa: HOUSE_TOPICS[vertexHouse].tema,
        cruzamentosDiarios,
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