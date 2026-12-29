function sanitizeTextSafe(text) {
    if (!text) return "";
    try {
        const { sanitizeAstroText } = require("./texts");
        return typeof sanitizeAstroText === "function" ? sanitizeAstroText(text) : String(text);
    } catch (_) {
        return String(text);
    }
}

/* ==========================================================================
   ENRIQUECIMENTO DE ESTRELAS FIXAS — CATÁLOGO REVISADO (J2000)
   ========================================================================== */

const SIGN_BASE = {
    Ari: 0, Tau: 30, Gem: 60, Can: 90, Leo: 120, Vir: 150,
    Lib: 180, Sco: 210, Sag: 240, Cap: 270, Aqu: 300, Pis: 330
};

function j2000(sig, d, m) {
    return Number((SIGN_BASE[sig] + d + m / 60).toFixed(4));
}

function normKey(name = "") {
    return String(name)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

// Descrições clássicas revisadas (com longitude J2000, constelação, magnitude e natureza)
const PDF_STARS_DATA = [
    { nome: "Scheat", aliases: ["scheat"], lon2000: j2000("Pis", 29, 22), mag: 2.6, constelacao: "Pégaso", natureza: "Marte/Mercúrio", texto: "Intelecto penetrante, pensamento independente e ruptura com convenções; porém tradicionalmente severa, exigindo cautela extrema com perigos na água, acidentes e provações." },
    { nome: "Homam", aliases: ["homam", "passeio"], lon2000: j2000("Ari", 1, 3), mag: 4.6, constelacao: "Pégaso", natureza: "Marte/Mercúrio", texto: "Ambição, intuição viva e entusiasmo; pede moderação contra vaidade, caprichos, decisões impulsivas e desencontros afetivos." },
    { nome: "Deneb Kaitos", aliases: ["denebkaitos", "diphda"], lon2000: j2000("Ari", 2, 35), mag: 2.2, constelacao: "Baleia", natureza: "Saturno", texto: "Cauda da Baleia; inclina a inibições, peso melancólico, desgaste nervoso e perdas quando afligida, pedindo disciplina e cuidado com a saúde." },
    { nome: "Algenib", aliases: ["algenib"], lon2000: j2000("Ari", 9, 9), mag: 2.9, constelacao: "Pégaso", natureza: "Marte/Mercúrio", texto: "Ponta da asa de Pégaso; traz ambição, intuição e entusiasmo rápido, pedindo prudência contra vaidade e julgamentos precipitados." },
    { nome: "Erakis", aliases: ["erakis", "garnetstar"], lon2000: j2000("Ari", 9, 42), mag: 4.1, constelacao: "Cefeu", natureza: "Saturno/Júpiter", texto: "Autoridade, mente sóbria e perfil de juiz ou árbitro; forte inclinação dramática, exigindo clemência para evitar rigor excessivo." },
    { nome: "Alderamin", aliases: ["alderamin"], lon2000: j2000("Ari", 12, 47), mag: 2.6, constelacao: "Cefeu", natureza: "Saturno/Júpiter", texto: "Gravidade nos modos, senso de julgamento, severidade justa, talento poético e expressão dramática." },
    { nome: "Alpheratz", aliases: ["alpheratz", "sirrah"], lon2000: j2000("Ari", 14, 18), mag: 2.2, constelacao: "Andrômeda", natureza: "Vênus", texto: "Cabeça de Andrômeda; concede graça, popularidade, independência, honras, fama, forte motivação e apreço por liberdade e movimento." },
    { nome: "Baten Kaitos", aliases: ["batenkaitos"], lon2000: j2000("Ari", 21, 48), mag: 3.9, constelacao: "Baleia", natureza: "Saturno", texto: "Ventre da Baleia; indica isolamento, mudanças forçadas ou emigração e exige cautela contra acidentes, abatimento e viagens marítimas." },
    { nome: "Acamar", aliases: ["acamar"], lon2000: j2000("Ari", 23, 16), mag: 3.4, constelacao: "Erídano", natureza: "Júpiter", texto: "Antiga foz do Rio Erídano; favorece o sucesso em cargos públicos, posições de confiança e honras ligadas a instituições superiores ou religiosas." },
    { nome: "Kurdah", aliases: ["kurdah", "alkurah"], lon2000: j2000("Ari", 24, 13), mag: 4.6, constelacao: "Cefeu", natureza: "Saturno/Júpiter", texto: "Ligada a governantes e juízes, com talento para escrita, atuação e expressão pública; pede cautela com ferimentos na cabeça e juízos severos." },
    { nome: "Al Pherg", aliases: ["alpherg"], lon2000: j2000("Ari", 26, 49), mag: 3.7, constelacao: "Peixes", natureza: "Saturno/Júpiter", texto: "Prontidão, firmeza de propósito e sucesso alcançado por meio da perseverança e da determinação constante." },
    { nome: "Alrisha", aliases: ["alrisha", "alrescha"], lon2000: j2000("Ari", 29, 23), mag: 3.9, constelacao: "Peixes", natureza: "Marte/Mercúrio", texto: "O Nó dos Peixes; confere influência unificadora em grupos e capacidade de articular interesses distintos sob um mesmo vínculo." },
    { nome: "Mirach", aliases: ["mirach"], lon2000: j2000("Tau", 0, 24), mag: 2.4, constelacao: "Andrômeda", natureza: "Vênus", texto: "Cinturão de Andrômeda; boa fortuna por meio do casamento, beleza, afeto, criatividade, intuição, generosidade, amor pelo lar e capacidade de inspirar os demais." },
    { nome: "Mira", aliases: ["mira", "stellamira"], lon2000: j2000("Tau", 1, 31), mag: 3.0, constelacao: "Baleia", natureza: "Saturno/Júpiter", texto: "Quando bem colocada concede prudência, perseverança, versatilidade e resolução de problemas; quando afligida alerta para reveses, inimizades e melancolia." },
    { nome: "Sheratan", aliases: ["sheratan", "sharatan"], lon2000: j2000("Tau", 3, 49), mag: 2.7, constelacao: "Áries", natureza: "Marte/Saturno", texto: "Confere honras e ousadia, mas traz risco de acidentes, ferimentos, disputas violentas e reveses se faltar prudência." },
    { nome: "Caph", aliases: ["caph"], lon2000: j2000("Tau", 5, 7), mag: 2.4, constelacao: "Cassiopeia", natureza: "Saturno/Vênus", texto: "Índole contestadora diante de normas e autoridades, pedindo diplomacia para evitar atritos institucionais." },
    { nome: "Hamal", aliases: ["hamal"], lon2000: j2000("Tau", 7, 40), mag: 2.2, constelacao: "Áries", natureza: "Marte/Saturno", texto: "Força incisiva e independente; associada tanto à capacidade de cura quanto ao risco de rigidez, severidade e impulsos violentos." },
    { nome: "Schedar", aliases: ["schedar", "schedir"], lon2000: j2000("Tau", 7, 48), mag: 2.5, constelacao: "Cassiopeia", natureza: "Saturno/Vênus", texto: "Favorece astrologia, escrita e estudos profundos, combinando postura séria com gosto pela vida; recomenda moderação." },
    { nome: "Azha", aliases: ["azha"], lon2000: j2000("Tau", 8, 45), mag: 4.0, constelacao: "Erídano", natureza: "Saturno", texto: "Amor pelo conhecimento e pela ciência, muitas viagens, mudanças e posição de autoridade; atenção a acidentes na água." },
    { nome: "Achird", aliases: ["achird"], lon2000: j2000("Tau", 10, 15), mag: 3.6, constelacao: "Cassiopeia", natureza: "Saturno/Vênus", texto: "Postura altiva que impõe respeito imediato, pedindo vigilância contra orgulho exagerado e ostentação." },
    { nome: "Almach", aliases: ["almach", "almaak"], lon2000: j2000("Tau", 14, 15), mag: 2.3, constelacao: "Andrômeda", natureza: "Vênus/Marte", texto: "Sucesso em ofícios artísticos e venusianos, popularidade, beleza, eminência, honras e disposição alegre." },
    { nome: "Menkar", aliases: ["menkar"], lon2000: j2000("Tau", 14, 19), mag: 2.8, constelacao: "Baleia", natureza: "Saturno/Vênus", texto: "Atenção à garganta e à saúde física, inimizades injustificadas, perdas e emergência súbita de questões ocultas." },
    { nome: "Rana", aliases: ["rana"], lon2000: j2000("Tau", 20, 52), mag: 3.7, constelacao: "Erídano", natureza: "Saturno", texto: "Amor pela ciência e pelo saber, viagens, mudanças relevantes e conquista de autoridade; cautela em travessias marítimas." },
    { nome: "Zaurak", aliases: ["zaurak"], lon2000: j2000("Tau", 23, 52), mag: 3.2, constelacao: "Erídano", natureza: "Saturno", texto: "Inclinação à melancolia, temor de perdas e gravidade excessiva, pedindo cultivo de serenidade e amparo." },
    { nome: "Capulus", aliases: ["capulus"], lon2000: j2000("Tau", 24, 12), mag: 4.4, constelacao: "Perseu", natureza: "Marte/Mercúrio", texto: "Aglomerado no punho da espada de Perseu; ímpeto combativo, audácia e ação penetrante, exigindo ética e cuidados com a visão." },
    { nome: "Algol", aliases: ["algol", "caputalgol"], lon2000: j2000("Tau", 26, 10), mag: 2.1, constelacao: "Perseu", natureza: "Saturno/Marte", texto: "A Cabeça da Górgona (Ptolomeu: Saturno/Júpiter); estrela de força intensa e extrema criatividade, mas tradicionalmente perigosa para pescoço e garganta, exigindo autocontrole diante de paixões e violência." },
    { nome: "Alcyone", aliases: ["alcyone", "pleiades"], lon2000: j2000("Gem", 0, 0), mag: 3.0, constelacao: "Touro", natureza: "Lua/Júpiter/Marte", texto: "Estrela central das Plêiades; desperta ambição, honra e glória, mas alerta para acidentes, vulnerabilidade ocular, atritos afetivos e períodos de luto." },
    { nome: "Mirfak", aliases: ["mirfak"], lon2000: j2000("Gem", 2, 5), mag: 1.9, constelacao: "Perseu", natureza: "Júpiter/Saturno", texto: "Índole ousada e aventureira, associada a acontecimentos coletivos de grande escala; recomenda retidão nas escolhas." },
    { nome: "Hyades", aliases: ["hyades", "primahyadum"], lon2000: j2000("Gem", 5, 45), mag: 3.9, constelacao: "Touro", natureza: "Saturno/Mercúrio", texto: "Aglomerado na face do Touro; tradicionalmente ligado a tempestades, escândalos, disputas acirradas e riscos de restrição." },
    { nome: "Aldebaran", aliases: ["aldebaran"], lon2000: j2000("Gem", 9, 47), mag: 0.85, constelacao: "Touro", natureza: "Marte", texto: "Estrela Real (Observador do Oriente); concede eloquência, integridade, popularidade, coragem e honras elevadas, exigindo retidão irrepreensível para evitar quedas bruscas." },
    { nome: "Tabit", aliases: ["tabit"], lon2000: j2000("Gem", 11, 55), mag: 3.3, constelacao: "Órion", natureza: "Júpiter/Saturno", texto: "Força, dignidade, autoconfiança e prosperidade no comércio e em viagens ao exterior; cautela contra arrogância e traições." },
    { nome: "Cursa", aliases: ["cursa"], lon2000: j2000("Gem", 15, 17), mag: 2.9, constelacao: "Erídano", natureza: "Saturno", texto: "Correntes do destino, oscilações emocionais e viradas irreversíveis no ritmo da trajetória." },
    { nome: "Rigel", aliases: ["rigel"], lon2000: j2000("Gem", 16, 50), mag: 0.12, constelacao: "Órion", natureza: "Júpiter/Marte", texto: "Pé de Órion; grande habilidade técnica e artística, inventividade, bom humor, honras, riquezas e felicidade duradoura." },
    { nome: "Hoedus I", aliases: ["hoedusi", "haedusi"], lon2000: j2000("Gem", 18, 38), mag: 3.8, constelacao: "Cocheiro", natureza: "Marte/Mercúrio", texto: "Autoconfiança, mente hábil, aptidão para serviço público, magistratura e educação de jovens; sujeita a vicissitudes quando afligida." },
    { nome: "Hoedus II", aliases: ["hoedusii", "haedusii"], lon2000: j2000("Gem", 19, 27), mag: 3.3, constelacao: "Cocheiro", natureza: "Marte/Mercúrio", texto: "Pede domínio sobre desejos inconstantes e aparências enganosas; atenção redobrada em viagens marítimas." },
    { nome: "Bellatrix", aliases: ["bellatrix"], lon2000: j2000("Gem", 21, 28), mag: 1.7, constelacao: "Órion", natureza: "Marte/Mercúrio", texto: "Ombro esquerdo de Órion; fala viva e determinação rápida, porém sujeita a acidentes, desentendimentos e reveses súbitos." },
    { nome: "Capella", aliases: ["capella"], lon2000: j2000("Gem", 21, 51), mag: 0.08, constelacao: "Cocheiro", natureza: "Marte/Mercúrio", texto: "Espírito curioso e investigativo, mente aberta, busca constante pelo saber e amparo de amigos influentes." },
    { nome: "Phact", aliases: ["phact"], lon2000: j2000("Gem", 22, 16), mag: 2.8, constelacao: "Pomba", natureza: "Vênus/Mercúrio", texto: "Talento notável para as artes ou para as ciências, combinando sensibilidade estética com clareza intelectual." },
    { nome: "Mintaka", aliases: ["mintaka"], lon2000: j2000("Gem", 22, 24), mag: 2.5, constelacao: "Órion", natureza: "Saturno/Mercúrio/Júpiter", texto: "Estrela ocidental do Cinturão de Órion; confere alta posição, perfil estudioso, mente afiada, boa memória e boa sorte conforme os aspectos." },
    { nome: "El Nath", aliases: ["elnath"], lon2000: j2000("Gem", 22, 26), mag: 1.8, constelacao: "Touro", natureza: "Marte", texto: "Sorte, sucesso e força de ataque para vencer obstáculos; pede moderação contra teimosia e disputas acirradas." },
    { nome: "Alnilam", aliases: ["alnilam"], lon2000: j2000("Gem", 23, 28), mag: 1.8, constelacao: "Órion", natureza: "Júpiter/Saturno", texto: "Estrela central do Cinturão de Órion; traz projeção e honras rápidas, pedindo serenidade contra temperamento explosivo e escândalos." },
    { nome: "Alnitak", aliases: ["alnitak"], lon2000: j2000("Gem", 24, 41), mag: 1.74, constelacao: "Órion", natureza: "Júpiter/Saturno", texto: "Estrela oriental do Cinturão de Órion; associada a notoriedade, boa fortuna e felicidade duradoura." },
    { nome: "Al Hecka", aliases: ["alhecka"], lon2000: j2000("Gem", 24, 42), mag: 3.0, constelacao: "Touro", natureza: "Marte", texto: "Honras, riqueza e poder material; requer equilíbrio para evitar ganância e agressividade." },
    { nome: "Polaris", aliases: ["polaris"], lon2000: j2000("Gem", 28, 34), mag: 2.1, constelacao: "Ursa Menor", natureza: "Saturno/Vênus", texto: "Confere orientação interior e forças espirituais, mas pode trazer provações físicas, perdas e aflições que testam a constância." },
    { nome: "Betelgeuse", aliases: ["betelgeuse"], lon2000: j2000("Gem", 28, 45), mag: 0.5, constelacao: "Órion", natureza: "Marte/Mercúrio", texto: "Ombro direito de Órion; grande fortuna, fama e sucesso estratégico ou marcial, pedindo prudência contra perigos e calamidades." },
    { nome: "Menkalinan", aliases: ["menkalinan"], lon2000: j2000("Gem", 29, 55), mag: 1.9, constelacao: "Cocheiro", natureza: "Marte/Mercúrio/Vênus", texto: "Autoconfiança, honras e apreço pela vida tranquila; mal colocada alerta para excessos em prazeres e reveses súbitos." },
    { nome: "Propus", aliases: ["propus", "tejatprior"], lon2000: j2000("Can", 3, 26), mag: 3.3, constelacao: "Gêmeos", natureza: "Mercúrio/Saturno", texto: "Eminência e inteligência manifesta; recomenda vigilância contra excesso de confiança, orgulho e impulsividade." },
    { nome: "Tejat Posterior", aliases: ["tejatposterior", "tejat"], lon2000: j2000("Can", 5, 18), mag: 3.2, constelacao: "Gêmeos", natureza: "Mercúrio/Vênus", texto: "Força, energia, poder, proteção, inteligência clara e expressivo desenvolvimento cultural." },
    { nome: "Mirzam", aliases: ["mirzam"], lon2000: j2000("Can", 7, 11), mag: 2.0, constelacao: "Cão Maior", natureza: "Vênus", texto: "O Arauto que anuncia Sírius; indica boas qualidades, caridade e fidelidade, mas alerta para paixões arriscadas." },
    { nome: "Alhena", aliases: ["alhena", "almeisan"], lon2000: j2000("Can", 9, 6), mag: 1.9, constelacao: "Gêmeos", natureza: "Mercúrio/Vênus/Júpiter", texto: "Sensibilidade aguda, imaginação criativa, habilidades artísticas e talento para escrita; atenção a ferimentos nos pés." },
    { nome: "Alzirr", aliases: ["alzirr"], lon2000: j2000("Can", 11, 13), mag: 3.4, constelacao: "Gêmeos", natureza: "Mercúrio/Vênus/Júpiter", texto: "Pede prudência diante de poderosos, disputas e desgastes materiais; atenção particular aos joelhos." },
    { nome: "Dziban", aliases: ["dziban"], lon2000: j2000("Can", 13, 48), mag: 4.9, constelacao: "Dragão", natureza: "Saturno/Marte", texto: "Mente penetrante e analítica, ofício, engenhosidade, viagens e amizades; cautela contra roubos e intoxicações acidentais." },
    { nome: "Sirius", aliases: ["sirius", "sirio"], lon2000: j2000("Can", 14, 5), mag: -1.43, constelacao: "Cão Maior", natureza: "Júpiter/Marte", texto: "A estrela mais brilhante do céu; concede ambição, fama, liderança, honra e riqueza, pedindo medida contra impetuosidade e calor excessivo." },
    { nome: "Canopus", aliases: ["canopus"], lon2000: j2000("Can", 14, 51), mag: -0.72, constelacao: "Quilha", natureza: "Saturno/Júpiter", texto: "Timoneiro da Nau Argo; favorece viagens, criatividade, grande glória, fama e riqueza, tradicionalmente conhecida por converter o mal em bem." },
    { nome: "Wasat", aliases: ["wasat"], lon2000: j2000("Can", 18, 31), mag: 3.5, constelacao: "Gêmeos", natureza: "Saturno/Marte", texto: "Discurso claro e autoritário com destaque em assuntos públicos; pede cautela com substâncias químicas, venenos e pessimismo." },
    { nome: "Castor", aliases: ["castor"], lon2000: j2000("Can", 20, 14), mag: 1.57, constelacao: "Gêmeos", natureza: "Saturno/Marte/Vênus", texto: "O Gêmeo Mortal; mente afiada, distinção e fama súbita, mas sujeita a perdas bruscas e sobressaltos quando afligida." },
    { nome: "Gomeisa", aliases: ["gomeisa"], lon2000: j2000("Can", 22, 12), mag: 3.1, constelacao: "Cão Menor", natureza: "Mercúrio/Marte", texto: "Notoriedade por meio da fala e apreço por animais; alerta contra frivolidade, mordidas de cães e perigos ligados à água." },
    { nome: "Pollux", aliases: ["pollux"], lon2000: j2000("Can", 23, 13), mag: 1.14, constelacao: "Gêmeos", natureza: "Marte/Lua", texto: "O Gêmeo Imortal; audácia, especulação contemplativa e aptidão para astrologia, mas com rigor severo e risco de reveses se afligida." },
    { nome: "Procyon", aliases: ["procyon"], lon2000: j2000("Can", 25, 47), mag: 0.38, constelacao: "Cão Menor", natureza: "Marte/Mercúrio", texto: "Riqueza, fama, boa fortuna, mente afiada, força de vontade, política e ciências ocultas; evitar precipitação para não converter ascensão em queda." },
    { nome: "Aludra", aliases: ["aludra"], lon2000: j2000("Can", 29, 32), mag: 2.4, constelacao: "Cão Maior", natureza: "Vênus", texto: "Bom coração, caridade e fidelidade; pede cautela com paixões arriscadas e proteção em deslocamentos noturnos." },
    { nome: "Talitha", aliases: ["talitha"], lon2000: j2000("Leo", 2, 48), mag: 3.1, constelacao: "Ursa Maior", natureza: "Saturno/Marte", texto: "Natureza silenciosa, prudente, reservada e autocontrolada, com forte reação quando provocada; boa afinidade com animais." },
    { nome: "Praesepe", aliases: ["praesepe", "praesaepe"], lon2000: j2000("Leo", 7, 12), mag: 3.7, constelacao: "Câncer", natureza: "Marte/Lua", texto: "O Presépio; afortunada nos negócios porém sujeita a perdas e recolhimento; tradicionalmente ligada à vulnerabilidade ocular e febres." },
    { nome: "Asellus Borealis", aliases: ["asellusborealis"], lon2000: j2000("Leo", 7, 24), mag: 4.7, constelacao: "Câncer", natureza: "Sol/Marte", texto: "Paciência, beneficência, coragem e liderança firme diante de desafios." },
    { nome: "Asellus Australis", aliases: ["asellusaustralis"], lon2000: j2000("Leo", 8, 35), mag: 4.2, constelacao: "Câncer", natureza: "Sol/Marte", texto: "Temperamento marcial e pouco conciliador; atenção a problemas oculares, disputas e viagens marítimas." },
    { nome: "Giansar", aliases: ["giansar"], lon2000: j2000("Leo", 10, 20), mag: 4.1, constelacao: "Dragão", natureza: "Saturno/Marte", texto: "Mente penetrante e analítica, viagens, muitos amigos e engenho prático; cautela contra roubos e intoxicações." },
    { nome: "Acubens", aliases: ["acubens"], lon2000: j2000("Leo", 13, 35), mag: 4.3, constelacao: "Câncer", natureza: "Saturno/Mercúrio", texto: "Astrologia, escrita e perseverança; pede prudência em questões domésticas e contra falsidade ou intoxicações." },
    { nome: "Dubhe", aliases: ["dubhe"], lon2000: j2000("Leo", 15, 0), mag: 2.0, constelacao: "Ursa Maior", natureza: "Vênus/Mercúrio/Marte", texto: "Astrologia, percepção profunda e força de comando; recomenda humildade para evitar arrogância." },
    { nome: "Merak", aliases: ["merak"], lon2000: j2000("Leo", 19, 6), mag: 2.37, constelacao: "Ursa Maior", natureza: "Saturno/Mercúrio/Marte", texto: "Prudência, autocontrole, gosto pelo comando, grande poder de realização e boa relação com animais." },
    { nome: "Tania Borealis", aliases: ["taniaborealis"], lon2000: j2000("Leo", 19, 33), mag: 3.5, constelacao: "Ursa Maior", natureza: "Mercúrio/Marte", texto: "Segundo salto da Gazela na tradição árabe; ação marcial e rápida, pedindo cálculo em assuntos públicos." },
    { nome: "Algenubi", aliases: ["algenubi", "raselasedaustralis"], lon2000: j2000("Leo", 20, 42), mag: 3.1, constelacao: "Leão", natureza: "Saturno/Marte", texto: "Poder de expressão, apreciação artística, dons espirituais e liderança; exige moderação contra dureza excessiva." },
    { nome: "Tania Australis", aliases: ["taniaaustralis"], lon2000: j2000("Leo", 21, 14), mag: 3.2, constelacao: "Ursa Maior", natureza: "Saturno/Marte", texto: "Parte do salto da Gazela; índole marcial e incisiva, exigindo prudência em disputas de poder." },
    { nome: "Subra", aliases: ["subra"], lon2000: j2000("Leo", 24, 15), mag: 3.8, constelacao: "Leão", natureza: "Saturno/Marte", texto: "Força física e franqueza direta sem artifícios, mas sujeita a impulsos excessivos." },
    { nome: "Alphard", aliases: ["alphard"], lon2000: j2000("Leo", 27, 8), mag: 2.0, constelacao: "Hidra", natureza: "Saturno/Vênus", texto: "Sabedoria, apreciação musical e artística e profundo conhecimento da natureza humana; pede autocontrole em paixões, leis e intoxicações." },
    { nome: "Adhafera", aliases: ["adhafera"], lon2000: j2000("Leo", 27, 34), mag: 3.6, constelacao: "Leão", natureza: "Saturno/Mercúrio", texto: "Exige rigor ético e clareza mental para afastar tentações ligadas a enganos, falsidade e crises emocionais." },
    { nome: "Al Jabhah", aliases: ["aljabhah"], lon2000: j2000("Leo", 27, 41), mag: 3.6, constelacao: "Leão", natureza: "Saturno/Mercúrio", texto: "Riqueza, julgamento sadio e perspicácia; recomenda serenidade contra agitação, perdas e impulsos de confronto." },
    { nome: "Regulus", aliases: ["regulus", "regulo"], lon2000: j2000("Leo", 29, 53), mag: 1.35, constelacao: "Leão", natureza: "Marte/Júpiter", texto: "O Coração do Leão, a mais nobre das Estrelas Reais; concede nobreza, ambição, poder, status e liderança, desde que se evite a vingança para não sofrer queda súbita." },
    { nome: "Phecda", aliases: ["phecda", "phad"], lon2000: j2000("Vir", 0, 29), mag: 2.5, constelacao: "Ursa Maior", natureza: "Júpiter/Vênus", texto: "Influência civilizadora, domínio sobre paixões e transmissão de conhecimento elevado; mal colocada alerta para conflitos intensos." },
    { nome: "Praecipua", aliases: ["praecipua"], lon2000: j2000("Vir", 0, 53), mag: 3.83, constelacao: "Leão Menor", natureza: "Júpiter/Marte", texto: "Natureza generosa, nobre, pacífica e destemida, com forte aptidão para ocupar cargos proeminentes e de responsabilidade." },
    { nome: "Megrez", aliases: ["megrez"], lon2000: j2000("Vir", 1, 4), mag: 3.4, constelacao: "Ursa Maior", natureza: "Marte", texto: "Visão espiritual e criatividade marcante, pedindo governo da razão sobre impulsos agressivos." },
    { nome: "Alula Borealis", aliases: ["alulaborealis"], lon2000: j2000("Vir", 6, 39), mag: 3.7, constelacao: "Ursa Maior", natureza: "Marte/Vênus/Saturno", texto: "Mais favorável que a companheira austral; natureza quieta, prudente, paciente e autocontrolada, com forte reação quando despertada." },
    { nome: "Alula Australis", aliases: ["alulaaustralis"], lon2000: j2000("Vir", 7, 21), mag: 3.9, constelacao: "Ursa Maior", natureza: "Marte/Vênus/Saturno", texto: "Natureza reservada, cautelosa e de espírito inquieto; recomenda moderação diante de ressentimentos ou disputas afetivas." },
    { nome: "Thuban", aliases: ["thuban"], lon2000: j2000("Vir", 7, 27), mag: 3.6, constelacao: "Dragão", natureza: "Saturno/Marte", texto: "Antiga estrela polar; associada a tesouros, ouro, prata e administradores de recursos, pedindo prevenção contra incêndios domésticos." },
    { nome: "Alioth", aliases: ["alioth"], lon2000: j2000("Vir", 8, 56), mag: 1.7, constelacao: "Ursa Maior", natureza: "Saturno/Vênus", texto: "Exige cuidado redobrado com a saúde em gestações e equilíbrio emocional diante de provações." },
    { nome: "Zosma", aliases: ["zosma"], lon2000: j2000("Vir", 11, 16), mag: 2.6, constelacao: "Leão", natureza: "Saturno/Vênus", texto: "Intelecto afiado e habilidade profética; alerta contra melancolia, sensação de restrição e perdas na infância." },
    { nome: "Chertan", aliases: ["chertan", "coxa"], lon2000: j2000("Vir", 13, 25), mag: 3.4, constelacao: "Leão", natureza: "Saturno/Vênus", texto: "Favorável a viagens, ganhos no comércio, força, sabedoria e perspicácia profética." },
    { nome: "Mizar", aliases: ["mizar"], lon2000: j2000("Vir", 15, 42), mag: 2.4, constelacao: "Ursa Maior", natureza: "Marte", texto: "Associada a grandes incêndios e calamidades quando mal colocada, pedindo cautela em situações de risco." },
    { nome: "Denebola", aliases: ["denebola"], lon2000: j2000("Vir", 21, 38), mag: 2.2, constelacao: "Leão", natureza: "Saturno/Vênus", texto: "Cauda do Leão; perseverança, senso crítico, controle e honras, mas risco de reveses súbitos, companhias indesejáveis e desgaste." },
    { nome: "Coma Berenices", aliases: ["comaberenices"], lon2000: j2000("Vir", 23, 48), mag: 4.3, constelacao: "Cabeleira de Berenice", natureza: "Lua/Vênus", texto: "Maneiras suaves, grande encanto pessoal e veia dramática; pede cuidado com a visão e contra a dissipação." },
    { nome: "Labrum", aliases: ["labrum"], lon2000: j2000("Vir", 26, 38), mag: 3.8, constelacao: "Taça", natureza: "Mercúrio/Vênus", texto: "Honras, riquezas, ambição e percepção sutil; recomenda cuidado com doenças crônicas e integridade nos ganhos." },
    { nome: "Alkaid", aliases: ["alkaid", "benetnash"], lon2000: j2000("Vir", 26, 56), mag: 1.9, constelacao: "Ursa Maior", natureza: "Lua/Mercúrio/Saturno", texto: "Associada a luto, conflitos e grandes transformações coletivas, exigindo resiliência." },
    { nome: "Markeb", aliases: ["markeb"], lon2000: j2000("Vir", 28, 54), mag: 2.6, constelacao: "Vela", natureza: "Saturno/Júpiter", texto: "Viagens, trabalho educativo, amplo conhecimento e piedade; atenção a lesões temporárias." },
    { nome: "Zaniah", aliases: ["zaniah"], lon2000: j2000("Lib", 4, 31), mag: 4.0, constelacao: "Virgem", natureza: "Mercúrio/Vênus", texto: "Ordem, simpatia, natureza amável, refinamento, honra e prosperidade; pede constância nas relações." },
    { nome: "Diadem", aliases: ["diadem", "diadema"], lon2000: j2000("Lib", 8, 57), mag: 4.3, constelacao: "Cabeleira de Berenice", natureza: "Saturno/Mercúrio", texto: "A grinalda de Berenice; trato suave, boa educação, encanto pessoal e talento dramático; evitar dissipação." },
    { nome: "Vindemiatrix", aliases: ["vindemiatrix", "vindemiator"], lon2000: j2000("Lib", 9, 56), mag: 3.0, constelacao: "Virgem", natureza: "Saturno/Mercúrio", texto: "A Colhedora de Uvas; desperta interesse por misticismo e estudos ocultos, mas alerta contra falsidade, perdas, viuvez e melancolia." },
    { nome: "Porrima", aliases: ["porrima", "caphir"], lon2000: j2000("Lib", 10, 8), mag: 2.9, constelacao: "Virgem", natureza: "Mercúrio/Vênus", texto: "Cortesia, refinamento, encanto e instintos proféticos; cautela contra intrigas e escândalos." },
    { nome: "Gienah Corvi", aliases: ["gienahcorvi", "gienah"], lon2000: j2000("Lib", 10, 44), mag: 2.8, constelacao: "Corvo", natureza: "Marte/Saturno", texto: "Astúcia, engenhosidade e paciência, porém sujeita a ganância, agressividade e espírito agitador se não moderada." },
    { nome: "Algorab", aliases: ["algorab"], lon2000: j2000("Lib", 13, 27), mag: 3.0, constelacao: "Corvo", natureza: "Marte/Saturno", texto: "Asa do Corvo; natureza corrosiva e severa, pedindo proteção contra enganos, perdas, ganância e ferimentos." },
    { nome: "Merga", aliases: ["merga"], lon2000: j2000("Lib", 15, 27), mag: 5.8, constelacao: "Boieiro", natureza: "Mercúrio/Saturno", texto: "Guardiões, ministros, tesoureiros, força nos bastidores, economistas, arquitetos e projetistas." },
    { nome: "Seginus", aliases: ["seginus"], lon2000: j2000("Lib", 17, 39), mag: 3.0, constelacao: "Boieiro", natureza: "Mercúrio/Saturno/Vênus", texto: "Negócios, astrologia e direito; pede critério na escolha de amigos para evitar perdas." },
    { nome: "Mufrid", aliases: ["mufrid", "muphrid"], lon2000: j2000("Lib", 19, 20), mag: 2.8, constelacao: "Boieiro", natureza: "Mercúrio/Saturno", texto: "Prosperidade pelo trabalho e planejamento, desejos firmes e interesse por estudos ocultos; evitar excessos." },
    { nome: "Foramen", aliases: ["foramen", "forame"], lon2000: j2000("Lib", 22, 9), mag: 1.9, constelacao: "Quilha", natureza: "Saturno/Júpiter", texto: "Prosperidade, liderança, poder criativo, dignidade e piedade; atenção a problemas auditivos e oculares, indecisão e viagens no mar." },
    { nome: "Spica", aliases: ["spica", "espiga"], lon2000: j2000("Lib", 23, 50), mag: 0.98, constelacao: "Virgem", natureza: "Vênus/Marte", texto: "A Espiga da Virgem; riqueza, fama, honra e grande fortuna. Um planeta em conjunção estreita a Spica recebe proteção contra o rigor da Via Combusta." },
    { nome: "Arcturus", aliases: ["arcturus", "arturo"], lon2000: j2000("Lib", 24, 14), mag: -0.04, constelacao: "Boieiro", natureza: "Júpiter/Marte", texto: "Inspiração, riquezas, fama, honra, popularidade, benefícios através de viagens e sucesso sólido pelo próprio trabalho." },
    { nome: "Princeps", aliases: ["princeps"], lon2000: j2000("Sco", 3, 9), mag: 3.5, constelacao: "Boieiro", natureza: "Mercúrio/Saturno", texto: "Mente pesquisadora, estudiosa e profunda; aptidão para negócios, governo, leis, ciências e artes." },
    { nome: "Khambalia", aliases: ["khambalia"], lon2000: j2000("Sco", 6, 57), mag: 4.6, constelacao: "Virgem", natureza: "Mercúrio/Marte", texto: "Pesquisa profunda de qualquer natureza, investigação rigorosa, assuntos secretos e estudos espirituais ou esotéricos." },
    { nome: "Acrux", aliases: ["acrux"], lon2000: j2000("Sco", 11, 52), mag: 0.76, constelacao: "Cruzeiro do Sul", natureza: "Júpiter", texto: "Interesse genuíno por astrologia, espiritualidade, metafísica e senso elevado de sacrifício." },
    { nome: "Alphecca", aliases: ["alphecca", "gemma"], lon2000: j2000("Sco", 12, 16), mag: 2.3, constelacao: "Coroa Boreal", natureza: "Vênus/Mercúrio", texto: "Honra, dignidade, cultura literária, brilho e talento poético; cautela contra escândalos e desilusões amorosas." },
    { nome: "Menkent", aliases: ["menkent", "mkt"], lon2000: j2000("Sco", 12, 18), mag: 2.06, constelacao: "Centauro", natureza: "Vênus/Mercúrio", texto: "Sabedoria, astronomia, artes divinatórias, medicina, botânica e música." },
    { nome: "Zuben Elgenubi", aliases: ["zubenelgenubi", "zubenalgenubi", "escalasul"], lon2000: j2000("Sco", 15, 4), mag: 2.9, constelacao: "Libra", natureza: "Saturno/Marte", texto: "Balança Sul; alerta para perdas, traições, abusos, intoxicações e angústias, exigindo firmeza moral e cuidado com a saúde." },
    { nome: "Zuben Elschemali", aliases: ["zubenelschemali", "zubenalschemali", "escalanorte"], lon2000: j2000("Sco", 19, 23), mag: 2.7, constelacao: "Libra", natureza: "Júpiter/Mercúrio/Marte", texto: "Balança Norte; honras, riqueza, distinção, mente brilhante e sucesso na política, escrita, esportes e religião; moderação contra melancolia." },
    { nome: "Unukalhai", aliases: ["unukalhai", "alphaserpentis"], lon2000: j2000("Sco", 22, 4), mag: 2.8, constelacao: "Serpente", natureza: "Saturno/Marte", texto: "Coração da Serpente; sucesso na política, escrita ou disputas, porém com risco de queda súbita, acidentes e turbulências amorosas." },
    { nome: "Agena", aliases: ["agena", "hadar"], lon2000: j2000("Sco", 23, 48), mag: 0.61, constelacao: "Centauro", natureza: "Vênus/Júpiter", texto: "Boa saúde, moral elevada e sucesso junto ao público; pede discernimento para evitar desilusões no amor." },
    { nome: "Toliman", aliases: ["toliman", "bungula", "alphacentauri"], lon2000: j2000("Sco", 29, 36), mag: -0.27, constelacao: "Centauro", natureza: "Vênus/Júpiter", texto: "Aprendizado filosófico e oculto, autoanálise, honras, beneficência, amizades, refinamento e posição elevada; pede flexibilidade nas relações." },
    { nome: "Kornephoros", aliases: ["kornephoros"], lon2000: j2000("Sag", 1, 5), mag: 2.8, constelacao: "Hércules", natureza: "Mercúrio", texto: "Firmeza de propósito, força de caráter, natureza ardente e paixões intensas que pedem direção." },
    { nome: "Dschubba", aliases: ["dschubba", "isidis"], lon2000: j2000("Sag", 2, 34), mag: 2.5, constelacao: "Escorpião", natureza: "Marte/Saturno", texto: "Pesquisa em segredos e coisas ocultas, paciência estratégica e habilidade em disputas; cautela contra agressividade súbita." },
    { nome: "Akrab", aliases: ["akrab", "acrab", "graffias"], lon2000: j2000("Sag", 3, 11), mag: 2.9, constelacao: "Escorpião", natureza: "Marte/Saturno", texto: "Coroa do Escorpião; confere poder, honra e riquezas materiais, porém transitórias, pedindo retidão contra malícia e enfermidades contagiosas." },
    { nome: "Marfik", aliases: ["marfik"], lon2000: j2000("Sag", 5, 36), mag: 3.8, constelacao: "Ofiúco", natureza: "Saturno/Vênus", texto: "Coração bondoso e apaixonado, aptidão para cura com ervas; pede critério para não ser facilmente seduzido." },
    { nome: "Antares", aliases: ["antares"], lon2000: j2000("Sag", 9, 46), mag: 0.98, constelacao: "Escorpião", natureza: "Marte/Júpiter/Mercúrio", texto: "Coração do Escorpião, Estrela Real; espírito de aventura, coragem, honras e obstinação, exigindo medida contra perdas súbitas e atenção aos olhos." },
    { nome: "Rastaban", aliases: ["rastaban", "alwaid"], lon2000: j2000("Sag", 11, 58), mag: 3.0, constelacao: "Dragão", natureza: "Saturno/Marte/Júpiter", texto: "Olho do Dragão; natureza honrosa e impulsiva, favorável para astrologia, escrita, esportes e finanças." },
    { nome: "Ras Algethi", aliases: ["rasalgethi"], lon2000: j2000("Sag", 16, 9), mag: 3.5, constelacao: "Hércules", natureza: "Marte/Vênus/Mercúrio", texto: "Fixação no propósito, força de caráter, índole ardente e paixões intensas que exigem canalização construtiva." },
    { nome: "Sabik", aliases: ["sabik"], lon2000: j2000("Sag", 17, 58), mag: 2.6, constelacao: "Ofiúco", natureza: "Saturno/Vênus", texto: "Alerta contra desperdício e dispersão de energia, pedindo constância ética e foco." },
    { nome: "Atria", aliases: ["atria", "atrios"], lon2000: j2000("Sag", 20, 54), mag: 1.9, constelacao: "Triângulo Austral", natureza: "Mercúrio/Júpiter", texto: "Natureza justa, sincera e benevolente; interesse por arquitetura, geometria e obras construtivas." },
    { nome: "Ras Alhague", aliases: ["rasalhague"], lon2000: j2000("Sag", 22, 27), mag: 2.1, constelacao: "Ofiúco", natureza: "Saturno/Vênus", texto: "Cabeça de Ofiúco; vocação para cura, medicina e estudos místicos; atenção a infecções, medicamentos e questões afetivas." },
    { nome: "Lesath", aliases: ["lesath"], lon2000: j2000("Sag", 24, 1), mag: 2.8, constelacao: "Escorpião", natureza: "Mercúrio/Marte", texto: "Ferrão do Escorpião; exige prudência com ácidos, venenos, acidentes e procedimentos cirúrgicos." },
    { nome: "Shaula", aliases: ["shaula"], lon2000: j2000("Sag", 24, 35), mag: 1.63, constelacao: "Escorpião", natureza: "Mercúrio/Marte", texto: "Vitória em cercos e provações, pressão espiritual para lucidez; requer cautela contra venenos, acidentes e excessos." },
    { nome: "Aculeus", aliases: ["aculeus"], lon2000: j2000("Sag", 25, 44), mag: 4.2, constelacao: "Escorpião", natureza: "Marte/Lua", texto: "Mente afiada e penetrante; pede cuidados com a visão quando afligida sobre luminares e equilíbrio contra rigor extremo." },
    { nome: "Etamin", aliases: ["etamin", "eltanin"], lon2000: j2000("Sag", 27, 58), mag: 2.4, constelacao: "Dragão", natureza: "Saturno/Marte/Júpiter", texto: "Apreço pela solidão, boa concentração, estudos filosóficos e esotéricos; recomenda transparência para preservar o prestígio." },
    { nome: "Acumen", aliases: ["acumen", "perspicen"], lon2000: j2000("Sag", 28, 45), mag: 3.3, constelacao: "Escorpião", natureza: "Marte/Lua", texto: "Mesma natureza de Aculeus; mente aguçada, porém vulnerável na visão quando afligida sobre luminares e sujeita a rigidez de pensamento." },
    { nome: "Sinistra", aliases: ["sinistra"], lon2000: j2000("Sag", 29, 45), mag: 3.32, constelacao: "Ofiúco", natureza: "Saturno/Vênus", texto: "Mão esquerda de Ofiúco; recomenda retidão moral e cautela contra escândalos e intoxicações." },
    { nome: "Spiculum", aliases: ["spiculum"], lon2000: j2000("Cap", 1, 4), mag: 6.0, constelacao: "Sagitário", natureza: "Marte/Lua", texto: "Nebulosa no arco do Arqueiro; atenção à saúde ocular e ao abatimento melancólico quando afligida." },
    { nome: "Alnasl", aliases: ["alnasl"], lon2000: j2000("Cap", 1, 16), mag: 3.1, constelacao: "Sagitário", natureza: "Marte/Lua", texto: "Ponta da flecha do Arqueiro; pede cuidado preventivo com a visão e foco direcionado." },
    { nome: "Polis", aliases: ["polis"], lon2000: j2000("Cap", 3, 13), mag: 3.0, constelacao: "Sagitário", natureza: "Júpiter/Marte", texto: "Ambições elevadas, percepção afiada, veracidade, força espiritual e sucesso em posições de comando." },
    { nome: "Kaus Media", aliases: ["kausmedia", "kausmedius"], lon2000: j2000("Cap", 4, 35), mag: 2.8, constelacao: "Sagitário", natureza: "Marte/Júpiter", texto: "Favorável a obras permanentes, fundações, educação, popularidade e muitos amigos; atenção a conflitos políticos." },
    { nome: "Kaus Australis", aliases: ["kausaustralis"], lon2000: j2000("Cap", 5, 5), mag: 2.0, constelacao: "Sagitário", natureza: "Marte/Júpiter", texto: "Natureza silenciosa, vigor físico, intelecto afiado, movimento rápido e espírito incansável." },
    { nome: "Kaus Borealis", aliases: ["kausborealis"], lon2000: j2000("Cap", 6, 19), mag: 2.9, constelacao: "Sagitário", natureza: "Mercúrio/Marte", texto: "Promoção de ideais elevados e humanos, estímulo intelectual, iniciativa empreendedora e senso de justiça." },
    { nome: "Facies", aliases: ["facies"], lon2000: j2000("Cap", 8, 16), mag: 5.9, constelacao: "Sagitário", natureza: "Sol/Marte", texto: "Energia combativa pura, liderança, perfeccionismo e coragem diante do risco; exige cautela com acidentes, fraturas e visão." },
    { nome: "Nunki", aliases: ["nunki", "pelasgus"], lon2000: j2000("Cap", 12, 23), mag: 2.1, constelacao: "Sagitário", natureza: "Júpiter/Mercúrio", texto: "Veracidade, otimismo, mente religiosa, oratória, amor por viagens e autoridade em negócios e assuntos de Estado." },
    { nome: "Ascella", aliases: ["ascella"], lon2000: j2000("Cap", 13, 38), mag: 2.7, constelacao: "Sagitário", natureza: "Júpiter/Mercúrio", texto: "Boa sorte, felicidade duradoura, dons valiosos e estima afetiva; atenção a queimaduras e substâncias tóxicas." },
    { nome: "Manubrium", aliases: ["manubrium"], lon2000: j2000("Cap", 14, 59), mag: 3.0, constelacao: "Sagitário", natureza: "Sol/Marte", texto: "Heroísmo, coragem, alto desempenho físico, intelecto e estratégia; atenção a fogo, calor e olhos." },
    { nome: "Vega", aliases: ["vega"], lon2000: j2000("Cap", 15, 19), mag: 0.03, constelacao: "Lira", natureza: "Vênus/Mercúrio", texto: "Sorte na política, talento artístico, generosidade e praticidade; fama expressiva que pede constância e integridade." },
    { nome: "Sheliak", aliases: ["sheliak"], lon2000: j2000("Cap", 18, 53), mag: 3.5, constelacao: "Lira", natureza: "Vênus/Mercúrio", texto: "Talento artístico e musical elevado, pensamento independente; pede prudência no trato com autoridades e nas paixões." },
    { nome: "Dheneb", aliases: ["dheneb", "denebokab"], lon2000: j2000("Cap", 19, 48), mag: 3.0, constelacao: "Águia", natureza: "Marte/Júpiter", texto: "Capacidade de comando, artes marciais, liberalidade e beneficência." },
    { nome: "Sulaphat", aliases: ["sulaphat"], lon2000: j2000("Cap", 21, 55), mag: 3.3, constelacao: "Lira", natureza: "Vênus/Mercúrio", texto: "Natureza harmoniosa, poética, musical, científica e artística, pedindo retidão nos bens materiais." },
    { nome: "Peacock", aliases: ["peacock", "pavao"], lon2000: j2000("Cap", 23, 49), mag: 2.1, constelacao: "Pavão", natureza: "Vênus/Mercúrio/Saturno", texto: "Gosto pela exposição e prestígio visual, acompanhados de longevidade e possível fama; moderar a vaidade." },
    { nome: "Terebellum", aliases: ["terebellum", "terebelum"], lon2000: j2000("Cap", 25, 51), mag: 4.8, constelacao: "Sagitário", natureza: "Vênus/Saturno", texto: "Força, poder, ascensão na vida, riquezas e astúcia; pede retidão para preservar o bom nome." },
    { nome: "Tarazed", aliases: ["tarazed"], lon2000: j2000("Aqu", 0, 56), mag: 2.8, constelacao: "Águia", natureza: "Marte/Júpiter", texto: "Imaginação poderosa, vontade firme, paixões intensas, clarividência, fama e mente vigorosa." },
    { nome: "Sham", aliases: ["sham", "farsa"], lon2000: j2000("Aqu", 1, 4), mag: 4.4, constelacao: "Flecha", natureza: "Marte/Vênus", texto: "Temperamento combativo e argumentativo, pedindo serenidade contra ciúme e disputas acirradas." },
    { nome: "Albireo", aliases: ["albireo"], lon2000: j2000("Aqu", 1, 15), mag: 3.2, constelacao: "Cisne", natureza: "Vênus/Mercúrio", texto: "Aparência e disposição contemplativa, culta, artística e agradável." },
    { nome: "Altair", aliases: ["altair"], lon2000: j2000("Aqu", 1, 47), mag: 0.77, constelacao: "Águia", natureza: "Marte/Júpiter", texto: "A Águia; coragem, vontade indomável, caráter dominante, astrologia, escrita, imaginação e fortuna súbita; moderação contra impulsividade." },
    { nome: "Algedi", aliases: ["algedi", "giediprima"], lon2000: j2000("Aqu", 3, 46), mag: 3.2, constelacao: "Capricórnio", natureza: "Vênus/Marte", texto: "Beneficência, acontecimentos peculiares, romances marcantes e grande fortuna." },
    { nome: "Dabih", aliases: ["dabih"], lon2000: j2000("Aqu", 4, 3), mag: 3.2, constelacao: "Capricórnio", natureza: "Vênus/Saturno", texto: "Favorável para práticas de cura; pede equilíbrio emocional contra melancolia e conflitos afetivos." },
    { nome: "Bos", aliases: ["bos"], lon2000: j2000("Aqu", 5, 34), mag: 5.0, constelacao: "Capricórnio", natureza: "Saturno/Vênus", texto: "Intelecto afiado, excelente para negócios, estratégia, análise e organização." },
    { nome: "Albali", aliases: ["albali"], lon2000: j2000("Aqu", 11, 43), mag: 3.8, constelacao: "Aquário", natureza: "Marte/Mercúrio", texto: "Boa fortuna acompanhada de provas ou perseguições que pedem prudência e firmeza." },
    { nome: "Dorsum", aliases: ["dorsum", "dorso"], lon2000: j2000("Aqu", 13, 51), mag: 4.2, constelacao: "Capricórnio", natureza: "Saturno/Júpiter", texto: "Associada às reviravoltas da fortuna; cautela tradicional com picadas de animais venenosos." },
    { nome: "Alnair", aliases: ["alnair", "antuan"], lon2000: j2000("Aqu", 15, 54), mag: 1.73, constelacao: "Grou", natureza: "Mercúrio/Júpiter", texto: "Natureza ativa, vigilante, amável, idealista, devotada e apaixonada pela astronomia." },
    { nome: "Castra", aliases: ["castra"], lon2000: j2000("Aqu", 20, 12), mag: 4.7, constelacao: "Capricórnio", natureza: "Saturno/Júpiter", texto: "Temperamento intenso que exige autodomínio; associada também à conquista de uma velhice virtuosa." },
    { nome: "Nashira", aliases: ["nashira"], lon2000: j2000("Aqu", 21, 47), mag: 3.8, constelacao: "Capricórnio", natureza: "Saturno/Júpiter", texto: "Escrita, governo, religião e capacidade de superar o mal e as adversidades." },
    { nome: "Kitalpha", aliases: ["kitalpha"], lon2000: j2000("Aqu", 23, 7), mag: 4.1, constelacao: "Cavalo Menor", natureza: "Mercúrio/Vênus", texto: "Amizade, sagacidade e fama; recomenda moderação contra frivolidade e busca excessiva de prazeres." },
    { nome: "Sadalsuud", aliases: ["sadalsuud"], lon2000: j2000("Aqu", 23, 46), mag: 3.1, constelacao: "Aquário", natureza: "Saturno/Mercúrio", texto: "Fortuna das Fortunas; astrologia, governo, negócios, visão original, encanto pessoal e temperança." },
    { nome: "Deneb Algedi", aliases: ["denebalgedi"], lon2000: j2000("Aqu", 23, 50), mag: 3.0, constelacao: "Capricórnio", natureza: "Saturno/Júpiter", texto: "Estrela Beheniana; liderança sábia, glória e fama, equilíbrio entre alegria e tristeza, pedindo cautela contra traições." },
    { nome: "Sadr", aliases: ["sadr", "sador"], lon2000: j2000("Aqu", 24, 50), mag: 2.3, constelacao: "Cisne", natureza: "Júpiter/Saturno", texto: "Comando, acúmulo de riquezas, artes, amor pela água e afinidade com voos ou horizontes elevados." },
    { nome: "Gienah Cygni", aliases: ["gienahcygni"], lon2000: j2000("Aqu", 27, 45), mag: 2.46, constelacao: "Cisne", natureza: "Vênus/Mercúrio", texto: "A Asa do Cisne; ascensão a grandes alturas, exigindo prudência para evitar quedas súbitas." },
    { nome: "Sadalmelik", aliases: ["sadalmelik"], lon2000: j2000("Pis", 3, 46), mag: 3.2, constelacao: "Aquário", natureza: "Saturno/Mercúrio", texto: "A Sorte do Rei; proeminência, sucesso, originalidade, inventividade e estudos ocultos; cautela contra reveses bruscos." },
    { nome: "Fomalhaut", aliases: ["fomalhaut"], lon2000: j2000("Pis", 3, 52), mag: 1.16, constelacao: "Peixe Austral", natureza: "Vênus/Mercúrio", texto: "Estrela Real (Observador do Sul); grandes e duradouras honrarias, fama, fé, magia e alquimia; requer critério nas companhias." },
    { nome: "Deneb Adige", aliases: ["denebadige", "deneb"], lon2000: j2000("Pis", 5, 16), mag: 1.25, constelacao: "Cisne", natureza: "Vênus/Mercúrio", texto: "Inteligência criativa e original, astrologia, escrita e boa projeção junto ao público." },
    { nome: "Sadalachbia", aliases: ["sadalachbia"], lon2000: j2000("Pis", 6, 43), mag: 4.0, constelacao: "Aquário", natureza: "Vênus/Mercúrio", texto: "A Estrela das Coisas Escondidas; sucesso em empreendimentos, charme pessoal e facilidade para encontrar o que estava oculto ou perdido." },
    { nome: "Skat", aliases: ["skat", "scheat_aquarii"], lon2000: j2000("Pis", 8, 52), mag: 3.5, constelacao: "Aquário", natureza: "Saturno/Júpiter", texto: "Boa fortuna, encanto pessoal, felicidade duradoura, sensibilidade, estudos ocultos e muitos amigos." },
    { nome: "Achernar", aliases: ["achernar"], lon2000: j2000("Pis", 15, 19), mag: 0.46, constelacao: "Erídano", natureza: "Júpiter", texto: "A Foz do Rio; sucesso repentino em cargos públicos, benefícios elevados e acesso a grandes honras." },
    { nome: "Markab", aliases: ["markab"], lon2000: j2000("Pis", 23, 29), mag: 2.6, constelacao: "Pégaso", natureza: "Marte/Mercúrio/Vênus", texto: "Honras e riquezas, mas pede atenção a questões literárias e jurídicas, acidentes e cirurgias." },
    { nome: "Sadalbari", aliases: ["sadalbari"], lon2000: j2000("Pis", 24, 23), mag: 3.7, constelacao: "Pégaso", natureza: "Marte/Mercúrio", texto: "Sorte do Esplêndido; ambição, intuição, entusiasmo, afinidade com o mar e conhecimento de ervas de cura; evitar caprichos." },
    { nome: "Matar", aliases: ["matar"], lon2000: j2000("Pis", 25, 43), mag: 3.1, constelacao: "Pégaso", natureza: "Marte/Mercúrio", texto: "Chuva Afortunada; ambição, intuição, entusiasmo, ligação com viagens marítimas e conhecimento de ervas medicinais." },
    { nome: "Azelfafage", aliases: ["azelfafage", "azalfafage"], lon2000: j2000("Pis", 28, 17), mag: 4.8, constelacao: "Cisne", natureza: "Vênus", texto: "Natureza contemplativa, culta e adaptável, com apreço pelas artes e pela água; talentos que florescem na maturidade." }
];

const BY_ALIAS = new Map();
for (const s of PDF_STARS_DATA) {
    BY_ALIAS.set(normKey(s.nome), s);
    for (const al of (s.aliases || [])) BY_ALIAS.set(normKey(al), s);
}

/**
 * Enriquece a lista de estrelas do catálogo existente e adiciona as ausentes do PDF.
 */
function enrichStarsCatalog(rawList = []) {
    const seen = new Set();
    const merged = rawList.map((star) => {
        const key = normKey(star.nome || star.name || star.estrela);
        seen.add(key);
        const pdfInfo = BY_ALIAS.get(key);
        if (!pdfInfo) return star;

        // Preserva os campos técnicos originais e enriquece texto/mag/natureza quando mais completos
        const textoAtual = String(star.texto || star.significado || star.descricao || "").trim();
        const textoFinal = pdfInfo.texto.length > textoAtual.length ? pdfInfo.texto : (textoAtual || pdfInfo.texto);

        return {
            ...star,
            mag: star.mag ?? pdfInfo.mag,
            constelacao: star.constelacao || pdfInfo.constelacao,
            natureza: star.natureza || pdfInfo.natureza,
            texto: textoFinal,
            significado: textoFinal
        };
    });

    // Inclui estrelas do PDF que não existiam no catálogo original
    for (const pdfStar of PDF_STARS_DATA) {
        const k = normKey(pdfStar.nome);
        const jaExiste = seen.has(k) || (pdfStar.aliases || []).some((a) => seen.has(normKey(a)));
        if (jaExiste) continue;
        merged.push({
            nome: pdfStar.nome,
            estrela: pdfStar.nome,
            lon2000: pdfStar.lon2000,
            lon: pdfStar.lon2000,
            mag: pdfStar.mag,
            constelacao: pdfStar.constelacao,
            natureza: pdfStar.natureza,
            texto: pdfStar.texto,
            significado: pdfStar.texto
        });
        seen.add(k);
    }

    return merged;
}

/**
 * Aplica o enriquecimento diretamente sobre os contatos natais já calculados (estrelasConjuncoes).
 */
const HOUSE_SYNTHESIS_FOR_STARS = {
    1: "o temperamento primário, a vitalidade física e a postura espontânea com que você inicia projetos (Casa 1)",
    2: "a gestão de recursos próprios, o sustento material e o ritmo cotidiano (Casa 2)",
    3: "os estudos práticos, a comunicação diária e a circulação de ideias (Casa 3)",
    4: "as raízes familiares, a vida privada, o lar e o patrimônio imóvel (Casa 4)",
    5: "a expressão criativa, os projetos autorais e os envolvimentos afetivos (Casa 5)",
    6: "a rotina técnica, os deveres diários e os cuidados preventivos com a saúde (Casa 6)",
    7: "o casamento, as parcerias duradouras, as sociedades e os contratos formais (Casa 7)",
    8: "os recursos compartilhados, as finanças conjuntas e os processos de renovação (Casa 8)",
    9: "os estudos superiores, a visão filosófica, as leis e a expansão de horizontes (Casa 9)",
    10: "a vocação, o ofício, a autoridade profissional e a reputação pública (Casa 10)",
    11: "as amizades leais, as redes de confiança e os frutos de longo prazo da carreira (Casa 11)",
    12: "a vida interior, o recolhimento estratégico e a proteção nos bastidores (Casa 12)"
};

const PLANET_SYNTHESIS_FOR_STARS = {
    Sol: "o senso de propósito, a liderança e a busca por reconhecimento legítimo",
    Lua: "o ritmo emocional, a memória prática e a estabilidade cotidiana",
    Mercúrio: "o raciocínio analítico, a escrita, os estudos e a destreza técnica",
    Vênus: "a diplomacia, a concórdia, o senso estético e a construção de alianças",
    Marte: "a iniciativa executiva, a coragem defensiva e a capacidade de enfrentar desafios",
    Júpiter: "o juízo ético, a expansão de horizontes e a proteção institucional",
    Saturno: "a disciplina estrutural, a prudência estratégica e a solidez de longo prazo"
};

function buildFixedStarInfluence({ starNature, contactTarget, houseNumber, baseKeywords, contactMeaning, isPartile }) {
    const isAngle = ["Ascendente", "Meio do Céu", "Descendente", "Fundo do Céu"].includes(contactTarget);
    const esfera = isAngle
        ? (HOUSE_SYNTHESIS_FOR_STARS[houseNumber] || `os temas da Casa ${houseNumber}`)
        : `${PLANET_SYNTHESIS_FOR_STARS[contactTarget] || "a atuação deste astro"} na Casa ${houseNumber}`;

    const seloPartil = isPartile
        ? " Por estar em conjunção partil (orbe ≤ 1°), essa assinatura atua de forma nítida e recorrente ao longo da trajetória."
        : "";

    const baseClean = String(baseKeywords || "").trim().replace(/\.$/, "");
    const meaningPart = contactMeaning ? ` Com ${contactTarget}: ${String(contactMeaning).trim().replace(/\.$/, "")}.` : "";
    return `${baseClean}.${meaningPart} Essa combinação projeta sua força diretamente sobre ${esfera}.${seloPartil}`.trim();
}

/**
 * Aplica o enriquecimento diretamente sobre os contatos natais já calculados (estrelasConjuncoes),
 * sintetizando a esfera de atuação sem listagens cruas de tópicos das casas.
 */
function enrichStarContacts(contacts = []) {
    return (contacts || []).map((c) => {
        const pdfInfo = BY_ALIAS.get(normKey(c.estrela || c.nome));
        const textoAtual = String(c.texto || "").trim();
        const baseTexto = pdfInfo && pdfInfo.texto.length > textoAtual.length ? pdfInfo.texto : textoAtual;
        const natureza = c.natureza || pdfInfo?.natureza || "";
        const houseNum = Number(c.casa || c.house) || 1;
        const alvo = c.alvo || `Casa ${houseNum}`;
        const isPartile = Boolean(c.partil) || (c.orb !== null && c.orb !== undefined && Number(c.orb) <= 1.0);

        const textoLimpo = baseTexto
            .replace(/Sua natureza de [^.]*atua (?:na cúspide d[oa]|sobre) [^.]+\./gi, "")
            .replace(/Na tradição clássica \(Ptolomeu e al-Ṣūfī\), sua natureza de [^.]+\./gi, "")
            .replace(/\s{2,}/g, " ")
            .trim();

        const jaSintetizado = textoLimpo.includes("Essa combinação projeta sua força diretamente sobre");
        const textoFinal = (!jaSintetizado && alvo && !String(alvo).startsWith("Casa "))
            ? buildFixedStarInfluence({
                starNature: natureza,
                contactTarget: alvo,
                houseNumber: houseNum,
                baseKeywords: textoLimpo,
                contactMeaning: "",
                isPartile
            })
            : textoLimpo;

        return {
            ...c,
            mag: c.mag ?? pdfInfo?.mag ?? null,
            constelacao: c.constelacao || pdfInfo?.constelacao || "",
            natureza,
            texto: sanitizeTextSafe(textoFinal)
        };
    });
}

module.exports = {
    PDF_STARS_DATA,
    HOUSE_SYNTHESIS_FOR_STARS,
    PLANET_SYNTHESIS_FOR_STARS,
    buildFixedStarInfluence,
    enrichStarsCatalog,
    enrichStarContacts
};