function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

const Astronomy = require("astronomy-engine");
const {
    norm360,
    calculateChartPositions,
    getPlanetLon,
    getPlanetSpeed,
    calcMeanNodes,
    findExactAngleCrossing
} = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, decomposeLon } = require("./traditional");
const {
    analyzeToday,
    getSkySnapshot,
    calcPlanetaryHours,
    MANSIONS_DETAILS,
    MANSION_ANGELS,
    PLANET_ANGELS,
    SHARAF_DEGREES,
    parseOffsetMin,
    fmtLocalHHMM,
    fmtLocalDateBR,
    refineTimestamp,
    getNatalWeekdayAngel
} = require("./today");

const PTOLEMAIC_ASPECTS = [
    { angle: 0, nome: "Conjunção", natureza: "foco" },
    { angle: 60, nome: "Sextil", natureza: "benéfico" },
    { angle: 90, nome: "Quadratura", natureza: "tensão" },
    { angle: 120, nome: "Trígono", natureza: "benéfico" },
    { angle: 180, nome: "Oposição", natureza: "tensão" }
];

const HOUSE_TOPICS = {
    1: "Quem inicia a ação, corpo e disposição",
    2: "Recursos próprios, ganhos e patrimônio móvel",
    3: "Comunicação, contratos escritos e viagens curtas",
    4: "Fundações, lar, imóveis e desfecho da questão",
    5: "Prazer, romance, criatividade e filhos",
    6: "Serviço técnico, rotina de trabalho e saúde",
    7: "Outra parte, parceiros, casamento e acordos abertos",
    8: "Recursos compartilhados, finanças conjuntas e dívidas",
    9: "Viagens longas, justiça superior, estudos e fé",
    10: "Carreira, autoridade, reputação e êxito público",
    11: "Aliados, amigos, esperança e frutos da obra",
    12: "Bastidores, recolhimento e obstáculos ocultos"
};

const PLANET_ARABIC = {
    Sol: "al-Shams",
    Lua: "al-Qamar",
    Mercúrio: "ʿUṭārid",
    Vênus: "al-Zuhrah",
    Marte: "al-Mirrīkh",
    Júpiter: "al-Mushtarī",
    Saturno: "Zuḥal"
};

const CORRESPONDENCES = {
    Sol: { incenso: "Olíbano e açafrão", metal: "Ouro", erva: "Louro e açafrão", cor: "Dourado", pedra: "Rubi", anjo: "Rūqiyāʾīl", funcao: "Autoridade, clareza, liderança e reconhecimento público" },
    Lua: { incenso: "Cânfora e sândalo branco", metal: "Prata", erva: "Jasmim e mirto", cor: "Branco perolado", pedra: "Pérola", anjo: "Jibrāʾīl", funcao: "Viagens, conciliação, trato público e proteção do lar" },
    Mercúrio: { incenso: "Mástick e estoraque", metal: "Ligas prateadas", erva: "Lavanda e funcho", cor: "Azul-esverdeado", pedra: "Ágata", anjo: "Mīkāʾīl", funcao: "Escrita, contratos, comércio, cálculos e negociação" },
    Vênus: { incenso: "Rosa e sândalo vermelho", metal: "Cobre", erva: "Rosa e verbena", cor: "Verde-esmeralda", pedra: "Esmeralda", anjo: "ʿAnyāʾīl", funcao: "Afeto, casamento, diplomacia, beleza e harmonia" },
    Marte: { incenso: "Sangue-de-dragão", metal: "Ferro", erva: "Arruda e gengibre", cor: "Vermelho rubi", pedra: "Jaspe vermelho", anjo: "Samsamāʾīl", funcao: "Coragem, decisão firme, defesa e superação de entraves" },
    Júpiter: { incenso: "Aloés (ʿŪd) e cedro", metal: "Estanho", erva: "Sálvia e cravo", cor: "Azul-real", pedra: "Safira", anjo: "Ṣarfiyāʾīl", funcao: "Prosperidade, justiça, ensino, expansão e honra" },
    Saturno: { incenso: "Mirra e estoraque negro", metal: "Chumbo", erva: "Cipreste e mirra", cor: "Índigo escuro", pedra: "Ônix", anjo: "Kasfiyāʾīl", funcao: "Imóveis, fundações duradouras, disciplina e estabilidade" }
};

/* Quadrados Mágicos Planetários (al-Wafq / Kameas) */
const KAMEAS = {
    Saturno: {
        ordem: 3, constante: 15, somaTotal: 45,
        inteligencia: "Agiel", espirito: "Zazel",
        diaMetal: "Sábado · Chumbo (al-Raṣāṣ)",
        uso: "Fundações duradouras, proteção de imóveis, paciência e disciplina estrutural.",
        matriz: [[4, 9, 2], [3, 5, 7], [8, 1, 6]]
    },
    Júpiter: {
        ordem: 4, constante: 34, somaTotal: 136,
        inteligencia: "Iophiel", espirito: "Hismael",
        diaMetal: "Quinta-feira · Estanho (al-Qaṣdīr)",
        uso: "Prosperidade legítima, justiça, favor de autoridades, estudos elevados e expansão.",
        matriz: [[4, 14, 15, 1], [9, 7, 6, 12], [5, 11, 10, 8], [16, 2, 3, 13]]
    },
    Marte: {
        ordem: 5, constante: 65, somaTotal: 325,
        inteligencia: "Graphiel", espirito: "Bartzabel",
        diaMetal: "Terça-feira · Ferro (al-Ḥadīd)",
        uso: "Coragem, proteção contra adversários, vigor físico e firmeza em disputas.",
        matriz: [
            [11, 24, 7, 20, 3],
            [4, 12, 25, 8, 16],
            [17, 5, 13, 21, 9],
            [10, 18, 1, 14, 22],
            [23, 6, 19, 2, 15]
        ]
    },
    Sol: {
        ordem: 6, constante: 111, somaTotal: 666,
        inteligencia: "Nakhiel", espirito: "Sorath",
        diaMetal: "Domingo · Ouro (al-Dhahab)",
        uso: "Honra pública, liderança, clareza de propósito, vitalidade e êxito em petições.",
        matriz: [
            [6, 32, 3, 34, 35, 1],
            [7, 11, 27, 28, 8, 30],
            [19, 14, 16, 15, 23, 24],
            [18, 20, 22, 21, 17, 13],
            [25, 29, 10, 9, 26, 12],
            [36, 5, 33, 4, 2, 31]
        ]
    },
    Vênus: {
        ordem: 7, constante: 175, somaTotal: 1225,
        inteligencia: "Hagiel", espirito: "Kedemel",
        diaMetal: "Sexta-feira · Cobre (al-Nuḥās)",
        uso: "Concórdia afetiva, casamento, diplomacia, artes, carisma e alianças amigáveis.",
        matriz: [
            [22, 47, 16, 41, 10, 35, 4],
            [5, 23, 48, 17, 42, 11, 29],
            [30, 6, 24, 49, 18, 36, 12],
            [13, 31, 7, 25, 43, 19, 37],
            [38, 14, 32, 1, 26, 44, 20],
            [21, 39, 8, 33, 2, 27, 45],
            [46, 15, 40, 9, 34, 3, 28]
        ]
    },
    Mercúrio: {
        ordem: 8, constante: 260, somaTotal: 2080,
        inteligencia: "Tiriel", espirito: "Taphthartharath",
        diaMetal: "Quarta-feira · Ligas prateadas",
        uso: "Inteligência analítica, contratos, escrita, comércio, ensino e lucidez nas negociações.",
        matriz: [
            [8, 58, 59, 5, 4, 62, 63, 1],
            [49, 15, 14, 52, 53, 11, 10, 56],
            [41, 23, 22, 44, 45, 19, 18, 48],
            [32, 34, 35, 29, 28, 38, 39, 25],
            [40, 26, 27, 37, 36, 30, 31, 33],
            [17, 47, 46, 20, 21, 43, 42, 24],
            [9, 55, 54, 12, 13, 51, 50, 16],
            [64, 2, 3, 61, 60, 6, 7, 57]
        ]
    },
    Lua: {
        ordem: 9, constante: 369, somaTotal: 3321,
        inteligencia: "Malkah be-Tarshishim", espirito: "Hasmodai",
        diaMetal: "Segunda-feira · Prata (al-Fiḍḍa)",
        uso: "Segurança em viagens, proteção doméstica, intuição serena e boa aceitação pública.",
        matriz: [
            [37, 78, 29, 70, 21, 62, 13, 54, 5],
            [6, 38, 79, 30, 71, 22, 63, 14, 46],
            [47, 7, 39, 80, 31, 72, 23, 55, 15],
            [16, 48, 8, 40, 81, 32, 64, 24, 56],
            [57, 17, 49, 9, 41, 73, 33, 65, 25],
            [26, 58, 18, 50, 1, 42, 74, 34, 66],
            [67, 27, 59, 10, 51, 2, 43, 75, 35],
            [36, 68, 19, 60, 11, 52, 3, 44, 76],
            [77, 28, 69, 20, 61, 12, 53, 4, 45]
        ]
    }
};

/* Mansões Lunares por Propósito (Consenso Ghāyat al-Ḥakīm & Ibn Abī al-Rijāl / Doroteu) */
const MANSIONS_BY_PURPOSE = {
    viagem: { escolhidas: [1, 5], evitadas: [9, 14, 15, 16], divergentes: [7, 8, 11, 13, 21, 28] },
    casamento: { escolhidas: [5, 10, 14, 28], evitadas: [1, 4, 15, 16, 21, 22, 25], divergentes: [3, 8, 13, 23, 24, 26] },
    noivado: { escolhidas: [5, 10, 14, 28], evitadas: [1, 4, 15, 16, 21, 22, 25], divergentes: [3, 8, 13, 23, 24, 26] },
    romance: { escolhidas: [6, 7, 8, 10, 14, 17, 26], evitadas: [18], divergentes: [3, 20] },
    amizade: { escolhidas: [6, 7, 10, 11, 12, 14], evitadas: [4, 5, 9, 15, 18], divergentes: [8, 20, 26] },
    contrato: { escolhidas: [6, 7, 10, 11, 12, 14], evitadas: [4, 5, 9, 15, 18], divergentes: [8, 20, 26] },
    negociacao: { escolhidas: [6, 7, 10, 11, 12, 14], evitadas: [4, 5, 9, 15, 18], divergentes: [8, 20, 26] },
    negocio: { escolhidas: [7, 13, 27, 28], evitadas: [16], divergentes: [11, 24] },
    financas: { escolhidas: [7, 13, 27, 28], evitadas: [16], divergentes: [11, 24] },
    imoveis: { escolhidas: [5, 10, 11, 13, 17, 18, 21, 25], evitadas: [], divergentes: [4, 26, 27] },
    saude: { escolhidas: [10, 14, 22, 23, 24, 28], evitadas: [4, 9, 16, 18], divergentes: [1, 19] },
    autoridade: { escolhidas: [7, 10, 11, 13, 17, 24], evitadas: [4, 9, 16, 18], divergentes: [15, 21] },
    emprego: { escolhidas: [5, 7, 11, 13, 17, 24], evitadas: [4, 9, 16, 18], divergentes: [15, 21] },
    entrevista: { escolhidas: [5, 7, 10, 11, 13, 24], evitadas: [4, 9, 16, 18], divergentes: [15, 21] },
    acao_judicial: { escolhidas: [7, 10, 11, 13, 17, 22, 24], evitadas: [4, 9, 16, 18], divergentes: [19, 25] },
    audiencia: { escolhidas: [7, 10, 11, 13, 17, 22, 24], evitadas: [4, 9, 16, 18], divergentes: [19, 25] }
};

/* Tabela Exata dos 16 Propósitos Eletivos (al-Ikhtiyārāt) */
const PURPOSES = {
    negocio: { id: "negocio", label: "Lançar Negócio ou Produto", casaAssunto: 10, casas: [1, 2, 10, 11], significadores: ["Mercúrio", "Júpiter"], horasFavoraveis: ["Mercúrio", "Júpiter", "Sol"], horasEvitadas: ["Saturno", "Marte"], focoCarreira: true },
    financas: { id: "financas", label: "Investimentos e Decisões Financeiras", casaAssunto: 2, casas: [1, 2, 7, 8], significadores: ["Júpiter", "Mercúrio"], horasFavoraveis: ["Mercúrio", "Júpiter", "Sol"], horasEvitadas: ["Marte", "Saturno"] },
    contrato: { id: "contrato", label: "Firma de Contratos e Acordos", casaAssunto: 7, casas: [1, 2, 3, 7], significadores: ["Mercúrio", "Vênus"], horasFavoraveis: ["Mercúrio", "Júpiter", "Vênus", "Sol"], horasEvitadas: ["Marte"] },
    acao_judicial: { id: "acao_judicial", label: "Causas Judiciais e Petições", casaAssunto: 7, casas: [1, 3, 7, 10], significadores: ["Júpiter", "Mercúrio"], horasFavoraveis: ["Júpiter", "Mercúrio", "Sol"], horasEvitadas: ["Saturno"] },
    audiencia: { id: "audiencia", label: "Audiências e Comparecimentos", casaAssunto: 10, casas: [1, 4, 7, 10], significadores: ["Júpiter"], horasFavoraveis: ["Júpiter", "Mercúrio", "Sol"], horasEvitadas: ["Marte", "Saturno"] },
    autoridade: { id: "autoridade", label: "Buscar Autoridade e Aprovação", casaAssunto: 10, casas: [1, 10, 11], significadores: ["Sol", "Júpiter"], horasFavoraveis: ["Sol", "Júpiter"], horasEvitadas: ["Saturno", "Marte"], focoCarreira: true },
    noivado: { id: "noivado", label: "Noivado e Compromisso", casaAssunto: 7, casas: [1, 3, 7, 11], significadores: ["Mercúrio", "Vênus"], horasFavoraveis: ["Mercúrio", "Vênus", "Lua", "Júpiter"], horasEvitadas: ["Marte", "Saturno"] },
    casamento: { id: "casamento", label: "Dia do Casamento e Matrimônio", casaAssunto: 7, casas: [1, 4, 7, 10], significadores: ["Vênus", "Lua"], horasFavoraveis: ["Vênus", "Lua", "Júpiter", "Mercúrio"], horasEvitadas: ["Marte", "Saturno"] },
    romance: { id: "romance", label: "Encontro Romântico", casaAssunto: 5, casas: [1, 5, 7], significadores: ["Vênus", "Lua"], horasFavoraveis: ["Vênus", "Lua"], horasEvitadas: ["Saturno", "Marte"] },
    viagem: { id: "viagem", label: "Viagens e Trajetos", casaAssunto: 9, casas: [1, 3, 9], significadores: ["Lua", "Mercúrio"], horasFavoraveis: ["Lua", "Mercúrio", "Sol", "Júpiter", "Vênus"], horasEvitadas: ["Saturno", "Marte"] },
    saude: { id: "saude", label: "Saúde e Procedimentos", casaAssunto: 6, casas: [1, 4, 6, 10], significadores: ["Lua"], horasFavoraveis: ["Júpiter", "Sol", "Vênus", "Lua"], horasEvitadas: ["Saturno"] },
    imoveis: { id: "imoveis", label: "Imóveis e Construção", casaAssunto: 4, casas: [1, 2, 4, 7], significadores: ["Júpiter"], horasFavoraveis: ["Saturno", "Lua", "Júpiter", "Vênus", "Sol"], horasEvitadas: ["Marte"] },
    amizade: { id: "amizade", label: "Amizades e Alianças", casaAssunto: 11, casas: [1, 7, 11], significadores: ["Júpiter", "Vênus", "Mercúrio"], horasFavoraveis: ["Júpiter", "Vênus", "Mercúrio", "Lua"], horasEvitadas: ["Marte", "Saturno"] },
    emprego: { id: "emprego", label: "Emprego e Currículos", casaAssunto: 10, casas: [1, 3, 6, 10], significadores: ["Mercúrio", "Sol"], horasFavoraveis: ["Mercúrio", "Sol", "Júpiter"], horasEvitadas: ["Saturno"], focoCarreira: true },
    entrevista: { id: "entrevista", label: "Entrevistas e Reuniões Profissionais", casaAssunto: 10, casas: [1, 6, 10, 11], significadores: ["Sol", "Júpiter", "Mercúrio"], horasFavoraveis: ["Sol", "Júpiter"], horasEvitadas: ["Saturno", "Marte"], focoCarreira: true },
    negociacao: { id: "negociacao", label: "Negociações e Disputas", casaAssunto: 7, casas: [1, 3, 7, 11], significadores: ["Mercúrio", "Vênus"], horasFavoraveis: ["Mercúrio", "Júpiter", "Sol"], horasEvitadas: ["Saturno"] }
};

/* Catálogo de 35 Estrelas Fixas Eletivas (15 Behenianas + 20 Estrelas Clássicas · Longitudes J2000) */
const ELECTIVE_STARS = [
    { nome: "Algol", arabe: "Raʾs al-Ghūl", beheniana: true, lonJ2000: 56.17, natureza: "Saturno e Júpiter", pedra: "Diamante", erva: "Eléboro negro", sigilo: "Cabeça de guerreiro coroado — proteção severa e firmeza diante de adversários." },
    { nome: "Alcíone", arabe: "al-Thurayyā", beheniana: true, lonJ2000: 59.99, natureza: "Lua e Marte", pedra: "Cristal de rocha", erva: "Funcho (erva-doce)", sigilo: "Sete estrelas reunidas — percepção sutil, visão interior e revelação do oculto." },
    { nome: "Aldebarã", arabe: "al-Dabarān", beheniana: true, lonJ2000: 69.79, natureza: "Marte", pedra: "Rubi", erva: "Cardo-mariano", sigilo: "Figura marcial coroada — honra, eloquência e liderança íntegra (Estrela Real)." },
    { nome: "Capella", arabe: "al-ʿAyyūq", beheniana: true, lonJ2000: 81.86, natureza: "Marte e Mercúrio", pedra: "Safira", erva: "Marroio e menta", sigilo: "Figura erudita — honras públicas, curiosidade intelectual e favor de sábios." },
    { nome: "Sírius", arabe: "al-Shiʿrā al-Yamāniya", beheniana: true, lonJ2000: 104.08, natureza: "Júpiter e Marte", pedra: "Berilo", erva: "Zimbro e artemísia", sigilo: "Cão alado ou donzela serena — fama legítima, paz entre aliados e grande fortuna." },
    { nome: "Prócion", arabe: "al-Shiʿrā al-Shaʾāmiya", beheniana: true, lonJ2000: 115.79, natureza: "Mercúrio e Marte", pedra: "Ágata", erva: "Calêndula", sigilo: "Galo atento — agilidade mental, proteção e prontidão para novas oportunidades." },
    { nome: "Regulus", arabe: "Qalb al-Asad", beheniana: true, lonJ2000: 149.83, natureza: "Marte e Júpiter", pedra: "Granada", erva: "Celidônia e artemísia", sigilo: "Leão majestoso — realeza, magnanimidade e favor de autoridades (Estrela Real)." },
    { nome: "Alkaid", arabe: "al-Qāʾid", beheniana: true, lonJ2000: 176.93, natureza: "Marte e Lua", pedra: "Magnetita", erva: "Artemísia", sigilo: "Figura pensativa — resistência em travessias e proteção contra infortúnios." },
    { nome: "Algorab", arabe: "Janāḥ al-Ghurāb", beheniana: true, lonJ2000: 193.45, natureza: "Marte e Saturno", pedra: "Ônix", erva: "Bardana", sigilo: "Corvo negro — defesa rigorosa contra intrigas e corte de influências nocivas." },
    { nome: "Spica", arabe: "al-Simāk al-Aʿzal", beheniana: true, lonJ2000: 203.84, natureza: "Vênus e Marte", pedra: "Esmeralda", erva: "Sálvia e trevo", sigilo: "Espiga de trigo — riqueza, ciências, artes, escrita e proteção contra perdas." },
    { nome: "Arcturus", arabe: "al-Simāk al-Rāmiḥ", beheniana: true, lonJ2000: 204.23, natureza: "Júpiter e Marte", pedra: "Jaspe", erva: "Tanchagem", sigilo: "Cavaleiro com lança — justiça, viagens seguras e prosperidade firme." },
    { nome: "Alphecca", arabe: "al-Fakka", beheniana: true, lonJ2000: 222.29, natureza: "Vênus e Mercúrio", pedra: "Topázio", erva: "Alecrim", sigilo: "Coroa florida — graça, artes, concórdia afetiva e reconhecimento social." },
    { nome: "Antares", arabe: "Qalb al-ʿAqrab", beheniana: true, lonJ2000: 249.76, natureza: "Marte e Júpiter", pedra: "Ametista", erva: "Aristoloquia", sigilo: "Guerreiro armado — coragem estratégica e vitória em disputas (Estrela Real)." },
    { nome: "Vega", arabe: "al-Nasr al-Wāqiʿ", beheniana: true, lonJ2000: 285.32, natureza: "Vênus e Mercúrio", pedra: "Crisólita", erva: "Segurelha", sigilo: "Águia ou lira — inspiração musical, carisma, hospitalidade e generosidade." },
    { nome: "Deneb Algedi", arabe: "Dhanab al-Jady", beheniana: true, lonJ2000: 323.54, natureza: "Saturno e Júpiter", pedra: "Calcedônia", erva: "Manjerona", sigilo: "Sábio com balança — justiça serena, contratos sólidos e estruturas duradouras." },

    { nome: "Fomalhaut", arabe: "Fam al-Ḥūt", beheniana: false, lonJ2000: 333.86, natureza: "Vênus e Mercúrio", pedra: "Topázio", erva: "Sálvia", sigilo: "Peixe luminoso — ideais nobres, renome artístico e sabedoria (Estrela Real)." },
    { nome: "Achernar", arabe: "Ākhir al-Nahr", beheniana: false, lonJ2000: 345.31, natureza: "Júpiter", pedra: "Safira", erva: "Louro", sigilo: "Foz do rio — honras públicas, filosofia e conduta reta." },
    { nome: "Betelgeuse", arabe: "Mankib al-Jawzāʾ", beheniana: false, lonJ2000: 88.76, natureza: "Marte e Mercúrio", pedra: "Rubi", erva: "Louro", sigilo: "Ombro do Gigante — ascensão marcial, fama rápida e vigor executivo." },
    { nome: "Rigel", arabe: "Rijl al-Jawzāʾ", beheniana: false, lonJ2000: 76.83, natureza: "Júpiter e Saturno", pedra: "Safira", erva: "Sálvia", sigilo: "Pé do Gigante — ensino, inventividade, honra técnica e riqueza duradoura." },
    { nome: "Canopus", arabe: "Suhayl", beheniana: false, lonJ2000: 104.96, natureza: "Saturno e Júpiter", pedra: "Safira", erva: "Cedro", sigilo: "Estrela-guia dos navegantes — prudência, sabedoria em viagens e autoridade serena." },
    { nome: "Pollux", arabe: "Raʾs al-Tawʾam al-Muʾakhkhar", beheniana: false, lonJ2000: 113.22, natureza: "Marte", pedra: "Jaspe vermelho", erva: "Gengibre", sigilo: "Gêmeo guerreiro — astúcia audaciosa e vigor competitivo." },
    { nome: "Castor", arabe: "Raʾs al-Tawʾam al-Muqaddam", beheniana: false, lonJ2000: 110.24, natureza: "Mercúrio", pedra: "Ágata", erva: "Lavanda", sigilo: "Gêmeo letrado — engenhosidade, escrita ágil e distinção intelectual." },
    { nome: "Deneb", arabe: "Dhanab al-Dajāja", beheniana: false, lonJ2000: 335.33, natureza: "Vênus e Mercúrio", pedra: "Esmeralda", erva: "Alecrim", sigilo: "Cauda do Cisne — aprendizado rápido, visão artística e engenho." },
    { nome: "Altair", arabe: "al-Nasr al-Ṭāʾir", beheniana: false, lonJ2000: 301.78, natureza: "Marte e Júpiter", pedra: "Ágata", erva: "Louro", sigilo: "Águia em voo — audácia empreendedora, confiança e ascensão rápida." },
    { nome: "Vindemiatrix", arabe: "al-Mukhāḍim", beheniana: false, lonJ2000: 189.94, natureza: "Saturno e Mercúrio", pedra: "Ônix", erva: "Mirra", sigilo: "A Vindimadora — lucidez crítica, revisão cuidadosa e reserva." },
    { nome: "Cor Caroli", arabe: "Kabad al-Asad", beheniana: false, lonJ2000: 174.56, natureza: "Vênus e Lua", pedra: "Pérola", erva: "Verbena", sigilo: "Estrela da lealdade — simpatia, discernimento e devoção constante." },
    { nome: "Alhena", arabe: "al-Hanʿa", beheniana: false, lonJ2000: 99.10, natureza: "Mercúrio e Vênus", pedra: "Esmeralda", erva: "Mirto", sigilo: "A Marca — artes refinadas, diplomacia e imaginação fértil." },
    { nome: "Bellatrix", arabe: "al-Nājid", beheniana: false, lonJ2000: 80.95, natureza: "Marte e Mercúrio", pedra: "Granada", erva: "Arruda", sigilo: "A Guerreira — decisão rápida, coragem cívica e vigilância." },
    { nome: "El Nath", arabe: "al-Naṭḥ", beheniana: false, lonJ2000: 82.58, natureza: "Marte", pedra: "Rubi", erva: "Cardo-mariano", sigilo: "O Chifre do Touro — ímpeto direto, força de ruptura e determinação." },
    { nome: "Zuben Elgenubi", arabe: "al-Kiffa al-Janūbiyya", beheniana: false, lonJ2000: 225.08, natureza: "Saturno e Marte", pedra: "Ônix", erva: "Cipreste", sigilo: "Prato Sul da Balança — justiça austera e cobrança de retidão." },
    { nome: "Ras Alhague", arabe: "Raʾs al-Ḥawwāʾ", beheniana: false, lonJ2000: 262.45, natureza: "Saturno e Vênus", pedra: "Calcedônia", erva: "Sálvia", sigilo: "Cabeça do Portador da Serpente — arte médica, cura e manejo de venenos." },
    { nome: "Sualocin", arabe: "Dhanab al-Dulfīn", beheniana: false, lonJ2000: 317.34, natureza: "Saturno e Marte", pedra: "Ágata", erva: "Funcho", sigilo: "O Golfinho — habilidade marítima, destreza estratégica e agilidade." },
    { nome: "Peacock", arabe: "al-Ṭāwūs", beheniana: false, lonJ2000: 293.81, natureza: "Vênus, Mercúrio e Saturno", pedra: "Topázio", erva: "Manjerona", sigilo: "O Pavão — longevidade, prestígio social e cuidado com a imagem." },
    { nome: "Markab", arabe: "Mankib al-Faras", beheniana: false, lonJ2000: 353.48, natureza: "Marte e Mercúrio", pedra: "Jaspe", erva: "Alecrim", sigilo: "A Sela de Pégasus — honra pelo esforço, firmeza em viagens e coragem." },
    { nome: "Denebola", arabe: "Dhanab al-Asad", beheniana: false, lonJ2000: 171.62, natureza: "Saturno e Vênus", pedra: "Crisólita", erva: "Verbena", sigilo: "Cauda do Leão — serviço dedicado, independência de juízo e sobriedade." }
];

const BEHENIAN_STARS = ELECTIVE_STARS.filter((s) => s.beheniana);

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function getStarLonAtDate(star, dateObj) {
    const year = dateObj.getUTCFullYear() + dateObj.getUTCMonth() / 12;
    return norm360(star.lonJ2000 + (year - 2000) * 0.013969);
}

function scoreLabel(score) {
    if (score >= 85) return "Excelente (Saʿd Supremo)";
    if (score >= 75) return "Muito Favorável";
    if (score >= 60) return "Favorável";
    if (score >= 45) return "Moderado";
    return "Desfavorável (Naḥs)";
}

function getMoonElectionMeta(chart) {
    const moon = chart.planetas.Lua;
    const sun = chart.planetas.Sol;
    const elongation = norm360(moon.lon - sun.lon);
    const isWaxing = elongation < 180;
    const viaCombusta = moon.lon >= 195 && moon.lon <= 225;
    const southNodeOrb = angularDiff(moon.lon, chart.angulos.nodoSul.lon);
    const conjNodoSul = southNodeOrb <= 3.0;
    const isCazimi = moon.solarCondition === "Cazimi";
    const isCombusta = moon.solarCondition.startsWith("Combusto");
    const sobRaios = moon.solarCondition.startsWith("Sob os raios");

    const degLeft = 30 - moon.degInSign;
    let applyingAspect = null;
    for (const other of Object.values(chart.planetas)) {
        if (other.nome === "Lua") continue;
        for (const asp of PTOLEMAIC_ASPECTS) {
            for (const dir of [-1, 1]) {
                const targetLon = norm360(other.lon + dir * asp.angle);
                const forward = norm360(targetLon - moon.lon);
                if (forward > 0.01 && forward <= degLeft) {
                    if (!applyingAspect || forward < applyingAspect.orb) {
                        applyingAspect = {
                            planeta: other.nome,
                            aspecto: asp.nome,
                            natureza: asp.natureza,
                            orb: Number(forward.toFixed(2))
                        };
                    }
                }
            }
        }
    }

    const foraDeCurso = !applyingAspect;
    const rawMansion = MANSIONS_DETAILS[chart.mansaoLunar.numero - 1];
    const mansao = {
        ...rawMansion,
        anjo: MANSION_ANGELS[(rawMansion.n - 1) % 28]
    };

    return {
        elongation,
        isWaxing,
        faseLua: isWaxing ? "Crescente" : "Minguante",
        viaCombusta,
        conjNodoSul,
        isCazimi,
        isCombusta,
        sobRaios,
        foraDeCurso,
        applyingAspect,
        mansao
    };
}

function buildHouseRulersSummary(chart, casas) {
    const ascSignIdx = chart.angulos.asc.signIndex;
    return casas.map((casaNum) => {
        const sIdx = (ascSignIdx + casaNum - 1) % 12;
        const sign = SIGNS[sIdx];
        const reg = chart.planetas[sign.regente];
        return {
            casa: casaNum,
            signo: sign.nome,
            regente: reg.nome,
            regenteArabe: reg.arabe,
            emSigno: reg.signo,
            emCasa: reg.house,
            score: reg.totalScore,
            essentialScore: reg.essentialScore,
            retrograde: reg.retrograde,
            tema: HOUSE_TOPICS[casaNum]
        };
    });
}

function findLordAspects(chart, lord1Name, lordTopicName) {
    if (!lord1Name || !lordTopicName || lord1Name === lordTopicName) return [];
    const p1 = chart.planetas[lord1Name];
    const p2 = chart.planetas[lordTopicName];
    if (!p1 || !p2) return [];
    const diff = angularDiff(p1.lon, p2.lon);
    const hit = PTOLEMAIC_ASPECTS.find((a) => Math.abs(diff - a.angle) <= 7.0);
    if (!hit) return [];
    const orb = Number(Math.abs(diff - hit.angle).toFixed(2));
    const futDiff = angularDiff(p1.lon + p1.speed * 0.05, p2.lon + p2.speed * 0.05);
    const applying = Math.abs(futDiff - hit.angle) < orb;
    return [{
        de: p1.nome,
        para: p2.nome,
        aspecto: hit.nome,
        applying,
        orb,
        texto: hit.natureza === "tensão"
            ? `${p1.nome} e ${p2.nome} formam ${hit.nome.toLowerCase()}, exigindo negociação cuidadosa entre quem inicia e o assunto.`
            : `${p1.nome} e ${p2.nome} conectam-se por ${hit.nome.toLowerCase()}, facilitando a realização entre o iniciador e o propósito.`
    }];
}

function formatPlanetPositions(chart) {
    return Object.values(chart.planetas).map((p) => ({
        nome: p.nome,
        arabe: p.arabe,
        formatado: p.formatado,
        retrograde: p.retrograde,
        house: p.house
    }));
}

/* ==========================================================================
   1. AVALIAÇÃO E BUSCA DE ELEIÇÕES DE ACONTECIMENTOS (16 PROPÓSITOS)
   ========================================================================== */
function evaluateSpecificMoment(mapa, dataHoraIso, propositoId = "negocio", natalChartPrecomp = null) {
    const dt = dataHoraIso ? new Date(dataHoraIso) : new Date();
    const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
    const proposito = PURPOSES[propositoId] || PURPOSES.negocio;

    const natalChart = natalChartPrecomp || analyzeTraditionalChart(calculateChartPositions(mapa), { seitaModo: mapa.seitaModo });
    const chartEleicao = getSkySnapshot(safeDt, mapa.latitude, mapa.longitude);
    const ph = calcPlanetaryHours(safeDt, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    const moonMeta = getMoonElectionMeta(chartEleicao);

    const ascLon = chartEleicao.angulos.asc.lon;
    const mcLon = chartEleicao.angulos.mc.lon;

    const breakdown = [];
    const motivosDescarte = [];
    let score = 56;

    const addFactor = (label, delta) => {
        score += delta;
        breakdown.push({ label, delta });
    };

    /* --- REGRAS DE DESCARTE ABSOLUTO (Sahl ibn Bishr, Doroteu, Ghāyat al-Ḥakīm) --- */
    if (moonMeta.isCazimi) {
        addFactor("Lua em Cazimi (≤ 17' do coração do Sol — fortalecida)", 10);
    } else if (moonMeta.isCombusta) {
        motivosDescarte.push("Lua combusta (queimada pelos raios solares)");
        addFactor("DESCARTE: Lua combusta", -24);
    } else if (moonMeta.sobRaios) {
        addFactor("Aviso: Lua sob os raios do Sol (≤ 17°)", -5);
    }

    if (moonMeta.foraDeCurso) {
        motivosDescarte.push("Lua Fora de Curso (Khāliyah al-Masīr)");
        addFactor("DESCARTE: Lua Fora de Curso", -20);
    }

    if (moonMeta.viaCombusta) {
        motivosDescarte.push("Lua na Via Combusta (15° Libra – 15° Escorpião)");
        addFactor("DESCARTE: Lua na Via Combusta", -18);
    }

    if (moonMeta.conjNodoSul) {
        motivosDescarte.push("Lua unida ao Nodo Sul (≤ 3°)");
        addFactor("DESCARTE: Lua conjunta ao Nodo Sul", -16);
    }

    // Marte ou Saturno no Ascendente (Casa 1 de Signos Inteiros OU a ≤ 6° do grau exato do ASC)
    const marteOrbAsc = angularDiff(chartEleicao.planetas.Marte.lon, ascLon);
    const saturnoOrbAsc = angularDiff(chartEleicao.planetas.Saturno.lon, ascLon);
    const marteNoAsc = chartEleicao.planetas.Marte.house === 1 || marteOrbAsc <= 6.0;
    const saturnoNoAsc = chartEleicao.planetas.Saturno.house === 1 || saturnoOrbAsc <= 6.0;
    if (marteNoAsc) {
        const det = marteOrbAsc <= 6.0 ? `a ${marteOrbAsc.toFixed(1)}° do grau do ASC` : "Casa 1";
        motivosDescarte.push(`Marte no Ascendente (${det})`);
        addFactor(`DESCARTE: Marte ascendendo (${det})`, -20);
    }
    if (saturnoNoAsc) {
        const det = saturnoOrbAsc <= 6.0 ? `a ${saturnoOrbAsc.toFixed(1)}° do grau do ASC` : "Casa 1";
        motivosDescarte.push(`Saturno no Ascendente (${det})`);
        addFactor(`DESCARTE: Saturno ascendendo (${det})`, -20);
    }

    // Maléfico culminando junto ao grau exato do Meio do Céu (≤ 6°)
    const marteOrbMc = angularDiff(chartEleicao.planetas.Marte.lon, mcLon);
    const saturnoOrbMc = angularDiff(chartEleicao.planetas.Saturno.lon, mcLon);
    if (marteOrbMc <= 6.0) {
        addFactor(`Aviso: Marte culminando no grau do MC (${marteOrbMc.toFixed(1)}°)`, -12);
    }
    if (saturnoOrbMc <= 6.0) {
        addFactor(`Aviso: Saturno culminando no grau do MC (${saturnoOrbMc.toFixed(1)}°)`, -12);
    }

    // Significador principal retrógrado (ex.: Mercúrio Rx em contratos/negócios, Vênus Rx em casamento)
    for (const sigNome of proposito.significadores) {
        const sigP = chartEleicao.planetas[sigNome];
        if (sigP && sigP.retrograde) {
            motivosDescarte.push(`${sigNome} (significador do propósito) retrógrado`);
            addFactor(`DESCARTE: Significador ${sigNome} retrógrado (Rājiʿ)`, -18);
        }
    }

    /* --- CONDIÇÕES DA LUA --- */
    if (moonMeta.isWaxing) addFactor("Lua crescente (luz em aumento)", 6);
    else addFactor("Lua minguante (luz em redução)", proposito.id === "saude" ? 2 : -4);

    if (moonMeta.applyingAspect) {
        const ap = moonMeta.applyingAspect;
        const isBen = ["Júpiter", "Vênus"].includes(ap.planeta);
        const isMal = ["Marte", "Saturno"].includes(ap.planeta);
        const perto = ap.orb <= 5.0;
        if (isBen && ap.natureza !== "tensão") {
            addFactor(`Lua aplicando ${ap.aspecto.toLowerCase()} a ${ap.planeta} (${ap.orb}°)`, perto ? 10 : 6);
        } else if (isMal && (ap.natureza === "tensão" || ap.aspecto === "Conjunção")) {
            addFactor(`Lua aplicando ${ap.aspecto.toLowerCase()} a ${ap.planeta} (${ap.orb}°)`, -10);
        } else if (proposito.significadores.includes(ap.planeta) && ap.natureza !== "tensão") {
            addFactor(`Lua aplicando ${ap.aspecto.toLowerCase()} ao significador ${ap.planeta} (${ap.orb}°)`, 8);
        }
    }

    /* --- MANSÃO LUNAR POR PROPÓSITO (Ghāyat al-Ḥakīm & Ibn Abī al-Rijāl) --- */
    const mRules = MANSIONS_BY_PURPOSE[proposito.id] || { escolhidas: [], evitadas: [], divergentes: [] };
    const mNum = moonMeta.mansao.n;
    let statusPropositoMansao = "Neutra para este propósito";
    if (mRules.escolhidas.includes(mNum)) {
        statusPropositoMansao = "Escolhida pelas fontes clássicas para este propósito";
        addFactor(`Mansão #${mNum} (${moonMeta.mansao.nome}) escolhida para ${proposito.label}`, 9);
    } else if (mRules.evitadas.includes(mNum)) {
        statusPropositoMansao = "Evitada pelas fontes clássicas para este propósito";
        addFactor(`Mansão #${mNum} (${moonMeta.mansao.nome}) evitada para ${proposito.label}`, -11);
    } else if (mRules.divergentes.includes(mNum)) {
        statusPropositoMansao = "Relatos clássicos divergentes para este propósito";
        addFactor(`Mansão #${mNum} (${moonMeta.mansao.nome}) com relatos divergentes`, 0);
    }

    /* --- HORA PLANETÁRIA --- */
    const horaRegente = ph.currentHour.planeta;
    if (proposito.horasFavoraveis.includes(horaRegente)) {
        addFactor(`Hora planetária favorável de ${horaRegente} (${PLANET_ARABIC[horaRegente]})`, 8);
    } else if ((proposito.horasEvitadas || []).includes(horaRegente)) {
        addFactor(`Hora planetária adversa de ${horaRegente}`, -7);
    }

    /* --- ÂNGULOS, BENÉFICOS (GRAU REAL ≤ 8° + SIGNOS INTEIROS) E REGENTES DAS CASAS --- */
    for (const ben of ["Júpiter", "Vênus"]) {
        const bp = chartEleicao.planetas[ben];
        const orbAsc = angularDiff(bp.lon, ascLon);
        const orbMc = angularDiff(bp.lon, mcLon);
        if (orbAsc <= 8.0) addFactor(`${ben} angular real no grau do ASC (${orbAsc.toFixed(1)}°)`, 9);
        else if (orbMc <= 8.0) addFactor(`${ben} angular real no grau do MC (${orbMc.toFixed(1)}°)`, 9);
        else if ([1, 10].includes(bp.house)) addFactor(`${ben} angular na Casa ${bp.house}ª`, 7);
        else if ([4, 7].includes(bp.house)) addFactor(`${ben} angular na Casa ${bp.house}ª`, 4);
    }

    if (["casamento", "noivado", "contrato"].includes(proposito.id) && chartEleicao.planetas.Marte.house === 7) {
        addFactor("Aviso clássico: Marte na Casa 7ª (conflito com a outra parte)", -12);
    }

    const regentesCasas = buildHouseRulersSummary(chartEleicao, proposito.casas);
    const lord1 = regentesCasas.find((r) => r.casa === 1);
    const lordAssunto = regentesCasas.find((r) => r.casa === proposito.casaAssunto) || regentesCasas[regentesCasas.length - 1];

    if (lord1) {
        if (lord1.essentialScore >= 4) addFactor(`Regente do ASC (${lord1.regente}) com forte dignidade essencial`, 7);
        else if (lord1.essentialScore < 0) addFactor(`Regente do ASC (${lord1.regente}) debilitado em ${lord1.emSigno}`, -7);
        if (lord1.retrograde) addFactor(`Regente do ASC (${lord1.regente}) retrógrado`, -7);
    }

    const lord1MaisForte = !lord1 || !lordAssunto || lord1.regente === lordAssunto.regente || lord1.score > lordAssunto.score;
    if (lord1 && lordAssunto && lord1.regente !== lordAssunto.regente) {
        if (lord1MaisForte) {
            addFactor(`Senhor do ASC (${lord1.regente}: ${lord1.score}) supera o Senhor da Casa ${lordAssunto.casa} (${lordAssunto.regente}: ${lordAssunto.score})`, 6);
        } else {
            addFactor(`Senhor do ASC (${lord1.regente}: ${lord1.score}) não supera o Senhor da Casa ${lordAssunto.casa} (${lordAssunto.regente}: ${lordAssunto.score})`, -5);
        }
    }

    const aspectosSenhores = lord1 && lordAssunto ? findLordAspects(chartEleicao, lord1.regente, lordAssunto.regente) : [];
    for (const asp of aspectosSenhores) {
        if (asp.aspecto === "Trígono" || asp.aspecto === "Sextil" || asp.aspecto === "Conjunção") {
            addFactor(`Aspecto favorável entre senhores (${asp.de} ${asp.aspecto} ${asp.para})`, asp.applying ? 6 : 3);
        } else {
            addFactor(`Tensão entre senhores (${asp.de} ${asp.aspecto} ${asp.para})`, -6);
        }
    }

    for (const sigNome of proposito.significadores) {
        const sigP = chartEleicao.planetas[sigNome];
        if (!sigP) continue;
        if (sigP.solarCondition === "Cazimi") addFactor(`${sigNome} em Cazimi (≤ 17' do Sol)`, 9);
        else if (sigP.essentialScore >= 4) addFactor(`Significador ${sigNome} dignificado em ${sigP.signo}`, 5);
        else if (sigP.essentialScore < 0) addFactor(`Significador ${sigNome} debilitado em ${sigP.signo}`, -5);
    }

    /* --- AJUSTE NATAL CONTROLADO (LIMITADO ENTRE -8 E +8) --- */
    const harmonias = [];
    const precaucoes = [];
    let natalDelta = 0;

    const jupEle = chartEleicao.planetas.Júpiter;
    const natalAscIdx = natalChart.angulos.asc.signIndex;
    const jupCasaNatal = ((jupEle.signIndex - natalAscIdx + 12) % 12) + 1;

    if (angularDiff(jupEle.lon, natalChart.angulos.mc.lon) <= 3.5) {
        const d = proposito.focoCarreira ? 5 : 3;
        natalDelta += d;
        harmonias.push({ texto: "Júpiter em conjunção ao seu Meio do Céu natal", delta: d });
    } else if (jupCasaNatal === 10 && proposito.focoCarreira) {
        natalDelta += 3;
        harmonias.push({ texto: "Júpiter transitando pela sua Casa 10ª natal", delta: 3 });
    }

    if (angularDiff(jupEle.lon, natalChart.angulos.asc.lon) <= 4.0) {
        natalDelta += 3;
        harmonias.push({ texto: "Júpiter sobre o seu Ascendente natal", delta: 3 });
    }

    const moonEle = chartEleicao.planetas.Lua;
    const orbLuaSol = angularDiff(moonEle.lon, natalChart.planetas.Sol.lon);
    if (Math.abs(orbLuaSol - 120) <= 4.5 || Math.abs(orbLuaSol - 60) <= 4.0 || orbLuaSol <= 4.0) {
        natalDelta += 2;
        harmonias.push({ texto: "Lua da eleição em harmonia com seu Sol natal", delta: 2 });
    } else if (Math.abs(orbLuaSol - 90) <= 3.5 || Math.abs(orbLuaSol - 180) <= 3.5) {
        natalDelta -= 3;
        precaucoes.push({ texto: "Lua da eleição em tensão com seu Sol natal", delta: -3 });
    }

    const satEle = chartEleicao.planetas.Saturno;
    if (angularDiff(satEle.lon, natalChart.planetas.Lua.lon) <= 3.5 || angularDiff(satEle.lon, natalChart.planetas.Sol.lon) <= 3.5) {
        natalDelta -= 4;
        precaucoes.push({ texto: "Saturno da eleição aflige seus luminares natais", delta: -4 });
    }

    const clampedNatalDelta = Math.max(-8, Math.min(8, natalDelta));
    if (clampedNatalDelta !== 0) {
        addFactor("Ajuste de ressonância com seu Mapa Natal", clampedNatalDelta);
    }

    if (!lord1MaisForte && score > 76) {
        score = 76;
    }

    score = Math.max(5, Math.min(98, Math.round(score)));
    const descartado = motivosDescarte.length > 0;

    const highlights = breakdown
        .filter((b) => b.delta > 0)
        .sort((a, b) => b.delta - a.delta)
        .slice(0, 4);

    const primarySig = proposito.significadores[0];
    const sigEle = chartEleicao.planetas[primarySig];
    const sigCasaNatal = sigEle ? ((sigEle.signIndex - natalAscIdx + 12) % 12) + 1 : 1;
    const natalBridge = harmonias.length
        ? `${harmonias[0].texto}. ${primarySig} atua na sua Casa ${sigCasaNatal}ª natal (${HOUSE_TOPICS[sigCasaNatal].toLowerCase()}).`
        : `${primarySig} da eleição ativa a sua Casa ${sigCasaNatal}ª natal (${HOUSE_TOPICS[sigCasaNatal].toLowerCase()}).`;

    return {
        modo: "acontecimento",
        dataIso: safeDt.toISOString(),
        proposito,
        score,
        label: descartado ? "Descartada (Falta Absoluta)" : scoreLabel(score),
        descartado,
        motivosDescarte,
        janelaHora: `${ph.currentHour.inicio} – ${ph.currentHour.fim}`,
        horaRegente,
        horaRegenteArabe: PLANET_ARABIC[horaRegente],
        diaRegente: ph.regenteDia,
        diaAnjo: ph.anjoDia.anjo,
        ascFormatado: chartEleicao.angulos.asc.formatado,
        mcFormatado: chartEleicao.angulos.mc.formatado,
        configCeleste: {
            luaFormatado: chartEleicao.planetas.Lua.formatado,
            mansao: { ...moonMeta.mansao, statusProposito: statusPropositoMansao },
            aplicacaoLunar: moonMeta.applyingAspect
        },
        regentesCasas,
        aspectosSenhores,
        relacaoNatal: { harmonias, precaucoes },
        natalBridge,
        highlights,
        breakdown,
        correspondencias: CORRESPONDENCES[horaRegente] || CORRESPONDENCES.Sol,
        kamea: KAMEAS[horaRegente] || null,
        chartNatal: natalChart,
        chartEleicao,
        posicoesPlanetarias: formatPlanetPositions(chartEleicao)
    };
}

function searchBestElections(mapa, de, ate, propositoId = "negocio", limit = 16, ordenarPor = "qualidade") {
    const startDt = de ? new Date(`${de}T06:00:00Z`) : new Date();
    const endDt = ate ? new Date(`${ate}T22:00:00Z`) : new Date(startDt.getTime() + 90 * 86400000);
    const totalDays = Math.max(1, Math.min(185, Math.ceil((endDt - startDt) / 86400000)));
    const natalChart = analyzeTraditionalChart(calculateChartPositions(mapa), { seitaModo: mapa.seitaModo });

    const stepHours = totalDays > 60 ? 6 : totalDays > 20 ? 4 : 2;
    const candidatos = [];
    const seenDay = new Map();

    for (let h = 0; h <= totalDays * 24; h += stepHours) {
        const dt = new Date(startDt.getTime() + h * 3600000);
        if (dt > endDt) break;
        const ev = evaluateSpecificMoment(mapa, dt.toISOString(), propositoId, natalChart);
        if (ev.descartado || ev.score < 62) continue;

        const dayKey = ev.dataIso.slice(0, 10);
        const prev = seenDay.get(dayKey);
        if (!prev || ev.score > prev.score) {
            seenDay.set(dayKey, ev);
        }
    }

    for (const ev of seenDay.values()) candidatos.push(ev);

    if (ordenarPor === "proximo") {
        candidatos.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));
    } else {
        candidatos.sort((a, b) => (b.score - a.score) || (new Date(a.dataIso) - new Date(b.dataIso)));
    }

    return candidatos.slice(0, limit);
}

/* ==========================================================================
   2. ELEIÇÕES PLANETÁRIAS (al-Ikhtiyārāt al-Kawākib)
   ========================================================================== */
function searchPlanetaryElections(mapa, filters = {}, isTalismanMode = false) {
    const planetas = (filters.planetas && filters.planetas.length) ? filters.planetas : ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno"];
    const startDt = filters.de ? new Date(`${filters.de}T00:00:00Z`) : new Date();
    const endDt = filters.ate ? new Date(`${filters.ate}T23:59:59Z`) : new Date(startDt.getTime() + 30 * 86400000);
    const totalDays = Math.max(1, Math.min(95, Math.ceil((endDt - startDt) / 86400000)));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const natalChart = analyzeTraditionalChart(calculateChartPositions(mapa), { seitaModo: mapa.seitaModo });
    const natalAscIdx = natalChart.angulos.asc.signIndex;

    const angulosAlvo = filters.angulo === "asc" ? ["asc"] : filters.angulo === "mc" ? ["mc"] : ["asc", "mc"];
    const resultados = [];
    const limit = Number(filters.limit) || 18;

    for (let day = 0; day <= totalDays; day++) {
        const dayStartMs = startDt.getTime() + day * 86400000;
        const midDt = new Date(dayStartMs + 12 * 3600000);
        const skyMid = getSkySnapshot(midDt, mapa.latitude, mapa.longitude);

        for (const pNome of planetas) {
            const pMid = skyMid.planetas[pNome];
            if (!pMid) continue;

            if (filters.dignidade === "domicilio" && !pMid.dignidades.some((d) => d.includes("Domicílio"))) continue;
            if (filters.dignidade === "exaltacao" && !pMid.dignidades.some((d) => d.includes("Exaltação"))) continue;
            if (filters.dignidade === "dom_ou_exalt" && !pMid.dignidades.some((d) => d.includes("Domicílio") || d.includes("Exaltação"))) continue;

            if (isTalismanMode) {
                if (pMid.essentialScore <= 0 || pMid.retrograde) continue;
                if (pMid.solarCondition.startsWith("Combusto")) continue;
            }

            for (const ang of angulosAlvo) {
                const hitDt = findExactAngleCrossing(pMid.lon, dayStartMs, mapa.latitude, mapa.longitude, ang);
                if (!hitDt || hitDt < startDt || hitDt > endDt) continue;

                const chart = getSkySnapshot(hitDt, mapa.latitude, mapa.longitude);
                const p = chart.planetas[pNome];
                const ph = calcPlanetaryHours(hitDt, mapa.latitude, mapa.longitude, mapa.fusoHorario);
                const moonMeta = getMoonElectionMeta(chart);

                if (filters.faseLua === "crescente" && !moonMeta.isWaxing) continue;
                if (filters.faseLua === "minguante" && moonMeta.isWaxing) continue;
                if (filters.movimentoLua === "aplicando" && moonMeta.foraDeCurso) continue;
                if (filters.movimentoLua === "separando" && !moonMeta.foraDeCurso) continue;
                if (filters.casa && filters.casa !== "qualquer" && p.house !== Number(filters.casa)) continue;
                if (filters.mansao && filters.mansao !== "qualquer" && moonMeta.mansao.n !== Number(filters.mansao)) continue;

                if (isTalismanMode) {
                    if (moonMeta.foraDeCurso || moonMeta.viaCombusta || moonMeta.isCombusta || moonMeta.conjNodoSul) continue;
                }

                const breakdown = [];
                let score = 58;
                const add = (label, delta) => { score += delta; breakdown.push({ label, delta }); };

                add(`${pNome} angular exato no ${ang.toUpperCase()}`, 12);
                if (p.essentialScore >= 4) add(`${pNome} em Domicílio/Exaltação (${p.signo})`, 14);
                else if (p.essentialScore > 0) add(`${pNome} com dignidade menor (${p.dignidades[0]})`, 7);
                else if (p.essentialScore < 0) add(`${pNome} debilitado em ${p.signo}`, -12);

                if (p.solarCondition === "Cazimi") add(`${pNome} em Cazimi (≤ 17' do Sol)`, 12);
                else if (p.solarCondition.startsWith("Combusto")) add(`${pNome} combusto`, -15);
                if (p.retrograde) add(`${pNome} retrógrado (Rājiʿ)`, -12);

                if (ph.currentHour.planeta === pNome) add(`Hora planetária de ${pNome}`, 10);
                if (ph.regenteDia === pNome) add(`Dia regido por ${pNome}`, 5);
                if (moonMeta.isWaxing) add("Lua crescente", 4);
                if (moonMeta.foraDeCurso) add("Lua Fora de Curso", -12);
                if (moonMeta.viaCombusta) add("Lua na Via Combusta", -12);
                if (moonMeta.applyingAspect?.planeta === pNome && moonMeta.applyingAspect.natureza !== "tensão") {
                    add(`Lua aplicando ${moonMeta.applyingAspect.aspecto.toLowerCase()} a ${pNome}`, 8);
                }

                score = Math.max(10, Math.min(98, Math.round(score)));
                const aptoTalisma = p.essentialScore > 0 && !p.retrograde && !p.solarCondition.startsWith("Combusto") && !moonMeta.foraDeCurso && !moonMeta.viaCombusta && !moonMeta.isCombusta && !moonMeta.conjNodoSul && score >= 74;
                if (isTalismanMode && !aptoTalisma) continue;

                const casaNatal = ((p.signIndex - natalAscIdx + 12) % 12) + 1;
                const regentesCasas = buildHouseRulersSummary(chart, [1, 7]);
                const aspectosSenhores = findLordAspects(chart, regentesCasas[0].regente, regentesCasas[1].regente);

                resultados.push({
                    modo: isTalismanMode ? "talisma_planeta" : "planeta",
                    dataIso: hitDt.toISOString(),
                    alvo: pNome,
                    alvoArabe: p.arabe,
                    signoPlaneta: p.formatado,
                    anguloTag: ang === "asc" ? "ASC (Ascendente)" : "MC (Meio do Céu)",
                    score,
                    label: scoreLabel(score),
                    aptoTalisma,
                    faseLua: moonMeta.faseLua,
                    janelaHora: `${ph.currentHour.inicio} – ${ph.currentHour.fim}`,
                    horaExata: fmtLocalHHMM(hitDt, offsetMin),
                    horaRegente: ph.currentHour.planeta,
                    diaRegente: ph.regenteDia,
                    ascFormatado: chart.angulos.asc.formatado,
                    mcFormatado: chart.angulos.mc.formatado,
                    natalBridge: `${pNome} ativa a sua Casa ${casaNatal}ª natal (${HOUSE_TOPICS[casaNatal].toLowerCase()}).`,
                    regentesCasas,
                    aspectosSenhores,
                    breakdown,
                    correspondencias: CORRESPONDENCES[pNome] || CORRESPONDENCES.Sol,
                    mansao: moonMeta.mansao,
                    kamea: KAMEAS[pNome] || null,
                    chartNatal: natalChart,
                    chartEleicao: chart,
                    posicoesPlanetarias: formatPlanetPositions(chart)
                });
            }
        }
    }

    if (filters.ordenarPor === "proximo") {
        resultados.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));
    } else {
        resultados.sort((a, b) => (b.score - a.score) || (new Date(a.dataIso) - new Date(b.dataIso)));
    }

    return resultados.slice(0, limit);
}

/* ==========================================================================
   3. ELEIÇÕES DE ESTRELAS FIXAS (35 ESTRELAS CLÁSSICAS & 15 BEHENIANAS)
   ========================================================================== */
function searchFixedStarElections(mapa, filters = {}, isTalismanMode = false) {
    const pool = isTalismanMode ? BEHENIAN_STARS : ELECTIVE_STARS;
    const selectedNames = (filters.estrelas && filters.estrelas.length) ? filters.estrelas : pool.map((s) => s.nome);
    const stars = ELECTIVE_STARS.filter((s) => selectedNames.includes(s.nome) && (!isTalismanMode || s.beheniana));

    const startDt = filters.de ? new Date(`${filters.de}T00:00:00Z`) : new Date();
    const endDt = filters.ate ? new Date(`${filters.ate}T23:59:59Z`) : new Date(startDt.getTime() + 30 * 86400000);
    const totalDays = Math.max(1, Math.min(65, Math.ceil((endDt - startDt) / 86400000)));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const natalChart = analyzeTraditionalChart(calculateChartPositions(mapa), { seitaModo: mapa.seitaModo });
    const natalAscIdx = natalChart.angulos.asc.signIndex;

    const angulosAlvo = filters.angulo === "asc" ? ["asc"] : filters.angulo === "mc" ? ["mc"] : ["asc", "mc"];
    const resultados = [];
    const limit = Number(filters.limit) || 18;

    for (let day = 0; day <= totalDays; day++) {
        const dayStartMs = startDt.getTime() + day * 86400000;
        const refDt = new Date(dayStartMs + 12 * 3600000);

        for (const star of stars) {
            const starLon = getStarLonAtDate(star, refDt);

            for (const ang of angulosAlvo) {
                const hitDt = findExactAngleCrossing(starLon, dayStartMs, mapa.latitude, mapa.longitude, ang);
                if (!hitDt || hitDt < startDt || hitDt > endDt) continue;

                const chart = getSkySnapshot(hitDt, mapa.latitude, mapa.longitude);
                const ph = calcPlanetaryHours(hitDt, mapa.latitude, mapa.longitude, mapa.fusoHorario);
                const moonMeta = getMoonElectionMeta(chart);

                if (filters.faseLua === "crescente" && !moonMeta.isWaxing) continue;
                if (filters.faseLua === "minguante" && moonMeta.isWaxing) continue;
                if (filters.mansao && filters.mansao !== "qualquer" && moonMeta.mansao.n !== Number(filters.mansao)) continue;

                const moonLon = chart.planetas.Lua.lon;
                const diffLuaEstrela = angularDiff(moonLon, starLon);
                const hitAsp = PTOLEMAIC_ASPECTS.find((a) => Math.abs(diffLuaEstrela - a.angle) <= 5.5);
                let luaAplicandoEstrela = false;
                let luaAspectoTexto = "Sem aspecto estreito à estrela";

                if (hitAsp) {
                    const orb = Number(Math.abs(diffLuaEstrela - hitAsp.angle).toFixed(2));
                    const futDiff = angularDiff(moonLon + chart.planetas.Lua.speed * (1 / 24), starLon);
                    luaAplicandoEstrela = Math.abs(futDiff - hitAsp.angle) < orb;
                    luaAspectoTexto = `Lua ${luaAplicandoEstrela ? "aplicando" : "separando"} ${hitAsp.nome.toLowerCase()} (${orb}°)`;
                }

                if (filters.movimentoLua === "aplicando" && !luaAplicandoEstrela) continue;
                if (filters.movimentoLua === "separando" && luaAplicandoEstrela) continue;

                if (isTalismanMode) {
                    if (moonMeta.foraDeCurso || moonMeta.viaCombusta || moonMeta.isCombusta || moonMeta.conjNodoSul) continue;
                    if (!hitAsp || hitAsp.natureza === "tensão") continue;
                }

                const breakdown = [];
                let score = 58;
                const add = (label, delta) => { score += delta; breakdown.push({ label, delta }); };

                add(`${star.nome} exata no ${ang.toUpperCase()}`, 14);
                if (hitAsp && hitAsp.natureza !== "tensão") {
                    add(luaAspectoTexto, luaAplicandoEstrela ? 14 : 8);
                } else if (hitAsp && hitAsp.natureza === "tensão") {
                    add(luaAspectoTexto, -8);
                }
                if (moonMeta.isWaxing) add("Lua crescente", 5);
                if (moonMeta.foraDeCurso) add("Lua Fora de Curso", -14);
                if (moonMeta.viaCombusta) add("Lua na Via Combusta", -12);

                const ascLon = chart.angulos.asc.lon;
                const malNoAsc = chart.planetas.Marte.house === 1
                    || chart.planetas.Saturno.house === 1
                    || angularDiff(chart.planetas.Marte.lon, ascLon) <= 6.0
                    || angularDiff(chart.planetas.Saturno.lon, ascLon) <= 6.0;
                if (malNoAsc) {
                    add("Maléfico no Ascendente (Casa 1 ou ≤ 6° do ASC)", -12);
                }

                score = Math.max(10, Math.min(98, Math.round(score)));
                const aptoTalisma = Boolean(star.beheniana && hitAsp && hitAsp.natureza !== "tensão" && !moonMeta.foraDeCurso && !moonMeta.viaCombusta && !moonMeta.isCombusta && !moonMeta.conjNodoSul && score >= 76);
                if (isTalismanMode && !aptoTalisma) continue;

                const starPos = decomposeLon(starLon);
                const casaNatal = ((starPos.signIndex - natalAscIdx + 12) % 12) + 1;

                resultados.push({
                    modo: isTalismanMode ? "talisma_estrela" : "estrela",
                    dataIso: hitDt.toISOString(),
                    alvo: star.nome,
                    alvoArabe: star.arabe,
                    beheniana: star.beheniana,
                    posicaoEstrela: starPos.formatado,
                    natureza: star.natureza,
                    pedra: star.pedra,
                    erva: star.erva,
                    sigilo: star.sigilo,
                    anguloTag: ang === "asc" ? "ASC (Nascer)" : "MC (Culminação)",
                    score,
                    label: scoreLabel(score),
                    aptoTalisma,
                    janelaHora: `${ph.currentHour.inicio} – ${ph.currentHour.fim}`,
                    horaExata: fmtLocalHHMM(hitDt, offsetMin),
                    horaRegente: ph.currentHour.planeta,
                    diaRegente: ph.regenteDia,
                    ascFormatado: chart.angulos.asc.formatado,
                    mcFormatado: chart.angulos.mc.formatado,
                    luaAspectoEstrela: luaAspectoTexto,
                    natalBridge: `${star.nome} (${starPos.formatado}) ilumina a sua Casa ${casaNatal}ª natal (${HOUSE_TOPICS[casaNatal].toLowerCase()}).`,
                    breakdown,
                    mansao: moonMeta.mansao,
                    chartNatal: natalChart,
                    chartEleicao: chart,
                    posicoesPlanetarias: formatPlanetPositions(chart)
                });
            }
        }
    }

    if (filters.ordenarPor === "proximo") {
        resultados.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));
    } else {
        resultados.sort((a, b) => (b.score - a.score) || (new Date(a.dataIso) - new Date(b.dataIso)));
    }

    return resultados.slice(0, limit);
}

/* ==========================================================================
   4. PONTO DO DESTINO (NUQṬAT AL-QADAR · VÉRTICE)
   ========================================================================== */
function searchVertexTransits(mapa, de, ate) {
    const startDt = de ? new Date(`${de}T00:00:00Z`) : new Date();
    const endDt = ate ? new Date(`${ate}T23:59:59Z`) : new Date(startDt.getTime() + 90 * 86400000);
    const totalDays = Math.max(1, Math.min(185, Math.ceil((endDt - startDt) / 86400000)));
    const offsetMin = parseOffsetMin(mapa.fusoHorario);

    const natalChart = analyzeTraditionalChart(calculateChartPositions(mapa), { seitaModo: mapa.seitaModo });
    const vtx = natalChart.angulos.vertex;
    const avtx = natalChart.angulos.antivertex;
    const casaNatal = ((vtx.signIndex - natalChart.angulos.asc.signIndex + 12) % 12) + 1;

    const ascHit = findExactAngleCrossing(vtx.lon, startDt.getTime(), mapa.latitude, mapa.longitude, "asc");
    const mcHit = findExactAngleCrossing(vtx.lon, startDt.getTime(), mapa.latitude, mapa.longitude, "mc");
    const cruzamentosDiarios = [];
    if (ascHit) {
        cruzamentosDiarios.push({
            angulo: "Ascendente (ASC)",
            horario: fmtLocalHHMM(ascHit, offsetMin),
            texto: `O horizonte oriental cruza seu Vértice natal (${vtx.formatado}) às ${fmtLocalHHMM(ascHit, offsetMin)}.`
        });
    }
    if (mcHit) {
        cruzamentosDiarios.push({
            angulo: "Meio do Céu (MC)",
            horario: fmtLocalHHMM(mcHit, offsetMin),
            texto: `O Meio do Céu cruza seu Vértice natal (${vtx.formatado}) às ${fmtLocalHHMM(mcHit, offsetMin)}.`
        });
    }

    const bodies = [
        ["Lua", "Moon", 4, 2.2],
        ["Mercúrio", "Mercury", 12, 1.4],
        ["Vênus", "Venus", 12, 1.4],
        ["Sol", "Sun", 12, 1.2],
        ["Marte", "Mars", 24, 1.2],
        ["Júpiter", "Jupiter", 24, 1.0],
        ["Saturno", "Saturn", 24, 1.0]
    ];

    const transitos = [];
    const totalHours = totalDays * 24;

    for (const [pNome, body, stepH, orbMax] of bodies) {
        for (const [alvoLon, aspNome] of [[vtx.lon, "Conjunção ao Vértice"], [avtx.lon, "Oposição (Antivértice)"]]) {
            let bestInPass = null;
            for (let h = 0; h <= totalHours; h += stepH) {
                const dt = new Date(startDt.getTime() + h * 3600000);
                const lon = getPlanetLon(body, Astronomy.MakeTime(dt));
                const orb = angularDiff(lon, alvoLon);

                if (orb <= orbMax) {
                    if (!bestInPass || orb < bestInPass.orb) {
                        const spd = getPlanetSpeed(body, dt);
                        bestInPass = { dt, orb, retrograde: spd < 0 };
                    }
                } else if (bestInPass) {
                    const isBen = ["Júpiter", "Vênus"].includes(pNome);
                    const isMal = ["Marte", "Saturno"].includes(pNome);
                    transitos.push({
                        planeta: pNome,
                        arabe: PLANET_ARABIC[pNome],
                        retrograde: bestInPass.retrograde,
                        aspecto: aspNome,
                        tag: isBen ? "BENÉFICO" : isMal ? "DESAFIADOR" : "ATIVADOR",
                        dataIso: bestInPass.dt.toISOString(),
                        horario: fmtLocalHHMM(bestInPass.dt, offsetMin),
                        orb: Number(bestInPass.orb.toFixed(2)),
                        texto: `${pNome} (${PLANET_ARABIC[pNome]}) forma ${aspNome.toLowerCase()} na sua Casa ${casaNatal}ª natal (${HOUSE_TOPICS[casaNatal].toLowerCase()}).`
                    });
                    bestInPass = null;
                }
            }
            if (bestInPass) {
                const isBen = ["Júpiter", "Vênus"].includes(pNome);
                const isMal = ["Marte", "Saturno"].includes(pNome);
                transitos.push({
                    planeta: pNome,
                    arabe: PLANET_ARABIC[pNome],
                    retrograde: bestInPass.retrograde,
                    aspecto: aspNome,
                    tag: isBen ? "BENÉFICO" : isMal ? "DESAFIADOR" : "ATIVADOR",
                    dataIso: bestInPass.dt.toISOString(),
                    horario: fmtLocalHHMM(bestInPass.dt, offsetMin),
                    orb: Number(bestInPass.orb.toFixed(2)),
                    texto: `${pNome} (${PLANET_ARABIC[pNome]}) forma ${aspNome.toLowerCase()} na sua Casa ${casaNatal}ª natal (${HOUSE_TOPICS[casaNatal].toLowerCase()}).`
                });
            }
        }
    }

    transitos.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));

    return {
        vertice: vtx,
        antivertex: avtx,
        casaNatal,
        temaCasa: HOUSE_TOPICS[casaNatal],
        cruzamentosDiarios,
        transitos: transitos.slice(0, 30)
    };
}

/* ==========================================================================
   5. BUSCA DE TALISMÃS (al-Ṭilasmāt — Ghāyat al-Ḥakīm)
   ========================================================================== */
function searchTalismans(mapa, filters = {}) {
    if (filters.tipo === "estrelas") {
        return searchFixedStarElections(mapa, filters, true);
    }
    return searchPlanetaryElections(mapa, filters, true);
}

/* ==========================================================================
   6. O DIA E A SEMANA PELA FRENTE (5 BLOCOS + ELEIÇÕES ≥ 80% + DADOS .ICS)
   ========================================================================== */
const THEMA_MUNDI_SIGNS = {
    Lua: 3,
    Sol: 4,
    Mercúrio: 5,
    Vênus: 6,
    Marte: 7,
    Júpiter: 8,
    Saturno: 9
};

const WEEK_EVENT_FAMILIES = [
    { familia: "Casamento & União (Vênus)", propositoId: "casamento" },
    { familia: "Negócios & Comércio (Mercúrio)", propositoId: "negocio" },
    { familia: "Viagens & Trajetos (Lua)", propositoId: "viagem" },
    { familia: "Saúde & Procedimentos (Marte/Lua)", propositoId: "saude" },
    { familia: "Imóveis & Construção (Saturno)", propositoId: "imoveis" },
    { familia: "Autoridade & Carreira (Sol)", propositoId: "autoridade" },
    { familia: "Assuntos Jurídicos (Júpiter)", propositoId: "acao_judicial" }
];

function detectTodayCazimis(dayStartMs, dayEndMs, offsetMin) {
    const bodies = [
        ["Lua", "Moon"], ["Mercúrio", "Mercury"], ["Vênus", "Venus"],
        ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
    ];
    const limitDeg = 17 / 60;
    const cazimis = [];

    for (const [nome, body] of bodies) {
        let startHit = null;
        let endHit = null;
        let peakMs = null;
        let minOrb = 999;

        for (let ms = dayStartMs; ms <= dayEndMs; ms += 30 * 60000) {
            const tm = Astronomy.MakeTime(new Date(ms));
            const orb = angularDiff(getPlanetLon(body, tm), getPlanetLon("Sun", tm));
            if (orb <= limitDeg) {
                if (!startHit) startHit = ms;
                endHit = ms;
                if (orb < minOrb) { minOrb = orb; peakMs = ms; }
            }
        }
        if (startHit) {
            cazimis.push({
                planeta: nome,
                inicio: fmtLocalHHMM(new Date(startHit), offsetMin),
                pico: fmtLocalHHMM(new Date(peakMs), offsetMin),
                fim: fmtLocalHHMM(new Date(endHit), offsetMin),
                startIso: new Date(startHit).toISOString(),
                endIso: new Date(Math.max(endHit, startHit + 30 * 60000)).toISOString(),
                orbMin: Math.round(minOrb * 60)
            });
        }
    }
    return cazimis;
}

function detectHeliacalRisingsInRange(rangeStartMs, rangeEndMs, mapa, offsetMin) {
    const hits = [];
    const totalDays = Math.max(1, Math.ceil((rangeEndMs - rangeStartMs) / 86400000));
    const obs = new Astronomy.Observer(mapa.latitude, mapa.longitude, 0);

    for (let d = 0; d < totalDays; d++) {
        const dStart = rangeStartMs + d * 86400000;
        const dEnd = dStart + 86400000;
        const sunStart = getPlanetLon("Sun", Astronomy.MakeTime(new Date(dStart)));
        const sunEnd = getPlanetLon("Sun", Astronomy.MakeTime(new Date(dEnd)));
        const refDt = new Date(dStart + 12 * 3600000);

        for (const star of BEHENIAN_STARS) {
            const sLon = getStarLonAtDate(star, refDt);
            const elongStart = norm360(sunStart - sLon);
            const elongEnd = norm360(sunEnd - sLon);
            if (elongStart < 15.0 && elongEnd >= 15.0) {
                const sr = Astronomy.SearchRiseSet("Sun", obs, +1, Astronomy.MakeTime(new Date(dStart)), 2);
                const riseDt = sr ? sr.date : new Date(dStart + 6 * 3600000);
                hits.push({
                    ms: riseDt.getTime(),
                    dataIso: riseDt.toISOString(),
                    tipo: "NASCER HELÍACO",
                    estrela: star.nome,
                    arabe: star.arabe,
                    titulo: `${star.nome} (${star.arabe}) eleva-se com o amanhecer`,
                    detalhe: `Primeira visibilidade matinal aproximada da estrela beheniana ${star.nome} (${star.natureza}).`,
                    data: `${fmtLocalDateBR(riseDt, offsetMin)} · ${fmtLocalHHMM(riseDt, offsetMin)}`
                });
            }
        }
    }
    return hits;
}

function detectSkyEventsInRange(rangeStartMs, rangeEndMs, mapa, offsetMin) {
    const events = [];
    const bodies = [
        ["Lua", "Moon"], ["Mercúrio", "Mercury"], ["Vênus", "Venus"],
        ["Sol", "Sun"], ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
    ];
    const totalHours = Math.max(4, Math.ceil((rangeEndMs - rangeStartMs) / 3600000));
    const prevLons = {};
    const prevSpeeds = {};
    const t0 = Astronomy.MakeTime(new Date(rangeStartMs));
    for (const [nome, body] of bodies) {
        prevLons[nome] = getPlanetLon(body, t0);
        prevSpeeds[nome] = getPlanetSpeed(body, new Date(rangeStartMs));
    }

    for (let h = 4; h <= totalHours; h += 4) {
        const prevMs = rangeStartMs + (h - 4) * 3600000;
        const curMs = Math.min(rangeEndMs, rangeStartMs + h * 3600000);
        const dt = new Date(curMs);
        const tm = Astronomy.MakeTime(dt);

        for (const [nome, body] of bodies) {
            const lon = getPlanetLon(body, tm);
            const spd = getPlanetSpeed(body, dt);
            const prevSign = Math.floor(prevLons[nome] / 30);
            const curSign = Math.floor(lon / 30);

            if (curSign !== prevSign) {
                const exactDt = refineTimestamp(prevMs, curMs, (ms) => {
                    return Math.floor(getPlanetLon(body, Astronomy.MakeTime(new Date(ms))) / 30) !== prevSign;
                });
                const horaStr = fmtLocalHHMM(exactDt, offsetMin);
                events.push({
                    ms: exactDt.getTime(),
                    dataIso: exactDt.toISOString(),
                    tipo: "INGRESSO",
                    planeta: nome,
                    signoIdx: curSign,
                    titulo: `${nome} (${PLANET_ARABIC[nome]}) entra em ${SIGNS[curSign].nome}`,
                    detalhe: `${nome} ingressa em ${SIGNS[curSign].nome} às ${horaStr}, tingindo suas significações com um novo signo.`,
                    data: `${fmtLocalDateBR(exactDt, offsetMin)} · ${horaStr}`
                });

                if (THEMA_MUNDI_SIGNS[nome] === curSign) {
                    events.push({
                        ms: exactDt.getTime() + 1000,
                        dataIso: exactDt.toISOString(),
                        tipo: "THEMA MUNDI",
                        planeta: nome,
                        titulo: `${nome} entra no seu signo do Thema Mundi (${SIGNS[curSign].nome})`,
                        detalhe: `Às ${horaStr}, ${nome} retorna ao domicílio ocupado na Carta do Mundo (Thema Mundi).`,
                        data: `${fmtLocalDateBR(exactDt, offsetMin)} · ${horaStr}`
                    });
                }
            }

            if (nome !== "Sol" && nome !== "Lua" && prevSpeeds[nome] * spd < 0) {
                const isRetro = spd < 0;
                const exactDt = refineTimestamp(prevMs, curMs, (ms) => {
                    const s = getPlanetSpeed(body, new Date(ms));
                    return isRetro ? s < 0 : s >= 0;
                });
                const horaStr = fmtLocalHHMM(exactDt, offsetMin);
                events.push({
                    ms: exactDt.getTime(),
                    dataIso: exactDt.toISOString(),
                    tipo: "ESTAÇÃO",
                    planeta: nome,
                    titulo: `${nome} (${PLANET_ARABIC[nome]}) entra em estação ${isRetro ? "retrógrada (Rājiʿ)" : "direta"}`,
                    detalhe: `Mudança de direção aparente de ${nome} às ${horaStr}.`,
                    data: `${fmtLocalDateBR(exactDt, offsetMin)} · ${horaStr}`
                });
            }

            prevLons[nome] = lon;
            prevSpeeds[nome] = spd;
        }
    }

    const spanDays = Math.ceil((rangeEndMs - rangeStartMs) / 86400000) + 1;
    for (const [phaseDeg, phaseLabel] of [[0, "Lua Nova"], [180, "Lua Cheia"]]) {
        const hit = Astronomy.SearchMoonPhase(phaseDeg, Astronomy.MakeTime(new Date(rangeStartMs)), spanDays);
        if (hit && hit.date.getTime() >= rangeStartMs && hit.date.getTime() <= rangeEndMs) {
            const mLon = getPlanetLon("Moon", hit);
            const sName = SIGNS[Math.floor(mLon / 30)].nome;
            const nodes = calcMeanNodes(hit.date);
            const distNode = Math.min(angularDiff(mLon, nodes.north), angularDiff(mLon, nodes.south));
            const isSolarEclipse = phaseDeg === 0 && distNode <= 18.5;
            const isLunarEclipse = phaseDeg === 180 && distNode <= 12.5;
            const tipo = (isSolarEclipse || isLunarEclipse) ? "ECLIPSE" : "FASE LUNAR";
            const titulo = isSolarEclipse
                ? `Eclipse Solar (Lua Nova em ${sName})`
                : isLunarEclipse
                    ? `Eclipse Lunar (Lua Cheia em ${sName})`
                    : `${phaseLabel} em ${sName}`;
            const horaStr = fmtLocalHHMM(hit.date, offsetMin);

            events.push({
                ms: hit.date.getTime(),
                dataIso: hit.date.toISOString(),
                tipo,
                titulo,
                detalhe: `${titulo} completa-se às ${horaStr}${tipo === "ECLIPSE" ? ` (a ${distNode.toFixed(1)}° do eixo nodal)` : ""}.`,
                data: `${fmtLocalDateBR(hit.date, offsetMin)} · ${horaStr}`
            });
        }
    }

    const heliacos = detectHeliacalRisingsInRange(rangeStartMs, rangeEndMs, mapa, offsetMin);
    events.push(...heliacos);

    return events.sort((a, b) => a.ms - b.ms);
}

function buildDayAndWeekHighlights(mapa, targetDateIso) {
    const targetDate = targetDateIso ? new Date(targetDateIso) : new Date();
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const hoje = analyzeToday(mapa, targetDate.toISOString());
    const natalChart = hoje.natal;
    const transitChart = hoje.transito;

    const localRef = new Date(targetDate.getTime() + offsetMin * 60000);
    const localMidUtc = Date.UTC(localRef.getUTCFullYear(), localRef.getUTCMonth(), localRef.getUTCDate(), 0, 0, 0);
    const dayStartMs = localMidUtc - offsetMin * 60000;
    const dayEndMs = dayStartMs + 24 * 3600000;
    const weekStartMs = dayEndMs;
    const weekEndMs = weekStartMs + 7 * 86400000;

    const destaquesPessoais = [];
    const [, birthMonth, birthDay] = String(mapa.dataNascimento || "").split("-").map(Number);
    const isAniversario = (localRef.getUTCMonth() + 1) === birthMonth && localRef.getUTCDate() === birthDay;

    if (isAniversario) {
        destaquesPessoais.push({
            categoria: "pessoal",
            tipo: "ANIVERSÁRIO",
            titulo: `Feliz Revolução Solar, ${mapa.nome}!`,
            detalhe: "Hoje celebra-se o mês e o dia do seu nascimento — início de um novo ciclo anual em seu mapa natal.",
            dataIso: new Date(dayStartMs + 9 * 3600000).toISOString()
        });
    }

    const natalAngelInfo = getNatalWeekdayAngel(mapa);
    const isDiaNatalMatch = hoje.horasPlanetarias.regenteDia === natalAngelInfo.planeta;
    if (isDiaNatalMatch) {
        destaquesPessoais.push({
            categoria: "pessoal",
            tipo: "DIA NATAL",
            titulo: `Combinação do Dia de Nascimento — ${natalAngelInfo.anjo} (${natalAngelInfo.planeta})`,
            detalhe: `Hoje é regido pelo mesmo planeta do dia em que você nasceu (${natalAngelInfo.planeta}), sob a guarda do anjo ${natalAngelInfo.anjo}.`,
            dataIso: new Date(dayStartMs + 8 * 3600000).toISOString()
        });
    }

    if (hoje.lua.mansao.n === natalChart.mansaoLunar.numero) {
        destaquesPessoais.push({
            categoria: "pessoal",
            tipo: "RETORNO LUNAR",
            titulo: `Retorno da Mansão Lunar Natal — #${hoje.lua.mansao.n} ${hoje.lua.mansao.nome}`,
            detalhe: `A Lua retorna à mansão do seu nascimento sob o anjo ${hoje.lua.mansao.anjo}. Favorece: ${hoje.lua.mansao.sad}`,
            dataIso: targetDate.toISOString()
        });
    }

    const luaLonHoje = transitChart.planetas.Lua.lon;
    const partesLuaHoje = natalChart.partes.slice(0, 10)
        .map((pt) => ({ pt, orb: angularDiff(luaLonHoje, pt.lon) }))
        .filter((x) => x.orb <= 3.0)
        .sort((a, b) => a.orb - b.orb);

    for (const { pt, orb } of partesLuaHoje) {
        destaquesPessoais.push({
            categoria: "pessoal",
            tipo: "PARTE ÁRABE",
            titulo: `Lua sobre sua Parte de ${pt.nome} (${pt.arabe})`,
            detalhe: `A Lua aproxima-se a ${orb.toFixed(1)}° da sua Parte de ${pt.nome} natal (${pt.formatado}), ativando esse tema hoje.`,
            dataIso: targetDate.toISOString()
        });
    }

    const significativos = hoje.transitosAtivos
        .map((t, idx) => ({ t, idx }))
        .filter(({ t }) => t.natureza !== "neutro" && t.orb <= 1.0)
        .slice(0, 2);

    for (const { t, idx } of significativos) {
        const tpSpeed = transitChart.planetas[t.transito]?.speed || 0;
        let horarioExato = "Partil hoje";
        let picoIso = targetDate.toISOString();
        if (Math.abs(tpSpeed) > 0.05) {
            const horasAte = (t.orb / Math.abs(tpSpeed)) * 24;
            if (horasAte <= 20) {
                const dtEx = new Date(targetDate.getTime() + (t.applying ? 1 : -1) * horasAte * 3600000);
                horarioExato = `Exato hoje às ${fmtLocalHHMM(dtEx, offsetMin)}`;
                picoIso = dtEx.toISOString();
            }
        }
        destaquesPessoais.push({
            categoria: "pessoal",
            tipo: "TRÂNSITO",
            titulo: `${t.transito} (${t.transitoArabe}) ${t.glyph || ""} ${t.aspecto} ${t.natal} (${t.natalArabe}) natal`,
            detalhe: `${horarioExato} · orbe ${t.orb}° (${t.applying ? "em aplicação" : "em separação"}).`,
            transitIdx: idx,
            dataIso: picoIso
        });
    }

    const celestesHoje = detectSkyEventsInRange(dayStartMs, dayEndMs, mapa, offsetMin);

    if (hoje.lua.foraDeCurso) {
        const janelaVoc = hoje.lua.foraDeCursoDesde && hoje.lua.foraDeCursoAte
            ? `De ${hoje.lua.foraDeCursoDesde} a ${hoje.lua.foraDeCursoAte}`
            : hoje.lua.foraDeCursoAte
                ? `Até ${hoje.lua.foraDeCursoAte}`
                : "Ativa hoje";
        celestesHoje.push({
            ms: targetDate.getTime(),
            dataIso: targetDate.toISOString(),
            tipo: "LUA FORA DE CURSO",
            titulo: "Lua Fora de Curso (Khāliyah al-Masīr)",
            detalhe: `${janelaVoc}, a Lua não completa nenhum outro aspecto ptolemaico antes de mudar de signo — pausa tradicional para revisar e evitar grandes inícios.`
        });
    }

    if (hoje.lua.viaCombusta) {
        celestesHoje.push({
            ms: targetDate.getTime(),
            dataIso: targetDate.toISOString(),
            tipo: "VIA COMBUSTA",
            titulo: "Lua na Via Combusta (15° Libra – 15° Escorpião)",
            detalhe: `A Lua percorre ${hoje.lua.formatado} no caminho queimado; a tradição recomenda prudência extra e reserva em decisões definitivas.`
        });
    }

    for (const cz of detectTodayCazimis(dayStartMs, dayEndMs, offsetMin)) {
        celestesHoje.push({
            ms: new Date(cz.startIso).getTime(),
            dataIso: cz.startIso,
            endIso: cz.endIso,
            tipo: "CAZIMI",
            titulo: `${cz.planeta} em Cazimi no Coração do Sol`,
            detalhe: `Janela de ${cz.inicio} a ${cz.fim} (pico às ${cz.pico}, orbe ${cz.orbMin}'): planeta fortalecido em vez de queimado.`
        });
    }

    for (const gn of hoje.grausNobres) {
        if (gn.ativo) {
            celestesHoje.push({
                ms: targetDate.getTime(),
                dataIso: targetDate.toISOString(),
                tipo: "GRAU NOBRE",
                titulo: `${gn.planeta} em seu Grau Nobre (${gn.signoSharaf} ${gn.grauSharaf}° · Sharaf)`,
                detalhe: `A apenas ${gn.distancia}° do grau exato de exaltação. ${gn.texto}`
            });
        }
    }

    celestesHoje.sort((a, b) => (a.ms || 0) - (b.ms || 0));

    const eleicoesHoje = [];
    for (const fam of WEEK_EVENT_FAMILIES) {
        let best = null;
        for (let h = 0; h < 24; h += 3) {
            const dt = new Date(dayStartMs + h * 3600000);
            const ev = evaluateSpecificMoment(mapa, dt.toISOString(), fam.propositoId, natalChart);
            if (!ev.descartado && ev.score >= 80 && (!best || ev.score > best.score)) {
                best = { ...ev, familiaLabel: fam.familia };
            }
        }
        if (best) eleicoesHoje.push(best);
    }

    const hojeDataStr = new Date(localMidUtc).toISOString().slice(0, 10);
    const talPlanHoje = searchPlanetaryElections(mapa, { de: hojeDataStr, ate: hojeDataStr, ordenarPor: "qualidade", limit: 4 }, true)
        .filter((w) => w.score >= 80);
    const talEstHoje = searchFixedStarElections(mapa, { de: hojeDataStr, ate: hojeDataStr, ordenarPor: "qualidade", limit: 4 }, true)
        .filter((w) => w.score >= 80);

    const vencedoresHoje = [...eleicoesHoje, ...talPlanHoje, ...talEstHoje]
        .sort((a, b) => b.score - a.score);

    const hasBirthTime = Boolean(mapa.horaNascimento && mapa.horaNascimento.trim());
    const cruzamentosVertice = hasBirthTime ? hoje.verticeDiario : null;

    const janelasSemana = [];
    for (const fam of WEEK_EVENT_FAMILIES) {
        let best = null;
        for (let h = 0; h < 7 * 24; h += 6) {
            const dt = new Date(weekStartMs + h * 3600000);
            const ev = evaluateSpecificMoment(mapa, dt.toISOString(), fam.propositoId, natalChart);
            if (!ev.descartado && ev.score >= 80 && (!best || ev.score > best.score)) {
                best = { ...ev, familiaLabel: fam.familia };
            }
        }
        if (best) janelasSemana.push(best);
    }

    const wkDe = new Date(weekStartMs + offsetMin * 60000).toISOString().slice(0, 10);
    const wkAte = new Date(weekEndMs + offsetMin * 60000).toISOString().slice(0, 10);
    const talPlanSem = searchPlanetaryElections(mapa, { de: wkDe, ate: wkAte, ordenarPor: "qualidade", limit: 6 }, true)
        .filter((w) => w.score >= 80 && new Date(w.dataIso).getTime() >= weekStartMs);
    const talEstSem = searchFixedStarElections(mapa, { de: wkDe, ate: wkAte, ordenarPor: "qualidade", limit: 6 }, true)
        .filter((w) => w.score >= 80 && new Date(w.dataIso).getTime() >= weekStartMs);

    const todasJanelasSemana = [...janelasSemana, ...talPlanSem, ...talEstSem]
        .sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));

    const ceuSemana = detectSkyEventsInRange(weekStartMs, weekEndMs, mapa, offsetMin);

    const areasFavoraveis = (hoje.areasDaVida || []).filter((a) => a.status === "Favorável");
    const marcasPessoaisHoje = [];
    if (isAniversario) marcasPessoaisHoje.push("Aniversário (Revolução Solar)");
    if (isDiaNatalMatch) marcasPessoaisHoje.push(`Dia regido pelo seu planeta natal (${natalAngelInfo.planeta} · ${natalAngelInfo.anjo})`);

    return {
        dataIso: targetDate.toISOString(),
        dataHijri: hoje.dataHijri,
        hojeDataBR: fmtLocalDateBR(targetDate, offsetMin),
        bomDiaPara: {
            areasFavoraveis,
            marcasPessoais: marcasPessoaisHoje,
            vencedoresHoje
        },
        acontecendoHoje: {
            pessoais: destaquesPessoais,
            celestes: celestesHoje,
            ceuTranquilo: destaquesPessoais.length === 0 && celestesHoje.length === 0
        },
        eleicoesHoje: vencedoresHoje,
        cruzamentosVertice,
        semanaPelaFrente: {
            janelasExcepcionais: todasJanelasSemana,
            eventosCelestes: ceuSemana
        }
    };
}

module.exports = {
    PURPOSES,
    MANSIONS_BY_PURPOSE,
    BEHENIAN_STARS,
    ELECTIVE_STARS,
    KAMEAS,
    evaluateSpecificMoment,
    searchBestElections,
    searchPlanetaryElections,
    searchFixedStarElections,
    searchVertexTransits,
    searchTalismans,
    buildDayAndWeekHighlights
};