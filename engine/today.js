const Astronomy = require("astronomy-engine");
const {
    norm360,
    signedDiff,
    calculateChartPositions,
    getPlanetLon,
    getPlanetSpeed,
    calcAngles,
    calcMeanNodes,
    isDiurnalChart,
    findExactAngleCrossing
} = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, decomposeLon, isAboveHorizon } = require("./traditional");
const { findDailyFixedStarContacts } = require("./fixed-stars");

const CHALDEAN_ORDER = ["Saturno", "Júpiter", "Marte", "Sol", "Vênus", "Mercúrio", "Lua"];
const DAY_RULERS = ["Sol", "Lua", "Marte", "Mercúrio", "Júpiter", "Vênus", "Saturno"];

const PLANET_ANGELS = {
    Sol: { anjo: "Rūqiyāʾīl", titulo: "Soberania e Clareza", guiaHora: "Favorece pedidos a autoridades, visibilidade pública, liderança e assuntos transparentes; evite ações ocultas." },
    Lua: { anjo: "Jibrāʾīl", titulo: "Mensagens e Movimento", guiaHora: "Favorece viagens, mensagens, trato com o público, sensibilidade, conciliação e assuntos domésticos." },
    Marte: { anjo: "Samsamāʾīl", titulo: "Coragem e Firmeza", guiaHora: "Favorece decisões corajosas, treinos intensos, defesa de limites e cortes necessários; evite provocações." },
    Mercúrio: { anjo: "Mīkāʾīl", titulo: "Inteligência e Escrita", guiaHora: "Favorece estudos, contratos, escrita técnica, negociações, cálculos e comunicação objetiva." },
    Júpiter: { anjo: "Ṣarfiyāʾīl", titulo: "Prosperidade e Justiça", guiaHora: "Favorece finanças, justiça, acordos generosos, ensino, expansão e pedidos de apoio." },
    Vênus: { anjo: "ʿAnyāʾīl", titulo: "Harmonia e Afeto", guiaHora: "Favorece encontros, reconciliações, artes, diplomacia, beleza e fortalecimento de alianças." },
    Saturno: { anjo: "Kasfiyāʾīl", titulo: "Estrutura e Paciência", guiaHora: "Favorece obras duradouras, imóveis, disciplina, organização de arquivos e compromissos de longo prazo." }
};

const MANSION_ANGELS = [
    "Geniel", "Enediel", "Anixiel", "Azariel", "Gabriel", "Dirachiel", "Scheliel",
    "Amnediel", "Barbiel", "Ardefiel", "Neciel", "Abdizuel", "Jazeriel", "Ergediel",
    "Ataliel", "Azeruel", "Adriel", "Egibiel", "Amutiel", "Kyriel", "Bethnael",
    "Geliel", "Requiel", "Abrinael", "Aziel", "Tagriel", "Alheniel", "Amnixiel"
];

const MANSIONS_DETAILS = [
    { n: 1, nome: "al-Sharaṭān", sig: "Os Dois Sinais", nat: "Mista", sad: "Viagens seguras por terra, reconciliação entre antigos rivais e reparo de vínculos.", nahs: "Destruição, esvaziar lugares ou separar casais e amigos." },
    { n: 2, nome: "al-Buṭayn", sig: "O Pequeno Ventre", nat: "Neutra", sad: "Cavar poços, buscar nascentes, semear grãos e lançar alicerces firmes.", nahs: "Parcerias precipitadas sem base material." },
    { n: 3, nome: "al-Thurayyā", sig: "As Plêiades", nat: "Saʿd", sad: "Segurança no mar, busca do amor, harmonia conjugal e acúmulo de bens.", nahs: "Minar parcerias ou dividir aliados." },
    { n: 4, nome: "al-Dabarān", sig: "A que Segue", nat: "Naḥs", sad: "Descobrir assuntos ocultos e neutralizar influências nocivas.", nahs: "Casamentos, negócios novos e grandes empreendimentos." },
    { n: 5, nome: "al-Haqʿa", sig: "A Mancha Branca", nat: "Saʿd", sad: "Iniciar estudos e artes, segurança de viajantes, boa vontade conjugal e construções firmes.", nahs: "Romper amizades ou alianças." },
    { n: 6, nome: "al-Hanʿa", sig: "A Marca", nat: "Saʿd", sad: "Amor entre duas pessoas, casamento, bem-estar de sócios, amizade e semeadura.", nahs: "Cercos, vingança e destruição de colheitas." },
    { n: 7, nome: "al-Dhirāʿ", sig: "O Antebraço", nat: "Saʿd", sad: "Aumento de mercadorias e lucros, bênção no comércio, viagens seguras e favor de autoridades.", nahs: "Arruinar reputações ou desperdiçar bens." },
    { n: 8, nome: "al-Nathra", sig: "A Fenda", nat: "Saʿd", sad: "Amor e amizade, viagens seguras por terra e laços firmes entre aliados.", nahs: "Crueldade e dispersão do que foi reunido." },
    { n: 9, nome: "al-Ṭarf", sig: "O Olhar", nat: "Naḥs", sad: "Defesa contra inimigos, proteção do lar e vigilância.", nahs: "Viagens, plantio, sociedades e semear discórdia." },
    { n: 10, nome: "al-Jabha", sig: "A Testa", nat: "Saʿd", sad: "Fortalecer construções e alicerces, amor, benevolência, reconciliação e cura.", nahs: "Separação, discórdia ou quebra de alianças." },
    { n: 11, nome: "al-Zubra", sig: "A Juba", nat: "Saʿd", sad: "Viagens, lucros comerciais, libertar cativos, fortalecer edifícios e compaixão de governantes.", nahs: "Prender adversários e discórdia." },
    { n: 12, nome: "al-Ṣarfa", sig: "A que Muda", nat: "Saʿd", sad: "Lucros comerciais, fechar transações, colheitas e bem-estar de estudiosos.", nahs: "Atrasos desnecessários e viagens marítimas arriscadas." },
    { n: 13, nome: "al-ʿAwwāʾ", sig: "O que Uiva", nat: "Saʿd", sad: "Crescimento do comércio e riqueza, colheitas, conclusão de obras e favor de autoridades.", nahs: "Dispersão, inimizade e desmanchar parcerias." },
    { n: 14, nome: "al-Simāk", sig: "O Desarmado", nat: "Saʿd", sad: "Amor, cura de enfermos, navegação segura, harmonia entre aliados e inícios prósperos.", nahs: "Viagens terrestres difíceis e separar casais." },
    { n: 15, nome: "al-Ghafr", sig: "A Cobertura", nat: "Mista", sad: "Cavar poços, trazer à luz assuntos ocultos, pesquisa e ganhar amizade discretamente.", nahs: "Viagens, casamentos e romper vínculos." },
    { n: 16, nome: "al-Zubānā", sig: "As Pinças", nat: "Naḥs", sad: "Comércio cauteloso e lúcido, compra e venda simples e libertação.", nahs: "Viagens, casamento, plantio e grandes inícios." },
    { n: 17, nome: "al-Iklīl", sig: "A Coroa", nat: "Mista", sad: "Ascensão pela disciplina e moderação, construção sólida, amor duradouro e assuntos jurídicos.", nahs: "Restringir a liberdade alheia." },
    { n: 18, nome: "al-Qalb", sig: "O Coração", nat: "Naḥs", sad: "Fortificar estruturas, vencer rivais, baixar febres e juramentos de lealdade.", nahs: "Amizades ou sociedades novas, intrigas e discórdia." },
    { n: 19, nome: "al-Shawla", sig: "O Ferrão", nat: "Saʿd", sad: "Aumentar colheitas, ações estratégicas decisivas e concluir disputas.", nahs: "Viagens marítimas, desperdiçar riqueza e discórdia." },
    { n: 20, nome: "al-Naʿāʾim", sig: "Os Avestruces", nat: "Saʿd", sad: "Diplomacia, alianças com pessoas difíceis, cuidado com animais e pronto retorno de viajantes.", nahs: "Semear discórdia entre amigos ou quebrar lealdade." },
    { n: 21, nome: "al-Balda", sig: "A Cidade", nat: "Saʿd", sad: "Colheitas, ganhos, fortalecer edifícios e alicerces, viagens seguras e fundar novos projetos.", nahs: "Casamento e obras de ruína." },
    { n: 22, nome: "Saʿd al-Dhābiḥ", sig: "Fortuna do Sacrificador", nat: "Saʿd", sad: "Cura de enfermos, formar alianças, libertação de situações opressivas e silenciar calúnias.", nahs: "Noivados, casamentos e semear separação." },
    { n: 23, nome: "Saʿd Bulaʿ", sig: "Fortuna do que Engole", nat: "Mista", sad: "Curar doenças crônicas, aumento de riqueza, harmonia conjugal e encerrar vínculos nocivos.", nahs: "Devastação e rupturas destrutivas." },
    { n: 24, nome: "Saʿd al-Suʿūd", sig: "Mais Afortunada das Afortunadas", nat: "Saʿd", sad: "Ganhos, amor e boa vontade, cura, crescimento de comércio, bons começos e petições.", nahs: "Força destrutiva e conflito com autoridades." },
    { n: 25, nome: "Saʿd al-Akhbiya", sig: "Fortuna do Oculto", nat: "Saʿd", sad: "Trazer à luz o oculto, proteger assuntos privados, alicerces duradouros e viagens curtas.", nahs: "Casamentos, parcerias afetivas e ocultar verdades necessárias." },
    { n: 26, nome: "al-Fargh al-Awwal", sig: "O Primeiro Bico", nat: "Mista", sad: "União, reconciliação, casamento, parcerias, erguer edifícios e proteção de viajantes.", nahs: "Separar o que está unido e discórdia." },
    { n: 27, nome: "al-Fargh al-Thānī", sig: "O Segundo Bico", nat: "Saʿd", sad: "Lucros e mercadorias, colheitas, concluir edifícios, unir aliados e finalizar projetos.", nahs: "Viagens marítimas, desperdiçar ganhos e estagnar obras." },
    { n: 28, nome: "Baṭn al-Ḥūt", sig: "O Ventre do Peixe", nat: "Saʿd", sad: "Lucros por mercadorias, cura, concórdia conjugal, viagens seguras e selar acordos firmes.", nahs: "Aprisionamento, cercos e ações contra navegantes." }
];

const MOIETIES = {
    Sol: 7.5, Lua: 6, Saturno: 4.5, Júpiter: 4.5, Marte: 4, Vênus: 3.5, Mercúrio: 3.5
};

const ASPECTS = [
    { angle: 0, nome: "Conjunção", glyph: "☌", arabe: "al-Qirān", natureza: "foco", desc: "Funde as duas forças em um único ponto de intensidade e destaque imediato." },
    { angle: 60, nome: "Sextil", glyph: "∗", arabe: "al-Tasdīs", natureza: "benéfico", desc: "Aspecto de oportunidade e amizade menor: entrega bons frutos mediante ação consciente." },
    { angle: 90, nome: "Quadratura", glyph: "□", arabe: "al-Tarbīʿ", natureza: "tensão", desc: "Aspecto de fricção e desafio ativo: exige ajuste prático e disciplina para superar obstáculos." },
    { angle: 120, nome: "Trígono", glyph: "△", arabe: "al-Tathlīth", natureza: "benéfico", desc: "Aspecto de harmonia plena entre signos da mesma triplicidade: favorece fluidez e amparo." },
    { angle: 180, nome: "Oposição", glyph: "☍", arabe: "al-Muqābala", natureza: "tensão", desc: "Aspecto de polaridade direta: pede equilíbrio entre demandas opostas e clareza nos limites." }
];

const TRANSIT_HOUSE_GUIDE = {
    1: "ilumina identidade, postura pessoal, corpo físico e iniciativas diretas.",
    2: "destaca finanças, ganhos, patrimônio móvel e gestão de recursos próprios.",
    3: "ativa estudos práticos, comunicação, mensagens, irmãos e deslocamentos curtos.",
    4: "volta a atenção para o lar, família, raízes, imóveis e fundações privadas.",
    5: "dinamiza criatividade, prazeres honestos, romances, projetos autorais e filhos.",
    6: "foca a rotina de trabalho, saúde física, organização diária e serviço técnico.",
    7: "coloca em evidência relacionamentos, parcerias, contratos e o trato aberto com o outro.",
    8: "toca recursos compartilhados, acordos financeiros conjuntos, heranças e transições.",
    9: "expande estudos superiores, fé, filosofia, questões jurídicas e viagens longas.",
    10: "eleva carreira, reputação pública, autoridade, metas profissionais e visibilidade.",
    11: "fortalece amizades, grupos, alianças estratégicas e realizações de projetos.",
    12: "convida ao recolhimento, revisão silenciosa, bastidores e proteção da privacidade."
};

const TRANSIT_PLANET_GUIDANCE = {
    Sol: { fav: "Petições a superiores, apresentações públicas, decisões transparentes e cuidados com a vitalidade.", evitar: "Operações secretas, estratégias encobertas ou orgulho excessivo." },
    Lua: { fav: "Conversas acolhedoras, contatos com o público, rotinas domésticas e viagens curtas.", evitar: "Decisões permanentes tomadas sob oscilação emocional passageira." },
    Mercúrio: { fav: "Leitura, redação, revisão de contratos, estudos técnicos e negociações objetivas.", evitar: "Falar sem checar detalhes ou dispersar atenção em tarefas demais." },
    Vênus: { fav: "Encontros, reconciliações, artes, estética, diplomacia e acordos amigáveis.", evitar: "Indulgência excessiva ou evitar conversas necessárias por comodismo." },
    Marte: { fav: "Execução firme, esportes, solução de pendências difíceis e defesa clara de limites.", evitar: "Pressa imprudente, discussões impulsivas e riscos físicos desnecessários." },
    Júpiter: { fav: "Planejamento financeiro, causas justas, ensino, expansão e alianças duradouras.", evitar: "Promessas exageradas ou confiança cega sem conferir números." },
    Saturno: { fav: "Disciplina, contratos sólidos, organização de longo prazo e revisão estrutural.", evitar: "Rigidez excessiva, pessimismo ou atalhos sem fundamento." }
};

const SHARAF_DEGREES = {
    Sol: { signo: "Áries", grau: 19, lon: 19, texto: "No 19º de Áries, o Sol atinge sua exaltação suprema: liderança, clareza de propósito, honra pública e iniciativa soberana." },
    Lua: { signo: "Touro", grau: 3, lon: 33, texto: "No 3º de Touro, a Lua encontra estabilidade, abundância material, acolhimento emocional e fertilidade duradoura." },
    Mercúrio: { signo: "Virgem", grau: 15, lon: 165, texto: "No 15º de Virgem, Mercúrio une domicílio e exaltação: precisão analítica máxima, contratos claros e domínio técnico." },
    Vênus: { signo: "Peixes", grau: 27, lon: 357, texto: "No 27º de Peixes, Vênus alcança o ápice da graça, concórdia afetiva, inspiração artística e magnetismo." },
    Marte: { signo: "Capricórnio", grau: 28, lon: 298, texto: "No 28º de Capricórnio, Marte converte ímpeto em estratégia disciplinada, resistência e execução decisiva." },
    Júpiter: { signo: "Câncer", grau: 15, lon: 105, texto: "No 15º de Câncer, Júpiter atinge seu zênite de fortuna protetora, sabedoria, abundância doméstica e vitórias justas." },
    Saturno: { signo: "Libra", grau: 21, lon: 201, texto: "No 21º de Libra, Saturno exerce justiça equilibrada, estrutura institucional sólida e compromissos de longo prazo." }
};

function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
}

function parseOffsetMin(offsetStr = "-03:00") {
    const match = String(offsetStr).match(/^([+-])(\d{2}):(\d{2})$/);
    return match ? (match[1] === "+" ? 1 : -1) * (Number(match[2]) * 60 + Number(match[3])) : -180;
}

function fmtLocalHHMM(dateObj, offsetMin) {
    const d = new Date(dateObj.getTime() + offsetMin * 60000);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

function fmtLocalDateBR(dateObj, offsetMin) {
    const d = new Date(dateObj.getTime() + offsetMin * 60000);
    return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

function getHijriDateStr(dateObj) {
    try {
        return new Intl.DateTimeFormat("pt-BR-u-ca-islamic-umalqura", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(dateObj);
    } catch (_) {
        return "";
    }
}

function getSkySnapshot(targetDate, lat, lon) {
    const time = Astronomy.MakeTime(targetDate);
    const angles = calcAngles(time, lat, lon);
    const isDiurnal = isDiurnalChart(time, lat, lon);
    const nodes = calcMeanNodes(targetDate);

    const bodies = [
        ["Sol", "Sun", "al-Shams"],
        ["Lua", "Moon", "al-Qamar"],
        ["Mercúrio", "Mercury", "ʿUṭārid"],
        ["Vênus", "Venus", "al-Zuhrah"],
        ["Marte", "Mars", "al-Mirrīkh"],
        ["Júpiter", "Jupiter", "al-Mushtarī"],
        ["Saturno", "Saturn", "Zuḥal"]
    ];

    const planets = {};
    for (const [nome, body, arabe] of bodies) {
        const lonVal = getPlanetLon(body, time);
        const speed = getPlanetSpeed(body, targetDate);
        planets[nome] = { nome, arabe, lon: lonVal, speed, retrograde: speed < 0 };
    }

    return analyzeTraditionalChart({
        hasTime: true,
        isDiurnal,
        latitude: lat,
        longitude: lon,
        angles,
        nodes,
        syzygy: { type: "Lua Nova", lon: planets.Sol.lon },
        planets
    });
}

function calcPlanetaryHours(targetDate, lat, lon, offsetStr = "-03:00") {
    const obs = new Astronomy.Observer(lat, lon, 0);
    const searchStart = Astronomy.MakeTime(new Date(targetDate.getTime() - 30 * 3600000));

    let sr1 = Astronomy.SearchRiseSet("Sun", obs, +1, searchStart, 3);
    let sr2 = Astronomy.SearchRiseSet("Sun", obs, +1, Astronomy.MakeTime(new Date(sr1.date.getTime() + 60000)), 3);

    while (sr2 && sr2.date <= targetDate) {
        sr1 = sr2;
        sr2 = Astronomy.SearchRiseSet("Sun", obs, +1, Astronomy.MakeTime(new Date(sr1.date.getTime() + 60000)), 3);
    }

    const sunset = Astronomy.SearchRiseSet("Sun", obs, -1, sr1, 2);
    const dayLen = sunset.date.getTime() - sr1.date.getTime();
    const nightLen = sr2.date.getTime() - sunset.date.getTime();
    const dayHourMs = dayLen / 12;
    const nightHourMs = nightLen / 12;

    const offsetMin = parseOffsetMin(offsetStr);
    const localSunrise = new Date(sr1.date.getTime() + offsetMin * 60000);
    const weekday = localSunrise.getUTCDay();

    const dayRuler = DAY_RULERS[weekday];
    const startIdx = CHALDEAN_ORDER.indexOf(dayRuler);

    const hours = [];
    for (let i = 0; i < 24; i++) {
        const isDay = i < 12;
        const startMs = isDay ? sr1.date.getTime() + i * dayHourMs : sunset.date.getTime() + (i - 12) * nightHourMs;
        const endMs = startMs + (isDay ? dayHourMs : nightHourMs);
        const planeta = CHALDEAN_ORDER[(startIdx + i) % 7];
        const active = targetDate.getTime() >= startMs && targetDate.getTime() < endMs;

        hours.push({
            numero: i + 1,
            periodo: isDay ? "Diurna" : "Noturna",
            planeta,
            anjo: PLANET_ANGELS[planeta].anjo,
            guiaHora: PLANET_ANGELS[planeta].guiaHora,
            inicio: fmtLocalHHMM(new Date(startMs), offsetMin),
            fim: fmtLocalHHMM(new Date(endMs), offsetMin),
            startMs,
            endMs,
            active
        });
    }

    const currentHour = hours.find((h) => h.active) || hours[0];
    return {
        regenteDia: dayRuler,
        anjoDia: PLANET_ANGELS[dayRuler],
        nascerSol: fmtLocalHHMM(sr1.date, offsetMin),
        porSol: fmtLocalHHMM(sunset.date, offsetMin),
        currentHour,
        hours
    };
}

function calcTransitsToNatal(transitChart, natalChart) {
    const active = [];

    for (const tp of Object.values(transitChart.planetas)) {
        for (const np of Object.values(natalChart.planetas)) {
            const diff = angularDiff(tp.lon, np.lon);
            const maxOrb = MOIETIES[tp.nome] + MOIETIES[np.nome];
            for (const asp of ASPECTS) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= maxOrb) {
                    const futureDiff = angularDiff(tp.lon + tp.speed * (0.5 / 24), np.lon);
                    const applying = Math.abs(futureDiff - asp.angle) < orb;
                    const guia = TRANSIT_PLANET_GUIDANCE[tp.nome];
                    active.push({
                        transito: tp.nome,
                        transitoArabe: tp.arabe,
                        transitoSigno: tp.signo,
                        natal: np.nome,
                        natalArabe: np.arabe,
                        natalCasa: np.house,
                        aspecto: asp.nome,
                        glyph: asp.glyph,
                        angle: asp.angle,
                        aspectoArabe: asp.arabe,
                        natureza: asp.natureza,
                        orb: Number(orb.toFixed(2)),
                        partil: orb <= 1.0,
                        applying,
                        descricao: `${tp.nome} (${tp.arabe}) em trânsito forma ${asp.nome.toLowerCase()} (${asp.arabe}) com seu ${np.nome} natal na Casa ${np.house}. ${asp.desc}`,
                        favorece: guia.fav,
                        evitar: guia.evitar
                    });
                    break;
                }
            }
        }
    }

    return active.sort((a, b) => a.orb - b.orb);
}

function calcMoonStatus(transitChart, natalAscSignIndex) {
    const moon = transitChart.planetas.Lua;
    const sun = transitChart.planetas.Sol;
    const elongation = norm360(moon.lon - sun.lon);

    const phases = [
        "Lua Nova", "Lua Crescente", "Quarto Crescente", "Gibosa Crescente",
        "Lua Cheia", "Gibosa Minguante", "Quarto Minguante", "Lua Minguante"
    ];
    const fase = phases[Math.floor(elongation / 45)];
    const casaIluminada = ((moon.signIndex - natalAscSignIndex + 12) % 12) + 1;
    const viaCombusta = moon.lon >= 195 && moon.lon <= 225;
    const alMuhaq = elongation >= 345; // últimas noites antes da Lua Nova (al-Muḥāq)

    const degLeftInSign = 30 - moon.degInSign;
    let hasApplyingAspectInSign = false;
    for (const other of Object.values(transitChart.planetas)) {
        if (other.nome === "Lua") continue;
        for (const asp of ASPECTS) {
            for (const dir of [-1, 1]) {
                const targetLon = norm360(other.lon + dir * asp.angle);
                const forward = norm360(targetLon - moon.lon);
                if (forward > 0.01 && forward <= degLeftInSign) {
                    hasApplyingAspectInSign = true;
                }
            }
        }
    }

    const rawMansion = MANSIONS_DETAILS[transitChart.mansaoLunar.numero - 1];
    const mansionInfo = {
        ...rawMansion,
        anjo: MANSION_ANGELS[(rawMansion.n - 1) % 28]
    };

    const guiaFase = elongation < 180
        ? "Lua em fase crescente (luz em aumento): favorece construções, inícios, crescimento, encontros e novos projetos."
        : alMuhaq
            ? "Lua em al-Muḥāq (noites de ocultação antes da Lua Nova): momento de recolhimento, limpeza, encerramento e descanso; evite lançar projetos importantes."
            : "Lua em fase minguante (luz em redução): favorece concluir pendências, cortar excessos, organizar e revisar; evite iniciar grandes empreendimentos.";

    return {
        fase,
        elongacao: Number(elongation.toFixed(1)),
        casaIluminada,
        temaCasa: TRANSIT_HOUSE_GUIDE[casaIluminada],
        signo: moon.signo,
        formatado: moon.formatado,
        viaCombusta,
        alMuhaq,
        foraDeCurso: !hasApplyingAspectInSign,
        guiaFase,
        mansao: mansionInfo
    };
}

function calcDailyVertexCrossings(targetDate, natalChart, mapa) {
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const localMid = new Date(targetDate.getTime() + offsetMin * 60000);
    localMid.setUTCHours(0, 0, 0, 0);
    const dayStartUtcMs = localMid.getTime() - offsetMin * 60000;

    const vtxLon = natalChart.angulos.vertex.lon;
    const ascHit = findExactAngleCrossing(vtxLon, dayStartUtcMs, mapa.latitude, mapa.longitude, "asc");
    const mcHit = findExactAngleCrossing(vtxLon, dayStartUtcMs, mapa.latitude, mapa.longitude, "mc");

    const cruzamentosHoje = [];
    if (ascHit) {
        cruzamentosHoje.push({
            angulo: "Ascendente (ASC)",
            horario: fmtLocalHHMM(ascHit, offsetMin),
            dataIso: ascHit.toISOString(),
            texto: `O Ascendente cruza seu Vértice natal (${natalChart.angulos.vertex.formatado}) às ${fmtLocalHHMM(ascHit, offsetMin)} — janela diária em que o horizonte oriental alinha-se ao Ponto do Destino.`
        });
    }
    if (mcHit) {
        cruzamentosHoje.push({
            angulo: "Meio do Céu (MC)",
            horario: fmtLocalHHMM(mcHit, offsetMin),
            dataIso: mcHit.toISOString(),
            texto: `O Meio do Céu cruza seu Vértice natal (${natalChart.angulos.vertex.formatado}) às ${fmtLocalHHMM(mcHit, offsetMin)} — alinhamento do meridiano superior com o Ponto do Destino.`
        });
    }
    cruzamentosHoje.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));

    // Próximos trânsitos planetários aos ângulos natais (ASC, MC, Vértice) nos próximos 35 dias
    const targets = [
        { nome: "Vértice", lon: vtxLon },
        { nome: "ASC (Ascendente)", lon: natalChart.angulos.asc.lon },
        { nome: "MC (Meio do Céu)", lon: natalChart.angulos.mc.lon }
    ];
    const bodies = [
        ["Lua", "Moon"], ["Mercúrio", "Mercury"], ["Vênus", "Venus"],
        ["Sol", "Sun"], ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
    ];
    const proximosAngulos = [];
    const seen = new Set();

    for (let day = 0; day <= 35; day++) {
        const dt = new Date(dayStartUtcMs + day * 86400000 + 12 * 3600000);
        const time = Astronomy.MakeTime(dt);
        for (const [pNome, body] of bodies) {
            const pLon = getPlanetLon(body, time);
            const lim = pNome === "Lua" ? 6.5 : 1.4;
            for (const t of targets) {
                const orb = angularDiff(pLon, t.lon);
                const key = `${pNome}_${t.nome}`;
                if (orb <= lim && !seen.has(key)) {
                    seen.add(key);
                    proximosAngulos.push({
                        planeta: pNome,
                        alvo: t.nome,
                        data: fmtLocalDateBR(dt, offsetMin),
                        orb: Number(orb.toFixed(1))
                    });
                }
            }
        }
    }

    return {
        verticeNatal: natalChart.angulos.vertex.formatado,
        cruzamentosHoje,
        proximosAngulos: proximosAngulos.slice(0, 10)
    };
}

function calcWeekAheadEvents(targetDate, mapa) {
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const events = [];
    const bodies = [
        ["Lua", "Moon"], ["Mercúrio", "Mercury"], ["Vênus", "Venus"],
        ["Sol", "Sun"], ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
    ];

    const startMs = targetDate.getTime();
    let prevLons = {};
    let prevSpeeds = {};

    const t0 = Astronomy.MakeTime(new Date(startMs));
    for (const [nome, body] of bodies) {
        prevLons[nome] = getPlanetLon(body, t0);
        prevSpeeds[nome] = getPlanetSpeed(body, new Date(startMs));
    }

    for (let h = 6; h <= 7 * 24; h += 6) {
        const dt = new Date(startMs + h * 3600000);
        const tm = Astronomy.MakeTime(dt);
        const dataLabel = `${fmtLocalDateBR(dt, offsetMin)} · ${fmtLocalHHMM(dt, offsetMin)}`;

        for (const [nome, body] of bodies) {
            const lon = getPlanetLon(body, tm);
            const spd = getPlanetSpeed(body, dt);
            const prevSign = Math.floor(prevLons[nome] / 30);
            const curSign = Math.floor(lon / 30);

            if (curSign !== prevSign) {
                events.push({
                    tipo: "INGRESSO",
                    titulo: `${nome} entra em ${SIGNS[curSign].nome}`,
                    data: dataLabel
                });
            }
            if (nome !== "Sol" && nome !== "Lua" && prevSpeeds[nome] * spd < 0) {
                events.push({
                    tipo: "ESTAÇÃO",
                    titulo: `${nome} entra em estação ${spd < 0 ? "retrógrada (Rājiʿ)" : "direta"}`,
                    data: dataLabel
                });
            }
            prevLons[nome] = lon;
            prevSpeeds[nome] = spd;
        }
    }

    // Próxima fase lunar principal (Nova ou Cheia) na semana
    for (const [phaseDeg, phaseLabel] of [[0, "Lua Nova"], [180, "Lua Cheia"]]) {
        const hit = Astronomy.SearchMoonPhase(phaseDeg, Astronomy.MakeTime(targetDate), 8);
        if (hit && hit.date.getTime() <= startMs + 7.5 * 86400000) {
            const mLon = getPlanetLon("Moon", hit);
            const sName = SIGNS[Math.floor(mLon / 30)].nome;
            events.push({
                tipo: "FASE LUNAR",
                titulo: `${phaseLabel} em ${sName}`,
                data: `${fmtLocalDateBR(hit.date, offsetMin)} · ${fmtLocalHHMM(hit.date, offsetMin)}`
            });
        }
    }

    return events.slice(0, 12);
}

function analyzeToday(mapa, targetDateIso, options = {}) {
    const targetDate = targetDateIso ? new Date(targetDateIso) : new Date();
    const natalRaw = calculateChartPositions(mapa);
    const natalChart = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });

    const transitChart = getSkySnapshot(targetDate, mapa.latitude, mapa.longitude);
    const planetaryHours = calcPlanetaryHours(targetDate, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    const transits = calcTransitsToNatal(transitChart, natalChart);
    const moonStatus = calcMoonStatus(transitChart, natalChart.angulos.asc.signIndex);

    if (options.lightweight) {
        return {
            dataIso: targetDate.toISOString(),
            natal: natalChart,
            transito: transitChart,
            horasPlanetarias: planetaryHours,
            lua: moonStatus,
            transitosAtivos: transits
        };
    }

    // 1. Condições planetárias (Hayz exato pelo eixo ASC-DSC + Orientalidade/Ocidentalidade + Nodos)
    const sunLon = transitChart.planetas.Sol.lon;
    const ascLon = transitChart.angulos.asc.lon;
    const isDiurnalSky = transitChart.seita === "Diurna";
    const northNodeLon = transitChart.angulos.nodoNorte.lon;
    const southNodeLon = transitChart.angulos.nodoSul.lon;

    const condicoesPlanetarias = Object.values(transitChart.planetas).map((p) => {
        let orientacao = "Centro solar";
        let orientacaoDesc = "O Sol é o eixo de referência da orientalidade e ocidentalidade.";
        let isOriental = true;
        let orientacaoBoa = true;

        if (p.nome !== "Sol") {
            const diff = norm360(sunLon - p.lon);
            isOriental = diff > 0 && diff < 180;
            const isSuperior = ["Saturno", "Júpiter", "Marte"].includes(p.nome);
            orientacao = isOriental ? "Oriental (yashkur)" : "Ocidental (yaʾkhur)";
            orientacaoBoa = isSuperior ? isOriental : !isOriental;
            orientacaoDesc = isSuperior
                ? (isOriental ? "Planeta superior nascendo antes do Sol: age com clareza, rapidez e iniciativa." : "Planeta superior pondo-se depois do Sol: tende a trazer demora ou cautela.")
                : (!isOriental ? "Planeta inferior visível após o pôr do Sol: condição clássica favorável para expressão." : "Planeta inferior nascendo antes do Sol: age com maior ímpeto matutino.");
        }

        const isMasculineSign = p.signIndex % 2 === 0;
        const aboveHor = isAboveHorizon(p.lon, ascLon);
        const isDiurnalPlanet = ["Sol", "Júpiter", "Saturno"].includes(p.nome) || (p.nome === "Mercúrio" && isOriental);
        const inHayz = isDiurnalSky
            ? (isDiurnalPlanet && isMasculineSign && aboveHor) || (!isDiurnalPlanet && !isMasculineSign && !aboveHor)
            : (!isDiurnalPlanet && !isMasculineSign && aboveHor) || (isDiurnalPlanet && isMasculineSign && !aboveHor);

        const cruzandoNodoNorte = angularDiff(p.lon, northNodeLon) <= 3.0;
        const cruzandoNodoSul = angularDiff(p.lon, southNodeLon) <= 3.0;

        const tags = [];
        if (inHayz) tags.push({ label: "Hayz", tipo: "ok" });
        if (p.nome !== "Sol") tags.push({ label: isOriental ? "Oriental" : "Ocidental", tipo: orientacaoBoa ? "ok" : "neutral" });
        if (p.retrograde) tags.push({ label: "Retrógrado (Rājiʿ)", tipo: "warn" });
        if (p.solarCondition && p.solarCondition !== "Livre") tags.push({ label: p.solarCondition, tipo: "warn" });
        if (p.dignidades.some((d) => d.includes("Exílio") || d.includes("Queda"))) tags.push({ label: "Debilitado", tipo: "warn" });
        if (cruzandoNodoNorte) tags.push({ label: "Conj. Nodo Norte", tipo: "ok" });
        if (cruzandoNodoSul) tags.push({ label: "Conj. Nodo Sul", tipo: "warn" });

        return {
            nome: p.nome, arabe: p.arabe, signo: p.signo, formatado: p.formatado,
            casa: p.house, orientacao, orientacaoDesc, inHayz,
            retrograde: p.retrograde, solarCondition: p.solarCondition,
            cruzandoNodoNorte, cruzandoNodoSul, tags
        };
    });

    // 2. Recepções e Remediações Planetárias no céu de hoje
    const skyList = Object.values(transitChart.planetas);
    const recepcoesDia = [];
    for (let i = 0; i < skyList.length; i++) {
        for (let j = i + 1; j < skyList.length; j++) {
            const p1 = skyList[i], p2 = skyList[j];
            const diff = angularDiff(p1.lon, p2.lon);
            const hitAsp = ASPECTS.find((a) => Math.abs(diff - a.angle) <= 5.5);
            if (!hitAsp) continue;
            const r1 = SIGNS[p1.signIndex].regente === p2.nome;
            const r2 = SIGNS[p2.signIndex].regente === p1.nome;
            if (r1 || r2) {
                recepcoesDia.push({
                    tipo: "Recepção Planetária",
                    titulo: `${p1.nome} ${hitAsp.aspecto.toLowerCase()} ${p2.nome} (${Math.abs(diff - hitAsp.angle).toFixed(1)}°)`,
                    texto: r1 && r2
                        ? `Recepção mútua entre ${p1.nome} e ${p2.nome}: cooperam com alto grau de concordância.`
                        : `${r1 ? p2.nome : p1.nome} recebe ${r1 ? p1.nome : p2.nome} em seu domicílio, suavizando atritos.`
                });
            } else if (
                ["Júpiter", "Vênus"].includes(p1.nome) && ["Marte", "Saturno"].includes(p2.nome) && [60, 120].includes(hitAsp.angle)
                || ["Júpiter", "Vênus"].includes(p2.nome) && ["Marte", "Saturno"].includes(p1.nome) && [60, 120].includes(hitAsp.angle)
            ) {
                const ben = ["Júpiter", "Vênus"].includes(p1.nome) ? p1.nome : p2.nome;
                const mal = ben === p1.nome ? p2.nome : p1.nome;
                recepcoesDia.push({
                    tipo: "Remediação Planetária",
                    titulo: `${ben} ${hitAsp.aspecto.toLowerCase()} ${mal} (${Math.abs(diff - hitAsp.angle).toFixed(1)}°)`,
                    texto: `${ben} modera a dureza de ${mal} no céu de hoje, oferecendo saída harmoniosa para tensões.`
                });
            }
        }
    }

    // 3. Trânsitos pelas 12 Casas Natais + Dignidades com casas regidas no natal
    const natalAscIdx = natalChart.angulos.asc.signIndex;
    const casasRegidasNoNatal = (pNome) => {
        const list = [];
        for (let h = 1; h <= 12; h++) {
            const sIdx = (natalAscIdx + h - 1) % 12;
            if (SIGNS[sIdx].regente === pNome) list.push(`Casa ${h} (${SIGNS[sIdx].nome})`);
        }
        return list.join(", ") || "—";
    };

    const transitosCasas = skyList.map((p) => {
        const casaNatal = ((p.signIndex - natalAscIdx + 12) % 12) + 1;
        return {
            planeta: p.nome,
            arabe: p.arabe,
            signo: p.signo,
            formatado: p.formatado,
            retrograde: p.retrograde,
            casaNatal,
            dignidades: p.dignidades,
            regeNoNatal: casasRegidasNoNatal(p.nome),
            texto: `${p.nome} em ${p.signo} transita pela sua Casa ${casaNatal}ª e ${TRANSIT_HOUSE_GUIDE[casaNatal]}`
        };
    });

    // 4. Ativação de Partes Árabes Natais hoje
    const ativacaoPartes = [];
    for (const pt of natalChart.partes.slice(0, 7)) {
        for (const tp of skyList) {
            const orb = angularDiff(tp.lon, pt.lon);
            if (orb <= 3.0) {
                ativacaoPartes.push({
                    parte: pt.nome,
                    parteArabe: pt.arabe,
                    partePos: pt.formatado,
                    planeta: tp.nome,
                    orb: Number(orb.toFixed(2)),
                    texto: `${tp.nome} ativa por conjunção (${orb.toFixed(1)}°) a sua Parte de ${pt.nome} natal (${pt.formatado}).`
                });
            }
        }
    }

    // 5. Almuten Natal Hoje (com próximas horas planetárias do Almuten)
    const almNome = natalChart.almuten.vencedor;
    const almHoje = transitChart.planetas[almNome];
    const almHorasHoje = planetaryHours.hours.filter((hr) => hr.planeta === almNome).map((hr) => `${hr.inicio}–${hr.fim} (${hr.periodo})`);
    const almutenHoje = {
        planeta: almNome,
        arabe: almHoje.arabe,
        posicaoHoje: almHoje.formatado,
        casaNatalHoje: ((almHoje.signIndex - natalAscIdx + 12) % 12) + 1,
        dignidades: almHoje.dignidades.join(", "),
        retrograde: almHoje.retrograde,
        horasHoje: almHorasHoje,
        resumo: `Seu Almuten natal (${almNome}) transita hoje em ${almHoje.formatado} (${almHoje.dignidades.join(", ")}), ativando a sua Casa ${((almHoje.signIndex - natalAscIdx + 12) % 12) + 1}ª natal.`
    };

    // 6. Graus Nobres (Darajat al-Sharaf)
    const grausNobres = skyList.map((p) => {
        const ref = SHARAF_DEGREES[p.nome];
        const dist = Number(angularDiff(p.lon, ref.lon).toFixed(1));
        return {
            planeta: p.nome, arabe: p.arabe, signoAtual: p.signo,
            signoSharaf: ref.signo, grauSharaf: ref.grau,
            distancia: dist, proximo: dist <= 15, texto: ref.texto
        };
    }).sort((a, b) => a.distancia - b.distancia);

    // 7. Estrelas Fixas Ativas Hoje, Vértice Diário & Semana pela Frente
    const estrelasFixasHoje = findDailyFixedStarContacts(transitChart, targetDate.toISOString());
    const verticeDiario = calcDailyVertexCrossings(targetDate, natalChart, mapa);
    const semanaPelaFrente = calcWeekAheadEvents(targetDate, mapa);

    // 8. Áreas da Vida (Saʿd / Naḥs)
    const areaDefs = [
        { id: "riqueza", nome: "Riqueza", arabe: "al-Māl", planetas: ["Júpiter", "Vênus", "Mercúrio"], casas: [2, 8], sug: { Favorável: "Bom momento para organizar finanças, negociar valores, cobrar pendências e estruturar novos ganhos.", Neutro: "Mantenha a gestão financeira rotineira, revise orçamento e evite riscos fora do planejado.", Precaução: "Adie compras impulsivas, empréstimos ou apostas arriscadas; priorize conservar recursos." } },
        { id: "amor", nome: "Amor", arabe: "al-Ḥubb", planetas: ["Vênus", "Lua"], casas: [5, 7], sug: { Favorável: "Propício para conversas sinceras, encontros, conciliações e gestos de apreço.", Neutro: "Cultive leveza e diálogo objetivo, sem forçar definições apressadas.", Precaução: "Evite cobranças ríspidas, ciúmes ou decisões definitivas no calor do momento; escute antes de reagir." } },
        { id: "carreira", nome: "Carreira", arabe: "al-ʿAmal", planetas: ["Sol", "Júpiter", "Saturno"], casas: [10, 11], sug: { Favorável: "Avance em entregas importantes, apresente ideias a superiores e formalize metas profissionais.", Neutro: "Cumpra tarefas em andamento com método e organize pendências de médio prazo.", Precaução: "Redobre o cuidado com prazos, hierarquia e exposição pública; revise documentos antes de enviar." } },
        { id: "saude", nome: "Saúde", arabe: "al-Ṣiḥḥa", planetas: ["Sol", "Lua", "Marte"], casas: [1, 6], sug: { Favorável: "Ótimo dia para treinar, ajustar alimentação, realizar check-ups e fortalecer a vitalidade.", Neutro: "Preserve o ritmo regular de sono, hidratação e pausas ao longo do expediente.", Precaução: "Evite sobrecarga física, estresse desnecessário e excessos; priorize descanso reparador." } },
        { id: "familia", nome: "Família", arabe: "al-Usra", planetas: ["Lua", "Vênus", "Saturno"], casas: [4], sug: { Favorável: "Excelente para reunir próximos, cuidar da casa, tratar de imóveis e harmonizar o lar.", Neutro: "Conduza os assuntos domésticos com serenidade e atenção às tarefas práticas.", Precaução: "Evite reabrir mágoas antigas ou impor rigidez no ambiente doméstico; prefira calma e reserva." } },
        { id: "espiritualidade", nome: "Espiritualidade", arabe: "al-Rūḥāniyya", planetas: ["Júpiter", "Sol", "Lua"], casas: [9, 12], sug: { Favorável: "Favorável para estudo filosófico, leitura clássica, meditação, oração e planejamento de longo prazo.", Neutro: "Reserve um intervalo silencioso de reflexão e organização interior.", Precaução: "Afaste-se de dispersão mental e ruído excessivo; busque sobriedade e recolhimento." } }
    ];

    const areasDaVida = areaDefs.map((area) => {
        let score = 0;
        const fatores = [];
        for (const pName of area.planetas) {
            const p = transitChart.planetas[pName];
            if (!p) continue;
            if (p.essentialScore > 0) { score += 2; fatores.push(`${pName} dignificado em ${p.signo}`); }
            else if (p.essentialScore < 0) { score -= 2; fatores.push(`${pName} debilitado em ${p.signo}`); }
            if (p.retrograde) { score -= 1; fatores.push(`${pName} retrógrado`); }
        }
        if (area.casas.includes(moonStatus.casaIluminada)) { score += 2; fatores.push(`Lua transitando na sua Casa ${moonStatus.casaIluminada}`); }
        for (const t of transits) {
            if (area.planetas.includes(t.transito) || area.planetas.includes(t.natal)) {
                if (t.natureza === "benéfico" || t.natureza === "foco") { score += 1; fatores.push(`${t.transito} ${t.aspecto.toLowerCase()} ${t.natal} natal`); }
                else if (t.natureza === "tensão") { score -= 1; fatores.push(`tensão de ${t.transito} (${t.aspecto.toLowerCase()}) com ${t.natal} natal`); }
            }
        }
        const status = score >= 2 ? "Favorável" : score <= -2 ? "Precaução" : "Neutro";
        const motivo = fatores.length ? `Influência principal: ${fatores.slice(0, 3).join("; ")}.` : `Os significadores (${area.planetas.join(", ")}) operam em equilíbrio moderado hoje.`;
        return { id: area.id, nome: area.nome, arabe: area.arabe, planetas: area.planetas, casas: area.casas, score, status, motivo, sugestao: area.sug[status] };
    });

    const favoraveis = areasDaVida.filter((a) => a.status === "Favorável").map((a) => a.nome);
    const precaucoes = areasDaVida.filter((a) => a.status === "Precaução").map((a) => a.nome);
    const resumoAreas = (favoraveis.length ? `Hoje se favorece ${favoraveis.join(", ").toLowerCase()}` : "Dia de ritmo equilibrado nas áreas centrais") +
        (precaucoes.length ? `; convém agir com cautela em ${precaucoes.join(", ").toLowerCase()}.` : ".");

    const anjoNatal = PLANET_ANGELS[almNome]?.anjo || "Rūqiyāʾīl";
    const leituraDiariaNarrativa = `Dia regido por ${planetaryHours.regenteDia} (Anjo ${planetaryHours.anjoDia.anjo}; seu Anjo natal é ${anjoNatal}). A Lua percorre ${moonStatus.signo} (${moonStatus.fase}), iluminando sua Casa ${moonStatus.casaIluminada}ª e repousando na Mansão Lunar #${moonStatus.mansao.n} — ${moonStatus.mansao.nome} (${moonStatus.mansao.nat}). ${resumoAreas} Alinhe ações importantes às horas de ${planetaryHours.regenteDia} ou do seu Almuten (${almNome}).`;

    return {
        dataIso: targetDate.toISOString(),
        dataHijri: getHijriDateStr(targetDate),
        anjoNatal,
        leituraDiariaNarrativa,
        natal: natalChart,
        transito: transitChart,
        horasPlanetarias: planetaryHours,
        lua: moonStatus,
        transitosAtivos: transits,
        transitosCasas,
        condicoesPlanetarias,
        recepcoesDia,
        grausNobres,
        ativacaoPartes,
        estrelasFixasHoje,
        verticeDiario,
        almutenHoje,
        areasDaVida,
        resumoAreas,
        semanaPelaFrente
    };
}

module.exports = {
    analyzeToday,
    getSkySnapshot,
    calcPlanetaryHours,
    MANSIONS_DETAILS,
    MANSION_ANGELS,
    PLANET_ANGELS
};