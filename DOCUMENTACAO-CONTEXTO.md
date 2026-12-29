# ✦ Pégasus — Documentação de Contexto e Apresentação do Projeto

**Projeto:** Pégasus — Plataforma Web e App Android de Astrologia Árabe & Medieval (*ʿIlm Aḥkām al-Nujūm*)  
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
O **Pégasus** foi concebido para unir **rigor astronômico e fidelidade histórica** a uma **experiência editorial didática e moderna** tanto no desktop quanto no celular (via *Mobile App Shell* inspirado no Canopy e empacotamento Android via **Capacitor**). A aplicação centraliza, sob uma **base de cálculos única**, os quatro grandes pilares da tradição árabe-medieval:

* **Astrologia Natal (*Mawālīd*)**
* **Astrologia Preditiva (*Taḥāwīl*)**
* **Astrologia Eletiva e Talismânica (*al-Ikhtiyārāt* e *al-Ṭilasmāt*)**
* **Astrologia Horária (*al-Masāʾil*)**

---

## 2. Funcionalidades por Módulo

### 2.1 Mapa Natal Completo (*Mawālīd*) e Relatório Editorial PDF
* **Visualização Celeste & Desktop Split-Screen (`≥ 1024px`):** Layout dividido na aba Natal com coluna esquerda fixa (sem rolagem interna) mantendo visíveis a Roda SVG, 6 KPIs (*Ascendente*, *Almuten Figuris*, *Sol*, *Lua*, *Senhor do Ano* e *Lote da Fortuna*), Temperamento, Mansão Lunar e atalhos dos 12 capítulos, com alternador `◫ Roda Fixa: ON/OFF` salvo em `localStorage`, barrinha superior `sticky` com *blur*, menu dropdown **`⋯ Ferramentas ▾`** no cabeçalho desktop (*Modo Editor, Horária, Backup, Manual*), *banners* compactos (`175px`), `loading="lazy"` e *Skeleton Loader* animado.
* **Motor Textual Contextual & Sanitização (`contextual-matrices.js`, `texts.js`, `natal-prose.js`):**
  * **Matrizes 12×12 por Domínio**, **21 Pares Planetários Clássicos** e **Expansão Árabe-Medieval:** memória de renderização (`ProseLedger`), `HOUSE_SYNONYMS` rotativos nos Caps. 5, 6 e 10, critérios casa a casa de **Abū Bakr al-Khaṣībī** (Cap. 5), **Julgamento dos Pais** de **ʿUmar al-Ṭabarī** (*Sahm al-Ab* e *Sahm al-Umm*, Cap. 7), 4 variações rotativas nos 12 Meses, prosa livre de chavões modernos e validação automatizada via `scripts/audit-text.js`.
  * **Condições Solares Refinadas (`traditional.js`):** distingue **Cazimi** e **Em Sua Carruagem (*In Curru Suo*)** como testemunhos positivos (`✓` em `fortunas`), separando o ofuscamento solar (**Combusto / Sob os Raios**) da revisão de **Retrógrado**.
  * **Partes Árabes (*al-Sihām*):** catálogo oficial `ARABIC_LOTS_CATALOG` exibindo os nomes técnicos *Sahm* na Coluna 1 e avaliando cada lote pela matriz tradicional de dois eixos (**1º Regente vê a Parte → 2º Parte vê o Ascendente**).
  * **Estrelas Fixas, Mansões Lunares & Trilhas Vocacionais:** integração direta de **Conjunções Partís com Estrelas Fixas (`≤ 1°`)** nos Caps. 2–5 (`buildPartileStarComplement`), **Mansão Lunar Natal dos Emissores Físicos (*Al-Kindī*)** nos Caps. 2–4 (`buildPhysicalEmitterMansionComplement`), **Matriz das 8 Trilhas Vocacionais Especializadas** no Cap. 7 e na aba Carreira (`detectSpecializedVocationalTracks`), síntese fluida de esfera de atuação (`buildFixedStarInfluence`), `formatMansionPurpose` validado nas 28 Mansões, arredondamento sexagesimal exato nas cúspides e sincronização automática de `calculo.mansaoLunar` com a transição de cúspide (`≤ 30'`).
* **Estrutura em 12 Capítulos + Bibliografia:**
  * *Introdução & Visão do Céu* → *Cap. 1 (Pilares Estruturais, Cadeia de Dispositores & Doriforia)* → *Caps. 2–4 (7 Planetas & Nodos)* → *Cap. 5 (12 Casas, Dignidades SI/Alc., Estrelas Fixas & Partes Árabes)* → *Cap. 6 (Aspectos por Jirm · Al-Bīrūnī §492, Recepção & Translação/Coleção de Luz)* → *Cap. 7 (Relacionamentos, Carreira & Raízes com Triplicidades C.4/C.9)* → *Cap. 8 (Corpo Físico & Saúde)* → *Cap. 9 (Mansões Lunares pelos 5 Emissores Físicos de Al-Kindī, Talismãs de Ressonância, Ṣāḥib al-Sahm, 5 Vetos, Daemon & Duodécimas)* → *Caps. 10–12 (Firdaria, Retornos, Profecções, RS, Direções, 12 Meses e Conclusão)*.
* **Personalização, Backup no Gerenciador & Construtor de PDF Modular:** Filtros salvos por mapa, **Modo Editor (CMS)** em `db/cms.json`, botões **Exportar / Importar Backup (`.json`)** diretamente no **Gerenciador de Mapas** (`gerenciador-mapas.js`, incluindo mapas, Diário Biográfico, eventos de Retificação e cartas horárias), guias didáticos recolhíveis em **100% das 9 abas** (`guias-abas.js`), **Construtor de PDF Modular** conectado à rota `POST /api/pdf-modular/config` (checkboxes para *Capa, Carta Natal, Firdaria, Profecções, Revolução Solar, Revolução Lunar, Estrelas Fixas e Relacionamentos*), `Força Total (Ess. · Acid.)`, glifos `Noto Sans Symbols 2`, **suporte aos 5 Temas Celestes Estrelados em todos os geradores de PDF** (Mapa Natal, Boletim Preditivo, Relacionamentos e Módulos), sanitização DOM global (`sanitizePegasusContainer`) e **Exportação PDF de Módulo** com capa editorial e tabelas protegidas contra quebras.

### 2.2 Experiência Mobile Estilo App & Empacotamento Android (`Capacitor`)
* **Canopy Mobile Shell (`mobile-canopy-ui.js` & `polish.css`):** ativo exclusivamente em telas `≤ 820px` (desktop `≥ 821px` 100% inalterado), com **Top App Bar** compacta (respeitando `env(safe-area-inset-top)`), botão em pílula **`⊞ Cartões`**, **Barra Inferior Flutuante** de 5 ícones (*Hoje*, *Carta*, *Eleições*, *Talismãs*, *Mais*), *Bottom Sheets* com alça superior (*grabber*) e proteção `overscroll-behavior-y: contain`.
* **Integração Nativa Android (`Capacitor`):**
  * **Botão/Gesto Voltar nativo:** `mobile-canopy-ui.js` escuta `Capacitor.Plugins.App.addListener("backButton")` para fechar *Bottom Sheets* e modais abertos (Manual, Horária/Backup, Novo Mapa) e retornar à aba *Carta Natal* antes de encerrar o app.
  * **Ponte Stateless de API, Modo Offline & Exportação PDF Nativa (`local-storage-bridge.js`):** detecta ambiente nativo (`Capacitor.isNativePlatform()`), envia automaticamente `req.body.mapaJson` via `POST` nas rotas stateless `/revolucao-lunar`, `/carreira-riqueza` e `/vitalidade` (convertidas para `router.all` em `routes/complementos.js` e `routes/modulos-avancados.js`), redireciona `/api/...` e `/relatorio/...` para a API na Vercel, mantém mapas/CMS em `localStorage` com aviso *toast* offline e abre os relatórios em visualizador interno em tela cheia com exportação via **`@capacitor/filesystem` + `@capacitor/share`** (e fallback para *Web Share API* / download HTML).
  * **Configuração Android (`capacitor.config.json`):** define `server.androidScheme: "https"`, fundo `#1b2538` e plugins `SplashScreen` e `StatusBar`.
  * **CORS no Servidor (`server.js`):** libera origens do WebView nativo (`https://localhost`, `http://localhost`, `capacitor://localhost`) e domínios `*.vercel.app`, incluindo *preflight* `OPTIONS` e o cabeçalho `X-Pegasus-Mapas`.
  * **Política de Privacidade (`public/privacidade.html`):** página pública compatível com LGPD e Google Play Console, com suporte aos temas Claro e Escuro.

### 2.3 Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*)
* Roda Dupla SVG (*Natal × Trânsito*), Horas Planetárias locais (24h), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), Panorama das 6 Áreas da Vida, **Filtro de Cronocratores** (`filterCronocratorTransits`, orbe ≤ 2°), Graus Nobres (*Sharaf*), Estrelas Fixas ativas, Cruzamentos do Vértice, **Calendário Anual Mundano** (4 Ingressos Sazonais, retrogradações e Grande Conjunção) e `.ics`.

### 2.4 Previsões Astrológicas Integradas (*Taḥāwīl*)
* **Hierarquia Visual Macro → Meso → Micro** e **Síntese dos 4 Relógios Medievais** (`synthesizeFourClocksForecast`: cruzamento de Firdaria, Direções Primárias + Divisor, Profecção Anual e Revolução Solar destacando convergências cronocratoras).
* **4 Sub-abas Sem Duplicação:** *Visão Geral & Síntese* (com **Boletim Preditivo em PDF**), *Anual & Mensal* (RS, **Revolução Lunar Mensal** com Roda Dupla e 12 Meses), *Grandes Ciclos* (Firdaria *Abū Maʿshar × Bonatti*, Liberação Zodiacal L1–L3 e Retornos) e *Direções & Lotes*.

### 2.5 Eleições Astrológicas & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*)
* **Eleições:** 16 propósitos clássicos (Sahl ibn Bishr / Doroteu / **al-ʿImrānī**), Auditor Semáforo (10 regras + `regraAlImrani`), Eleições Planetárias, 35 Estrelas Fixas e Vértice, com Roda Dupla, `.ics` e exportação em PDF.
* **Talismãs:** Talismãs Planetários conectados diretamente a **`engine/kameas.js`**, exibindo na ficha planetária o **Quadrado Mágico (*al-Wafq / Kamea*)** completo (matriz numérica de Saturno `3×3` até Lua `9×9`, constante por linha/coluna, soma total tradicional e suporte metálico/uso ritual), protocolo de **Thābit ibn Qurra** (*De Imaginibus*), 15 Estrelas Behenianas (*Picatrix*), verificação de elegibilidade natal (`evaluateNatalTalismanEligibility`) e sub-aba das **28 Mansões Lunares** (varredura de 20 em 20 min, bloqueio de Casas 6/8/12 em Alcabitius, **Graus de Poço — *al-Ḥufar***, **Via Combusta** com exceção de Spica, Prece Dinâmica, exportação `.ics` e botão **`💾 Salvar Card`**).

### 2.6 Sincronia (*al-Muwāfaqa*) & Parcerias (*al-Tazwīj wa-l-Maḥabba*)
* **Direções no Tempo para Romance (1 Mapa ou Comparativo A × B):** as 5 técnicas clássicas completas (Profecção dos 3 Lotes, Valens Casa 7, *Tasyīr* por OA, Liberação Zodiacal de Eros L1–L3 e Revolução Solar sobre Lotes Profectados).
* **Radar de Encontros & Promessa Natal:** Casa 7, Almutem do Descendente, Triplicidade da Casa 7, 6 Lotes Relacionais, Dodecatemórias, Antiscia e Radar 12 Meses.
* **Teste de Vínculo (*al-Muwāfaqa*), Revolução Solar Comparada & Dossiê PDF:** Termômetro 0–100% com barra empilhada dos 5 pilares, **Sinastria pelos 4 Pilares Clássicos** (`generateTraditionalSynastryReport`), **Revolução Solar Comparada do Casal** (`revolucaoSolarComparada`: visão lado a lado das RS vigentes de A e B destacando mesmo Ascendente anual, Vênus/Regente da Casa 7 angulares simultaneamente e sobreposição de lotes da RS ≤ 3°), Ressonância Estrutural, Sobreposições Ocultas, *Encontros na História*, *Calendário de Convergência (12 Meses)* e **Dossiê de Relacionamentos em PDF** completo.

- **Sincronia:** aba dedicada a sinastria, compatibilidade e direções no tempo para romance (anteriormente *Relacionamentos*).
- **Parcerias:** motor independente em `engine/partnerships.js` e UI em `public/js/partnerships-ui.js` com Senhor da União, Descendente/Almuten, 6 Lotes Relacionais, Liberação Zodiacal de Eros (L1/L2), Linha do Tempo Anual (18–75 anos), Radar Afetivo de 12 Meses, 10 Estrelas Fixas Conjugais (ativação em trânsito apenas por conjunção corporal ≤ 1°), comparativo A × B (Eixo 1–7, Recepções Cruzadas, convergência balanceada e Buscador de Gatilhos Específicos).

### 2.7 Carreira & Riqueza (*al-ʿAmal wa-l-Māl*)
* **Senhor da Ação (*Ṣāḥib al-ʿAmal*)** integrado a **Alcabitius** e ao **Lote do Espírito (*Sahm al-Ghayb*)**, Almuten do Meio do Céu, **Doriforia (Escolta Solar & Lunar)**, **Trilhas Vocacionais Especializadas (Matriz das 8 Carreiras)**, Triplicidades de Doroteu da Casa 10 e Casa 2 e guias didáticos expansíveis em todas as seções.
* **4 Lotes Clássicos com Leitura Personalizada:** Fortuna (*Sahm al-Saʿāda*), Espírito (*Sahm al-Ghayb*), Aquisição (*Sahm al-Māl*) e Vitória (*Sahm al-Ghalaba*) com diagnóstico automático de casa e dispositor.
* **Liberação Zodiacal do Espírito (Vettius Valens · L1/L2):** tabela completa de subcapítulos L2 com detecção de *Períodos de Pico (★)* e *Afrouxamento do Vínculo (LB ⚡)*.
* **Linha do Tempo Anual de Vida Inteira (18 a 75 anos) + Radar Preditivo de 12 Meses:** gráfico SVG interativo integrando Profecção Anual, Liberação Zodiacal do Espírito, Triplicidades e Retornos de Júpiter/Saturno (com atalho para os 6 anos de maior culminação e salto direto para o Radar Mensal do ano escolhido); o **Radar de 12 Meses** executa varredura diária (dia 1 ao fim do mês), exibindo 100% dos gatilhos com significado contextual completo e destaque visual (**★ Gatilho Forte**).

### 2.8 Vitalidade, Retificação & Astrologia Horária
* **Vitalidade & Longevidade (3 Sub-abas Integradas + Exportação PDF dos 3 Subgrupos):**
  * **Cabeçalho Executivo Didático:** 4 cards explicativos (*Hyleg / Epikratetor*, *Alcocoden*, *Anaereta / al-Qāṭiʿ* e *Constituição Al-Mizāj*) e barra de navegação exibindo a **Idade Máxima Estimada** calculada em cada subgrupo.
  * **Sub-aba 1 — Tasyīr Medieval (Ativa por Padrão):** estimativa de longevidade pelo *Alcocoden* (*Māshāʾallāh · ʿUmar al-Ṭabarī · Abū Maʿshar · Al-Bīrūnī · Bonatti*), auditoria da cascata do *Hyleg* em Alcabitius Semi-Arco (com trava de Lua combusta), *Divisor Ativo (al-Qāsim)*, *Anareta*, 4 Lotes de Vitalidade, Casas 4 e 8, Cronograma de Direções Primárias (Plácido · Chave de Naibod) com *Intercepção Benéfica (🛡)* e **Contatos Dirigidos com Estrelas Fixas** (`CATALOGO_ESTRELAS_VITAIS`, 15 estrelas ajustadas pela precessão natal de `50,29″/ano`).
  * **Sub-aba 2 — Aphesis de Valens (Antologia, Livros II–IV):** estimativa de idade máxima pelo método da Fortuna (Livro III.14K — Ascensão Oblíqua local do signo da Fortuna + Anos Menores dos dois primeiros dispositores), *Diagnóstico de Seita & Fortuna Corporal*, *3 Grandes Fases da Triplicidade*, *Liberação Zodiacal da Fortuna (L1/L2)*, *Liberação pelos Termos Egípcios (Ascensão Oblíqua local)*, *Radar de Anos Críticos (7º/9º signo + Climatéricos)*, *Linha do Tempo Biográfica (0–90 anos)* com salto direto ao *Radar Mensal de Saúde (12 meses · varredura diária)*.
  * **Sub-aba 3 — Medicina Astrológica Humoral (Galeno, Ibn Sīnā & Abraham Ibn Ezra):** potencial máximo constitucional, auditoria das 4 qualidades primitivas (*Al-Mizāj* por 6 testemunhos), Mapa Preventivo do Organismo (Casa 1, Casa 6, 5 Eixos Vitais e Gatilhos Agudos ao Horizonte) e protocolo das **6 Coisas Não-Naturais**.
* **Retificação (*Namūdār*):** Animodar (`calcAnimodarPtolomeu` & `calculateAnimodar`), Trutina de Hermes, Engenharia Reversa por OA/OD/RA, calibração biográfica pela Chave de Naibod (`calibrateBirthTimeByEvents`), Zoom em Segundos (±2 min, passo de 5s) e **Diário Biográfico**.
* **Horária (*al-Masāʾil*):** Auditoria de radicalidade (incluindo **Lua Fora de Curso — *Khāliya al-Sayr*** com exceção clássica), Roda SVG, **Impedimentos Avançados** (*Proibição, Frustração, Refranação, Corte/Retorno, Translação e Coleção de Luz*), **Painel de Consenso dos Mestres** (**Al-Kindī · Sahl · Ibn Abī al-Rijāl · O Livro dos Nove Juízes**), histórico salvo, PDF/JSON, **Backup Unificado (`.json`)** e **tooltips automáticos para 30 termos clássicos**.

---

## 3. Tecnologias e Arquitetura

| Camada | Tecnologias e Responsabilidades |
| :--- | :--- |
| **Runtime & Servidor** | **Node.js (18+)** + **Express 4** (`server.js` com CORS para Capacitor/Vercel e rotas modulares em `routes/`) |
| **Motor Astronômico** | **`astronomy-engine`** (efemérides geocêntricas tropicais, velocidades diárias, fases, eclipses e cálculos solares/lunares) |
| **Motor Doutrinário & Textual** | **`engine/traditional.js`**, **`engine/time-lords.js`** (Firdaria e Profecções compartilhados), **`engine/kameas.js`**, **`engine/contextual-matrices.js`**, **`engine/texts.js`** e **`engine/natal-prose.js`** (CommonJS, 100% árabe-medieval) |
| **Interface (Frontend)** | **HTML5**, **CSS3** (**5 Temas Celestes Estrelados**: *Noite Clássica*, *Pergaminho Celeste*, *Obsidiana & Ouro*, *Esmeralda de Bagdá* e *Crepúsculo Astral* + *Liquid Glass* seletivo + Canopy Mobile Shell + *Safe Areas*), **JavaScript ES6 modular** |
| **Gráficos & Impressão** | **SVG dinâmico** (`public/js/chart-wheel.js`) + **Paged.js** para paginação A4 editorial unificada nos 3 PDFs |
| **Persistência & Deploy** | JSON local (`db/data/mapas.json`, `db/cms.json`, `db/retificacao.json`) + ponte stateless (`local-storage-bridge.js` com `POST mapaJson` em `router.all`) + **Exportar/Importar Backup `.json`** (mapas, Diário, Retificação e Horária) |
| **App Mobile (Android)** | **Capacitor** (`@capacitor/core`, `@capacitor/android`, `SplashScreen`, `StatusBar`, `Filesystem`, `Share`) envolvendo `public/` em APK/AAB conectado à API na Vercel + `public/privacidade.html` |
| **Qualidade & Auditoria** | `scripts/audit-engine.js` (`npm run audit`) + `scripts/audit-text.js` (`npm run audit:text` / `npm run audit:all`) |

---

## 4. Referências Bibliográficas (Fontes Primárias)

1. **AL-BĪRŪNĪ, Abū Rayḥān.** *Kitāb al-Tafhīm li-Awāʾil Ṣināʿat al-Tanjīm* (*The Book of Instruction in the Elements of the Art of Astrology*).
2. **ABŪ MAʿSHAR al-Balkhī.** *Kitāb al-Mudkhal al-Kabīr*, *Kitāb Taḥāwīl Sinī al-Mawālīd* e *Kitāb al-Qirānāt*.
3. **AL-KINDĪ, Yaʿqūb ibn Isḥāq.** *De Radiis* (Teoria Física dos Raios Celestes).
4. **AL-QABĪṢĪ (Alcabitius).** *Kitāb al-Mudkhal ilā Ṣināʿat Aḥkām al-Nujūm*.
5. **MĀSHĀʾALLĀH ibn Atharī.** *De Receptione* e tratados clássicos de Horária, Natal e Mundana.
6. **SAHL IBN BISHR (Zael).** *Kitāb al-Ikhtiyārāt*, *Kitāb al-Masāʾil* e *Kitāb al-Mawālīd*.
7. **AL-QURṬUBĪ, Maslama (Pseudo-Majrīṭī).** *Ghāyat al-Ḥakīm* (*Picatrix*, Livros I e IV).
8. **DOROTEU DE SÍDON.** *Carmen Astrologicum*.
9. **VETTIUS VALENS.** *Anthologiae*.
10. **PTOLOMEU, Cláudio.** *Tetrabiblos* (Livros I–IV).
11. **IBN EZRA, Abraham.** *Sefer ha-Moladot* e *Sefer Reshit Hokhmah*.
12. **BONATTI, Guido.** *Liber Astronomiae* (*De Astronomia Tractatus X*).
13. **ʿUMAR IBN AL-FARRUKHĀN AL-ṬABARĪ.** *Kitāb al-Mawālīd* (*Três Livros das Natividades*).
14. **ABŪ BAKR AL-KHAṢĪBĪ (Albubather).** *Kitāb al-Mawālīd* (*De Nativitatibus*).
15. **ʿALĪ IBN AḤMAD AL-ʿIMRĀNĪ.** *Kitāb al-Ikhtiyārāt* (*De Electionibus*).
16. **THĀBIT IBN QURRA.** *De Imaginibus* (*Liber Imaginum Astronomicarum*).
17. **IBN ABĪ AL-RIJĀL (Haly Abenragel)** & ***O Livro dos Nove Juízes*** (*Kitāb al-Bāriʿ* / *Liber Novem Iudicum*).
18. **GALENO DE PÉRGAMO & IBN SĪNĀ (Avicena).** *Ars Medica* e *Al-Qānūn fī al-Ṭibb* (*Cânone da Medicina* — teoria humoral *Al-Mizāj* e *6 Coisas Não-Naturais*).
