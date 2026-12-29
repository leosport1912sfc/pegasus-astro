# ✦ Pégasus — Astrologia Árabe & Medieval

Aplicação web full-stack (e empacotável para Android via **Capacitor**) dedicada aos **4 pilares clássicos** da astrologia árabe e medieval (*ʿIlm Aḥkām al-Nujūm*): **Natal (*Mawālīd*)**, **Previsões (*Taḥāwīl*)**, **Eleições e Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*)** e **Horária (*al-Masāʾil*)**, fundamentada em **Al-Bīrūnī**, **Abū Maʿshar**, **ʿUmar al-Ṭabarī**, **Abū Bakr al-Khaṣībī**, **Al-Kindī**, **Māshāʾallāh**, **Sahl ibn Bishr**, **al-ʿImrānī**, **Thābit ibn Qurra**, **Al-Qabīṣī (Alcabitius)**, **Ibn Abī al-Rijāl**, **Doroteu de Sídon**, **Vettius Valens**, **Abraham Ibn Ezra**, **Guido Bonatti**, ***O Livro dos Nove Juízes*** e no ***Ghāyat al-Ḥakīm* (*Picatrix*)**.

> Para uma apresentação completa do projeto — incluindo justificativa, fluxo de uso, detalhamento matemático dos cálculos e referências bibliográficas — consulte **[`DOCUMENTACAO-CONTEXTO.md`](./DOCUMENTACAO-CONTEXTO.md)**.

---

## ✨ Principais Módulos & Recursos

* **Mapa Natal Completo (*Mawālīd*):**
  * **Desktop Split-Screen (`≥ 1024px`):** coluna esquerda fixa (sem barra de rolagem interna) com Roda SVG dinâmica, 6 KPIs (*Ascendente, Almuten Figuris, Sol, Lua, Senhor do Ano e Lote da Fortuna*), Temperamento, Mansão Lunar e atalhos dos 12 capítulos, alternador `◫ Roda Fixa: ON/OFF`, barra superior `sticky`, menu dropdown **`⋯ Ferramentas ▾`** (*Modo Editor, Horária, Backup, Manual*), *banners* compactos (`175px`), `loading="lazy"` e *Skeleton Loader* animado.
  * **Camada Clássica Avançada:** **Cadeia de Dispositores (*Dispositor Tree*)**, **Doriforia (Escolta Solar e Lunar)**, **Bonificação e Maltrato (*al-Suʿūd wa-l-Nuḥūs*: cerco e superação destra)**, **Condições Solares Refinadas** (*Cazimi* e *In Curru Suo / Em Sua Carruagem* como testemunhos positivos `✓`, separados de *Combusto* e *Retrógrado*), **Estações e Velocidades Planetárias Natais** e **Triplicidades de Doroteu para Casas 4 e 9**.
  * **Motor Editorial Contextual & Expansão Clássica (`contextual-matrices.js` & `natal-prose.js`):** Matrizes 12×12 por domínio, matriz dos **21 pares planetários clássicos**, `HOUSE_SYNONYMS` rotativos nos Caps. 5, 6 e 10, critérios casa a casa de **Abū Bakr al-Khaṣībī** (Cap. 5), **Julgamento dos Pais** de **ʿUmar al-Ṭabarī** (*Sahm al-Ab* e *Sahm al-Umm*, Cap. 7), coluna **Força Total (`Ess. · Acid.`)**, sanitização gramatical global (`sanitizeAstroText` + `sanitizePegasusContainer`), **Conjunções Partís com Estrelas Fixas (`≤ 1°`)** e **Mansão Lunar Natal dos Emissores Físicos (*Al-Kindī*)** integradas nos Caps. 2–5 (`buildPartileStarComplement` e `buildPhysicalEmitterMansionComplement`), **Matriz das 8 Trilhas Vocacionais Especializadas** no Cap. 7 (`detectSpecializedVocationalTracks`), síntese fluida de **Estrelas Fixas** (`buildFixedStarInfluence`) e **Partes Árabes (*al-Sihām*)** pela regra de dois eixos.
  * **Capítulo 9 — Mansões Lunares, Talismãs e Duodécimas:** Quadro dos **Emissores Físicos** sob a ótica dos raios (*De Radiis* de Al-Kindī) filtrado por 5 critérios objetivos (*Lua*, *Regente do Ascendente*, *Planetas nos Ângulos*, *Sol se Hyleg* e *Almuten se angular*), detecção automática de transição de cúspide (`≤ 30'`) com arredondamento sexagesimal exato e sincronização de `calculo.mansaoLunar` entre barra lateral, Cap. 9 e PDF, **Talismãs de Ressonância Natal & Eleições Periódicas** (*Picatrix*), bloqueio de talismãs permanentes sob maléficos/retrógrados (`evaluateNatalTalismanEligibility`), **Eleições Financeiras pelo Senhor da Parte da Fortuna (*Ṣāḥib al-Sahm*)**, **Checklist dos 5 Vetos Clássicos**, *Daemon* e Duodécimas Partes.
* **Relatórios Editoriais em PDF Unificados (Paged.js):**
  * **Mapa Natal**, **Boletim Preditivo**, **Dossiê de Relacionamentos** e **Relatórios de Módulo** (*Céu de Hoje, Eleições, Talismãs, Retificação, Vitalidade e Carreira* via `exportModulePDF()`) compartilham o mesmo padrão editorial com **suporte completo aos 5 Temas Celestes Estrelados**: **Capa Editorial** dedicada, paginação A4 limpa, glifos blindados (`Noto Sans Symbols 2` + `.astro-glyph` + fallback textual em `templates/relatorio-pdf.html`), tabelas protegidas contra quebras (`thead` repetível e `break-inside: avoid`), *Kameas* em grade quadrada perfeita e **Construtor de PDF Modular** interativo (via `POST /api/pdf-modular/config` com checkboxes para *Capa, Carta Natal, Firdaria, Profecções, Revolução Solar, Revolução Lunar, Estrelas Fixas e Relacionamentos*).
  * **Guias Didáticos em 100% das Abas (`guias-abas.js`):** todas as 9 abas contam com acordeão explicativo (*Finalidade · Métodos · Passo a Passo · Como Interpretar*) e alinhamento harmônico de grids e cards (`polish.css`).
* **Experiência Mobile Estilo App & Android (`Capacitor`):**
  * Layout dedicado exclusivamente a telas mobile (`≤ 820px`, mantendo o desktop 100% inalterado): **Top App Bar** compacta (`safe-area-inset-top`), seletor de mapas em *Bottom Sheet*, botão **`⊞ Cartões`**, **Barra Inferior Flutuante (*Bottom Tab Bar*)** de 5 ícones (*Hoje*, *Carta*, *Eleições*, *Talismãs*, *Mais*), proteção `overscroll-behavior-y: contain` e suporte ao **botão Voltar nativo do Android**.
  * **Ponte Stateless, Offline & PDF no Android (`local-storage-bridge.js` + `capacitor.config.json` + CORS no `server.js`):** envio automático de `mapaJson` via `POST` nas rotas stateless (`/revolucao-lunar`, `/carreira-riqueza` e `/vitalidade` em `router.all`), redirecionamento de `/api/...` e `/relatorio/...` para a API na Vercel, aviso amigável offline (*toast*), visualizador interno de relatórios em tela cheia com exportação via **`@capacitor/filesystem` + `@capacitor/share`** (fallback *Web Share* / download), plugins `SplashScreen` e `StatusBar`, e **Política de Privacidade pública** (`public/privacidade.html`).
* **Céu de Hoje & Trânsitos (*al-ʿUbūr wa-l-Sāʿāt*):** Horas Planetárias locais (24h), Relógio Lunar 24h (*Void of Course*, Via Combusta, *al-Muḥāq*, Mansão atual), 6 Áreas da Vida, **Filtro de Cronocratores** (`filterCronocratorTransits`, orbe ≤ 2°), Graus Nobres (*Sharaf*), Estrelas Fixas do dia, Vértice, **Calendário Anual Mundano** (4 Ingressos Sazonais, retrogradações e Grande Conjunção) e painel *O Dia e a Semana pela Frente* com `.ics`.
* **Previsões Integradas & Revolução Lunar (*Taḥāwīl*):**
  * Organizada em **4 sub-abas limpas** (*Visão Geral & Síntese*, *Anual & Mensal*, *Grandes Ciclos* e *Direções & Lotes*) com indicador visual da hierarquia **Macro → Meso → Micro** e **Síntese dos 4 Relógios Medievais** (`synthesizeFourClocksForecast`: Firdaria + Direções Primárias/Divisor + Profecção Anual + Revolução Solar).
  * **Firdaria** com seletor de Nodos Noturnos (**Abū Maʿshar** × **Bonatti**), Direções Primárias esféricas (OA/OD/RA · Chave de Naibod) e Divisor (*al-Qāsim*), Profecções Anuais/Mensais, Revolução Solar com sobreposições natais, **Revolução Lunar Mensal (*al-Taḥwīl al-Shahrī*)** com Roda Dupla, Retornos de Saturno/Júpiter, Liberação Zodiacal (L1–L3), Decênios, Eclipses e **Boletim Preditivo em PDF**.
* **Eleições & Talismãs (*al-Ikhtiyārāt & al-Ṭilasmāt*):** Abordagem dupla **Alcabitius Semi-Arco (cúspides exatas + regra dos 5°)** e **Signos Inteiros (regências)**; 16 propósitos eletivos, Auditor Semáforo (10 regras de Sahl + regras de **al-ʿImrānī**), protocolo de **Thābit ibn Qurra** (*De Imaginibus*) em Talismãs, **Quadrados Mágicos (*al-Wafq / Kameas*)** integrados de `engine/kameas.js` à ficha planetária (matriz visual `3×3` a `9×9`, soma de linha/coluna e soma total tradicional), travas de **Graus de Poço (*al-Ḥufar*)** e **Via Combusta** (com exceção de Spica), 35 Estrelas Fixas (15 Behenianas) e sub-aba das **28 Mansões Lunares** (varredura de 20 em 20 min, bloqueio de Casas 6/8/12 em Alcabitius, Prece Dinâmica, `.ics` e botão **`💾 Salvar Card`**).
* **Parcerias (*al-Tazwīj wa-l-Maḥabba*) & Comparativo A × B:** aba principal dedicada a casamento, alianças e ciclos afetivos (`engine/partnerships.js` e `public/js/partnerships-ui.js`), com Senhor da União, Descendente/Almuten, 6 Lotes Relacionais, Liberação Zodiacal de Eros (L1/L2), Linha do Tempo Anual (18–75 anos), Radar Afetivo de 12 Meses, catálogo das 10 Estrelas Fixas Conjugais (ativação em trânsito apenas por conjunção corporal ≤ 1°), comparativo de 2 mapas com Eixo 1–7, Recepções Cruzadas, convergência balanceada (90–95% em pares de alta sinergia) e Buscador de Gatilhos Específicos.
* **Sincronia (*al-Muwāfaqa*):** Promessa Natal, 6 Lotes Relacionais, 5 técnicas de *Direções no Tempo para Romance*, Radar 12 Meses, **Termômetro de Vínculo com barra visual empilhada dos 5 pilares**, **Sinastria pelos 4 Pilares Clássicos** (`generateTraditionalSynastryReport`), **Revolução Solar Comparada do Casal** (visão lado a lado das RS vigentes de A e B destacando mesmo Ascendente anual, Vênus/Regente C7 angulares simultâneos e sobreposição de lotes da RS ≤ 3°), *Encontros na História*, *Calendário de Convergência* (Profecções Diárias de 60h e Gatilho Mensageiro) e **Dossiê de Relacionamentos em PDF** completo.
* **Carreira & Riqueza (*al-ʿAmal wa-l-Māl*):** **Senhor da Ação (*Ṣāḥib al-ʿAmal*)** integrado a Alcabitius e ao Lote do Espírito (*Sahm al-Ghayb*), Almuten do Meio do Céu, **Doriforia (Escolta Solar & Lunar)**, **Trilhas Vocacionais Especializadas (Matriz das 8 Carreiras)**, Triplicidades das Casas 2 e 10, 4 Lotes com leitura personalizada (Fortuna, Espírito, Aquisição e Vitória), **Liberação Zodiacal do Espírito (L1/L2 + Picos + LB)**, **Linha do Tempo Anual de Vida Inteira (18 a 75 anos)** com salto direto para o **Radar Preditivo de 12 Meses** (varredura diária de 100% dos gatilhos com **★ Gatilho Forte** e guias didáticos integrados).
* **Vitalidade & Longevidade (3 Sub-abas + PDF Completo dos 3 Subgrupos):** Cabeçalho didático com 4 cards (*Hyleg/Epikratetor*, *Alcocoden*, *Anaereta* e *Al-Mizāj*) e **Idade Máxima Estimada** em cada subgrupo: **(1) Tasyīr Medieval** (Alcocoden + modificadores, cascata do Hyleg em Alcabitius, Divisor *al-Qāsim*, Anareta, 4 Lotes, Casas 4/8, Direções Primárias Plácido/Naibod com *Intercepção Benéfica* e **Estrelas Fixas Dirigidas** com precessão natal); **(2) Aphesis de Valens** (estimativa de longevidade Livro III.14K, Seita & Fortuna Corporal, 3 Fases de Triplicidade, Liberação Zodiacal da Fortuna L1/L2, Termos Egípcios por Ascensão Oblíqua local, Radar de Crises 7º/9º + Climatéricos, Linha do Tempo 0–90 anos e Radar Mensal diário); **(3) Medicina Astrológica Humoral** (Galeno / Ibn Sīnā / Ibn Ezra — *Al-Mizāj*, Mapa Preventivo do Organismo e protocolo das **6 Coisas Não-Naturais**).
* **Retificação (*Namūdār*) & Diário Biográfico:** Sub-métodos de Animodar (`calcAnimodarPtolomeu` & `calculateAnimodar`), Estrelas Partis nos Ângulos, Engenharia Reversa por OA/OD/RA e calibração biográfica pela Chave de Naibod (`calibrateBirthTimeByEvents`), Zoom de Precisão em Segundos (±2 min, passo de 5s) e importação direta do **Diário Biográfico**.
* **Astrologia Horária (*al-Masāʾil*), Glossário Interativo & Backup Unificado:** Julgamento com radicalidade (incluindo auditoria de **Lua Fora de Curso — *Khāliya al-Sayr*** com exceção clássica de Touro, Câncer, Sagitário e Peixes), **Impedimentos Clássicos Avançados** (*Proibição, Frustração, Refranação, Corte/Retorno, Translação e Coleção de Luz*), **Painel de Consenso dos Mestres** (**Al-Kindī · Sahl · Ibn Abī al-Rijāl · Nove Juízes**), Roda SVG, histórico salvo, PDF/JSON, **tooltips automáticos de glossário para 30 termos clássicos** e **Backup/Restauração em `.json`** (mapas, Diário Biográfico, eventos de Retificação e cartas horárias) acessível tanto em **💾 Backup** quanto diretamente no **Gerenciador de Mapas**.

---

## 🧭 Parâmetros Técnicos Base

| Parâmetro | Padrão Adotado no Motor |
| :--- | :--- |
| **Efemérides & Zodíaco** | `astronomy-engine` · Zodíaco Tropical Geocêntrico |
| **Planetas & Nodos** | 7 Planetas Clássicos + Nodos Lunares Médios (*Mean Nodes*) |
| **Casas (Abordagem Dupla)** | **Signos Inteiros** (regências, temas das casas, profecções) + **Alcabitius Semi-Arco com Regra dos 5°** (força acidental no natal `Casa SI / Alc.`, Hyleg/Alcocoden, Eleições e Talismãs) |
| **Aspectos & Orbes (*Jirm*)** | 5 Ptolomaicos por Mediedade (*Al-Bīrūnī §492*): Sol 7,5° · Lua 6,0° · Sat/Júp 4,5° · Mar 4,0° · Vên/Mer 3,5° (planeta×ponto usa apenas a metade do planeta; trânsitos usam orbe estreito de 2°–3°) |
| **Dignidades** | Domicílio (+5) · Exaltação (+4) · Triplicidade de Doroteu (+3/+2) · Termos Egípcios (+2) · Faces Caldeias (+1) · Exílio (−5) · Queda (−4) |
| **Condições Solares** | Cazimi `≤ 17'` (`✓`) · *In Curru Suo* em domicílio/exaltação (`✓`) · Combusto `≤ 8°30'` (Lua `≤ 12°`) · Sob os Raios `≤ 15°` (Lua `≤ 17°`) |
| **Direções Primárias** | Ascensão Oblíqua (ASC/Lotes), Descensão Oblíqua (DSC), Ascensão Reta (MC/IC) e Semi-Arco Placidus/Alcabitius (Chave de Naibod `0,985647°/ano`) |
| **Mansões Lunares** | 28 Mansões Tropicais (`12°51'26"` a partir de `0°00'` Áries · *Picatrix*) + Regra de transição de cúspide (`≤ 30'`), Graus de Poço (*al-Ḥufar*) e Emissores Físicos (*Al-Kindī*) |

---

## 🛠️ Stack & Arquitetura

* **Backend:** Node.js, Express (com CORS para Capacitor/Vercel), `astronomy-engine`, `multer`
* **Frontend:** HTML5, CSS3 (**5 Temas Celestes com Fundo Estrelado**: *Noite Clássica*, *Pergaminho Celeste*, *Obsidiana & Ouro*, *Esmeralda de Bagdá* e *Crepúsculo Astral* + *Liquid Glass* seletivo + Mobile App Shell estilo Canopy + *Safe Areas*), JavaScript modular, SVG dinâmico (`chart-wheel.js`), Paged.js (PDF)
* **Persistência & API:** Armazenamento JSON local (`db/database.js`, `db/cms.json`) + ponte `localStorage` (`local-storage-bridge.js`) para deploy stateless na **Vercel** e fallback offline
* **Empacotamento Android:** **Capacitor** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/splash-screen`, `@capacitor/status-bar`, `@capacitor/filesystem`, `@capacitor/share`) envolvendo `public/` para geração de APK/AAB

```text
├── server.js                        # Servidor Express, CORS (Capacitor/Vercel), rotas e gerador PDF Modular
├── DOCUMENTACAO-CONTEXTO.md         # Documentação completa de apresentação, técnicas, cálculos e referências
├── scripts/
│   ├── audit-engine.js              # Auditoria técnica (npm run audit · mapa diurno e noturno)
│   └── audit-text.js                # Auditoria editorial e gramatical (npm run audit:text / audit:all)
├── routes/                          # Rotas modulares (geo, retificação, previsões avançadas, complementos)
├── engine/
│   ├── ephemeris.js                 # Efemérides, velocidades reais, ângulos, nodos e Sizígia Pré-Natal
│   ├── traditional.js               # Dignidades, Alcabitius + 5°, In Curru Suo, Jirm, Lotes, Almuten e Doriforia
│   ├── classical-catalogs.js        # 48 Constelações, 36 Decanatos, Antíscia e ARABIC_LOTS_CATALOG (Sahm)
│   ├── contextual-matrices.js       # Matrizes 12×12 por domínio, 21 pares planetários e ProseLedger anti-repetição
│   ├── texts.js & natal-prose.js    # Delineações em 3 camadas, sanitizeAstroText, Lotes 2 eixos e Cap. 9
│   ├── fixed-stars-pdf-enrich.js    # Catálogo J2000 revisado e síntese fluida de Estrelas Fixas
│   ├── lunar-mansions.js            # 28 Mansões Tropicais, Graus de Poço (al-Ḥufar) e Via Combusta
│   ├── time-lords.js                # Módulo compartilhado de Firdaria e Profecções (usado por predictive*, relationships)
│   ├── kameas.js                    # Quadrados Mágicos Planetários (al-Wafq · Saturno 3×3 até Lua 9×9)
│   ├── predictive.js                # Firdaria (Abū Maʿshar/Bonatti), Direções OA/RA, Profecções e RS
│   ├── predictive-advanced.js       # Distribuições, Liberação Zodiacal, Decênios e Síntese dos 4 Relógios
│   ├── previsoes-extra.js           # Regra da Repetição, Eclipses, Sobreposições RS e Boletim PDF (Paged.js)
│   ├── lunar-return.js              # Revolução Lunar Mensal (al-Taḥwīl al-Shahrī)
│   ├── today.js & ceu-hoje-extra.js # Horas Planetárias, Relógio Lunar 24h, Cronocratores e Calendário Mundano
│   ├── elections.js                 # Eleições, Estrelas Fixas, Vértice, Talismãs e Dia/Semana (.ics)
│   ├── eleicoes-talismas-extra.js   # Alcabitius + 5°, Semáforo, elegibilidade talismânica e 28 Mansões Lunares
│   ├── relationships.js             # Promessa Natal, 5 Direções Romance, 4 Pilares e Teste de Vínculo
│   ├── career-wealth.js             # Carreira & Riqueza (Senhor da Ação, Lotes, ZR Espírito, Linha Anual 18-75a e Radar Diário)
│   ├── horary.js                    # Horária (al-Masāʾil · radicalidade, Lua Fora de Curso, impedimentos avançados)
│   ├── longevity.js                 # Tasyīr Medieval, Estrelas Fixas Dirigidas, Aphesis de Valens (III/IV) e Medicina Humoral
│   └── rectification/               # Animodar, Trutina de Hermes, Engenharia Reversa e Calibração Naibod
└── public/
    ├── index.html                   # Interface principal (9 abas + ferramentas complementares)
    ├── privacidade.html             # Política de Privacidade pública (LGPD & Google Play Store)
    ├── css/styles.css & polish.css  # Estilos responsivos (Dark/Light Theme + Canopy Mobile Shell + Safe Areas)
    └── js/                          # Controladores de UI, Mobile Canopy UI, Bridge Capacitor/Offline, Roda SVG e Manual
```

---

### Rotas de Parcerias (v1.1)
- `GET/POST /api/mapas/:id/parcerias` e `GET/POST /api/mapas/:id/parcerias/comparar/:idB`: motor independente de Parcerias e comparativo A × B (estateless via `mapaJson` e `mapaBJson`).

## 🚀 Como Executar Localmente

### Pré-requisitos
* **Node.js 18** ou superior

### Instalação e Execução

```bash
git clone https://github.com/leosport1912sfc/pegasus-astro.git
cd pegasus-astro
npm install
node server.js
```

Acesse em **`http://localhost:3000`**.

### Verificação Rápida (Antes de Commit / Deploy)

```bash
node -c server.js
npm run audit:all
```

### Empacotamento Android (Capacitor · APK / AAB)

1. Configure a URL pública da Vercel em `public/js/local-storage-bridge.js` (`DEFAULT_CAPACITOR_API_BASE`).
2. Mantenha o projeto em um caminho sem acentos e fora do OneDrive (ex.: `C:\Projetos\pegasus-astrologia`) para evitar bloqueios do Gradle no Windows.
3. Sincronize e abra no Android Studio:

```bash
npx cap sync android
npx cap open android
```

> **Notas de compatibilidade (Windows / Android Studio):**
> - No Android Studio Panda 2 (`2025.3.2`), utilize `com.android.tools.build:gradle:9.1.0` em `android/build.gradle` (ou atualize o Android Studio para AGP `9.4.1`).
> - Caso o SDK 37 apresente erro em `MockableJarTransform`, defina `compileSdkVersion = 36` e `targetSdkVersion = 36` em `android/variables.gradle`.
> - No VS Code com a extensão *Gradle for Java*, adicione `"gradle.nestedProjects": ["android"]` em `.vscode/settings.json` para ignorar `node_modules/`.

---

## ✅ Checklist de Fechamento (Commit & APK v1.1)
- **Versão Android:** `versionCode 3` / `versionName "1.1"` (`android/app/build.gradle`).
- **Sincronização & Build:** aplique os pacotes de `engine/partnerships.js`, `public/js/partnerships-ui.js`, `public/js/manual-ajuda-ui.js`, `README.md` e `DOCUMENTACAO-CONTEXTO.md`, rode `node -c server.js`, `node --check` nos módulos alterados, `npm run audit:all` e `npx cap sync android`, depois gere o APK/AAB no Android Studio ou Gradle.

## 📚 Fontes Primárias de Referência

* **Al-Bīrūnī** — *Kitāb al-Tafhīm* (*The Book of Instruction in the Elements of the Art of Astrology*)
* **Abū Maʿshar** — *Kitāb al-Mudkhal al-Kabīr*, *Taḥāwīl Sinī al-Mawālīd* e *De Magnis Coniunctionibus*
* **Al-Kindī** — *De Radiis* (Teoria Física dos Raios Celestes)
* **Al-Qabīṣī (Alcabitius)** — *Kitāb al-Mudkhal ilā Ṣināʿat Aḥkām al-Nujūm*
* **Māshāʾallāh** — *De Receptione* e tratados de Astrologia Horária e Natal
* **Sahl ibn Bishr** — *Kitāb al-Ikhtiyārāt*, *Kitāb al-Masāʾil* e *Kitāb al-Mawālīd*
* **Al-Qurṭubī** — *Ghāyat al-Ḥakīm* (*Picatrix*, Livros I e IV)
* **Cláudio Ptolomeu** — *Tetrabiblos* · **Vettius Valens** — *Anthologiae* · **Doroteu de Sídon** — *Carmen Astrologicum*
* **Abraham Ibn Ezra** — *Sefer ha-Moladot* e *Sefer Reshit Hokhmah* · **Guido Bonatti** — *Liber Astronomiae*
* **Galeno de Pérgamo & Ibn Sīnā (Avicena)** — *Ars Medica* e *Cânone da Medicina* (*Al-Mizāj* e *6 Coisas Não-Naturais*)
