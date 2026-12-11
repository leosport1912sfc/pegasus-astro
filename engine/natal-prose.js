const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS } = require("./traditional");
const { angularDiff } = require("./today");

/* ==========================================================================
   MOTOR EDITORIAL CLÁSSICO — PROSA DIRETA, DEMONSTRATIVA E CONCRETA
   ========================================================================== */
const PLANET_SPEED_RANK = {
    Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7
};

const BENEFICOS = ["Júpiter", "Vênus"];
const MALEFICOS = ["Marte", "Saturno"];
const SIGNOS_FERTEIS = ["Câncer", "Escorpião", "Peixes"];
const SIGNOS_ESTEREIS = ["Gêmeos", "Leão", "Virgem"];
const CASAS_ANGULARES = [1, 4, 7, 10];
const CASAS_SUCEDENTES = [2, 5, 8, 11];

const SIGN_PROSE = {
    Áries: {
        elem: "Fogo", mod: "Cardeal", dom: "Marte",
        qualidade: "franqueza, iniciativa pronta e coragem para abrir caminhos",
        asc: (f) => `Áries é um signo masculino, diurno, cardeal e da triplicidade do fogo, sendo o domicílio diurno de Marte. Quando sobe no Ascendente, faz ${f ? "a nativa resoluta, franca" : "o nativo resoluto, franco"} nas palavras, ${f ? "pronta" : "pronto"} para a ação e ${f ? "avessa" : "avesso"} a demoras ou sujeições. Prefere abrir o próprio caminho e assumir o comando nos negócios, tendo ânimo corajoso para enfrentar perigos ou disputas. Com Marte bem disposto no mapa, dá liderança justa e generosidade; se afligido, pede cautela contra a pressa, a cólera súbita e as decisões por impulso.`
    },
    Touro: {
        elem: "Terra", mod: "Fixo", dom: "Vênus",
        qualidade: "paciência nos trabalhos, prudência prática e constância nas resoluções",
        asc: (f) => `Touro é um signo feminino, noturno, fixo e da triplicidade da terra, sendo o domicílio noturno de Vênus e a exaltação da Lua. Quem nasce com este signo no Ascendente tem vontade firme, paciência nos trabalhos e grande constância no que empreende, não mudando de opinião nem abandonando os seus propósitos com facilidade. Preza a segurança material, a paz doméstica, as boas maneiras e tudo o que é belo e duradouro. É ${f ? "lenta" : "lento"} a irar-se, mas quando ${f ? "provocada" : "provocado"} mostra-se inflexível; governa os seus bens com prudência e colhe frutos sólidos pelo próprio esforço.`
    },
    Gêmeos: {
        elem: "Ar", mod: "Mutável", dom: "Mercúrio",
        qualidade: "engenho vivo, boa fala, estudo ágil e destreza nas negociações",
        asc: (f) => `Gêmeos é um signo masculino, diurno, mutável e da triplicidade do ar, sendo um signo humano e o domicílio diurno de Mercúrio. Confere engenho vivo, facilidade para aprender ciências ou ofícios quase sem mestre, boa fala e trato cortês com todo tipo de gente. É pessoa curiosa, amiga dos livros, das letras, das contas e das negociações, capaz de ocupar-se de dois ou mais assuntos ao mesmo tempo. O seu principal risco natural é a inquietação do pensamento, que faz dispersar interesses quando falta disciplina constante.`
    },
    Câncer: {
        elem: "Água", mod: "Cardeal", dom: "Lua",
        qualidade: "memória longa, cautela no trato e zelo firme pelo lar e pelo patrimônio",
        asc: (f) => `Câncer é um signo feminino, noturno, cardeal e da triplicidade da água, sendo o único domicílio da Lua e a exaltação de Júpiter. Imprime memória longa, afeição profunda pela família, apego à terra natal e grande zelo na conservação do lar e do patrimônio. É pessoa discreta, cautelosa no primeiro trato e amante da concórdia, mas dotada de firmeza silenciosa para proteger os seus e conduzir negócios públicos ou privados. Sendo um signo cardeal movido pela Lua, inclina também a viagens, mudanças de residência ou trato com o público.`
    },
    Leão: {
        elem: "Fogo", mod: "Fixo", dom: "Sol",
        qualidade: "grandeza de ânimo, lealdade, palavra firme e senso de honra",
        asc: (f) => `Leão é um signo masculino, diurno, fixo e da triplicidade do fogo, sendo o único domicílio do Sol. Confere grandeza de ânimo, coração generoso, lealdade aos amigos e aversão a atos pequenos ou desonestos. Quem tem Leão no Ascendente fala com gravidade e confiança, cumpre a palavra dada e busca naturalmente lugares de honra, governo e crédito público. É firme nas suas determinações e ${f ? "magnânima" : "magnânimo"} com quem o respeita, devendo apenas guardar-se do orgulho excessivo quando ${f ? "contrariada" : "contrariado"}.`
    },
    Virgem: {
        elem: "Terra", mod: "Mutável", dom: "Mercúrio",
        qualidade: "rigor técnico, método, estudo atento e prudência na administração",
        asc: (f) => `Virgem é um signo feminino, noturno, mutável e da triplicidade da terra, sendo signo humano e simultaneamente domicílio e exaltação de Mercúrio. Produz um espírito arguto, circunspecto, prudente e amigo do estudo, da escrita e da boa ordem em todas as coisas. É ${f ? "metódica" : "metódico"} no trabalho, fiel na administração de bens próprios ou alheios e ${f ? "dotada" : "dotado"} de discernimento para separar o útil do supérfluo. Mesmo que enfrente gastos ou inquietações na juventude, alcança estabilidade e bom nome na maturidade pela perícia técnica e prudência.`
    },
    Libra: {
        elem: "Ar", mod: "Cardeal", dom: "Vênus",
        qualidade: "senso de equidade, diplomacia, boa medida e talento para conciliar",
        asc: (f) => `Libra é um signo masculino, diurno, cardeal e da triplicidade do ar, sendo signo humano, domicílio diurno de Vênus e exaltação de Saturno. Dá índole civilizada, amor pela justiça e pela equidade, aversão à violência e notável talento para conciliar partes em conflito. Conjuga a afabilidade e o gosto estético de Vênus com o juízo ponderado de Saturno; por isso, mostra aptidão para contratos, sociedades, magistratura, comércio fino e todas as ocupações que exigem medida, proporção e diplomacia.`
    },
    Escorpião: {
        elem: "Água", mod: "Fixo", dom: "Marte",
        qualidade: "ânimo resoluto, mente penetrante, reserva estratégica e tenacidade",
        asc: (f) => `Escorpião é um signo feminino, noturno, fixo e da triplicidade da água, sendo o domicílio noturno de Marte. Confere ânimo resoluto, mente penetrante que não se deixa enganar por aparências, reserva nos planos e grande resistência nos trabalhos difíceis. Não é pessoa de meias palavras nem de desistir perante obstáculos: quando se propõe a uma obra ou investigação, vai até o fundo. Com os significadores bem dispostos, forma excelentes investigadores, médicos, estrategistas e defensores fiéis dos seus aliados.`
    },
    Sagitário: {
        elem: "Fogo", mod: "Mutável", dom: "Júpiter",
        qualidade: "coração franco, amor pela justiça, visão ampla e apreço pelo saber superior",
        asc: (f) => `Sagitário é um signo masculino, diurno, mutável e da triplicidade do fogo, sendo o domicílio diurno de Júpiter. Torna ${f ? "a nativa" : "o nativo"} de coração franco, nobre nos intentos, amante da liberdade, da justiça, da filosofia e das leis. É pessoa ativa, otimista, generosa com os amigos e inclinada a longas jornadas, estudos superiores, ensino ou governo. Mesmo diante de perdas ou reveses, recupera-se com facilidade graças à proteção natural de Júpiter e conquista estima entre pessoas de autoridade.`
    },
    Capricórnio: {
        elem: "Terra", mod: "Cardeal", dom: "Saturno",
        qualidade: "gravidade nos modos, paciência no trabalho, cálculo prudente e perseverança",
        asc: (f) => `Capricórnio é um signo feminino, noturno, cardeal e da triplicidade da terra, sendo o domicílio noturno de Saturno e a exaltação de Marte. Dá gravidade nos modos, paciência no trabalho, prudência nos conselhos e grande capacidade para governar negócios difíceis a longo prazo. Não confia facilmente nem gasta palavras em vão; prefere agir com cálculo, economia e perseverança. Embora possa encontrar demoras ou encargos pesados nos primeiros anos, a tenacidade e a ambição prática elevam a posições de comando, patrimônio sólido e autoridade estável.`
    },
    Aquário: {
        elem: "Ar", mod: "Fixo", dom: "Saturno",
        qualidade: "pensamento independente, constância nos princípios, método e urbanidade",
        asc: (f) => `Aquário é um signo masculino, diurno, fixo e da triplicidade do ar, sendo um signo humano e o domicílio diurno de Saturno, onde este planeta mais se alegra. Combina a razão clara e sociável dos signos de ar com a profundidade, a memória e o método de Saturno. Confere pensamento independente, constância nas amizades, apreço pela ciência, pelas leis antigas e pelos sistemas bem ordenados. Trata a todos com urbanidade, mantendo firmeza inabalável nos próprios princípios e obras.`
    },
    Peixes: {
        elem: "Água", mod: "Mutável", dom: "Júpiter",
        qualidade: "bondade, compaixão, conciliação pacífica e sensibilidade para o saber",
        asc: (f) => `Peixes é um signo feminino, noturno, mutável e da triplicidade da água, sendo o domicílio noturno de Júpiter e a exaltação de Vênus. Como reúne a dignidade das duas fortunas (Júpiter e Vênus), inclina à bondade, à compaixão, à hospitalidade, à fé e ao gosto pelas artes, pela música e pelo saber pacífico. É pessoa afável, adaptável e pouco dada a contendas, alcançando muito mais pela conciliação, pelo estudo e pelo auxílio de amigos e protetores do que pela força bruta.`
    }
};

/* Domínios das 12 Casas — SEM artigo inicial para evitar erros de regência ("de os", "a a") */
const HOUSE_THEMES = {
    1: {
        titulo: "O Ascendente", classif: "Angular",
        curto: "identidade e iniciativa pessoal",
        longo: "vida, compleição do corpo, caráter primário, aparência e iniciativas pessoais",
        notaBase: "Primeira casa e âncora da natividade; os astros presentes aqui marcam diretamente a fisionomia, o temperamento e o rumo geral da vida."
    },
    2: {
        titulo: "Portal dos Bens", classif: "Sucedente",
        curto: "sustento material e finanças próprias",
        longo: "sustento material, ganhos financeiros, bens móveis e meios de adquirir riqueza",
        notaBase: "Mostra o rendimento obtido pelo próprio esforço, a conservação dos recursos e os aliados financeiros."
    },
    3: {
        titulo: "Deusa (O Lugar da Lua)", classif: "Cadente",
        curto: "irmãos, estudos práticos e comunicação",
        longo: "irmãos, parentes próximos, vizinhos, viagens curtas, escritos e estudos práticos",
        notaBase: "Lugar de júbilo da Lua; rege o entorno imediato, a comunicação cotidiana e os pequenos deslocamentos."
    },
    4: {
        titulo: "O Fundo do Céu", classif: "Angular",
        curto: "lar, família de origem e patrimônio imóvel",
        longo: "pais, linhagem familiar, casa própria, terras, patrimônio imóvel e desfecho da vida",
        notaBase: "Raiz da figura celeste; julga a estabilidade doméstica, os imóveis herdados ou adquiridos e a serenidade na velhice."
    },
    5: {
        titulo: "Boa Fortuna", classif: "Sucedente",
        curto: "filhos, criatividade e prazeres honestos",
        longo: "filhos, gestação, obras criativas, romances, prazeres honestos e presentes",
        notaBase: "Lugar de júbilo de Vênus; trata da fecundidade, da alegria e dos frutos afetivos e criativos."
    },
    6: {
        titulo: "Má Fortuna", classif: "Cadente",
        curto: "saúde física e rotina de trabalho",
        longo: "enfermidades do corpo, desgastes da rotina, trabalho subordinado e cuidados diários",
        notaBase: "Casa cadente e avessa ao Ascendente; pede atenção preventiva à saúde e método para evitar sobrecarga no trabalho."
    },
    7: {
        titulo: "O Descendente", classif: "Angular",
        curto: "casamento, sociedades e contratos",
        longo: "casamento, cônjuge, sociedades comerciais, contratos, pleitos e adversários declarados",
        notaBase: "Ângulo ocidental da figura; mostra o perfil do cônjuge e dos sócios, bem como a firmeza dos pactos."
    },
    8: {
        titulo: "O Portal Inativo", classif: "Sucedente",
        curto: "recursos compartilhados e heranças",
        longo: "bens do cônjuge ou de sócios, heranças, dívidas, impostos e transições profundas",
        notaBase: "Casa avessa ao Ascendente; governa recursos ligados a terceiros, partilhas e encerramentos de ciclo."
    },
    9: {
        titulo: "Deus (O Lugar do Sol)", classif: "Cadente",
        curto: "estudos superiores, fé e longas viagens",
        longo: "fé, filosofia, ensino superior, leis, sabedoria, livros e longas viagens",
        notaBase: "Lugar de júbilo do Sol; indica a elevação do espírito, o alcance acadêmico e o contato com o estrangeiro."
    },
    10: {
        titulo: "O Meio do Céu", classif: "Angular",
        curto: "carreira, ofício e reputação pública",
        longo: "carreira, ofício, honra pública, autoridade, chefes e reputação social",
        notaBase: "Ponto mais alto e visível do céu natal; revela a vocação, o crédito público e o legado profissional."
    },
    11: {
        titulo: "Bom Daemon", classif: "Sucedente",
        curto: "amizades fiéis, protetores e lucros do ofício",
        longo: "amigos fiéis, protetores, conselheiros, alianças e lucros provenientes da carreira",
        notaBase: "Lugar de júbilo de Júpiter e segunda casa a partir da décima; promete amparo de pessoas influentes e realização de projetos."
    },
    12: {
        titulo: "Mau Daemon", classif: "Cadente",
        curto: "recolhimento, bastidores e vida interior",
        longo: "recolhimento, vida interior, provações ocultas, restrições e inimigos secretos",
        notaBase: "Casa avessa ao Ascendente; seus efeitos operam nos bastidores, exigindo vigilância, mas favorecendo pesquisa reservada e contemplação."
    }
};

//* Descrição expandida e limpa dos 12 Signos (sem dignidades, seita ou parênteses) */
const SIGN_CLEAN_TEXT = {
    Áries: "<strong>Áries</strong> é um signo de <strong>Fogo</strong> e natureza cardeal, marcado pelo vigor da iniciativa, pela franqueza nas palavras e pela disposição de abrir caminhos próprios. Expressa coragem diante de disputas, rapidez nas decisões e um ânimo que prefere agir diretamente em vez de esperar por terceiros. Quando bem canalizado, produz liderança firme, entusiasmo genuíno e capacidade de vencer obstáculos; pede apenas medida contra a impaciência e os gestos precipitados.",
    Touro: "<strong>Touro</strong> é um signo de <strong>Terra</strong> e natureza fixa, associado à firmeza de vontade, à paciência nos trabalhos e à constância nos propósitos. Valoriza a segurança material, a paz doméstica, as boas maneiras e tudo o que é sólido, útil e duradouro. Quem carrega esta marca costuma avançar sem pressa, porém sem recuar com facilidade, governando os seus bens com prudência e colhendo frutos consistentes pelo próprio esforço.",
    Gêmeos: "<strong>Gêmeos</strong> é um signo de <strong>Ar</strong> e natureza mutável, ligado ao engenho vivo, à curiosidade intelectual e à facilidade para aprender e comunicar. Expressa agilidade no raciocínio, boa fala, trato cortês com pessoas diferentes e grande aptidão para letras, estudos, contas e negociações. Sua principal riqueza está na versatilidade e na troca de ideias, pedindo apenas disciplina para não dispersar a atenção em muitos rumos ao mesmo tempo.",
    Câncer: "<strong>Câncer</strong> é um signo de <strong>Água</strong> e natureza cardeal, marcado pela memória longa, pela sensibilidade perceptiva e pelo instinto de proteção. Valoriza profundamente a família, as raízes, o lar e a preservação do patrimônio construído ao longo do tempo. Embora se mostre discreto e cauteloso no primeiro contato, possui grande firmeza silenciosa para defender os seus e sustentar projetos que exijam zelo e dedicação contínua.",
    Leão: "<strong>Leão</strong> é um signo de <strong>Fogo</strong> e natureza fixa, expressão de grandeza de ânimo, calor vital e senso de honra. Inclina à lealdade para com os amigos, à palavra cumprida e ao desejo natural de ocupar lugares de crédito público, liderança e responsabilidade. Confere porte digno, generosidade e firmeza nas determinações, pedindo apenas cuidado para que o orgulho não endureça o trato quando houver contrariedades.",
    Virgem: "<strong>Virgem</strong> é um signo de <strong>Terra</strong> e natureza mutável, voltado para o rigor técnico, o método e o discernimento prático. Caracteriza um espírito observador, circunspecto e amigo do estudo, da escrita e da boa ordem em todas as tarefas. Destaca-se pela fidelidade na administração de bens e rotinas, sabendo separar o útil do supérfluo e aperfeiçoar o trabalho por meio da atenção minuciosa aos detalhes.",
    Libra: "<strong>Libra</strong> é um signo de <strong>Ar</strong> e natureza cardeal, símbolo de civilidade, senso de proporção e amor pela justiça. Busca o equilíbrio nas decisões, a concórdia nas relações e a solução diplomática para conflitos, unindo bom gosto estético a um juízo ponderado. Revela talento natural para contratos, parcerias, negociações equilibradas e tudo o que exige medida, cortesia e discernimento social.",
    Escorpião: "<strong>Escorpião</strong> é um signo de <strong>Água</strong> e natureza fixa, definido pela profundidade, pela reserva estratégica e pela tenacidade diante de provas difíceis. Não se contenta com aparências nem recua com facilidade perante obstáculos, preferindo investigar as situações até a raiz antes de agir. Confere lealdade intensa, autocontrole e grande capacidade de regeneração, transformando desafios exigentes em força interior.",
    Sagitário: "<strong>Sagitário</strong> é um signo de <strong>Fogo</strong> e natureza mutável, movido pelo coração franco, pela visão ampla e pelo amor à liberdade e ao saber superior. Inclina a propósitos nobres, interesse por filosofia, leis, ensino e horizontes distantes, além de boa disposição no convívio com os amigos. Mesmo diante de contratempos, tende a recuperar o ânimo com facilidade, buscando sempre sentido elevado e crescimento honesto.",
    Capricórnio: "<strong>Capricórnio</strong> é um signo de <strong>Terra</strong> e natureza cardeal, ligado à sobriedade, à paciência no trabalho e ao senso de realidade. Prefere agir com cálculo, economia e perseverança, assumindo responsabilidades sérias e construindo projetos pensados para o longo prazo. Embora o início dos seus caminhos possa exigir esforço redobrado, a constância e a prudência tendem a conduzir a posições de respeito e autoridade estável.",
    Aquário: "<strong>Aquário</strong> é um signo de <strong>Ar</strong> e natureza fixa, marcado pela independência de pensamento, pela visão sistêmica e pela fidelidade aos próprios princípios. Combina a clareza racional e a urbanidade no trato com uma constância firme nas ideias, nas amizades escolhidas e nos estudos. Valoriza a ciência, as leis bem ordenadas e a liberdade intelectual, preferindo compreender o funcionamento amplo das coisas antes de julgar.",
    Peixes: "<strong>Peixes</strong> é um signo de <strong>Água</strong> e natureza mutável, expressão de compaixão, receptividade e imaginação fértil. Inclina à bondade, à hospitalidade, à fé e ao apreço pelas artes, pela música e pelo saber pacífico. Pouco dado a contendas diretas, alcança resultados expressivos por meio da empatia, da flexibilidade, da conciliação e da sensibilidade para perceber o que passa despercebido aos demais."
};

/* Matriz Expandida dos 7 Planetas — Foco puro em interpretação */
const PLANET_MATRIX = {
    Sol: {
        planeta: "O <strong>Sol</strong> é o centro luminoso da carta, fonte do <strong>espírito vital</strong>, da consciência clara, da honra e da autoridade legítima. Representa o senso de propósito, a integridade da palavra dada, a busca por autonomia e o modo como você deseja ser reconhecido pelas suas obras. Também se associa à figura paterna, aos mentores e às pessoas de comando que marcam a sua trajetória, indicando o campo onde o seu brio pessoal precisa brilhar com dignidade.",
        casa: (ht) => `Nesta casa, o <strong>Sol</strong> concentra a sua vitalidade, o seu senso de valor e o seu desejo de realização sobre <strong>${ht.longo}</strong>. Faz com que você encare esses assuntos com seriedade e brio, buscando autonomia, respeito e resultados concretos que reflitam a sua verdadeira identidade.`,
        resumoFoco: "honra, clareza de propósito e autoridade pessoal"
    },
    Lua: {
        planeta: "A <strong>Lua</strong> governa o <strong>corpo físico</strong>, a alma sensitiva, a memória, os humores e o fluxo dos acontecimentos cotidianos. Representa a necessidade de acolhimento, o vínculo com a figura materna, a vida doméstica, o trato com o público e a administração do sustento diário. Por refletir o ritmo vivo das mudanças, revela como você reage instintivamente às situações, o que lhe traz sossego e onde a sua rotina pede nutrição e cuidado constante.",
        casa: (ht) => `Nesta posição, a <strong>Lua</strong> mostra o terreno onde ocorrem as maiores movimentações práticas e onde o seu ânimo procura segurança diária. Volta a atenção, a sensibilidade e o engenho para <strong>${ht.longo}</strong>, trazendo forte capacidade de adaptação e envolvimento direto com o cotidiano desse setor.`,
        resumoFoco: "rotina, estabilidade emocional e sustento diário"
    },
    Mercúrio: {
        planeta: "<strong>Mercúrio</strong> é o astro do <strong>intelecto</strong>, da razão, da fala, da escrita e da destreza técnica. Governa o modo como você aprende, organiza informações, calcula, negocia e traduz pensamentos em palavras ou obras práticas. Também rege o comércio, os contratos, os estudos, as viagens curtas e o convívio com irmãos ou colegas, revelando a agilidade do seu raciocínio e o estilo da sua comunicação no mundo.",
        casa: (ht) => `Neste setor, <strong>Mercúrio</strong> coloca a mente em atividade constante, aguçando a curiosidade para investigar, ordenar e resolver questões ligadas a <strong>${ht.longo}</strong>. Favorece o domínio de documentos, acordos, estudos e sistemas, permitindo tirar proveito prático da sua inteligência neste campo.`,
        resumoFoco: "raciocínio, comunicação e destreza técnica"
    },
    Vênus: {
        planeta: "<strong>Vênus</strong> é o astro da <strong>concórdia</strong>, do amor, do casamento, da beleza e da graça no trato social. Representa o modo como você demonstra afeto, cultiva amizades, aprecia as artes, busca harmonia nos ambientes e atrai bens e parcerias sem recorrer à força. Onde atua, suaviza os esforços, desperta o bom gosto e favorece acordos justos, prazeres honestos e vínculos construídos sobre estima mútua.",
        casa: (ht) => `Alojada nesta casa, <strong>Vênus</strong> inclina o coração e o senso estético para <strong>${ht.longo}</strong>. Facilita o entendimento com outras pessoas, atrai simpatia e boas alianças e mostra que você colhe os melhores frutos deste setor quando age com diplomacia, apreço e serenidade.`,
        resumoFoco: "concórdia, vínculos harmoniosos e bom gosto"
    },
    Marte: {
        planeta: "<strong>Marte</strong> é o planeta da <strong>ação executiva</strong>, da coragem, da audácia e da capacidade de defesa. Governa a energia física, o impulso para vencer a inércia, o enfrentamento de disputas, os cortes necessários e a disposição para conquistar objetivos pelo próprio esforço. Bem guiado pela razão, entrega valentia, prontidão e firmeza diante de provas exigentes; sem medida, alerta contra a pressa, a irritação e os atritos desnecessários.",
        casa: (ht) => `Nesta casa, <strong>Marte</strong> aponta o campo em que você despende maior vigor, iniciativa e espírito de defesa, aplicando a sua força diretamente sobre <strong>${ht.longo}</strong>. Dá coragem para superar barreiras e proteger o que é seu, recomendando apenas calma estratégica para não transformar firmeza em desgaste.`,
        resumoFoco: "coragem executiva, iniciativa e defesa de limites"
    },
    Júpiter: {
        planeta: "<strong>Júpiter</strong> é o planeta da <strong>expansão ordenada</strong>, da sabedoria, da justiça, da fé e da prosperidade honrada. Representa a visão de longo prazo, a generosidade, o senso ético, o apoio de conselheiros ou instituições e a capacidade de crescer com equilíbrio. Onde se posiciona na carta, tende a ampliar horizontes, proteger contra desgastes maiores e abrir caminhos de confiança, estudo elevado e abundância consistente.",
        casa: (ht) => `Nesta morada, <strong>Júpiter</strong> protege, fortalece e amplia os assuntos ligados a <strong>${ht.longo}</strong>. Traz boas oportunidades, conselho reto, reputação respeitável e facilidade para desenvolver projetos de maior alcance quando conduzidos com honestidade e prudência.`,
        resumoFoco: "proteção, justiça e crescimento sólido"
    },
    Saturno: {
        planeta: "<strong>Saturno</strong> é o senhor do <strong>tempo</strong>, da reflexão profunda, da disciplina e das obras duradouras. Governa a paciência no trabalho, a economia de recursos, a responsabilidade séria, os limites práticos e a maturidade conquistada pela experiência. Embora imponha ritmo mais lento e cobre preparo rigoroso nos primeiros passos, recompensa a constância com alicerces firmes, autoridade respeitada e estabilidade que resiste aos anos.",
        casa: (ht) => `Onde reside, <strong>Saturno</strong> faz com que <strong>${ht.longo}</strong> peçam seriedade, método e paciência ao longo do tempo. Pode trazer exigências maiores ou avanços graduais no início, mas converte a sua perseverança em solidez real, domínio técnico e segurança duradoura.`,
        resumoFoco: "disciplina, paciência e solidez duradoura"
    }
};

/* ==========================================================================
   1. CAPÍTULO 2 — ASCENDENTE (3 PARÁGRAFOS CORRIDOS E LIMPOS)
   ========================================================================== */
const PLANET_FIRDARIA_TONE = {
    Sol: "clareza pessoal, protagonismo e busca por reconhecimento digno",
    Lua: "mudanças importantes, sensibilidade e atenção redobrada ao lar, à família e aos recursos diários",
    Mercúrio: "estudos, conversas decisivas, contratos, trabalho intelectual e ajustes de rotina",
    Vênus: "concórdia, favorecimento aos afetos, boas companhias e bem-estar material",
    Marte: "coragem para mudar de direção, defender interesses e vencer inércias, pedindo calma contra atritos",
    Júpiter: "abertura de portas, alívio após esforços, bons conselhos, estudos elevados e crescimento honrado",
    Saturno: "seriedade, paciência, organização, cuidado com a saúde e decisões realistas de longo prazo",
    "Nodo Norte": "expansão acelerada, abertura de horizontes e maior visibilidade pública",
    "Nodo Sul": "depuração, sobriedade e fechamento de etapas que já cumpriram seu papel"
};

function getLifeStageSentence(age) {
    if (age < 13) return "Na infância, reflete-se sobretudo no ambiente familiar, no cuidado dos pais e nos primeiros estudos.";
    if (age < 21) return "Na juventude, molda as amizades, a formação escolar e os primeiros passos rumo à autonomia.";
    if (age < 36) return "Na fase jovem-adulta, atua diretamente na construção da carreira, na independência financeira e nas escolhas afetivas.";
    if (age < 55) return "Na maturidade, destaca a consolidação do patrimônio, as responsabilidades familiares e o crédito profissional.";
    return "Na maturidade avançada, privilegia a colheita do legado, a transmissão de saber e a serenidade na condução da vida.";
}

function fmtDateShortPT(brOrIso) {
    if (!brOrIso) return "—";
    const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    let d, m, y;
    if (/^\d{4}-\d{2}-\d{2}/.test(brOrIso)) [y, m, d] = brOrIso.slice(0, 10).split("-");
    else if (/^\d{2}\/\d{2}\/\d{4}/.test(brOrIso)) [d, m, y] = brOrIso.slice(0, 10).split("/");
    else return brOrIso;
    return `${d} ${MESES[Number(m) - 1] || m} ${y}`;
}

function parseBrDateToMs(str) {
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) return new Date(`${str.slice(0, 10)}T12:00:00Z`).getTime();
    if (/^\d{2}\/\d{2}\/\d{4}/.test(str)) {
        const [d, m, y] = str.slice(0, 10).split("/");
        return new Date(`${y}-${m}-${d}T12:00:00Z`).getTime();
    }
    return null;
}

function classifyHouseType(h) {
    if (CASAS_ANGULARES.includes(h)) return "angular";
    if (CASAS_SUCEDENTES.includes(h)) return "sucedente";
    return "cadente";
}

function getDignityTier(p) {
    const digs = (p?.dignidades || []).join(" ");
    if (digs.includes("Domicílio") || digs.includes("Exaltação")) return "forte";
    if (digs.includes("Exílio") || digs.includes("Queda")) return "debil";
    return "moderado";
}

function isPlanetInSect(pNome, seitaCarta) {
    if (pNome === "Mercúrio") return null;
    if (seitaCarta === "Diurna") return ["Sol", "Júpiter", "Saturno"].includes(pNome);
    return ["Lua", "Vênus", "Marte"].includes(pNome);
}

function getAspectBetweenSigns(signIdx1, signIdx2) {
    const d = Math.min((signIdx1 - signIdx2 + 12) % 12, (signIdx2 - signIdx1 + 12) % 12);
    if (d === 0) return "conjunção";
    if (d === 2) return "sextil";
    if (d === 3) return "quadratura";
    if (d === 4) return "trígono";
    if (d === 6) return "oposição";
    return "aversão";
}

function summarizePlanetAspects(pNome, calculo) {
    const lista = (calculo.aspectosDetalhados || []).filter((a) => a.p1 === pNome || a.p2 === pNome);
    if (!lista.length) return "";
    const harm = lista.filter((a) => ["Trígono", "Sextil"].includes(a.aspecto));
    const tens = lista.filter((a) => ["Quadratura", "Oposição"].includes(a.aspecto));
    const conj = lista.filter((a) => a.aspecto === "Conjunção");
    const partes = [];
    if (conj.length) {
        partes.push(`junta-se corporalmente a ${conj.map((a) => (a.p1 === pNome ? a.p2 : a.p1)).join(" e ")}`);
    }
    if (harm.length) {
        partes.push(`recebe auxílio por ${harm.map((a) => `${a.aspecto.toLowerCase()} de ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " com recepção" : ""}`).slice(0, 2).join(" e ")}`);
    }
    if (tens.length) {
        partes.push(`enfrenta contraste por ${tens.map((a) => `${a.aspecto.toLowerCase()} com ${a.p1 === pNome ? a.p2 : a.p1}${a.recepcao ? " (amenizada por recepção)" : ""}`).slice(0, 2).join(" e ")}`);
    }
    return partes.length ? ` Pelos aspectos, ${partes.join("; ")}.` : "";
}

function buildAscendantProse(calculo) {
    const ascSign = calculo.angulos.asc.signo;
    const sp = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
    const signDesc = SIGN_CLEAN_TEXT[ascSign] || "";
    const regNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regP = calculo.planetas[regNome];
    const regHouse = regP?.house || 1;
    const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
    const tipoCasaReg = classifyHouseType(regHouse);
    const ocupantes1 = Object.values(calculo.planetas || {}).filter((p) => p.house === 1);

    // Parágrafo 1: Ascendente + Signo (expandidos)
    const p1 = `O <strong>Ascendente</strong> é a âncora da natividade e o leme da vida. Governa o <strong>corpo físico</strong>, a aparência, a vitalidade, o temperamento primário e o modo espontâneo como você inicia projetos, reage ao ambiente e se apresenta ao mundo. ${signDesc}`;

    // Parágrafo 2: Desenvolvimento do Ascendente no Signo e direção do Regente
    const ocupTxt = ocupantes1.length
        ? `A presença física de <strong>${ocupantes1.map((p) => p.nome).join(" e ")}</strong> na Primeira Casa acrescenta traços marcantes à fisionomia, à postura e aos modos.`
        : `Sem planetas corpóreos na Primeira Casa, a postura exterior e o temperamento seguem com pureza a natureza de <strong>${ascSign}</strong>.`;

    const casaRegTxt = regHouse === 1
        ? `Por estar situado na própria <strong>Casa 1</strong>, ${regNome} reforça a autonomia, o vigor pessoal e a capacidade de conduzir o destino pelas próprias mãos.`
        : `Como o regente da vida encontra-se na <strong>Casa ${regHouse}</strong>, a sua energia vital e as escolhas mais importantes direcionam-se naturalmente para <strong>${htReg.longo}</strong>. ${tipoCasaReg === "angular" ? "Essa posição confere protagonismo, visibilidade e impacto direto nas suas realizações." : tipoCasaReg === "sucedente" ? "Essa posição favorece a construção gradual de estabilidade e resultados consistentes." : "Essa posição inclina a uma atuação mais reservada e reflexiva, pedindo iniciativa consciente para firmar o próprio rumo."}`;

    const p2 = `Subindo em <strong>${ascSign}</strong>, o leme da carta fica sob o governo de <strong>${regNome}</strong>, situado em <strong>${regP?.signo || ascSign}</strong> na <strong>Casa ${regHouse}</strong>. ${ocupTxt} ${casaRegTxt}`;

    // Parágrafo 3: Resumo geral
    const p3 = `Com <strong>Ascendente em ${ascSign}</strong> e <strong>${regNome}</strong> na <strong>Casa ${regHouse}</strong>, você encara a vida com ${sp.qualidade}, encontrando firmeza e direção clara ao dedicar os seus esforços a <strong>${htReg.curto}</strong>.`;

    return `<p>${p1}</p><p style="margin-top:10px;">${p2}</p><p style="margin-top:10px;">${p3}</p>`;
}

/* ==========================================================================
   2. CAPÍTULOS 2, 3 E 4 — OS 7 PLANETAS (3 PARÁGRAFOS CORRIDOS E LIMPOS)
   ========================================================================== */
function buildPlanetSignAndHouseProse(p) {
    const sp = SIGN_PROSE[p.signo] || SIGN_PROSE.Áries;
    const signDesc = SIGN_CLEAN_TEXT[p.signo] || "";
    const pm = PLANET_MATRIX[p.nome];
    const ht = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
    const tipoCasa = classifyHouseType(p.house);

    // Parágrafo 1: Significado expandido do Planeta + Signo
    const p1 = `${pm.planeta} ${signDesc}`;

    // Parágrafo 2: Desenvolvimento interpretativo de Planeta + Signo + Casa
    const retroTxt = p.retrograde
        ? " Em movimento <strong>retrógrado</strong>, volta parte dessa força para a reflexão interior, pedindo revisão cuidadosa e paciência antes de decisões definitivas."
        : "";

    const ritmoCasa = tipoCasa === "angular"
        ? "Por atuar numa casa de grande destaque, manifesta esses traços com protagonismo, clareza e impacto visível no seu cotidiano."
        : tipoCasa === "sucedente"
            ? "Os frutos desta posição tendem a consolidar-se de modo contínuo, ganhando firmeza e constância com o amadurecimento."
            : "Sua atuação tende a ser mais discreta, preparatória ou voltada ao aprendizado, rendendo melhor quando há iniciativa deliberada.";

    const p2 = `Posicionado em <strong>${p.signo}</strong> na <strong>Casa ${p.house}</strong>, ${p.nome} expressa a sua natureza por meio de ${sp.qualidade}.${retroTxt} ${pm.casa(ht)} ${ritmoCasa}`;

    // Parágrafo 3: Resumo geral
    const p3 = `Com <strong>${p.nome} em ${p.signo}</strong> na <strong>Casa ${p.house}</strong>, você une ${sp.qualidade} aos temas de <strong>${ht.curto}</strong>, direcionando ${pm.resumoFoco} para este setor da vida.`;

    return {
        textoSigno: `<p>${p1}</p>`,
        textoCasa: `<p>${p2}</p><p style="margin-top:10px;">${p3}</p>`
    };
}

/* ==========================================================================
   3. CAPÍTULO 4 — NODOS LUNARES (TÍTULO COM SÍMBOLO/GRAU + 3 PARÁGRAFOS LIMPOS)
   ========================================================================== */
function buildNodesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const nnSign = calculo.angulos.nodoNorte.signo;
    const nsSign = calculo.angulos.nodoSul.signo;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

    const fmtDegMin = (lon) => {
        const n = norm360(lon) % 30;
        const d = Math.floor(n);
        const m = Math.floor((n - d) * 60);
        return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
    };

    const nnGrau = fmtDegMin(calculo.angulos.nodoNorte.lon);
    const nsGrau = fmtDegMin(calculo.angulos.nodoSul.lon);

    const htN = HOUSE_THEMES[nnCasa];
    const htS = HOUSE_THEMES[nsCasa];
    const spN = SIGN_PROSE[nnSign] || SIGN_PROSE.Áries;
    const spS = SIGN_PROSE[nsSign] || SIGN_PROSE.Áries;

    const planetasN = Object.values(calculo.planetas || {}).filter((p) => p.house === nnCasa);
    const planetasS = Object.values(calculo.planetas || {}).filter((p) => p.house === nsCasa);

    const extraN = planetasN.length
        ? ` Compartilhando a casa com <strong>${planetasN.map((p) => p.nome).join(" e ")}</strong>, amplia o alcance prático e a visibilidade dessa presença.`
        : "";
    const extraS = planetasS.length
        ? ` Dividindo a casa com <strong>${planetasS.map((p) => p.nome).join(" e ")}</strong>, recomenda sobriedade redobrada e desapego de excessos nesse terreno.`
        : "";

    const norte = [
        `<div style="margin-bottom:8px;"><strong>Nodo Norte ☊︎ em ${nnSign} ${nnGrau} · Casa ${nnCasa}</strong><br><span style="font-size:0.9em;opacity:0.85;">Natureza: Expansiva</span></div>`,
        `<p style="margin-top:8px;">O <strong>Nodo Norte</strong>, conhecido como a Cabeça do Dragão, possui natureza expansiva e benéfica. Ele aumenta, multiplica e traz ganho material, destaque e oportunidades de crescimento ao ponto do mapa onde se encontra.</p>`,
        `<p style="margin-top:10px;">Situado em <strong>${nnSign}</strong> na <strong>Casa ${nnCasa}</strong>, esse impulso de expansão manifesta-se com ${spN.qualidade}, ampliando horizontes, volume e projeção em <strong>${htN.longo}</strong>.${extraN}</p>`,
        `<p style="margin-top:10px;">Em conjunto, o Nodo Norte em <strong>${nnSign}</strong> na <strong>Casa ${nnCasa}</strong> aponta um campo fértil de aprendizado e ganho concreto em <strong>${htN.curto}</strong>.</p>`
    ].join("");

    const sul = [
        `<div style="margin-top:18px;margin-bottom:8px;"><strong>Nodo Sul ☋︎ em ${nsSign} ${nsGrau} · Casa ${nsCasa}</strong><br><span style="font-size:0.9em;opacity:0.85;">Natureza: Redutora</span></div>`,
        `<p style="margin-top:8px;">O <strong>Nodo Sul</strong>, conhecido como a Cauda do Dragão, possui natureza redutora e depuradora. Ele diminui, esvazia ou espiritualiza os assuntos onde cai, convidando a abandonar excessos e a conservar apenas o que tem valor duradouro.</p>`,
        `<p style="margin-top:10px;">Situado em <strong>${nsSign}</strong> na <strong>Casa ${nsCasa}</strong>, convida a equilibrar ${spS.qualidade} com sobriedade, trazendo discernimento e desapego nos temas de <strong>${htS.longo}</strong>.${extraS}</p>`,
        `<p style="margin-top:10px;">Em conjunto, o Nodo Sul em <strong>${nsSign}</strong> na <strong>Casa ${nsCasa}</strong> orienta a evitar teimosias e a conduzir com medida tudo o que envolve <strong>${htS.curto}</strong>.</p>`
    ].join("");

    return { norte, sul };
}
/* ==========================================================================
   4. CAPÍTULO 5 — AS 12 CASAS (ROTEIRO CLÁSSICO DE 4 PASSOS, SEM LOTES/ESTRELAS)
   ========================================================================== */
/* Descrição expandida e limpa das 12 Casas (sem parênteses, traços ou jargões) */
const HOUSE_EXPANDED_DESC = {
    1: "A <strong>Primeira Casa</strong> é a âncora da natividade e representa a vida, o corpo físico, a fisionomia, o temperamento primário e a postura espontânea diante do mundo. Mostra o modo como você inicia projetos, reage às circunstâncias e constrói a própria presença pessoal ao longo dos anos.",
    2: "A <strong>Segunda Casa</strong> governa o sustento material, os ganhos financeiros obtidos pelo próprio trabalho, os bens móveis e o modo como você administra e conserva recursos. Revela a relação prática com o dinheiro, a capacidade de gerar provisão e a segurança material construída passo a passo.",
    3: "A <strong>Terceira Casa</strong> rege a comunicação cotidiana, os escritos, os estudos práticos, os irmãos, os parentes próximos, a vizinhança e os deslocamentos curtos. Mostra como você troca informações, organiza ideias no dia a dia e constrói laços com o ambiente imediato.",
    4: "A <strong>Quarta Casa</strong> representa as raízes, a linhagem familiar, os pais, o lar, a terra natal, os bens imóveis e o desfecho das etapas da vida. Indica a base privada que sustenta o seu equilíbrio, o vínculo com a casa própria e a serenidade buscada na maturidade.",
    5: "A <strong>Quinta Casa</strong> governa os filhos, a criatividade, as obras autorais, os romances, os prazeres honestos e os momentos de alegria. Mostra aquilo que traz contentamento genuíno ao coração, bem como a capacidade de gerar frutos afetivos e criativos.",
    6: "A <strong>Sexta Casa</strong> trata da rotina diária, do serviço técnico, do trabalho contínuo, dos subordinados e dos cuidados preventivos com a saúde física. Aponta o ritmo dos deveres cotidianos, a resistência do organismo diante do esforço e a importância da disciplina nos hábitos.",
    7: "A <strong>Sétima Casa</strong> governa o casamento, o cônjuge, as sociedades comerciais, os contratos formais e os acordos abertos com outras pessoas. Também revela o perfil de quem se aproxima como parceiro de longo prazo e a forma como você lida com negociações e divergências declaradas.",
    8: "A <strong>Oitava Casa</strong> rege os recursos compartilhados, os bens do cônjuge ou de sócios, as heranças, as partilhas, as dívidas e as transições profundas de ciclo. Mostra como você administra valores que envolvem terceiros e como atravessa encerramentos que renovam a vida.",
    9: "A <strong>Nona Casa</strong> governa o ensino superior, a filosofia, a fé, as leis, os livros, o aconselhamento sábio e as longas viagens. Indica a busca por conhecimento elevado, a visão de mundo que orienta as suas convicções e a abertura para horizontes distantes.",
    10: "A <strong>Décima Casa</strong> é o ponto mais alto do mapa e governa a carreira, o ofício, a autoridade, a reputação pública, as chefias e o legado social. Mostra o tipo de responsabilidade que você assume perante o mundo e o caminho pelo qual conquista respeito e crédito profissional.",
    11: "A <strong>Décima Primeira Casa</strong> rege as amizades fiéis, os protetores, os conselheiros, as alianças em grupo, as esperanças e os frutos provenientes da carreira. Aponta o apoio que chega por meio de pessoas bem intencionadas e a realização concreta de projetos de longo alcance.",
    12: "A <strong>Décima Segunda Casa</strong> governa o recolhimento, a vida interior, a privacidade, os bastidores, as provações silenciosas e a superação de limites ocultos. Mostra o valor do silêncio, do estudo reservado e da vigilância prudente para preservar a paz de espírito."
};

/* Significado sintético de cada planeta como regente de casa */
const PLANET_RULER_MEANING = {
    Sol: "o <strong>Sol</strong> representa vitalidade, honra, clareza de propósito, autonomia e desejo de reconhecimento digno",
    Lua: "a <strong>Lua</strong> representa sensibilidade, memória, rotina cotidiana, acolhimento, trato com o público e sustento diário",
    Mercúrio: "<strong>Mercúrio</strong> representa intelecto, fala, escrita, cálculo, estudo prático, negociações e destreza técnica",
    Vênus: "<strong>Vênus</strong> representa concórdia, afeto, beleza, diplomacia, parcerias harmoniosas e bom gosto",
    Marte: "<strong>Marte</strong> representa coragem, iniciativa direta, vigor executivo, defesa de limites e firmeza diante de disputas",
    Júpiter: "<strong>Júpiter</strong> representa sabedoria, justiça, proteção, visão ampla, generosidade e crescimento ordenado",
    Saturno: "<strong>Saturno</strong> representa disciplina, paciência, sobriedade, método, responsabilidade séria e solidez duradoura"
};

const SIGN_GLYPHS_PROSE = [
    "♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎",
    "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"
];

/* ==========================================================================
   4. CAPÍTULO 5 — AS 12 CASAS (3 PARÁGRAFOS CORRIDOS E LIMPOS)
   ========================================================================== */
function buildTwelveHousesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const todasCasas = [];

    const extrairGrau = (fmt) => {
        const m = String(fmt || "").match(/\d{1,2}°\d{2}'/);
        return m ? m[0] : "";
    };

    for (let h = 1; h <= 12; h++) {
        const signIdx = (ascSignIdx + h - 1) % 12;
        const signObj = SIGNS[signIdx];
        const glyph = SIGN_GLYPHS_PROSE[signIdx] || "";
        const sp = SIGN_PROSE[signObj.nome] || SIGN_PROSE.Áries;
        const signDesc = SIGN_CLEAN_TEXT[signObj.nome] || "";
        const ht = HOUSE_THEMES[h];
        const regNome = signObj.regente;
        const regP = calculo.planetas[regNome];
        const regHouse = regP?.house || 1;
        const regSign = regP?.signo || signObj.nome;
        const spReg = SIGN_PROSE[regSign] || SIGN_PROSE.Áries;
        const htReg = HOUSE_THEMES[regHouse] || HOUSE_THEMES[1];
        const regTipoCasa = classifyHouseType(regHouse);

        const ocupantes = Object.values(calculo.planetas || {}).filter((p) => p.house === h);

        // Subtítulo no formato: Signo: Touro (♉︎) em 03°08' • Regente: Vênus (na Casa 10)
        const grauAngulo = h === 1
            ? extrairGrau(calculo.angulos.asc?.formatado)
            : h === 4
                ? extrairGrau(calculo.angulos.ic?.formatado)
                : h === 7
                    ? extrairGrau(calculo.angulos.dsc?.formatado)
                    : h === 10
                        ? extrairGrau(calculo.angulos.mc?.formatado)
                        : "";

        const subtitulo = `Signo: ${signObj.nome} (${glyph})${grauAngulo ? ` em ${grauAngulo}` : ""} • Regente: ${regNome} (na Casa ${regHouse})`;

        // Parágrafo 1: Significado da Casa + Significado do Signo + Relação entre os dois
        const p1 = `${HOUSE_EXPANDED_DESC[h]} ${signDesc} Na <strong>Casa ${h}</strong>, a presença de <strong>${signObj.nome}</strong> mostra que você conduz os assuntos ligados a <strong>${ht.curto}</strong> com ${sp.qualidade}, moldando a forma prática como esta área se desenvolve na sua vida.`;

        // Parágrafo 2: Planeta regente, seu significado no mapa, posição e ligação (+ ocupantes se houver)
        let regPosTxt = "";
        if (regHouse === h) {
            regPosTxt = `Neste mapa, <strong>${regNome}</strong> encontra-se na própria <strong>Casa ${h}</strong> em <strong>${regSign}</strong>. Essa posição confere autonomia direta a este setor, indicando que os assuntos de <strong>${ht.curto}</strong> sustentam-se pela sua própria iniciativa e respondem de modo imediato às suas escolhas.`;
        } else {
            const destaqueLocal = regTipoCasa === "angular"
                ? "Por ocupar uma casa de grande destaque, essa ligação ganha protagonismo e impacto visível."
                : regTipoCasa === "sucedente"
                    ? "Por ocupar uma casa voltada à estabilidade, os frutos dessa ligação constroem-se de forma contínua e consistente."
                    : "Por ocupar uma casa mais reservada e voltada ao preparo, essa ligação rende melhor quando conduzida com atenção deliberada.";

            regPosTxt = `Neste mapa, <strong>${regNome}</strong> posiciona-se em <strong>${regSign}</strong> na <strong>Casa ${regHouse}</strong>. Essa posição liga diretamente <strong>${ht.curto}</strong> aos temas de <strong>${htReg.longo}</strong>, fazendo com que a condução deste setor passe por ${spReg.qualidade}. ${destaqueLocal}`;
        }

        const ocupTxt = ocupantes.length
            ? ` Além do regente, a presença física de <strong>${ocupantes.map((op) => op.nome).join(" e ")}</strong> nesta casa reforça a atenção voltada para este setor, trazendo ${ocupantes.map((op) => PLANET_MATRIX[op.nome]?.resumoFoco || "foco prático").join(" e ")} para o cotidiano.`
            : "";

        const p2 = `O planeta regente desta casa é <strong>${regNome}</strong>. No mapa natal, ${PLANET_RULER_MEANING[regNome]}. ${regPosTxt}${ocupTxt}`;

        todasCasas.push({
            numero: h,
            titulo: ht.titulo,
            classificacao: ht.classif,
            subtitulo,
            leitura: `<p>${p1}</p><p style="margin-top:10px;">${p2}</p>`
        });
    }

    return todasCasas;
}

/* ==========================================================================
   5. CAPÍTULO 5 (FINAL) — O CENÁRIO GERAL, PROPÓSITO E TEMAS IMPORTANTES
   ========================================================================== */
function buildCenarioGeralCap5(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const seita = calculo.seita || "Diurna";
    const ascSign = calculo.angulos.asc.signo;
    const spAsc = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
    const regAscNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regAsc = calculo.planetas[regAscNome];

    const almNome = calculo.almuten?.vencedor || regAscNome;
    const almPts = calculo.almuten?.pontos || 0;
    const almP = calculo.planetas[almNome];

    const tempPrincipal = calculo.temperamentoInfo?.principal || calculo.temperamento?.principal || "Equilibrado";
    const tempSub = calculo.temperamentoInfo?.subtitulo ? ` (${calculo.temperamentoInfo.subtitulo})` : "";

    const contextoGeral = `Observando a natividade de ${nome} em conjunto, a estrutura da vida apoia-se em uma carta ${seita}, de temperamento ${tempPrincipal}${tempSub}, com Ascendente em ${ascSign} (${spAsc.qualidade}). O regente do Ascendente (${regAscNome} na Casa ${regAsc?.house || 1}) e o governador geral da figura (Almuten Figuris: ${almNome}, na Casa ${almP?.house || 1} com ${almPts} pontos) mostram que a trajetória se firma pela coerência entre o caráter pessoal e a dedicação constante às metas concretas escolhidas.`;

    const contagemCasas = {};
    for (const p of Object.values(calculo.planetas || {})) {
        contagemCasas[p.house] = (contagemCasas[p.house] || 0) + 1;
    }
    const casaFocoNum = Number(
        Object.entries(contagemCasas).sort((a, b) => b[1] - a[1])[0]?.[0] || almP?.house || 10
    );
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const casaFocoSigno = SIGNS[(ascSignIdx + casaFocoNum - 1) % 12].nome;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

    const topEstrela = (calculo.estrelasConjuncoes || [])[0];
    const estrelaFrase = topEstrela
        ? ` No plano das Estrelas Fixas, destaca-se o contato estreito de ${topEstrela.estrela} sobre ${topEstrela.alvo} (Casa ${topEstrela.casa}), dando relevo especial aos assuntos dessa casa.`
        : "";

    const temasENodos = `A concentração planetária mostra que os capítulos mais decisivos da história giram em torno da Casa ${casaFocoNum} (${casaFocoSigno}), voltada para ${HOUSE_THEMES[casaFocoNum].longo}. O eixo dos Nodos Lunares indica onde há expansão e onde convém moderação: o Nodo Norte na Casa ${nnCasa} (${calculo.angulos.nodoNorte.signo}) amplia oportunidades ligadas a ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} (${calculo.angulos.nodoSul.signo}) pede sobriedade e desapego em ${HOUSE_THEMES[nsCasa].longo}.${estrelaFrase}`;

    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((pt) => pt.nome === "Espírito") || calculo.partes?.[1];
    const mcSign = calculo.angulos.mc.signo;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;

    const propositoEDirecao = `O propósito consciente lê-se na aliança entre o Lote do Espírito (Casa ${espirito?.house || 10}, ${espirito?.signo || mcSign}), o Meio do Céu (em ${mcSign}, marcado por ${spMc.qualidade}) e o Lote da Fortuna (Casa ${fortuna?.house || 1}, ${fortuna?.signo || ascSign}). Na prática, a direção torna-se clara quando se une a vocação ligada a ${HOUSE_THEMES[espirito?.house || 10].curto} com a base material de ${HOUSE_THEMES[fortuna?.house || 1].curto}, edificando um legado sólido pelo próprio trabalho.`;

    const maleficoFora = seita === "Diurna" ? calculo.planetas.Marte : calculo.planetas.Saturno;
    const desafios = `Pela condição da Seita (${seita.toLowerCase()}), o ponto que mais testa o equilíbrio e exige paciência estratégica é ${maleficoFora.nome} na Casa ${maleficoFora.house} (${maleficoFora.signo}), ligado a ${HOUSE_THEMES[maleficoFora.house].longo}. Bem governado pela razão, esse setor converte obstáculos em disciplina, firmeza e maturidade.`;

    const topAsp = (calculo.aspectosDetalhados || [])[0];
    const beneficoSeita = seita === "Diurna" ? calculo.planetas.Júpiter : calculo.planetas.Vênus;
    const beneficoApoio = seita === "Diurna" ? calculo.planetas.Vênus : calculo.planetas.Júpiter;

    const aspFrase = topAsp
        ? `Entre os aspectos, o mais estreito da figura é ${topAsp.tituloLinha1} (${topAsp.tituloLinha2}): ${topAsp.texto}`
        : "O equilíbrio das casas e dos dispositores conduz o ritmo dos acontecimentos de forma gradual e ordenada.";

    const dinamicasVida = `${aspFrase} Como contrapeso protetor, o maior amparo natural encontra-se em ${beneficoSeita.nome} na Casa ${beneficoSeita.house} (${beneficoSeita.signo}), apoiado por ${beneficoApoio.nome} na Casa ${beneficoApoio.house}. Conhecer esta distribuição permite saber onde avançar com confiança e onde agir com cálculo e serenidade.`;

    return {
        contextoGeral,
        temasENodos,
        propositoEDirecao,
        desafios,
        dinamicasVida
    };
}

/* ==========================================================================
   6. CAPÍTULO 6 — TRANSLAÇÃO E COLEÇÃO DE LUZ + CONTRASTE DE NATUREZAS
   ========================================================================== */
function computeTranslationAndCollection(calculo) {
    const aspectos = (calculo.aspectosDetalhados || []).filter(
        (a) => PLANET_SPEED_RANK[a.p1] && PLANET_SPEED_RANK[a.p2]
    );
    const hasAspect = (a, b) =>
        aspectos.some((x) => (x.p1 === a && x.p2 === b) || (x.p1 === b && x.p2 === a));

    const resultados = [];
    const planetas = Object.values(calculo.planetas);

    for (const p of planetas) {
        const sepFrom = [];
        const appTo = [];
        for (const a of aspectos) {
            const faster = PLANET_SPEED_RANK[a.p1] < PLANET_SPEED_RANK[a.p2] ? a.p1 : a.p2;
            const slower = faster === a.p1 ? a.p2 : a.p1;
            if (faster !== p.nome) continue;
            if (a.applying) appTo.push({ alvo: slower, asp: a });
            else sepFrom.push({ alvo: slower, asp: a });
        }
        if (sepFrom.length && appTo.length) {
            sepFrom.sort((x, y) => x.asp.orb - y.asp.orb);
            appTo.sort((x, y) => x.asp.orb - y.asp.orb);
            const s = sepFrom[0];
            const ap = appTo[0];
            if (s.alvo !== ap.alvo) {
                const cP = calculo.planetas[p.nome].house;
                const cA = calculo.planetas[s.alvo].house;
                const cB = calculo.planetas[ap.alvo].house;
                resultados.push({
                    tipo: "Translação de Luz",
                    titulo: `Translação de Luz por ${p.nome} (Casa ${cP})`,
                    texto: `${p.nome} separa-se de ${s.asp.aspecto.toLowerCase()} com ${s.alvo} (Casa ${cA}, orbe ${s.asp.orb.toFixed(2)}°) e aplica-se a ${ap.alvo} (${ap.asp.aspecto.toLowerCase()}, Casa ${cB}). Desse modo, ${p.nome} leva a virtude de ${s.alvo} até ${ap.alvo}, usando os assuntos da Casa ${cP} (${HOUSE_THEMES[cP].curto}) como ponte prática entre a Casa ${cA} e a Casa ${cB}.`
                });
            }
        }
    }

    for (const col of planetas) {
        const aplicantes = [];
        for (const a of aspectos) {
            if (!a.applying) continue;
            const faster = PLANET_SPEED_RANK[a.p1] < PLANET_SPEED_RANK[a.p2] ? a.p1 : a.p2;
            const slower = faster === a.p1 ? a.p2 : a.p1;
            if (slower === col.nome) aplicantes.push({ planeta: faster, asp: a });
        }
        if (aplicantes.length >= 2) {
            for (let i = 0; i < aplicantes.length; i++) {
                for (let j = i + 1; j < aplicantes.length; j++) {
                    const a1 = aplicantes[i];
                    const a2 = aplicantes[j];
                    if (!hasAspect(a1.planeta, a2.planeta)) {
                        const cC = col.house;
                        const c1 = calculo.planetas[a1.planeta].house;
                        const c2 = calculo.planetas[a2.planeta].house;
                        resultados.push({
                            tipo: "Coleção de Luz",
                            titulo: `Coleção de Luz por ${col.nome} (Casa ${cC})`,
                            texto: `${a1.planeta} (Casa ${c1}) e ${a2.planeta} (Casa ${c2}), que não se comunicam diretamente por orbe, aplicam-se ambos a ${col.nome}. Assim, ${col.nome} reúne e concilia os interesses dessas duas áreas por intermédio da Casa ${cC} (${HOUSE_THEMES[cC].curto}).`
                        });
                    }
                }
            }
        }
    }

    return resultados.slice(0, 6);
}

function computePlanetaryContrasts(calculo) {
    const pares = [
        { p1: "Sol", p2: "Saturno", contraste: "Calor vital luminoso vs. Frio e contenção", equilibrio: "Com o passar dos anos, a cautela saturnina converte-se em autoridade estável, senso de medida e liderança respeitada." },
        { p1: "Marte", p2: "Vênus", contraste: "Corte executivo vs. Conciliação e brandura", equilibrio: "A cortesia de Vênus tempera o ímpeto de Marte, permitindo agir com firmeza sem perder a diplomacia no trato." },
        { p1: "Mercúrio", p2: "Júpiter", contraste: "Análise minuciosa vs. Visão ampla e ética", equilibrio: "Boa aliança entre o cálculo técnico e o juízo elevado, favorecendo administração, ensino, conselho e decisões ponderadas." },
        { p1: "Júpiter", p2: "Marte", contraste: "Moderação e lei vs. Audácia e combate", equilibrio: "Júpiter orienta a coragem de Marte para causas justas, defesa do patrimônio e pronta recuperação em crises." },
        { p1: "Lua", p2: "Marte", contraste: "Sensibilidade e nutrição vs. Calor incisivo", equilibrio: "Dá prontidão de ânimo e vigor para conquistar bens pelo próprio esforço, pedindo calma nas discussões domésticas." }
    ];

    const signAspectName = (idx1, idx2) => {
        const d = Math.min((idx1 - idx2 + 12) % 12, (idx2 - idx1 + 12) % 12);
        if (d === 0) return "Conjunção";
        if (d === 2) return "Sextil";
        if (d === 3) return "Quadratura";
        if (d === 4) return "Trígono";
        if (d === 6) return "Oposição";
        return null;
    };

    return pares.map((par, i) => {
        const a = calculo.planetas[par.p1];
        const b = calculo.planetas[par.p2];
        const aspAtivo = (calculo.aspectosDetalhados || []).find(
            (x) => (x.p1 === par.p1 && x.p2 === par.p2) || (x.p1 === par.p2 && x.p2 === par.p1)
        );
        const sAsp = signAspectName(a.signIndex, b.signIndex);
        let relacao = "em aversão por signo inteiro";
        if (aspAtivo) relacao = `${aspAtivo.aspecto} ativo por orbe: ${aspAtivo.orb.toFixed(2)}°`;
        else if (sAsp) relacao = `${sAsp} apenas por signo inteiro (${angularDiff(a.lon, b.lon).toFixed(1)}°, fora da mediedade)`;

        return {
            numero: i + 1,
            par: `${par.p1} – ${par.p2}`,
            contraste: par.contraste,
            posicao: `${par.p1} na Casa ${a.house} (${a.signo}) e ${par.p2} na Casa ${b.house} (${b.signo}) (${relacao})`,
            equilibrio: par.equilibrio
        };
    });
}

/* ==========================================================================
   7. CAPÍTULO 9 — DUODÉCIMAS PARTES
   ========================================================================== */
function buildDuodecimasPure(calculo) {
    const pontos = [
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, signo: calculo.angulos.asc.signo, formatado: calculo.angulos.asc.formatado },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, signo: calculo.angulos.mc.signo, formatado: calculo.angulos.mc.formatado },
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, signo: p.signo, formatado: p.formatado }))
    ];

    return pontos.map((pt) => {
        const degInSign = norm360(pt.lon) % 30;
        const porcaoIdx = Math.min(11, Math.floor(degInSign / 2.5));
        const origSignIdx = Math.floor(norm360(pt.lon) / 30);
        const duoSignIdx = (origSignIdx + porcaoIdx) % 12;
        const duoSign = SIGNS[duoSignIdx];
        const regP = calculo.planetas[duoSign.regente];
        const spDuo = SIGN_PROSE[duoSign.nome];
        const htReg = HOUSE_THEMES[regP?.house || 1];

        const iniMin = porcaoIdx * 150;
        const fimMin = (porcaoIdx + 1) * 150;
        const fmtDM = (m) => `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}'`;
        const faixa = `${porcaoIdx + 1}.ª porção (${fmtDM(iniMin)}–${fmtDM(fimMin)})`;

        const nuance = duoSign.nome === pt.signo
            ? `Mantém pura a natureza de ${pt.signo}, reforçando ${spDuo.qualidade} e ligando-se a ${htReg.curto} (Casa ${regP?.house}, onde está ${duoSign.regente}).`
            : `Sob a aparência de ${pt.signo}, guarda uma tonalidade interna de ${duoSign.nome} (${spDuo.qualidade}), ligando este ponto a ${htReg.curto} (Casa ${regP?.house}, por meio de ${duoSign.regente}).`;

        return {
            ponto: pt.nome,
            posicao: pt.formatado,
            faixa,
            signo12: duoSign.nome,
            regente12: `${duoSign.regente} (Casa ${regP?.house || "—"})`,
            nuance
        };
    });
}

/* ==========================================================================
   8. CAPÍTULO 10 — FIRDARIA EXPANDIDA
   ========================================================================== */
function enrichFirdariaProse(calculo, mapa) {
    const f = calculo.firdaria;
    if (!f) return f;
    const birthMs = new Date(`${mapa.dataNascimento}T12:00:00Z`).getTime();
    const ascSignIdx = Math.floor(calculo.angulos.asc.lon / 30);

    const casasRegidasPor = (planeta) => {
        const res = [];
        for (let h = 1; h <= 12; h++) {
            if (SIGNS[(ascSignIdx + h - 1) % 12].regente === planeta) res.push(h);
        }
        return res;
    };

    const ageStr = (dateStr) => {
        const ms = parseBrDateToMs(dateStr);
        if (!ms || Number.isNaN(birthMs)) return "";
        return ((ms - birthMs) / (365.2422 * 86400000)).toFixed(1).replace(".", ",");
    };

    const buildMajorText = (per) => {
        if (!per) return "";
        const p = calculo.planetas[per.planeta];
        const casa = p?.house;
        const tone = PLANET_FIRDARIA_TONE[per.planeta] || "amadurecimento e foco prático";
        const regidas = casasRegidasPor(per.planeta).filter((h) => h !== casa);
        const regTxt = regidas.length
            ? ` Por também governar ${regidas.length > 1 ? "as Casas" : "a Casa"} ${regidas.join(" e ")} (${regidas.map((h) => HOUSE_THEMES[h].curto).join(" e ")}), esses temas ganham relevo durante todo o ciclo.`
            : "";
        const idIni = Number(ageStr(per.inicio).replace(",", ".")) || 0;
        const ativCasa = casa ? ` Ativa diretamente a Casa ${casa} (${HOUSE_THEMES[casa].longo}).` : "";
        return `Ciclo maior de ${per.planeta}, período voltado para ${tone}.${ativCasa}${regTxt} ${getLifeStageSentence(idIni)}`;
    };

    const buildSubText = (sub) => {
        if (!sub) return "";
        const pM = calculo.planetas[sub.regente];
        const pS = calculo.planetas[sub.subRegente];
        const cM = pM?.house;
        const cS = pS?.house;
        const idIni = Number(ageStr(sub.inicio).replace(",", ".")) || 0;
        const tM = PLANET_FIRDARIA_TONE[sub.regente] || "estruturação";
        const tS = PLANET_FIRDARIA_TONE[sub.subRegente] || "foco específico";

        if (sub.regente === sub.subRegente) {
            return `Período sob governo pleno de ${sub.regente} (Casa ${cM || "—"}), destacando ${tM}.${cM ? ` Atua diretamente sobre ${HOUSE_THEMES[cM].longo}.` : ""} ${getLifeStageSentence(idIni)}`;
        }
        return `Regência maior de ${sub.regente} (Casa ${cM || "—"}) associada à sub-regência de ${sub.subRegente} (Casa ${cS || "—"}): combina ${tM} com ${tS}.${cM && cS ? ` Na prática, une ${HOUSE_THEMES[cM].curto} a ${HOUSE_THEMES[cS].longo}.` : ""} ${getLifeStageSentence(idIni)}`;
    };

    const formatRange = (item) => ({
        inicioCurto: fmtDateShortPT(item.inicio),
        fimCurto: fmtDateShortPT(item.fim),
        idadeFaixa: `${ageStr(item.inicio)} a ${ageStr(item.fim)} anos`
    });

    if (f.anterior) f.anterior = { ...f.anterior, ...formatRange(f.anterior), leitura: buildMajorText(f.anterior) };
    if (f.ultimaSubAnterior) f.ultimaSubAnterior = { ...f.ultimaSubAnterior, ...formatRange(f.ultimaSubAnterior), leitura: buildSubText(f.ultimaSubAnterior) };
    if (f.ativo) {
        f.ativo = { ...f.ativo, ...formatRange(f.ativo), leitura: buildMajorText(f.ativo) };
        f.leituraAtual = buildMajorText(f.ativo);
    }
    if (f.subAtivo) f.subAtivo = { ...f.subAtivo, ...formatRange(f.subAtivo), leitura: buildSubText(f.subAtivo) };
    if (f.proximaSub) f.proximaSub = { ...f.proximaSub, ...formatRange(f.proximaSub), leitura: buildSubText(f.proximaSub) };
    if (f.proximaFirdaria) f.proximaFirdaria = { ...f.proximaFirdaria, ...formatRange(f.proximaFirdaria), leitura: buildMajorText(f.proximaFirdaria) };
    return f;
}

/* ==========================================================================
   9. CAPÍTULO 11 — TRÂNSITOS E PROFECÇÕES MENSAIS (PRÓXIMOS 12 MESES)
   ========================================================================== */
function buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate = new Date()) {
    const MESES_FULL = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];
    const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const ascSignIdx = Math.floor(calculo.angulos.asc.lon / 30);
    const [, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);

    const casaDeLon = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const signoDeLon = (lon) => SIGNS[Math.floor(norm360(lon) / 30)].nome;

    const senhorAno = calculo.profeccoes?.atual?.senhorAno;
    const firdMaior = calculo.firdaria?.ativo?.planeta;
    const firdSub = calculo.firdaria?.subAtivo?.subRegente;

    const pontosNatais = [
        ...Object.values(calculo.planetas).map((p) => ({ nome: p.nome, lon: p.lon, casa: p.house })),
        { nome: "Ascendente", lon: calculo.angulos.asc.lon, casa: 1 },
        { nome: "Meio do Céu", lon: calculo.angulos.mc.lon, casa: 10 }
    ];

    const TRANSIT_BODIES = [
        { nome: "Saturno", body: "Saturn", orb: 1.8 },
        { nome: "Júpiter", body: "Jupiter", orb: 2.0 },
        { nome: "Marte", body: "Mars", orb: 2.0 },
        { nome: "Sol", body: "Sun", orb: 1.5 },
        { nome: "Vênus", body: "Venus", orb: 1.5 }
    ];

    const ASPECTS_DEF = [
        { nome: "Conjunção", glyph: "☌", deg: 0, tipo: "conj" },
        { nome: "Sextil", glyph: "∗", deg: 60, tipo: "harm" },
        { nome: "Quadratura", glyph: "□", deg: 90, tipo: "tens" },
        { nome: "Trígono", glyph: "△", deg: 120, tipo: "harm" },
        { nome: "Oposição", glyph: "☍", deg: 180, tipo: "tens" }
    ];

    const meses = [];
    const baseYear = refDate.getUTCFullYear();
    const baseMonth = refDate.getUTCMonth();

    for (let mOff = 0; mOff < 12; mOff++) {
        const dtFirst = new Date(Date.UTC(baseYear, baseMonth + mOff, 1, 12, 0, 0));
        const y = dtFirst.getUTCFullYear();
        const m = dtFirst.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
        const dtMid = new Date(Date.UTC(y, m, 15, 12, 0, 0));

        let age = y - Number(String(mapa.dataNascimento).slice(0, 4));
        if (m + 1 < bMonth || (m + 1 === bMonth && 15 < bDay)) age -= 1;
        age = Math.max(0, age);
        let mSince = ((m + 1) - bMonth + 12) % 12;
        if (15 < bDay) mSince = (mSince + 11) % 12;
        const profAnualCasa = (age % 12) + 1;
        const profMensalCasa = ((profAnualCasa - 1 + mSince) % 12) + 1;
        const profSign = SIGNS[(ascSignIdx + profMensalCasa - 1) % 12];
        const regMensal = profSign.regente;

        const tmMid = Astronomy.MakeTime(dtMid);
        const tmNext = Astronomy.MakeTime(new Date(dtMid.getTime() + 86400000));
        const solLon = getPlanetLon("Sun", tmMid);
        const jupLon = getPlanetLon("Jupiter", tmMid);
        const satLon = getPlanetLon("Saturn", tmMid);
        const venLon = getPlanetLon("Venus", tmMid);
        const marLon = getPlanetLon("Mars", tmMid);
        const merLon = getPlanetLon("Mercury", tmMid);
        const merRetro = (((getPlanetLon("Mercury", tmNext) - merLon + 540) % 360) - 180) < 0;

        const foundMap = new Map();
        for (let day = 1; day <= daysInMonth; day += 2) {
            const tm = Astronomy.MakeTime(new Date(Date.UTC(y, m, day, 12, 0, 0)));
            for (const tb of TRANSIT_BODIES) {
                const tLon = getPlanetLon(tb.body, tm);
                const tCasa = casaDeLon(tLon);
                for (const np of pontosNatais) {
                    const diff = angularDiff(tLon, np.lon);
                    for (const asp of ASPECTS_DEF) {
                        const err = Math.abs(diff - asp.deg);
                        if (err <= tb.orb) {
                            const key = `${tb.nome}_${asp.nome}_${np.nome}`;
                            const prev = foundMap.get(key);
                            if (!prev) {
                                foundMap.set(key, {
                                    transito: tb.nome, natal: np.nome, natalCasa: np.casa, transitoCasa: tCasa,
                                    aspecto: asp.nome, glyph: asp.glyph, tipo: asp.tipo,
                                    minOrb: err, picoDia: day, iniDia: day, fimDia: day
                                });
                            } else {
                                prev.fimDia = day;
                                if (err < prev.minOrb) { prev.minOrb = err; prev.picoDia = day; }
                            }
                        }
                    }
                }
            }
        }

        const cronoTags = (tr, nat) => {
            const tags = [];
            if (tr === senhorAno || nat === senhorAno) tags.push(`Senhor do Ano (${senhorAno})`);
            if (tr === firdMaior || nat === firdMaior) tags.push(`Firdaria de ${firdMaior}`);
            if (firdSub && firdSub !== firdMaior && (tr === firdSub || nat === firdSub)) tags.push(`Subfirdaria de ${firdSub}`);
            if (tr === regMensal || nat === regMensal) tags.push(`Regente Mensal (${regMensal})`);
            return tags;
        };

        const eventosMes = [...foundMap.values()]
            .map((ev) => {
                const tags = cronoTags(ev.transito, ev.natal);
                const prio = (tags.length ? 20 : 0) + (["Saturno", "Júpiter"].includes(ev.transito) ? 10 : ev.transito === "Marte" ? 7 : 4) - ev.minOrb;
                const cT = ev.transitoCasa;
                const cN = ev.natalCasa;
                const faixa = ev.iniDia === ev.fimDia
                    ? `em torno de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                    : (ev.iniDia <= 2 && ev.fimDia >= daysInMonth - 2)
                        ? `ao longo do mês · pico por volta de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                        : `de ${String(ev.iniDia).padStart(2, "0")} a ${String(ev.fimDia).padStart(2, "0")} de ${MESES_SHORT[m]} · pico em ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`;

                let texto = "";
                if (ev.transito === "Saturno" && ev.tipo !== "harm") {
                    texto = `Período de peso e prova de constância que impõe limites ou deveres sobre ${HOUSE_THEMES[cN].curto}, pedindo método realista entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN}.`;
                } else if (ev.transito === "Marte" && ev.tipo !== "harm") {
                    texto = `Trânsito incisivo que eleva o risco de pressa ou atrito; convém agir com cálculo entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}).`;
                } else if (ev.transito === "Júpiter" && ev.tipo === "tens") {
                    texto = `A ${ev.aspecto.toLowerCase()} de Júpiter pede ajuste de ritmo entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}): há proveito, desde que se evitem excessos.`;
                } else if (["Júpiter", "Vênus"].includes(ev.transito) && ev.tipo === "conj") {
                    texto = `A passagem direta de ${ev.transito} favorece e protege a Casa ${cN} (${HOUSE_THEMES[cN].curto}), facilitando acordos honestos, bons aliados e avanço seguro.`;
                } else if (ev.transito === "Sol" && ev.tipo === "tens") {
                    texto = `A passagem solar evidencia contrastes entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN} (${HOUSE_THEMES[cN].curto}), pedindo ponderação antes de decidir.`;
                } else if (ev.transito === "Sol") {
                    texto = `A passagem solar ilumina ${HOUSE_THEMES[cN].curto}, trazendo clareza e decisões firmes entre a Casa ${cT} (${HOUSE_THEMES[cT].curto}) e a Casa ${cN}.`;
                } else if (ev.transito === "Marte") {
                    texto = `O vigor de Marte age de forma ordenada, dando iniciativa e resolução rápida em ${HOUSE_THEMES[cN].curto} a partir da Casa ${cT} (${HOUSE_THEMES[cT].curto}).`;
                } else {
                    texto = `Aspecto de concórdia que favorece ${HOUSE_THEMES[cN].curto} por meio da Casa ${cT} (${HOUSE_THEMES[cT].curto}), abrindo oportunidades práticas entre ambos os setores.`;
                }

                return { ...ev, prio, faixa, cronocratorTag: tags.length ? `[Cronocrator — ${tags.join(" e ")}]` : "", texto };
            })
            .sort((a, b) => b.prio - a.prio)
            .slice(0, 5);

        const solC = casaDeLon(solLon), jupC = casaDeLon(jupLon), satC = casaDeLon(satLon);
        const venC = casaDeLon(venLon), marC = casaDeLon(marLon), merC = casaDeLon(merLon);

        meses.push({
            rotuloMes: `${MESES_FULL[m]} DE ${y}`,
            etiqueta: mOff === 0 ? "MÊS ATUAL" : `MÊS +${mOff}`,
            cabecalhoCurto: `Prof. C.${profMensalCasa} (${regMensal}) · Sol C.${solC} · Júp. C.${jupC}`,
            resumo: `Profecção Mensal na Casa ${profMensalCasa} (${profSign.nome}, regida por ${regMensal}), colocando em evidência ${HOUSE_THEMES[profMensalCasa].curto}. No céu do mês, o Sol percorre a Casa ${solC} (${signoDeLon(solLon)}) destacando ${HOUSE_THEMES[solC].curto}, Júpiter na Casa ${jupC} (${signoDeLon(jupLon)}) apoia ${HOUSE_THEMES[jupC].curto} e Saturno na Casa ${satC} (${signoDeLon(satLon)}) pede método em ${HOUSE_THEMES[satC].curto}.`,
            aspectos: eventosMes,
            oportunidade: `Aproveitar a passagem de Vênus pela Casa ${venC} (${signoDeLon(venLon)}) e de Júpiter na Casa ${jupC} para consolidar ${HOUSE_THEMES[venC].curto} e ${HOUSE_THEMES[jupC].curto}, ${merRetro ? `usando Mercúrio retrógrado na Casa ${merC} para revisar escritos e acordos antes de assinar.` : `com Mercúrio direto na Casa ${merC} favorecendo negociações claras.`}`,
            atencao: `Com Marte na Casa ${marC} (${signoDeLon(marLon)}), moderar a pressa e evitar atritos em ${HOUSE_THEMES[marC].curto}, respeitando o ritmo exigido por Saturno na Casa ${satC}.`
        });
    }

    return meses;
}

/* ==========================================================================
   ORQUESTRADOR DA REFORMA EDITORIAL DO MAPA NATAL
   ========================================================================== */
function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    const isFem = mapa?.sexo === "feminino";

    // Capítulo 2: Ascendente (texto completo no estilo clássico)
    calculo.ascendenteTextoFluido = buildAscendantProse(calculo, isFem);

    const PLANET_GLYPHS_PROSE = {
        Sol: "☉︎", Lua: "☽︎", Mercúrio: "☿︎", Vênus: "♀︎",
        Marte: "♂︎", Júpiter: "♃︎", Saturno: "♄︎"
    };

    const fmtDegMin = (lon) => {
        const n = norm360(lon) % 30;
        const d = Math.floor(n);
        const m = Math.floor((n - d) * 60);
        return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
    };

    // Cabeçalho do Ascendente
    const ascIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const ascSignObj = SIGNS[ascIdx];
    calculo.ascendenteTitulo = `Ascendente em ${ascSignObj.nome} ${SIGN_GLYPHS_PROSE[ascIdx]} ${fmtDegMin(calculo.angulos.asc.lon)}`;
    calculo.ascendenteSubtitulo = `Regente: ${ascSignObj.regente}`;

    // Capítulos 2, 3 e 4: 7 Planetas Clássicos + Cabeçalhos padronizados
    for (const p of Object.values(calculo.planetas || {})) {
        const { textoSigno, textoCasa } = buildPlanetSignAndHouseProse(p);
        const sIdx = Math.floor(norm360(p.lon) / 30);
        const sObj = SIGNS[sIdx];
        const pGlyph = PLANET_GLYPHS_PROSE[p.nome] || "";
        const sGlyph = SIGN_GLYPHS_PROSE[sIdx] || "";

        p.tituloCabecalho = `${p.nome} ${pGlyph} em ${sObj.nome} ${sGlyph} ${fmtDegMin(p.lon)} · Casa ${p.house}`;
        p.subtituloCabecalho = `Regente: ${sObj.regente}`;
        p.textoSigno = textoSigno;
        p.textoCasa = textoCasa;
    }

    // Capítulo 4: Nodos Lunares
    calculo.nodosTextos = buildNodesProse(calculo);

    // Capítulo 5: 12 Casas (sem Lotes/Estrelas) + Cenário Geral
    calculo.dozeCasas = buildTwelveHousesProse(calculo);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    // Capítulo 6: Translação e Coleção + Contraste de Naturezas
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    // Capítulo 9: Duodécimas Partes
    calculo.duodecimasPuras = buildDuodecimasPure(calculo);
    if (calculo.capitulo9Extras) {
        calculo.capitulo9Extras.duodecimasExplicacao =
            "As Duodécimas Partes (al-Ithnā ʿAshariyyāt) dividem cada signo de 30° em doze fatias de 2°30'. Essa subdivisão mostra uma segunda tonalidade discreta dentro de cada planeta ou ângulo, revelando ligações secundárias entre as casas do mapa.";
    }

    // Capítulo 10: Firdaria expandida
    enrichFirdariaProse(calculo, mapa);

    // Capítulo 11: Trânsitos e Profecções Mensais — Próximos 12 Meses
    calculo.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);

    return calculo;
}

module.exports = { applyNatalEditorialReform };