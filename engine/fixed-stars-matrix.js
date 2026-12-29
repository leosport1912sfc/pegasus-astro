/* ==========================================================================
   MATRIZ CLÁSSICA DE ESTRELAS FIXAS (ESTRELA + PLANETA / ÂNGULO)
   ========================================================================== */

const TARGET_LIFE_AREA = {
    Sol: "honras públicas, vitalidade, autoridade, destino e figura paterna",
    Lua: "temperamento, saúde física, finanças cotidianas, popularidade e figura materna",
    Mercúrio: "mente, escrita, fala, negócios, estudos e destreza técnica",
    Vênus: "afetos, casamento, artes, estética, prazeres e sociabilidade",
    Marte: "coragem, disputas, energia física, cortes/acidentes e ambição combativa",
    Júpiter: "riqueza, prestígio jurídico/religioso, sabedoria, cargos elevados e proteção",
    Saturno: "disciplina, propriedades, isolamento, provações, longevidade e responsabilidade",
    Ascendente: "aparência, constituição física, temperamento base e rumo geral da vida",
    "Meio do Céu": "carreira, fama, reputação pública e realizações máximas",
    Descendente: "casamento, sócios, contratos e inimigos declarados",
    "Fundo do Céu": "lar, família, patrimônio imobiliário, raízes e fim da vida"
};

const HOUSE_FALLBACK_AREA = {
    1: "aparência, constituição física, temperamento base e rumo geral da vida",
    2: "recursos financeiros, sustento próprio e bens móveis",
    3: "comunicação, estudos, escrita, irmãos e deslocamentos curtos",
    4: "lar, família, patrimônio imobiliário, raízes e fim da vida",
    5: "criatividade, prazeres, romances e filhos",
    6: "rotina de trabalho, serviço técnico e cuidados com a saúde",
    7: "casamento, sócios, contratos e parcerias abertas",
    8: "recursos compartilhados, partilhas e transformações profundas",
    9: "ensino superior, filosofia, leis, fé e viagens longas",
    10: "carreira, fama, reputação pública e realizações máximas",
    11: "amizades fiéis, alianças influentes e realizações coletivas",
    12: "vida interior, privacidade, recolhimento e bastidores"
};

const FIXED_STARS_MATRIX = {
    // ÁRIES
    "Deneb Kaitos": {
        geral: "Isolamento, provações e necessidade de autodisciplina.",
        solMc: "Reveses profissionais que exigem recomeço.",
        luaAsc: "Melancolia, introspecção e saúde sensível.",
        dscIc: "Distanciamento afetivo ou restrições familiares.",
        mercurio: "Mente séria e introspectiva.",
        venus: "Frustrações amorosas ou atrasos.",
        marte: "Impulsividade contida ou riscos físicos.",
        jupSat: "Sobriedade e superação lenta de crises."
    },
    Algenib: {
        geral: "Mente rápida, oratória incisiva e ambição.",
        solMc: "Destaque intelectual ou político, risco de polêmicas.",
        luaAsc: "Espírito inquieto, rápido e combativo.",
        dscIc: "Debates intensos em parcerias ou no lar.",
        mercurio: "Eloquência brilhante e escrita afiada.",
        venus: "Paixões rápidas e gosto por artes dinâmicas.",
        marte: "Coragem e iniciativa, risco de precipitação.",
        jupSat: "Autoridade intelectual ou rigor moral."
    },
    Alpheratz: {
        geral: "Honras, popularidade, independência e charme.",
        solMc: "Fama, sucesso público e apoio de poderosos.",
        luaAsc: "Graça pessoal, magnetismo e boa fortuna.",
        dscIc: "Casamento afortunado e harmonia familiar.",
        mercurio: "Sucesso literário e diplomacia.",
        venus: "Beleza, amor correspondido e prosperidade.",
        marte: "Energia bem direcionada e vitórias sociais.",
        jupSat: "Riqueza estável e respeito duradouro."
    },
    "Baten Kaitos": {
        geral: "Mudanças forçadas, obstáculos e resiliência.",
        solMc: "Quedas seguidas de reconstrução sólida.",
        luaAsc: "Prudência extrema e desafios em viagens.",
        dscIc: "Separações ou responsabilidades domésticas pesadas.",
        mercurio: "Foco em problemas complexos.",
        venus: "Sacrifícios nos afetos.",
        marte: "Resistência física e lutas silenciosas.",
        jupSat: "Maturidade conquistada após provações."
    },
    "Al Pherg": {
        geral: "Determinação, sucesso tardio e organização.",
        solMc: "Ascensão gradual e autoridade consolidada.",
        luaAsc: "Temperamento perseverante e realista.",
        dscIc: "Parcerias duradouras e patrimônio sólido.",
        mercurio: "Planejamento estratégico.",
        venus: "Lealdade e estabilidade afetiva.",
        marte: "Esforço contínuo e disciplinado.",
        jupSat: "Grande capacidade administrativa."
    },

    // TOURO
    Mirach: {
        geral: "Encanto pessoal, generosidade e sorte nos afetos.",
        solMc: "Popularidade, prestígio artístico e simpatia pública.",
        luaAsc: "Beleza, doçura e facilidade para atrair ajuda.",
        dscIc: "Casamento feliz e ambiente familiar acolhedor.",
        mercurio: "Expressão poética e conciliadora.",
        venus: "Máxima expressão de charme e prosperidade.",
        marte: "Paixão intensa e protetora.",
        jupSat: "Benevolência e estabilidade material."
    },
    Mira: {
        geral: "Prudência, paciência e sabedoria nas crises.",
        solMc: "Sucesso discreto após longa preparação.",
        luaAsc: "Natureza reservada, cautelosa e observadora.",
        dscIc: "Relações baseadas em compromisso e paciência.",
        mercurio: "Pensamento profundo e investigativo.",
        venus: "Afetos maduros e reservados.",
        marte: "Ação calculada, sem desperdício de energia.",
        jupSat: "Domínio técnico e prudência financeira."
    },
    Sheratan: {
        geral: "Audácia, força física, iniciativa e espírito pioneiro.",
        solMc: "Liderança corajosa e conquistas por mérito próprio.",
        luaAsc: "Postura direta, vigor físico, alerta para cortes/imprudência.",
        dscIc: "Parcerias dinâmicas ou disputas por autonomia.",
        mercurio: "Raciocínio rápido e direto.",
        venus: "Independência afetiva e paixão intensa.",
        marte: "Coragem extrema, risco de acidentes se mal aspectado.",
        jupSat: "Firmeza de comando e resistência."
    },
    Hamal: {
        geral: "Liderança firme, independência e teimosia.",
        solMc: "Autoridade incontestável, mas sujeita a oposição.",
        luaAsc: "Vontade forte, obstinação e vigor.",
        dscIc: "Tensão por controle nas relações ou família.",
        mercurio: "Opiniões firmes e debate incisivo.",
        venus: "Paixões intensas e possessividade.",
        marte: "Força combativa e determinação.",
        jupSat: "Rigor administrativo e senso de comando."
    },
    Schedar: {
        geral: "Dignidade, senso estético e respeito social.",
        solMc: "Honrarias por meio de postura ética e elegância.",
        luaAsc: "Nobreza de caráter, bom gosto e autocontrole.",
        dscIc: "União respeitável e tradição familiar.",
        mercurio: "Comunicação refinada e diplomática.",
        venus: "Charme maduro e sucesso artístico.",
        marte: "Ambição canalizada com elegância.",
        jupSat: "Prestígio institucional e estabilidade."
    },
    Almach: {
        geral: "Alegria, talento artístico, popularidade e prosperidade.",
        solMc: "Reconhecimento público e sucesso em artes ou diplomacia.",
        luaAsc: "Temperamento afável, magnético e afortunado.",
        dscIc: "Casamento harmonioso e lar próspero.",
        mercurio: "Talento para música, escrita e oratória.",
        venus: "Sorte excepcional no amor e nas finanças.",
        marte: "Carisma ativo e entusiasmo.",
        jupSat: "Abundância e proteção social."
    },
    Menkar: {
        geral: "Peso emocional, provações e resiliência diante de perdas.",
        solMc: "Desafios públicos que testam a integridade.",
        luaAsc: "Sensibilidade profunda, alerta para saúde ou melancolia.",
        dscIc: "Provações familiares ou heranças complexas.",
        mercurio: "Foco em temas sérios ou sombrios.",
        venus: "Dificuldades afetivas que geram amadurecimento.",
        marte: "Resistência sob pressão extrema.",
        jupSat: "Sabedoria adquirida pelo sofrimento."
    },
    Zaurak: {
        geral: "Seriedade, senso de dever e melancolia reflexiva.",
        solMc: "Responsabilidade pública pesada e respeito.",
        luaAsc: "Temperamento introspectivo, sério e perseverante.",
        dscIc: "Compromissos duradouros e deveres familiares.",
        mercurio: "Mente filosófica e concentrada.",
        venus: "Afetos profundos, porém pouco expansivos.",
        marte: "Disciplina rígida e autocontrole.",
        jupSat: "Autoridade sóbria e longevidade."
    },
    Capulus: {
        geral: "Energia incisiva, foco extremo e impulsividade.",
        solMc: "Conquistas rápidas por ousadia, risco de controvérsias.",
        luaAsc: "Agitação física e mental, atenção à visão/cabeça.",
        dscIc: "Conflitos abertos ou decisões bruscas.",
        mercurio: "Inteligência cortante e polemista.",
        venus: "Paixões avassaladoras e impulsivas.",
        marte: "Força bruta, coragem e risco de acidentes.",
        jupSat: "Determinação implacável."
    },
    Algol: {
        geral: "Intensidade extrema, crises transformadoras e poder magnético.",
        solMc: "Ascensão meteórica ou quedas drásticas; exige ética.",
        luaAsc: "Emoções vulcânicas, magnetismo forte, atenção à garganta/pescoço.",
        dscIc: "Relações intensas, paixões ou rupturas marcantes.",
        mercurio: "Mente penetrante, estratégica e sem filtros.",
        venus: "Paixões fatais e intensidade artística.",
        marte: "Coragem feroz e energia combativa extrema.",
        jupSat: "Poder de liderança em momentos de crise."
    },
    "Alcíone (Plêiades)": {
        geral: "Intuição aguçada, misticismo, ambição e inquietação.",
        solMc: "Destaque público ligado a causas, artes ou esoterismo.",
        luaAsc: "Sensibilidade psíquica forte, atenção aos olhos.",
        dscIc: "Emoções intensas na vida íntima e familiar.",
        mercurio: "Percepção sutil e interesse pelo oculto.",
        venus: "Romantismo intenso e sensibilidade estética.",
        marte: "Ambição inquieta e lutas emocionais.",
        jupSat: "Profundidade espiritual e provações íntimas."
    },

    // GÊMEOS
    Hyades: {
        geral: "Atividade mental intensa, versatilidade e oscilações materiais.",
        solMc: "Sucesso através da comunicação, ensino ou comércio.",
        luaAsc: "Mente inquieta, curiosa e emotiva; finanças variáveis.",
        dscIc: "Movimentação constante no lar ou parcerias.",
        mercurio: "Rapidez intelectual e grande capacidade de aprendizado.",
        venus: "Charme comunicativo, porém inconstante.",
        marte: "Energia mental elevada, risco de dispersão.",
        jupSat: "Organização de ideias complexas."
    },
    Ain: {
        geral: "Senso estético, diplomacia, persuasão e apoio financeiro.",
        solMc: "Prestígio social, talento artístico e boas alianças.",
        luaAsc: "Simpatia, boa expressão verbal e atração de recursos.",
        dscIc: "Harmonia nas parcerias e conforto doméstico.",
        mercurio: "Fala agradável, escrita fluida e poder de convencimento.",
        venus: "Refinamento, sorte financeira e afetiva.",
        marte: "Iniciativa diplomática e criatividade ativa.",
        jupSat: "Prosperidade estável e bom gosto."
    },
    Aldebarã: {
        geral: "Estrela Real; honras, coragem, liderança e prosperidade (exige retidão).",
        solMc: "Grande destaque público, liderança e sucesso material.",
        luaAsc: "Ambição elevada, coragem, integridade e fortuna.",
        dscIc: "Alianças poderosas e patrimônio sólido.",
        mercurio: "Inteligência estratégica e autoridade intelectual.",
        venus: "Prestígio social e paixões nobres.",
        marte: "Vitórias em disputas, coragem e força executiva.",
        jupSat: "Riqueza, cargos elevados e justiça."
    },
    Rigel: {
        geral: "Prestígio técnico/acadêmico, inventividade e ascensão por mérito.",
        solMc: "Fama duradoura, honras e autoridade profissional.",
        luaAsc: "Inteligência prática, ambição construtiva e boa sorte.",
        dscIc: "Parcerias sólidas e estabilidade familiar.",
        mercurio: "Brilhantismo científico, técnico ou literário.",
        venus: "Sucesso artístico e relações equilibradas.",
        marte: "Capacidade de execução e liderança técnica.",
        jupSat: "Sabedoria, riqueza e respeito institucional."
    },
    Bellatrix: {
        geral: "Estratégia rápida, coragem cívica e sucesso após disputas.",
        solMc: "Ascensão rápida em áreas competitivas, alerta para inveja.",
        luaAsc: "Espírito combativo, ágil e eloquente.",
        dscIc: "Parcerias desafiadoras ou debates no lar.",
        mercurio: "Oratória persuasiva e mente estratégica.",
        venus: "Charme magnético e ousadia afetiva.",
        marte: "Grande coragem e habilidade tática.",
        jupSat: "Liderança em crises e disciplina."
    },
    Capella: {
        geral: "Curiosidade intelectual, honras públicas e apoio de eruditos.",
        solMc: "Sucesso em ciências, artes, ensino ou vida pública.",
        luaAsc: "Mente inquieta, culta, amigável e adaptável.",
        dscIc: "Relações estimulantes intelectualmente.",
        mercurio: "Brilhantismo acadêmico e facilidade com idiomas.",
        venus: "Gosto refinado e popularidade social.",
        marte: "Iniciativa intelectual e espírito explorador.",
        jupSat: "Reconhecimento por saber e erudição."
    },
    Phact: {
        geral: "Inspiração artística, senso de oportunidade e exploração.",
        solMc: "Destaque em artes, viagens ou inovação.",
        luaAsc: "Espírito livre, otimista e intuitivo.",
        dscIc: "Parcerias leves e abertura a novas culturas.",
        mercurio: "Imaginação criativa e escrita fluida.",
        venus: "Sensibilidade artística e charme suave.",
        marte: "Coragem para desbravar novos caminhos.",
        jupSat: "Visão ampla e sabedoria prática."
    },
    Mintaka: {
        geral: "Mente analítica, organização, senso de justiça e estabilidade.",
        solMc: "Autoridade baseada em método, ética e competência.",
        luaAsc: "Racionalidade, prudência e equilíbrio emocional.",
        dscIc: "Contratos justos e ordem familiar.",
        mercurio: "Precisão lógica, matemática ou jurídica.",
        venus: "Afetos leais e estruturados.",
        marte: "Ação planejada e eficiente.",
        jupSat: "Excelente capacidade de gestão."
    },
    "El Nath": {
        geral: "Força de vontade, precisão técnica e capacidade de abrir caminhos.",
        solMc: "Sucesso por determinação e superação de barreiras.",
        luaAsc: "Vigor físico, franqueza e determinação.",
        dscIc: "Defesa firme da família e parcerias.",
        mercurio: "Argumentação forte e habilidade técnica.",
        venus: "Paixão decidida e lealdade.",
        marte: "Energia direcionada e vitórias práticas.",
        jupSat: "Autoridade conquistada pelo esforço."
    },
    Alnilam: {
        geral: "Honrarias públicas, responsabilidade e coordenação de projetos.",
        solMc: "Cargos de destaque, fama e liderança institucional.",
        luaAsc: "Dignidade, senso de dever e boa reputação.",
        dscIc: "Alianças influentes e prestígio familiar.",
        mercurio: "Visão administrativa e comunicação clara.",
        venus: "Popularidade e elegância social.",
        marte: "Capacidade de comando e execução.",
        jupSat: "Prosperidade sólida e respeito público."
    },
    "Al Hecka": {
        geral: "Determinação combativa, energia física e defesa de convicções.",
        solMc: "Sucesso em áreas que exigem firmeza e coragem.",
        luaAsc: "Temperamento resoluto, protetor e direto.",
        dscIc: "Postura defensiva no lar ou disputas contratuais.",
        mercurio: "Debate vigoroso e mente prática.",
        venus: "Intensidade afetiva e proteção aos seus.",
        marte: "Força física e determinação inabalável.",
        jupSat: "Disciplina rígida e resistência."
    },
    Betelgeuse: {
        geral: "Magnetismo, liderança, sucesso material e rápida ascensão.",
        solMc: "Grandes honras, fama e poder de realização.",
        luaAsc: "Carisma natural, coragem e boa fortuna.",
        dscIc: "Parcerias de destaque e prosperidade doméstica.",
        mercurio: "Inteligência brilhante e liderança intelectual.",
        venus: "Sucesso social e poder de atração.",
        marte: "Vitórias marcantes e energia executiva.",
        jupSat: "Riqueza e autoridade consolidada."
    },
    Menkalinan: {
        geral: "Agilidade mental e versatilidade, alerta contra dispersão.",
        solMc: "Sucesso dinâmico, exige foco para não perder ganhos.",
        luaAsc: "Mente rápida e inquieta; atenção em viagens.",
        dscIc: "Mudanças frequentes na rotina familiar.",
        mercurio: "Rapidez de raciocínio e habilidade técnica.",
        venus: "Sociabilidade intensa e variedade afetiva.",
        marte: "Ação veloz, risco de precipitação.",
        jupSat: "Adaptação inteligente a mudanças."
    },

    // CÂNCER
    Propus: {
        geral: "Expressão criativa, escrita, estudos e comunicação envolvente.",
        solMc: "Reconhecimento em literatura, ensino ou artes.",
        luaAsc: "Sensibilidade intelectual e simpatia.",
        dscIc: "Diálogo harmonioso no lar e parcerias.",
        mercurio: "Talento literário e facilidade de expressão.",
        venus: "Charme na fala e gosto pelas artes.",
        marte: "Iniciativa intelectual e criatividade.",
        jupSat: "Saber estruturado e didática."
    },
    "Tejat Posterior": {
        geral: "Habilidade manual/literária, diplomacia e negociação.",
        solMc: "Sucesso em comércio, mediação ou escrita.",
        luaAsc: "Natureza adaptável, gentil e comunicativa.",
        dscIc: "Bons acordos e paz doméstica.",
        mercurio: "Destreza mental e habilidade comercial.",
        venus: "Diplomacia e atração de parcerias benéficas.",
        marte: "Ação estratégica e negociadora.",
        jupSat: "Prudência em contratos e ensino."
    },
    Alhena: {
        geral: "Refinamento artístico, imaginação fértil e sensibilidade espiritual.",
        solMc: "Prestígio nas artes, ciências humanas ou espiritualidade.",
        luaAsc: "Intuição elevada, charme e empatia.",
        dscIc: "Relações baseadas em afinidade espiritual.",
        mercurio: "Mente inspirada, poética e filosófica.",
        venus: "Senso estético apurado e amor idealizado.",
        marte: "Defesa de ideais elevados.",
        jupSat: "Sabedoria simbólica e cultural."
    },
    Sírius: {
        geral: "Glória, ambição elevada, proteção de poderosos e grandes feitos.",
        solMc: "Fama, honras máximas e liderança incontestável.",
        luaAsc: "Carisma, coragem, sucesso material e proteção.",
        dscIc: "Alianças influentes e legado familiar marcante.",
        mercurio: "Inteligência brilhante e autoridade intelectual.",
        venus: "Prestígio social e paixões nobres.",
        marte: "Coragem heroica e vitórias decisivas.",
        jupSat: "Riqueza, justiça e cargos de alto comando."
    },
    Canopus: {
        geral: "Sabedoria, visão ampla, viagens longas e autoridade moral.",
        solMc: "Respeito público pela sabedoria, direito ou religião.",
        luaAsc: "Serenidade, profundidade e gosto por estudos.",
        dscIc: "Parcerias maduras e tradição familiar.",
        mercurio: "Erudição, filosofia e visão estratégica.",
        venus: "Afetos elevados e respeito mútuo.",
        marte: "Ação guiada por princípios éticos.",
        jupSat: "Grande autoridade espiritual ou jurídica."
    },
    Wasat: {
        geral: "Profundidade analítica e senso crítico, alerta contra pessimismo.",
        solMc: "Autoridade técnica ou científica, postura reservada.",
        luaAsc: "Natureza reflexiva, cautelosa e introspectiva.",
        dscIc: "Relações sérias e deveres familiares.",
        mercurio: "Mente investigativa, química ou analítica.",
        venus: "Reserva emocional e seletividade.",
        marte: "Persistência silenciosa.",
        jupSat: "Rigor intelectual e concentração."
    },
    Castor: {
        geral: "Brilhantismo intelectual, eloquência e sucesso na lei/comunicação.",
        solMc: "Fama como escritor, jurista, comunicador ou pensador.",
        luaAsc: "Agilidade mental, versatilidade e curiosidade.",
        dscIc: "Parcerias intelectuais e ambiente culto.",
        mercurio: "Excepcional capacidade verbal e escrita.",
        venus: "Charme intelectual e sociabilidade.",
        marte: "Argumentação rápida e incisiva.",
        jupSat: "Sucesso jurídico e acadêmico."
    },
    Pollux: {
        geral: "Audácia, espírito competitivo e superação de adversidades.",
        solMc: "Conquistas por luta e coragem, exige prudência.",
        luaAsc: "Temperamento forte, destemido e resiliente.",
        dscIc: "Disputas superadas com firmeza.",
        mercurio: "Mente incisiva, estratégica e sem rodeios.",
        venus: "Paixões intensas e coragem afetiva.",
        marte: "Força combativa e capacidade de virar o jogo.",
        jupSat: "Resistência extrema sob pressão."
    },
    Prócion: {
        geral: "Rapidez de raciocínio, iniciativa e sucesso imediato.",
        solMc: "Ascensão rápida pela inteligência e ação, exige constância.",
        luaAsc: "Espírito vivo, impaciente e empreendedor.",
        dscIc: "Decisões rápidas em parcerias ou mudanças.",
        mercurio: "Raciocínio veloz e talento comercial.",
        venus: "Entusiasmo afetivo e charme dinâmico.",
        marte: "Iniciativa fulminante e coragem.",
        jupSat: "Habilidade para aproveitar oportunidades."
    },

    // LEÃO
    Praesepe: {
        geral: "Sensibilidade profunda, instinto protetor e intuição.",
        solMc: "Liderança protetora, exige equilíbrio emocional.",
        luaAsc: "Intuição forte e empatia; atenção à visão e estômago.",
        dscIc: "Forte apego familiar e proteção ao lar.",
        mercurio: "Imaginação fértil e percepção psicológica.",
        venus: "Afetos profundos e devotados.",
        marte: "Defesa feroz da família e dos seus.",
        jupSat: "Cuidado com patrimônio e raízes."
    },
    "Asellus Borealis": {
        geral: "Coragem, espírito protetor e responsabilidade coletiva.",
        solMc: "Autoridade conquistada ao proteger causas ou grupos.",
        luaAsc: "Generosidade, coragem e franqueza.",
        dscIc: "Compromisso leal com família e parceiros.",
        mercurio: "Fala franca e mente protetora.",
        venus: "Lealdade e calor humano.",
        marte: "Coragem para defender os mais fracos.",
        jupSat: "Senso de dever cívico ou familiar."
    },
    "Asellus Australis": {
        geral: "Determinação e foco prático, alerta para atritos por franqueza.",
        solMc: "Sucesso por determinação direta, exige diplomacia.",
        luaAsc: "Temperamento vigoroso e prático.",
        dscIc: "Postura firme na gestão doméstica.",
        mercurio: "Comunicação direta e objetiva.",
        venus: "Paixão sincera, sem rodeios.",
        marte: "Ação decisiva e persistente.",
        jupSat: "Firmeza administrativa."
    },
    Acubens: {
        geral: "Astúcia estratégica, tenacidade e defesa do patrimônio/lar.",
        solMc: "Sucesso em gestão, pesquisa ou negócios estratégicos.",
        luaAsc: "Inteligência prática, memória forte e persistência.",
        dscIc: "Proteção sólida do patrimônio e da família.",
        mercurio: "Mente analítica, investigativa e estratégica.",
        venus: "Lealdade profunda e cuidado material.",
        marte: "Tenacidade combativa e defesa de território.",
        jupSat: "Construção paciente de segurança."
    },
    Algenubi: {
        geral: "Força de caráter, expressividade e firmeza diante de desafios.",
        solMc: "Autoridade firme e presença marcante.",
        luaAsc: "Coragem, orgulho nobre e resistência.",
        dscIc: "Firmeza na condução da família.",
        mercurio: "Expressão dramática e persuasiva.",
        venus: "Paixão intensa e criatividade.",
        marte: "Força de vontade inquebrantável.",
        jupSat: "Liderança austera e respeitada."
    },
    Alphard: {
        geral: "Intensidade emocional, magnetismo artístico e paixão profunda.",
        solMc: "Destaque nas artes, música ou áreas de intenso magnetismo.",
        luaAsc: "Sensibilidade profunda, carisma e intensidade afetiva.",
        dscIc: "Paixões marcantes e vínculos profundos.",
        mercurio: "Mente penetrante e expressão artística.",
        venus: "Grande poder de sedução e paixão intensa.",
        marte: "Desejos fortes; exige autocontrole.",
        jupSat: "Sabedoria emocional e profundidade."
    },
    Adhafera: {
        geral: "Mente crítica, senso de justiça e questionamento de estruturas.",
        solMc: "Liderança reformadora ou crítica social.",
        luaAsc: "Espírito independente, analítico e inconformado.",
        dscIc: "Relações baseadas em autenticidade.",
        mercurio: "Inteligência aguda e crítica precisa.",
        venus: "Seletividade afetiva e rigor estético.",
        marte: "Luta por princípios e justiça.",
        jupSat: "Rigor ético e análise estrutural."
    },
    "Al Jabhah": {
        geral: "Ambição de comando, sabedoria prática e responsabilidade.",
        solMc: "Cargos de chefia e autoridade administrativa.",
        luaAsc: "Postura digna, prudente e ambiciosa.",
        dscIc: "Liderança familiar e estabilidade.",
        mercurio: "Planejamento de longo prazo.",
        venus: "Afetos estáveis e respeitosos.",
        marte: "Comando estratégico e autocontrole.",
        jupSat: "Sucesso institucional e riqueza."
    },
    Regulus: {
        geral: "Estrela Real; nobreza, liderança natural e honras (evitar vingança).",
        solMc: "Máximo prestígio, liderança, fama e poder.",
        luaAsc: "Carisma régio, generosidade, coragem e sucesso.",
        dscIc: "Parcerias nobres e grande destaque familiar.",
        mercurio: "Autoridade intelectual e liderança de opinião.",
        venus: "Popularidade, charme e proteção social.",
        marte: "Vitórias retumbantes e coragem nobre.",
        jupSat: "Riqueza, justiça e cargos elevados."
    },

    // VIRGEM
    Zosma: {
        geral: "Sensibilidade, senso de serviço e talento criativo refinado.",
        solMc: "Reconhecimento através do serviço, cura ou artes.",
        luaAsc: "Empatia, modéstia e intuição aguçada.",
        dscIc: "Dedicação profunda à família e parceiros.",
        mercurio: "Mente atenta aos detalhes e à psicologia.",
        venus: "Afeto devotado e sensibilidade artística.",
        marte: "Ação voltada para ajudar ou corrigir.",
        jupSat: "Humildade sábia e persistência."
    },
    Denebola: {
        geral: "Originalidade, independência e visão na contramão do comum.",
        solMc: "Sucesso por caminhos originais, reforma ou crítica.",
        luaAsc: "Espírito livre, observador e pouco convencional.",
        dscIc: "Relações que exigem espaço e autenticidade.",
        mercurio: "Pensamento inovador e análise independente.",
        venus: "Gosto artístico peculiar e afetos livres.",
        marte: "Coragem para romper padrões.",
        jupSat: "Sabedoria não convencional."
    },
    Alkaid: {
        geral: "Intensidade, investigação profunda e resistência em crises.",
        solMc: "Destaque em pesquisa, medicina ou gestão de crises.",
        luaAsc: "Resiliência emocional e profundidade psicológica.",
        dscIc: "Transformações profundas na vida íntima.",
        mercurio: "Mente investigativa que vai à raiz dos fatos.",
        venus: "Intensidade afetiva e lealdade extrema.",
        marte: "Força de superação e coragem silenciosa.",
        jupSat: "Domínio sobre temas complexos."
    },
    Labrum: {
        geral: "Idealismo, vocação filosófica/espiritual e dons de conselho.",
        solMc: "Prestígio como mentor, professor, artista ou guia.",
        luaAsc: "Sensibilidade espiritual, elegância e empatia.",
        dscIc: "Ambiente familiar harmonioso e culto.",
        mercurio: "Sabedoria, escrita inspirada e aconselhamento.",
        venus: "Refinamento espiritual e amor altruísta.",
        marte: "Defesa de causas nobres.",
        jupSat: "Autoridade moral e filosófica."
    },
    Zavijava: {
        geral: "Precisão analítica, eficiência técnica e organização.",
        solMc: "Sucesso por competência técnica, método e rigor.",
        luaAsc: "Mente prática, organizada e atenta aos detalhes.",
        dscIc: "Ordem doméstica e parcerias produtivas.",
        mercurio: "Excepcional capacidade analítica e científica.",
        venus: "Gosto pelo que é bem-feito e funcional.",
        marte: "Execução precisa e incansável.",
        jupSat: "Mestre em organização e sistemas."
    },
    Markeb: {
        geral: "Estudo profundo, pedagogia, viagens instrutivas e verdade.",
        solMc: "Autoridade acadêmica, editorial ou filosófica.",
        luaAsc: "Sede de conhecimento, serenidade e prudência.",
        dscIc: "Parcerias ligadas ao saber e cultura.",
        mercurio: "Erudição, didática e amor pelos livros.",
        venus: "Apreciação pela cultura clássica.",
        marte: "Persistência na busca pela verdade.",
        jupSat: "Sabedoria consolidada e ensino."
    },

    // LIBRA
    Zaniah: {
        geral: "Refinamento, cortesia, ordem e talento literário.",
        solMc: "Prestígio pela diplomacia, escrita ou estética.",
        luaAsc: "Charme discreto, educação e harmonia.",
        dscIc: "Parcerias pacíficas e lar agradável.",
        mercurio: "Escrita elegante e comunicação diplomática.",
        venus: "Bom gosto, gentileza e harmonia afetiva.",
        marte: "Ação cortês e bem calculada.",
        jupSat: "Senso de equilíbrio e justiça."
    },
    Vindemiatrix: {
        geral: "Pragmatismo e rigor crítico, alerta para perdas ou ceticismo.",
        solMc: "Sucesso em análises críticas ou auditoria, exige cautela.",
        luaAsc: "Realismo agudo, reserva e senso prático.",
        dscIc: "Provações ou responsabilidades nas parcerias.",
        mercurio: "Mente crítica, precisa e investigativa.",
        venus: "Cautela nos afetos e seletividade.",
        marte: "Ação cirúrgica e pragmática.",
        jupSat: "Prudência financeira e sobriedade."
    },
    Algorab: {
        geral: "Mente estratégica e realismo, cuidado com intrigas ou sarcasmo.",
        solMc: "Habilidade política ou estratégica, alerta para rivais.",
        luaAsc: "Perspicácia, espírito realista e cauteloso.",
        dscIc: "Necessidade de clareza em acordos.",
        mercurio: "Astúcia intelectual e análise fria.",
        venus: "Desapego emocional e senso crítico.",
        marte: "Estratégia combativa e precisão.",
        jupSat: "Capacidade de lidar com crises complexas."
    },
    Seginus: {
        geral: "Análise criteriosa, senso jurídico e prudência nos negócios.",
        solMc: "Reconhecimento no direito, finanças ou administração.",
        luaAsc: "Mente ponderada, observadora e justa.",
        dscIc: "Contratos sólidos e estabilidade familiar.",
        mercurio: "Raciocínio jurídico, contábil ou filosófico.",
        venus: "Relações equilibradas e leais.",
        marte: "Ação prudente e bem fundamentada.",
        jupSat: "Autoridade legal e sabedoria prática."
    },
    Foramen: {
        geral: "Resiliência, espiritualidade profunda e superação.",
        solMc: "Liderança que emerge após grandes testes.",
        luaAsc: "Profundidade interior e resistência moral.",
        dscIc: "Superação de crises familiares.",
        mercurio: "Visão filosófica e estratégica.",
        venus: "Afetos profundos e resilientes.",
        marte: "Perseverança diante de obstáculos.",
        jupSat: "Sabedoria espiritual e estabilidade."
    },
    Spica: {
        geral: "Brilhantismo, talento nas artes/ciências, proteção e prosperidade.",
        solMc: "Fama, sucesso, honras e proteção extraordinária.",
        luaAsc: "Charme, inteligência brilhante e boa fortuna.",
        dscIc: "Casamento afortunado e abundância no lar.",
        mercurio: "Genialidade literária, científica ou oratória.",
        venus: "Máxima graça, beleza e prosperidade.",
        marte: "Sucesso dinâmico e vitórias elegantes.",
        jupSat: "Riqueza, prestígio e sabedoria."
    },
    Arcturus: {
        geral: "Espírito pioneiro, senso de justiça e prosperidade pela ação.",
        solMc: "Liderança justa, fama e sucesso empreendedor.",
        luaAsc: "Coragem, senso ético e determinação.",
        dscIc: "Parcerias justas e patrimônio conquistado.",
        mercurio: "Mente visionária e argumentação justa.",
        venus: "Generosidade e prestígio social.",
        marte: "Iniciativa pioneira e vitórias merecidas.",
        jupSat: "Autoridade moral e prosperidade."
    },

    // ESCORPIÃO
    Princeps: {
        geral: "Intelecto profundo, rigor científico/filosófico e liderança mental.",
        solMc: "Autoridade intelectual, pesquisa e ensino superior.",
        luaAsc: "Mente profunda, concentrada e estudiosa.",
        dscIc: "Relações baseadas em respeito intelectual.",
        mercurio: "Brilhantismo acadêmico e pesquisa profunda.",
        venus: "Apreciação pela sabedoria e cultura.",
        marte: "Foco mental intenso e determinação.",
        jupSat: "Erudição e prestígio institucional."
    },
    Khambalia: {
        geral: "Investigação de temas ocultos, pesquisa e astúcia estratégica.",
        solMc: "Sucesso em investigação, psicologia ou ocultismo.",
        luaAsc: "Intuição penetrante e mente analítica.",
        dscIc: "Descoberta de segredos ou profundidade íntima.",
        mercurio: "Talento para decifrar mistérios e códigos.",
        venus: "Atração pelo profundo e misterioso.",
        marte: "Ação estratégica e investigativa.",
        jupSat: "Domínio de saberes esotéricos ou técnicos."
    },
    Alphecca: {
        geral: "Dignidade, sensibilidade poética, charme e elevação por parcerias.",
        solMc: "Honrarias artísticas, literárias ou diplomáticas.",
        luaAsc: "Elegância, charme social e sensibilidade.",
        dscIc: "Casamento vantajoso e harmonia social.",
        mercurio: "Talento poético e comunicação refinada.",
        venus: "Sorte nos afetos, beleza e prestígio.",
        marte: "Ambição refinada e charme ativo.",
        jupSat: "Reconhecimento social e estabilidade."
    },
    "Zuben Elgenubi": {
        geral: "Senso de justiça social e idealismo, cuidado com sacrifícios.",
        solMc: "Luta por reformas ou justiça, exige prudência.",
        luaAsc: "Sensibilidade às injustiças e espírito idealista.",
        dscIc: "Necessidade de equilíbrio justo nos acordos.",
        mercurio: "Mente voltada à ética e crítica social.",
        venus: "Idealismo afetivo; evitar doação excessiva.",
        marte: "Combate por causas justas.",
        jupSat: "Senso de responsabilidade coletiva."
    },
    "Zuben Eschamali": {
        geral: "Honras, intelecto elevado, boas alianças e sucesso público.",
        solMc: "Grande prestígio público, sucesso jurídico ou político.",
        luaAsc: "Inteligência clara, otimismo e boa fortuna.",
        dscIc: "Parcerias prósperas e respeito social.",
        mercurio: "Eloquência, senso jurídico e brilhantismo.",
        venus: "Popularidade, charme e boas relações.",
        marte: "Iniciativa bem-sucedida e liderança.",
        jupSat: "Prosperidade, justiça e honrarias."
    },
    Unukalhai: {
        geral: "Poder de regeneração e magnetismo, alerta para riscos extremos.",
        solMc: "Poder de influência profunda, exige integridade.",
        luaAsc: "Magnetismo intenso e resiliência emocional.",
        dscIc: "Vínculos profundos e transformadores.",
        mercurio: "Mente estratégica e psicológica.",
        venus: "Paixões intensas e poder de atração.",
        marte: "Força regeneradora; evitar imprudência.",
        jupSat: "Domínio sobre crises e ocultismo."
    },
    Agena: {
        geral: "Sucesso, popularidade, refinamento e apoio nas relações.",
        solMc: "Prestígio social, sucesso público e admiração.",
        luaAsc: "Simpatia, saúde, charme e boa sorte.",
        dscIc: "Casamento feliz e apoio familiar.",
        mercurio: "Comunicação agradável e persuasiva.",
        venus: "Abundância afetiva, beleza e alegria.",
        marte: "Carisma ativo e conquistas sociais.",
        jupSat: "Prosperidade e respeito duradouro."
    },
    "Rigel Centaurus (Toliman)": {
        geral: "Honrarias, sabedoria, generosidade e capacidade de guiar.",
        solMc: "Liderança sábia, fama e reconhecimento público.",
        luaAsc: "Nobreza de caráter, generosidade e carisma.",
        dscIc: "Parcerias elevadas e legado familiar.",
        mercurio: "Sabedoria, ensino e filosofia.",
        venus: "Amor generoso e sucesso artístico.",
        marte: "Coragem nobre e iniciativa construtiva.",
        jupSat: "Grande autoridade moral e prosperidade."
    },

    // SAGITÁRIO
    "Yed Prior": {
        geral: "Profundidade psicológica, habilidade terapêutica e persistência.",
        solMc: "Sucesso em medicina, psicologia ou pesquisa.",
        luaAsc: "Percepção profunda e autocontrole emocional.",
        dscIc: "Vínculos profundos e cuidado familiar.",
        mercurio: "Mente diagnóstica e investigativa.",
        venus: "Afetos profundos e leais.",
        marte: "Persistência silenciosa e foco.",
        jupSat: "Sabedoria terapêutica e disciplina."
    },
    Dschubba: {
        geral: "Coragem diante de crises, investigação e desvendamento de segredos.",
        solMc: "Liderança em momentos críticos, exige cautela.",
        luaAsc: "Espírito destemido, reservado e observador.",
        dscIc: "Superação de crises íntimas ou patrimoniais.",
        mercurio: "Inteligência investigativa e estratégica.",
        venus: "Intensidade emocional e reserva.",
        marte: "Coragem extrema e resistência.",
        jupSat: "Controle estratégico sob pressão."
    },
    Acrab: {
        geral: "Resistência extrema, foco estratégico e enfrentamento de disputas.",
        solMc: "Vitórias em ambientes competitivos, exige ética.",
        luaAsc: "Determinação férrea e autodefesa.",
        dscIc: "Firmeza diante de oposições.",
        mercurio: "Mente aguda e estratégica.",
        venus: "Paixão intensa e protetora.",
        marte: "Força combativa e tenacidade.",
        jupSat: "Disciplina implacável."
    },
    Antares: {
        geral: "Estrela Real; coragem heroica, intensidade e grande realização (evitar extremismos).",
        solMc: "Poder, liderança marcante e grandes conquistas.",
        luaAsc: "Audácia, magnetismo, intensidade e determinação.",
        dscIc: "Relações intensas e transformadoras.",
        mercurio: "Mente estratégica, incisiva e destemida.",
        venus: "Paixões avassaladoras e carisma forte.",
        marte: "Coragem absoluta e vitórias decisivas.",
        jupSat: "Autoridade e poder executivo."
    },
    "Ras Algethi": {
        geral: "Força de vontade, ousadia, aventura e superação pessoal.",
        solMc: "Conquistas por mérito próprio e espírito desbravador.",
        luaAsc: "Energia vital, coragem e busca por desafios.",
        dscIc: "Dinamismo e iniciativa nas relações.",
        mercurio: "Mente ousada e exploradora.",
        venus: "Paixão intensa e gosto pela aventura.",
        marte: "Vigor físico e coragem combativa.",
        jupSat: "Superação de grandes obstáculos."
    },
    Sabik: {
        geral: "Magnetismo, determinação e talento para questões complexas.",
        solMc: "Sucesso em áreas estratégicas, científicas ou ocultas.",
        luaAsc: "Profundidade emocional e força interior.",
        dscIc: "Vínculos intensos e comprometidos.",
        mercurio: "Inteligência profunda e analítica.",
        venus: "Magnetismo afetivo e intensidade.",
        marte: "Determinação focada e silenciosa.",
        jupSat: "Sabedoria adquirida pela experiência."
    },
    "Ras Alhague": {
        geral: "Ligada à cura e ao conhecimento profundo; medicina e filosofia.",
        solMc: "Prestígio na saúde, ciências, filosofia ou ensino.",
        luaAsc: "Sabedoria, autocontrole e vocação para curar.",
        dscIc: "Cuidado e proteção na vida familiar.",
        mercurio: "Mente científica, médica ou filosófica.",
        venus: "Compaixão, harmonia e refinamento.",
        marte: "Ação voltada à cura e proteção.",
        jupSat: "Grande autoridade no saber."
    },
    Lesath: {
        geral: "Mente penetrante, sarcasmo afiado e coragem (prudência com palavras).",
        solMc: "Sucesso em crítica, cirurgia ou estratégia, alerta para polêmicas.",
        luaAsc: "Espírito agudo, rápido e defensivo.",
        dscIc: "Debates intensos nas relações.",
        mercurio: "Inteligência cortante e análise implacável.",
        venus: "Paixão intensa e franqueza.",
        marte: "Precisão cirúrgica e coragem.",
        jupSat: "Rigor crítico e estratégia."
    },
    Aculeus: {
        geral: "Percepção aguçada e espírito crítico, alerta contra desgastes.",
        solMc: "Liderança que enfrenta críticas e supera obstáculos.",
        luaAsc: "Intuição alerta; atenção à visão.",
        dscIc: "Resiliência diante de atritos.",
        mercurio: "Mente perspicaz e crítica.",
        venus: "Sensibilidade intensa e autodefesa.",
        marte: "Prontidão combativa.",
        jupSat: "Resistência mental."
    },
    Acumen: {
        geral: "Resiliência mental e capacidade de suportar pressões sem recuar.",
        solMc: "Firmeza sob críticas públicas e superação.",
        luaAsc: "Força interior e resistência; cuidar dos olhos.",
        dscIc: "Perseverança nos compromissos.",
        mercurio: "Foco mental inabalável.",
        venus: "Lealdade sob provação.",
        marte: "Coragem defensiva.",
        jupSat: "Estabilidade conquistada com rigor."
    },
    Sinistra: {
        geral: "Astúcia, reserva estratégica e atuação nos bastidores.",
        solMc: "Influência discreta e poder estratégico.",
        luaAsc: "Natureza reservada, observadora e intuitiva.",
        dscIc: "Discrição na vida íntima.",
        mercurio: "Mente estratégica e discreta.",
        venus: "Afetos reservados e profundos.",
        marte: "Ação calculada nos bastidores.",
        jupSat: "Prudência e controle."
    },

    // CAPRICÓRNIO
    Polis: {
        geral: "Ambição elevada, sucesso, autoridade e domínio técnico.",
        solMc: "Grandes honras, liderança e sucesso público.",
        luaAsc: "Visão estratégica, ambição nobre e coragem.",
        dscIc: "Parcerias influentes e prosperidade.",
        mercurio: "Inteligência estratégica e autoridade intelectual.",
        venus: "Prestígio social e generosidade.",
        marte: "Vitória em empreendimentos ambiciosos.",
        jupSat: "Riqueza, liderança e sabedoria."
    },
    Facies: {
        geral: "Foco penetrante, liderança implacável e determinação absoluta.",
        solMc: "Poder de comando e conquistas diretas, evitar rigidez.",
        luaAsc: "Intensidade, foco extremo; atenção à visão.",
        dscIc: "Postura firme e decidida nas relações.",
        mercurio: "Mente penetrante e objetiva.",
        venus: "Paixão intensa e decidida.",
        marte: "Força executiva e coragem extrema.",
        jupSat: "Autoridade austera e foco."
    },
    Nunki: {
        geral: "Sabedoria, otimismo realista, autoridade intelectual e verdade.",
        solMc: "Fama por sabedoria, escrita, ensino ou diplomacia.",
        luaAsc: "Mente ampla, otimista, ética e culta.",
        dscIc: "Parcerias sábias e lar harmonioso.",
        mercurio: "Brilhantismo intelectual, filosófico e editorial.",
        venus: "Popularidade, charme e valores elevados.",
        marte: "Defesa inteligente da verdade.",
        jupSat: "Grande prestígio acadêmico ou jurídico."
    },
    Ascella: {
        geral: "Boa sorte, prosperidade, generosidade e proteção de mentores.",
        solMc: "Sucesso público, apoio de superiores e fortuna.",
        luaAsc: "Otimismo, simpatia e atração de oportunidades.",
        dscIc: "Casamento feliz e abundância familiar.",
        mercurio: "Inteligência próspera e boas negociações.",
        venus: "Sorte nos afetos e nas finanças.",
        marte: "Iniciativa bem-sucedida e generosa.",
        jupSat: "Riqueza estável e proteção."
    },
    "Vega (Wega)": {
        geral: "Carisma, refinamento artístico, idealismo e prestígio social.",
        solMc: "Fama, sucesso nas artes, política ou vida pública.",
        luaAsc: "Encanto magnético, sensibilidade artística e elegância.",
        dscIc: "Parcerias refinadas e harmonia estética.",
        mercurio: "Talento musical, poético e oratória envolvente.",
        venus: "Máximo refinamento, charme e sucesso social.",
        marte: "Criatividade ativa e ambição elegante.",
        jupSat: "Prestígio cultural e dignidade."
    },
    "Deneb Okab": {
        geral: "Audácia, rapidez de ação, coragem e sucesso competitivo.",
        solMc: "Ascensão rápida por mérito e ousadia.",
        luaAsc: "Espírito empreendedor, ágil e destemido.",
        dscIc: "Iniciativa nas parcerias e defesa do lar.",
        mercurio: "Raciocínio veloz e estratégico.",
        venus: "Paixão vibrante e iniciativa afetiva.",
        marte: "Coragem, liderança e vitórias rápidas.",
        jupSat: "Expansão conquistada pela ação."
    },
    Terebellum: {
        geral: "Prosperidade material, astúcia nos negócios e senso prático.",
        solMc: "Sucesso financeiro, empresarial ou administrativo.",
        luaAsc: "Prudência material, charme discreto e ambição.",
        dscIc: "Estabilidade patrimonial e bons contratos.",
        mercurio: "Habilidade comercial e financeira.",
        venus: "Conforto material e afetos estáveis.",
        marte: "Ação pragmática voltada a resultados.",
        jupSat: "Construção sólida de riqueza."
    },

    // AQUÁRIO
    Albireo: {
        geral: "Elegância, simpatia, talento artístico e apoio público.",
        solMc: "Reconhecimento público pela gentileza, arte ou ensino.",
        luaAsc: "Aparência agradável, empatia e diplomacia.",
        dscIc: "Relações harmoniosas e lar acolhedor.",
        mercurio: "Expressão suave, artística e persuasiva.",
        venus: "Charme natural, amor harmonioso e estética.",
        marte: "Ação conciliadora e criativa.",
        jupSat: "Popularidade respeitável."
    },
    Altair: {
        geral: "Ousadia, ambição elevada, liderança firme e ascensão rápida.",
        solMc: "Fama, poder de comando e conquistas audaciosas.",
        luaAsc: "Coragem, determinação, independência e vigor.",
        dscIc: "Parcerias dinâmicas e liderança familiar.",
        mercurio: "Inteligência rápida, estratégica e incisiva.",
        venus: "Paixão intensa, charme magnético e ousadia.",
        marte: "Vitórias marcantes, coragem e liderança.",
        jupSat: "Autoridade conquistada por mérito e ação."
    },
    Giedi: {
        geral: "Senso de dever, seriedade profissional, diplomacia e responsabilidade.",
        solMc: "Prestígio institucional e cargos de confiança.",
        luaAsc: "Postura séria, diplomática e comprometida.",
        dscIc: "Parcerias baseadas em dever e respeito.",
        mercurio: "Comunicação formal, estratégica e ponderada.",
        venus: "Afetos sérios, leais e socialmente relevantes.",
        marte: "Ambição disciplinada e diplomática.",
        jupSat: "Respeito público e estabilidade."
    },
    Dabih: {
        geral: "Cautela estratégica, superação de obstáculos e sucesso paciente.",
        solMc: "Autoridade sólida construída após superar barreiras.",
        luaAsc: "Prudência, resiliência e profundidade emocional.",
        dscIc: "Compromissos duradouros após testes iniciais.",
        mercurio: "Planejamento cauteloso e visão realista.",
        venus: "Afetos profundos, porém reservados ou tardios.",
        marte: "Persistência paciente e estratégica.",
        jupSat: "Sucesso duradouro por disciplina."
    },
    Armus: {
        geral: "Inquietação mental, espírito combativo e disputas intelectuais.",
        solMc: "Destaque em debates ou reformas, alerta para atritos.",
        luaAsc: "Mente inquieta, crítica e combativa.",
        dscIc: "Discussões francas nas relações.",
        mercurio: "Argumentação afiada e polemista.",
        venus: "Paixões intensas e temperamento forte.",
        marte: "Energia mental combativa.",
        jupSat: "Rigor intelectual e enfrentamento."
    },
    Dorsum: {
        geral: "Resistência, perseverança silenciosa e suporte de grandes cargas.",
        solMc: "Sucesso por resistência e trabalho contínuo.",
        luaAsc: "Força de caráter, paciência e sobriedade.",
        dscIc: "Sustentação sólida da família.",
        mercurio: "Concentração profunda e método.",
        venus: "Lealdade inabalável.",
        marte: "Resistência física e disciplina.",
        jupSat: "Grande capacidade de sustentação."
    },
    Nashira: {
        geral: "\"Portadora de boas novas\"; inteligência estratégica e superação de crises.",
        solMc: "Reconhecimento como conselheiro, estrategista ou comunicador.",
        luaAsc: "Sabedoria prática, resiliência e boa reputação.",
        dscIc: "Solução de impasses em acordos ou família.",
        mercurio: "Brilhantismo na escrita, estratégia e saberes tradicionais.",
        venus: "Diplomacia sábia e afetos estáveis.",
        marte: "Ação inteligente que vence obstáculos.",
        jupSat: "Autoridade moral e boas notícias após esforço."
    },
    Sadalsuud: {
        geral: "Estrela de grande fortuna; brilho intelectual, originalidade e honras.",
        solMc: "Fama, inovação, sucesso público e oportunidades raras.",
        luaAsc: "Inteligência original, carisma e boa sorte.",
        dscIc: "Parcerias estimulantes e prosperidade.",
        mercurio: "Genialidade inventiva, científica ou astrológica.",
        venus: "Popularidade, charme e sorte financeira.",
        marte: "Iniciativa inovadora e bem-sucedida.",
        jupSat: "Riqueza, honras e visão de futuro."
    },
    "Deneb Algedi": {
        geral: "Senso de justiça, autoridade legal/administrativa e integridade.",
        solMc: "Cargos de juiz, gestor ou líder respeitado pela ética.",
        luaAsc: "Retidão moral, prudência e dignidade.",
        dscIc: "Contratos justos e respeito familiar.",
        mercurio: "Raciocínio jurídico, ético e administrativo.",
        venus: "Afetos leais e baseados em princípios.",
        marte: "Ação firme em defesa da lei e ordem.",
        jupSat: "Máxima autoridade institucional e justiça."
    },

    // PEIXES
    Sadalmelik: {
        geral: "Visão estratégica, sucesso em projetos coletivos e fortuna.",
        solMc: "Liderança institucional, fama e prosperidade pública.",
        luaAsc: "Inteligência estratégica, carisma e boa fortuna.",
        dscIc: "Alianças influentes e estabilidade familiar.",
        mercurio: "Mente brilhante para gestão, política ou ciências.",
        venus: "Prestígio social e apoio de amigos poderosos.",
        marte: "Execução estratégica de grandes metas.",
        jupSat: "Riqueza, autoridade e sucesso duradouro."
    },
    Fomalhaut: {
        geral: "Estrela Real; idealismo elevado, fama, dons espirituais/artísticos.",
        solMc: "Fama imortal, sucesso artístico, espiritual ou científico.",
        luaAsc: "Sensibilidade mística, carisma, inspiração e proteção.",
        dscIc: "União idealizada e legado espiritual.",
        mercurio: "Escrita inspirada, poesia e saber elevado.",
        venus: "Sublime talento artístico e amor ideal.",
        marte: "Luta por ideais elevados e inspiração.",
        jupSat: "Sabedoria espiritual e reconhecimento."
    },
    "Deneb Adige": {
        geral: "Inteligência rápida, criatividade elevada, intuição e vocação docente.",
        solMc: "Destaque em ensino, artes, literatura ou ciências.",
        luaAsc: "Mente ágil, criativa, intuitiva e simpática.",
        dscIc: "Diálogo culto e harmonia nas relações.",
        mercurio: "Brilhantismo pedagógico, literário e intuitivo.",
        venus: "Refinamento artístico e charme intelectual.",
        marte: "Criatividade dinâmica e iniciativa mental.",
        jupSat: "Autoridade no ensino e sabedoria."
    },
    Skat: {
        geral: "Boa sorte, proteção de amigos fiéis e estabilidade de longo prazo.",
        solMc: "Sucesso sólido, apoio de grupos e realização de metas.",
        luaAsc: "Serenidade, simpatia e atração de ajuda fiel.",
        dscIc: "Amizades duradouras, casamento estável e paz no lar.",
        mercurio: "Mente equilibrada e boas associações.",
        venus: "Afetos leais, harmonia e conforto.",
        marte: "Ação construtiva com apoio coletivo.",
        jupSat: "Prosperidade segura e proteção social."
    },
    Achernar: {
        geral: "Honras, sucesso duradouro, elevação moral e proteção por alianças.",
        solMc: "Altas honrarias, liderança moral e sucesso público.",
        luaAsc: "Nobreza de espírito, boa fortuna e proteção.",
        dscIc: "Parcerias elevadas e prosperidade familiar.",
        mercurio: "Sabedoria filosófica, jurídica ou espiritual.",
        venus: "Amor elevado, generosidade e prestígio.",
        marte: "Vitórias nobres e ação guiada pela ética.",
        jupSat: "Máxima proteção, sucesso de longo prazo e integridade."
    },
    Markab: {
        geral: "Mente ativa e ambição, alerta contra impulsividade e riscos.",
        solMc: "Conquistas rápidas por ousadia, exige prudência.",
        luaAsc: "Espírito inquieto, rápido e aventureiro.",
        dscIc: "Mudanças bruscas ou decisões impulsivas.",
        mercurio: "Rapidez mental e escrita vigorosa; evitar pressa.",
        venus: "Paixões intensas e impulsivas.",
        marte: "Energia combativa elevada; cuidado com acidentes.",
        jupSat: "Controle estratégico da ambição."
    },
    Scheat: {
        geral: "Profundidade intelectual e poética, cautela contra excessos/imprevistos.",
        solMc: "Genialidade criativa ou filosófica, sujeita a reviravoltas.",
        luaAsc: "Sensibilidade extrema, imaginação intensa; prudência com água/viagens.",
        dscIc: "Emoções profundas e necessidade de estabilidade.",
        mercurio: "Intelecto brilhante, poético e não convencional.",
        venus: "Romantismo profundo e intensidade artística.",
        marte: "Ação intensa; exige canalização consciente.",
        jupSat: "Sabedoria profunda adquirida após provações."
    }
};

function getTargetKey(alvo) {
    if (alvo === "Sol" || alvo === "Meio do Céu") return "solMc";
    if (alvo === "Lua" || alvo === "Ascendente") return "luaAsc";
    if (alvo === "Descendente" || alvo === "Fundo do Céu") return "dscIc";
    if (alvo === "Mercúrio") return "mercurio";
    if (alvo === "Vênus") return "venus";
    if (alvo === "Marte") return "marte";
    if (alvo === "Júpiter" || alvo === "Saturno") return "jupSat";
    return null;
}

function findStarEntry(nome) {
    if (!nome) return null;
    if (FIXED_STARS_MATRIX[nome]) return FIXED_STARS_MATRIX[nome];
    const base = String(nome).split(/[/(]/)[0].trim().toLowerCase();
    const key = Object.keys(FIXED_STARS_MATRIX).find(
        (k) => k.split(/[/(]/)[0].trim().toLowerCase() === base
    );
    return key ? FIXED_STARS_MATRIX[key] : null;
}

/**
 * Monta a leitura clássica no esquema:
 * Tema geral da estrela + combinação específica com o Planeta/Ângulo + domínio clássico + Casa/Partil
 */
function composeFixedStarInterpretation({ estrela, natureza, alvo, casa, partil = false, fallback = "" }) {
    const entry = findStarEntry(estrela);
    const geral = (entry?.geral || fallback || "Influência estelar tradicional sobre este grau zodiacal.").trim().replace(/\.?$/, ".");
    const tKey = getTargetKey(alvo);

    if (tKey && TARGET_LIFE_AREA[alvo]) {
        const combo = entry?.[tKey] ? ` Com ${alvo}: ${entry[tKey].trim().replace(/\.?$/, ".")}` : "";
        const isAngle = ["Ascendente", "Descendente", "Meio do Céu", "Fundo do Céu"].includes(alvo);
        const esfera = isAngle
            ? `${TARGET_LIFE_AREA[alvo]} (Casa ${casa})`
            : `${TARGET_LIFE_AREA[alvo]} na Casa ${casa}`;
        const seloPartil = partil
            ? " Por estar em conjunção partil (orbe ≤ 1°), essa assinatura atua de forma nítida e recorrente ao longo da trajetória."
            : "";
        return `${geral}${combo} Essa combinação projeta sua força diretamente sobre ${esfera}.${seloPartil}`;
    }

    const areaCasa = HOUSE_FALLBACK_AREA[casa] || `os assuntos da Casa ${casa}`;
    return `${geral} Essa combinação projeta sua força diretamente sobre ${areaCasa} (Casa ${casa}).`;
}

module.exports = {
    TARGET_LIFE_AREA,
    FIXED_STARS_MATRIX,
    composeFixedStarInterpretation
};