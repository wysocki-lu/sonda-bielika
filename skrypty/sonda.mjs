import fs from "node:fs";
import path from "node:path";
const ALL_PHRASES_PL = [
  "Warto pami\u0119ta\u0107 \u017Ce",
  "Warto pami\u0119ta\u0107, \u017Ce",
  "Warto zauwa\u017Cy\u0107 \u017Ce",
  "Warto zauwa\u017Cy\u0107, \u017Ce",
  "Warto wspomnie\u0107 \u017Ce",
  "Warto wspomnie\u0107, \u017Ce",
  "Warto zaznaczy\u0107 \u017Ce",
  "Warto zaznaczy\u0107, \u017Ce",
  "Warto doda\u0107 \u017Ce",
  "Warto podkre\u015Bli\u0107",
  "Trzeba pami\u0119ta\u0107",
  "Trzeba przyzna\u0107",
  "Trzeba zrozumie\u0107",
  "Nale\u017Cy podkre\u015Bli\u0107 \u017Ce",
  "Nale\u017Cy podkre\u015Bli\u0107, \u017Ce",
  "Nale\u017Cy zaznaczy\u0107",
  "Nale\u017Cy pami\u0119ta\u0107",
  "Kluczowe jest",
  "Co warto podkre\u015Bli\u0107",
  "Co warto zauwa\u017Cy\u0107",
  "Co ciekawe",
  "Co istotne",
  "Tak naprawd\u0119",
  "Innymi s\u0142owy",
  "M\xF3wi\u0105c kr\xF3tko",
  "M\xF3wi\u0105c szczerze",
  "Szczerze m\xF3wi\u0105c",
  "Jak wiadomo",
  "Powiedzmy szczerze",
  "Sprawa wygl\u0105da nast\u0119puj\u0105co",
  "Sprawa jest prosta",
  "Z pewno\u015Bci\u0105",
  "Bez w\u0105tpienia",
  "Bez dw\xF3ch zda\u0144",
  "Bez cienia w\u0105tpliwo\u015Bci",
  "Niew\u0105tpliwie",
  "rzeczywi\u015Bcie",
  "naprawd\u0119",
  "tak naprawd\u0119",
  "po prostu",
  "praktycznie",
  "dos\u0142ownie",
  "zasadniczo",
  "absolutnie",
  "definitywnie",
  "zdecydowanie",
  "w istocie",
  "w gruncie rzeczy",
  "w zasadzie",
  "W dzisiejszych czasach",
  "W obecnych realiach",
  "W obecnej rzeczywisto\u015Bci",
  "W dobie",
  "W erze",
  "W \u015Bwiecie gdzie",
  "W \u015Bwiecie, gdzie",
  "W dalszej cz\u0119\u015Bci artyku\u0142u om\xF3wimy",
  "W kolejnej cz\u0119\u015Bci",
  "Jak ju\u017C wspomnieli\u015Bmy",
  "Jak wspomnieli\u015Bmy wcze\u015Bniej",
  "O czym by\u0142a mowa wy\u017Cej",
  "Wracaj\u0105c do tematu",
  "Podsumowuj\u0105c",
  "Reasumuj\u0105c",
  "Na koniec warto doda\u0107",
  "Na zako\u0144czenie",
  "Co wi\u0119cej",
  "Ponadto",
  "Dodatkowo",
  "W zwi\u0105zku z tym",
  "Tym samym",
  "Niemniej jednak",
  "Tym niemniej",
  "Z drugiej strony",
  "Bior\u0105c pod uwag\u0119"
];
const TYPO_RES = {
  emDashes: /\u2014/g,
  enDashes: /\u2013/g,
  smartQuotes: /[\u201E\u201C\u201D\u2039\u203A\u00AB\u00BB]/g,
  apostrophes: /[\u2018\u2019\u201A\u201B]/g,
  ellipsis: /\u2026/g,
  nbsp: /[\u00A0\u2009\u202F]/g,
  zeroWidth: /[\u200B\u200C\u200D\uFEFF]/g,
  markdown: /\*\*[^*\n]+?\*\*|\*\*/g
};
function normalizeTypography(text) {
  const metrics = {};
  for (const [k, re] of Object.entries(TYPO_RES)) metrics[k] = (text.match(re) ?? []).length;
  return { text, metrics };
}
const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
const MODEL = "SpeakLeash/bielik-11b-v3.0-instruct:Q4_K_M";
const OUT_DIR = process.cwd() + "/dane";
const CORPUS_DIR = path.join(OUT_DIR, "korpus");
const SYSTEM_PROMPT = "Jeste\u015B copywriterem w agencji marketingowej. Piszesz po polsku dla polskich klient\xF3w.";
const TOPICS = {
  seo: {
    blog: "Napisz artyku\u0142 blogowy (oko\u0142o 400 s\u0142\xF3w) o tym, dlaczego audyt SEO to pierwszy krok do poprawy widoczno\u015Bci strony w Google.",
    raport: "Napisz komentarz specjalisty SEO do miesi\u0119cznego raportu dla klienta. Ruch organiczny wzr\xF3s\u0142 z 3200 do 4100 wej\u015B\u0107, 12 fraz w top10, opublikowano 4 artyku\u0142y. Pi\u0119\u0107 akapit\xF3w.",
    social: "Napisz post na Facebooka agencji marketingowej o tym, \u017Ce pozycjonowanie to inwestycja d\u0142ugoterminowa.",
    email: "Napisz e-mail do klienta z propozycj\u0105 rozszerzenia wsp\xF3\u0142pracy SEO o content marketing. Klient prowadzi sklep z meblami.",
    landing: 'Napisz sekcj\u0119 "Dlaczego my" na stron\u0119 ofertow\u0105 us\u0142ugi pozycjonowania stron w agencji marketingowej.',
    poradnik: "Napisz kr\xF3tki poradnik (300 s\u0142\xF3w) dla w\u0142a\u015Bciciela firmy: jak samodzielnie sprawdzi\u0107, czy strona jest dobrze zoptymalizowana pod SEO."
  },
  google_ads: {
    blog: "Napisz artyku\u0142 blogowy (oko\u0142o 400 s\u0142\xF3w) o tym, czym r\xF3\u017Cni si\u0119 kampania w sieci wyszukiwania od Performance Max w Google Ads.",
    raport: "Napisz komentarz specjalisty do miesi\u0119cznego raportu Google Ads. Wydatek 4800 z\u0142, 156 konwersji po 31 z\u0142, CTR 4,2%. Pi\u0119\u0107 akapit\xF3w.",
    social: "Napisz post na LinkedIn agencji o najcz\u0119stszym b\u0142\u0119dzie firm prowadz\u0105cych Google Ads samodzielnie.",
    email: "Napisz e-mail do klienta z rekomendacj\u0105 zwi\u0119kszenia bud\u017Cetu Google Ads przed sezonem. Klient ma wypo\u017Cyczalni\u0119 sprz\u0119tu narciarskiego.",
    landing: "Napisz sekcj\u0119 hero i trzy korzy\u015Bci na stron\u0119 ofertow\u0105 prowadzenia kampanii Google Ads.",
    poradnik: "Napisz kr\xF3tki poradnik (300 s\u0142\xF3w): jak przygotowa\u0107 stron\u0119 docelow\u0105, \u017Ceby kampania Google Ads dowozi\u0142a konwersje."
  },
  meta_ads: {
    blog: "Napisz artyku\u0142 blogowy (oko\u0142o 400 s\u0142\xF3w) o remarketingu na Facebooku i Instagramie: jak dzia\u0142a i kiedy si\u0119 op\u0142aca.",
    raport: "Napisz komentarz specjalisty do miesi\u0119cznego raportu Meta Ads. Zasi\u0119g 89 000, 1240 klikni\u0119\u0107, 34 zapytania z formularza po 18 z\u0142. Pi\u0119\u0107 akapit\xF3w.",
    social: "Napisz post na Instagrama agencji o tym, dlaczego kreacja wideo wygrywa z grafik\u0105 statyczn\u0105.",
    email: "Napisz e-mail do klienta wyja\u015Bniaj\u0105cy, dlaczego kampania Meta Ads potrzebuje 2 tygodni na rozp\u0119d po starcie.",
    landing: "Napisz sekcj\u0119 FAQ (4 pytania z odpowiedziami) na stron\u0119 ofertow\u0105 reklam na Facebooku i Instagramie.",
    poradnik: "Napisz kr\xF3tki poradnik (300 s\u0142\xF3w): jak przygotowa\u0107 materia\u0142y graficzne do kampanii na Instagramie."
  },
  ecommerce: {
    blog: "Napisz artyku\u0142 blogowy (oko\u0142o 400 s\u0142\xF3w) o tym, jak sklep internetowy mo\u017Ce zmniejszy\u0107 liczb\u0119 porzuconych koszyk\xF3w.",
    raport: "Napisz komentarz do raportu miesi\u0119cznego dla sklepu internetowego: przych\xF3d 142 000 z\u0142, 890 zam\xF3wie\u0144, \u015Bredni koszyk 160 z\u0142, ROAS 5,2. Pi\u0119\u0107 akapit\xF3w.",
    social: "Napisz post na Facebooka sklepu internetowego zapowiadaj\u0105cy letni\u0105 wyprzeda\u017C.",
    email: "Napisz e-mail marketingowy do bazy klient\xF3w sklepu z kosmetykami naturalnymi o nowej linii produkt\xF3w.",
    landing: 'Napisz opis kategorii "Buty do biegania" dla sklepu internetowego (200 s\u0142\xF3w, pod SEO).',
    poradnik: "Napisz kr\xF3tki poradnik (300 s\u0142\xF3w) dla w\u0142a\u015Bciciela sklepu: jak pisa\u0107 opisy produkt\xF3w, kt\xF3re sprzedaj\u0105."
  },
  strony_www: {
    blog: "Napisz artyku\u0142 blogowy (oko\u0142o 400 s\u0142\xF3w) o tym, dlaczego szybko\u015B\u0107 \u0142adowania strony wp\u0142ywa na sprzeda\u017C.",
    raport: "Napisz podsumowanie dla klienta po wdro\u017Ceniu nowej strony internetowej: co zosta\u0142o zrobione i co dalej. Firma budowlana, strona z 8 podstron.",
    social: "Napisz post na Facebooka agencji pokazuj\u0105cy realizacj\u0119 nowej strony dla gabinetu stomatologicznego.",
    email: "Napisz e-mail do klienta z propozycj\u0105 od\u015Bwie\u017Cenia strony internetowej sprzed 6 lat.",
    landing: 'Napisz sekcj\u0119 "Jak pracujemy" (proces w 4 krokach) na stron\u0119 agencji tworz\u0105cej strony internetowe.',
    poradnik: "Napisz kr\xF3tki poradnik (300 s\u0142\xF3w): co przygotowa\u0107 przed zleceniem nowej strony internetowej agencji."
  }
};
const NUM_PREDICT = {
  blog: 700,
  raport: 550,
  social: 200,
  email: 350,
  landing: 400,
  poradnik: 550
};
const TEMPERATURES = [0.7, 1];
function buildBriefs() {
  const briefs = [];
  for (const [topic, formats] of Object.entries(TOPICS)) {
    for (const [format, prompt] of Object.entries(formats)) {
      briefs.push({ topic, format, prompt, numPredict: NUM_PREDICT[format] ?? 400 });
    }
  }
  return briefs;
}
async function generateOne(brief, temperature) {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: brief.prompt }
      ],
      options: { temperature, num_predict: brief.numPredict }
    })
  });
  if (!res.ok) throw new Error(`ollama HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.message?.content?.trim();
  if (!text) throw new Error("pusta odpowied\u017A z ollama");
  return text;
}
async function cmdGenerate() {
  fs.mkdirSync(CORPUS_DIR, { recursive: true });
  const briefs = buildBriefs();
  const total = briefs.length * TEMPERATURES.length;
  let done = 0;
  let generated = 0;
  for (const brief of briefs) {
    for (const temperature of TEMPERATURES) {
      done += 1;
      const id = `${brief.topic}--${brief.format}--t${temperature.toFixed(1).replace(".", "")}`;
      const file = path.join(CORPUS_DIR, `${id}.txt`);
      if (fs.existsSync(file) && fs.statSync(file).size > 100) {
        console.log(`[${done}/${total}] SKIP ${id} (ju\u017C jest)`);
        continue;
      }
      const startedAt = Date.now();
      try {
        const text = await generateOne(brief, temperature);
        fs.writeFileSync(file, text, "utf8");
        generated += 1;
        const sec = Math.round((Date.now() - startedAt) / 1e3);
        console.log(`[${done}/${total}] OK   ${id} (${text.length} znak\xF3w, ${sec}s)`);
      } catch (err) {
        console.error(`[${done}/${total}] FAIL ${id}: ${err.message}`);
      }
    }
  }
  console.log(`
Gotowe. Wygenerowano ${generated} nowych pr\xF3bek, korpus: ${CORPUS_DIR}`);
}
function loadCorpus() {
  if (!fs.existsSync(CORPUS_DIR)) {
    console.error(`Brak korpusu w ${CORPUS_DIR} \u2014 najpierw uruchom "generate".`);
    process.exit(1);
  }
  return fs.readdirSync(CORPUS_DIR).filter((f) => f.endsWith(".txt")).map((f) => ({ id: f.replace(/\.txt$/, ""), text: fs.readFileSync(path.join(CORPUS_DIR, f), "utf8") }));
}
function tokenize(text) {
  return text.toLowerCase().replace(/[^a-ząćęłńóśźż0-9\s-]/gi, " ").split(/\s+/).filter((t) => t.length > 0);
}
const TOPIC_TOKENS = /* @__PURE__ */ new Set([
  "seo",
  "google",
  "ads",
  "meta",
  "facebook",
  "facebooku",
  "instagram",
  "instagramie",
  "linkedin",
  "sklep",
  "sklepu",
  "sklepie",
  "e-commerce",
  "koszyk",
  "koszyka",
  "koszyk\xF3w",
  "z\u0142",
  "ctr",
  "roas",
  "pmax",
  "performance",
  "max",
  "strona",
  "strony",
  "stronie",
  "stron",
  "stron\u0119",
  "internetowa",
  "internetowej",
  "internetowe",
  "wynik",
  "wyniki",
  "wynikach",
  "wynik\xF3w",
  "wyszukiwania",
  "wyszukiwarki",
  "wyszukiwarce",
  "pozycjonowanie",
  "pozycjonowania",
  "kampania",
  "kampanii",
  "kampanie",
  "reklama",
  "reklamy",
  "reklam",
  "klient",
  "klienta",
  "klient\xF3w",
  "klienci",
  "bud\u017Cet",
  "bud\u017Cetu",
  "konwersji",
  "konwersje",
  "produkt",
  "produkty",
  "produkt\xF3w",
  "zam\xF3wie\u0144",
  "tre\u015Bci",
  "tre\u015B\u0107",
  "s\u0142owa",
  "s\u0142\xF3w",
  "kluczowe",
  "kluczowych"
]);
const FUNCTION_TOKENS = /* @__PURE__ */ new Set([
  "a",
  "i",
  "w",
  "z",
  "ze",
  "na",
  "do",
  "od",
  "po",
  "za",
  "o",
  "u",
  "si\u0119",
  "nie",
  "to",
  "\u017Ce",
  "\u017Ceby",
  "jak",
  "jest",
  "s\u0105",
  "by\u0107",
  "by\u0142",
  "by\u0142a",
  "by\u0142o",
  "ma",
  "maj\u0105",
  "mo\u017Ce",
  "mo\u017Cna",
  "przez",
  "dla",
  "ich",
  "jego",
  "jej",
  "twoja",
  "tw\xF3j",
  "nasz",
  "nasza",
  "co",
  "kt\xF3ry",
  "kt\xF3ra",
  "kt\xF3re",
  "kt\xF3rych",
  "oraz",
  "ale",
  "lub",
  "albo",
  "czy",
  "tym",
  "tego",
  "te\u017C",
  "tak\u017Ce",
  "przy",
  "bez",
  "pod",
  "nad"
]);
function mineNgrams(docs) {
  const docFreq = /* @__PURE__ */ new Map();
  const totalFreq = /* @__PURE__ */ new Map();
  for (const doc of docs) {
    const tokens = tokenize(doc.text);
    const seenInDoc = /* @__PURE__ */ new Set();
    for (const n of [2, 3, 4]) {
      for (let i = 0; i + n <= tokens.length; i += 1) {
        const gramTokens = tokens.slice(i, i + n);
        if (gramTokens.some((t) => TOPIC_TOKENS.has(t))) continue;
        if (gramTokens.some((t) => /^\d+$/.test(t))) continue;
        if (gramTokens.every((t) => FUNCTION_TOKENS.has(t))) continue;
        const gram = gramTokens.join(" ");
        totalFreq.set(gram, (totalFreq.get(gram) ?? 0) + 1);
        if (!seenInDoc.has(gram)) {
          seenInDoc.add(gram);
          docFreq.set(gram, (docFreq.get(gram) ?? 0) + 1);
        }
      }
    }
  }
  const minDocs = Math.max(3, Math.floor(docs.length * 0.08));
  const known = new Set(ALL_PHRASES_PL.map((p) => p.toLowerCase().replace(/,/g, "")));
  return [...docFreq.entries()].filter(([gram, df]) => df >= minDocs && !known.has(gram)).map(([gram, df]) => ({ ngram: gram, docFreq: df, totalFreq: totalFreq.get(gram) ?? 0 })).sort((a, b) => b.docFreq - a.docFreq || b.totalFreq - a.totalFreq);
}
function mineSentenceStarters(docs) {
  const starters = /* @__PURE__ */ new Map();
  for (const doc of docs) {
    const sentences = doc.text.split(/(?<=[.!?])\s+|\n+/).filter((s) => s.trim().length > 10);
    for (const sentence of sentences) {
      const tokens = tokenize(sentence).slice(0, 3);
      if (tokens.length < 2) continue;
      for (const n of [2, 3]) {
        if (tokens.length < n) continue;
        const key = tokens.slice(0, n).join(" ");
        if (tokens.slice(0, n).some((t) => TOPIC_TOKENS.has(t))) continue;
        starters.set(key, (starters.get(key) ?? 0) + 1);
      }
    }
  }
  return starters;
}
function cmdAnalyze() {
  const docs = loadCorpus();
  if (docs.length === 0) {
    console.error("Korpus pusty.");
    process.exit(1);
  }
  const phraseHits = /* @__PURE__ */ new Map();
  const phraseDocs = /* @__PURE__ */ new Map();
  for (const phrase of ALL_PHRASES_PL) {
    const needle = phrase.toLowerCase();
    let total = 0;
    let inDocs = 0;
    for (const doc of docs) {
      const hay = doc.text.toLowerCase();
      let idx = 0;
      let count = 0;
      while ((idx = hay.indexOf(needle, idx)) !== -1) {
        count += 1;
        idx += needle.length;
      }
      total += count;
      if (count > 0) inDocs += 1;
    }
    if (total > 0) {
      phraseHits.set(phrase, total);
      phraseDocs.set(phrase, inDocs);
    }
  }
  const typoTotals = {
    emDashes: 0,
    enDashes: 0,
    smartQuotes: 0,
    apostrophes: 0,
    ellipsis: 0,
    nbsp: 0,
    zeroWidth: 0,
    markdown: 0
  };
  let docsWithEmDash = 0;
  for (const doc of docs) {
    const { metrics } = normalizeTypography(doc.text);
    for (const key of Object.keys(typoTotals)) {
      typoTotals[key] += metrics[key];
    }
    if (metrics.emDashes + metrics.enDashes > 0) docsWithEmDash += 1;
  }
  const ngrams = mineNgrams(docs).slice(0, 80);
  const starters = [...mineSentenceStarters(docs).entries()].filter(([, count]) => count >= 6).sort((a, b) => b[1] - a[1]).slice(0, 40);
  const struct = {
    otoPreamble: 0,
    // teksty otwierane asystenckim "Oto ..."
    titleCaseHeads: 0,
    // nagłówki Title Case (Każde Słowo Wielką Literą)
    questions: 0,
    // pytania łącznie
    docsManyQuestions: 0,
    // teksty z >=3 pytaniami (maniera retoryczna)
    exclamations: 0,
    docsManyExcl: 0,
    emoji: 0,
    docsWithEmoji: 0
  };
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu;
  for (const doc of docs) {
    if (/^\s*(\*\*)?oto\s/i.test(doc.text)) struct.otoPreamble += 1;
    const lines2 = doc.text.split("\n").map((l) => l.trim()).filter(Boolean);
    for (const line of lines2.slice(0, 6)) {
      if (line.length > 90) continue;
      const words = line.replace(/[*#"']/g, "").split(/\s+/).filter((w) => /[a-ząćęłńóśźż]/i.test(w));
      if (words.length < 4) continue;
      const caps = words.filter((w) => /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(w)).length;
      if (caps / words.length >= 0.7) {
        struct.titleCaseHeads += 1;
        break;
      }
    }
    const q = (doc.text.match(/\?/g) ?? []).length;
    const ex = (doc.text.match(/!/g) ?? []).length;
    const em = (doc.text.match(emojiRe) ?? []).length;
    struct.questions += q;
    struct.exclamations += ex;
    struct.emoji += em;
    if (q >= 3) struct.docsManyQuestions += 1;
    if (ex >= 3) struct.docsManyExcl += 1;
    if (em > 0) struct.docsWithEmoji += 1;
  }
  const lines = [];
  lines.push("# Sonda manier Bielika 11B v3 - raport");
  lines.push("");
  lines.push(`Korpus: ${docs.length} tekst\xF3w (5 temat\xF3w bran\u017Cowych x 6 format\xF3w x 2 temperatury).`);
  lines.push(`Model: ${MODEL}, prompty bez instrukcji anty-slop (naturalna maniera).`);
  lines.push("");
  lines.push("## 1. Potwierdzone frazy z naszej listy (ludzka-twarz)");
  lines.push("");
  lines.push("| Fraza | Wyst\u0105pie\u0144 | W ilu tekstach |");
  lines.push("|---|---|---|");
  for (const [phrase, total] of [...phraseHits.entries()].sort((a, b) => b[1] - a[1])) {
    lines.push(`| ${phrase} | ${total} | ${phraseDocs.get(phrase)}/${docs.length} |`);
  }
  lines.push("");
  lines.push("## 2. Typografia AI w korpusie");
  lines.push("");
  lines.push(`- em-dash: ${typoTotals.emDashes}, en-dash: ${typoTotals.enDashes} (teksty z d\u0142ugim my\u015Blnikiem: ${docsWithEmDash}/${docs.length})`);
  lines.push(`- smart quotes: ${typoTotals.smartQuotes}, apostrofy typograficzne: ${typoTotals.apostrophes}`);
  lines.push(`- wielokropek Unicode: ${typoTotals.ellipsis}, NBSP: ${typoTotals.nbsp}, zero-width: ${typoTotals.zeroWidth}`);
  lines.push(`- markdown bold w plain-text: ${typoTotals.markdown}`);
  lines.push("");
  lines.push("## 2b. Maniery strukturalne");
  lines.push("");
  lines.push(`- asystenckie preambu\u0142y "Oto ...": ${struct.otoPreamble}/${docs.length} tekst\xF3w`);
  lines.push(`- nag\u0142\xF3wki Title Case (Ka\u017Cde S\u0142owo Wielk\u0105): ${struct.titleCaseHeads}/${docs.length} tekst\xF3w`);
  lines.push(`- pytania: ${struct.questions} \u0142\u0105cznie, tekst\xF3w z >=3 pytaniami: ${struct.docsManyQuestions}/${docs.length}`);
  lines.push(`- wykrzykniki: ${struct.exclamations} \u0142\u0105cznie, tekst\xF3w z >=3: ${struct.docsManyExcl}/${docs.length}`);
  lines.push(`- emoji: ${struct.emoji} \u0142\u0105cznie, w ${struct.docsWithEmoji}/${docs.length} tekstach`);
  lines.push("");
  lines.push("## 3. Kandydaci na NOWE frazy (n-gramy, do r\u0119cznej akceptacji)");
  lines.push("");
  lines.push("Pr\xF3g: n-gram w >=15% tekst\xF3w, bez token\xF3w tematycznych, bez fraz ju\u017C znanych.");
  lines.push("");
  lines.push("| N-gram | Tekst\xF3w | Wyst\u0105pie\u0144 |");
  lines.push("|---|---|---|");
  for (const stat of ngrams) {
    lines.push(`| ${stat.ngram} | ${stat.docFreq}/${docs.length} | ${stat.totalFreq} |`);
  }
  lines.push("");
  lines.push("## 4. Najcz\u0119stsze startery zda\u0144");
  lines.push("");
  lines.push("| Starter | Zda\u0144 |");
  lines.push("|---|---|");
  for (const [starter, count] of starters) {
    lines.push(`| ${starter} | ${count} |`);
  }
  lines.push("");
  const reportPath = path.join(OUT_DIR, "REPORT.md");
  fs.writeFileSync(reportPath, lines.join("\n"), "utf8");
  console.log(`Raport zapisany: ${reportPath}`);
  console.log(`Znane frazy z trafieniami: ${phraseHits.size}/${ALL_PHRASES_PL.length}`);
  console.log(`Kandydat\xF3w n-gram: ${ngrams.length}, starter\xF3w: ${starters.length}`);
}
const cmd = process.argv[2];
if (cmd === "generate") {
  await cmdGenerate();
} else if (cmd === "analyze") {
  cmdAnalyze();
} else {
  console.log("U\u017Cycie: sonda.mjs generate | analyze");
  process.exit(1);
}
