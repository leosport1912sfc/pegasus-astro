/**
 * Pégasus — Auditoria Editorial & Gramatical Automática (Fase 3)
 * Executa a geração completa de 2 mapas (Diurno e Noturno) e valida:
 *  - Ausência de parênteses aninhados "((" ou "))"
 *  - Ausência de crases indevidas ("seu regente à Lua", "Em complemento, à Lua")
 *  - Ausência de preposições duplicadas ("diante de contrariedades diante de pressões")
 *  - Ausência de concordância quebrada ("não gere desgastes", "se unem")
 *  - Ausência de ecos de mesma casa ("em X a partir de X")
 *  - Ausência de typo "talismās" (mácron)
 *  - Ausência de chavões genéricos ("bússola", "carta náutica", "poderosa ferramenta", "jornada")
 */
const { calculateChartPositions } = require("../engine/ephemeris");
const { analyzeTraditionalChart } = require("../engine/traditional");
const { enrichChartWithTexts } = require("../engine/texts");

const RULES = [
  { id: "nested_parens_open", rx: /\(\(/, msg: "Parênteses aninhados '(('" },
  { id: "nested_parens_close", rx: /\)\)/, msg: "Parênteses aninhados '))'" },
  { id: "bad_crase_lua_1", rx: /seu regente à Lua/i, msg: "Crase indevida: 'seu regente à Lua'" },
  { id: "bad_crase_lua_2", rx: /Em complemento,\s*à Lua/i, msg: "Crase indevida: 'Em complemento, à Lua'" },
  { id: "dup_prep", rx: /diante de contrariedades diante de pressões/i, msg: "Preposição duplicada em Leão" },
  { id: "concord_gere", rx: /não gere desgastes/i, msg: "Concordância singular em sujeito composto ('não gere desgastes')" },
  { id: "concord_unem", rx: /fazem com que .*? se unem/i, msg: "Modo verbal incorreto ('se unem' após 'fazem com que')" },
  { id: "typo_talismas", rx: /talismās/, msg: "Erro de acentuação: 'talismās' (usar 'talismãs')" },
  { id: "same_house_echo", rx: /em ([^.,;]{10,60}) a partir de \1/i, msg: "Eco literal de mesma casa ('em X a partir de X')" },
  { id: "ai_bussola", rx: /\bbússola\b/i, msg: "Chavão moderno ('bússola')" },
  { id: "ai_carta_nautica", rx: /\bcarta náutica\b/i, msg: "Chavão moderno ('carta náutica')" },
  { id: "ai_poderosa_ferramenta", rx: /\bpoderosa ferramenta\b/i, msg: "Chavão moderno ('poderosa ferramenta')" },
  { id: "ai_jornada", rx: /\bjornada\b/i, msg: "Chavão moderno ('jornada')" },
  { id: "ai_holistico", rx: /\b(holístico|vibração cósmica|universo conspira)\b/i, msg: "Linguagem moderna fora da tradição árabe-medieval" }
];

function stripHtml(str) {
  return String(str || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function collectStrings(obj, pathPrefix = "", out = []) {
  if (typeof obj === "string") {
    if (obj.length >= 8) out.push({ path: pathPrefix, text: stripHtml(obj) });
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => collectStrings(item, `${pathPrefix}[${idx}]`, out));
    return out;
  }
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (k === "todasEstrelasCatalogo" || k === "constelacoesClassicas") continue;
      collectStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k, out);
    }
  }
  return out;
}

function auditChart(label, mapa) {
  const raw = calculateChartPositions(mapa);
  const base = analyzeTraditionalChart(raw, { sexo: mapa.sexo });
  const enriched = enrichChartWithTexts(base, mapa, new Date("2026-12-23T12:00:00Z"));
  const strings = collectStrings(enriched);

  const issues = [];
  for (const entry of strings) {
    for (const rule of RULES) {
      if (rule.rx.test(entry.text)) {
        issues.push({
          rule: rule.id,
          msg: rule.msg,
          path: entry.path,
          sample: entry.text.slice(0, 140)
        });
      }
    }
  }

  if (issues.length) {
    console.error(`\n[FALHA] ${label}: ${issues.length} problema(s) editorial(is) encontrado(s):`);
    issues.slice(0, 20).forEach((it, idx) => {
      console.error(`  ${idx + 1}. [${it.rule}] ${it.msg} em ${it.path}\n     "${it.sample}..."`);
    });
    return issues.length;
  }

  console.log(`[OK] ${label}: ${strings.length} blocos de texto auditados · 0 erros editoriais/gramaticais.`);
  return 0;
}

const diurno = {
  nome: "Teste Diurno (BH)",
  dataNascimento: "1995-03-08",
  horaNascimento: "09:14:00",
  fusoHorario: "-03:00",
  latitude: -19.9167,
  longitude: -43.9345,
  sexo: "masculino"
};

const noturno = {
  nome: "Teste Noturno (BH)",
  dataNascimento: "1995-03-08",
  horaNascimento: "22:30:00",
  fusoHorario: "-03:00",
  latitude: -19.9167,
  longitude: -43.9345,
  sexo: "feminino"
};

const totalErrors = auditChart("Mapa Diurno", diurno) + auditChart("Mapa Noturno", noturno);
if (totalErrors > 0) {
  process.exit(1);
}
console.log("\n✓ Auditoria editorial concluída sem pendências.");
