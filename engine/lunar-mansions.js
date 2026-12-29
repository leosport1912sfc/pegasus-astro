/**
 * engine/lunar-mansions.js
 * Catálogo completo das 28 Mansões Lunares Tropicais (Manāzil al-Qamar)
 * Fontes: al-Bīrūnī (Kitāb al-Tafhīm), Ghāyat al-Ḥakīm (Picatrix),
 * Doroteu de Sídon e Ibn Abī al-Rijāl (Kitāb al-Bāriʿ).
 */

const MANSION_SPAN = 360 / 28; // 12°51'25.71"

const LUNAR_MANSIONS = [
    {
        numero: 1,
        nome: "al-Sharaṭān",
        titulo: "Os Dois Sinais",
        faixaTropical: "0°00'–12°51' Áries",
        natureza: "Mista",
        anjo: "Geniel",
        natal: "Carrega um limiar interior: rápida para iniciar, partir e reparar laços rompidos, mas demora a assentar em parcerias duradouras, que pedem paciência amadurecida.",
        sad: "Viagens seguras por terra, reconciliação entre antigos rivais, reparo de laços rompidos e petições contra opressores.",
        nahs: "Destruição, esvaziar lugares, casamentos (segundo Doroteu e Ibn Abī al-Rijāl) e semear discórdia."
    },
    {
        numero: 2,
        nome: "al-Buṭayn",
        titulo: "O Pequeno Ventre",
        faixaTropical: "12°51'–25°43' Áries",
        natureza: "Neutra",
        anjo: "Enediel",
        natal: "Inclinação para investigar o que está oculto, semear com método e lançar alicerces firmes e duradouros antes de buscar frutos rápidos.",
        sad: "Cavar poços e buscar nascentes, encontrar tesouros ocultos, semear grãos e lançar alicerces firmes.",
        nahs: "Obras instáveis, parcerias apressadas sem base material ou que dependam de resultados imediatos."
    },
    {
        numero: 3,
        nome: "al-Thurayyā",
        titulo: "As Plêiades",
        faixaTropical: "25°43' Áries–8°34' Touro",
        natureza: "Saʿd",
        anjo: "Anixiel",
        natal: "Natureza agregadora: calor que atrai pessoas, tece vínculos e sustenta boa companhia; empreendimentos inclinados ao crescimento e laços que perduram.",
        sad: "Segurança no mar, obras de fogo e alquimia, caça, busca do amor, afeto conjugal e acúmulo de riqueza.",
        nahs: "Minar parcerias, fortalecer prisões, dividir aliados e prejudicar rebanhos."
    },
    {
        numero: 4,
        nome: "al-Dabarān",
        titulo: "O Seguidor",
        faixaTropical: "8°34'–21°26' Touro",
        natureza: "Naḥs",
        anjo: "Azariel",
        natal: "Temperamento firme e cauteloso diante de ameaças ocultas; aprende a agir com proteção e prudência, evitando compromissos precipitados.",
        sad: "Descobrir tesouros subterrâneos, afastar serpentes ou animais peçonhentos e neutralizar venenos.",
        nahs: "Negócios, investimentos, casamentos, imóveis, viagens e novas alianças."
    },
    {
        numero: 5,
        nome: "al-Haqʿa",
        titulo: "A Mancha Branca",
        faixaTropical: "21°26' Touro–4°17' Gêmeos",
        natureza: "Saʿd",
        anjo: "Gabriel",
        natal: "Paciência de mestre: aprende sem pressa e retém o que aprende, cuida de quem está sob sua guarda e prefere erguer obras duradouras.",
        sad: "Ensino de artes aos jovens, retorno seguro de viajantes, navegação segura, boa vontade conjugal e firmeza de construções.",
        nahs: "Quebrar amizades, arruinar alianças, sociedades (segundo Doroteu) e obstruir bons conselhos."
    },
    {
        numero: 6,
        nome: "al-Hanʿa",
        titulo: "A Marca",
        faixaTropical: "4°17'–17°09' Gêmeos",
        natureza: "Saʿd",
        anjo: "Dirachiel",
        natal: "Feita para unir: atrai pessoas e faz florescer amizades e parcerias ao redor, precisando dosar esse calor para não se exceder.",
        sad: "Amor entre duas pessoas, casamento, bem-estar de sócios, amizade, caça e semeadura.",
        nahs: "Destruição de cidades ou fortalezas, cercos, vingança contra governantes e devastação de colheitas."
    },
    {
        numero: 7,
        nome: "al-Dhirāʿ",
        titulo: "O Antebraço",
        faixaTropical: "17°09' Gêmeos–0°00' Câncer",
        natureza: "Saʿd",
        anjo: "Scheliel",
        natal: "Alcance de mercador e pacificador: brilha quando ganho e boa vontade andam juntos, oferecendo com uma mão e colhendo com a outra.",
        sad: "Crescimento do comércio e lucros, bênção sobre mercadorias e colheitas, viagens seguras, reconciliação e favor de autoridades.",
        nahs: "Arruinar reputações, derrubar autoridades e desperdiçar bens."
    },
    {
        numero: 8,
        nome: "al-Nathra",
        titulo: "A Fenda / O Berço",
        faixaTropical: "0°00'–12°51' Câncer",
        natureza: "Saʿd",
        anjo: "Amnediel",
        natal: "Acolhe pessoas e limpa o que se corrompeu: calorosa no trato e lúcida para afastar o que não serve.",
        sad: "Amor e amizade, viagens seguras por terra, laços firmes entre aliados e livrar o lar de pragas.",
        nahs: "Maus-tratos a cativos, declínio de domínios e dispersão do patrimônio reunido."
    },
    {
        numero: 9,
        nome: "al-Ṭarf",
        titulo: "O Olhar",
        faixaTropical: "12°51'–25°43' Câncer",
        natureza: "Naḥs",
        anjo: "Barbiel",
        natal: "Natureza vigilante e precavida: percebe ameaças depressa, difícil de ser surpreendida, mais voltada a proteger e conservar do que a expandir.",
        sad: "Defesa contra inimigos, afastar danos, proteger o lar, reforçar portas e fechaduras e vigilância.",
        nahs: "Viagens, semeadura ou colheita, sociedades, destruição e semear inimizade entre aliados."
    },
    {
        numero: 10,
        nome: "al-Jabha",
        titulo: "A Fronte",
        faixaTropical: "25°43' Câncer–8°34' Leão",
        natureza: "Saʿd",
        anjo: "Ardefiel",
        natal: "Presença estabilizadora e soberana: procurada quando é preciso reparar conflitos, mais propensa a pacificar disputas do que iniciá-las.",
        sad: "Fortalecer edifícios e alicerces, amor e benevolência, reconciliação, cura e alívio do parto, boa vontade de aliados e vencer disputas.",
        nahs: "Separação e discórdia, minar autoridades legítimas, romper alianças e prejudicar viajantes ou cativos."
    },
    {
        numero: 11,
        nome: "al-Zubra",
        titulo: "A Juba",
        faixaTropical: "8°34'–21°26' Leão",
        natureza: "Saʿd",
        anjo: "Neciel",
        natal: "Temperamento generoso e libertador: inclinada a desfazer amarras alheias e aliviar o fardo de quem está sobrecarregado.",
        sad: "Viagens marítimas, ganhos comerciais, resgate de cativos, fortalecer construções, ampliar riqueza de aliados e favor de governantes.",
        nahs: "Destruir ou aprisionar adversários, cercar fortalezas e semear discórdia ou doença."
    },
    {
        numero: 12,
        nome: "al-Ṣarfa",
        titulo: "A que Muda",
        faixaTropical: "21°26' Leão–4°17' Virgem",
        natureza: "Saʿd",
        anjo: "Abdizuel",
        natal: "Acumula devagar e com constância: temperamento paciente que respeita o tempo de maturação, persiste quando outros desistem e colhe tarde, mas com firmeza.",
        sad: "Lucros comerciais, fechar transações, colheitas e plantações e bem-estar de aliados e estudiosos.",
        nahs: "Atrasos desnecessários, separação de aliados, ruína de colheitas e viagens por mar arriscadas."
    },
    {
        numero: 13,
        nome: "al-ʿAwwāʾ",
        titulo: "O que Uiva",
        faixaTropical: "4°17'–17°09' Virgem",
        natureza: "Saʿd",
        anjo: "Jazeriel",
        natal: "Pessoa que desperta acolhimento espontâneo: encontra auxílio antes mesmo de pedir e vê seus projetos chegarem ao fim com apoio ao redor.",
        sad: "Crescimento do comércio e riqueza, colheitas, conclusão de obras, libertação de cativos, amor conjugal e favor de pessoas de posição.",
        nahs: "Discórdia, dispersar bens reunidos, fomentar inimizades e desfazer parcerias."
    },
    {
        numero: 14,
        nome: "al-Simāk",
        titulo: "O Desarmado",
        faixaTropical: "17°09' Virgem–0°00' Libra",
        natureza: "Saʿd",
        anjo: "Ergediel",
        natal: "Temperamento reparador: inclinada a reconciliar distanciados e cuidar dos fragilizados; suas empresas criam raízes firmes.",
        sad: "Amor conjugal, cura de enfermos, navegação segura, harmonia entre aliados e começos prósperos.",
        nahs: "Viagens por terra, separar casais e estragar colheitas ou reservas."
    },
    {
        numero: 15,
        nome: "al-Ghafr",
        titulo: "A Cobertura",
        faixaTropical: "0°00'–12°51' Libra",
        natureza: "Mista",
        anjo: "Ataliel",
        natal: "Natureza investigadora: atraída pelo que jaz sob a superfície e hábil em revelar o oculto, devendo vigiar para que a reserva não crie distância com os próximos.",
        sad: "Cavar poços e cisternas, descobrir tesouros e assuntos ocultos, pesquisa e conquistar amizade em silêncio.",
        nahs: "Viagens, casamentos, parcerias (nos tratados clássicos), separar cônjuges e romper alianças."
    },
    {
        numero: 16,
        nome: "al-Zubānā",
        titulo: "As Pinças",
        faixaTropical: "12°51'–25°43' Libra",
        natureza: "Naḥs",
        anjo: "Azeruel",
        natal: "Temperamento bifronte: talento para negociações duras e para cortar laços que aprisionam, mas sob a sombra do atrito que exige autocontrole.",
        sad: "Ganho por comércio lúcido e cauteloso, compra e venda simples e libertação de prisioneiros.",
        nahs: "Viagens, casamentos, semeadura, bloquear empreendimentos, reter salários e discórdia conjugal."
    },
    {
        numero: 17,
        nome: "al-Iklīl",
        titulo: "A Coroa",
        faixaTropical: "25°43' Libra–8°34' Escorpião",
        natureza: "Mista",
        anjo: "Adriel",
        natal: "Ascende por disciplina, não por facilidade: transforma obstáculos em degraus e desenvolve paciência inabalável.",
        sad: "Progresso por moderação, construções sólidas, segurança de marinheiros, amor duradouro, causas legais e petições.",
        nahs: "Aprisionamento, restringir a liberdade alheia e transformar autoridade em rigidez."
    },
    {
        numero: 18,
        nome: "al-Qalb",
        titulo: "O Coração",
        faixaTropical: "8°34'–21°26' Escorpião",
        natureza: "Naḥs",
        anjo: "Egibiel",
        natal: "Coração feroz e leal: lenta para atacar e difícil de conter quando provocada; tem a tarefa de governar o impulso de revanche.",
        sad: "Fortificar edifícios e fortalezas, vitória sobre rivais, baixar febres, planejamento estratégico e juramentos de lealdade.",
        nahs: "Amizades e parcerias novas, conspirações contra governantes e semear discórdia ou guerras."
    },
    {
        numero: 19,
        nome: "al-Shawla",
        titulo: "O Ferrão",
        faixaTropical: "21°26' Escorpião–4°17' Sagitário",
        natureza: "Saʿd",
        anjo: "Amutiel",
        natal: "Golpeia raramente, mas com precisão: guarda o fogo até o instante exato e encerra definitivamente o que decide concluir.",
        sad: "Campanhas estratégicas, caça, aumentar colheitas, alívio do parto e capturar fugitivos.",
        nahs: "Viagens marítimas (risco de naufrágio), desperdício de riquezas, aprisionamento e contendas comunitárias."
    },
    {
        numero: 20,
        nome: "al-Naʿāʾim",
        titulo: "Os Avestruzes",
        faixaTropical: "4°17'–17°09' Sagitário",
        natureza: "Saʿd",
        anjo: "Kyriel",
        natal: "Dom para acalmar o indomável: pessoas hostis ou ariscas serenam em sua presença; converte antigos oponentes em parceiros.",
        sad: "Domar e cuidar de animais, alianças com pessoas difíceis, amizade, diplomacia paciente e retorno rápido de viajantes.",
        nahs: "Semear desacordo entre amigos, prejudicar bens de aliados, quebrar juramentos e libertar cativos."
    },
    {
        numero: 21,
        nome: "al-Balda",
        titulo: "A Cidade",
        faixaTropical: "17°09' Sagitário–0°00' Capricórnio",
        natureza: "Saʿd",
        anjo: "Bethnael",
        natal: "Natureza fundadora: busca espaço aberto para crescer e se realiza erguendo obras do zero, cuidando para não voltar essa força à destruição.",
        sad: "Colheitas e lucros crescentes, reforçar edifícios e alicerces, viagens seguras, fundar assentamentos e conservar bens.",
        nahs: "Casamento (tradição associa a separação), obras de ruína e paralisar projetos ou comércio."
    },
    {
        numero: 22,
        nome: "Saʿd al-Dhābiḥ",
        titulo: "A Fortuna do Sacrificador",
        faixaTropical: "0°00'–12°51' Capricórnio",
        natureza: "Saʿd",
        anjo: "Geliel",
        natal: "Usa a lâmina para libertar: corta de forma limpa o que aprisiona e encerra ciclos penosos, aprendendo que nem todo nó lhe cabe desatar.",
        sad: "Cura e recuperação de enfermos, formar alianças, libertação de confinamentos e opressões e silenciar calúnias.",
        nahs: "Noivados e casamentos (risco de ruptura), semear discórdia e romper laços duradouros."
    },
    {
        numero: 23,
        nome: "Saʿd Bulaʿ",
        titulo: "A Fortuna do que Engole",
        faixaTropical: "12°51'–25°43' Capricórnio",
        natureza: "Mista",
        anjo: "Requiel",
        natal: "Cresce sabendo o que soltar: absorve perdas convertendo-as em ganho e encerra com critério apenas o que se tornou nocivo.",
        sad: "Cura de doenças crônicas, aumento gradual de riqueza, encerrar vínculos nocivos, afastar influências daninhas e libertar cativos.",
        nahs: "Devastação, discórdia e separações conjugais ferinas."
    },
    {
        numero: 24,
        nome: "Saʿd al-Suʿūd",
        titulo: "A Mais Afortunada das Afortunadas",
        faixaTropical: "25°43' Capricórnio–8°34' Aquário",
        natureza: "Saʿd",
        anjo: "Abrinael",
        natal: "Vida iniciada sob mão aberta: começos que criam raízes, pedidos que encontram escuta, aptidão para liderança e confiança.",
        sad: "Ganhos, amor e concórdia conjugal, cura, viagens, crescimento do comércio e rebanhos e petições a autoridades.",
        nahs: "Força destrutiva excessiva, prejudicar bens de aliados e impedir oficiais de cumprir seu ofício."
    },
    {
        numero: 25,
        nome: "Saʿd al-Akhbiya",
        titulo: "A Fortuna das Tendas / do Oculto",
        faixaTropical: "8°34'–21°26' Aquário",
        natureza: "Saʿd",
        anjo: "Aziel",
        natal: "Guardiã de limiares: sente-se à vontade com o que fica fora de vista e cultiva intimidade nos bastidores.",
        sad: "Revelar o oculto, proteger assuntos privados, fundações e reparos de casas duradouras e rapidez de mensageiros e viagens curtas.",
        nahs: "Casamento (divórcio ou curta duração nas fontes), separar amantes e ocultar verdades necessárias."
    },
    {
        numero: 26,
        nome: "al-Fargh al-Awwal",
        titulo: "O Primeiro Vertedouro",
        faixaTropical: "21°26' Aquário–4°17' Peixes",
        natureza: "Mista",
        anjo: "Tagriel",
        natal: "Vocação de unir: paciente na obra lenta de congregar pessoas e recursos dispersos e firme para mantê-los juntos.",
        sad: "Unir partes separadas, reconciliação, erguer edifícios, cura, espalhar boa vontade e proteção de viajantes.",
        nahs: "Separar o unido, instigar discórdia, crueldade com cativos e destruição."
    },
    {
        numero: 27,
        nome: "al-Fargh al-Thānī",
        titulo: "O Segundo Vertedouro",
        faixaTropical: "4°17'–17°09' Peixes",
        natureza: "Saʿd",
        anjo: "Alheniel",
        natal: "Finalizadora nata: brilha na reta final das tarefas, assumindo o que foi deixado pela metade e levando até a conclusão.",
        sad: "Lucros e mercadorias, colheitas, concluir edifícios, unir aliados, cura e terminar obras iniciadas.",
        nahs: "Viagens por mar (perigo a marinheiros), desperdiçar o acumulado, paralisar obras e prolongar cativeiros."
    },
    {
        numero: 28,
        nome: "Baṭn al-Ḥūt / al-Rishāʾ",
        titulo: "O Ventre do Peixe / A Corda",
        faixaTropical: "17°09' Peixes–0°00' Áries",
        natureza: "Saʿd",
        anjo: "Amnixiel",
        natal: "Ata pontas soltas em nós firmes, congrega lealdades dispersas e honra pactos assumidos, com temperamento voltado ao fechamento de ciclos.",
        sad: "Lucros com mercadorias, cura, concórdia conjugal, viagens seguras, selar acordos duradouros e fechar ciclos.",
        nahs: "Aprisionamentos (cativos não se libertam), cercos, prejudicar marinheiros e perda de tesouros."
    }
].map((m, idx) => ({
    ...m,
    inicioDeg: Number((idx * MANSION_SPAN).toFixed(4)),
    fimDeg: Number(((idx + 1) * MANSION_SPAN).toFixed(4))
}));

function norm360(deg) {
    return ((deg % 360) + 360) % 360;
}

/**
 * Retorna a Mansão Lunar correspondente a uma longitude eclíptica tropical (0–360°).
 */
function getLunarMansionByLon(lon) {
    const n = norm360(lon);
    const index = Math.min(27, Math.floor(n / MANSION_SPAN));
    const mansion = LUNAR_MANSIONS[index];
    const grauNaMansao = Number((n - index * MANSION_SPAN).toFixed(2));

    return {
        ...mansion,
        n: mansion.numero,
        nat: mansion.natureza,
        sig: mansion.titulo,
        texto: mansion.natal,
        evitar: mansion.nahs,
        grauNaMansao
    };
}

/**
 * Retorna a Mansão Lunar pelo número (1 a 28).
 */
function getLunarMansionByNumber(num) {
    const idx = Math.max(1, Math.min(28, Number(num) || 1)) - 1;
    const mansion = LUNAR_MANSIONS[idx];
    return {
        ...mansion,
        n: mansion.numero,
        nat: mansion.natureza,
        sig: mansion.titulo,
        texto: mansion.natal,
        evitar: mansion.nahs
    };
}

/* Graus de Poço (al-Ḥufar / Putei — Al-Bīrūnī, Kitāb al-Tafhīm §454) */
const PIT_DEGREES = {
    0: [6, 11, 17, 23, 29],
    1: [5, 12, 18, 24, 25, 26],
    2: [2, 12, 17, 26, 30],
    3: [12, 17, 23, 26, 30],
    4: [6, 13, 15, 22, 23, 28],
    5: [8, 13, 16, 21, 25],
    6: [1, 7, 20, 30],
    7: [9, 10, 17, 22, 23, 27],
    8: [7, 12, 15, 24, 27, 30],
    9: [2, 12, 17, 22, 24, 25],
    10: [4, 13, 17, 20, 29],
    11: [4, 15, 24, 29]
};

function isPitDegree(longitude) {
    const n = norm360(longitude);
    const sign = Math.floor(n / 30);
    const degreeInt = Math.floor(n % 30) + 1;
    return (PIT_DEGREES[sign] || []).includes(degreeInt);
}

function isViaCombusta(moonLon, spicaLon = 203.83) {
    const n = norm360(moonLon);
    return n >= 195 && n <= 225 && Math.abs(n - spicaLon) > 1.0;
}

function formatMansionPurpose(rawPurpose) {
    if (!rawPurpose) return "";
    let clean = String(rawPurpose).trim()
        .replace(/^Mansão de natureza severa\.\s*Na prática moderna,\s*usa-se apenas para\s+/i, "")
        .replace(/^Tradicionalmente desfavorável para inícios\.\s*Útil exclusivamente para\s+/i, "")
        .replace(/^Situada na Via Combusta;\s*evite para novos começos\.\s*Serve para\s+/i, "")
        .replace(/^Combina proteção e vitória com concórdia\.\s*Excelente para\s+/i, "")
        .replace(/\.\s*O Picatrix recomenda.*$/i, "")
        .replace(/\.$/, "")
        .trim();

    const prefixes = [
        /^clássico absoluto do Picatrix\s*(?:\([^)]*\))?\s*para\s+/i,
        /^clássico do Picatrix\s*(?:\([^)]*\))?\s*para\s+/i,
        /^mansão benéfica de destaque no Picatrix para\s+/i,
        /^uma das mansões mais versáteis do Picatrix para\s+/i,
        /^considerada a mais auspiciosa das 28 mansões para\s+/i,
        /^tradicionalmente usada para\s+/i,
        /^muito valorizada para\s+/i,
        /^muito benéfica para\s+/i,
        /^muito favorável para\s+/i,
        /^benéfica para\s+/i,
        /^favorável para\s+/i,
        /^excelente para\s+/i,
        /^indicada para\s+/i,
        /^voltada para\s+/i,
        /^propícia para\s+/i,
        /^ótima para\s+/i,
        /^ideal para\s+/i,
        /^forte para\s+/i,
        /^útil para\s+/i,
        /^associada à força de [^:]+:\s*confere\s+/i,
        /^ligada à estrela [^,]+,\s*/i,
        /^encerra o ciclo lunar com\s+(?:energia de\s+)?/i,
        /^ajuda a\s+/i,
        /^favorece\s+/i
    ];
    for (const rx of prefixes) {
        clean = clean.replace(rx, "").trim();
    }

    const conjToInf = [
        [/^fortalece\b/i, "fortalecer"],
        [/^equilibra\b/i, "equilibrar"],
        [/^protege\b/i, "proteger"],
        [/^harmoniza\b/i, "harmonizar"],
        [/^desperta\b/i, "despertar"],
        [/^atrai\b/i, "atrair"],
        [/^abre\b/i, "abrir"],
        [/^cria\b/i, "criar"]
    ];
    for (const [rx, rep] of conjToInf) {
        if (rx.test(clean)) {
            clean = clean.replace(rx, rep);
            break;
        }
    }

    clean = clean.trim().replace(/\.$/, "");
    return clean ? clean.charAt(0).toLowerCase() + clean.slice(1) : "";
}

module.exports = {
    MANSION_SPAN,
    LUNAR_MANSIONS,
    PIT_DEGREES,
    getLunarMansionByLon,
    getLunarMansionByNumber,
    isPitDegree,
    isViaCombusta,
    formatMansionPurpose
};