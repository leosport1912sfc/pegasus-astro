const Astronomy = require("astronomy-engine");
const { norm360, calculateChartPositions } = require("./ephemeris");
const { analyzeTraditionalChart } = require("./traditional");

const CHALDEAN_ORDER = ["Saturno", "Júpiter", "Marte", "Sol", "Vênus", "Mercúrio", "Lua"];
const DAY_RULERS = ["Sol", "Lua", "Marte", "Mercúrio", "Júpiter", "Vênus", "Saturno"];

const PLANET_ANGELS = {
    Sol: { anjo: "Rūqiyāʾīl", titulo: "Soberania e Clareza" },
    Lua: { anjo: "Jibrāʾīl", titulo: "Mensagens e Movimento" },
    Marte: { anjo: "Samsamāʾīl", titulo: "Coragem e Firmeza" },
    Mercúrio: { anjo: "Mīkāʾīl", titulo: "Inteligência e Escrita" },
    Júpiter: { anjo: "Ṣarfiyāʾīl", titulo: "Prosperidade e Justiça" },
    Vênus: { anjo: "ʿAnyāʾīl", titulo: "Harmonia e Afeto" },
    Saturno: { anjo: "Kasfiyāʾīl", titulo: "Estrutura e Paciência" }
};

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
    { angle: 0, nome: "Conjunção", arabe: "al-Qirān", natureza: "foco" },
    { angle: 60, nome: "Sextil", arabe: "al-Tasdīs", natureza: "benéfico" },
    { angle: 90, nome: "Quadratura", arabe: "al-Tarbīʿ", natureza: "tensão" },
    { angle: 120, nome: "Trígono", arabe: "al-Tathlīth", natureza: "benéfico" },
    { angle: 180, nome: "Oposição", arabe: "al-Muqābala", natureza: "tensão" }
];

function getSkySnapshot(targetDate, lat, lon) {
    const time = Astronomy.MakeTime(targetDate);
    const gmst = Astronomy.SiderealTime(time);
    const lst = norm360(gmst * 15 + lon);
    const eps = (Astronomy.e_tilt(time).tobl * Math.PI) / 180;
    const lstRad = (lst * Math.PI) / 180;
    const latRad = (lat * Math.PI) / 180;

    const mc = norm360((Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(eps)) * 180) / Math.PI);
    const asc = norm360(
        (Math.atan2(Math.cos(lstRad), -(Math.sin(lstRad) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps))) * 180) / Math.PI
    );

    const obs = new Astronomy.Observer(lat, lon, 0);
    const eq = Astronomy.Equator("Sun", time, obs, true, true);
    const hor = Astronomy.Horizon(time, obs, eq.ra, eq.dec, "normal");
    const isDiurnal = hor.altitude >= 0;

    const bodies = [
        ["Sol", "Sun", "al-Shams"],
        ["Lua", "Moon", "al-Qamar"],
        ["Mercúrio", "Mercury", "ʿUṭārid"],
        ["Vênus", "Venus", "al-Zuhrah"],
        ["Marte", "Mars", "al-Mirrīkh"],
        ["Júpiter", "Jupiter", "al-Mushtarī"],
        ["Saturno", "Saturn", "Zuḥal"]
    ];

    const getLon = (b, t) =>
        b === "Sun"
            ? norm360(Astronomy.SunPosition(t).elon)
            : b === "Moon"
                ? norm360(Astronomy.EclipticGeoMoon(t).lon)
                : norm360(Astronomy.Ecliptic(Astronomy.GeoVector(b, t, true)).elon);

    const tPrev = Astronomy.MakeTime(new Date(targetDate.getTime() - 3600000));
    const tNext = Astronomy.MakeTime(new Date(targetDate.getTime() + 3600000));

    const planets = {};
    for (const [nome, body, arabe] of bodies) {
        const lonVal = getLon(body, time);
        let diff = getLon(body, tNext) - getLon(body, tPrev);
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        const speed = (diff / 2) * 24;
        planets[nome] = { nome, arabe, lon: lonVal, speed, retrograde: speed < 0 };
    }

    return analyzeTraditionalChart({
        hasTime: true,
        isDiurnal,
        latitude: lat,
        longitude: lon,
        angles: { asc, mc, dsc: norm360(asc + 180), ic: norm360(mc + 180), vertex: asc },
        nodes: { north: 0, south: 180 },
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

    const match = offsetStr.match(/^([+-])(\d{2}):(\d{2})$/);
    const offsetMin = match ? (match[1] === "+" ? 1 : -1) * (Number(match[2]) * 60 + Number(match[3])) : -180;
    const localSunrise = new Date(sr1.date.getTime() + offsetMin * 60000);
    const weekday = localSunrise.getUTCDay();

    const dayRuler = DAY_RULERS[weekday];
    const startIdx = CHALDEAN_ORDER.indexOf(dayRuler);

    const fmtTime = (utcMs) => {
        const d = new Date(utcMs + offsetMin * 60000);
        return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    };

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
            inicio: fmtTime(startMs),
            fim: fmtTime(endMs),
            active
        });
    }

    const currentHour = hours.find((h) => h.active) || hours[0];
    return {
        regenteDia: dayRuler,
        anjoDia: PLANET_ANGELS[dayRuler],
        currentHour,
        hours
    };
}

function calcTransitsToNatal(transitChart, natalChart) {
    const active = [];

    for (const tp of Object.values(transitChart.planetas)) {
        for (const np of Object.values(natalChart.planetas)) {
            let diff = Math.abs(tp.lon - np.lon);
            if (diff > 180) diff = 360 - diff;

            const maxOrb = MOIETIES[tp.nome] + MOIETIES[np.nome];
            for (const asp of ASPECTS) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= maxOrb) {
                    const futureDiff = Math.abs(norm360(tp.lon + tp.speed * (0.5 / 24)) - np.lon);
                    const normFuture = futureDiff > 180 ? 360 - futureDiff : futureDiff;
                    const applying = Math.abs(normFuture - asp.angle) < orb;

                    active.push({
                        transito: tp.nome,
                        transitoArabe: tp.arabe,
                        natal: np.nome,
                        natalArabe: np.arabe,
                        aspecto: asp.nome,
                        aspectoArabe: asp.arabe,
                        natureza: asp.natureza,
                        orb: Number(orb.toFixed(2)),
                        applying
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

    const degLeftInSign = 30 - moon.degInSign;
    let hasApplyingAspectInSign = false;
    for (const other of Object.values(transitChart.planetas)) {
        if (other.nome === "Lua") continue;
        for (const asp of ASPECTS) {
            for (const dir of [-1, 1]) {
                const targetLon = norm360(other.lon + dir * asp.angle);
                const forward = norm360(targetLon - moon.lon);
                if (forward <= degLeftInSign) {
                    hasApplyingAspectInSign = true;
                }
            }
        }
    }

    const mansionInfo = MANSIONS_DETAILS[transitChart.mansaoLunar.numero - 1];

    return {
        fase,
        casaIluminada,
        signo: moon.signo,
        formatado: moon.formatado,
        viaCombusta,
        foraDeCurso: !hasApplyingAspectInSign,
        mansao: mansionInfo
    };
}

function analyzeToday(mapa, targetDateIso) {
    const targetDate = targetDateIso ? new Date(targetDateIso) : new Date();
    const natalRaw = calculateChartPositions(mapa);
    const natalChart = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo });

    const transitChart = getSkySnapshot(targetDate, mapa.latitude, mapa.longitude);
    const planetaryHours = calcPlanetaryHours(targetDate, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    const transits = calcTransitsToNatal(transitChart, natalChart);
    const moonStatus = calcMoonStatus(transitChart, natalChart.angulos.asc.signIndex);

    return {
        dataIso: targetDate.toISOString(),
        natal: natalChart,
        transito: transitChart,
        horasPlanetarias: planetaryHours,
        lua: moonStatus,
        transitosAtivos: transits
    };
}

module.exports = { analyzeToday };