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
const { calculateChartPositions, norm360, getPlanetLon } = require("./ephemeris");
const { SIGNS, decomposeLon, getDignityRulersAt } = require("./traditional");
const { angularDiff, calcPlanetaryHours } = require("./today");
const { BEHENIAN_STARS } = require("./elections");
const { KAMEAS } = require("./kameas");
const { isPitDegree, isViaCombusta } = require("./lunar-mansions");

const OBJECTIVES_CONFIG = {
    comunicacao: { label: "Comunicação, Mensagem & Escritos", casa: 3, significador: "Mercúrio", faseIdeal: "crescente" },
    amor: { label: "Amor, Encontro & Casamento", casa: 7, significador: "Vênus", faseIdeal: "crescente" },
    negocios: { label: "Negócios, Finanças & Contratos", casa: 2, significador: "Júpiter", faseIdeal: "crescente" },
    carreira: { label: "Carreira, Autoridade & Aprovação", casa: 10, significador: "Sol", faseIdeal: "crescente" },
    viagem: { label: "Viagens & Mudanças", casa: 9, significador: "Mercúrio", faseIdeal: "crescente" },
    saude: { label: "Saúde, Cirurgia & Encerramentos", casa: 6, significador: "Marte", faseIdeal: "minguante" }
};

const EXALTACOES = { 0: "Sol", 1: "Lua", 3: "Júpiter", 5: "Mercúrio", 6: "Saturno", 9: "Marte", 11: "Vênus" };
const QUEDAS = { 6: "Sol", 7: "Lua", 9: "Júpiter", 11: "Mercúrio", 0: "Saturno", 3: "Marte", 5: "Vênus" };
const EXILIOS = { 6: "Marte", 7: "Vênus", 8: "Mercúrio", 9: "Lua", 10: "Sol", 11: "Mercúrio", 0: "Vênus", 1: "Marte", 2: "Júpiter", 3: "Saturno", 4: "Saturno", 5: "Júpiter" };

const CORRESPONDENCIAS_AL_MUNASABAT = {
    Saturno: { arabe: "Zuḥal", anjo: "Kasfiyāʾīl", dia: "Sábado", ordem: "3×3", constante: 15, somaTotal: 45, metal: "Chumbo (al-Raṣāṣ)", pedra: "Ônix / Obsidiana", cor: "Preto e índigo profundo", incenso: "Mirra e benjoim" },
    Júpiter: { arabe: "al-Mushtarī", anjo: "Ṣarfiyāʾīl", dia: "Quinta-feira", ordem: "4×4", constante: 34, somaTotal: 136, metal: "Estanho (al-Qaṣdīr)", pedra: "Safira / Ametista", cor: "Azul-real e púrpura", incenso: "Açafrão, cedro e aloés" },
    Marte: { arabe: "al-Mirrīkh", anjo: "Samsamāʾīl", dia: "Terça-feira", ordem: "5×5", constante: 65, somaTotal: 325, metal: "Ferro (al-Ḥadīd)", pedra: "Jaspe vermelho / Rubi", cor: "Vermelho rubi", incenso: "Sangue-de-dragão e pimenta" },
    Sol: { arabe: "al-Shams", anjo: "Rūqiyāʾīl", dia: "Domingo", ordem: "6×6", constante: 111, somaTotal: 666, metal: "Ouro (al-Dhahab)", pedra: "Topázio / Citrino / Rubi", cor: "Dourado e amarelo-real", incenso: "Olíbano (incenso macho) e canela" },
    Vênus: { arabe: "al-Zuhrah", anjo: "ʿAnyāʾīl", dia: "Sexta-feira", ordem: "7×7", constante: 175, somaTotal: 1225, metal: "Cobre (al-Nuḥās)", pedra: "Esmeralda / Lápis-lazúli", cor: "Verde-esmeralda e rosa", incenso: "Rosa, mirto e sândalo vermelho" },
    Mercúrio: { arabe: "ʿUṭārid", anjo: "Mīkāʾīl", dia: "Quarta-feira", ordem: "8×8", constante: 260, somaTotal: 2080, metal: "Ligas de prata / azougue", pedra: "Ágata / Opala", cor: "Azul-esverdeado mesclado", incenso: "Mástique e lavanda" },
    Lua: { arabe: "al-Qamar", anjo: "Jibrāʾīl", dia: "Segunda-feira", ordem: "9×9", constante: 369, somaTotal: 3321, metal: "Prata (al-Fiḍḍa)", pedra: "Pedra-da-lua / Cristal", cor: "Branco perolado e prata", incenso: "Cânfora e jasmim" }
};

const MANSION_SPAN = 360 / 28; // 12°51'25.7"

function formatSpanDeg(lon) {
    const pos = decomposeLon(lon);
    return pos.formatado;
}

/* Catálogo Completo das 28 Mansões Lunares (Ghāyat al-Ḥakīm / Picatrix · Al-Bīrūnī · Agrippa) */
const LUNAR_MANSIONS_RAW = [
    {
        numero: 1, nome: "al-Sharaṭān", traducao: "Os Dois Sinais / Os Chifres", natureza: "Mista", categoria: "viagens",
        anjo: "Geniel (Gheniel)", faseRecomendada: "crescente",
        sad: "Viagens rápidas, proteção em trajetos, coragem, iniciativa e remoção de obstáculos súbitos.",
        nahs: "Casamentos, sociedades duradouras, empréstimos e acordos que exigem calma.",
        imagemPicatrix: "Um homem negro vestido com manto de crina, cingido com um cinto, segurando uma lança na mão direita.",
        incenso: "Estoraque líquido e olíbano.",
        material: "Anel de ferro ou prata; pergaminho branco para uso temporário.",
        usoPratico: "Excelente para abrir caminhos em viagens ou romper inércias. O Picatrix recomenda gravar o nome do espírito e o pedido de proteção no trajeto."
    },
    {
        numero: 2, nome: "al-Buṭayn", traducao: "O Pequeno Ventre", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Enediel", faseRecomendada: "crescente",
        sad: "Descoberta de tesouros e recursos ocultos, agricultura, prosperidade estável e conciliação com autoridades.",
        nahs: "Viagens marítimas arriscadas e disputas impacientes.",
        imagemPicatrix: "Um rei coroado sentado em trono firme, com expressão serena.",
        incenso: "Mástique, sândalo e incenso doce.",
        material: "Cera branca com selo gravado ou placa de prata/cobre.",
        usoPratico: "Favorece a retenção de ganhos, resolução de pendências com superiores e prosperidade material contínua."
    },
    {
        numero: 3, nome: "al-Thurayyā", traducao: "As Plêiades / A Abundância", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Anixiel", faseRecomendada: "crescente",
        sad: "Comércio, viagens seguras por mar e terra, artes, alquimia, estudos e atração de boa fortuna.",
        nahs: "Casamentos apressados ou acordos sem clareza.",
        imagemPicatrix: "Uma mulher ricamente vestida, sentada, erguendo a mão direita acima da cabeça.",
        incenso: "Mástique, olíbano e madeiras aromáticas suaves.",
        material: "Anel de prata, placa de cobre ou pergaminho perfumado.",
        usoPratico: "Uma das mansões mais versáteis do Picatrix para atrair fortuna no comércio, êxito artístico e proteção em deslocamentos."
    },
    {
        numero: 4, nome: "al-Dabarān", traducao: "O Seguidor", natureza: "Naḥs", categoria: "corte",
        anjo: "Azariel", faseRecomendada: "minguante",
        sad: "Construções sólidas, disciplina firme, corte de influências indesejadas e afastamento de adversários.",
        nahs: "Casamento, amizade, reconciliações e parcerias afetivas.",
        imagemPicatrix: "Um cavaleiro montado segurando uma serpente na mão direita.",
        incenso: "Estoraque vermelho e mirra.",
        material: "Cera vermelha ou ferro (uso estritamente defensivo/corte).",
        usoPratico: "Mansão de natureza severa. Na prática moderna, usa-se apenas para encerrar ciclos tóxicos, cortar vínculos prejudiciais ou firmar limites."
    },
    {
        numero: 5, nome: "al-Haqʿa", traducao: "A Mancha Branca", natureza: "Mista", categoria: "autoridade",
        anjo: "Gabriel (Jibrāʾīl)", faseRecomendada: "crescente",
        sad: "Estudos elevados, ensino, aquisição de conhecimento, retorno seguro de viagens e favor de mestres.",
        nahs: "Confrontos diretos e sociedade com pessoas instáveis.",
        imagemPicatrix: "Uma cabeça humana bem esculpida, de feições serenas e atentas.",
        incenso: "Sândalo branco e olíbano.",
        material: "Prata, cera branca ou pergaminho limpo.",
        usoPratico: "Indicada para estudantes, pesquisadores e candidatos a concursos ou avaliações intelectuais, fortalecendo memória e clareza."
    },
    {
        numero: 6, nome: "al-Hanʿa", traducao: "A Marca / A União", natureza: "Saʿd", categoria: "amor",
        anjo: "Dirachiel (Nedeyrahe)", faseRecomendada: "crescente",
        sad: "Amor entre duas pessoas, casamento, amizade sincera, bem-estar de sócios e harmonia nos acordos.",
        nahs: "Cercos, disputas judiciais agressivas e tratamentos médicos invasivos.",
        imagemPicatrix: "Duas figuras humanas voltadas uma para a outra, abraçadas, envoltas em seda branca.",
        incenso: "Âmbar e madeira de aloés (lignum aloes).",
        material: "Cera branca, seda branca ou prata/cobre gravado.",
        usoPratico: "Clássico absoluto do Picatrix (Livro IV, Cap. 9) para criar e fortalecer afeto, concórdia conjugal, namoro e alianças leais."
    },
    {
        numero: 7, nome: "al-Dhirāʿ", traducao: "O Braço Estendido", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Scheliel", faseRecomendada: "crescente",
        sad: "Ganhos financeiros, prosperidade no comércio, boas colheitas, amizade e favor de governantes.",
        nahs: "Conflitos familiares e decisões tomadas por impulso.",
        imagemPicatrix: "Um homem bem vestido erguendo ambas as mãos ao céu em gesto de súplica e gratidão.",
        incenso: "Resinas e ervas de aroma doce (benjoim, rosa e olíbano).",
        material: "Prata ou papel fino com tinta dourada/azul.",
        usoPratico: "Ótima para pedidos de aumento, expansão comercial, vendas e conquista de boa vontade junto a chefes e instituições."
    },
    {
        numero: 8, nome: "al-Nathra", traducao: "A Brecha / O Presépio", natureza: "Saʿd", categoria: "amor",
        anjo: "Amnediel", faseRecomendada: "crescente",
        sad: "Amor, amizade, vitória em competições justas, proteção em viagens e harmonia no lar.",
        nahs: "Negociações com má-fé ou contratos obscuros.",
        imagemPicatrix: "Uma águia com rosto humano, serena e vigilante.",
        incenso: "Enxofre (em usos competitivos) ou olíbano e cedro (em usos harmônicos).",
        material: "Estanho ou prata.",
        usoPratico: "Combina proteção e vitória com concórdia. Excelente para vencer processos, concursos ou proteger o ambiente familiar."
    },
    {
        numero: 9, nome: "al-Ṭarf", traducao: "O Olhar", natureza: "Naḥs", categoria: "corte",
        anjo: "Barbiel", faseRecomendada: "minguante",
        sad: "Defesa contra inveja, proteção de fronteiras pessoais e recolhimento estratégico.",
        nahs: "Início de negócios, viagens, casamentos e pedidos de favor.",
        imagemPicatrix: "Um homem sem genitália cobrindo os olhos com as mãos.",
        incenso: "Resina de pinheiro.",
        material: "Chumbo ou papel escuro (apenas para proteção defensiva).",
        usoPratico: "Tradicionalmente desfavorável para inícios. Útil exclusivamente para blindagem contra olhares indiscretos e afastamento de intrusos."
    },
    {
        numero: 10, nome: "al-Jabha", traducao: "A Fronte do Leão", natureza: "Saʿd", categoria: "protecao",
        anjo: "Ardefiel", faseRecomendada: "crescente",
        sad: "Fortalecimento da saúde, auxílio em partos, amor estável, construções e proteção contra inimigos.",
        nahs: "Viagens longas sem planejamento e gastos supérfluos.",
        imagemPicatrix: "A cabeça de um leão majestoso e sereno.",
        incenso: "Âmbar ou açafrão (conforme Barrett/Agrippa).",
        material: "Ouro, latão dourado ou prata.",
        usoPratico: "Muito valorizada para vitalidade física, coragem nobre, estabilidade conjugal e firmeza em projetos de longo prazo."
    },
    {
        numero: 11, nome: "al-Zubra", traducao: "A Juba do Leão", natureza: "Saʿd", categoria: "autoridade",
        anjo: "Neciel", faseRecomendada: "crescente",
        sad: "Respeito público, autoridade, comércio próspero, libertação de entraves e favor de líderes.",
        nahs: "Submissão passiva ou parcerias desiguais.",
        imagemPicatrix: "Um homem montado sobre um leão, segurando uma lança na mão direita e a orelha do leão na esquerda.",
        incenso: "Açafrão e olíbano.",
        material: "Ouro, prata ou pergaminho com selo.",
        usoPratico: "Fortalece a presença de liderança, prestígio profissional, entrevistas decisivas e superação de bloqueios burocráticos."
    },
    {
        numero: 12, nome: "al-Ṣarfa", traducao: "A Mudança / O Inversor", natureza: "Mista", categoria: "prosperidade",
        anjo: "Abdizuel", faseRecomendada: "crescente",
        sad: "Colheitas, trabalho persistente, melhoria de rendimentos, alianças práticas e proteção de bens.",
        nahs: "Viagens marítimas e projetos que exigem retorno imediato.",
        imagemPicatrix: "Um dragão lutando contra um homem armado.",
        incenso: "Mirra e incenso suave.",
        material: "Cobre ou ferro polido.",
        usoPratico: "Ajuda a virar jogos difíceis por meio de trabalho constante, protegendo colheitas, contratos e patrimônio construído."
    },
    {
        numero: 13, nome: "al-ʿAwwāʾ", traducao: "O Ladrador / O Protetor", natureza: "Saʿd", categoria: "amor",
        anjo: "Jazeriel", faseRecomendada: "crescente",
        sad: "Amor e benevolência, diplomacia, lucros comerciais, viagens favoráveis e ganho de causas.",
        nahs: "Confrontos ríspidos ou quebra de acordos.",
        imagemPicatrix: "Um homem e uma mulher em gesto de união e concórdia.",
        incenso: "Âmbar e madeira de aloés.",
        material: "Cera vermelha ou prata/cobre.",
        usoPratico: "Mansão benéfica de destaque no Picatrix para despertar afinidade erótica e afetiva, além de destravar negociações diplomáticas."
    },
    {
        numero: 14, nome: "al-Simāk", traducao: "A Desarmada (Spica)", natureza: "Mista", categoria: "protecao",
        anjo: "Ergediel", faseRecomendada: "crescente",
        sad: "Amizade sincera, reconciliação entre cônjuges, cura de enfermos, viagens seguras e favor de líderes.",
        nahs: "Conflitos por ciúme e intrigas.",
        imagemPicatrix: "Um cão segurando a própria cauda na boca.",
        incenso: "Sândalo e benjoim (em usos benéficos de cura e concórdia).",
        material: "Prata ou cera branca.",
        usoPratico: "Ligada à estrela Spica, equilibra saúde, reconciliação afetiva e proteção em trajetos, desde que a Lua esteja livre de maléficos."
    },
    {
        numero: 15, nome: "al-Ghafr", traducao: "O Véu / A Cobertura", natureza: "Saʿd", categoria: "autoridade",
        anjo: "Ataliel", faseRecomendada: "crescente",
        sad: "Amizades leais, acordos diplomáticos, estudos profundos, finanças e descoberta de oportunidades ocultas.",
        nahs: "Viagens apressadas e conflitos conjugais.",
        imagemPicatrix: "Um homem sentado escrevendo cartas e documentos.",
        incenso: "Olíbano e noz-moscada.",
        material: "Prata ou papel de algodão com tinta azul/preta.",
        usoPratico: "Excelente para contratos, escrita, acordos comerciais, networking de alto nível e conciliação entre partes."
    },
    {
        numero: 16, nome: "al-Zubānā", traducao: "As Garras", natureza: "Naḥs", categoria: "corte",
        anjo: "Azeruel", faseRecomendada: "minguante",
        sad: "Revisão de contratos, proteção patrimonial e defesa silenciosa contra perdas.",
        nahs: "Casamentos, viagens, abertura de negócios e empréstimos.",
        imagemPicatrix: "Um mercador sentado em sua cadeira segurando uma balança nas mãos.",
        incenso: "Mirra e incenso amargo.",
        material: "Prata ou chumbo (apenas para proteção defensiva).",
        usoPratico: "Situada na Via Combusta; evite para novos começos. Serve para auditar contas, proteger-se de prejuízos e conter desperdícios."
    },
    {
        numero: 17, nome: "al-Iklīl", traducao: "A Coroa", natureza: "Saʿd", categoria: "protecao",
        anjo: "Adriel (Adrieb)", faseRecomendada: "crescente",
        sad: "Proteção contra furtos e perdas, segurança do lar, estabilidade, amizades duradouras e fortuna estável.",
        nahs: "Aventuras financeiras sem garantia.",
        imagemPicatrix: "Um macaco com as mãos sobre os ombros (símbolo clássico de vigilância contra furtos).",
        incenso: "Estoraque e benjoim.",
        material: "Selo de ferro, prata ou pergaminho guardado na entrada da casa.",
        usoPratico: "Clássico do Picatrix (Livro IV, Cap. 9) para blindar residência, bens materiais e negócios contra furtos e pessoas mal-intencionadas."
    },
    {
        numero: 18, nome: "al-Qalb", traducao: "O Coração do Escorpião", natureza: "Mista", categoria: "protecao",
        anjo: "Egibiel", faseRecomendada: "crescente",
        sad: "Defesa estratégica, fortaleza interior, construções, vitória sobre adversários e saúde contra febres.",
        nahs: "Disputas afetivas e atitudes vingativas.",
        imagemPicatrix: "Uma serpente erguendo a cauda acima da cabeça.",
        incenso: "Aloés e mirra.",
        material: "Cobre ou ferro.",
        usoPratico: "Associada à força de Antares: confere proteção vigorosa, coragem estratégica e firmeza para sustentar decisões difíceis."
    },
    {
        numero: 19, nome: "al-Shawla", traducao: "O Ferrão", natureza: "Mista", categoria: "viagens",
        anjo: "Amutiel", faseRecomendada: "crescente",
        sad: "Viagens rápidas, coragem para resolver pendências antigas, vitória em disputas e colheitas.",
        nahs: "Sociedades frágeis e assuntos que pedem delicadeza extrema.",
        imagemPicatrix: "Uma mulher segurando ambas as mãos diante do rosto.",
        incenso: "Estoraque líquido e olíbano.",
        material: "Cobre ou prata.",
        usoPratico: "Útil para destravar situações paradas há muito tempo, vencer concorrências e viajar com determinação."
    },
    {
        numero: 20, nome: "al-Naʿāʾim", traducao: "Os Avestruzes", natureza: "Saʿd", categoria: "viagens",
        anjo: "Kyriel", faseRecomendada: "crescente",
        sad: "Reuniões produtivas, alianças sociais, viagens ágeis, adestramento e conquista de simpatia.",
        nahs: "Isolamento e indecisão prolongada.",
        imagemPicatrix: "Um centauro ou arqueiro montado com arco pronto.",
        incenso: "Aromáticos suaves e cedro.",
        material: "Estanho ou prata.",
        usoPratico: "Ótima para encontros em grupo, eventos sociais, networking, viagens de negócios e atração de pessoas prestativas."
    },
    {
        numero: 21, nome: "al-Balda", traducao: "A Cidade / O Território", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Bethnael", faseRecomendada: "crescente",
        sad: "Construções, compra de imóveis, estudos, lucros estáveis, viagens seguras e proteção patrimonial.",
        nahs: "Casamentos por impulso.",
        imagemPicatrix: "Um homem com duas faces, uma voltada para frente e outra para trás.",
        incenso: "Sândalo, mirra e olíbano.",
        material: "Prata, cera branca ou pergaminho.",
        usoPratico: "Excelente para negócios imobiliários, reformas, planejamento financeiro de longo prazo e estabilidade material."
    },
    {
        numero: 22, nome: "Saʿd al-Dhābiḥ", traducao: "A Fortuna do Sacrificador", natureza: "Saʿd", categoria: "protecao",
        anjo: "Geliel", faseRecomendada: "minguante",
        sad: "Recuperação da saúde, cura de doenças, libertação de entraves e fuga de perigos.",
        nahs: "Casamento e contratações de longo prazo.",
        imagemPicatrix: "Um homem com asas nos pés usando elmo sobre a cabeça.",
        incenso: "Lavanda e olíbano.",
        material: "Ferro polido ou prata.",
        usoPratico: "Tradicionalmente usada para acelerar recuperação física, sair de impasses difíceis e romper amarras."
    },
    {
        numero: 23, nome: "Saʿd Bulaʿ", traducao: "A Fortuna do que Absorve", natureza: "Mista", categoria: "protecao",
        anjo: "Requiel", faseRecomendada: "minguante",
        sad: "Cura física, tratamentos médicos, superação de vícios e libertação de desgastes.",
        nahs: "Casamentos, guarda de valores por terceiros e sociedades.",
        imagemPicatrix: "Um gato com cabeça de cão.",
        incenso: "Mirra e folhas de louro.",
        material: "Prata ou cera branca.",
        usoPratico: "Voltada para saúde, desintoxicação de hábitos e encerramento limpo de fases desgastantes."
    },
    {
        numero: 24, nome: "Saʿd al-Suʿūd", traducao: "A Fortuna das Fortunas", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Abrinael", faseRecomendada: "crescente",
        sad: "Máxima fortuna em casamento, negócios, multiplicação de bens, vitória e honras públicas.",
        nahs: "Ações mesquinhas ou desonestas.",
        imagemPicatrix: "Uma mulher amamentando seu filho (símbolo de multiplicação e abundância).",
        incenso: "Açafrão, olíbano e benjoim.",
        material: "Prata, ouro ou papel gravado guardado junto às finanças.",
        usoPratico: "Considerada a mais auspiciosa das 28 mansões para prosperidade, multiplicação de recursos, harmonia conjugal e êxito amplo."
    },
    {
        numero: 25, nome: "Saʿd al-Akhbiya", traducao: "A Fortuna das Tendas", natureza: "Saʿd", categoria: "protecao",
        anjo: "Aziel", faseRecomendada: "crescente",
        sad: "Proteção do lar e da família, estudos reservados, conservação de bens e estabilidade emocional.",
        nahs: "Exposição pública desnecessária.",
        imagemPicatrix: "Um homem plantando árvores em terreno fértil.",
        incenso: "Aromas de jardim, folhas secas de louro e benjoim.",
        material: "Prata, madeira nobre ou pergaminho.",
        usoPratico: "Ideal para proteger a casa, preservar patrimônio, favorecer estudos profundos e manter serenidade no ambiente privado."
    },
    {
        numero: 26, nome: "al-Fargh al-Awwal", traducao: "O Primeiro Vertedouro", natureza: "Saʿd", categoria: "amor",
        anjo: "Tagriel", faseRecomendada: "crescente",
        sad: "União afetiva, amor recíproco, saúde, proteção em viagens e sucesso comercial.",
        nahs: "Navegação perigosa e conflitos judiciais sem acordo.",
        imagemPicatrix: "Uma mulher lavando e penteando os cabelos.",
        incenso: "Sândalo, rosa e benjoim.",
        material: "Prata ou cera branca.",
        usoPratico: "Muito benéfica para harmonizar relacionamentos, renovar a vitalidade pessoal e atrair fluidez nos negócios."
    },
    {
        numero: 27, nome: "al-Fargh al-Thānī", traducao: "O Segundo Vertedouro", natureza: "Saʿd", categoria: "prosperidade",
        anjo: "Alheniel", faseRecomendada: "crescente",
        sad: "Aumento de rendas, lucros comerciais, cura de enfermidades, colheitas e expansão de projetos.",
        nahs: "Empréstimos sem garantia e construções apressadas.",
        imagemPicatrix: "Um homem alado segurando um recipiente perfurado em sua mão.",
        incenso: "Olíbano, canela e cedro.",
        material: "Prata ou cobre.",
        usoPratico: "Forte para crescimento de receita, vendas, cura gradual e destravamento de fluxos financeiros."
    },
    {
        numero: 28, nome: "Baṭn al-Ḥūt", traducao: "O Ventre do Peixe", natureza: "Saʿd", categoria: "amor",
        anjo: "Amnixiel", faseRecomendada: "crescente",
        sad: "Casamento feliz, lucros comerciais, multiplicação de recursos, viagens seguras e proteção espiritual.",
        nahs: "Empréstimos de alto risco e negligência com contratos.",
        imagemPicatrix: "Um peixe esculpido com clareza e equilíbrio.",
        incenso: "Olíbano, sândalo e mirra doce.",
        material: "Prata ou pergaminho branco.",
        usoPratico: "Encerra o ciclo lunar com energia de acolhimento, fartura, união duradoura e proteção em negócios e deslocamentos."
    }
];

const LUNAR_MANSIONS_FULL = LUNAR_MANSIONS_RAW.map((m) => {
    const startLon = (m.numero - 1) * MANSION_SPAN;
    const endLon = m.numero * MANSION_SPAN;
    return {
        ...m,
        startLon: Number(startLon.toFixed(4)),
        endLon: Number(endLon.toFixed(4)),
        faixaTropical: `${formatSpanDeg(startLon)} – ${formatSpanDeg(endLon)}`
    };
});

function getHouseSI(ascLon, lon) {
    return ((Math.floor(norm360(lon) / 30) - Math.floor(norm360(ascLon) / 30) + 12) % 12) + 1;
}

/* ==========================================================================
   SISTEMA DE CASAS ALCABITIUS (QUADRANTE) + REGRA CLÁSSICA DOS 5 GRAUS
   Padrão árabe-medieval (Al-Qabīṣī, Al-Bīrūnī, Sahl, Ibn Ezra, Picatrix)
   para cúspides exatas e força acidental em Eleições e Talismãs, operando
   em paralelo a Signos Inteiros (usado para regências de signos e casas).
   ========================================================================== */
const OBLIQ_RAD = 23.4392911 * (Math.PI / 180);
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function eclLonToEq(lonDeg) {
    const lam = norm360(lonDeg) * D2R;
    const ra = norm360(Math.atan2(Math.sin(lam) * Math.cos(OBLIQ_RAD), Math.cos(lam)) * R2D);
    const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lam) * Math.sin(OBLIQ_RAD)))) * R2D;
    return { ra, dec };
}

function raToEclLon(raDeg) {
    const r = norm360(raDeg) * D2R;
    return norm360(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(OBLIQ_RAD)) * R2D);
}

function calcAlcabitiusCusps(ascLon, mcLon, latDeg = 0) {
    const asc = norm360(ascLon);
    const mc = norm360(mcLon);
    const phi = Math.max(-62, Math.min(62, Number(latDeg) || 0)) * D2R;

    const eqAsc = eclLonToEq(asc);
    const eqMc = eclLonToEq(mc);
    const adAsc = Math.asin(Math.max(-0.98, Math.min(0.98, Math.tan(phi) * Math.tan(eqAsc.dec * D2R)))) * R2D;

    const dsaAsc = 90 + adAsc; // Semi-arco diurno do Ascendente (MC -> ASC)
    const nsaAsc = 90 - adAsc; // Semi-arco noturno do Ascendente (ASC -> IC)

    const ra11 = norm360(eqMc.ra + dsaAsc / 3);
    const ra12 = norm360(eqMc.ra + (2 * dsaAsc) / 3);
    const ra2 = norm360(eqAsc.ra + nsaAsc / 3);
    const ra3 = norm360(eqAsc.ra + (2 * nsaAsc) / 3);

    const c1 = asc;
    const c2 = raToEclLon(ra2);
    const c3 = raToEclLon(ra3);
    const c4 = norm360(mc + 180);
    const c5 = norm360(raToEclLon(ra11) + 180);
    const c6 = norm360(raToEclLon(ra12) + 180);
    const c7 = norm360(asc + 180);
    const c8 = norm360(c2 + 180);
    const c9 = norm360(c3 + 180);
    const c10 = mc;
    const c11 = raToEclLon(ra11);
    const c12 = raToEclLon(ra12);

    return { 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
}

function getHouseAlcabitius(lon, cusps, fiveDegRule = true) {
    const p = norm360(lon);
    let houseRaw = 1;
    for (let h = 1; h <= 12; h++) {
        const start = cusps[h];
        const end = cusps[(h % 12) + 1];
        const span = norm360(end - start);
        const offset = norm360(p - start);
        if (offset < span) {
            houseRaw = h;
            break;
        }
    }

    const nextH = (houseRaw % 12) + 1;
    const distToNext = norm360(cusps[nextH] - p);
    const promovidaPor5Graus = fiveDegRule && distToNext <= 5.0;
    const casaEfetiva = promovidaPor5Graus ? nextH : houseRaw;

    return {
        casaEfetiva,
        casaBruta: houseRaw,
        promovidaPor5Graus,
        distProximaCuspide: Number(distToNext.toFixed(1))
    };
}

/* Verificação de Angularidade Real ao grau exato do ASC/MC/DSC/IC (além de Signos Inteiros) */
function getRealAngularity(lon, ascLon, mcLon, { primaryOrb = 8.0, secondaryOrb = 6.0 } = {}) {
    const dscLon = norm360(ascLon + 180);
    const icLon = norm360(mcLon + 180);
    const checks = [
        { angulo: "ASC", principal: true, dist: angularDiff(lon, ascLon), orbMax: primaryOrb },
        { angulo: "MC", principal: true, dist: angularDiff(lon, mcLon), orbMax: primaryOrb },
        { angulo: "DSC", principal: false, dist: angularDiff(lon, dscLon), orbMax: secondaryOrb },
        { angulo: "IC", principal: false, dist: angularDiff(lon, icLon), orbMax: secondaryOrb }
    ].filter((c) => c.dist <= c.orbMax);

    if (!checks.length) return null;
    checks.sort((a, b) => a.dist - b.dist);
    return {
        angulo: checks[0].angulo,
        principal: checks[0].principal,
        orb: Number(checks[0].dist.toFixed(1))
    };
}

/* Velocidade real da Lua em graus/dia (Cursus Lunae) */
function calcLunarSpeedDegPerDay(dateUtc) {
    const tPrev = Astronomy.MakeTime(new Date(dateUtc.getTime() - 6 * 3600000));
    const tNext = Astronomy.MakeTime(new Date(dateUtc.getTime() + 6 * 3600000));
    const lPrev = getPlanetLon("Moon", tPrev);
    const lNext = getPlanetLon("Moon", tNext);
    const delta12h = norm360(lNext - lPrev);
    return Number((delta12h * 2).toFixed(2));
}

function toLocalParts(dateObj, fusoStr = "-03:00") {
    const m = String(fusoStr || "-03:00").match(/^([+-])(\d{2}):(\d{2})$/);
    const offMin = m ? (m[1] === "+" ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3])) : -180;
    const localMs = dateObj.getTime() + offMin * 60000;
    const d = new Date(localMs);
    const pad = (n) => String(n).padStart(2, "0");
    return {
        dataNascimento: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
        horaNascimento: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
    };
}

function getMomentChart(dateUtc, mapa) {
    const parts = toLocalParts(dateUtc, mapa.fusoHorario);
    const raw = calculateChartPositions({
        ...mapa,
        dataNascimento: parts.dataNascimento,
        horaNascimento: parts.horaNascimento
    });
    const ph = calcPlanetaryHours(dateUtc, mapa.latitude, mapa.longitude, mapa.fusoHorario);
    return { raw, ph, parts };
}

/* Auditoria da Lua: Void of Course, Via Combusta (com exceção Spica), Combustão/Cazimi, Fase e Mansão */
function evaluateElectionMoon(raw, objetivoCfg) {
    const luaLon = raw.planets.Lua.lon;
    const solLon = raw.planets.Sol.lon;
    const verdes = [], amarelos = [], vermelhos = [];
    let score = 50;

    const inViaCombusta = luaLon >= 195 && luaLon <= 225;
    const nearSpica = angularDiff(luaLon, 203.85) <= 1.5;
    if (inViaCombusta && !nearSpica) {
        score -= 30;
        vermelhos.push("Lua na Via Combusta (15° Libra a 15° Escorpião) — instabilidade e imprevistos.");
    } else if (nearSpica) {
        score += 15;
        verdes.push("Lua em conjunção protetora com Spica (~23°50' Libra), anulando a Via Combusta.");
    }

    const elong = norm360(luaLon - solLon);
    const crescente = elong > 0 && elong < 180;
    const distSol = angularDiff(luaLon, solLon);
    if (distSol <= 0.28) {
        score += 20;
        verdes.push("Lua em Cazimi (coração do Sol) — momento raríssimo de fortalecimento.");
    } else if (distSol <= 12.0) {
        score -= 25;
        vermelhos.push(`Lua Combusta / Nova (${distSol.toFixed(1)}° do Sol) — reduz a força inicial.`);
    } else if (Math.abs(distSol - 180) <= 5.0 && objetivoCfg?.faseIdeal === "crescente") {
        score -= 10;
        amarelos.push("Lua Cheia exata — melhor para culminações do que para inícios discretos.");
    } else if ((objetivoCfg?.faseIdeal === "crescente" && crescente) || (objetivoCfg?.faseIdeal === "minguante" && !crescente)) {
        score += 12;
        verdes.push(`Fase Lunar ${crescente ? "Crescente" : "Minguante"} alinhada ao objetivo.`);
    } else {
        amarelos.push(`Lua ${crescente ? "Crescente" : "Minguante"} (o objetivo costuma preferir fase ${objetivoCfg?.faseIdeal || "crescente"}).`);
    }

    const grausRestantes = 30 - (luaLon % 30);
    const apps = [];
    for (const [pNome, pObj] of Object.entries(raw.planets)) {
        if (pNome === "Lua") continue;
        for (const ang of [0, 60, 90, 120, 180]) {
            const alvos = ang === 0 || ang === 180 ? [norm360(pObj.lon + ang)] : [norm360(pObj.lon + ang), norm360(pObj.lon - ang)];
            for (const alvo of alvos) {
                const distFrente = norm360(alvo - luaLon);
                if (distFrente > 0.05 && distFrente <= grausRestantes) {
                    const horas = Number(((distFrente / 13.0) * 24).toFixed(1));
                    apps.push({ planeta: pNome, angulo: ang, dist: Number(distFrente.toFixed(2)), horas });
                }
            }
        }
    }
    apps.sort((a, b) => a.dist - b.dist);

    const voidOfCourse = apps.length === 0;
    if (voidOfCourse) {
        score -= 35;
        vermelhos.push("Lua Fora de Curso (Void of Course) — na tradição, 'nada resultará do assunto'.");
    } else {
        const prox = apps[0];
        if (["Júpiter", "Vênus"].includes(prox.planeta) && [0, 60, 120].includes(prox.angulo)) {
            score += 20;
            verdes.push(`Próximo aspecto lunar harmônico com ${prox.planeta} (${prox.angulo}° em ~${prox.horas}h).`);
        } else if (["Saturno", "Marte"].includes(prox.planeta) && [0, 90, 180].includes(prox.angulo)) {
            score -= 18;
            vermelhos.push(`Próximo aspecto lunar tenso com ${prox.planeta} (${prox.angulo}° em ~${prox.horas}h).`);
        } else {
            verdes.push(`Lua em curso, aplicando ${prox.angulo}° a ${prox.planeta} em ~${prox.horas}h.`);
        }
    }

    const mansaoIdx = Math.floor(luaLon / MANSION_SPAN);
    const mansao = LUNAR_MANSIONS_FULL[mansaoIdx] || LUNAR_MANSIONS_FULL[0];

    return {
        scoreLua: Math.max(0, Math.min(100, score)),
        fase: crescente ? "Crescente" : "Minguante",
        distSol: Number(distSol.toFixed(1)),
        voidOfCourse,
        inViaCombusta: inViaCombusta && !nearSpica,
        nearSpica,
        mansao: { numero: mansao.numero, nome: mansao.nome, sad: mansao.sad },
        proximoAspecto: apps[0] || null,
        verdes, amarelos, vermelhos
    };
}

/* ==========================================================================
   PARTE 1: AUDITORIA COMPLETA DE ELEIÇÃO (10 REGRAS DE SAHL IBN BISHR)
   ========================================================================== */
function auditElectionMoment(dateUtc, mapa, calculoNatal, { objetivo = "negocios", cruzarNatal = true } = {}) {
    const cfg = OBJECTIVES_CONFIG[objetivo] || OBJECTIVES_CONFIG.negocios;
    const { raw, ph, parts } = getMomentChart(dateUtc, mapa);
    const ascLon = raw.angles.asc;
    const mcLon = raw.angles.mc;
    const ascSignIdx = Math.floor(ascLon / 30);
    const regAscNome = SIGNS[ascSignIdx].regente;
    const regAsc = raw.planets[regAscNome];
    const sigNat = raw.planets[cfg.significador];
    const regCasaAssuntoNome = SIGNS[(ascSignIdx + cfg.casa - 1) % 12].regente;
    const regCasaAssunto = raw.planets[regCasaAssuntoNome];

    const luaInfo = evaluateElectionMoon(raw, cfg);
    const verdes = [...luaInfo.verdes];
    const amarelos = [...luaInfo.amarelos];
    const vermelhos = [...luaInfo.vermelhos];
    let score = Math.round(luaInfo.scoreLua * 0.45);

    const distRegAscSol = regAscNome === "Sol" ? 99 : angularDiff(regAsc.lon, raw.planets.Sol.lon);
    const regAscSig = Math.floor(regAsc.lon / 30);
    const regAscDeb = QUEDAS[regAscSig] === regAscNome || EXILIOS[regAscSig] === regAscNome;
    if (regAsc.retrograde || (distRegAscSol <= 8.5 && distRegAscSol > 0.28) || regAscDeb) {
        score -= 15;
        vermelhos.push(`Regente do ASC (${regAscNome}) enfraquecido (${regAsc.retrograde ? "retrógrado" : regAscDeb ? "queda/exílio" : "combusto"}) — em eleições comuns, a iniciativa pode exigir revisão ou sofrer atrasos, mas não invalida uma ação pontual.`);
    } else {
        score += 15;
        verdes.push(`Regente do ASC (${regAscNome}) direto e livre de debilidade maior.`);
    }

    // Regra 3: Significador Natural (angular real ao grau do ASC/MC ou boa casa em Signos Inteiros)
    const casaSig = getHouseSI(ascLon, sigNat.lon);
    const angRealSig = getRealAngularity(sigNat.lon, ascLon, mcLon, { primaryOrb: 8.0, secondaryOrb: 6.0 });
    if (angRealSig?.principal) {
        score += 15;
        verdes.push(`Significador natural (${cfg.significador}) angular real no grau do ${angRealSig.angulo} (${angRealSig.orb}° · Casa ${casaSig}).`);
    } else if ([1, 10, 7, 4, 11, 5, 2].includes(casaSig)) {
        score += 12;
        verdes.push(`Significador natural (${cfg.significador}) bem colocado na Casa ${casaSig}.`);
    } else {
        amarelos.push(`Significador natural (${cfg.significador}) na Casa ${casaSig} (cadente/inativa).`);
    }

    // Regra 4: Limpeza dos Ângulos (Signos Inteiros 1/4/7/10 + conjunção real ≤ 6° aos graus ASC/MC/DSC/IC)
    const angulosSujos = [];
    for (const malNome of ["Marte", "Saturno"]) {
        if (malNome === cfg.significador) continue;
        const cMal = getHouseSI(ascLon, raw.planets[malNome].lon);
        const angMal = getRealAngularity(raw.planets[malNome].lon, ascLon, mcLon, { primaryOrb: 6.0, secondaryOrb: 5.0 });
        if (angMal) angulosSujos.push(`${malNome} no grau do ${angMal.angulo} (${angMal.orb}°)`);
        else if ([1, 4, 7, 10].includes(cMal)) angulosSujos.push(`${malNome} na Casa ${cMal}`);
    }
    const cNs = getHouseSI(ascLon, raw.nodes.south);
    const angNs = getRealAngularity(raw.nodes.south, ascLon, mcLon, { primaryOrb: 6.0, secondaryOrb: 5.0 });
    if (angNs) angulosSujos.push(`Nodo Sul no grau do ${angNs.angulo} (${angNs.orb}°)`);
    else if ([1, 4, 7, 10].includes(cNs)) angulosSujos.push(`Nodo Sul na Casa ${cNs}`);

    if (angulosSujos.length) {
        score -= 14;
        vermelhos.push(`Ângulos afligidos: ${angulosSujos.join(", ")}.`);
    } else {
        score += 12;
        verdes.push("Os 4 ângulos (graus ASC/MC/DSC/IC e casas angulares) estão livres de Marte, Saturno e Nodo Sul.");
    }

    const diffSenhores = angularDiff(regAsc.lon, regCasaAssunto.lon);
    const harmSenhores = [0, 60, 120].some((a) => Math.abs(diffSenhores - a) <= 5.0);
    if (regAscNome === regCasaAssuntoNome || harmSenhores) {
        score += 10;
        verdes.push(`Diálogo favorável entre Regente do ASC (${regAscNome}) e Regente da Casa ${cfg.casa} (${regCasaAssuntoNome}).`);
    }

    if (cruzarNatal && calculoNatal) {
        const casaAscNoNatal = getHouseSI(calculoNatal.angulos.asc.lon, ascLon);
        if ([6, 8, 12].includes(casaAscNoNatal)) {
            score -= 18;
            vermelhos.push(`Ascendente da Eleição cai na Casa ${casaAscNoNatal} do seu Mapa Natal (evitar 6/8/12).`);
        } else {
            score += 10;
            verdes.push(`Ascendente da Eleição ativa a Casa ${casaAscNoNatal} do seu Mapa Natal.`);
        }
        for (const malN of ["Saturno", "Marte"]) {
            if (angularDiff(ascLon, calculoNatal.planetas[malN].lon) <= 3.0) {
                score -= 12;
                vermelhos.push(`Ascendente da Eleição coincide com ${malN} natal.`);
            }
        }
        for (const benN of ["Júpiter", "Vênus"]) {
            if (angularDiff(ascLon, calculoNatal.planetas[benN].lon) <= 4.0) {
                score += 10;
                verdes.push(`Ascendente da Eleição em conjunção a ${benN} natal!`);
            }
        }
    }

    const horaReg = ph.currentHour.planeta;
    if (horaReg === cfg.significador || ["Júpiter", "Vênus"].includes(horaReg)) {
        score += 10;
        verdes.push(`Hora Planetária favorável de ${horaReg} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    } else {
        amarelos.push(`Hora Planetária atual pertence a ${horaReg} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    }

    score = Math.max(0, Math.min(100, score));
    const statusGeral = vermelhos.length === 0 && score >= 70
        ? "Excelente (Aprovada)"
        : vermelhos.length <= 1 && score >= 50
            ? "Aceitável (Com Ressalvas)"
            : "Desaconselhada";

    return {
        dataIso: dateUtc.toISOString(),
        dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        objetivo: cfg.label,
        regraAlImrani: AL_IMRANI_ELECTION_RULES[objetivo] || AL_IMRANI_ELECTION_RULES.negocios,
        score,
        statusGeral,
        ascFormatado: decomposeLon(ascLon).formatado,
        mcFormatado: decomposeLon(mcLon).formatado,
        horaPlanetaria: {
            regenteDia: ph.regenteDia,
            regenteHora: horaReg,
            intervalo: `${ph.currentHour.inicio}–${ph.currentHour.fim}`
        },
        lua: luaInfo,
        semaforo: { verdes, amarelos, vermelhos }
    };
}

function searchTopElectionsExtra(mapa, calculoNatal, { objetivo = "negocios", dias = 15, cruzarNatal = true, dataInicio = null } = {}) {
    const start = dataInicio ? new Date(`${dataInicio}T08:00:00Z`) : new Date();
    const totalDias = Math.max(1, Math.min(30, Number(dias) || 15));
    const resultados = [];

    for (let h = 0; h < totalDias * 24; h += 2) {
        const dt = new Date(start.getTime() + h * 3600000);
        const ev = auditElectionMoment(dt, mapa, calculoNatal, { objetivo, cruzarNatal });
        if (ev.score >= 55 && ev.semaforo.vermelhos.length <= 1) {
            resultados.push(ev);
        }
    }

    resultados.sort((a, b) => b.score - a.score || a.semaforo.vermelhos.length - b.semaforo.vermelhos.length);
    const top10 = [];
    for (const r of resultados) {
        const ms = new Date(r.dataIso).getTime();
        if (!top10.some((x) => Math.abs(new Date(x.dataIso).getTime() - ms) < 6 * 3600000)) {
            top10.push(r);
        }
        if (top10.length >= 10) break;
    }
    return top10;
}

/* ==========================================================================
   PARTE 2: VALIDADOR RÍGIDO DE TALISMÃS PLANETÁRIOS (PICATRIX)
   ========================================================================== */
function validatePlanetaryTalismanMoment(dateUtc, mapa, planetaAlvo = "Vênus") {
    const { raw, ph, parts } = getMomentChart(dateUtc, mapa);
    const pObj = raw.planets[planetaAlvo];
    const ascLon = raw.angles.asc;
    const mcLon = raw.angles.mc;
    const sigIdx = Math.floor(pObj.lon / 30);
    const cuspsAlc = calcAlcabitiusCusps(ascLon, mcLon, mapa.latitude);
    const alcInfo = getHouseAlcabitius(pObj.lon, cuspsAlc, true);
    const casaAlvo = alcInfo.casaEfetiva;
    const casaAlvoSI = getHouseSI(ascLon, pObj.lon);
    const angReal = getRealAngularity(pObj.lon, ascLon, mcLon, { primaryOrb: 8.0, secondaryOrb: 6.0 });
    const distSol = planetaAlvo === "Sol" ? 99 : angularDiff(pObj.lon, raw.planets.Sol.lon);
    const luaInfo = evaluateElectionMoon(raw, { faseIdeal: "crescente" });

    const impedimentos = [];
    const pontosFortes = [];
    let score = 0;

    if (pObj.retrograde && !["Sol", "Lua"].includes(planetaAlvo)) {
        impedimentos.push(`${planetaAlvo} está Retrógrado (proibido para talismãs).`);
    } else {
        score += 15;
        pontosFortes.push(`${planetaAlvo} em movimento direto.`);
    }

    if (planetaAlvo !== "Sol") {
        if (distSol <= 0.28) {
            score += 25;
            pontosFortes.push(`${planetaAlvo} em CAZIMI (coração do Sol) — força máxima!`);
        } else if (distSol < 15.0) {
            impedimentos.push(`${planetaAlvo} está Combusto ou Sob os Raios (${distSol.toFixed(1)}° do Sol).`);
        } else {
            score += 10;
            pontosFortes.push(`${planetaAlvo} livre dos raios solares (${distSol.toFixed(1)}°).`);
        }
    } else {
        score += 10;
    }

    const r = getDignityRulersAt(pObj.lon, raw.isDiurnal);
    const inDomOrExalt = r.domicilio === planetaAlvo || r.exaltacao === planetaAlvo;
    const inTripTerm = r.triplicidade === planetaAlvo || r.termo === planetaAlvo;
    if (QUEDAS[sigIdx] === planetaAlvo || EXILIOS[sigIdx] === planetaAlvo) {
        impedimentos.push(`${planetaAlvo} debilitado em ${SIGNS[sigIdx].nome} (Queda ou Exílio).`);
    } else if (inDomOrExalt) {
        score += 25;
        pontosFortes.push(`${planetaAlvo} em Domicílio ou Exaltação em ${SIGNS[sigIdx].nome}.`);
    } else if (inTripTerm) {
        score += 15;
        pontosFortes.push(`${planetaAlvo} com dignidade menor (Triplicidade/Termo) em ${SIGNS[sigIdx].nome}.`);
    } else {
        impedimentos.push(`${planetaAlvo} peregrino em ${SIGNS[sigIdx].nome} (Picatrix exige dignidade essencial).`);
    }

    // Posição por Casa (Alcabitius + Regra dos 5° · padrão árabe-medieval para talismãs)
    const tag5g = alcInfo.promovidaPor5Graus ? ` · regra dos 5° (${alcInfo.distProximaCuspide}° antes da cúspide)` : "";
    if (angReal?.principal) {
        score += 25;
        pontosFortes.push(`${planetaAlvo} angular exato no ${angReal.angulo} (${angReal.orb}° · Casa ${casaAlvo} Alcabitius${tag5g}).`);
    } else if ([1, 10].includes(casaAlvo)) {
        score += 24;
        pontosFortes.push(`${planetaAlvo} angular na Casa ${casaAlvo} de Alcabitius${tag5g} (força máxima para talismãs).`);
    } else if ([7, 4].includes(casaAlvo) || angReal) {
        score += 18;
        pontosFortes.push(`${planetaAlvo} angular na Casa ${casaAlvo} de Alcabitius${tag5g}${angReal ? ` (${angReal.angulo} ${angReal.orb}°)` : ""}.`);
    } else if ([11, 5, 2].includes(casaAlvo)) {
        score += 12;
        pontosFortes.push(`${planetaAlvo} em casa sucedente favorável (Casa ${casaAlvo} Alcabitius${tag5g}; aceitável, inferior ao ASC/MC).`);
    } else if ([6, 8, 12].includes(casaAlvo)) {
        impedimentos.push(`${planetaAlvo} na Casa ${casaAlvo} de Alcabitius (casa proibida para talismãs — Picatrix / Sahl).`);
    } else {
        impedimentos.push(`${planetaAlvo} na Casa ${casaAlvo} de Alcabitius (cadente/fraca para materialização talismânica).`);
    }

    if (ph.currentHour.planeta === planetaAlvo) {
        score += 20;
        pontosFortes.push(`Hora Planetária exata de ${planetaAlvo} (${ph.currentHour.inicio}–${ph.currentHour.fim}).`);
    } else {
        impedimentos.push(`Hora atual pertence a ${ph.currentHour.planeta}, não a ${planetaAlvo}.`);
    }

    if (luaInfo.voidOfCourse) impedimentos.push("Lua Fora de Curso no momento escolhido.");
    const dLuaAlvo = angularDiff(raw.planets.Lua.lon, pObj.lon);
    if (planetaAlvo !== "Lua" && [0, 60, 120].some((a) => Math.abs(dLuaAlvo - a) <= 4.0)) {
        score += 15;
        pontosFortes.push(`Lua em aspecto harmônico com ${planetaAlvo}.`);
    }

    const aprovado = impedimentos.length === 0 && score >= 70;
    return {
        aprovadoTalisma: aprovado,
        scoreTalismanico: impedimentos.length === 0 ? Math.min(100, score) : Math.min(40, score),
        planeta: planetaAlvo,
        dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        posicao: `${decomposeLon(pObj.lon).formatado} (Casa ${casaAlvo} Alcabitius${alcInfo.promovidaPor5Graus ? " [5°]" : ""} · C.${casaAlvoSI} SI${angReal ? ` · ${angReal.angulo} ${angReal.orb}°` : ""})`,
        horaPlanetaria: `${ph.currentHour.planeta} (${ph.currentHour.inicio}–${ph.currentHour.fim})`,
        pontosFortes,
        impedimentosFatais: impedimentos,
        correspondencias: CORRESPONDENCIAS_AL_MUNASABAT[planetaAlvo] || {},
        kamea: KAMEAS?.[planetaAlvo] || null
    };
}

/* ==========================================================================
   PARTE 3: MÓDULO COMPLETO DE TALISMÃS DAS 28 MANSÕES LUNARES (MANĀZIL AL-QAMAR)
   Incorpora angularidade real ao grau do ASC/MC + os 6 critérios clássicos
   + busca calibrada em 2 estágios (passo fino de 20 minutos)
   ========================================================================== */
function evaluateMansionWindow(dateUtc, mapa, calculoNatal, mansaoObj) {
    const { raw, ph, parts } = getMomentChart(dateUtc, mapa);
    const luaLon = raw.planets.Lua.lon;
    const ascLon = raw.angles.asc;
    const mcLon = raw.angles.mc;
    const cuspsAlc = calcAlcabitiusCusps(ascLon, mcLon, mapa.latitude);
    const alcLua = getHouseAlcabitius(luaLon, cuspsAlc, true);
    const casaLua = alcLua.casaEfetiva;
    const casaLuaSI = getHouseSI(ascLon, luaLon);
    const angularidadeReal = getRealAngularity(luaLon, ascLon, mcLon, { primaryOrb: 8.0, secondaryOrb: 6.0 });
    const luaInfo = evaluateElectionMoon(raw, { faseIdeal: mansaoObj.faseRecomendada });
    const velLua = calcLunarSpeedDegPerDay(dateUtc);

    const fatores = [];
    const alertas = [];
    let score = 20;

    // 1. Casa da Lua em Alcabitius + Regra dos 5 Graus (Picatrix / Sahl / Ibn Ezra)
    const tag5Lua = alcLua.promovidaPor5Graus ? ` · regra dos 5° (${alcLua.distProximaCuspide}° antes da cúspide)` : "";
    const casaProibidaTalisma = [6, 8, 12].includes(casaLua);
    if (angularidadeReal?.principal) {
        score += 20;
        fatores.push(`Lua angular exata no ${angularidadeReal.angulo} (${angularidadeReal.orb}° · Casa ${casaLua} Alcabitius${tag5Lua}) — força máxima (+20)`);
    } else if (casaLua === 1 || casaLua === 10) {
        score += 18;
        fatores.push(`Lua angular na Casa ${casaLua} de Alcabitius${tag5Lua} (${casaLua === 1 ? "ascendendo" : "culminando"}) (+18)`);
    } else if (casaLua === 7 || casaLua === 4 || angularidadeReal) {
        score += 14;
        fatores.push(`Lua angular na Casa ${casaLua} de Alcabitius${tag5Lua}${angularidadeReal ? ` (${angularidadeReal.angulo} ${angularidadeReal.orb}°)` : ""} (+14)`);
    } else if ([11, 5, 2].includes(casaLua)) {
        score += 10;
        fatores.push(`Lua em casa sucedente favorável (Casa ${casaLua} Alcabitius${tag5Lua}) (+10)`);
    } else if (casaProibidaTalisma) {
        score -= 18;
        alertas.push(`Lua na Casa ${casaLua} de Alcabitius (proibida para talismãs — Picatrix / Sahl)`);
    } else {
        score -= 12;
        alertas.push(`Lua na Casa ${casaLua} de Alcabitius (cadente/fraca para materialização)`);
    }

    // 2. Fase Lunar compatível com a Mansão
    const faseOk = (mansaoObj.faseRecomendada === "crescente" && luaInfo.fase === "Crescente")
        || (mansaoObj.faseRecomendada === "minguante" && luaInfo.fase === "Minguante");
    if (faseOk) {
        score += 10;
        fatores.push(`Lua ${luaInfo.fase} alinhada à natureza desta Mansão (+10)`);
    } else {
        alertas.push(`Lua ${luaInfo.fase} (esta Mansão prefere fase ${mansaoObj.faseRecomendada})`);
    }

    // 3. [CRITÉRIO CLÁSSICO 1] Velocidade real da Lua (Cursus Lunae — média clássica ~13°10'/dia)
    if (velLua >= 13.17) {
        score += 8;
        fatores.push(`Lua rápida em curso (${velLua}°/dia ≥ 13°10') — acelera e fortalece o talismã (+8)`);
    } else if (velLua >= 12.0) {
        score += 4;
        fatores.push(`Lua em velocidade média (${velLua}°/dia) (+4)`);
    } else {
        score -= 12;
        alertas.push(`Lua lenta em curso (${velLua}°/dia < 12°/dia) — enfraquece e atrasa o efeito talismânico`);
    }

    // 4. [CRITÉRIO CLÁSSICO 2] Via Combusta (15° Libra – 15° Escorpião) com exceção Spica / Mansões 16-17
    let viaCombustaFatal = false;
    if (luaInfo.nearSpica) {
        score += 10;
        fatores.push("Lua em conjunção protetora com Spica (~23°50' Libra), anulando a Via Combusta (+10)");
    } else if (luaInfo.inViaCombusta) {
        if (mansaoObj.numero === 16 || mansaoObj.numero === 17) {
            score -= 6;
            alertas.push("Lua na Via Combusta (faixa natural desta Mansão — exige cautela extra e uso defensivo)");
        } else {
            score -= 22;
            viaCombustaFatal = true;
            alertas.push("Lua na Via Combusta (15° Libra – 15° Escorpião) — impedimento clássico de instabilidade");
        }
    }

    // 5. [CRITÉRIO CLÁSSICO 3] Dignidade Essencial da Lua
    const luaSignIdx = Math.floor(luaLon / 30);
    const luaDig = getDignityRulersAt(luaLon, raw.isDiurnal);
    const luaEmQuedaOuExilio = QUEDAS[luaSignIdx] === "Lua" || EXILIOS[luaSignIdx] === "Lua";
    const mansaoNaturalmenteDebil = [17, 18, 19, 21, 22, 23].includes(mansaoObj.numero);
    if (luaDig.domicilio === "Lua" || luaDig.exaltacao === "Lua") {
        score += 10;
        fatores.push(`Lua com dignidade essencial maior (${luaDig.domicilio === "Lua" ? "Domicílio" : "Exaltação"} em ${SIGNS[luaSignIdx].nome}) (+10)`);
    } else if (luaEmQuedaOuExilio) {
        if (mansaoNaturalmenteDebil) {
            score -= 4;
            alertas.push(`Lua em ${QUEDAS[luaSignIdx] === "Lua" ? "Queda" : "Exílio"} (${SIGNS[luaSignIdx].nome}, inerente a esta Mansão — compensar com boa casa e sem maléficos)`);
        } else {
            score -= 12;
            alertas.push(`Lua debilitada em ${QUEDAS[luaSignIdx] === "Lua" ? "Queda" : "Exílio"} (${SIGNS[luaSignIdx].nome})`);
        }
    } else if (luaDig.triplicidade === "Lua" || luaDig.termo === "Lua" || luaDig.face === "Lua") {
        score += 4;
        fatores.push(`Lua com dignidade menor em ${SIGNS[luaSignIdx].nome} (+4)`);
    }

    // 6. Livre de Combustão / Cazimi
    const luaCombusta = luaInfo.distSol <= 12.0 && luaInfo.distSol > 0.28;
    if (luaInfo.distSol <= 0.28) {
        score += 14;
        fatores.push("Lua em Cazimi (coração do Sol) — fortalecimento raro (+14)");
    } else if (luaCombusta) {
        score -= 22;
        alertas.push(`Lua muito próxima do Sol / Combusta (${luaInfo.distSol}°)`);
    } else {
        score += 5;
        fatores.push(`Lua livre da combustão solar (${luaInfo.distSol}°) (+5)`);
    }

    // 7. Void of Course & Próximo Aspecto Aplicativo
    if (luaInfo.voidOfCourse) {
        score -= 25;
        alertas.push("Lua Fora de Curso (Void of Course) — impede a concretização do talismã");
    } else if (luaInfo.proximoAspecto) {
        const px = luaInfo.proximoAspecto;
        if (["Júpiter", "Vênus"].includes(px.planeta) && [0, 60, 120].includes(px.angulo)) {
            score += 10;
            fatores.push(`Lua aplicando aspecto harmônico (${px.angulo}°) a ${px.planeta} (+10)`);
        } else if (["Marte", "Saturno"].includes(px.planeta) && [0, 90, 180].includes(px.angulo)) {
            if (mansaoObj.natureza === "Naḥs") {
                score -= 6;
                alertas.push(`Lua aplicando ${px.angulo}° a ${px.planeta} (atenção redobrada mesmo em Mansão severa)`);
            } else {
                score -= 14;
                alertas.push(`Lua aplicando aspecto tenso (${px.angulo}°) a ${px.planeta}`);
            }
        } else {
            score += 4;
            fatores.push(`Lua em curso aplicando ${px.angulo}° a ${px.planeta} (+4)`);
        }
    }

    // 8. Aspectos exatos de Marte/Saturno à Lua
    const tensoMal = [];
    for (const mN of ["Marte", "Saturno"]) {
        const d = angularDiff(luaLon, raw.planets[mN].lon);
        const asp = [0, 90, 180].find((a) => Math.abs(d - a) <= 5.0);
        if (asp !== undefined) tensoMal.push(`${mN} (${asp}°)`);
    }
    if (tensoMal.length) {
        score -= 22;
        alertas.push(`Aflição direta de maléficos sobre a Lua: ${tensoMal.join(", ")}`);
    } else {
        score += 8;
        fatores.push("Lua livre de conjunção, quadratura ou oposição de Marte e Saturno (+8)");
    }

    // 9. [CRITÉRIO CLÁSSICO 4] Regente do Ascendente (Senhor da Casa 1 — o portador/operador)
    const ascSignIdx = Math.floor(ascLon / 30);
    const regAscNome = SIGNS[ascSignIdx].regente;
    const regAsc = raw.planets[regAscNome];
    const distRegAscSol = regAscNome === "Sol" ? 99 : angularDiff(regAsc.lon, raw.planets.Sol.lon);
    const regAscSig = Math.floor(regAsc.lon / 30);
    const regAscDeb = QUEDAS[regAscSig] === regAscNome || EXILIOS[regAscSig] === regAscNome;
    const regAscCombusto = regAscNome !== "Sol" && distRegAscSol <= 8.5 && distRegAscSol > 0.28;
    const regAscMotivos = [];
    if (regAsc.retrograde && !["Sol", "Lua"].includes(regAscNome)) regAscMotivos.push("retrógrado");
    if (regAscCombusto) regAscMotivos.push("combusto");
    if (regAscDeb) regAscMotivos.push(QUEDAS[regAscSig] === regAscNome ? "em queda" : "em exílio");

    if (regAscMotivos.length) {
        score -= 12;
        alertas.push(`Regente do Ascendente (${regAscNome}) enfraquecido (${regAscMotivos.join(", ")}) — em consagração de talismãs, reduz a firmeza com que o efeito se fixa ao portador; prefira outra janela se buscar um objeto duradouro (para eleição ou prece pontual, é apenas ressalva moderada).`);
    } else {
        score += 7;
        fatores.push(`Regente do Ascendente (${regAscNome}) direto e livre de debilidade maior — protege o portador (+7)`);
    }

    // 10. [CRITÉRIO CLÁSSICO 5] Limpeza dos Ângulos Principais (grau exato ASC/MC ≤ 6° + Casas 1/10 SI)
    const angulosPrincipaisSujos = [];
    const angulosSecundariosSujos = [];
    for (const malNome of ["Marte", "Saturno"]) {
        const cMal = getHouseSI(ascLon, raw.planets[malNome].lon);
        const angMal = getRealAngularity(raw.planets[malNome].lon, ascLon, mcLon, { primaryOrb: 6.0, secondaryOrb: 5.0 });
        if (angMal?.principal) angulosPrincipaisSujos.push(`${malNome} no grau do ${angMal.angulo} (${angMal.orb}°)`);
        else if (cMal === 1 || cMal === 10) angulosPrincipaisSujos.push(`${malNome} na Casa ${cMal}`);
        else if (angMal) angulosSecundariosSujos.push(`${malNome} no grau do ${angMal.angulo} (${angMal.orb}°)`);
        else if (cMal === 4 || cMal === 7) angulosSecundariosSujos.push(`${malNome} na Casa ${cMal}`);
    }
    const cNs = getHouseSI(ascLon, raw.nodes.south);
    const angNs = getRealAngularity(raw.nodes.south, ascLon, mcLon, { primaryOrb: 6.0, secondaryOrb: 5.0 });
    if (angNs?.principal) angulosPrincipaisSujos.push(`Nodo Sul no grau do ${angNs.angulo} (${angNs.orb}°)`);
    else if (cNs === 1 || cNs === 10) angulosPrincipaisSujos.push(`Nodo Sul na Casa ${cNs}`);
    else if (angNs) angulosSecundariosSujos.push(`Nodo Sul no grau do ${angNs.angulo} (${angNs.orb}°)`);
    else if (cNs === 4 || cNs === 7) angulosSecundariosSujos.push(`Nodo Sul na Casa ${cNs}`);

    if (angulosPrincipaisSujos.length) {
        score -= 18;
        alertas.push(`Ângulos principais (ASC/MC) afligidos por ${angulosPrincipaisSujos.join(", ")} — contamina o talismã`);
    } else {
        score += 7;
        fatores.push("Ângulos principais (graus ASC/MC e Casas 1/10) livres de Marte, Saturno e Nodo Sul (+7)");
        if (angulosSecundariosSujos.length) {
            score -= 5;
            alertas.push(`Atenção: ${angulosSecundariosSujos.join(", ")} em ângulo secundário (DSC/IC ou Casa 4/7)`);
        }
    }

    // 10b. Graus de Poço (al-Ḥufar — Al-Bīrūnī §454) na Lua ou no Ascendente eletivo
    const luaEmPoco = isPitDegree(luaLon);
    const ascEmPoco = isPitDegree(ascLon);
    if (luaEmPoco) {
        score -= 12;
        alertas.push("Lua em Grau de Poço (al-Ḥufar) — trava clássica que reduz a eficácia do talismã");
    }
    if (ascEmPoco) {
        score -= 8;
        alertas.push("Ascendente eletivo em Grau de Poço (al-Ḥufar)");
    }

    // 11. [CRITÉRIO CLÁSSICO 6] Margem Segura de Borda da Mansão + Nodo Sul conjunto à Lua
    const degRemaining = Math.max(0, mansaoObj.endLon - luaLon);
    const horasRestantes = Number(((degRemaining / (velLua || 13.176)) * 24).toFixed(1));
    const bordaCritica = degRemaining < 1.0;
    if (bordaCritica) {
        score -= 14;
        alertas.push(`Lua no último 1° da Mansão (~${horasRestantes}h para sair) — risco de o ritual invadir a Mansão seguinte`);
    } else if (degRemaining >= 2.0) {
        score += 3;
        fatores.push(`Margem segura dentro da Mansão (~${horasRestantes}h disponíveis antes da troca) (+3)`);
    }

    const distNodoSulLua = angularDiff(luaLon, raw.nodes.south);
    const conjNodoSul = distNodoSulLua <= 5.0;
    if (conjNodoSul) {
        score -= 18;
        alertas.push(`Lua conjunta ao Nodo Sul (${distNodoSulLua.toFixed(1)}°) — impedimento clássico de esvaziamento`);
    } else {
        score += 3;
        fatores.push("Lua livre de conjunção ao Nodo Sul (+3)");
    }

    // 12. Hora Planetária benéfica / lunar
    const horaP = ph.currentHour.planeta;
    if (["Lua", "Vênus", "Júpiter"].includes(horaP)) {
        score += 6;
        fatores.push(`Hora Planetária favorável de ${horaP} (${ph.currentHour.inicio}–${ph.currentHour.fim}) (+6)`);
    }

    // 13. Ponte com o Mapa Natal (Radix)
    let ponteNatal = "";
    if (calculoNatal) {
        const casaNoNatal = getHouseSI(calculoNatal.angulos.asc.lon, luaLon);
        const casaAscNoNatal = getHouseSI(calculoNatal.angulos.asc.lon, ascLon);
        ponteNatal = `A Lua nesta Mansão ilumina a sua Casa ${casaNoNatal} natal`;
        const conjBen = ["Vênus", "Júpiter", "Lua", "Sol"].find((p) => angularDiff(luaLon, calculoNatal.planetas[p].lon) <= 4.0);
        if (conjBen) {
            score += 5;
            ponteNatal += ` e toca diretamente ${conjBen} do seu mapa natal!`;
        } else {
            ponteNatal += ".";
        }
        if ([6, 8, 12].includes(casaAscNoNatal)) {
            score -= 6;
            alertas.push(`Ascendente da eleição cai na Casa ${casaAscNoNatal} natal (evitar 6/8/12 quando possível)`);
        }
    }

    score = Math.max(0, Math.min(100, score));
    const impedimentoFatal = luaInfo.voidOfCourse
        || tensoMal.length > 0
        || luaCombusta
        || viaCombustaFatal
        || conjNodoSul
        || bordaCritica
        || casaProibidaTalisma
        || angulosPrincipaisSujos.length > 0;

    const aptoTalisma = score >= 68 && !impedimentoFatal;
    const statusLabel = aptoTalisma
        ? "✓ Apto para Talismã"
        : (score >= 55 && !luaInfo.voidOfCourse && !luaCombusta)
            ? "Bom para Eleição / Prece"
            : "Não Qualificado";

    return {
        dataIso: dateUtc.toISOString(),
        dataLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        mansaoNum: mansaoObj.numero,
        mansao: `#${mansaoObj.numero} ${mansaoObj.nome}`,
        traducao: mansaoObj.traducao,
        natureza: mansaoObj.natureza,
        anjo: mansaoObj.anjo,
        proposito: mansaoObj.sad,
        nahs: mansaoObj.nahs,
        faixaTropical: mansaoObj.faixaTropical,
        imagemPicatrix: mansaoObj.imagemPicatrix,
        incenso: mansaoObj.incenso,
        material: mansaoObj.material,
        usoPratico: mansaoObj.usoPratico,
        posicaoLua: `${decomposeLon(luaLon).formatado} (Casa ${casaLua} Alc.${alcLua.promovidaPor5Graus ? " [5°]" : ""} · C.${casaLuaSI} SI${angularidadeReal ? ` · ${angularidadeReal.angulo} ${angularidadeReal.orb}°` : ""})`,
        angularidadeReal,
        alcabitiusLua: alcLua,
        casaLuaSI,
        velLua,
        horasRestantes,
        casaLua,
        ascFormatado: decomposeLon(ascLon).formatado,
        mcFormatado: decomposeLon(mcLon).formatado,
        regenteAsc: regAscNome,
        faseLua: luaInfo.fase,
        horaRegente: `${horaP} (${ph.currentHour.inicio}–${ph.currentHour.fim})`,
        diaRegente: ph.regenteDia,
        score,
        impedimentoFatal,
        aptoTalisma,
        statusLabel,
        fatores,
        alertas,
        ponteNatal
    };
}

/* Validação manual de uma data/horário escolhidos pelo usuário */
function validateMansionTalismanMoment(dateUtc, mapa, calculoNatal = null, mansaoEsperada = null) {
    const { raw } = getMomentChart(dateUtc, mapa);
    const luaLon = raw.planets.Lua.lon;
    const mIdx = Math.floor(luaLon / MANSION_SPAN);
    const mansaoReal = LUNAR_MANSIONS_FULL[mIdx] || LUNAR_MANSIONS_FULL[0];
    const aval = evaluateMansionWindow(dateUtc, mapa, calculoNatal, mansaoReal);

    const numEsperado = mansaoEsperada && mansaoEsperada !== "auto"
        ? Math.max(1, Math.min(28, Number(mansaoEsperada)))
        : null;
    const mansaoAlvoObj = numEsperado ? LUNAR_MANSIONS_FULL[numEsperado - 1] : null;
    const coincideMansao = !numEsperado || numEsperado === mansaoReal.numero;

    const alertas = [...(aval.alertas || [])];
    let scoreFinal = aval.score;
    let aptoFinal = aval.aptoTalisma;
    let statusFinal = aval.statusLabel;

    if (!coincideMansao && mansaoAlvoObj) {
        alertas.unshift(
            `Mansão divergente: neste horário a Lua ocupa a Mansão #${mansaoReal.numero} ${mansaoReal.nome} (${mansaoReal.faixaTropical}), e não a Mansão #${mansaoAlvoObj.numero} ${mansaoAlvoObj.nome} (${mansaoAlvoObj.faixaTropical}).`
        );
        aptoFinal = false;
        scoreFinal = Math.min(35, scoreFinal);
        statusFinal = "✕ Mansão Diferente da Escolhida";
    } else if (!aptoFinal && scoreFinal < 55) {
        statusFinal = "✕ Não Qualificado para Talismã";
    }

    return {
        ...aval,
        score: scoreFinal,
        aptoTalisma: aptoFinal,
        statusLabel: statusFinal,
        alertas,
        coincideMansao,
        mansaoEsperada: mansaoAlvoObj ? `#${mansaoAlvoObj.numero} ${mansaoAlvoObj.nome}` : null
    };
}

function getCurrentLunarMansionStatus(mapa, calculoNatal = null, refDate = new Date()) {
    const { raw, parts } = getMomentChart(refDate, mapa);
    const luaLon = raw.planets.Lua.lon;
    const mIdx = Math.floor(luaLon / MANSION_SPAN);
    const mansao = LUNAR_MANSIONS_FULL[mIdx] || LUNAR_MANSIONS_FULL[0];
    const aval = evaluateMansionWindow(refDate, mapa, calculoNatal, mansao);

    return {
        agoraLocal: `${parts.dataNascimento} ${parts.horaNascimento.slice(0, 5)}`,
        mansao,
        avaliacao: aval,
        horasRestantes: aval.horasRestantes,
        proximaMansao: LUNAR_MANSIONS_FULL[(mIdx + 1) % 28]
    };
}

function getMansoesCatalogAndNow(mapa, calculoNatal = null) {
    return {
        agora: getCurrentLunarMansionStatus(mapa, calculoNatal, new Date()),
        mansoes: LUNAR_MANSIONS_FULL
    };
}

/* Comparador de qualidade: prioriza ✓ Apto para Talismã, depois maior score, depois menos alertas */
function compareMansionQuality(a, b) {
    const aptoDiff = (b.aptoTalisma ? 1 : 0) - (a.aptoTalisma ? 1 : 0);
    if (aptoDiff !== 0) return aptoDiff;
    if (b.score !== a.score) return b.score - a.score;
    const alDiff = (a.alertas?.length || 0) - (b.alertas?.length || 0);
    if (alDiff !== 0) return alDiff;
    return new Date(a.dataIso) - new Date(b.dataIso);
}

/* Buscador Calibrado em 2 Estágios:
   1) Localiza os blocos de passagem da Lua pela Mansão (passo rápido de 2h)
   2) Varre cada passagem em passo fino de 20 minutos para capturar ASC/MC exatos e a melhor Hora Planetária */
function searchMansionTalismanWindows(mapa, optsOrNum = 6, diasFallback = 28, calculoNatal = null) {
    const opts = typeof optsOrNum === "object" && optsOrNum !== null
        ? optsOrNum
        : { mansaoNum: optsOrNum, dias: diasFallback };

    const targetNum = Math.max(1, Math.min(28, Number(opts.mansaoNum) || 6));
    const totalDias = Math.max(7, Math.min(90, Number(opts.dias) || 28));
    const faseFiltro = opts.faseLua || "qualquer";
    const anguloFiltro = opts.angulo || "qualquer";
    const ordenarPor = opts.ordenarPor || "proximo";
    const somenteAptas = Boolean(opts.somenteAptas);
    const mansaoObj = LUNAR_MANSIONS_FULL[targetNum - 1];

    const startMs = Date.now();
    const endMs = startMs + totalDias * 24 * 3600000;

    // Estágio 1: detectar intervalos contínuos em que a Lua passa pela Mansão desejada
    const intervalos = [];
    for (let t = startMs; t <= endMs; t += 2 * 3600000) {
        const luaLonFast = getPlanetLon("Moon", Astronomy.MakeTime(new Date(t)));
        const mNum = Math.floor(luaLonFast / MANSION_SPAN) + 1;
        if (mNum !== targetNum) continue;
        const winStart = Math.max(startMs, t - 2 * 3600000);
        const winEnd = Math.min(endMs, t + 2 * 3600000);
        if (intervalos.length && winStart <= intervalos[intervalos.length - 1].end) {
            intervalos[intervalos.length - 1].end = Math.max(intervalos[intervalos.length - 1].end, winEnd);
        } else {
            intervalos.push({ start: winStart, end: winEnd });
        }
    }

    // Estágio 2: varredura fina de 20 em 20 minutos dentro de cada passagem detectada
    const candidatos = [];
    const STEP_MS = 20 * 60000;
    for (const bloco of intervalos) {
        for (let t = bloco.start; t <= bloco.end; t += STEP_MS) {
            const dt = new Date(t);
            const luaLonFast = getPlanetLon("Moon", Astronomy.MakeTime(dt));
            const mNum = Math.floor(luaLonFast / MANSION_SPAN) + 1;
            if (mNum !== targetNum) continue;

            const ev = evaluateMansionWindow(dt, mapa, calculoNatal, mansaoObj);

            if (somenteAptas && !ev.aptoTalisma) continue;
            if (ev.statusLabel === "Não Qualificado") continue;

            if (faseFiltro === "crescente" && ev.faseLua !== "Crescente") continue;
            if (faseFiltro === "minguante" && ev.faseLua !== "Minguante") continue;

            const isAsc = ev.casaLua === 1 || ev.angularidadeReal?.angulo === "ASC";
            const isMc = ev.casaLua === 10 || ev.angularidadeReal?.angulo === "MC";
            const isAngular = [1, 10, 7, 4].includes(ev.casaLua) || Boolean(ev.angularidadeReal);

            if (anguloFiltro === "asc" && !isAsc) continue;
            if (anguloFiltro === "mc" && !isMc) continue;
            if (anguloFiltro === "angular" && !isAngular) continue;
            if (anguloFiltro === "qualquer" && ![1, 10, 11, 5, 7, 4, 2].includes(ev.casaLua) && !ev.angularidadeReal) continue;

            candidatos.push(ev);
        }
    }

    // Deduplicação inteligente em blocos de 4h: sempre preserva o melhor minuto do bloco
    const candidatosPorQualidade = [...candidatos].sort(compareMansionQuality);
    const dedup = [];
    for (const c of candidatosPorQualidade) {
        const ms = new Date(c.dataIso).getTime();
        const clash = dedup.some((x) => Math.abs(new Date(x.dataIso).getTime() - ms) < 4 * 3600000);
        if (!clash) dedup.push(c);
    }

    if (ordenarPor === "qualidade") {
        dedup.sort(compareMansionQuality);
    } else {
        dedup.sort((a, b) => new Date(a.dataIso) - new Date(b.dataIso));
    }

    return dedup.slice(0, 18);
}


/* ==========================================================================
   REGRAS ELETIVAS DE AL-ʿIMRĀNĪ (KITĀB AL-IKHTIYĀRĀT) & PROTOCOLO DE THĀBIT IBN QURRA (DE IMAGINIBUS)
   ========================================================================== */
const AL_IMRANI_ELECTION_RULES = {
    negocios: "Al-ʿImrānī (De Electionibus): fortifique o Ascendente, a Casa 2 e a Casa 10; evite que o regente da 2ª esteja retrógrado ou em casa cadente.",
    casamento: "Al-ʿImrānī: assegure harmonia entre o Senhor da 1ª e o Senhor da 7ª com Vênus direta e livre de combustão; a Lua crescente em signo fixo favorece durabilidade.",
    viagens: "Al-ʿImrānī: fortaleça o regente da 9ª (ou 3ª em trajetos curtos) e a Lua rápida, mantendo Marte afastado dos ângulos para evitar imprevistos no percurso.",
    estudos: "Al-ʿImrānī: posicione Mercúrio direto e bem dignificado com apoio de Júpiter sobre a Casa 9 ou Casa 3, livre de combustão.",
    saude: "Al-ʿImrānī: evite a Lua no signo correspondente ao órgão tratado e mantenha o Senhor da 1ª livre de aflições de Marte ou Saturno.",
    imoveis: "Al-ʿImrānī: firme a Casa 4 em signo fixo com seu regente forte e a Lua em aspecto harmônico a Saturno ou Vênus para estabilidade patrimonial.",
    carreira: "Al-ʿImrānī: eleve o Senhor da 10ª ao Meio do Céu ou em recepção com o Sol/Júpiter, garantindo boa acolhida diante de autoridades.",
    justica: "Al-ʿImrānī: o Senhor da 1ª deve superar em dignidade o Senhor da 7ª e receber aspecto aplicativo benéfico do Senhor da 10ª (juiz)."
};

const THABIT_DE_IMAGINIBUS_PROTOCOL = {
    fonte: "Thābit ibn Qurra (c. 836–901) — De Imaginibus (Liber Imaginum Astronomicarum)",
    principios: [
        "1. Angularidade Efetiva: o planeta significador deve ocupar o Ascendente ou o Meio do Céu (em Alcabitius com regra dos 5°), nunca as Casas 6, 8 ou 12.",
        "2. Dignidade Essencial: o astro precisa estar em Domicílio ou Exaltação, em movimento direto e livre de combustão.",
        "3. Pureza Lunar: a Lua deve estar em curso, fora da Via Combusta e de Graus de Poço (al-Ḥufar), aplicando aspecto harmônico ao planeta alvo.",
        "4. Afastamento de Maléficos: Saturno e Marte não devem ocupar os ângulos nem afligir a Lua ou o regente do Ascendente.",
        "5. Concordância Temporal: a gravação e consagração ocorrem no Dia e na Hora Planetária do astro escolhido, com imagem e metal correspondentes."
    ]
};

function getTalismanRitualSheet(planeta = "Vênus") {
    const p = CORRESPONDENCIAS_AL_MUNASABAT[planeta] ? planeta : "Vênus";
    return {
        planeta: p,
        correspondencias: CORRESPONDENCIAS_AL_MUNASABAT[p],
        kamea: KAMEAS?.[p] || null,
        estrelasBehenianas: BEHENIAN_STARS || [],
        mansoes: LUNAR_MANSIONS_FULL,
        protocoloThabit: THABIT_DE_IMAGINIBUS_PROTOCOL
    };
}

/* Regra de Al-Kindī & Picatrix: Elegibilidade do Emissor Natal para Talismã Permanente */
function evaluateNatalTalismanEligibility(emitter) {
    const planet = emitter?.planet || emitter?.nomePlaneta || emitter?.nome || "";
    const isMalefic = ["Marte", "Saturno"].includes(planet);
    const isDebilitated = Number(emitter?.dignityScore ?? emitter?.essentialScore ?? 0) < 0;
    const isRetro = Boolean(emitter?.isRetrograde ?? emitter?.retrograde);
    const isCombust = Boolean(emitter?.isCombust) || (String(emitter?.solarCondition || "") === "Combusto");
    const inChariot = Boolean(emitter?.inChariot) || String(emitter?.solarCondition || "").includes("em sua carruagem");

    if (isMalefic || isDebilitated || isRetro || (isCombust && !inChariot)) {
        const motivos = [];
        if (isMalefic) motivos.push("ser um maléfico natural");
        if (isRetro) motivos.push("estar retrógrado");
        if (isCombust && !inChariot) motivos.push("estar combusto fora de sua carruagem");
        if (isDebilitated) motivos.push("estar em debilidade essencial (exílio/queda)");
        const mNum = emitter?.mansionNumber || emitter?.mansaoNum || "correspondente";
        return {
            allowPermanentTalisman: false,
            mode: "Eleição Periódica Lunar (Sem Talismã Permanente)",
            warning: sanitizeTextSafe(`Por ${motivos.join(", ")} no mapa natal, a tradição (Picatrix / Al-Kindī) bloqueia a confecção de talismãs permanentes sob ${planet}. Para uso prático cotidiano, utilize apenas eleições periódicas quando a Lua Crescente bem aspectada (fora da Via Combusta, fora de Graus de Poço e não Fora de Curso) transitar pela ${mNum}ª Mansão.`)
        };
    }
    return {
        allowPermanentTalisman: true,
        mode: "Talismã de Ressonância Natal & Eleição Periódica",
        warning: null
    };
}

module.exports = {
    OBJECTIVES_CONFIG,
    AL_IMRANI_ELECTION_RULES,
    THABIT_DE_IMAGINIBUS_PROTOCOL,
    LUNAR_MANSIONS_FULL,
    isPitDegree,
    isViaCombusta,
    evaluateNatalTalismanEligibility,
    auditElectionMoment,
    searchTopElectionsExtra,
    validatePlanetaryTalismanMoment,
    validateMansionTalismanMoment,
    searchMansionTalismanWindows,
    getCurrentLunarMansionStatus,
    getMansoesCatalogAndNow,
    getTalismanRitualSheet
};