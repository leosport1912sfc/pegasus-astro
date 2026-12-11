const Astronomy = require("astronomy-engine");
const { norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS } = require("./traditional");
const { angularDiff } = require("./today");

/* ==========================================================================
   MOTOR EDITORIAL CLÁSSICO — PROSA DEMONSTRATIVA, ROBUSTA E FLUIDA
   ========================================================================== */
const PLANET_SPEED_RANK = {
    Lua: 1, Mercúrio: 2, Vênus: 3, Sol: 4, Marte: 5, Júpiter: 6, Saturno: 7
};

const BENEFICOS = ["Júpiter", "Vênus"];
const MALEFICOS = ["Marte", "Saturno"];
const CASAS_ANGULARES = [1, 4, 7, 10];
const CASAS_SUCEDENTES = [2, 5, 8, 11];

const SIGN_GLYPHS_PROSE = [
    "♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎",
    "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"
];

const PLANET_GLYPHS_PROSE = {
    Sol: "☉︎", Lua: "☽︎", Mercúrio: "☿︎", Vênus: "♀︎",
    Marte: "♂︎", Júpiter: "♃︎", Saturno: "♄︎"
};

const ASPECT_GLYPHS_PROSE = {
    Conjunção: "☌", Sextil: "∗", Quadratura: "□", Trígono: "△", Oposição: "☍"
};

const SIGN_PROSE = {
    Áries: { elem: "Fogo", mod: "Cardeal", dom: "Marte", qualidade: "franqueza, iniciativa pronta e coragem para abrir caminhos" },
    Touro: { elem: "Terra", mod: "Fixo", dom: "Vênus", qualidade: "paciência nos trabalhos, prudência prática e constância nas resoluções" },
    Gêmeos: { elem: "Ar", mod: "Mutável", dom: "Mercúrio", qualidade: "engenho vivo, boa fala, estudo ágil e destreza nas negociações" },
    Câncer: { elem: "Água", mod: "Cardeal", dom: "Lua", qualidade: "memória longa, cautela no trato e zelo firme pelo lar e pelo patrimônio" },
    Leão: { elem: "Fogo", mod: "Fixo", dom: "Sol", qualidade: "grandeza de ânimo, lealdade, palavra firme e senso de honra" },
    Virgem: { elem: "Terra", mod: "Mutável", dom: "Mercúrio", qualidade: "rigor técnico, método, estudo atento e prudência na administração" },
    Libra: { elem: "Ar", mod: "Cardeal", dom: "Vênus", qualidade: "senso de equidade, diplomacia, boa medida e talento para conciliar" },
    Escorpião: { elem: "Água", mod: "Fixo", dom: "Marte", qualidade: "ânimo resoluto, mente penetrante, reserva estratégica e tenacidade" },
    Sagitário: { elem: "Fogo", mod: "Mutável", dom: "Júpiter", qualidade: "coração franco, amor pela justiça, visão ampla e apreço pelo saber superior" },
    Capricórnio: { elem: "Terra", mod: "Cardeal", dom: "Saturno", qualidade: "gravidade nos modos, paciência no trabalho, cálculo prudente e perseverança" },
    Aquário: { elem: "Ar", mod: "Fixo", dom: "Saturno", qualidade: "pensamento independente, constância nos princípios, método e urbanidade" },
    Peixes: { elem: "Água", mod: "Mutável", dom: "Júpiter", qualidade: "bondade, compaixão, conciliação pacífica e sensibilidade para o saber" }
};

/* Domínios das 12 Casas — sem artigo inicial */
const HOUSE_THEMES = {
    1: { titulo: "O Ascendente", classif: "Angular", curto: "identidade e iniciativa pessoal", longo: "vida, compleição do corpo, caráter primário, aparência e iniciativas pessoais" },
    2: { titulo: "Portal dos Bens", classif: "Sucedente", curto: "sustento material e finanças próprias", longo: "sustento material, ganhos financeiros, bens móveis e meios de adquirir riqueza" },
    3: { titulo: "Deusa", classif: "Cadente", curto: "irmãos, estudos práticos e comunicação", longo: "irmãos, parentes próximos, vizinhos, viagens curtas, escritos e estudos práticos" },
    4: { titulo: "O Fundo do Céu", classif: "Angular", curto: "lar, família de origem e patrimônio imóvel", longo: "pais, linhagem familiar, casa própria, terras, patrimônio imóvel e desfecho da vida" },
    5: { titulo: "Boa Fortuna", classif: "Sucedente", curto: "filhos, criatividade e prazeres honestos", longo: "filhos, gestação, obras criativas, romances, prazeres honestos e presentes" },
    6: { titulo: "Má Fortuna", classif: "Cadente", curto: "saúde física e rotina de trabalho", longo: "enfermidades do corpo, desgastes da rotina, trabalho subordinado e cuidados diários" },
    7: { titulo: "O Descendente", classif: "Angular", curto: "casamento, sociedades e contratos", longo: "casamento, cônjuge, sociedades comerciais, contratos, pleitos e adversários declarados" },
    8: { titulo: "O Portal Inativo", classif: "Sucedente", curto: "recursos compartilhados e heranças", longo: "bens do cônjuge ou de sócios, heranças, dívidas, impostos e transições profundas" },
    9: { titulo: "Deus", classif: "Cadente", curto: "estudos superiores, fé e longas viagens", longo: "fé, filosofia, ensino superior, leis, sabedoria, livros e longas viagens" },
    10: { titulo: "O Meio do Céu", classif: "Angular", curto: "carreira, ofício e reputação pública", longo: "carreira, ofício, honra pública, autoridade, chefes e reputação social" },
    11: { titulo: "Bom Daemon", classif: "Sucedente", curto: "amizades fiéis, protetores e lucros do ofício", longo: "amigos fiéis, protetores, conselheiros, alianças e lucros provenientes da carreira" },
    12: { titulo: "Mau Daemon", classif: "Cadente", curto: "recolhimento, bastidores e vida interior", longo: "recolhimento, vida interior, provações ocultas, restrições e inimigos secretos" }
};

/* Descrição expandida e limpa dos 12 Signos */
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

const PLANET_RULER_MEANING = {
    Sol: "o <strong>Sol</strong> representa vitalidade, honra, clareza de propósito, autonomia e desejo de reconhecimento digno",
    Lua: "a <strong>Lua</strong> representa sensibilidade, memória, rotina cotidiana, acolhimento, trato com o público e sustento diário",
    Mercúrio: "<strong>Mercúrio</strong> representa intelecto, fala, escrita, cálculo, estudo prático, negociações e destreza técnica",
    Vênus: "<strong>Vênus</strong> representa concórdia, afeto, beleza, diplomacia, parcerias harmoniosas e bom gosto",
    Marte: "<strong>Marte</strong> representa coragem, iniciativa direta, vigor executivo, defesa de limites e firmeza diante de disputas",
    Júpiter: "<strong>Júpiter</strong> representa sabedoria, justiça, proteção, visão ampla, generosidade e crescimento ordenado",
    Saturno: "<strong>Saturno</strong> representa disciplina, paciência, sobriedade, método, responsabilidade séria e solidez duradoura"
};

const PLANET_VOCATION_TONE = {
    Sol: "posições de liderança, coordenação, representação institucional e ofícios em que a palavra e o brio pessoal ganham visibilidade",
    Lua: "serviços voltados ao público, administração cotidiana, logística, cuidado, mediação e gestão de recursos em movimento",
    Mercúrio: "análise de dados, escrita, cálculos, direito, tecnologia, ensino, secretariado técnico, comércio e organização de sistemas",
    Vênus: "artes, diplomacia, estética, relações públicas, conciliação, comércio fino e atividades que unem harmonia e bom gosto",
    Marte: "execução direta, engenharia, liderança em cenários competitivos, defesa, cirurgia, esporte e resolução rápida de crises",
    Júpiter: "magistratura, consultoria ética, ensino superior, finanças de longo prazo, administração pública e direção de grandes obras",
    Saturno: "gestão estrutural, planejamento de longo prazo, auditoria, arquitetura, engenharia de base, pesquisa aprofundada e administração patrimonial"
};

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

const PLANET_FIRDARIA_TONE = {
    Sol: "clareza pessoal, protagonismo, autonomia e busca por reconhecimento digno",
    Lua: "mudanças concretas, sensibilidade perceptiva e atenção redobrada ao lar, à família e aos recursos cotidianos",
    Mercúrio: "estudos aprofundados, conversas decisivas, contratos, escrita, trabalho intelectual e organização da rotina",
    Vênus: "concórdia, favorecimento aos afetos, parcerias justas, boas companhias e bem-estar material",
    Marte: "coragem para mudar de direção, defender interesses e vencer inércias, pedindo cálculo para evitar atritos",
    Júpiter: "abertura de portas, alívio após longos esforços, bons conselhos, estudos elevados e crescimento honrado",
    Saturno: "seriedade, paciência, disciplina estrutural, cuidado com a saúde e decisões realistas de longo prazo",
    "Nodo Norte": "expansão acelerada, abertura de horizontes, ganho material e maior visibilidade pública",
    "Nodo Sul": "depuração, sobriedade, desapego de excessos e fechamento de etapas que já cumpriram seu papel"
};

/* ==========================================================================
   FUNÇÕES AUXILIARES
   ========================================================================== */
function getLifeStageSentence(age) {
    if (age < 13) return "Na infância, esta regência manifesta-se sobretudo no ambiente familiar, no cuidado recebido dos pais e nos primeiros aprendizados.";
    if (age < 21) return "Na juventude, molda as amizades, a formação escolar e os primeiros passos concretos rumo à autonomia pessoal.";
    if (age < 36) return "Na fase jovem-adulta, atua diretamente na construção da carreira, na independência financeira e nas escolhas afetivas mais determinantes.";
    if (age < 55) return "Na maturidade, destaca a consolidação do patrimônio, as responsabilidades familiares e o crédito profissional conquistado.";
    return "Na maturidade avançada, privilegia a colheita do legado, a transmissão de sabedoria e a serenidade na condução dos próprios bens.";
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

function fmtDegMin(lon) {
    const n = norm360(lon) % 30;
    const d = Math.floor(n);
    const m = Math.floor((n - d) * 60);
    return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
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

function describeNatalPlanetCondition(p, seita) {
    if (!p) return "";
    const tier = getDignityTier(p);
    const emSeita = isPlanetInSect(p.nome, seita);
    const partes = [];
    if (tier === "forte") {
        partes.push("encontra-se fortemente dignificado na raiz natal, dispondo de recursos próprios para entregar resultados amplos e consistentes");
    } else if (tier === "debil") {
        partes.push("opera em terreno mais exigente na raiz natal, pedindo preparo, paciência e apoio de boas alianças para amadurecer seus frutos");
    } else {
        partes.push("atua em condição equilibrada na raiz natal, respondendo com fidelidade ao esforço constante e às escolhas conscientes");
    }
    if (emSeita === true) partes.push("favorecido por pertencer à seita da carta");
    else if (emSeita === false) partes.push("atuando fora de seita e pedindo medida nas decisões");
    if (p.retrograde) partes.push("com movimento retrógrado que convida a revisar passos antes de concluir compromissos");
    return partes.join(", ");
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

function getPointInfo(nome, calculo) {
    if (calculo.planetas?.[nome]) {
        const p = calculo.planetas[nome];
        return { nome: p.nome, signo: p.signo, house: p.house, lon: p.lon, foco: PLANET_MATRIX[p.nome]?.resumoFoco || p.nome };
    }
    if (nome === "Ascendente" || nome === "ASC") {
        return { nome: "Ascendente", signo: calculo.angulos.asc.signo, house: 1, lon: calculo.angulos.asc.lon, foco: "constituição física, temperamento e rumo de vida" };
    }
    if (nome === "Meio do Céu" || nome === "MC") {
        return { nome: "Meio do Céu", signo: calculo.angulos.mc.signo, house: 10, lon: calculo.angulos.mc.lon, foco: "carreira, honra pública e legado profissional" };
    }
    return { nome, signo: "", house: 1, lon: 0, foco: nome };
}

/* ==========================================================================
   0. CAPÍTULO 1 — PILARES ESTRUTURAIS E ESCOPO GERAL (REFORMA ROBUSTA)
   ========================================================================== */
function enrichChapter1Prose(calculo, mapa) {
    const nome = mapa?.nome || "o nativo";
    const seita = calculo.seita || "Diurna";
    const isDiurna = seita === "Diurna";
    const ascSign = calculo.angulos.asc.signo;
    const mcSign = calculo.angulos.mc.signo;
    const dscSign = calculo.angulos.dsc.signo;
    const icSign = calculo.angulos.ic.signo;

    const spAsc = SIGN_PROSE[ascSign] || SIGN_PROSE.Áries;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;
    const spDsc = SIGN_PROSE[dscSign] || SIGN_PROSE.Áries;
    const spIc = SIGN_PROSE[icSign] || SIGN_PROSE.Áries;

    const regAscNome = SIGNS.find((s) => s.nome === ascSign)?.regente || "Sol";
    const regAsc = calculo.planetas[regAscNome];
    const sol = calculo.planetas.Sol;
    const lua = calculo.planetas.Lua;
    const almNome = calculo.almuten?.vencedor || regAscNome;
    const almPts = calculo.almuten?.pontos || 0;
    const almP = calculo.planetas[almNome];
    const segundoAlm = calculo.almuten?.ranking?.[1];

    if (calculo.chapterIntros) {
        calculo.chapterIntros.cap1 = `Antes de examinar cada planeta ou setor isoladamente, a leitura tradicional estabelece a estrutura que sustenta toda a natividade. Os quatro ângulos marcam os pilares visíveis da existência, a Seita revela quais astros operam com maior equilíbrio, o Temperamento mede a constituição física e humoral, e o Almuten aponta o planeta que detém o comando geral sobre o caráter e o destino de ${nome}.`;
    }

    // Ângulos-Chave com prosa mais clara e sem excesso de parênteses
    if (Array.isArray(calculo.angulosTextos)) {
        const mapaAngulos = {
            0: `Sobe em ${ascSign}, signo de ${spAsc.elem}, imprimindo ${spAsc.qualidade} à postura exterior, à constituição física e ao modo de abrir caminhos.`,
            1: `Culmina em ${mcSign}, signo de ${spMc.elem}, mostrando que a vocação, o ofício e o crédito público firmam-se por meio de ${spMc.qualidade}.`,
            2: `Põe-se em ${dscSign}, signo de ${spDsc.elem}, indicando que o casamento, as sociedades e os contratos pedem ${spDsc.qualidade}.`,
            3: `Firma-se em ${icSign}, signo de ${spIc.elem}, revelando que o lar, a linhagem familiar e o patrimônio imóvel apoiam-se em ${spIc.qualidade}.`
        };
        Object.entries(mapaAngulos).forEach(([idx, txt]) => {
            if (calculo.angulosTextos[idx]) calculo.angulosTextos[idx].texto = txt;
        });
    }

    // Texto da Seita da Carta
    const liderSeita = isDiurna ? "o Sol, acompanhado por Júpiter e Saturno" : "a Lua, acompanhada por Vênus e Marte";
    const benSeita = isDiurna ? "Júpiter" : "Vênus";
    const malSeita = isDiurna ? "Saturno" : "Marte";
    const malFora = isDiurna ? "Marte" : "Saturno";
    const solHouse = sol?.house || 1;
    calculo.textoSeita = `A primeira distinção examinada numa natividade é se o nascimento ocorreu de dia ou de noite. Neste mapa, estando o Sol na Casa ${solHouse} ${isDiurna ? "acima do horizonte" : "abaixo do horizonte"}, trata-se de uma natividade ${seita.toLowerCase()}. Por essa razão, o comando luminoso pertence a ${liderSeita}. Na prática, ${benSeita} atua como o maior protetor da carta e ${malSeita} modera a própria severidade, convertendo esforço em firmeza e disciplina. Em contrapartida, ${malFora}, por operar fora de seita, exige maior vigilância e governo da razão na casa que ocupa para que a pressa ou o excesso não tragam desgastes.`;

    // Texto do Almuten Figuris
    const htAlm = HOUSE_THEMES[almP?.house || 1];
    const spAlm = SIGN_PROSE[almP?.signo || ascSign] || SIGN_PROSE.Áries;
    const segTxt = segundoAlm
        ? ` Logo atrás aparece ${segundoAlm.planeta} com ${segundoAlm.pontos} pontos, atuando como conselheiro e apoio secundário na condução da vida.`
        : "";
    calculo.textoAlmuten = `O Almuten Figuris é o planeta que acumula o maior peso de dignidades sobre os cinco lugares vitais do céu natal: o grau do Ascendente, o Sol, a Lua, o Lote da Fortuna e a Lua Nova ou Cheia que precedeu o nascimento. Nesta figura, ${almNome} vence com ${almPts} pontos.${segTxt} Estando ${almNome} em ${almP?.signo || ascSign} na Casa ${almP?.house || 1}, onde ${describeNatalPlanetCondition(almP, seita)}, vê-se que a índole, as decisões de maior alcance e a vocação de ${nome} seguem sobretudo a natureza de ${almNome}, voltando-se para ${htAlm.longo} com ${spAlm.qualidade}.`;

    // Texto do Temperamento
    if (calculo.temperamentoInfo && calculo.temperamento) {
        const ct = calculo.temperamento.contagem || { quente: 0, umido: 0, frio: 0, seco: 0 };
        const prin = calculo.temperamento.principal || "Equilibrado";
        const sub = calculo.temperamentoInfo.subtitulo ? `, classificado como ${calculo.temperamentoInfo.subtitulo.toLowerCase()}` : "";
        calculo.temperamentoInfo.textoDetalhado = `Da combinação entre o signo Ascendente em ${ascSign}, o seu regente ${regAscNome} na Casa ${regAsc?.house || 1}, a Lua em ${lua?.signo || ""} e o Almuten ${almNome}, apura-se a constituição humoral de ${nome}. A soma das qualidades elementares reúne ${ct.quente} pontos de calor, ${ct.umido} de umidade, ${ct.frio} de frio e ${ct.seco} de secura, definindo o temperamento ${prin}${sub}. Na leitura prática do corpo e dos modos, o calor traz prontidão de espírito, coragem e iniciativa; a umidade favorece a memória, a concórdia e a flexibilidade no trato; o frio confere ponderação, paciência e calma no julgar; e a secura imprime rigor técnico, firmeza e constância nas determinações.`;
    }
}

/* ==========================================================================
   1. CAPÍTULO 2 — ASCENDENTE (3 PARÁGRAFOS CORRIDOS E LIMPOS)
   ========================================================================== */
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

    const p1 = `O <strong>Ascendente</strong> é a âncora da natividade e o leme da vida. Governa o <strong>corpo físico</strong>, a aparência, a vitalidade, o temperamento primário e o modo espontâneo como você inicia projetos, reage ao ambiente e se apresenta ao mundo. ${signDesc}`;

    const ocupTxt = ocupantes1.length
        ? `A presença física de <strong>${ocupantes1.map((p) => p.nome).join(" e ")}</strong> na Primeira Casa acrescenta traços marcantes à fisionomia, à postura e aos modos.`
        : `Sem planetas corpóreos na Primeira Casa, a postura exterior e o temperamento seguem com pureza a natureza de <strong>${ascSign}</strong>.`;

    const casaRegTxt = regHouse === 1
        ? `Por estar situado na própria <strong>Casa 1</strong>, ${regNome} reforça a autonomia, o vigor pessoal e a capacidade de conduzir o destino pelas próprias mãos.`
        : `Como o regente da vida encontra-se na <strong>Casa ${regHouse}</strong>, a sua energia vital e as escolhas mais importantes direcionam-se naturalmente para <strong>${htReg.longo}</strong>. ${tipoCasaReg === "angular" ? "Essa posição confere protagonismo, visibilidade e impacto direto nas suas realizações." : tipoCasaReg === "sucedente" ? "Essa posição favorece a construção gradual de estabilidade e resultados consistentes." : "Essa posição inclina a uma atuação mais reservada e reflexiva, pedindo iniciativa consciente para firmar o próprio rumo."}`;

    const p2 = `Subindo em <strong>${ascSign}</strong>, o leme da carta fica sob o governo de <strong>${regNome}</strong>, situado em <strong>${regP?.signo || ascSign}</strong> na <strong>Casa ${regHouse}</strong>. ${ocupTxt} ${casaRegTxt}`;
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

    const p1 = `${pm.planeta} ${signDesc}`;

    const retroTxt = p.retrograde
        ? " Em movimento <strong>retrógrado</strong>, volta parte dessa força para a reflexão interior, pedindo revisão cuidadosa e paciência antes de decisões definitivas."
        : "";

    const ritmoCasa = tipoCasa === "angular"
        ? "Por atuar numa casa de grande destaque, manifesta esses traços com protagonismo, clareza e impacto visível no seu cotidiano."
        : tipoCasa === "sucedente"
            ? "Os frutos desta posição tendem a consolidar-se de modo contínuo, ganhando firmeza e constância com o amadurecimento."
            : "Sua atuação tende a ser mais discreta, preparatória ou voltada ao aprendizado, rendendo melhor quando há iniciativa deliberada.";

    const p2 = `Posicionado em <strong>${p.signo}</strong> na <strong>Casa ${p.house}</strong>, ${p.nome} expressa a sua natureza por meio de ${sp.qualidade}.${retroTxt} ${pm.casa(ht)} ${ritmoCasa}`;
    const p3 = `Com <strong>${p.nome} em ${p.signo}</strong> na <strong>Casa ${p.house}</strong>, você une ${sp.qualidade} aos temas de <strong>${ht.curto}</strong>, direcionando ${pm.resumoFoco} para este setor da vida.`;

    return {
        textoSigno: `<p>${p1}</p>`,
        textoCasa: `<p>${p2}</p><p style="margin-top:10px;">${p3}</p>`
    };
}

/* ==========================================================================
   3. CAPÍTULO 4 — NODOS LUNARES
   ========================================================================== */
function buildNodesProse(calculo) {
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const nnSign = calculo.angulos.nodoNorte.signo;
    const nsSign = calculo.angulos.nodoSul.signo;
    const nnCasa = ((Math.floor(norm360(calculo.angulos.nodoNorte.lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const nsCasa = ((Math.floor(norm360(calculo.angulos.nodoSul.lon) / 30) - ascSignIdx + 12) % 12) + 1;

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

        const grauAngulo = h === 1
            ? extrairGrau(calculo.angulos.asc?.formatado)
            : h === 4
                ? extrairGrau(calculo.angulos.ic?.formatado)
                : h === 7
                    ? extrairGrau(calculo.angulos.dsc?.formatado)
                    : h === 10
                        ? extrairGrau(calculo.angulos.mc?.formatado)
                        : "";

        const subtitulo = `Signo: ${signObj.nome} (${glyph})${grauAngulo ? ` em ${grauAngulo}` : ""} • Regente: ${regNome} (na Casa ${regHouse}) • ${ht.classif}`;

        const p1 = `${HOUSE_EXPANDED_DESC[h]} ${signDesc} Na <strong>Casa ${h}</strong>, a presença de <strong>${signObj.nome}</strong> mostra que você conduz os assuntos ligados a <strong>${ht.curto}</strong> com ${sp.qualidade}, moldando a forma prática como esta área se desenvolve na sua vida.`;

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

        const p3 = regHouse === h
            ? `Em resumo, a <strong>Casa ${h}</strong> em <strong>${signObj.nome}</strong>, governada por <strong>${regNome}</strong> na própria casa, une ${sp.qualidade} a uma condução independente e direta de <strong>${ht.curto}</strong>.`
            : `Em resumo, a <strong>Casa ${h}</strong> em <strong>${signObj.nome}</strong>, com <strong>${regNome}</strong> em <strong>${regSign}</strong> na <strong>Casa ${regHouse}</strong>, mostra que os resultados em <strong>${ht.curto}</strong> florescem quando você alia ${sp.qualidade} aos assuntos de <strong>${htReg.curto}</strong>.`;

        todasCasas.push({
            numero: h,
            titulo: ht.titulo,
            classificacao: ht.classif,
            subtitulo,
            leitura: `<p>${p1}</p><p style="margin-top:10px;">${p2}</p><p style="margin-top:10px;">${p3}</p>`
        });
    }

    return todasCasas;
}

/* ==========================================================================
   5. CAPÍTULO 5 (FINAL) — CENÁRIO GERAL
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
    const tempSub = calculo.temperamentoInfo?.subtitulo ? `, de natureza ${calculo.temperamentoInfo.subtitulo.toLowerCase()}` : "";

    const contextoGeral = `Observando a natividade de ${nome} em conjunto, a estrutura da vida apoia-se em uma carta ${seita.toLowerCase()}, de temperamento ${tempPrincipal}${tempSub}, com Ascendente em ${ascSign}, onde prevalecem ${spAsc.qualidade}. O regente do Ascendente, ${regAscNome} na Casa ${regAsc?.house || 1}, e o governador geral da figura, ${almNome} na Casa ${almP?.house || 1} com ${almPts} pontos, mostram que a trajetória se firma pela coerência entre o caráter pessoal e a dedicação constante às metas escolhidas.`;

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
        ? ` No plano das Estrelas Fixas, destaca-se o contato estreito de ${topEstrela.estrela} sobre ${topEstrela.alvo} na Casa ${topEstrela.casa}, conferindo relevo especial aos assuntos desse setor.`
        : "";

    const temasENodos = `A concentração planetária mostra que os capítulos mais decisivos da história giram em torno da Casa ${casaFocoNum} em ${casaFocoSigno}, voltada para ${HOUSE_THEMES[casaFocoNum].longo}. O eixo dos Nodos Lunares indica onde há expansão e onde convém moderação: o Nodo Norte na Casa ${nnCasa} em ${calculo.angulos.nodoNorte.signo} amplia oportunidades ligadas a ${HOUSE_THEMES[nnCasa].longo}, enquanto o Nodo Sul na Casa ${nsCasa} em ${calculo.angulos.nodoSul.signo} pede sobriedade e desapego em ${HOUSE_THEMES[nsCasa].longo}.${estrelaFrase}`;

    const fortuna = (calculo.partes || []).find((pt) => pt.nome === "Fortuna") || calculo.partes?.[0];
    const espirito = (calculo.partes || []).find((pt) => pt.nome === "Espírito") || calculo.partes?.[1];
    const mcSign = calculo.angulos.mc.signo;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;

    const propositoEDirecao = `O propósito consciente lê-se na aliança entre o Lote do Espírito na Casa ${espirito?.house || 10}, o Meio do Céu em ${mcSign}, marcado por ${spMc.qualidade}, e o Lote da Fortuna na Casa ${fortuna?.house || 1}. Na prática, a direção torna-se clara quando se une a vocação ligada a ${HOUSE_THEMES[espirito?.house || 10].curto} com a base material de ${HOUSE_THEMES[fortuna?.house || 1].curto}, edificando um legado sólido pelo próprio trabalho.`;

    const maleficoFora = seita === "Diurna" ? calculo.planetas.Marte : calculo.planetas.Saturno;
    const desafios = `Pela condição da seita ${seita.toLowerCase()}, o ponto que mais testa o equilíbrio e exige paciência estratégica é ${maleficoFora.nome} na Casa ${maleficoFora.house} em ${maleficoFora.signo}, ligado a ${HOUSE_THEMES[maleficoFora.house].longo}. Bem governado pela razão, esse setor converte obstáculos em disciplina, firmeza e maturidade.`;

    const topAsp = (calculo.aspectosDetalhados || [])[0];
    const beneficoSeita = seita === "Diurna" ? calculo.planetas.Júpiter : calculo.planetas.Vênus;
    const beneficoApoio = seita === "Diurna" ? calculo.planetas.Vênus : calculo.planetas.Júpiter;

    const aspFrase = topAsp
        ? `Entre os aspectos, o mais estreito da figura é ${topAsp.tituloLinha1}: ${topAsp.texto}`
        : "O equilíbrio das casas e dos dispositores conduz o ritmo dos acontecimentos de forma gradual e ordenada.";

    const dinamicasVida = `${aspFrase} Como contrapeso protetor, o maior amparo natural encontra-se em ${beneficoSeita.nome} na Casa ${beneficoSeita.house} em ${beneficoSeita.signo}, apoiado por ${beneficoApoio.nome} na Casa ${beneficoApoio.house}. Conhecer esta distribuição permite saber onde avançar com confiança e onde agir com cálculo e serenidade.`;

    return { contextoGeral, temasENodos, propositoEDirecao, desafios, dinamicasVida };
}

/* ==========================================================================
   6. CAPÍTULO 6 — ASPECTOS, RECEPÇÃO, TRANSLAÇÃO & CONTRASTES (REFORMA ROBUSTA)
   ========================================================================== */
function enrichChapter6AspectsProse(calculo) {
    if (calculo.chapterIntros) {
        calculo.chapterIntros.cap6 = "Os planetas comunicam a sua luz e virtude uns aos outros por meio de cinco configurações clássicas: a conjunção une fisicamente duas forças no mesmo signo, o sextil traz amizade e oportunidade mediante iniciativa, a quadratura impõe esforço e superação de entraves, o trígono concede concórdia natural entre signos do mesmo elemento, e a oposição coloca duas áreas frente a frente pedindo equilíbrio. Quando um planeta aspecta outro situando-se nas dignidades dele, ocorre Recepção: o astro recebido age como um hóspede acolhido em casa amiga, suavizando tensões e garantindo frutos mais firmes nos aspectos favoráveis.";
    }

    if (!Array.isArray(calculo.aspectosDetalhados)) return;

    calculo.aspectosDetalhados = calculo.aspectosDetalhados.map((a) => {
        const info1 = getPointInfo(a.p1, calculo);
        const info2 = getPointInfo(a.p2, calculo);
        const ht1 = HOUSE_THEMES[info1.house] || HOUSE_THEMES[1];
        const ht2 = HOUSE_THEMES[info2.house] || HOUSE_THEMES[1];
        const glyph = ASPECT_GLYPHS_PROSE[a.aspecto] || "";
        const orbStr = `${Number(a.orb || 0).toFixed(2)}°`;
        const partilTxt = Number(a.orb || 99) <= 1.0
            ? " Estando em aspecto partil, com separação menor que um grau, esta ligação atua com força máxima e presença constante ao longo da vida."
            : "";

        const envolveMalefico = MALEFICOS.includes(info1.nome) || MALEFICOS.includes(info2.nome);
        const envolveBenefico = BENEFICOS.includes(info1.nome) || BENEFICOS.includes(info2.nome);

        const mesmaCasa = info1.house === info2.house;
        const ligacaoCasas = mesmaCasa
            ? `Como ambos operam na Casa ${info1.house}, misturam diretamente ${info1.foco} com ${info2.foco} sobre ${ht1.longo}.`
            : `Esta configuração estabelece uma ponte viva entre a Casa ${info1.house}, voltada para ${ht1.curto}, e a Casa ${info2.house}, dedicada a ${ht2.curto}.`;

        let leituraAspecto = "";
        if (a.aspecto === "Conjunção") {
            leituraAspecto = `A conjunção funde no mesmo grau zodiacal as naturezas de ${info1.nome} e ${info2.nome}, fazendo com que atuem como aliados inseparáveis. ${ligacaoCasas} ${envolveMalefico && !envolveBenefico ? "Por reunir peso e exigência, pede autodomínio e método para converter intensidade em obra duradoura." : envolveBenefico ? "Com a presença de uma fortuna no encontro, o setor recebe proteção, brilho e facilidade para gerar frutos concretos." : "O resultado é uma concentração marcante de foco e vigor sobre os assuntos desta casa."}`;
        } else if (a.aspecto === "Trígono") {
            leituraAspecto = `O trígono forma um diálogo harmonioso entre signos do mesmo elemento, permitindo que ${info1.nome} e ${info2.nome} cooperem sem atrito. ${ligacaoCasas} ${a.recepcao ? "A presença de recepção torna esta aliança ainda mais fértil, garantindo apoio espontâneo e resultados duradouros." : "Na vida prática, as oportunidades em um setor sustentam naturalmente o avanço do outro, favorecendo fluidez e bom proveito."}`;
        } else if (a.aspecto === "Sextil") {
            leituraAspecto = `O sextil estabelece um vínculo de amizade e auxílio mútuo entre ${info1.nome} e ${info2.nome}, oferecendo oportunidades reais sempre que há iniciativa consciente. ${ligacaoCasas} ${a.recepcao ? "Fortalecido pela recepção, facilita acordos honestos, boas alianças e soluções inteligentes." : "Quando você coloca ação deliberada nesse diálogo, une com proveito os recursos de ambas as áreas."}`;
        } else if (a.aspecto === "Quadratura") {
            leituraAspecto = `A quadratura cria um contraste ativo entre ${info1.nome} e ${info2.nome}, exigindo esforço, ajuste de prioridades e superação de resistências. ${ligacaoCasas} ${a.recepcao ? "Embora o caminho cobre trabalho firme, a recepção entre os planetas converte a dificuldade inicial em maturidade e realização sólida." : "Sem recepção direta, pede paciência, cálculo e moderação para que a pressa ou o desgaste não dividam forças entre estes dois setores."}`;
        } else if (a.aspecto === "Oposição") {
            leituraAspecto = `A oposição coloca ${info1.nome} e ${info2.nome} frente a frente em signos opostos, gerando uma balança constante entre dois polos importantes da vida. ${ligacaoCasas} ${a.recepcao ? "A recepção amansa o confronto e permite transformar o contraste em complementaridade madura." : "Na prática, recomenda equilíbrio nos contratos, ponderação nas disputas e cuidado para não sacrificar uma área em favor da outra."}`;
        } else {
            leituraAspecto = `A relação de ${a.aspecto.toLowerCase()} liga ${info1.nome} a ${info2.nome}. ${ligacaoCasas}`;
        }

        return {
            ...a,
            tituloLinha1: `${info1.nome} em ${info1.signo}, Casa ${info1.house} ${glyph} ${info2.nome} em ${info2.signo}, Casa ${info2.house} · Orbe ${orbStr}`,
            tituloLinha2: `${a.aspecto}${a.recepcao ? " com Recepção" : ""}${Number(a.orb || 99) <= 1.0 ? " · Partil" : ""}`,
            texto: `${leituraAspecto}${partilTxt}`
        };
    });
}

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
                    titulo: `Translação de Luz por ${p.nome} na Casa ${cP}`,
                    texto: `${p.nome} separa-se de ${s.asp.aspecto.toLowerCase()} com ${s.alvo} na Casa ${cA} e aplica-se a ${ap.alvo} por ${ap.asp.aspecto.toLowerCase()} na Casa ${cB}. Desse modo, ${p.nome} age como mensageiro celeste que transporta a virtude de ${s.alvo} até ${ap.alvo}, usando os assuntos da Casa ${cP}, ligados a ${HOUSE_THEMES[cP].curto}, como ponte prática para conciliar a Casa ${cA} e a Casa ${cB}.`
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
                            titulo: `Coleção de Luz por ${col.nome} na Casa ${cC}`,
                            texto: `${a1.planeta} na Casa ${c1} e ${a2.planeta} na Casa ${c2}, que não se comunicam diretamente por orbe, aplicam-se ambos a ${col.nome}. Assim, ${col.nome} reúne e arbitra os interesses dessas duas áreas por intermédio da Casa ${cC}, voltada para ${HOUSE_THEMES[cC].curto}, permitindo concluir o que de outro modo ficaria disperso.`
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
        if (aspAtivo) relacao = `${aspAtivo.aspecto} ativo com orbe de ${aspAtivo.orb.toFixed(2)}°`;
        else if (sAsp) relacao = `${sAsp} apenas por signo inteiro, fora da mediedade`;

        return {
            numero: i + 1,
            par: `${par.p1} – ${par.p2}`,
            contraste: par.contraste,
            posicao: `${par.p1} na Casa ${a.house} em ${a.signo} e ${par.p2} na Casa ${b.house} em ${b.signo}, ${relacao}`,
            equilibrio: par.equilibrio
        };
    });
}

/* Dicionários interpretativos para o Capítulo 7 (sem artigos iniciais para regência limpa) */
const PARTNER_SIGN_PROFILE = {
    Áries: "uma pessoa direta, corajosa, independente e de iniciativa pronta, que valoriza franqueza e não aprecia rodeios",
    Touro: "uma pessoa leal, constante, afetuosa e pé no chão, que valoriza estabilidade, conforto e compromissos duradouros",
    Gêmeos: "uma pessoa comunicativa, inteligente, curiosa e versátil, com quem a conversa flui facilmente e mantém o interesse sempre vivo",
    Câncer: "uma pessoa protetora, sensível, dedicada ao lar e de memória afetiva profunda, que constrói vínculos baseados em cuidado e confiança",
    Leão: "uma pessoa calorosa, generosa, leal e de presença marcante, que preza admiração mútua, honra e franqueza de coração",
    Virgem: "uma pessoa atenta, criteriosa, prestativa e organizada, que demonstra afeto por meio de cuidado concreto, método e apoio prático",
    Libra: "uma pessoa elegante, diplomática, justa e de trato agradável, que busca harmonia, diálogo equilibrado e parceria verdadeira",
    Escorpião: "uma pessoa observadora, reservada, protetora e emocionalmente intensa, que preza intimidade verdadeira e confiança sem meias medidas",
    Sagitário: "uma pessoa franca, otimista, generosa e de mente aberta, que amplia horizontes e valoriza liberdade com lealdade",
    Capricórnio: "uma pessoa madura, responsável, reservada e confiável, que demonstra amor por meio de constância, seriedade e construção de futuro",
    Aquário: "uma pessoa independente, lúcida, original e leal aos próprios princípios, com quem o vínculo nasce da afinidade mental e do respeito à liberdade",
    Peixes: "uma pessoa empática, acolhedora, sensível e conciliadora, que oferece ternura, compreensão silenciosa e sintonia profunda"
};

const PARTNER_HOUSE_STRENGTHENING = {
    1: "convivência próxima, alinhamento de identidade e presença mútua no cotidiano",
    2: "construção de segurança financeira, administração conjunta de recursos e apoio material recíproco",
    3: "diálogo constante, estudos em comum, troca intelectual e cumplicidade diária",
    4: "edificação do lar, acolhimento familiar, conquista de patrimônio imóvel e raízes sólidas",
    5: "alegria compartilhada, criatividade, romance vivo e vida afetiva calorosa",
    6: "apoio mútuo na rotina diária, organização prática, cuidado com a saúde e divisão equilibrada de tarefas",
    7: "parceria direta, lealdade nos acordos, convívio social harmonioso e compromisso declarado",
    8: "profundidade emocional, confiança em finanças compartilhadas e travessia conjunta de transformações",
    9: "afinidade de valores, estudos superiores, viagens, fé e expansão conjunta de horizontes",
    10: "carreira, prestígio social, apoio às ambições profissionais e realizações públicas em comum",
    11: "amizade verdadeira como base do amor, projetos de futuro em comum e convívio em círculos de confiança",
    12: "vida interior, cumplicidade reservada, respeito à privacidade e apoio silencioso nos momentos de recolhimento"
};

const PLANET_CONFLICT_STYLE = {
    Sol: "da franqueza, da generosidade e do respeito à dignidade de ambos",
    Lua: "do acolhimento, da escuta sensível e do cuidado com o ambiente doméstico",
    Mercúrio: "do diálogo claro, da negociação inteligente e da disposição para ouvir argumentos",
    Vênus: "da diplomacia, da concórdia, da ternura e do afeto sincero",
    Marte: "da sinceridade direta, da coragem para resolver pendências sem rancor e da proteção mútua",
    Júpiter: "da boa fé, da tolerância, da justiça e da visão ampla sobre o futuro do casal",
    Saturno: "da paciência, da responsabilidade, do cumprimento da palavra e da maturidade ao longo do tempo"
};

const VOCATION_DOMAINS = {
    Sol: "liderança institucional, coordenação de equipes, representação pública, direção criativa e cargos de autoridade",
    Lua: "atendimento ao público, logística, administração cotidiana, cuidados, mediação social e gestão de fluxos",
    Mercúrio: "análise de dados, sistemas e tecnologia, administração, escrita técnica, ensino, contabilidade, pesquisa e mediação de informações",
    Vênus: "artes, diplomacia, estética, relações públicas, arquitetura de ambientes, conciliação, cultura e comércio de alto valor",
    Marte: "execução estratégica, engenharia, liderança em cenários exigentes, segurança, esportes e resolução direta de crises",
    Júpiter: "direito, magistratura, ensino superior, gestão pública, consultoria financeira ou institucional e cargos de conselho",
    Saturno: "planejamento estrutural, gestão de longo prazo, auditoria, administração patrimonial, pesquisa aprofundada e funções de rigor técnico"
};

const ROOTS_SIGN_TONE = {
    Áries: "franqueza, iniciativa e busca precoce por independência",
    Touro: "apego à estabilidade, valorização do patrimônio e busca por um lar pacífico e seguro",
    Gêmeos: "diálogo, curiosidade, movimentação e circulação constante de ideias em família",
    Câncer: "memória afetiva longa, proteção mútua e forte vínculo emocional com a origem",
    Leão: "orgulho familiar, lealdade, senso de honra e presença marcante das figuras de autoridade",
    Virgem: "senso de dever, organização prática, cuidado detalhista e aprendizado pelo serviço",
    Libra: "busca por harmonia, boas maneiras, conciliação e equilíbrio nas relações domésticas",
    Escorpião: "intensidade emocional, reserva, lealdade profunda e vivências familiares transformadoras",
    Sagitário: "visão ampla, apreço pela cultura ou pela fé e desejo de expandir horizontes além da origem",
    Capricórnio: "seriedade, responsabilidades precoces, disciplina e construção paciente de alicerces duradouros",
    Aquário: "independência emocional, originalidade na forma de viver em família e respeito ao espaço individual",
    Peixes: "empatia, sensibilidade silenciosa, conciliação e profunda memória simbólica da linhagem"
};

/* ==========================================================================
   6B. CAPÍTULO 7 — RELACIONAMENTOS, CARREIRA E RAÍZES (DISSERTATIVO E LIMPO)
   ========================================================================== */
function enrichChapter7Prose(calculo, mapa) {
    const isFem = mapa?.sexo === "feminino";
    const isMasc = mapa?.sexo === "masculino";

    const ascSign = calculo.angulos.asc.signo;
    const dscSign = calculo.angulos.dsc.signo;
    const mcSign = calculo.angulos.mc.signo;
    const icSign = calculo.angulos.ic.signo;

    const spDsc = SIGN_PROSE[dscSign] || SIGN_PROSE.Áries;
    const spMc = SIGN_PROSE[mcSign] || SIGN_PROSE.Áries;

    const regDscNome = SIGNS.find((s) => s.nome === dscSign)?.regente || "Vênus";
    const regMcNome = SIGNS.find((s) => s.nome === mcSign)?.regente || "Saturno";
    const regIcNome = SIGNS.find((s) => s.nome === icSign)?.regente || "Sol";

    const regDsc = calculo.planetas[regDscNome];
    const regMc = calculo.planetas[regMcNome];
    const regIc = calculo.planetas[regIcNome];
    const venus = calculo.planetas.Vênus;
    const merc = calculo.planetas.Mercúrio;
    const lua = calculo.planetas.Lua;
    const sol = calculo.planetas.Sol;
    const marte = calculo.planetas.Marte;
    const almNome = calculo.almuten?.vencedor || regMcNome;

    const spRegDsc = SIGN_PROSE[regDsc.signo] || SIGN_PROSE.Áries;
    const spRegMc = SIGN_PROSE[regMc.signo] || SIGN_PROSE.Áries;

    const loteCasamento = (calculo.partes || []).find((pt) => pt.nome.toLowerCase().includes("casamento"));
    const loteEros = (calculo.partes || []).find((pt) => pt.nome.toLowerCase().includes("eros"));
    const loteEspirito = (calculo.partes || []).find((pt) => pt.nome.toLowerCase().includes("espírito"));

    if (calculo.chapterIntros) {
        calculo.chapterIntros.cap7 = "Três grandes pilares estruturam a vida prática: a qualidade das parcerias e do casamento, a vocação profissional e o crédito público, e a solidez das raízes familiares. As leituras a seguir traduzem os testemunhos da carta em dinâmicas concretas de convivência, ofício e amadurecimento.";
    }

    /* ------------------------------------------------------------------------
       1. RELACIONAMENTOS E PARCERIAS (4 blocos complementares, sem repetição)
       ------------------------------------------------------------------------ */
    const erosTxt = loteEros
        ? ` Já o Lote de Eros na Casa ${loteEros.house} em ${loteEros.signo} desperta o desejo afetivo a partir de ${HOUSE_THEMES[loteEros.house].curto}.`
        : "";

    const relIntro = `O casamento e as parcerias duradouras julgam-se pela Sétima Casa, pelo seu regente, pelos significadores naturais do afeto e pelos Lotes da união. Com ${ascSign} no Ascendente, a Sétima Casa abre-se em ${dscSign}, governada por ${regDscNome} na Casa ${regDsc.house} em ${regDsc.signo}. Na prática, você procura relações firmes e verdadeiras, construídas com ${spDsc.qualidade} e profundamente ligadas a ${HOUSE_THEMES[regDsc.house].curto}.${erosTxt}`;

    const ocup7 = Object.values(calculo.planetas || {}).filter((p) => p.house === 7);
    const ocup7Perfil = ocup7.length
        ? ` A presença de ${ocup7.map((p) => p.nome).join(" e ")} na própria Sétima Casa torna a vida a dois um eixo ainda mais marcante, trazendo ${ocup7.map((p) => PLANET_MATRIX[p.nome]?.resumoFoco || "presença forte").join(" e ")} para o convívio.`
        : "";

    const perfilBase = `Com a Casa 7 em ${dscSign}, você tende a atrair ${PARTNER_SIGN_PROFILE[dscSign]}. A posição de ${regDscNome} em ${regDsc.signo} acrescenta ao temperamento da parceria ${spRegDsc.qualidade}, além de presença marcante.${ocup7Perfil} Na convivência prática, o vínculo ganha consistência por meio de ${PARTNER_HOUSE_STRENGTHENING[regDsc.house]}.`;

    let perfilSexo = "";
    if (isFem) {
        const comp = getAspectBetweenSigns(sol.signIndex, marte.signIndex);
        const relSM = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Em diálogo harmonioso, Sol e Marte mostram que a admiração pelo caráter e a química da convivência caminham na mesma direção."
            : "Atuando em registros distintos, Sol e Marte mostram que o encanto inicial e a rotina prática ganham solidez à medida que o casal alinha valores e ritmo.";
        perfilSexo = `Na leitura feminina, o Sol indica o caráter e a solidez admirados na parceria, enquanto Marte descreve a atração e o temperamento na convivência. O Sol em ${sol.signo} na Casa ${sol.house} revela admiração por ${PARTNER_SIGN_PROFILE[sol.signo]}. Já Marte em ${marte.signo} na Casa ${marte.house} aponta atração por ${PARTNER_SIGN_PROFILE[marte.signo]}. ${relSM}`;
    } else if (isMasc) {
        const comp = getAspectBetweenSigns(venus.signIndex, lua.signIndex);
        const relVL = ["trígono", "sextil", "conjunção"].includes(comp)
            ? "Em sintonia natural, Vênus e Lua indicam que o encanto afetivo e o acolhimento cotidiano tendem a se complementar com leveza."
            : "Operando em registros distintos, Vênus e Lua mostram que a estabilidade afetiva se consolida quando você equilibra admiração e afinidade mental com o cuidado diário.";
        perfilSexo = `Na leitura masculina, Vênus descreve o encanto, o estilo admirado e a forma de amar, enquanto a Lua revela o acolhimento doméstico e o ritmo da convivência íntima. Vênus em ${venus.signo} na Casa ${venus.house} desperta interesse por ${PARTNER_SIGN_PROFILE[venus.signo]}. Já a Lua em ${lua.signo} na Casa ${lua.house} mostra que a serenidade cotidiana floresce ao lado de ${PARTNER_SIGN_PROFILE[lua.signo]}. ${relVL}`;
    } else {
        perfilSexo = `Vênus em ${venus.signo} na Casa ${venus.house} descreve o encanto e a forma de amar, inclinados para ${PARTNER_SIGN_PROFILE[venus.signo]}, enquanto a Lua em ${lua.signo} na Casa ${lua.house} mostra que o conforto diário nasce ao lado de ${PARTNER_SIGN_PROFILE[lua.signo]}.`;
    }

    let blocoLoteCas = "";
    if (loteCasamento) {
        const regLote = loteCasamento.regente || SIGNS.find((s) => s.nome === loteCasamento.signo)?.regente || "Vênus";
        const regLoteCasa = loteCasamento.regenteCasa || calculo.planetas[regLote]?.house || 1;
        const regLoteSign = calculo.planetas[regLote]?.signo || loteCasamento.signo;
        const mesmoSetor = loteCasamento.house === regDsc.house;
        const modoFortalecer = mesmoSetor
            ? `confirma o peso de ${HOUSE_THEMES[loteCasamento.house].curto} na estabilidade do casal`
            : `mostra que a união também se sustenta por meio de ${PARTNER_HOUSE_STRENGTHENING[loteCasamento.house]}`;
        blocoLoteCas = ` O Lote do Casamento em ${loteCasamento.signo} na Casa ${loteCasamento.house}, regido por ${regLote} em ${regLoteSign} na Casa ${regLoteCasa}, ${modoFortalecer}. Sob o governo de ${regLote}, eventuais diferenças de temperamento tendem a ser superadas por meio ${PLANET_CONFLICT_STYLE[regLote]}, integrando o relacionamento aos temas de ${HOUSE_THEMES[regLoteCasa].curto}.`;
    }

    const relacionamentos = `<p style="margin-top:6px;">${relIntro}</p><p style="margin-top:10px;"><strong>Perfil e Características da Parceria Amorosa:</strong> ${perfilBase}</p><p style="margin-top:8px;">${perfilSexo}${blocoLoteCas}</p>`;

    const retroNota = regDsc.retrograde
        ? " Como o regente da parceria está retrógrado, o amadurecimento afetivo pede calma, revisão de expectativas e tempo para construir confiança antes de compromissos definitivos."
        : "";

    const relacionamentosGuia = `<strong>Potencial, Desafio e Propósito na Parceria:</strong> O maior potencial das suas parcerias está na capacidade de construir vínculos profundos e duradouros que tragam amparo real em ${HOUSE_THEMES[regDsc.house].curto}. O desafio central consiste em equilibrar o desejo de entrega com critério, transparência e limites bem definidos.${retroNota} Na prática, o propósito afetivo cumpre-se quando você escolhe alguém com quem possa somar projetos concretos, unindo lealdade, diálogo franco e construção mútua.`;

    /* ------------------------------------------------------------------------
       2. MENTALIDADE, VOCAÇÃO E CARREIRA (2 blocos fluidos, sem repetição)
       ------------------------------------------------------------------------ */
    const espCarreiraTxt = loteEspirito ? ` e o Lote do Espírito na Casa ${loteEspirito.house} em ${loteEspirito.signo}` : "";
    const carIntro = `A vocação e a projeção profissional revelam-se pelo Meio do Céu, pelo seu regente, por Mercúrio e pelo Almuten da figura. Com a Décima Casa em ${mcSign}, governada por ${regMcNome} na Casa ${regMc.house} em ${regMc.signo}${espCarreiraTxt}, você conquista crédito público ao conduzir o seu trabalho com ${spMc.qualidade}, ligando a carreira a ${HOUSE_THEMES[regMc.house].curto}.`;

    const ocup10 = Object.values(calculo.planetas || {}).filter((p) => p.house === 10);
    const ocup10Car = ocup10.length
        ? ` A presença direta de ${ocup10.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Décima Casa amplia a visibilidade do seu trabalho e imprime a marca desses astros na sua reputação.`
        : "";

    const mesmaForca = regMcNome === almNome;
    const aliancaVocacao = mesmaForca
        ? `No seu mapa, ${regMcNome} reúne o governo da profissão e o comando geral da carta, concentrando forte aptidão para ${VOCATION_DOMAINS[regMcNome]}.`
        : `A combinação entre ${regMcNome}, voltado para ${VOCATION_DOMAINS[regMcNome]}, e o Almuten ${almNome}, voltado para ${VOCATION_DOMAINS[almNome]}, aponta talento para unir essas duas frentes em uma atuação versátil e respeitada.`;

    const autonomiaCar = regMc.house === 10
        ? `Estando o regente da profissão na própria Décima Casa, há autonomia natural para firmar autoridade pelo próprio mérito e consolidar uma trajetória independente.`
        : `Atuando a partir da Casa ${regMc.house} em ${regMc.signo}, o crescimento profissional ganha impulso quando você aplica ${spRegMc.qualidade} na condução prática do seu ofício.`;

    const mentalidadeTxt = merc.nome === regMcNome
        ? `A clareza intelectual e o exercício profissional caminham juntos, fazendo da análise precisa, do estudo e da organização de sistemas o seu principal diferencial.`
        : `No plano mental, Mercúrio em ${merc.signo} na Casa ${merc.house} direciona o raciocínio para ${HOUSE_THEMES[merc.house].curto}, sustentando decisões ponderadas e comunicação clara no ambiente de trabalho.`;

    const carreira = `<p style="margin-top:6px;">${carIntro}</p><p style="margin-top:10px;"><strong>Vocação e Natureza do Ofício:</strong> ${aliancaVocacao} ${autonomiaCar}${ocup10Car} ${mentalidadeTxt}</p>`;

    /* ------------------------------------------------------------------------
       3. QUESTÕES FAMILIARES E RAÍZES (2 blocos fluidos, sem repetição)
       ------------------------------------------------------------------------ */
    const ocup4 = Object.values(calculo.planetas || {}).filter((p) => p.house === 4);
    const ocup4Raizes = ocup4.length
        ? ` A presença de ${ocup4.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} na Quarta Casa torna o ambiente doméstico e a história familiar elementos muito ativos na formação do seu caráter e na construção do seu patrimônio.`
        : ` Sem planetas dentro da Quarta Casa, a dinâmica do lar reflete principalmente a serenidade ou os desafios vividos por ${regIcNome} na Casa ${regIc.house}.`;

    const raizIntro = `A Quarta Casa revela o clima do lar, os laços com os pais, as raízes de origem e a construção do patrimônio imóvel. Com ${icSign} nesta posição, a vida familiar tende a ser marcada por ${ROOTS_SIGN_TONE[icSign]}. Governada por ${regIcNome} na Casa ${regIc.house} em ${regIc.signo}, esta área conecta diretamente a sua base familiar a ${HOUSE_THEMES[regIc.house].curto}.${ocup4Raizes}`;

    const integracaoRaiz = regIcNome === almNome
        ? `Ao amadurecer as lições de ${regIcNome}, que também detém o comando geral da sua carta, você transforma vivências de origem em base firme de autonomia emocional.`
        : `Ao integrar a experiência de ${regIcNome} com os talentos do seu Almuten ${almNome}, você conquista maturidade para preservar o que há de sólido nas suas raízes e renovar o que precisa de leveza.`;

    const raizProfunda = `As memórias da história familiar moldam o modo como você busca segurança hoje e como estrutura o próprio lar na vida adulta. Mesmo diante de exigências, responsabilidades precoces ou contrastes vividos na origem, o mapa mostra que o passado serve como alicerce de discernimento, e não como limite. ${integracaoRaiz} Cultivar serenidade no convívio doméstico e prudência na conservação de bens imóveis assegura estabilidade duradoura ao longo dos anos.`;

    const raizes = `<p style="margin-top:6px;">${raizIntro}</p><p style="margin-top:10px;"><strong>Raízes, Memórias do Passado e Amadurecimento Pessoal:</strong> ${raizProfunda}</p>`;

    calculo.capitulo7 = {
        ...(calculo.capitulo7 || {}),
        relacionamentos,
        relacionamentosGuia,
        carreira,
        raizes
    };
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
            ? `Mantém pura a natureza de ${pt.signo}, reforçando ${spDuo.qualidade} e ligando-se a ${htReg.curto} na Casa ${regP?.house}, onde reside ${duoSign.regente}.`
            : `Sob a aparência de ${pt.signo}, guarda uma tonalidade interna de ${duoSign.nome}, trazendo ${spDuo.qualidade} e ligando este ponto a ${htReg.curto} na Casa ${regP?.house} por meio de ${duoSign.regente}.`;

        return {
            ponto: pt.nome,
            posicao: pt.formatado,
            faixa,
            signo12: duoSign.nome,
            regente12: `${duoSign.regente} · Casa ${regP?.house || "—"}`,
            nuance
        };
    });
}

/* ==========================================================================
   8. CAPÍTULO 10 — FIRDARIA, SUBFIRDARIAS & RETORNOS (ESTILO CLÁSSICO ROBUSTO)
   ========================================================================== */
function enrichFirdariaProse(firdariaObj, calculo, mapa) {
    if (!firdariaObj) return firdariaObj;
    const f = firdariaObj;
    const seita = calculo.seita || "Diurna";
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
        const pNome = per.planeta || per.regente;
        const p = calculo.planetas[pNome];
        const casa = p?.house;
        const tone = PLANET_FIRDARIA_TONE[pNome] || "amadurecimento e foco prático";
        const idIni = Number(ageStr(per.inicio).replace(",", ".")) || 0;

        if (!p) {
            const isNorte = String(pNome).toLowerCase().includes("norte");
            const nodoLon = isNorte ? calculo.angulos.nodoNorte.lon : calculo.angulos.nodoSul.lon;
            const nodoSign = isNorte ? calculo.angulos.nodoNorte.signo : calculo.angulos.nodoSul.signo;
            const nodoCasa = ((Math.floor(norm360(nodoLon) / 30) - ascSignIdx + 12) % 12) + 1;
            return `O ciclo maior de ${pNome} governa uma etapa voltada para ${tone}. Como este ponto cai em ${nodoSign} na Casa ${nodoCasa} da raiz natal, traz para o centro da cena os temas de ${HOUSE_THEMES[nodoCasa].longo}. ${getLifeStageSentence(idIni)}`;
        }

        const sp = SIGN_PROSE[p.signo] || SIGN_PROSE.Áries;
        const condNatal = describeNatalPlanetCondition(p, seita);
        const regidas = casasRegidasPor(pNome).filter((h) => h !== casa);
        const regTxt = regidas.length
            ? ` Além da casa que habita, ${pNome} governa ${regidas.length > 1 ? "as Casas" : "a Casa"} ${regidas.join(" e ")}, puxando também os temas de ${regidas.map((h) => HOUSE_THEMES[h].curto).join(" e ")} para o curso destes anos.`
            : ` Como governa a própria morada ou atua de forma concentrada neste setor, o foco dos acontecimentos permanece bem delimitado.`;

        return `O ciclo maior de ${pNome} inaugura uma estação dedicada a ${tone}. Na natividade, ${pNome} habita a Casa ${casa} em ${p.signo}, onde ${condNatal}. Por essa razão, os eventos principais desta fase desenvolvem-se por meio de ${sp.qualidade} e recaem diretamente sobre ${HOUSE_THEMES[casa].longo}.${regTxt} ${getLifeStageSentence(idIni)}`;
    };

    const buildSubText = (sub) => {
        if (!sub) return "";
        const rMaior = sub.regente || sub.maior;
        const rSub = sub.subRegente || sub.planeta || sub.menor;
        const pM = calculo.planetas[rMaior];
        const pS = calculo.planetas[rSub];
        const cM = pM?.house;
        const cS = pS?.house;
        const idIni = Number(ageStr(sub.inicio).replace(",", ".")) || 0;
        const tM = PLANET_FIRDARIA_TONE[rMaior] || "estruturação";
        const tS = PLANET_FIRDARIA_TONE[rSub] || "foco específico";

        if (rMaior === rSub && pM) {
            const spM = SIGN_PROSE[pM.signo] || SIGN_PROSE.Áries;
            return `Abertura plena sob governo exclusivo de ${rMaior}, que ocupa a Casa ${cM} em ${pM.signo} na carta natal. Como rei e ministro coincidem, a estação entrega com clareza a promessa integral deste astro, destacando ${tM} por meio de ${spM.qualidade}. Na prática, os fatos concretos voltam-se diretamente para ${HOUSE_THEMES[cM].longo}. ${getLifeStageSentence(idIni)}`;
        }

        if (pM && pS) {
            const spS = SIGN_PROSE[pS.signo] || SIGN_PROSE.Áries;
            const rel = getAspectBetweenSigns(pM.signIndex, pS.signIndex);
            const relTxt = rel === "trígono" || rel === "sextil" || rel === "conjunção"
                ? `Como ${rMaior} e ${rSub} se comunicam em harmonia na raiz natal, o período flui com cooperação entre as duas áreas.`
                : rel === "quadratura" || rel === "oposição"
                    ? `Como ${rMaior} e ${rSub} formam contraste na raiz natal, o período pede paciência e ajuste prático para conciliar interesses diferentes.`
                    : `Por atuarem em setores distintos sem aspecto direto, pede-se organização deliberada para integrar as duas frentes.`;

            return `Sob o governo maior de ${rMaior} na Casa ${cM}, ${rSub} assume a execução prática a partir da Casa ${cS} em ${pS.signo}. Essa parceria combina ${tM} com ${tS}, conduzindo os acontecimentos por ${spS.qualidade}. Na vida cotidiana, une ${HOUSE_THEMES[cM].curto} aos temas de ${HOUSE_THEMES[cS].longo}. ${relTxt} ${getLifeStageSentence(idIni)}`;
        }

        return `Regência maior de ${rMaior} associada à sub-regência de ${rSub}, combinando ${tM} com ${tS}. ${getLifeStageSentence(idIni)}`;
    };

    const formatRange = (item) => ({
        inicioCurto: fmtDateShortPT(item.inicio),
        fimCurto: fmtDateShortPT(item.fim),
        idadeFaixa: `${ageStr(item.inicio)} a ${ageStr(item.fim)} anos`
    });

    if (f.explicacaoTecnica) {
        f.explicacaoTecnica = "A Firdaria divide a vida em grandes ciclos de setenta e cinco anos governados pelos sete planetas clássicos e pelos Nodos Lunares, em ordem determinada pela seita do nascimento. Cada planeta maior atua como rei da estação e reparte o seu governo em sete subperíodos iguais, nos quais os demais astros executam as promessas da raiz natal.";
    }

    if (f.anterior) f.anterior = { ...f.anterior, ...formatRange(f.anterior), leitura: buildMajorText(f.anterior) };
    if (f.ultimaSubAnterior) f.ultimaSubAnterior = { ...f.ultimaSubAnterior, ...formatRange(f.ultimaSubAnterior), leitura: buildSubText(f.ultimaSubAnterior) };
    if (f.ativo) {
        f.ativo = { ...f.ativo, ...formatRange(f.ativo), leitura: buildMajorText(f.ativo) };
        f.leituraAtual = buildMajorText(f.ativo);
    }
    if (f.subAtivo) f.subAtivo = { ...f.subAtivo, ...formatRange(f.subAtivo), leitura: buildSubText(f.subAtivo) };
    if (f.proximaSub) f.proximaSub = { ...f.proximaSub, ...formatRange(f.proximaSub), leitura: buildSubText(f.proximaSub) };
    if (f.proximaFirdaria) f.proximaFirdaria = { ...f.proximaFirdaria, ...formatRange(f.proximaFirdaria), leitura: buildMajorText(f.proximaFirdaria) };

    const listaPeriodos = f.periodos || f.ciclos || f.todos || [];
    if (Array.isArray(listaPeriodos)) {
        for (const per of listaPeriodos) {
            per.leitura = buildMajorText(per);
            per.descricao = per.leitura;
            const subs = per.subperiodos || per.subfirdarias || per.subs || [];
            if (Array.isArray(subs)) {
                for (const sub of subs) {
                    const textoSub = buildSubText({ ...sub, regente: sub.regente || per.planeta });
                    sub.leitura = textoSub;
                    sub.leituraNatal = textoSub;
                    sub.descricao = textoSub;
                }
            }
        }
    }

    return f;
}

/* ==========================================================================
   9. CAPÍTULO 10 & 11 — REFORMA ROBUSTA DE PROFECÇÃO, RS, DIREÇÕES & RETORNOS
   ========================================================================== */
function enrichPredictiveTexts(target, calculo) {
    if (!target) return;
    const seita = calculo.seita || "Diurna";
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);

    // A) Profecção Anual
    const profAtual = target.profeccoes?.atual || target.profeccaoAnual;
    if (profAtual) {
        const casaProf = Number(profAtual.casa) || 1;
        const signoProf = profAtual.signo || SIGNS[(ascSignIdx + casaProf - 1) % 12].nome;
        const senhorNome = profAtual.senhorAno || SIGNS[(ascSignIdx + casaProf - 1) % 12].regente;
        const senhorP = calculo.planetas[senhorNome];
        const spProf = SIGN_PROSE[signoProf] || SIGN_PROSE.Áries;
        const htProf = HOUSE_THEMES[casaProf] || HOUSE_THEMES[1];
        const htSenhor = HOUSE_THEMES[senhorP?.house || casaProf] || HOUSE_THEMES[1];
        const ocupProf = Object.values(calculo.planetas || {}).filter((p) => p.house === casaProf);

        const ocupStr = ocupProf.length
            ? ` Como ${ocupProf.map((p) => `${p.nome} em ${p.signo}`).join(" e ")} residem nesta casa no mapa natal, esses astros despertam ao longo do ano e entregam suas promessas de modo visível.`
            : ` Não havendo planetas residentes na casa profectada, o andamento do ano depende inteiramente da força, do signo e dos trânsitos sobre ${senhorNome}.`;

        const ligacaoSenhor = senhorP && senhorP.house === casaProf
            ? `${senhorNome} habita a própria Casa ${casaProf} em ${senhorP.signo}, o que confere autonomia e concentração direta de resultados nesse setor.`
            : senhorP
                ? `${senhorNome} ocupa a Casa ${senhorP.house} em ${senhorP.signo}, criando uma ponte concreta entre ${htProf.curto} e os assuntos de ${htSenhor.longo}.`
                : "";

        const condSenhor = senhorP ? ` Na raiz natal, ${senhorNome} ${describeNatalPlanetCondition(senhorP, seita)}.` : "";

        const leituraProf = `Neste ano de vida, o relógio das Profecções Anuais ativa a Casa ${casaProf} em ${signoProf}, trazendo para o primeiro plano os temas de ${htProf.longo}. O tom predominante dos acontecimentos pede ${spProf.qualidade}. O Senhor do Ano é ${senhorNome}: ${ligacaoSenhor}${condSenhor}${ocupStr}`;
        profAtual.leitura = leituraProf;
        profAtual.descricao = leituraProf;
        profAtual.resumo = leituraProf;
    }

    // B) Revolução Solar
    const rs = target.revolucaoSolar;
    if (rs) {
        const casaProf = Number(profAtual?.casa) || 1;
        const senhorNome = profAtual?.senhorAno || SIGNS[(ascSignIdx + casaProf - 1) % 12].regente;
        const ascSRSigno = rs.ascendenteSigno || rs.ascSigno || String(rs.ascendenteSR || rs.ascFormatado || rs.asc || "").split(" ")[0] || "Áries";
        const ascSRNatalHouse = Number(rs.ascSRNaCasaNatal || rs.casaNatalDoAscSR) || 1;
        const htAscSR = HOUSE_THEMES[ascSRNatalHouse] || HOUSE_THEMES[1];
        const htProf = HOUSE_THEMES[casaProf] || HOUSE_THEMES[1];
        const spAscSR = SIGN_PROSE[ascSRSigno] || SIGN_PROSE.Áries;

        const listaRS = Array.isArray(rs.planetasSR) ? rs.planetasSR : Array.isArray(rs.planetas) ? rs.planetas : Object.values(rs.planetas || {});
        const senhorRS = listaRS.find((p) => p.nome === senhorNome || p.planeta === senhorNome);
        const senhorRSTxt = senhorRS
            ? ` O Senhor do Ano, ${senhorNome}, instala-se na Casa ${senhorRS.casaSR || senhorRS.house || "—"} da Revolução Solar${senhorRS.retrograde ? ", em movimento retrógrado que pede cautela e revisão antes de decisões definitivas" : ""}, mostrando onde o esforço anual se converte em obra concreta.`
            : "";

        const seitaRS = rs.seitaSR || rs.seita ? `Sendo uma revolução ${String(rs.seitaSR || rs.seita).toLowerCase()}, ` : "";

        const leituraRS = `${seitaRS}a Revolução Solar coloca ${ascSRSigno} no Ascendente anual, trazendo os assuntos da Casa ${ascSRNatalHouse} natal, ligados a ${htAscSR.longo}, para o centro da rotina do ano. A postura exigida para atravessar este ciclo apoia-se em ${spAscSR.qualidade}. Em paralelo, a Profecção Anual mantém ativa a Casa ${casaProf}, voltada para ${htProf.curto}.${senhorRSTxt} Assim, os eventos mais marcantes do período nascem do encontro entre a iniciativa voltada para ${htAscSR.curto} e o amadurecimento de ${htProf.curto}.`;
        rs.leitura = leituraRS;
        rs.sinteseIntegrada = leituraRS;
        rs.resumo = leituraRS;
        rs.interpretacao = leituraRS;
    }

    // C) Direções Primárias & Divisor
    const dir = target.direcoesPrimarias || target.direcoes;
    if (dir) {
        const divNome = dir.divisor || dir.regenteTermo || "Mercúrio";
        const divP = calculo.planetas[divNome];
        const htDiv = HOUSE_THEMES[divP?.house || 1];
        const spDiv = SIGN_PROSE[divP?.signo || "Áries"] || SIGN_PROSE.Áries;
        const ascDirFmt = dir.ascDirigido || dir.ascDirigidoFormatado || "";

        const leituraDir = `Pelo movimento lento das Direções Primárias, o Ascendente dirigido alcança ${ascDirFmt || "o grau atual do arco vital"}, entregando o comando dos termos ao Divisor ${divNome}. Na natividade, ${divNome} ocupa a Casa ${divP?.house || 1} em ${divP?.signo || ""}, onde ${describeNatalPlanetCondition(divP, seita)}. Enquanto durar esta divisão, o pano de fundo da vida volta-se para ${htDiv.longo}, conduzido com ${spDiv.qualidade}.`;
        dir.leituraAtual = leituraDir;
        dir.leitura = leituraDir;
        dir.descricao = leituraDir;
        dir.resumo = leituraDir;

        const contatos = dir.eventos || dir.contatos || [];
        if (Array.isArray(contatos)) {
            for (const ct of contatos) {
                const alvoP = calculo.planetas[ct.planeta || ct.alvo];
                if (alvoP) {
                    const htAlvo = HOUSE_THEMES[alvoP.house];
                    const txtCt = `${ct.ponto || "Ângulo"} dirigido alcança ${String(ct.aspecto || "contato").toLowerCase()} com ${alvoP.nome} natal na Casa ${alvoP.house} em ${alvoP.signo}, ativando diretamente ${htAlvo.longo} com o tom próprio de ${alvoP.nome}.`;
                    ct.texto = txtCt;
                    ct.leitura = txtCt;
                    ct.descricao = txtCt;
                }
            }
        }
    }

    // D) Retornos Planetários
    const ret = target.retornosPlanetarios || target.retornos;
    if (ret) {
        const satP = calculo.planetas.Saturno;
        const jupP = calculo.planetas.Júpiter;
        ret.explicacaoTecnica = "Os retornos dos planetas lentos marcam grandes viradas de maturidade e renovação. Saturno retorna ao grau natal a cada vinte e nove anos e meio, cobrando estrutura e responsabilidade; Júpiter completa o seu ciclo a cada doze anos, inaugurando novas fases de crescimento, estudo e confiança.";
        if (ret.saturno && satP) {
            const htSat = HOUSE_THEMES[satP.house];
            ret.saturno.notaSeita = `Como Saturno natal reside na Casa ${satP.house} em ${satP.signo}, onde ${describeNatalPlanetCondition(satP, seita)}, cada retorno consolida os alicerces de ${htSat.longo}, exigindo método realista e compromissos duradouros.`;
            ret.saturno.leitura = ret.saturno.notaSeita;
        }
        if (ret.jupiter && jupP) {
            const htJup = HOUSE_THEMES[jupP.house];
            ret.jupiter.leitura = `Estando Júpiter natal na Casa ${jupP.house} em ${jupP.signo}, cada retorno renova as perspectivas ligadas a ${htJup.longo}, trazendo boas oportunidades de crescimento ordenado e apoio de aliados.`;
        }
    }

    // E) Síntese Integrada (Regra da Repetição)
    const sinObj = target.sintesePreditiva || target.sinteseIntegrada;
    if (sinObj || target.sintese) {
        const fAtivo = target.firdaria?.ativo?.planeta || calculo.firdaria?.ativo?.planeta || "Sol";
        const fSub = target.firdaria?.subAtivo?.subRegente || calculo.firdaria?.subAtivo?.subRegente || fAtivo;
        const casaProf = Number(profAtual?.casa) || 1;
        const senhorAno = profAtual?.senhorAno || "Sol";
        const ascSRNatalHouse = Number(rs?.ascSRNaCasaNatal || rs?.casaNatalDoAscSR) || 1;
        const divNome = dir?.divisor || dir?.regenteTermo || "";
        const pFird = calculo.planetas[fAtivo];

        const textoSintese = `Na convergência das camadas do tempo, o cenário de longo prazo corre sob a Firdaria de ${fAtivo} com sub-regência de ${fSub}${pFird ? `, mantendo em destaque a Casa ${pFird.house}, voltada para ${HOUSE_THEMES[pFird.house].curto}` : ""}${divNome ? `, enquanto o Divisor ${divNome} sustenta o ritmo das direções primárias` : ""}. No plano anual, a Profecção ativa a Casa ${casaProf} sob o comando de ${senhorAno}, destacando ${HOUSE_THEMES[casaProf].curto}, ao passo que a Revolução Solar traz a Casa ${ascSRNatalHouse} natal, ligada a ${HOUSE_THEMES[ascSRNatalHouse].curto}, para o Ascendente do ano. Quando os mesmos planetas ou casas reaparecem em mais de uma camada, os acontecimentos ganham força concreta e prioridade prática.`;

        if (target.sintesePreditiva && typeof target.sintesePreditiva === "object") {
            target.sintesePreditiva.resumoIntegrado = textoSintese;
        }
        if (typeof target.sinteseIntegrada === "string") target.sinteseIntegrada = textoSintese;
        else if (target.sinteseIntegrada && typeof target.sinteseIntegrada === "object") {
            target.sinteseIntegrada.texto = textoSintese;
            target.sinteseIntegrada.resumo = textoSintese;
        }
        if (typeof target.sintese === "string") target.sintese = textoSintese;
    }
}

/* ==========================================================================
   10. CAPÍTULO 11 & ABA PREVISÕES — TRÂNSITOS E PROFECÇÕES MENSAIS (12 MESES)
   ========================================================================== */
function buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate = new Date()) {
    const MESES_FULL = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];
    const MESES_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const ascSignIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const [bYear, bMonth, bDay] = String(mapa.dataNascimento).split("-").map(Number);
    const birthMs = Date.UTC(bYear, bMonth - 1, bDay, 12, 0, 0);
    const isDiurna = (calculo.seita || "Diurna") === "Diurna";

    const casaDeLon = (lon) => ((Math.floor(norm360(lon) / 30) - ascSignIdx + 12) % 12) + 1;
    const signoDeLon = (lon) => SIGNS[Math.floor(norm360(lon) / 30)].nome;

    // Calcula Profecção Anual, Senhor do Ano e Profecção Mensal para qualquer data exata (y, m0, day)
    const getProfectionAt = (y, m0, day) => {
        const m1 = m0 + 1;
        let age = y - bYear;
        if (m1 < bMonth || (m1 === bMonth && day < bDay)) age -= 1;
        age = Math.max(0, age);

        let mSince = (m1 - bMonth + 12) % 12;
        if (day < bDay) mSince = (mSince + 11) % 12;

        const profAnualCasa = (age % 12) + 1;
        const profAnualSign = SIGNS[(ascSignIdx + profAnualCasa - 1) % 12];
        const profMensalCasa = ((profAnualCasa - 1 + mSince) % 12) + 1;
        const profMensalSign = SIGNS[(ascSignIdx + profMensalCasa - 1) % 12];

        return {
            age,
            profAnualCasa,
            profAnualSigno: profAnualSign.nome,
            senhorAno: profAnualSign.regente,
            profMensalCasa,
            profMensalSigno: profMensalSign.nome,
            regMensal: profMensalSign.regente
        };
    };

    // Calcula Firdaria Maior e Subfirdaria vigentes na data exata ms
    const FIRD_SEQ = isDiurna
        ? [["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Nodo Norte", 3], ["Nodo Sul", 2]]
        : [["Lua", 9], ["Saturno", 11], ["Júpiter", 12], ["Marte", 7], ["Sol", 10], ["Vênus", 8], ["Mercúrio", 13], ["Nodo Norte", 3], ["Nodo Sul", 2]];
    const CHALDEAN_SUB = ["Sol", "Vênus", "Mercúrio", "Lua", "Saturno", "Júpiter", "Marte"];

    const getFirdariaAt = (ms) => {
        const periodos = calculo.firdaria?.periodos || [];
        for (const per of periodos) {
            const pIni = parseBrDateToMs(per.inicio);
            const pFim = parseBrDateToMs(per.fim);
            if (pIni && pFim && ms >= pIni && ms < pFim) {
                const subs = per.subperiodos || [];
                for (const sub of subs) {
                    const sIni = parseBrDateToMs(sub.inicio);
                    const sFim = parseBrDateToMs(sub.fim);
                    if (sIni && sFim && ms >= sIni && ms < sFim) {
                        return { major: per.planeta, sub: sub.subRegente };
                    }
                }
                return { major: per.planeta, sub: per.planeta };
            }
        }
        const ageY = (((ms - birthMs) / (365.2422 * 86400000)) % 75 + 75) % 75;
        let acc = 0;
        for (const [planeta, dur] of FIRD_SEQ) {
            if (ageY < acc + dur) {
                if (planeta.startsWith("Nodo")) return { major: planeta, sub: planeta };
                const subIdx = Math.min(6, Math.floor(((ageY - acc) / dur) * 7));
                const startIdx = CHALDEAN_SUB.indexOf(planeta);
                return { major: planeta, sub: CHALDEAN_SUB[(startIdx + subIdx) % 7] };
            }
            acc += dur;
        }
        return {
            major: calculo.firdaria?.ativo?.planeta || "Sol",
            sub: calculo.firdaria?.subAtivo?.subRegente || calculo.firdaria?.ativo?.planeta || "Sol"
        };
    };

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
        const dtEnd = new Date(Date.UTC(y, m, daysInMonth, 12, 0, 0));

        // Profecção e Firdaria no início, meio e fim do mês (detecta viradas dentro do mês)
        const profIni = getProfectionAt(y, m, 1);
        const profMid = getProfectionAt(y, m, 15);
        const profFim = getProfectionAt(y, m, daysInMonth);
        const firdIni = getFirdariaAt(dtFirst.getTime());
        const firdFim = getFirdariaAt(dtEnd.getTime());

        const notasVirada = [];
        if (m + 1 === bMonth && bDay >= 1 && bDay <= daysInMonth) {
            const bDayStr = `${String(bDay).padStart(2, "0")}/${String(bMonth).padStart(2, "0")}/${y}`;
            notasVirada.push(`Virada anual em ${bDayStr} (${profFim.age} anos): a Profecção avança para a Casa ${profFim.profAnualCasa} em ${profFim.profAnualSigno} e ${profFim.senhorAno} assume como Senhor do Ano.`);
        }
        if (firdIni.major !== firdFim.major || firdIni.sub !== firdFim.sub) {
            notasVirada.push(`Troca de ciclo na Firdaria neste mês: o governo passa de ${firdIni.major}/${firdIni.sub} para ${firdFim.major}/${firdFim.sub}.`);
        }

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

        // Avalia os Cronocratores vigentes no DIA EXATO DO PICO de cada trânsito
        const cronoTagsAtDay = (tr, nat, picoDia) => {
            const pDay = getProfectionAt(y, m, picoDia);
            const fDay = getFirdariaAt(Date.UTC(y, m, picoDia, 12, 0, 0));
            const tags = [];
            if (tr === pDay.senhorAno || nat === pDay.senhorAno) tags.push(`Senhor do Ano ${pDay.senhorAno}`);
            if (tr === fDay.major || nat === fDay.major) tags.push(`Firdaria de ${fDay.major}`);
            if (fDay.sub && fDay.sub !== fDay.major && (tr === fDay.sub || nat === fDay.sub)) tags.push(`Subfirdaria de ${fDay.sub}`);
            if (tr === pDay.regMensal || nat === pDay.regMensal) tags.push(`Regente Mensal ${pDay.regMensal}`);
            return tags;
        };

        const eventosMes = [...foundMap.values()]
            .map((ev) => {
                const tags = cronoTagsAtDay(ev.transito, ev.natal, ev.picoDia);
                const prio = (tags.length ? 20 : 0) + (["Saturno", "Júpiter"].includes(ev.transito) ? 10 : ev.transito === "Marte" ? 7 : 4) - ev.minOrb;
                const cT = ev.transitoCasa;
                const cN = ev.natalCasa;
                const faixa = ev.iniDia === ev.fimDia
                    ? `por volta de ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                    : (ev.iniDia <= 2 && ev.fimDia >= daysInMonth - 2)
                        ? `ao longo do mês, pico em ${String(ev.picoDia).padStart(2, "0")} de ${MESES_SHORT[m]}`
                        : `de ${String(ev.iniDia).padStart(2, "0")} a ${String(ev.fimDia).padStart(2, "0")} de ${MESES_SHORT[m]}, pico em ${String(ev.picoDia).padStart(2, "0")}`;

                let texto = "";
                if (ev.transito === "Saturno" && ev.tipo !== "harm") {
                    texto = `Prova de constância que impõe limites e cobra método entre a Casa ${cT} e a Casa ${cN}, voltada para ${HOUSE_THEMES[cN].curto}.`;
                } else if (ev.transito === "Marte" && ev.tipo !== "harm") {
                    texto = `Trânsito incisivo com risco de pressa ou atrito entre ${HOUSE_THEMES[cT].curto} e ${HOUSE_THEMES[cN].curto}; convém agir com cálculo.`;
                } else if (ev.transito === "Júpiter" && ev.tipo === "tens") {
                    texto = `A ${ev.aspecto.toLowerCase()} de Júpiter pede ajuste de medida entre a Casa ${cT} e ${HOUSE_THEMES[cN].curto}: há proveito, desde que se evitem exageros.`;
                } else if (ev.transito === "Vênus" && ev.tipo === "tens") {
                    texto = `A ${ev.aspecto.toLowerCase()} de Vênus pede diplomacia e moderação em gastos ou acordos ligados a ${HOUSE_THEMES[cN].curto} a partir da Casa ${cT}.`;
                } else if (["Júpiter", "Vênus"].includes(ev.transito) && ev.tipo === "conj") {
                    texto = `A passagem direta de ${ev.transito} protege e favorece ${HOUSE_THEMES[cN].curto}, abrindo bons acordos e apoio de aliados.`;
                } else if (ev.transito === "Sol" && ev.tipo === "tens") {
                    texto = `O contraste solar evidencia divergências entre ${HOUSE_THEMES[cT].curto} e ${HOUSE_THEMES[cN].curto}, pedindo ponderação antes de decidir.`;
                } else if (ev.transito === "Sol") {
                    texto = `A passagem solar traz clareza, destaque e decisões firmes ligando ${HOUSE_THEMES[cT].curto} a ${HOUSE_THEMES[cN].curto}.`;
                } else if (ev.transito === "Marte") {
                    texto = `O vigor de Marte age de forma ordenada, trazendo iniciativa rápida e resolução prática em ${HOUSE_THEMES[cN].curto} pela Casa ${cT}.`;
                } else {
                    texto = `Aspecto de concórdia que favorece ${HOUSE_THEMES[cN].curto} por meio da Casa ${cT}, facilitando entendimento e avanços práticos.`;
                }

                return {
                    ...ev,
                    prio,
                    faixa,
                    cronocratorTag: tags.length ? `[Cronocrator · ${tags.join(", ")}]` : "",
                    texto
                };
            })
            .sort((a, b) => b.prio - a.prio)
            .slice(0, 4);

        const solC = casaDeLon(solLon), jupC = casaDeLon(jupLon), satC = casaDeLon(satLon);
        const venC = casaDeLon(venLon), marC = casaDeLon(marLon), merC = casaDeLon(merLon);
        const viradaTxt = notasVirada.length ? ` ${notasVirada.join(" ")}` : "";

        meses.push({
            rotuloMes: `${MESES_FULL[m]} DE ${y}`,
            etiqueta: mOff === 0 ? "MÊS ATUAL" : `MÊS +${mOff}`,
            cabecalhoCurto: `Profecção Casa ${profMid.profMensalCasa} · Regente ${profMid.regMensal} · Senhor do Ano ${profMid.senhorAno} · Sol Casa ${solC}`,
            resumo: `A Profecção Mensal ativa a Casa ${profMid.profMensalCasa} em ${profMid.profMensalSigno}, sob o governo de ${profMid.regMensal}, colocando em evidência ${HOUSE_THEMES[profMid.profMensalCasa].curto}.${viradaTxt} No céu do mês, o Sol percorre a Casa ${solC} em ${signoDeLon(solLon)} iluminando ${HOUSE_THEMES[solC].curto}, Júpiter na Casa ${jupC} em ${signoDeLon(jupLon)} ampara ${HOUSE_THEMES[jupC].curto}, e Saturno na Casa ${satC} em ${signoDeLon(satLon)} pede disciplina em ${HOUSE_THEMES[satC].curto}.`,
            aspectos: eventosMes,
            oportunidade: `Aproveitar a passagem de Vênus pela Casa ${venC} em ${signoDeLon(venLon)} e de Júpiter na Casa ${jupC} para consolidar ${HOUSE_THEMES[venC].curto} e ${HOUSE_THEMES[jupC].curto}, ${merRetro ? `usando Mercúrio retrógrado na Casa ${merC} para revisar documentos antes de assinar.` : `com Mercúrio direto na Casa ${merC} favorecendo acordos claros.`}`,
            atencao: `Com Marte na Casa ${marC} em ${signoDeLon(marLon)}, moderar a pressa e evitar atritos em ${HOUSE_THEMES[marC].curto}, respeitando o ritmo exigido por Saturno na Casa ${satC}.`
        });
    }

    return meses;
}

/* ==========================================================================
   ORQUESTRADORES EXPORTADOS
   ========================================================================== */
function applyNatalEditorialReform(calculo, mapa, refDate = new Date()) {
    // Capítulo 1: Pilares Estruturais (Ângulos, Seita, Almuten e Temperamento)
    enrichChapter1Prose(calculo, mapa);

    // Cabeçalho e texto do Ascendente (Capítulo 2)
    const ascIdx = Math.floor(norm360(calculo.angulos.asc.lon) / 30);
    const ascSignObj = SIGNS[ascIdx];
    calculo.ascendenteTitulo = `Ascendente em ${ascSignObj.nome} ${SIGN_GLYPHS_PROSE[ascIdx]} ${fmtDegMin(calculo.angulos.asc.lon)}`;
    calculo.ascendenteSubtitulo = `Regente: ${ascSignObj.regente}`;
    calculo.ascendenteTextoFluido = buildAscendantProse(calculo);

    // Capítulos 2, 3 e 4: 7 Planetas Clássicos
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

    // Capítulo 5: 12 Casas + Cenário Geral
    calculo.dozeCasas = buildTwelveHousesProse(calculo);
    calculo.cenarioGeralCap5 = buildCenarioGeralCap5(calculo, mapa);

    // Capítulo 6: Aspectos, Recepção, Translação/Coleção e Contraste de Naturezas
    enrichChapter6AspectsProse(calculo);
    calculo.dinamicasLuz = computeTranslationAndCollection(calculo);
    calculo.contrastesNatureza = computePlanetaryContrasts(calculo);

    // Capítulo 7: Relacionamentos, Carreira e Raízes
    enrichChapter7Prose(calculo, mapa);

    // Capítulo 9: Duodécimas Partes
    calculo.duodecimasPuras = buildDuodecimasPure(calculo);
    if (calculo.capitulo9Extras) {
        calculo.capitulo9Extras.duodecimasExplicacao =
            "As Duodécimas Partes dividem cada signo em doze porções iguais de dois graus e meio. Essa subdivisão mostra uma segunda tonalidade discreta dentro de cada planeta ou ângulo, revelando ligações secundárias entre as casas do mapa.";
    }

    // Capítulos 10 e 11: Firdaria, Profecções, Revolução Solar, Direções, Retornos e Próximos 12 Meses
    enrichFirdariaProse(calculo.firdaria, calculo, mapa);
    enrichPredictiveTexts(calculo, calculo);
    calculo.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);

    return calculo;
}

/* Orquestrador exclusivo para a rota /api/mapas/:id/previsoes (aba Previsões Astrológicas) */
function applyPrevisoesEditorialReform(previsoes, calculo, mapa, refDate = new Date()) {
    if (!previsoes) return previsoes;
    if (previsoes.firdaria) enrichFirdariaProse(previsoes.firdaria, calculo, mapa);
    enrichPredictiveTexts(previsoes, calculo);
    previsoes.proximos12Meses = buildNext12MonthsTransitsAndProfections(calculo, mapa, refDate);
    return previsoes;
}

module.exports = {
    applyNatalEditorialReform,
    applyPrevisoesEditorialReform
};

