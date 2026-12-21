# ✦ Pégasus — Documentação de Contexto e Apresentação do Projeto

**Projeto:** Pégasus — Plataforma Web de Astrologia Árabe & Medieval (*ʿIlm Aḥkām al-Nujūm*)  
**Autor / Desenvolvedor:** Leonardo Igor Araujo de Souza  
**Repositório:** `https://github.com/leosport1912sfc/pegasus-astro`  
**Escopo Doutrinário:** Tradição Clássica (Helenística, Persa, Árabe e Medieval Europeia)

---

## 1. Apresentação e Justificativa

### 1.1 Contexto e Problema
A astrologia árabe e medieval (*ʿIlm Aḥkām al-Nujūm* — a Ciência dos Juízos das Estrelas) possui um corpo técnico rigoroso, estruturado em tratados de referência entre os séculos II e XIII. Apesar dessa riqueza histórica e matemática, estudiosos e praticantes enfrentam hoje três barreiras práticas:

1. **Fragmentação de ferramentas:** softwares tradicionais costumam ser exclusivamente desktop, com interfaces densas e pouco acessíveis em dispositivos modernos, ou focam apenas na astrologia psicológica moderna (excluindo dignidades essenciais clássicas, lotes árabes com inversão de seita, Alcabitius Semi-Arco, Firdaria, Profecções, Mansões Lunares e regras eletivas/horárias).
2. **Distância entre cálculo e interpretação:** muitas ferramentas exibem listas de longitudes e tabelas numéricas sem traduzir como as regras clássicas (*tartīb al-ḥukm*, matriz Essencial × Acidental, Regra da Repetição) convergem em uma leitura clara e utilizável.
3. **Inconsistência doutrinária:** aplicações genéricas frequentemente misturam fórmulas de épocas e tradições distintas sem transparência sobre os parâmetros adotados.

### 1.2 Justificativa e Proposta de Valor
O **Pégasus** foi concebido para unir **rigor astronômico e fidelidade histórica** a uma **experiência editorial didática e moderna** na web. A aplicação centraliza, sob uma **base de cálculos única**, os quatro grandes pilares da tradição árabe-medieval:

* **Astrologia Natal (*Mawālīd*)**
* **Astrologia Preditiva (*Taḥāwīl*)**
* **Astrologia Eletiva e Talismânica (*al-Ikhtiyārāt* e *al-Ṭilasmāt*)**
* **Astrologia Horária (*al-Masāʾil*)**

Com redação estruturada em **três camadas progressivas** — apoiada por matrizes contextuais por domínio e controle anti-repetição (`engine/contextual-matrices.js`) —, o Pégasus atende simultaneamente ao **leitor iniciante** — que precisa compreender o significado real da carta sem barreiras de jargão ou frases mecânicas — e ao **estudioso avançado** — que exige precisão esférica, verificação de dignidades, fórmulas explícitas e rastreabilidade nas fontes clássicas.

---

## 2. Funcionalidades por Módulo

### 2.1 Mapa Natal Completo (*Mawālīd*) e Relatório Editorial PDF
* **Visualização Celeste:** Roda astrológica SVG de Signos Inteiros gerada dinamicamente (com suporte a tema claro e escuro), gráfico horizontal do *Almuten Figuris* e escala visual de força planetária.
* **Motor Textual Contextual (`contextual-matrices.js`):**
  * **Matrizes 12×12 por Domínio:** delineações específicas para o Regente da Casa X atuando na Casa Y dentro do tema analisado (*Relacionamentos*, *Carreira*, *Lar/Raízes*, *Identidade*, *Finanças* e *Geral*), em português contemporâneo e direto, sem suposições externas ao escopo astrológico.
  * **Matriz dos 21 Pares Planetários Clássicos:** interpretações específicas para Conjunção, Aspectos Harmônicos e Aspectos Tensos entre cada par de planetas (usadas nos Aspectos do Cap. 6, nas reuniões planetárias do Cap. 5 e nos Trânsitos dos 12 Meses).
  * **Memória de Renderização (`ProseLedger`):** evita repetir a mesma descrição longa de dignidade em capítulos subsequentes (alternando entre formatos completo, compacto e curto) e rotaciona conectores de forma determinística.
* **Estrutura em 12 Capítulos + Bibliografia:**
  * *Introdução & Visão do Céu:* parâmetros técnicos, Temperamento (*al-Mizāj*), principais aspectos e Tríade Pessoal (ASC, Sol e Lua).
  * *Capítulo 1 (Pilares Estruturais):* Ângulos-chave, Sizígia Pré-Natal (SAN), Seita, Lote da Fortuna, Almuten Figuris (matriz dos 5 lugares hilegíacos + *al-ʿIlāj*), **Cadeia de Dispositores (*Dispositor Tree*)**, **Doriforia (Escolta Solar e Lunar)**, Hora Planetária Natal, Qualidades e Elementos.
  * *Capítulos 2 a 4 (Os 7 Planetas & Nodos):* leitura em 3 camadas com **Matriz Essencial × Acidental (Alcabitius)**, cadeia de apoio pelo dispositor e ficha técnica clássica.
  * *Capítulo 5 (12 Casas, Estrelas e Partes):* tabela de dignidades (`Casa SI / Alc.`), **Condições da Figura (*al-Aḥwāl*)** com *Hayz*, Graus Poços (*al-Ḥufar*), Rejeição Mútua (*al-Waḥsha*) e **Bonificação/Maltrato (*al-Suʿūd wa-l-Nuḥūs*: cerco e superação destra)**; delineação das 12 Casas com síntese específica para múltiplos planetas ocupantes; Estrelas Fixas com precessão calculada para o ano de nascimento; Partes Árabes unificadas; e síntese geral de propósito.
  * *Capítulo 6 (Aspectos & Recepção):* aspectos ptolemaicos por mediedade, recepção mútua/unilateral (*al-Qabūl*), Translação e Coleção de Luz e tabela de contrastes planetários.
  * *Capítulo 7 (Relacionamentos, Carreira e Raízes):* síntese temática integrada com matrizes contextuais 12×12 e **Triplicidades de Doroteu para Casa 4 (Lar/Patrimônio) e Casa 9 (Estudos/Viagens)**.
  * *Capítulo 8 (Corpo Físico e Saúde):* Fisionomia, eixos de saúde e recomendações pelo temperamento.
  * *Capítulo 9 (Mansões Lunares, Talismãs e Duodécimas):*
    * **Mansão Lunar Natal (Significador Primário)** ilustrada com faixa tropical, anjo e *Saʿd/Naḥs*.
    * **Quadro dos Emissores Físicos (*De Radiis* · Al-Kindī):** avalia estritamente corpos planetários reais segundo 5 critérios objetivos — **Lua (Significador Primário)**, **Regente do Ascendente**, **Planetas nos Ângulos (Casas 1, 10, 7 e 4)**, **Sol (se for Hyleg no mapa)** e **Almuten do mapa (se estiver angular)** — com detecção automática de **transição de cúspide (`≤ 30'`)** e conjunções com estrelas fixas.
    * **Talismãs de Ressonância Natal & Eleições Periódicas (*Picatrix*):** seleção automática das 2 melhores mansões benéficas de ressonância natal (excluindo maléficos para fins de harmonia), com finalidade, imagem/material, fumigação, anjo e uso mensal sem talismã físico.
    * **Eleições Financeiras pelo Senhor da Parte da Fortuna (*Ṣāḥib al-Sahm*):** ativação do dispositor em sua mansão natal, transferência de luz à Parte da Fortuna (conjunção e sextil/trígono), integração com o regente da 2ª Casa e tabela de regras de qualidade lunar (Al-Khayyāṭ / Sahl).
    * **Checklist Rápido de Vetos (5 Travas Clássicas):** Sem Grau de Poço, Sem Via Combusta, Sem Lua Fora de Curso, Separar Maléficos e Consagração em Dia/Hora Planetária.
    * **Daemon (*Natureza Perfeita*)** e **Duodécimas Partes (*al-Ithnā ʿAshariyyāt*)**.
  * *Capítulos 10 a 12:* Firdaria completa (ciclos de 75 anos), Retornos de Saturno/Júpiter, Profecções, Revolução Solar, Direções Primárias, calendário de 12 meses e síntese final.
* **Personalização & Exportação:** Filtros salvos por mapa, **Modo Editor (CMS)** com persistência em `db/cms.json`, e **PDF Modular** paginado via **Paged.js** (`?sections=...`).

### 2.2 Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*)
* Roda Dupla SVG (*Natal × Trânsito*), Horas Planetárias locais (24h com contagem regressiva e filtro por objetivo), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), Panorama das 6 Áreas da Vida, Trânsitos Pessoais priorizados (aplicativo vs. separativo), Graus Nobres (*Sharaf*), Estrelas Fixas ativas, Cruzamentos do Vértice e painel *O Dia e a Semana pela Frente* com exportação `.ics`.
* **Calendário Anual Mundano (*Abū Maʿshar*):** 4 Ingressos Sazonais do Sol (Áries, Câncer, Libra e Capricórnio), janelas anuais de retrogradação de Mercúrio, Vênus e Marte, e fase vigente da Grande Conjunção Júpiter–Saturno.

### 2.3 Previsões Astrológicas Integradas (*Taḥāwīl*)
* **Hierarquia Visual Macro → Meso → Micro:** barra no topo que separa imediatamente o capítulo de anos (Firdaria), o tema do ano (Profecção Anual, Divisor e Revolução Solar) e os gatilhos do mês.
* **4 Sub-abas Sem Duplicação:**
  1. *Visão Geral & Síntese:* convergência pela Regra da Repetição, Selos de Testemunho, sobreposições da Revolução Solar, calendário de Eclipses/Lunações e exportação de **Boletim Preditivo em PDF** (com Capa Editorial, Paged.js, tema Claro/Escuro e diagrama natal no padrão do PDF Natal).
  2. *Anual & Mensal:* Profecção Anual e Mensal, Revolução Solar, **Revolução Lunar Mensal (*al-Taḥwīl al-Shahrī*)** com Roda Dupla e navegação entre ciclos, calendário de 12 meses filtrável e visão temática (Lentos vs. Rápidos).
  3. *Grandes Ciclos:* **Firdaria** com seletor de Nodos Noturnos (**Abū Maʿshar** × **Bonatti**), Liberação Zodiacal (Espírito e Fortuna · Níveis 1–3) e Retornos de Saturno e Júpiter.
  4. *Direções & Lotes:* Direções Primárias esféricas (OA/OD/RA), Divisor (*al-Qāsim*), Profecções Múltiplas (ASC, Fortuna, Espírito e Casamento) e módulos de Previsões Avançadas (Decênios, Termos/Triplicidades e Funil Amor & Lotes).

### 2.4 Eleições Astrológicas & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*)
* **Eleições:** 16 propósitos clássicos (Sahl ibn Bishr / Doroteu), Auditor Semáforo (10 regras), Eleições Planetárias, 35 Estrelas Fixas e Ponto do Destino (Vértice), com Roda Dupla e exportação `.ics`.
* **Talismãs:** Talismãs Planetários com Quadrados Mágicos (*al-Wafq / Kameas*) e correspondências (*al-Munāsabāt*), 15 Estrelas Behenianas (*Picatrix*) e sub-aba dedicada às **28 Mansões Lunares** (varredura fina de 20 em 20 min, bloqueio rigoroso de Casas 6/8/12 em Alcabitius, Prece Dinâmica e alerta contextual diferenciado entre eleição comum e consagração talismânica).

### 2.5 Relacionamentos & Teste de Vínculo (*al-Muwāfaqa*)
* **Direções no Tempo para Romance (1 Mapa ou Comparativo A × B):** as 5 técnicas clássicas completas (Profecção Anual/Mensal dos 3 Lotes, Profecção Cruzada da Casa 7 de Valens, *Tasyīr* dos Lotes por Ascensão Oblíqua, Liberação Zodiacal de Eros L1–L3 e Revolução Solar sobre Lotes Profectados).
* **Radar de Encontros & Promessa Natal:** Casa 7, Almutem do Descendente, Triplicidade da Casa 7, 6 Lotes Relacionais, Dodecatemórias, Antiscia e Radar 12 Meses em SVG.
* **Teste de Vínculo (*al-Muwāfaqa*) & Dossiê PDF:** Termômetro 0–100% com **barra visual empilhada dos 5 pilares**, Ressonância Estrutural, Sobreposições Ocultas (12x, 13x, Antiscia), *Encontros na História* e *Calendário de Convergência (Próximos 12 Meses)*. O **Dossiê de Relacionamentos em PDF** segue o mesmo padrão editorial do Mapa Natal (Capa, Paged.js, tema Claro/Escuro, cartas natais comparadas, Testemunhos do Vínculo, **Calendário de Convergência completo mês a mês** com Ingresso de Áries, Datas Exatas e Janelas de 60h, e Direções para Romance).

### 2.6 Carreira & Riqueza (*al-ʿAmal wa-l-Māl*)
* **Senhor da Ação** (Ptolomeu/Doroteu) com ranking e justificativa comparativa do vencedor, Almuten do Meio do Céu, **Doriforia (Escolta Solar & Lunar)**, Triplicidades da Casa 10 e Casa 2, 4 Lotes de Carreira/Riqueza (Fortuna, Espírito, Aquisição e Vitória), Liberação Zodiacal do Espírito e Radar 12 Meses.

### 2.7 Vitalidade & Longevidade
* Cálculo de **Hyleg** e **Alcocoden** em Alcabitius Semi-Arco (com trava de Lua combusta), Direções Primárias pelo Semi-Arco de Placidus/Alcabitius com verificação de intercepção benéfica, *Anareta*, Lotes Finais (*Pars Mortis*), Biografia Preventiva (0–90 anos com Anos Climatéricos) e Mapa Anatômico.

### 2.8 Retificação (*Namūdār*) & Diário Biográfico
* Sub-métodos clássicos de Animodar (Ptolomeu, Al-Bīrūnī e Bonatti), Estrelas Partis nos Ângulos, Engenharia Reversa por Direções Primárias (OA/OD/RA), Zoom de Precisão em Segundos (±2 min, passo de 5s) e integração direta com o **Diário Biográfico** salvo por mapa.

### 2.9 Astrologia Horária (*al-Masāʾil*), Glossário Interativo & Backup Unificado
* Julgamento de perguntas objetivas com auditoria de radicalidade (Bonatti / Sahl ibn Bishr), Roda SVG, tabela de aspectos aplicativos, leitura didática em 4 blocos e **Dinâmicas Clássicas Avançadas**: **Proibição (*al-Manʿ*)**, **Frustração (*al-Baṭl*)**, **Refranação (*al-Inṣirāf*)**, **Corte de Luz (*Abscisio Luminis*)**, **Retorno de Luz (*Reditus Luminis*)**, **Translação de Luz (*Naql al-Nūr*)** e **Coleção de Luz (*Jamʿ al-Nūr*)**.
* Salvamento de cartas horárias em histórico local, exportação individual em **PDF** e **`.json`**, **Backup/Restauração Unificado (`.json`)** e **tooltips automáticos de glossário** para 19 termos técnicos.

---

## 3. Modo de Usar (Fluxo Operacional)

### 3.1 Primeiros Passos
1. **Cadastrar ou Selecionar um Mapa:** clique em **`+ Novo`** no cabeçalho, informe nome, sexo, data, hora exata, cidade (com busca geográfica e fuso automático) e salve.
2. **Alternar Mapas:** use o seletor no canto superior esquerdo para trocar entre natividades; filtros de exibição e eventos do Diário Biográfico ficam vinculados a cada mapa.
3. **Manual & Glossário:** clique em **`📖 Manual`** a qualquer momento para consultar fórmulas e o guia operacional, ou passe o mouse sobre termos sublinhados pontilhados para ler definições rápidas.

### 3.2 Fluxo de Leitura Recomendado
* **Leitura Natal:** abra **Mapa Natal Completo** e siga a ordem clássica (*Seita → Temperamento → Almuten, Cadeia de Dispositores & Doriforia → Tríade → Dignidades SI/Alc. → 12 Casas → Aspectos & Recepção → Relacionamentos, Carreira e Raízes → Mansões Lunares, Talismãs & Duodécimas*). Para exportar, use **`Exportar PDF`** ou **`💾 Backup → PDF Modular`**.
* **Acompanhamento Diário:** abra **Céu de Hoje** para conferir a Hora Planetária ativa, a Mansão Lunar, as 6 Áreas da Vida e o **Calendário Anual Mundano**; clique em **`📅 Dia & Semana`** para exportar eventos em `.ics`.
* **Planejamento Temporal:** em **Previsões**, leia primeiro a barra **Macro → Meso → Micro** na sub-aba *Visão Geral & Síntese*, depois aprofunde em *Anual & Mensal* (RS, Revolução Lunar e 12 Meses), *Grandes Ciclos* (Firdaria/ZR) e *Direções & Lotes*.
* **Escolha de Datas e Talismãs:** use **Eleições Astrológicas** para ações cotidianas e **Talismãs** (incluindo *28 Mansões Lunares*) para momentos de rigor talismânico.
* **Perguntas Pontuais:** clique em **`⏳ Horária`**, escreva uma pergunta objetiva, escolha o tema e clique em **`⚖ Julgar Carta Horária`**; salve ou exporte em PDF/JSON.
* **Proteção de Dados:** use **`💾 Backup → Exportar Backup (.json)`** periodicamente para guardar todos os mapas, eventos biográficos e cartas horárias em um único arquivo.

---

## 4. Tecnologias e Arquitetura

| Camada | Tecnologias e Responsabilidades |
| :--- | :--- |
| **Runtime & Servidor** | **Node.js (18+)** + **Express 4** (`server.js` e rotas modulares em `routes/`) |
| **Motor Astronômico** | **`astronomy-engine`** (efemérides geocêntricas tropicais, velocidades diárias, fases, eclipses e cálculos solares/lunares) |
| **Motor Textual** | **`engine/contextual-matrices.js`** + **`engine/natal-prose.js`** (matrizes 12×12 por domínio, 21 pares planetários, `ProseLedger` e Cap. 9 por Emissores Físicos) |
| **Upload & Mídia** | **`multer`**, acervo local de ilustrações das 28 Mansões e capas de capítulos (`public/images/`) |
| **Interface (Frontend)** | **HTML5**, **CSS3** (variáveis de tema Dark/Light com cabeçalho estável), **JavaScript ES6 modular** |
| **Gráficos & Impressão** | **SVG dinâmico** (`public/js/chart-wheel.js` para Rodas Simples e Rodas Duplas) + **Paged.js** para paginação A4 editorial unificada nos 3 PDFs |
| **Persistência & Deploy** | JSON local (`db/data/mapas.json`, `db/cms.json`, `db/retificacao.json`) + ponte stateless via **`localStorage`** (`public/js/local-storage-bridge.js`) e `AsyncLocalStorage` para **Vercel** |
| **Qualidade & Auditoria** | Script automatizado `scripts/audit-engine.js` (`npm run audit`) que valida consistência de cálculos em cartas diurnas e noturnas |

---

## 5. Técnicas, Cálculos e Recursos Matemáticos

### 5.1 Base Astronômica e Sistema de Casas (Abordagem Dupla)
* **Zodíaco:** Tropical geocêntrico (`0°00'` Áries no equinócio vernal), 7 planetas clássicos (*Sol, Lua, Mercúrio, Vênus, Marte, Júpiter, Saturno*) e Nodos Lunares Médios (*Mean Nodes*).
* **Signos Inteiros (*Whole Sign*):** adotado para regências de casas, temas natais, profecções e leitura da Roda SVG.
* **Alcabitius Semi-Arco + Regra dos 5°:** cálculo trigonométrico real das cúspides intermediárias dividindo em terços os semi-arcos diurno e noturno do Ascendente na esfera equatorial (`calcAlcabitiusCusps`). Planetas a `≤ 5°` antes da cúspide seguinte são promovidos à casa seguinte (*regra dos 5°*). Aplicado à força acidental no Mapa Natal (`Casa SI / Alc.`), às casas hilegíacas e Alcocoden em Vitalidade, e à validação de Eleições e Talismãs (bloqueando Casas 6, 8 e 12 em talismãs).

### 5.2 Dignidades, Condições, Aspectos e Emissores Físicos
* **Dignidades Essenciais:** Domicílio (`+5`), Exaltação (`+4`), Triplicidade de Doroteu (`+3` regente da seita / `+2` participante), Termos Egípcios (`+2`), Faces Caldeias (`+1`), Exílio (`−5`), Queda (`−4`).
* **Aspectos e Mediedades (*Moiety*):** 5 aspectos ptolomaicos (0°, 60°, 90°, 120°, 180°); orbe calculado pela soma das mediedades (*Sol 7,5° · Lua 6,0° · Saturno/Júpiter 4,5° · Marte 4,0° · Vênus/Mercúrio 3,5°*) com detecção de aplicação/separação pela velocidade real diária.
* **Condições Solares:** Cazimi `≤ 17'`, Combusto `≤ 8°30'` (Lua `≤ 12°`), Sob os Raios `≤ 15°` (Lua `≤ 17°`), com verificação de proteção *em sua carruagem* (Domicílio/Exaltação).
* **Emissores Físicos nas Mansões Lunares (*Al-Kindī / De Radiis*):** considera estritamente corpos celestes com massa e luz (Lua, Regente do Ascendente, Planetas nos Ângulos, Sol se Hyleg e Almuten se angular), aplicando a regra de transição de cúspide (`≤ 30'` para planetas diretos) e distinguindo o uso eletivo do uso talismânico para maléficos.
* **Bonificação e Maltrato (*al-Suʿūd wa-l-Nuḥūs*):** detecção de cerco (*besieging*) e superação (*overcoming*) por quadratura destra (10º signo a partir do planeta).
* **Doriforia (*Doryphory*):** avaliação de planetas orientais escoltando o Sol (15°–120° antes do Sol) e ocidentais escoltando a Lua (5°–120° após a Lua), livres de combustão e em boa casa/dignidade.

### 5.3 Tabela Unificada de Lotes Árabes (*al-Sihām*)

| Lote | Fórmula Diurna (Sol acima) | Fórmula Noturna (Sol abaixo) | Inversão |
| :--- | :--- | :--- | :--- |
| **Fortuna** (*Sahm al-Saʿāda*) | `ASC + Lua − Sol` | `ASC + Sol − Lua` | Sim |
| **Espírito** (*Sahm al-Ghayb*) | `ASC + Sol − Lua` | `ASC + Lua − Sol` | Sim |
| **Aquisição / Substância** (*Sahm al-Māl*) | `ASC + Cúsp. II − Reg. C2` | `ASC + Cúsp. II − Reg. C2` | Não |
| **Vitória** (*Sahm al-Ghalaba*) | `ASC + Júpiter − Espírito` | `ASC + Espírito − Júpiter` | Sim |
| **Eros** (*Sahm al-ʿIshq*) | `ASC + Vênus − Espírito` | `ASC + Espírito − Vênus` | Sim |
| **Amor e Prazer** (*Abū Maʿshar*) | `ASC + Espírito − Fortuna` | `ASC + Fortuna − Espírito` | Sim |
| **Casamento (Árabe)** | `ASC + DSC − Vênus` | `ASC + DSC − Vênus` | Não |
| **Casamento (Valens · Livro II)** | `ASC + Vênus − Júpiter` | `ASC + Júpiter − Vênus` | Sim |
| **Casamento (Homens · Hermes)** | `ASC + Vênus − Saturno` | `ASC + Vênus − Saturno` | Não |
| **Casamento (Mulheres · Hermes)** | `ASC + Saturno − Vênus` | `ASC + Saturno − Vênus` | Não |
| **União/Encontro** (*Abū Maʿshar*) | `ASC + Vênus − Sol` | `ASC + Sol − Vênus` | Sim |
| **Facilidade no Casamento** (*Abū Maʿshar*) | `ASC + Lua − Vênus` | `ASC + Lua − Vênus` | Não |
| **Lote da Morte** (*Pars Mortis*) | `Saturno + Cúsp. VIII − Lua` | `Saturno + Cúsp. VIII − Lua` | Não |

### 5.4 Direções Primárias, Ciclos Preditivos e Retificação
* **Direções Primárias (*Tasyīr*):** projeção esférica utilizando **Ascensão Oblíqua (OA)** para Ascendente e Lotes, **Descensão Oblíqua (OD)** para Descendente, **Ascensão Reta (RA)** para Meio do Céu/IC e **Semi-Arco de Placidus/Alcabitius** para contatos vitais e afetivos, convertidos em tempo pela **Chave de Naibod** (`0,985647°/ano`).
* **Firdaria (*Fardārāt*):** ciclo completo de 75 anos com subperíodos em ordem caldeia e seletor para a posição dos Nodos em cartas noturnas (**Abū Maʿshar** ao final vs. **Guido Bonatti** após Marte).
* **Revoluções Solar e Lunar:** busca iterativa por bisseção até o instante exato de retorno do Sol (*Taḥwīl al-Sana*) e da Lua (*al-Taḥwīl al-Shahrī*) à longitude natal.
* **Liberação Zodiacal (*Zodiacal Releasing*):** Níveis 1, 2 e 3 com anos menores planetários, detecção de Períodos de Pico angulares à Fortuna e *Afrouxamento do Vínculo (LB)*.

---

## 6. Referências Bibliográficas (Fontes Primárias)

1. **AL-BĪRŪNĪ, Abū Rayḥān.** *Kitāb al-Tafhīm li-Awāʾil Ṣināʿat al-Tanjīm* (*The Book of Instruction in the Elements of the Art of Astrology*). Trad. R. Ramsay Wright.
2. **ABŪ MAʿSHAR al-Balkhī.** *Kitāb al-Mudkhal al-Kabīr ilā ʿIlm Aḥkām al-Nujūm* (*The Great Introduction to Astrology*), *Kitāb Taḥāwīl Sinī al-Mawālīd* (*On Solar Revolutions*) e *Kitāb al-Qirānāt* (*De Magnis Coniunctionibus*).
3. **AL-KINDĪ, Yaʿqūb ibn Isḥāq.** *De Radiis* (Teoria Física dos Raios Celestes e Ressonância Astral).
4. **AL-QABĪṢĪ (Alcabitius).** *Kitāb al-Mudkhal ilā Ṣināʿat Aḥkām al-Nujūm* (*Introduction to Astrology*).
5. **MĀSHĀʾALLĀH ibn Atharī.** *De Receptione* e tratados clássicos de Astrologia Horária, Natal e Mundana.
6. **SAHL IBN BISHR (Zael).** *Kitāb al-Ikhtiyārāt* (*On Elections*), *Kitāb al-Masāʾil* (*On Questions*) e *Kitāb al-Mawālīd* (*On Nativities*).
7. **AL-QURṬUBĪ, Maslama (Pseudo-Majrīṭī).** *Ghāyat al-Ḥakīm* (*Picatrix* — Livros I e IV: Mansões Lunares, Correspondências e Talismãs).
8. **DOROTEU DE SÍDON.** *Carmen Astrologicum* (Triplicidades da Vida, Natividades e Eleições).
9. **VETTIUS VALENS.** *Anthologiae* (Lotes, Liberação Zodiacal, Decênios e Método de Transferência).
10. **PTOLOMEU, Cláudio.** *Tetrabiblos* (Livros I–IV: Temperamento, Doriforia, Senhor da Ação, Direções e Animodar).
11. **IBN EZRA, Abraham.** *Sefer ha-Moladot* (*Livro das Natividades*) e *Sefer Reshit Hokhmah* (*O Princípio da Sabedoria* — Almuten Figuris).
12. **BONATTI, Guido.** *Liber Astronomiae* (*De Astronomia Tractatus X*: Considerações Horárias, Impedimentos, Firdaria e Natividades).