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
    calcAngles,
    calcMeanNodes,
    isDiurnalChart,
    findExactAngleCrossing
} = require("./ephemeris");
const { analyzeTraditionalChart, SIGNS, isAboveHorizon } = require("./traditional");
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

const PTOLEMAIC_ASPECTS = [
    { angle: 0, nome: "Conjunção", glyph: "☌", arabe: "al-Qirān", natureza: "foco", desc: "Os planetas unem-se em al-Qirān, concentrando suas naturezas em um único ponto de destaque imediato." },
    { angle: 60, nome: "Sextil", glyph: "∗", arabe: "al-Tasdīs", natureza: "benéfico", desc: "Os planetas formam al-Tasdīs, o favorável sextil de 60°, um aspecto de oportunidade que requer esforço suave e deliberado para gerar frutos." },
    { angle: 90, nome: "Quadratura", glyph: "□", arabe: "al-Tarbīʿ", natureza: "tensão", desc: "Os planetas formam al-Tarbīʿ, a quadratura de 90°, criando fricção direta, obstáculos e exigência de firmeza e prudência." },
    { angle: 120, nome: "Trígono", glyph: "△", arabe: "al-Tathlīth", natureza: "benéfico", desc: "Os planetas formam al-Tathlīth, o trígono de 120° entre signos da mesma triplicidade, trazendo fluidez, apoio e harmonia." },
    { angle: 180, nome: "Oposição", glyph: "☍", arabe: "al-Muqābala", natureza: "tensão", desc: "Os planetas se enfrentam em al-Muqābala, a oposição de 180°, pedindo equilíbrio entre demandas contrárias e clareza nos limites." }
];

const ASPECTS = [
    ...PTOLEMAIC_ASPECTS,
    { angle: 30, nome: "Semissextil", glyph: "⚺", arabe: "al-Inṣirāf (30°)", natureza: "neutro", desc: "Os planetas formam um semissextil de 30° entre signos adjacentes que não compartilham elemento nem modalidade, gerando ajuste sutil sem testemunho clássico pleno." },
    { angle: 150, nome: "Quincúncio", glyph: "⚻", arabe: "al-Sāqiṭ (150°)", natureza: "neutro", desc: "Os planetas formam um quincúncio de 150° que vincula signos sem elemento nem modalidade em comum e sem relação clássica por signo, pedindo adaptação silenciosa." }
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

const PLANET_IN_HOUSE_CUSTOM = {
    Sol: {
        1: "O Sol ilumina diretamente o Ascendente, elevando vitalidade, presença pessoal, coragem e clareza para tomar iniciativas.",
        4: "O Sol aquece a casa das raízes e do lar, destacando assuntos familiares, patrimônio imóvel e organização da base privada.",
        6: "O Sol ativa o serviço diário e a saúde, favorecendo disciplina no trabalho e atenção consciente ao corpo.",
        7: "O Sol ilumina parcerias e acordos abertos, trazendo clareza em relacionamentos e negociações importantes.",
        8: "O Sol entra na casa das transformações e recursos compartilhados: vêm à tona temas de finanças conjuntas, dívidas, heranças ou segredos.",
        10: "O Sol atinge o ápice da carreira e da reputação pública, favorecendo reconhecimento, liderança e contato com autoridades."
    },
    Lua: {
        1: "A Lua na primeira casa aguça a sensibilidade física e emocional, favorecendo sintonia pessoal e receptividade.",
        4: "A Lua regressa à casa do lar e da família, fortalecendo acolhimento doméstico, raízes e cuidado com os próximos.",
        5: "A Lua na quinta casa estimula afeto, prazeres simples, criatividade espontânea e proximidade com quem se ama.",
        7: "A Lua na sétima fortalece o trato com parceiros, cônjuge e alianças, intensificando a conexão emocional nas relações.",
        8: "Afloram emoções profundas e assuntos ocultos; a Lua aqui traz intuição aguçada sobre recursos compartilhados, heranças e transições.",
        10: "A Lua ilumina a visibilidade pública e o ofício, movimentando demandas profissionais e trato com o público."
    },
    Mercúrio: {
        1: "Mercúrio no Ascendente acelera o raciocínio, a escrita e a expressão verbal, ótimo para estudos e comunicações.",
        3: "Mercúrio na casa da comunicação favorece mensagens, contratos cotidianos, deslocamentos curtos e aprendizado técnico.",
        6: "Mercúrio organiza a rotina de trabalho, planilhas, documentação e resolução minuciosa de pendências práticas.",
        8: "A mente investiga assuntos reservados e finanças conjuntas; favorece pesquisa profunda, auditoria e revisão de acordos.",
        10: "Mercúrio na décima coloca palavras, documentos e estratégia intelectual no centro da vida profissional."
    },
    Vênus: {
        2: "Vênus na casa dos bens favorece ganhos, compras de bom gosto e melhora na circulação financeira.",
        4: "Vênus harmoniza o ambiente doméstico, embelezando o lar e trazendo concórdia ao convívio familiar.",
        5: "Vênus em sua casa de júbilo favorece encontros românticos, alegria, artes e expressões afetivas espontâneas.",
        7: "Vênus na sétima fortalece todos os assuntos ligados a parcerias, casamento, amizade e uniões harmoniosas.",
        10: "Vênus eleva a simpatia pública, diplomacia no trabalho e reconhecimento por meio de boas alianças."
    },
    Marte: {
        1: "Marte no Ascendente traz vigor físico, iniciativa direta e coragem, pedindo moderação contra pressa ou irritação.",
        5: "Marte dinamiza a criatividade, o esporte competitivo e a paixão, mas pede cautela para canalizar o ímpeto sem atritos em romances ou lazer.",
        6: "Marte em sua casa de júbilo fortalece a execução firme de tarefas difíceis e a defesa contra obstáculos na rotina.",
        7: "Marte na sétima pede diplomacia em parcerias e contratos para evitar disputas diretas desnecessárias.",
        10: "Marte impulsiona ambição e trabalho intenso na carreira, exigindo estratégia para evitar atritos com superiores."
    },
    Júpiter: {
        1: "Júpiter no Ascendente traz proteção, confiança, expansão pessoal e abertura de oportunidades.",
        2: "Júpiter amplia a prosperidade material, favorecendo ganhos estáveis e organização patrimonial.",
        4: "Júpiter abençoa a casa do lar, da família e dos imóveis, trazendo proteção às raízes e crescimento nas fundações.",
        9: "Júpiter em casa de sabedoria superior favorece estudos elevados, justiça, fé, viagens longas e clareza filosófica.",
        10: "Júpiter na décima eleva a reputação, o mérito profissional e o apoio de pessoas influentes.",
        11: "Júpiter em sua casa de júbilo fortalece amizades leais, redes de apoio e realização de metas de longo prazo."
    },
    Saturno: {
        4: "Saturno na quarta casa pede responsabilidade com o lar, imóveis e compromissos familiares duradouros.",
        6: "Saturno cobra disciplina no trabalho diário, organização paciente e atenção preventiva à saúde.",
        10: "Saturno na décima consolida autoridade por meio do esforço constante, pedindo rigor com prazos e deveres.",
        12: "Saturno em sua casa de júbilo atua nos bastidores, pedindo recolhimento estratégico, paciência silenciosa e revisão de estruturas antes de agir."
    }
};

function getPlanetInHouseReading(planeta, casa) {
    const custom = PLANET_IN_HOUSE_CUSTOM[planeta]?.[casa];
    if (custom) return custom;
    return `${planeta} transita pela sua Casa ${casa}ª natal e ${TRANSIT_HOUSE_GUIDE[casa]}`;
}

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

const FIXED_STAR_DETAILS = {
    Algol: { pedra: "Diamante", planta: "Eléboro negro", buscar: "proteção em crises severas, firmeza diante de adversários", evitar: "impulsividade, provocações, riscos desnecessários" },
    "Alcíone (Plêiades)": { pedra: "Cristal de rocha", planta: "Funcho (erva-doce)", buscar: "percepção sutil, artes, revelação do oculto", evitar: "melancolia excessiva, esforço visual prolongado" },
    Aldebarã: { pedra: "Rubi", planta: "Cardo-mariano", buscar: "honra, eloquência, liderança com integridade", evitar: "atalhos antiéticos, impaciência" },
    Capella: { pedra: "Safira", planta: "Marroio e menta", buscar: "estudos elevados, honras públicas, curiosidade intelectual", evitar: "dispersão, excesso de compromissos" },
    Sírius: { pedra: "Berilo", planta: "Zimbro e artemísia", buscar: "fama legítima, alianças fiéis, proteção e grande fortuna", evitar: "arrogância, conflitos de ego" },
    Prócion: { pedra: "Ágata", planta: "Calêndula", buscar: "iniciativa rápida, agilidade mental, novas oportunidades", evitar: "pressa sem planejamento de longo prazo" },
    Regulus: { pedra: "Granada", planta: "Celidônia e artemísia", buscar: "realeza, liderança, favor de autoridades, magnanimidade", evitar: "vingança, orgulho rígido, disputas mesquinhas" },
    Alkaid: { pedra: "Magnetita", planta: "Artemísia", buscar: "resiliência em travessias, vigilância estratégica e proteção", evitar: "exposição imprudente em mudanças bruscas" },
    Spica: { pedra: "Esmeralda", planta: "Sálvia e trevo", buscar: "riqueza, artes, escrita, proteção e colheitas prósperas", evitar: "desleixo com detalhes práticos" },
    Arcturus: { pedra: "Jaspe", planta: "Tanchagem", buscar: "justiça, viagens, liderança firme e prosperidade", evitar: "teimosia, atritos diretos desnecessários" },
    Alphecca: { pedra: "Topázio", planta: "Alecrim", buscar: "poesia, artes, concórdia afetiva e reconhecimento social", evitar: "dependência emocional ou passividade" },
    Antares: { pedra: "Ametista", planta: "Aristoloquia", buscar: "estratégia marcial, coragem, superação de obstáculos", evitar: "pacificação ingênua, ações impulsivas" },
    Vega: { pedra: "Crisólita", planta: "Segurelha", buscar: "inspiração artística, música, carisma e generosidade", evitar: "idealismo desconectado da prática" },
    "Vega (Wega)": { pedra: "Crisólita", planta: "Segurelha", buscar: "inspiração artística, música, carisma e generosidade", evitar: "idealismo desconectado da prática" },
    Altair: { pedra: "Ágata", planta: "Louro", buscar: "audácia, ascensão rápida, coragem empreendedora", evitar: "imprudência e exposição sem preparo" },
    Fomalhaut: { pedra: "Topázio", planta: "Sálvia", buscar: "propósitos nobres, renome artístico ou espiritual", evitar: "ilusões ou promessas vagas" },
    Achernar: { pedra: "Safira", planta: "Louro", buscar: "filosofia, honras públicas, conduta reta e sabedoria", evitar: "dogmatismo ou precipitação" },
    "Deneb Algedi": { pedra: "Calcedônia", planta: "Manjerona", buscar: "justiça, contratos sólidos, imóveis e estruturas duradouras", evitar: "rigidez excessiva nas relações" }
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

function refineTimestamp(startMs, endMs, predicate) {
    let lo = startMs;
    let hi = endMs;
    for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        if (predicate(mid)) hi = mid;
        else lo = mid;
    }
    return new Date((lo + hi) / 2);
}

function getNatalWeekdayAngel(mapa) {
    const horaRaw = mapa.horaNascimento && mapa.horaNascimento.trim() ? mapa.horaNascimento.trim() : "12:00:00";
    const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;
    const fuso = mapa.fusoHorario || "-03:00";
    const dt = new Date(`${mapa.dataNascimento}T${hora}${fuso}`);
    const offsetMin = parseOffsetMin(fuso);
    const local = new Date(dt.getTime() + offsetMin * 60000);
    const ruler = DAY_RULERS[local.getUTCDay()];
    return { planeta: ruler, ...(PLANET_ANGELS[ruler] || PLANET_ANGELS.Sol) };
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
    currentHour.minutosRestantes = Math.max(0, Math.round((currentHour.endMs - targetDate.getTime()) / 60000));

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

            let bestMatch = null;
            for (const asp of ASPECTS) {
                const orb = Math.abs(diff - asp.angle);
                if (orb <= maxOrb && (!bestMatch || orb < bestMatch.orb)) {
                    bestMatch = { asp, orb };
                }
            }

            if (bestMatch) {
                const { asp, orb } = bestMatch;
                const futureDiff = angularDiff(tp.lon + tp.speed * (0.5 / 24), np.lon);
                const applying = Math.abs(futureDiff - asp.angle) < orb;
                const guia = TRANSIT_PLANET_GUIDANCE[tp.nome];
                const isMinorAsp = asp.angle === 30 || asp.angle === 150;
                const isSlowPlanet = ["Saturno", "Júpiter"].includes(tp.nome);
                const relevancia = isMinorAsp
                    ? "Sutil (Aspecto Menor 30°/150° — ajuste de fundo)"
                    : (orb <= 1.0 || isSlowPlanet)
                        ? "Alta (Trânsito Prioritário / Partil ou Planeta Lento)"
                        : "Média (Trânsito Ativo de Ritmo Diário)";
                const natalPapelMap = {
                    Sol: "seu propósito central, vitalidade e reconhecimento",
                    Lua: "seu ritmo emocional, rotina e segurança cotidiana",
                    Mercúrio: "seu raciocínio, comunicação, estudos e acordos",
                    Vênus: "seus afetos, parcerias, concórdia e finanças",
                    Marte: "sua iniciativa executiva, coragem e defesa de limites",
                    Júpiter: "sua expansão, visão ética, proteção e oportunidades",
                    Saturno: "sua disciplina estrutural, responsabilidades e metas de longo prazo"
                };
                const natalPapel = natalPapelMap[np.nome] || `os assuntos de ${np.nome}`;
                const faseTxt = applying ? "Em aplicação (ganhando força até a exatidão)" : "Em separação (dissipando-se gradualmente)";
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
                    aspectoDesc: asp.desc,
                    natureza: asp.natureza,
                    orb: Number(orb.toFixed(2)),
                    partil: orb <= 1.0,
                    applying,
                    relevancia,
                    descricao: `${tp.nome} (${tp.arabe}) em trânsito forma ${asp.nome.toLowerCase()} (${asp.arabe}) com seu ${np.nome} natal na Casa ${np.house}, ativando ${natalPapel}. ${asp.desc} ${faseTxt}.`,
                    favorece: guia.fav,
                    evitar: guia.evitar
                });
            }
        }
    }

    return active.sort((a, b) => a.orb - b.orb);
}

function calcMoonStatus(transitChart, natalAscSignIndex, targetDate, offsetMin) {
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
    const alMuhaq = elongation >= 345;

    const degLeftInSign = 30 - moon.degInSign;
    let hasApplyingAspectInSign = false;
    for (const other of Object.values(transitChart.planetas)) {
        if (other.nome === "Lua") continue;
        for (const asp of PTOLEMAIC_ASPECTS) {
            for (const dir of [-1, 1]) {
                const targetLon = norm360(other.lon + dir * asp.angle);
                const forward = norm360(targetLon - moon.lon);
                if (forward > 0.01 && forward <= degLeftInSign) {
                    hasApplyingAspectInSign = true;
                }
            }
        }
    }

    const foraDeCurso = !hasApplyingAspectInSign;
    let foraDeCursoDesde = null;
    let foraDeCursoAte = null;

    if (foraDeCurso && targetDate) {
        const curSign = moon.signIndex;
        const startMs = targetDate.getTime();

        const maxMs = startMs + 60 * 3600000;
        let stepMs = startMs;
        while (stepMs < maxMs) {
            const nextMs = stepMs + 2 * 3600000;
            const sNext = Math.floor(getPlanetLon("Moon", Astronomy.MakeTime(new Date(nextMs))) / 30);
            if (sNext !== curSign) {
                const exactEnd = refineTimestamp(stepMs, nextMs, (ms) => {
                    return Math.floor(getPlanetLon("Moon", Astronomy.MakeTime(new Date(ms))) / 30) !== curSign;
                });
                foraDeCursoAte = fmtLocalHHMM(exactEnd, offsetMin);
                break;
            }
            stepMs = nextMs;
        }

        const otherBodies = [
            ["Sol", "Sun"], ["Mercúrio", "Mercury"], ["Vênus", "Venus"],
            ["Marte", "Mars"], ["Júpiter", "Jupiter"], ["Saturno", "Saturn"]
        ];
        const hasApplyingAt = (ms) => {
            const tm = Astronomy.MakeTime(new Date(ms));
            const mLon = getPlanetLon("Moon", tm);
            if (Math.floor(mLon / 30) !== curSign) return true;
            const left = 30 - (mLon % 30);
            for (const [, body] of otherBodies) {
                const oLon = getPlanetLon(body, tm);
                for (const asp of PTOLEMAIC_ASPECTS) {
                    for (const dir of [-1, 1]) {
                        const targetLon = norm360(oLon + dir * asp.angle);
                        const fwd = norm360(targetLon - mLon);
                        if (fwd > 0.01 && fwd <= left) return true;
                    }
                }
            }
            return false;
        };

        let backMs = startMs;
        const minMs = startMs - 48 * 3600000;
        while (backMs > minMs) {
            const prevMs = backMs - 2 * 3600000;
            if (hasApplyingAt(prevMs)) {
                const exactStart = refineTimestamp(prevMs, backMs, (ms) => !hasApplyingAt(ms));
                foraDeCursoDesde = fmtLocalHHMM(exactStart, offsetMin);
                break;
            }
            backMs = prevMs;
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

    const alertaSigno = moon.dignidades.some((d) => d.includes("Queda") || d.includes("Exílio"))
        ? `Lua debilitada em ${moon.signo}: emoções mais intensas ou rígidas; evite decisões impulsivas sob desgaste emocional.`
        : null;

    return {
        fase,
        elongacao: Number(elongation.toFixed(1)),
        casaIluminada,
        temaCasa: TRANSIT_HOUSE_GUIDE[casaIluminada],
        signo: moon.signo,
        formatado: moon.formatado,
        viaCombusta,
        alMuhaq,
        foraDeCurso,
        foraDeCursoDesde,
        foraDeCursoAte,
        guiaFase,
        alertaSigno,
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
    const prevLons = {};
    const prevSpeeds = {};

    const t0 = Astronomy.MakeTime(new Date(startMs));
    for (const [nome, body] of bodies) {
        prevLons[nome] = getPlanetLon(body, t0);
        prevSpeeds[nome] = getPlanetSpeed(body, new Date(startMs));
    }

    for (let h = 4; h <= 7 * 24; h += 4) {
        const prevMs = startMs + (h - 4) * 3600000;
        const curMs = startMs + h * 3600000;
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
                events.push({
                    ms: exactDt.getTime(),
                    tipo: "INGRESSO",
                    titulo: `${nome} entra em ${SIGNS[curSign].nome}`,
                    data: `${fmtLocalDateBR(exactDt, offsetMin)} · ${fmtLocalHHMM(exactDt, offsetMin)}`
                });
            }
            if (nome !== "Sol" && nome !== "Lua" && prevSpeeds[nome] * spd < 0) {
                const isRetro = spd < 0;
                const exactDt = refineTimestamp(prevMs, curMs, (ms) => {
                    const s = getPlanetSpeed(body, new Date(ms));
                    return isRetro ? s < 0 : s >= 0;
                });
                events.push({
                    ms: exactDt.getTime(),
                    tipo: "ESTAÇÃO",
                    titulo: `${nome} entra em estação ${isRetro ? "retrógrada (Rājiʿ)" : "direta"}`,
                    data: `${fmtLocalDateBR(exactDt, offsetMin)} · ${fmtLocalHHMM(exactDt, offsetMin)}`
                });
            }
            prevLons[nome] = lon;
            prevSpeeds[nome] = spd;
        }
    }

    for (const [phaseDeg, phaseLabel] of [[0, "Lua Nova"], [180, "Lua Cheia"]]) {
        const hit = Astronomy.SearchMoonPhase(phaseDeg, Astronomy.MakeTime(targetDate), 8);
        if (hit && hit.date.getTime() <= startMs + 7.5 * 86400000) {
            const mLon = getPlanetLon("Moon", hit);
            const sName = SIGNS[Math.floor(mLon / 30)].nome;
            events.push({
                ms: hit.date.getTime(),
                tipo: "FASE LUNAR",
                titulo: `${phaseLabel} em ${sName}`,
                data: `${fmtLocalDateBR(hit.date, offsetMin)} · ${fmtLocalHHMM(hit.date, offsetMin)}`
            });
        }
    }

    return events.sort((a, b) => a.ms - b.ms).slice(0, 14);
}

function analyzeToday(mapa, targetDateIso, options = {}) {
    const targetDate = targetDateIso ? new Date(targetDateIso) : new Date();
    const offsetMin = parseOffsetMin(mapa.fusoHorario);
    const natalRaw = calculateChartPositions(mapa);
    const natalChart = analyzeTraditionalChart(natalRaw, { seitaModo: mapa.seitaModo, sexo: mapa.sexo });

    const transitChart = getSkySnapshot(targetDate, mapa.latitude, mapa.longitude);
    const planetaryHours = calcPlanetaryHours(targetDate, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    const transits = calcTransitsToNatal(transitChart, natalChart);
    const moonStatus = calcMoonStatus(
        transitChart,
        natalChart.angulos.asc.signIndex,
        options.lightweight ? null : targetDate,
        offsetMin
    );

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

    // 2. Recepções e Remediações Planetárias no céu de hoje (apenas aspectos ptolemaicos)
    const skyList = Object.values(transitChart.planetas);
    const recepcoesDia = [];
    for (let i = 0; i < skyList.length; i++) {
        for (let j = i + 1; j < skyList.length; j++) {
            const p1 = skyList[i], p2 = skyList[j];
            const diff = angularDiff(p1.lon, p2.lon);
            const hitAsp = PTOLEMAIC_ASPECTS.find((a) => Math.abs(diff - a.angle) <= 5.5);
            if (!hitAsp) continue;
            const r1 = SIGNS[p1.signIndex].regente === p2.nome;
            const r2 = SIGNS[p2.signIndex].regente === p1.nome;
            if (r1 || r2) {
                recepcoesDia.push({
                    tipo: "Recepção Planetária",
                    titulo: `${p1.nome} ${hitAsp.nome.toLowerCase()} ${p2.nome} (${Math.abs(diff - hitAsp.angle).toFixed(1)}°)`,
                    texto: r1 && r2
                        ? `Recepção mútua entre ${p1.nome} e ${p2.nome}: cooperam com alto grau de concordância.`
                        : `${r1 ? p2.nome : p1.nome} recebe ${r1 ? p1.nome : p2.nome} em seu domicílio, suavizando atritos.`
                });
            } else if (
                (["Júpiter", "Vênus"].includes(p1.nome) && ["Marte", "Saturno"].includes(p2.nome) && [60, 120].includes(hitAsp.angle))
                || (["Júpiter", "Vênus"].includes(p2.nome) && ["Marte", "Saturno"].includes(p1.nome) && [60, 120].includes(hitAsp.angle))
            ) {
                const ben = ["Júpiter", "Vênus"].includes(p1.nome) ? p1.nome : p2.nome;
                const mal = ben === p1.nome ? p2.nome : p1.nome;
                recepcoesDia.push({
                    tipo: "Remediação Planetária",
                    titulo: `${ben} ${hitAsp.nome.toLowerCase()} ${mal} (${Math.abs(diff - hitAsp.angle).toFixed(1)}°)`,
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
            texto: getPlanetInHouseReading(p.nome, casaNatal)
        };
    });

    // 4. Ativação das Partes Árabes Natais hoje (e próximos 10 dias)
    const ativacaoPartes = [];
    for (const pt of natalChart.partes) {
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

    let proximaParteSemana = null;
    const proximasPartes10Dias = [];
    const seenPartKeys = new Set();
    const startMsParts = targetDate.getTime();
    for (let h = 3; h <= 10 * 24; h += 3) {
        const dt = new Date(startMsParts + h * 3600000);
        const mLon = getPlanetLon("Moon", Astronomy.MakeTime(dt));
        for (const pt of natalChart.partes) {
            if (angularDiff(mLon, pt.lon) <= 2.2 && !seenPartKeys.has(pt.nome)) {
                seenPartKeys.add(pt.nome);
                const item = {
                    parte: pt.nome,
                    data: `${fmtLocalDateBR(dt, offsetMin)} · ${fmtLocalHHMM(dt, offsetMin)}`,
                    texto: `A Lua encontra sua Parte de ${pt.nome} natal (${pt.formatado}) em ${fmtLocalDateBR(dt, offsetMin)} às ${fmtLocalHHMM(dt, offsetMin)}.`
                };
                proximasPartes10Dias.push(item);
                if (!proximaParteSemana) proximaParteSemana = item;
            }
        }
    }

    // 5. Almuten Natal Hoje (com horas planetárias + trânsitos ptolemaicos ativos sobre o Almuten natal)
    const almNome = natalChart.almuten.vencedor;
    const almHoje = transitChart.planetas[almNome];
    const almHorasHoje = planetaryHours.hours
        .filter((hr) => hr.planeta === almNome)
        .map((hr) => `${hr.inicio}–${hr.fim} (${hr.periodo})`);
    const almCasaHoje = ((almHoje.signIndex - natalAscIdx + 12) % 12) + 1;
    const almTransitos = transits
        .filter((t) => t.natal === almNome && t.natureza !== "neutro")
        .map((t) => `${t.transito} ${t.glyph} ${t.aspecto} ${almNome} natal (${t.orb}° · ${t.applying ? "aplic." : "separ."})`);

    const almutenHoje = {
        planeta: almNome,
        arabe: almHoje.arabe,
        posicaoHoje: almHoje.formatado,
        casaNatalHoje: almCasaHoje,
        dignidades: almHoje.dignidades.join(", "),
        retrograde: almHoje.retrograde,
        solarCondition: almHoje.solarCondition,
        horasHoje: almHorasHoje,
        transitos: almTransitos,
        resumo: `Seu Almuten natal (${almNome}) transita hoje em ${almHoje.formatado} (${almHoje.dignidades.join(", ")}), ativando a sua Casa ${almCasaHoje}ª natal.${almTransitos.length ? ` Trânsitos ativos sobre seu ${almNome} natal: ${almTransitos.slice(0, 3).join("; ")}.` : " Nenhum aspecto maior pressiona diretamente seu regente natal hoje."}`
    };

    // 6. Graus Nobres (Darajat al-Sharaf — ativo dentro de ≤ 3° no mesmo signo)
    const grausNobres = skyList.map((p) => {
        const ref = SHARAF_DEGREES[p.nome];
        const dist = Number(angularDiff(p.lon, ref.lon).toFixed(1));
        const ativo = p.signo === ref.signo && dist <= 3.0;
        return {
            planeta: p.nome, arabe: p.arabe, signoAtual: p.signo,
            signoSharaf: ref.signo, grauSharaf: ref.grau,
            distancia: dist, proximo: ativo, ativo, texto: ref.texto
        };
    }).sort((a, b) => a.distancia - b.distancia);

    // 7. Estrelas Fixas Ativas Hoje (enriquecidas para ficha clicável)
    const estrelasFixasHoje = findDailyFixedStarContacts(transitChart, targetDate.toISOString()).map((ef) => {
        const extra = FIXED_STAR_DETAILS[ef.estrela] || {
            pedra: "Quartzo / gema afim à natureza planetária",
            planta: "Erva tradicional correspondente à natureza da estrela",
            buscar: "alinhar ações à virtude principal desta estrela",
            evitar: "excessos ligados à sua natureza planetária"
        };
        return { ...ef, ...extra };
    });

    const verticeDiario = calcDailyVertexCrossings(targetDate, natalChart, mapa);
    const semanaPelaFrente = calcWeekAheadEvents(targetDate, mapa);

    // 7B. O que ocorre hoje (linha do tempo das próximas 24h)
    const eventosHoje = [];
    for (const t of transits) {
        if (t.natureza !== "neutro" && t.orb <= 1.2) {
            const tpSpeed = transitChart.planetas[t.transito]?.speed || 0;
            let horarioExato = t.partil ? "Partil hoje" : "Ativo hoje";
            if (Math.abs(tpSpeed) > 0.05) {
                const horasAteExato = (t.orb / Math.abs(tpSpeed)) * 24;
                if (horasAteExato <= 18) {
                    const signDir = t.applying ? 1 : -1;
                    const dtExato = new Date(targetDate.getTime() + signDir * horasAteExato * 3600000);
                    horarioExato = `Exato hoje às ${fmtLocalHHMM(dtExato, offsetMin)}`;
                }
            }
            eventosHoje.push({
                tipo: "ASPECTO",
                titulo: `${t.transito} ${t.glyph || ""} ${t.aspecto} ${t.natal} natal`,
                detalhe: `${horarioExato} · orbe ${t.orb}° (${t.applying ? "em aplicação" : "em separação"}).`,
                transitIdx: transits.indexOf(t)
            });
        }
    }
    if (moonStatus.foraDeCurso) {
        eventosHoje.push({
            tipo: "LUA",
            titulo: "Lua Fora de Curso (Khāliyah al-Masīr)",
            detalhe: `A Lua não completa outro aspecto clássico antes de mudar de signo${moonStatus.foraDeCursoAte ? ` às ${moonStatus.foraDeCursoAte}` : ""} — pausa tradicional para revisar e evitar grandes inícios.`
        });
    }
    const hojeDataBR = fmtLocalDateBR(targetDate, offsetMin);
    for (const ev of semanaPelaFrente) {
        if (ev.data.startsWith(hojeDataBR)) {
            eventosHoje.push({
                tipo: ev.tipo,
                titulo: ev.titulo,
                detalhe: `Ocorre hoje (${ev.data.split(" · ")[1] || "ao longo do dia"}).`
            });
        }
    }

    // 8. Áreas da Vida (alinhadas ao app: regentes exclusivos, casas natais atuais, todos os 7 aspectos e pontuação normalizada)
    const LIFE_AREAS = [
        {
            id: "riqueza", nome: "Riqueza", arabe: "al-Māl",
            planetas: ["Júpiter", "Vênus"], casas: [2, 8],
            fundamento: "Na tradição árabe (Abū Maʿshar), a Casa 2 governa os bens próprios e o sustento direto, enquanto a Casa 8 rege recursos compartilhados e finanças de terceiros, sob os significadores naturais Júpiter e Vênus.",
            sug: {
                Favorável: "Os assuntos de Riqueza são favorecidos hoje. Bom momento para organizar finanças, negociar valores, cobrar pendências e estruturar ganhos.",
                Neutro: "Os assuntos financeiros seguem em ritmo estável hoje. Mantenha a gestão rotineira e evite riscos fora do planejado.",
                Precaução: "Aja com prudência em finanças hoje. Evite gastos impulsivos, empréstimos arriscados ou assinaturas financeiras apressadas."
            }
        },
        {
            id: "amor", nome: "Amor", arabe: "al-Ḥubb",
            planetas: ["Vênus", "Lua"], casas: [5, 7],
            fundamento: "A Casa 7 rege o casamento e as parcerias duradouras e a Casa 5 rege o afeto e o romance, governados naturalmente por Vênus e pela Lua.",
            sug: {
                Favorável: "Os assuntos de Amor são favorecidos hoje. Propício para conversas sinceras, encontros, conciliações e gestos de apreço.",
                Neutro: "Os vínculos seguem em tom equilibrado hoje. Cultive leveza e diálogo objetivo, sem forçar definições apressadas.",
                Precaução: "Modere cobranças e suscetibilidades nos relacionamentos hoje. Prefira ouvir com serenidade antes de reagir."
            }
        },
        {
            id: "carreira", nome: "Carreira", arabe: "al-ʿAmal",
            planetas: ["Sol", "Saturno", "Mercúrio"], casas: [10, 6],
            fundamento: "A Casa 10 representa o ofício, a honra pública e a autoridade, enquanto a Casa 6 rege o serviço diário e a execução técnica — domínios clássicos do Sol, Saturno e Mercúrio.",
            sug: {
                Favorável: "Os assuntos profissionais recebem apoio hoje. Avance em entregas importantes, apresente ideias a superiores e formalize metas.",
                Neutro: "Os assuntos profissionais seguem em cadência regular hoje; concentre-se nas tarefas de rotina e na organização técnica.",
                Precaução: "Conduza questões de trabalho com método e diplomacia hoje. Revise documentos e evite atritos com autoridades ou prazos apertados."
            }
        },
        {
            id: "saude", nome: "Saúde", arabe: "al-Ṣiḥḥa",
            planetas: ["Marte", "Sol"], casas: [1, 6],
            fundamento: "Segundo Al-Bīrūnī, a Casa 1 governa o corpo físico e a vitalidade geral, enquanto a Casa 6 indica indisposições e cuidados rotineiros, com o Sol sustentando o calor vital e Marte regendo o vigor físico.",
            sug: {
                Favorável: "Boa disposição física hoje. Aproveite para praticar exercícios, fortalecer hábitos saudáveis e renovar a vitalidade.",
                Neutro: "Preserve o ritmo regular de sono, hidratação e pausas ao longo do expediente.",
                Precaução: "Aja com cautela em assuntos de Saúde. Evite sobrecarga física, estresse desnecessário e excessos; priorize descanso reparador."
            }
        },
        {
            id: "familia", nome: "Família", arabe: "al-Usra",
            planetas: ["Lua"], casas: [4, 5],
            fundamento: "A Casa 4 rege o lar, as raízes, os pais e o patrimônio doméstico, e a Casa 5 representa os filhos e a continuidade familiar, ambos tradicionalmente ligados à Lua.",
            sug: {
                Favorável: "Os assuntos de Família são favorecidos hoje. Excelente para reunir próximos, cuidar da casa, tratar de imóveis e harmonizar o lar.",
                Neutro: "Os assuntos domésticos seguem em ritmo sereno. Conduza as tarefas do lar com calma e atenção prática.",
                Precaução: "Mantenha paciência extra em conversas familiares hoje. Evite reabrir ressentimentos antigos e cuide do equilíbrio do ambiente doméstico."
            }
        },
        {
            id: "espiritualidade", nome: "Espiritualidade", arabe: "al-Rūḥāniyya",
            planetas: ["Júpiter"], casas: [9, 12],
            fundamento: "A Casa 9 governa a sabedoria, a fé, a filosofia e o ensino superior, enquanto a Casa 12 trata do recolhimento interior, ambos sob a tutela clássica de Júpiter.",
            sug: {
                Favorável: "Os assuntos espirituais são favorecidos hoje. Propício para estudo filosófico, leitura clássica, meditação, oração e visão de longo prazo.",
                Neutro: "Os assuntos espirituais descansam hoje. A Casa 9 não está especialmente estimulada; a reflexão e o estudo seguem sem intensificação nem obstáculos.",
                Precaução: "Reserve silêncio e discernimento hoje. Evite dispersão mental ou debates estéreis sobre crenças e doutrinas."
            }
        }
    ];

    const BENEFICOS = ["Júpiter", "Vênus"];
    const MALEFICOS = ["Marte", "Saturno"];

    const areasDaVida = LIFE_AREAS.map((area) => {
        let score = 0;
        let harmonySum = 0;
        let tensionSum = 0;
        let hasSevereMaleficTension = false;

        const fatores = [];
        const influenciasCasa = [];
        const influenciasAspectos = [];

        const CASAS_BOAS = [1, 4, 5, 7, 9, 10, 11];
        const CASAS_DIFICEIS = [6, 8, 12];
        const LUMINARES = ["Sol", "Lua"];

        const pesoOrbeCl = (orb) => {
            if (orb <= 1.0) return 3.0; // Partil
            if (orb <= 2.5) return 2.2; // Estreito
            if (orb <= 4.5) return 1.3; // Ativo
            if (orb <= 6.0) return 0.6; // Moderado
            return 0;                   // Largo: apenas informativo
        };

        // 8A. Contexto corporal dos regentes da área (casa + dignidade essencial)
        for (const pNome of area.planetas) {
            const tc = transitosCasas.find((x) => x.planeta === pNome);
            if (!tc) continue;

            if (CASAS_BOAS.includes(tc.casaNatal) || tc.casaNatal === area.casas[0]) score += 0.5;
            else if (CASAS_DIFICEIS.includes(tc.casaNatal)) score -= 0.5;

            const digs = (tc.dignidades || []).join(" ");
            if (digs.includes("Domicílio") || digs.includes("Exaltação")) score += 0.5;
            else if (digs.includes("Triplicidade") || digs.includes("Termo") || digs.includes("Face")) score += 0.2;
            if (digs.includes("Exílio") || digs.includes("Queda")) score -= 0.6;
            if (tc.retrograde) score -= 0.3;

            const rotulo = `${tc.planeta} na sua Casa ${tc.casaNatal}ª (${tc.dignidades.join(", ")}${tc.retrograde ? ", Retrógrado" : ""})`;
            if (!fatores.includes(rotulo)) fatores.push(rotulo);

            influenciasCasa.push({
                titulo: `${tc.planeta} (${tc.arabe}) transita pela sua Casa ${tc.casaNatal}ª`,
                detalhe: `${tc.formatado} (${tc.dignidades.join(", ")}${tc.retrograde ? " · Retrógrado" : ""}) — ${tc.texto}`,
                natureza: CASAS_DIFICEIS.includes(tc.casaNatal) ? "tensão" : BENEFICOS.includes(tc.planeta) ? "benéfico" : "neutro"
            });
        }

        // 8B. Aspectos diretos iniciados pelos regentes da área (orbe <= 6° pontua; > 6° ou menores apenas listados)
        let aspectoDestaque = null;
        let maiorPesoAspecto = 0;

        transits.forEach((t, tIdx) => {
            if (!area.planetas.includes(t.transito)) return;

            const baseOrb = t.natureza !== "neutro" ? pesoOrbeCl(t.orb) : 0;
            if (baseOrb > 0) {
                const fatorAplic = (t.applying || t.orb <= 1.0) ? 1.25 : 0.75;
                const envolveMalefico = MALEFICOS.includes(t.transito) || MALEFICOS.includes(t.natal);
                const envolveBenefico = BENEFICOS.includes(t.transito) || BENEFICOS.includes(t.natal);

                let delta = 0;
                if (t.natureza === "benéfico") {
                    delta = baseOrb * fatorAplic * (envolveMalefico ? 0.85 : 1.25);
                    harmonySum += delta;
                } else if (t.natureza === "foco") {
                    if (MALEFICOS.includes(t.transito) && !BENEFICOS.includes(t.natal)) {
                        delta = -(baseOrb * fatorAplic * 1.35);
                        tensionSum += Math.abs(delta);
                    } else {
                        delta = baseOrb * fatorAplic * (envolveBenefico ? 1.4 : 0.85);
                        harmonySum += delta;
                    }
                } else if (t.natureza === "tensão") {
                    const multTensao = envolveMalefico
                        ? 1.35
                        : (BENEFICOS.includes(t.transito) ? 0.55 : 1.0);
                    delta = -(baseOrb * fatorAplic * multTensao);
                    tensionSum += Math.abs(delta);
                    if (envolveMalefico && t.orb <= 3.5) {
                        hasSevereMaleficTension = true;
                    }
                }

                score += delta;

                if (Math.abs(delta) > maiorPesoAspecto) {
                    maiorPesoAspecto = Math.abs(delta);
                    aspectoDestaque = t;
                }

                if (t.orb <= 5.8) {
                    const rotuloAsp = `${t.transito} ${t.aspecto.toLowerCase()} ${t.natal} natal (${t.orb}° · ${t.applying ? "aplic." : "separ."})`;
                    if (!fatores.includes(rotuloAsp)) fatores.push(rotuloAsp);
                }
            }

            influenciasAspectos.push({
                tipo: "aspecto",
                transitIdx: tIdx,
                orb: t.orb,
                titulo: `${t.transito} (${t.transitoArabe}) ${t.glyph || ""} ${t.aspecto} ${t.natal} (${t.natalArabe}) natal (${t.orb}°)`,
                detalhe: `${t.applying ? "Em aplicação" : "Em separação"} · ${t.aspectoArabe}`,
                natureza: t.natureza
            });
        });

        // 8C. Aspectos benéficos estreitos (<= 3.0°) RECEBIDOS pelos planetas natais da área
        transits.forEach((t) => {
            if (!area.planetas.includes(t.natal) || area.planetas.includes(t.transito)) return;
            if (t.natureza !== "benéfico" || MALEFICOS.includes(t.transito) || t.orb > 3.0) return;
            if (!t.applying && t.orb > 1.0) return;

            const baseOrb = pesoOrbeCl(t.orb);
            const fatorAplic = (t.applying || t.orb <= 1.0) ? 1.25 : 0.75;
            const delta = baseOrb * fatorAplic * 0.85;

            score += delta;
            harmonySum += delta;
            const rotuloRec = `${t.transito} ${t.aspecto.toLowerCase()} ${t.natal} natal (${t.orb}° · ${t.applying ? "aplic." : "partil"})`;
            if (!fatores.includes(rotuloRec)) fatores.unshift(rotuloRec);
            if (delta > maiorPesoAspecto) {
                maiorPesoAspecto = delta;
                aspectoDestaque = t;
            }
        });

        // 8D. Hóspede não-maléfico na casa primária da área com aspecto benéfico aplicativo
        for (const tc of transitosCasas) {
            if (tc.casaNatal !== area.casas[0] || area.planetas.includes(tc.planeta)) continue;
            if (MALEFICOS.includes(tc.planeta)) continue;

            const maxOrbHosp = LUMINARES.includes(tc.planeta) ? 8.0 : 5.0;
            const aspBenefHosp = transits
                .filter((t) => t.transito === tc.planeta && t.natureza === "benéfico" && t.applying && t.orb <= maxOrbHosp)
                .sort((a, b) => {
                    const aMal = MALEFICOS.includes(a.natal) ? 1 : 0;
                    const bMal = MALEFICOS.includes(b.natal) ? 1 : 0;
                    return (aMal - bMal) || (a.orb - b.orb);
                })[0];

            if (aspBenefHosp) {
                const delta = 0.9;
                score += delta;
                harmonySum += delta;
                const rotuloHosp = `${aspBenefHosp.transito} ${aspBenefHosp.aspecto.toLowerCase()} ${aspBenefHosp.natal} natal (${aspBenefHosp.orb}° · aplic.)`;
                if (!fatores.includes(rotuloHosp)) fatores.unshift(rotuloHosp);
                if (delta > maiorPesoAspecto) {
                    maiorPesoAspecto = delta;
                    aspectoDestaque = aspBenefHosp;
                }
            }
        }

        // Ordena os aspectos: tensões primeiro, depois neutros (30°/150°), depois conjunções e harmônicos
        const catOrder = { tensão: 0, neutro: 1, foco: 2, benéfico: 3 };
        influenciasAspectos.sort((a, b) => (catOrder[a.natureza] - catOrder[b.natureza]) || (a.orb - b.orb));

        const normScore = score / Math.sqrt(area.planetas.length);
        const status =
            (normScore <= -1.1 || (hasSevereMaleficTension && tensionSum > harmonySum * 1.5))
                ? "Precaução"
                : normScore >= 1.0
                    ? "Favorável"
                    : "Neutro";

        const destaqueTxt = status !== "Neutro" && aspectoDestaque
            ? `${aspectoDestaque.transito} (${aspectoDestaque.transitoArabe}) ${aspectoDestaque.applying ? "em aplicação" : "em separação"} por ${aspectoDestaque.aspecto.toLowerCase()} a ${aspectoDestaque.natal} (${aspectoDestaque.natalArabe}). ${area.sug[status]} ${aspectoDestaque.aspectoDesc}`
            : area.sug[status];

        const motivo = fatores.length
            ? `Influência principal: ${fatores.slice(0, 3).join("; ")}.`
            : `Os significadores (${area.planetas.join(", ")}) operam em equilíbrio moderado hoje.`;

        return {
            id: area.id, nome: area.nome, arabe: area.arabe,
            planetas: area.planetas, casas: area.casas,
            fundamento: area.fundamento,
            score: Number(normScore.toFixed(2)),
            status, motivo, fatores,
            influencias: [...influenciasCasa, ...influenciasAspectos],
            orientacaoDia: destaqueTxt,
            sugestao: area.sug[status]
        };
    });

    const favoraveis = areasDaVida.filter((a) => a.status === "Favorável").map((a) => a.nome);
    const precaucoes = areasDaVida.filter((a) => a.status === "Precaução").map((a) => a.nome);
    const resumoAreas = (favoraveis.length ? `Hoje se favorece ${favoraveis.join(", ").toLowerCase()}` : "Dia de ritmo equilibrado nas áreas centrais") +
        (precaucoes.length ? `; convém agir com cautela em ${precaucoes.join(", ").toLowerCase()}.` : ".");

    const anjoDiaNatalInfo = getNatalWeekdayAngel(mapa);
    const ressonanciaAnjoNatal = planetaryHours.regenteDia === anjoDiaNatalInfo.planeta
        ? {
            ativo: true,
            anjo: anjoDiaNatalInfo.anjo,
            planeta: anjoDiaNatalInfo.planeta,
            texto: `${anjoDiaNatalInfo.anjo} preside tanto o dia de hoje quanto o dia da semana do seu nascimento (${anjoDiaNatalInfo.planeta}), amplificando afinidade e fluidez nas suas iniciativas.`
        }
        : { ativo: false };

    const anjoNatal = `${anjoDiaNatalInfo.anjo} (${anjoDiaNatalInfo.planeta} · dia natal) · Almuten: ${PLANET_ANGELS[almNome]?.anjo || "—"}`;
    const leituraDiariaNarrativa = `Dia regido por ${planetaryHours.regenteDia} (Anjo ${planetaryHours.anjoDia.anjo}; seu Anjo do dia natal é ${anjoDiaNatalInfo.anjo}). A Lua percorre ${moonStatus.signo} (${moonStatus.fase}), iluminando sua Casa ${moonStatus.casaIluminada}ª e repousando na Mansão Lunar #${moonStatus.mansao.n} — ${moonStatus.mansao.nome} (${moonStatus.mansao.nat}). ${resumoAreas} Alinhe ações importantes às horas de ${planetaryHours.regenteDia} ou do seu Almuten (${almNome}).`;

    return {
        dataIso: targetDate.toISOString(),
        dataHijri: getHijriDateStr(targetDate),
        anjoNatal,
        ressonanciaAnjoNatal,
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
        proximaParteSemana,
        proximasPartes10Dias,
        estrelasFixasHoje,
        verticeDiario,
        almutenHoje,
        areasDaVida,
        resumoAreas,
        eventosHoje,
        semanaPelaFrente
    };
}

/* Filtro de Trânsitos por Cronocratores Ativos (Abū Maʿshar, Taḥāwīl Sinī al-Mawālīd) */
function filterCronocratorTransits(transits = [], timeLords = {}) {
    const active = new Set([
        timeLords.profectionLord,
        timeLords.firdariaMajor,
        timeLords.firdariaSub,
        timeLords.monthlyProfectionLord
    ].filter(Boolean));

    return (transits || []).filter((t) => {
        const orb = Number(t.orb ?? 99);
        const trBody = t.transitingPlanet || t.transito;
        const natTarget = t.natalTarget || t.natal;
        const isAngleOrLum = Boolean(t.isNatalAngleOrLuminary) || ["Sol", "Lua", "Ascendente", "Meio do Céu", "Descendente"].includes(natTarget);
        return orb <= 2.0 && (active.has(trBody) || active.has(natTarget) || isAngleOrLum);
    });
}

module.exports = {
    analyzeToday,
    filterCronocratorTransits,
    getSkySnapshot,
    calcPlanetaryHours,
    MANSIONS_DETAILS,
    MANSION_ANGELS,
    PLANET_ANGELS,
    PTOLEMAIC_ASPECTS,
    SHARAF_DEGREES,
    angularDiff,
    parseOffsetMin,
    fmtLocalHHMM,
    fmtLocalDateBR,
    refineTimestamp,
    getNatalWeekdayAngel
};