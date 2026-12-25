"use strict";

// Illustrated Input reader. All course text comes from JSON under the course directory
// (default content/cy/, override with ?course=<path>). The interface is always English:
// strings below are the defaults, and a course may override them in ui_strings.en.

const Core = window.IllustratedCore;

const UI_DEFAULTS = {
  skip: "Skip to the text", nav_lessons: "Lessons", contents: "Contents",
  continue: "Continue", start: "Start reading", contents_start: "Start", contents_continue: "Continue · Chapter {n}", how_to_read: "How to read this book",
  part: "Part", lesson: "Lesson", lessons_range: "Lessons {from}–{to}", planned: "coming soon",
  readings: "Readings", reading: "Reading", readings_count: "{n} readings", chapters_count: "{n} chapters", readings_range: "Readings {from}–{to}", contents_continue_reading: "Continue · Reading {n}",
  drills: "Speaking drills",
  browse_readings: "Browse readings", about_readings: "About these readings", resume_reading: "Continue · {title}",
  next_work_part: "Next part of this work", previous_work_part: "Previous part of this work", work_parts: "Parts of this work",
  anki_reading: "Download Anki cards for this reading", anki_reading_empty: "No Anki cards for this reading yet.",
  hide_notes: "Hide notes", show_notes: "Show notes", notes: "Notes",
  macrons: "Macrons", gloss_hover: "Popups on hover",
  grammar: "Grammar", grammar_note_en: "Note (English)",
  in_story: "in the story", pensa: "Exercises", oral_mode: "Oral mode", check: "Check", reveal: "Show",
  retry: "Try again", reveal_all: "Show all", show_answer: "Show answer", hide_answer: "Hide answer", example: "Example", correct: "Correct!",
  correct_letters: "Correct, but use: {answer}", ambiguous_letters: "Did you mean {answer}?",
  case_hint: "Almost! Case?", number_hint: "Almost! Number?", tense_hint: "Almost! Tense?", mood_hint: "Almost! Mood?",
  japanese_spelling_hint: "Almost: check voicing and spelling.",
  accent_hint: "Almost: check the accents.", capitalisation_hint: "Almost: check the capitalisation.", mutation_hint: "Almost: mutation?",
  wrong: "Not yet.", empty: "Type an answer first.", answer: "Answer", model_answer: "Answer",
  rubric: "Check", self_yes: "I had it", self_no: "Not yet", key_terms: "Key words", word_bank: "Word bank",
  item: "Question {n}", blank: "blank {n}", vocabulary: "Vocabulary", words_count: "{n} words", lexical_senses_count: "{n} lexical senses",
  anki_lesson: "Anki: this lesson",
  anki_cumulative: "Anki: lessons 1–{n}", anki_done: "Anki: {n} cards", anki_empty: "No Anki cards for this lesson yet.",
  next: "Next", previous: "Previous", enlarge: "Enlarge picture", close: "Close", loading: "Opening the course…",
  status_draft: "draft", status_reviewed: "reviewed", status_published: "published",
  gender_m: "m.", gender_f: "f.", load_error: "The course could not be opened.",
  serve_hint: "Run this site through a local web server (python -m http.server) rather than opening index.html directly.",
  listen_chapter: "Listen to this chapter", audio_minutes: "{n} min",
  gender_n: "n.", course_select: "Course", workbook: "Workbook", obrazec: "Example",
  skip_exercise: "Skip", skipped: "Skipped", unskip: "Undo", correct_yo: "Correct! (ё)", ending_hint: "Almost! The ending?",
  aspect_hint: "Almost! Aspect?", lookalike_warning: "Latin letters ({chars}) were replaced by Cyrillic ones.",
  latin_warning: "Latin letters: {chars}. Switch the keyboard layout?", pronunciation: "Pronunciation",
  stepper: "Steps", step_read: "Read {n}", step_exercises: "Workbook {n}", step_grammar: "Grammar",
  step_pensa: "Exercises", step_write: "Write", step_reread: "Re-read", step_anki: "Anki",
  words_with_history: "Words with a history", note_en: "Note (English)",
  afterword: "Afterword", whats_next: "What next", napishi: "Write", napishi_draft: "Your text",
  napishi_rewrite: "Corrected version", napishi_mark: "Choose one or two of your sentences and write corrected versions of them below.",
  napishi_typical: "Typical errors", model_answers: "Model answers",
  copy_feedback: "Copy for feedback", copied: "Copied.", copy_failed: "Could not copy. Select the text below and copy it yourself.",
  feedback_task: "Task", feedback_text: "Learner's text", feedback_rewrite: "Learner's corrected version",
  feedback_prompt: "You are an experienced language teacher. Correct the learner's text below: rewrite it correctly with as few changes as possible, list each error as wrong → right with a short explanation of the rule, say what is good, and give one short exercise on the most important error.",
  words_typed: "{n} words", ex_type_okonchaniya: "Endings", ex_type_preobrazovanie: "Transform",
  ex_type_podstanovka: "Substitute", ex_type_otvet: "Answer", ex_type_soedini: "Join", ex_type_rasstav: "Word order",
  ex_type_napishi: "Write",
  anki_include_known: "Include words I already know",
  anki_deck_lesson: "Anki deck with audio: this chapter", anki_deck_course: "Anki deck with audio: whole course",
  anki_deck_size: "{n} cards, {size} MB", anki_deck_pending: "The Anki deck for this chapter is being prepared.",
  anki_deck_hint: "Open the file in Anki to import it. Importing a newer version later updates the cards and keeps your progress.",
  custom: "custom", families: "Word families",
  family_non_compositional: "The meaning cannot be predicted from the parts.", reveal_english: "English meaning",
  vocabulary_knew: "Knew it", vocabulary_context: "Got it from context", vocabulary_no: "No",
  vocabulary_export: "Export self-check (JSON)", chapters: "Chapters", back_to_chapter: "Back to the chapter",
  back_to_exercise: "Back to the exercise", back_to_grammar: "Back to the grammar", back_to_place: "Back to where you were",
  no_exercises: "This chapter has no workbook exercises.",
  open_workbook: "Workbook for this chapter",
  gloss_keys: "Use Left and Right arrow keys to move between words; Enter or Space opens a gloss; Tab moves to its link, if it has one; Escape closes it."
};
const PENSA_HINTS_EN = {
  A: "Change each sentence as in the example.",
  B: "Fill each gap with a word from the list. Watch the mutation.",
  C: "Answer from the story aloud, then press Show answer."
};
const POS_EN = {
  noun: "n.", verb: "v.", adjective: "adj.", adverb: "adv.", preposition: "prep.", conjunction: "conj.",
  pronoun: "pron.", particle: "part.", phrase: "phr.", interjection: "interj.", numeral: "num.", article: "art.",
  name: "name", "proper noun": "name", "conditional verb": "v.", pattern: "patt."
};

const state = {
  baseUrl: null, course: null, lessons: new Map(), lexicon: undefined, current: null,
  notesHidden: false, macrons: false, glossHover: false, oral: false, drafts: new Map(), activeField: null, view: null,
  index: null, indexEntry: null, book: "chapter", navBook: null, known: undefined, primer: null
};
const $ = (selector, root = document) => root.querySelector(selector);

// ------------------------------------------------------------------ helpers

function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") el.className = value;
    else if (key === "text") el.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

const pendingStorage = new Map();
function store(key, value, cacheFailure = true) {
  const full = `illustrated-input:${key}`;
  if (value === undefined && pendingStorage.has(full)) return pendingStorage.get(full);
  try {
    if (value === undefined) return localStorage.getItem(full);
    if (value === null) localStorage.removeItem(full); else localStorage.setItem(full, value);
    pendingStorage.delete(full);
  } catch {
    // Cache scalar preferences only; record snapshots must not hide newer storage.
    if (cacheFailure && value !== undefined) pendingStorage.set(full, value === null ? null : String(value));
  }
  return null;
}

// Per-course storage: illustrated-input:<course-id>:<name>. A setting falls back to its
// old global key, so preferences made before courses were separated carry over.
function courseKey(name) { return `${state.course?.id || "course"}:${name}`; }
function setting(name, legacy) {
  const own = store(courseKey(name));
  return own !== null ? own : (legacy ? store(legacy) : null);
}
const pendingRecords = new Map();
function readJSONStore(name, fallback = {}) {
  let data;
  try { data = JSON.parse(store(courseKey(name)) || "null") ?? fallback; } catch { data = fallback; }
  for (const { path, value } of pendingRecords.get(courseKey(name))?.values() || []) {
    if (name === "workbook") {
      const record = data[path[0]] ||= { skipped: {}, items: {} };
      record.skipped ||= {}; record.items ||= {};
      // Defaults are not pending edits: preserve another tab's actual attempt count.
      if (path[1] === "items" && value !== undefined) record.items[path[2]] ||= { tries: 0 };
    }
    let node = data;
    for (const key of path.slice(0, -1)) node = node[key] ||= {};
    if (value === undefined) delete node[path.at(-1)]; else node[path.at(-1)] = value;
  }
  return data;
}
function writeJSONStore(name, value) { store(courseKey(name), JSON.stringify(value), false); }

// Workbook and draft writes retain only local edits, including deletion tombstones.
// Overlay them on fresh storage so other tabs' unrelated additions/removals survive.
function writeRecords(name, changes) {
  const key = courseKey(name);
  if (!pendingRecords.has(key)) pendingRecords.set(key, new Map());
  const pending = pendingRecords.get(key);
  for (const [path, value] of changes) pending.set(JSON.stringify(path), { path, value });
  const all = readJSONStore(name);
  try {
    localStorage.setItem(`illustrated-input:${key}`, JSON.stringify(all));
    pendingRecords.delete(key);
  } catch { /* field changes remain pending for this page session */ }
}

function targetLang() { return state.course?.language?.code || state.course?.language_code || "cy"; }
function uiLangOfCourse() { return state.course?.ui_lang || targetLang(); }

// course.ui_strings is either flat (target language) or keyed by language
// ({cy: {...}, en: {...}}). Our key names first, then the course's names for them.
const UI_ALIASES = {
  contents: ["course_contents"], lesson: ["chapter"], pensa: ["exercises"], grammar_note_en: ["nodyn"],
  retry: ["try_again"], accent_hint: ["almost_circumflex"], self_yes: ["self_check_yes"], self_no: ["self_check_no"],
  anki_lesson: ["anki"], nav_lessons: ["course_contents"]
};
function courseStrings(lang) {
  const table = state.course?.ui_strings;
  if (!table) return null;
  if (table[lang] && typeof table[lang] === "object") return table[lang];
  const nested = Object.values(table).some((value) => value && typeof value === "object");
  return lang === uiLangOfCourse() && !nested ? table : null;
}
function lookup(table, key) {
  if (!table) return undefined;
  for (const name of [key, ...(UI_ALIASES[key] || [])]) if (typeof table[name] === "string") return table[name];
  return undefined;
}
function format(text, vars) {
  let out = String(text).replace(/\{(\w+)\}/g, (_, key) => (vars?.[key] ?? `{${key}}`));
  if (vars?.n !== undefined) out = out.replace(/(\d\s*[–-]\s*)N\b/, `$1${vars.n}`);
  return out;
}
// Interface string: the course's English string, else the built-in English default.
// [text, lang] pairs keep the lang attribute explicit beside target-language content.
function t(key, vars) { return format(lookup(courseStrings("en"), key) ?? UI_DEFAULTS[key] ?? key, vars); }
function tl(key, vars) { return [t(key, vars), "en"]; }
function ui(tag, key, props = {}, vars) {
  const [text, lang] = tl(key, vars);
  return h(tag, { ...props, lang }, text);
}
// Course-language label for exported content (Anki card text, the feedback request).
function courseString(key, vars) {
  return format(lookup(courseStrings(uiLangOfCourse()), key) ?? UI_DEFAULTS[key] ?? key, vars);
}

// ------------------------------------------------------------------ course features

function capability(name) { return state.course?.capabilities?.[name] === true; }
let vocabularyStorage = null;
let vocabularyStorageCourse = null;
function vocabularyStore() {
  if (!vocabularyStorage || vocabularyStorageCourse !== state.course.id) {
    vocabularyStorage = Core.createVocabularyStore(safeStorage(), state.course.id);
    vocabularyStorageCourse = state.course.id;
  }
  return vocabularyStorage;
}

// Keep the typed text intact; show the exact transliteration used by the checker.
function typingPreview(field) {
  const checker = courseChecker();
  const transliterate = checker === Core.ru && window.RussianInput ? Core.ru.transliterate
    : checker === Core.grc && window.GreekInput ? window.GreekInput.transliterate : null;
  if (!transliterate) return null;
  const preview = h("span", { class: "greek-preview", lang: targetLang(), "aria-live": "polite" });
  // Only useful while the learner types Latin letters.
  const update = () => {
    const latin = /[A-Za-z]/.test(field.value);
    preview.hidden = !latin;
    preview.textContent = latin ? transliterate(field.value) : "";
  };
  field.addEventListener("input", update);
  update();
  return preview;
}
// Compose й/ё first so only remaining combining marks are skipped when counting.
function firstLetters(answer, count) {
  return Array.from(answer.normalize("NFC").replace(/\p{M}/gu, "")).slice(0, count || 0).join("");
}

function inputWithPreview(field) {
  const preview = typingPreview(field);
  return preview ? h("span", { class: "input-preview" }, field, preview) : field;
}

function inflectingCourse() { return Core.isInflectingCourse(state.course); }
function courseChecker() { return Core.answerChecker(state.course); }
function cyrillicCourse() {
  const script = state.course?.language?.script || state.course?.script;
  return script ? /^cyrl/i.test(script) : ["ru", "uk", "be", "bg", "sr", "mk"].includes(targetLang());
}

function resolve(path) { return new URL(path, state.baseUrl).href; }

async function loadJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status}).`);
  return response.json();
}

function courseDir(param) {
  return new URL(param.endsWith(".json") ? param.replace(/[^/]*$/, "") : param.replace(/\/?$/, "/"), location.href);
}

// The course index (content/courses.json): published and draft courses are offered in
// the selector; planned and hidden ones are not (an explicit ?course=<id> still opens them).
function visibleCourses(index = state.index) {
  return (index?.courses || []).filter((course) => course?.id && course.path && course.listed !== false && !["planned", "hidden"].includes(course.status));
}

// ?course=<id or path>, else the last course opened, else the index default, else content/cy/.
function pickCourse(index) {
  const param = new URLSearchParams(location.search).get("course");
  const all = index?.courses || [];
  if (param) {
    const byId = all.find((course) => course.id === param);
    if (byId) return { base: courseDir(byId.path), entry: byId };
    const candidate = courseDir(param);
    if (candidate.origin === location.origin) {
      return { base: candidate, entry: all.find((course) => courseDir(course.path).href === candidate.href) || null };
    }
  }
  const list = visibleCourses(index);
  const last = store("last-course");
  const entry = list.find((course) => course.id === last) || list.find((course) => course.id === index?.default) || list[0];
  if (entry) return { base: courseDir(entry.path), entry };
  return { base: new URL("content/cy/", location.href), entry: null };
}

async function loadIndex() {
  try { return await loadJSON(new URL("content/courses.json", location.href).href); }
  catch { return null; }
}

function courseHref(course) {
  const url = new URL(location.href);
  url.search = `?course=${encodeURIComponent(course.id)}`;
  url.hash = "";
  return url.href;
}

// A native header selector keeps course navigation keyboard and screen-reader accessible.
function renderCourseSwitch() {
  const box = $("#course-switch");
  if (!box) return;
  const list = visibleCourses();
  const current = state.course?.id;
  const listed = list.some((course) => course.id === current) ? list : [{ id: current, title: state.course?.title, language: targetLang() }, ...list];
  const tagged = (course) => course.id === current ? Boolean(state.course?.custom || course.custom) && capability("custom_tag") : course.custom && course.capabilities?.custom_tag === true;
  const select = h("select", { id: "course-select" }, listed.map((course) =>
    h("option", { value: course.id, lang: course.language || null },
      `${course.language_name || course.language || ""} — ${course.title || course.id}${tagged(course) ? ` (${t("custom")})` : ""}`)));
  select.value = current;
  select.addEventListener("change", () => {
    const course = listed.find((entry) => entry.id === select.value);
    if (course) location.href = courseHref(course);
  });
  box.replaceChildren(ui("label", "course_select", { class: "visually-hidden", id: "course-switch-label", for: "course-select" }), select);
  box.hidden = false;
}

function toast(message, lang) {
  const el = $("#toast");
  el.textContent = message;
  el.lang = lang || document.documentElement.lang;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2800);
}

// ------------------------------------------------------------------ Russian text helpers
// DOM-free; exported for tests as globalThis.IllustratedReader. Answer checking itself is
// core.js's Core.ru; stripStress (with its offset map) and the stepper
// are candidates for core.js (docs/reader-ru-notes.md §4).

const ACUTE = "\u0301";

// Match stress-free text, with map[i] giving the corresponding UTF-16 offset
// in the original (including the end of the text).
function stripStress(source) {
  const text = String(source ?? "");
  if (!text.includes(ACUTE)) {
    const map = Array.from({ length: text.length + 1 }, (_, i) => i);
    return { text, map };
  }
  let out = "";
  const map = [];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === ACUTE) continue;
    map.push(i);
    out += text[i];
  }
  map.push(text.length);
  return { text: out, map };
}

function latinLetters(value) { return [...new Set(String(value ?? "").match(/[A-Za-z]/g) || [])]; }

// Answer checking for Russian is core.js's (Core.ru: normalise, foldYo, fixLookalikes,
// checkResponse = the §8.3 ladder). The reader adds only what core does not hold:
// the forms table with normalised keys, and lexeme → forms for key-term matches.
function formsTable(lesson, ru) {
  const table = {};
  for (const [token, value] of Object.entries(lesson?.answer_forms || {})) table[ru.normalise(token)] = value;
  return table;
}

function lexemeFormsIndex(lesson, lexicon, ru) {
  const key = (value) => ru.foldYo ? ru.foldYo(ru.normalise(value)) : ru.normalise(value);
  const byLexeme = new Map();
  const add = (id, forms) => {
    if (!id) return;
    if (!byLexeme.has(id)) byLexeme.set(id, new Set());
    for (const form of forms || []) if (form) byLexeme.get(id).add(key(String(form).replace(/\([^)]*\)/g, " ").split(/[,/]/)[0]));
  };
  for (const value of Object.values(lesson?.answer_forms || {})) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      add(entry?.lexeme_id, [entry?.lemma, ...(entry?.forms || [])]);
      if (entry?.aspect_partner) add(entry.aspect_partner.lexeme_id, [entry.aspect_partner.lemma, ...(entry.aspect_partner.forms || [])]);
    }
  }
  for (const [id, forms] of Object.entries(lesson?.lexeme_forms || {})) add(id, forms);
  for (const entry of lexicon?.entries || []) {
    add(entry.id, [entry.lemma, entry.stressed, ...(entry.forms || []).flatMap((form) => (typeof form === "string" ? [form] : [form.form, form.stressed]))]);
  }
  return { byLexeme, key };
}

// Key term found when any token of the text is a known form of the lexeme (or its lemma).
function containsLexeme(text, index, lexemeId, lemma) {
  const typed = index.key(text);
  const tokens = new Set(typed.split(" ").filter(Boolean));
  if (!tokens.size) return false;
  const known = new Set(index.byLexeme.get(lexemeId) || []);
  if (lemma) known.add(index.key(lemma));
  for (const form of known) {
    if (form.includes(" ") ? ` ${typed} `.includes(` ${form} `) : tokens.has(form)) return true;
  }
  return false;
}

function commonPrefix(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
}

// Lexemes the owner already knows (design §10.3): plan/baseline.json `known` (lemmas or IDs)
// plus plan rows marked "baseline": "known", exactly as scripts/anki-export.mjs knownFromPlan.
function knownList(baseline, plan) {
  const rows = (plan?.chapters ?? []).flatMap((chapter) => [...(chapter.new_lexemes ?? []), ...(chapter.open_slot_words ?? [])]);
  return [...new Set([...(baseline?.known ?? []), ...rows.filter((row) => row.baseline === "known").map((row) => row.id)])];
}

// ------------------------------------------------------------------ chapter steps (design §9)

const STEP_KINDS = ["read", "exercises", "grammar", "pensa", "write", "workbook", "reread", "anki"];

// The workbook is a separate book (as LLPSI's Exercitia): a chapter is its story, grammar
// and Pensa, and the section exercises live on #<lesson>/workbook, reached from the
// course bar. Stepper courses get it unless exercise_book: false; others opt in with
// exercise_book: true. A chapter without section exercises has no workbook.
function exerciseBook(course) {
  return Boolean(course) && (course.exercise_book ?? course.stepper === true);
}
function hasWorkbook(lesson, course, core = globalThis.IllustratedCore) {
  return core.storySections(lesson).some((section, i) => sectionExercises(lesson, section, i).length);
}
// Course-index view of the same rule: built course.json entries carry `workbook` (build.mjs
// computes it with hasWorkbook). Raw Books data in dev serve has no flag at all; there every
// available chapter of an exercise-book course is assumed to have one.
function entryHasWorkbook(entry, course = state.course) {
  if (!exerciseBook(course) || !available(entry)) return false;
  return Object.hasOwn(entry, "workbook") ? entry.workbook === true : true;
}
function courseHasWorkbooks() { return entries().some((entry) => entryHasWorkbook(entry)); }
function isWorkbookStep(stepId) { return stepId === "workbook" || /^ex-\d+$/.test(String(stepId || "")); }

function isWorkbookExercise(exercise) { return Boolean(exercise && (exercise.section_id || exercise.type || exercise.obrazec)); }
// Audio-dependent activities stay hidden while course audio is suspended.
function needsAudio(exercise) {
  return Boolean(exercise?.requires_audio || exercise?.audio_required) ||
    /^(?:dictation|diktant|listening|listen)$/i.test(String(exercise?.type || exercise?.key || ""));
}
function visibleItems(items) { return (items || []).filter((item) => !needsAudio(item)); }
function visibleExercise(exercise) {
  if (needsAudio(exercise)) return null;
  if (Array.isArray(exercise)) return visibleItems(exercise);
  const result = { ...exercise };
  for (const key of ["items", "questions"]) if (Array.isArray(result[key])) result[key] = visibleItems(result[key]);
  if (Array.isArray(result.blocks)) result.blocks = result.blocks.map(visibleExercise).filter((block) => block && pensumItemCount(block));
  return result;
}
function isNapishi(exercise) { return /^(napishi|writing)$/i.test(String(exercise?.type || "")); }

// Workbook exercises for a section (section.exercises, or lesson.exercises[] with section_id).
function sectionExercises(lesson, section, index) {
  const own = Array.isArray(section?.exercises) ? section.exercises : [];
  const shared = Array.isArray(lesson?.exercises) && lesson.exercises.some(isWorkbookExercise)
    ? lesson.exercises.filter((exercise) => exercise.section_id && (exercise.section_id === section?.id || exercise.section_id === index + 1))
    : [];
  return [...own, ...shared].filter((exercise) => !isNapishi(exercise)).map(visibleExercise).filter((exercise) => exercise && pensumItemCount(exercise));
}

function napishiOf(lesson, sections) {
  if (lesson?.napishi) return lesson.napishi;
  if (lesson?.writing) return lesson.writing;
  const pool = [...(sections || []).flatMap((section) => section.exercises || []), ...(Array.isArray(lesson?.exercises) ? lesson.exercises : [])];
  return pool.filter(isNapishi).at(-1) || null;
}

function buildSteps(lesson, { core = globalThis.IllustratedCore, course = null, roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] } = {}) {
  const sections = core.storySections(lesson);
  const book = exerciseBook(course);
  const steps = [];
  sections.forEach((section, i) => {
    const n = roman[i] || String(i + 1);
    steps.push({ id: `read-${i + 1}`, kind: "read", n });
    if (!book && sectionExercises(lesson, section, i).length) steps.push({ id: `ex-${i + 1}`, kind: "exercises", n });
  });
  const pensa = pensaGroups(lessonPensa(lesson));
  if (lesson?.grammar || lesson?.grammar_observation || lesson?.words_with_history) steps.push({ id: "grammar", kind: "grammar" });
  const hasPensaItems = pensa.some((group) => pensumItemCount(group));
  if (pensa && Object.keys(pensa).length && hasPensaItems) steps.push({ id: "pensa", kind: "pensa" });
  if (napishiOf(lesson, sections)) steps.push({ id: "write", kind: "write" });
  if (book && hasWorkbook(lesson, course, core)) steps.push({ id: "workbook", kind: "workbook" });
  steps.push({ id: "reread", kind: "reread" }, { id: "anki", kind: "anki" });
  return steps;
}

// ------------------------------------------------------------------ course

function entries() { return state.course?.lessons || state.course?.lesson_index || []; }
function entryOrder(entry, index) { return entry.order ?? index + 1; }
function available(entry) {
  const explicitPublication = state.course?.lessons?.some((lesson) => Object.hasOwn(lesson, "published"));
  return Boolean(entry.path || entry.file) && (explicitPublication ? entry.published === true : entry.status !== "planned");
}
function entryPath(entry) { return entry.path || entry.file || `lessons/${entry.id}.json`; }
function safeStorage() {
  try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => {} }; }
}
function pad(n) { return String(n).padStart(2, "0"); }

function parts() {
  const list = entries().map((entry, index) => ({ entry, order: entryOrder(entry, index) }));
  const defined = state.course?.parts || [];
  if (defined.length) {
    return defined.map((part, i) => {
      const number = part.rhan ?? part.number ?? part.id ?? i + 1;
      const from = part.from ?? part.lessons_from ?? part.first;
      const to = part.to ?? part.lessons_to ?? part.last;
      // `part.lessons` lists the members and their display order.
      const listed = Array.isArray(part.lessons) ? part.lessons : null;
      const members = list.filter(({ entry, order }) => {
        const own = entry.rhan ?? entry.part ?? entry.chast;
        if (listed) return listed.includes(entry.id);
        return own !== undefined ? Number(own) === Number(number) : order >= from && order <= to;
      });
      if (listed) members.sort((a, b) => listed.indexOf(a.entry.id) - listed.indexOf(b.entry.id));
      return { number, title: part.title_cy || part.title || "", from, to, members, source: part };
      // A listed part whose readings are not in the course yet is not shown.
    }).filter((part) => !Array.isArray(part.source.lessons) || part.members.length);
  }
  const groups = new Map();
  for (const item of list) {
    const key = item.entry.rhan ?? item.entry.part ?? item.entry.chast ?? "";
    if (!groups.has(key)) groups.set(key, { number: key, title: "", members: [] });
    groups.get(key).members.push(item);
  }
  return [...groups.values()].map((group) => ({
    ...group, from: group.members[0]?.order, to: group.members.at(-1)?.order
  }));
}

function partOf(lessonOrEntry) {
  const id = lessonOrEntry?.id;
  return parts().find((part) => part.members.some(({ entry }) => entry.id === id));
}

// Russian rubric text defaults to English through Part 2.
function lessonPart(lesson) {
  const own = lesson?.part ?? lesson?.chast ?? lesson?.rhan ?? lesson?._entry?.part ?? lesson?._entry?.chast ?? lesson?._entry?.rhan;
  if (own !== undefined) return Number(own);
  const part = partOf(lesson);
  return part && part.number !== "" ? Number(part.number) : 1;
}

function applyChrome() {
  const course = state.course;
  document.documentElement.lang = "en";
  for (const el of document.querySelectorAll("[data-ui]")) {
    const key = readingList() && el.id === "intro-link" ? "about_readings" : el.dataset.ui;
    const [text, lang] = tl(key);
    el.textContent = text; el.lang = lang;
  }
  for (const el of document.querySelectorAll("[data-ui-label]")) {
    const key = readingList() && el.dataset.uiLabel === "nav_lessons" ? "readings" : el.dataset.uiLabel;
    const [text] = tl(key);
    el.setAttribute("aria-label", text); el.title = text;
  }
  const language = typeof course.language === "object" ? course.language : {};
  $("#course-language").textContent = language.name || course.language || "";
  $("#course-language").lang = targetLang();
  $("#course-title").textContent = course.title || "";
  $("#course-title").lang = targetLang();
  $("#course-description").textContent = course.subtitle || course.description || "";
  $("#course-description").lang = targetLang();
  $("#brand-title").textContent = course.title || "Illustrated Input";
  $("#brand-title").lang = targetLang();
  $("#intro-link").hidden = !introText();
  $("#primer-link").hidden = !primerPath();
  if ($("#grammar-ref-link")) $("#grammar-ref-link").hidden = !grammarReferenceAvailable();
  $("#primer-link").textContent = primerTitle();
  if ($("#next-link")) $("#next-link").hidden = !whatsNext();
  renderCourseSwitch();
  renderNav();
}

function readingList() { return state.course?.reading_list === true; }
function lessonLabel(order) { return `${t("lesson")} ${order}`; }
// A course part with `kind: "readings"` is a supplement to the book, not one of its parts: it has
// no "Part N", is listed in its own Readings block, and its chapters are numbered as Readings from 1.
function isReadings(part) { return part?.source?.kind === "readings"; }
function readingNumber(id) {
  const ids = parts().filter(isReadings).flatMap((part) => part.members.map(({ entry }) => entry.id));
  const index = id === undefined ? -1 : ids.indexOf(id);
  return index < 0 ? null : index + 1;
}
function chapterNumber(entry, order) { return readingNumber(entry?.id) ?? order; }
function chapterLabel(entry, order) {
  if (readingList()) {
    const { title, reference } = Core.readingIdentity(entry?._entry || entry, entry);
    return reference || title;
  }
  const reading = readingNumber(entry?.id);
  return reading ? `${t("reading")} ${reading}` : lessonLabel(order);
}
// The eyebrow before a chapter label: "Part 2 · ", or a reading set's own title.
function partEyebrow(part) {
  if (!part) return null;
  if (readingList() || isReadings(part)) return part.title ? h("span", { lang: targetLang() }, `${part.title} · `) : null;
  return part.number !== "" ? h("span", { lang: tl("part")[1] }, `${t("part")} ${part.number} · `) : null;
}
// Course `drills_url`: an external page of speaking drills (https only).
function drillsUrl() {
  const url = state.course?.drills_url;
  return typeof url === "string" && /^https:\/\/[^\s"<>]+$/.test(url) ? url : null;
}

// Course `part_groups` [{ id, title, title_en, collapsed }] with `part.group`: consecutive parts of
// one group share a collapsible block. Returns [{ parts }] with `group` set for such a block.
function partBlocks(list) {
  const groups = new Map((Array.isArray(state.course?.part_groups) ? state.course.part_groups : [])
    .filter((group) => group && typeof group.id === "string").map((group) => [group.id, group]));
  const blocks = [];
  for (const part of list) {
    const group = groups.get(part.source?.group) || null;
    if (group && blocks.at(-1)?.group === group) blocks.at(-1).parts.push(part);
    else blocks.push({ group, parts: [part] });
  }
  return blocks;
}
function partTitleEn(part) {
  const text = typeof part?.source?.title_en === "string" ? part.source.title_en.trim() : "";
  return text ? h("span", { class: "part-title-en", lang: "en" }, text) : null;
}
// A group block: open unless `collapsed`, then as the reader last left it; `holdsCurrent` (the
// reading in progress is inside) opens it without changing the remembered choice.
function renderPartGroup(block, { className, holdsCurrent, body }) {
  const { group } = block;
  const key = `${state.course.id}:part-group:${group.id}`;
  const saved = store(key);
  const open = holdsCurrent || (saved ? saved === "open" : group.collapsed !== true);
  const count = block.parts.flatMap((part) => part.members).filter(({ entry }) => available(entry)).length;
  const readings = readingList() || block.parts.every(isReadings);
  const countKey = readings ? "readings_count" : "chapters_count";
  const countText = t(countKey, { n: count }).replace(count === 1 ? /s$/ : /$^/, "");
  let byReader = false;
  const details = h("details", { class: `part-group ${className}`, "data-part-group": group.id, open,
    ontoggle: () => {
      if (!byReader) return;
      byReader = false;
      store(key, details.open ? "open" : "closed");
      for (const other of document.querySelectorAll("details[data-part-group]")) {
        if (other !== details && other.dataset.partGroup === group.id && other.open !== details.open) other.open = details.open;
      }
    } },
    h("summary", { class: "part-group-summary", onclick: () => { byReader = true; } },
      h("span", { class: "part-group-title", lang: targetLang() }, group.title || ""),
      typeof group.title_en === "string" && group.title_en.trim() ? h("span", { class: "part-group-title-en", lang: "en" }, group.title_en.trim()) : null,
      h("span", { class: "part-group-count", lang: "en" }, countText)),
    body);
  return details;
}

function lessonSummary(entry) {
  const summary = typeof entry?.summary_en === "string" ? entry.summary_en.trim() : "";
  return summary ? h("span", { class: "lesson-summary", lang: "en" }, summary) : null;
}

function readingReference(reference) {
  return reference ? h("span", { class: "reading-reference" }, reference) : null;
}

function renderNav() {
  const nav = $("#lesson-nav");
  const unnumbered = readingList();
  nav.setAttribute("aria-label", t(unnumbered ? "readings" : "nav_lessons"));
  // Two books in the course bar: chapters and their workbook. The list follows the open
  // book until a tab is chosen; the tabs only switch the list, they do not navigate.
  const books = courseHasWorkbooks();
  const navBook = books ? state.navBook || (state.view === "lesson" ? state.book : "chapter") : "chapter";
  const switcher = $("#book-switch");
  const focusedBook = switcher.contains(document.activeElement) ? document.activeElement.dataset.book : null;
  switcher.hidden = !books;
  if (books) {
    switcher.replaceChildren(...[["chapter", "chapters"], ["workbook", "workbook"]].map(([book, key]) =>
      ui("button", key, { type: "button", class: "book-tab", "data-book": book, "aria-pressed": String(navBook === book),
        onclick: () => { state.navBook = book; renderNav(); } })));
    if (focusedBook) switcher.querySelector(`[data-book="${focusedBook}"]`)?.focus({ preventScroll: true });
  }
  const suffix = navBook === "workbook" ? "/workbook" : "";
  const primerRow = primerPath() && !suffix ? h("ol", { class: "lesson-list nav-primer" }, h("li", null,
    h("a", { class: "lesson-link", href: "#primer", "aria-current": state.view === "primer" ? "page" : null },
      unnumbered ? null : h("span", { class: "lesson-number", "aria-hidden": "true" }, "0"),
      h("span", { class: "lesson-name primer-entry-title", lang: "en" }, primerTitle())))) : null;
  const allParts = parts();
  const firstReadings = unnumbered ? null : allParts.find(isReadings);
  const navPart = (part) => h("section", { class: `nav-part${unnumbered || isReadings(part) ? " nav-readings" : ""}` },
    part === firstReadings ? ui("p", "readings", { class: "nav-readings-title" }) : null,
    unnumbered || isReadings(part) ? (part.title ? h("h2", { class: "nav-part-title" }, h("span", { lang: targetLang() }, part.title), partTitleEn(part)) : null)
    : part.number !== "" ? h("h2", { class: "nav-part-title" },
      h("span", { lang: tl("part")[1] }, `${t("part")} ${part.number}`),
      part.title ? h("span", { lang: targetLang() }, ` · ${part.title}`) : null, partTitleEn(part)) : null,
    h(unnumbered ? "ul" : "ol", { class: `lesson-list${unnumbered ? " catalogue-list" : ""}` }, part.members.map(({ entry, order }) => {
      const isCurrent = state.current?.id === entry.id && state.view === "lesson" && (!books || state.book === navBook);
      const { title, reference } = unnumbered ? Core.readingIdentity(entry) : { title: entry.title };
      const inner = [
        unnumbered ? null : h("span", { class: "lesson-number", "aria-hidden": "true" }, pad(chapterNumber(entry, order))),
        h("span", { class: "lesson-name", lang: targetLang() }, title || reference || (unnumbered ? t("reading") : entry.id)),
        title ? readingReference(reference) : null,
        lessonSummary(entry)
      ];
      if (!available(entry)) {
        return h("li", null, h("span", { class: "lesson-link planned" }, inner, ui("span", "planned", { class: "visually-hidden" })));
      }
      // The workbook list links only chapters that have a workbook.
      if (suffix && !entryHasWorkbook(entry)) return h("li", null, h("span", { class: "lesson-link planned" }, inner));
      return h("li", null, h("a", { class: "lesson-link", href: `#${encodeURIComponent(entry.id)}${suffix}`, "aria-current": isCurrent ? "page" : null }, inner));
    })));
  const currentId = state.view === "lesson" ? state.current?.id : null;
  nav.replaceChildren(...[primerRow].filter(Boolean), ...partBlocks(allParts).flatMap((block) => !block.group ? block.parts.map(navPart)
    : [renderPartGroup(block, { className: "nav-part-group", body: block.parts.map(navPart),
      holdsCurrent: block.parts.some((part) => part.members.some(({ entry }) => entry.id === currentId)) })]));
}

// ------------------------------------------------------------------ routing

function introText() { return state.course?.intro_en; }
function introSeenKey() { return `${state.course.id}:intro-seen`; }
function whatsNext() { return state.course?.whats_next || (state.course?.whats_next_path ? { path: state.course.whats_next_path } : null); }

const VIEWS = ["intro", "overview", "lesson", "whats-next", "primer", "grammar-reference"];
function showView(name) {
  closeGloss();
  if (name !== "lesson") stopChapterAudio();
  state.view = name;
  for (const id of VIEWS) if ($(`#${id}`)) $(`#${id}`).hidden = id !== name;
  $("#loading").hidden = true; $("#error").hidden = true;
  closeNav(false);
}

let firstRoute = true;
let routeSeq = 0;
/** Every handled navigation, including ones that only scroll the open lesson, makes any
 * view still loading (primer, grammar reference, another lesson) stale; its loading
 * indicator goes with it. The next view shows its own. */
function invalidatePendingViews() {
  routeSeq++;
  $("#loading").hidden = true;
}
/** A lazily loaded view renders only if no navigation happened meanwhile and the URL
 * still names it. */
const routeCurrent = (seq, hash) => seq === routeSeq && decodeURIComponent(location.hash.slice(1)) === hash;
async function route() {
  const seq = ++routeSeq;
  const hash = decodeURIComponent(location.hash.slice(1));
  const focus = !firstRoute;
  firstRoute = false;
  if (hash === "intro" && introText()) return showIntro(focus);
  if (hash === "whats-next" && whatsNext()) return showWhatsNext(focus);
  if (hash === "primer" && primerPath()) return showPrimer(focus, seq);
  if (hash === "grammar-reference" && grammarReferenceAvailable()) return showGrammarReference(focus, seq);
  if (!hash && introText() && !store(introSeenKey())) return showIntro(false);
  const [lessonHash, stepHash] = hash.split("/");
  const entry = entries().find((item) => item.id === lessonHash);
  if (entry && available(entry)) return openLesson(entry, focus, stepHash, seq);
  return showOverview(focus && hash !== "");
}

function focusHeading(selector) {
  const el = $(selector);
  if (!el) return;
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

// ------------------------------------------------------------------ intro

function courseCredits() {
  const credits = state.course?.credits || [];
  if (!credits.length) return null;
  // Collapsed and placed after the contents: long per-work attributions must not push the text down.
  return h("details", { class: "course-credits", lang: "en" },
    h("summary", null, `Sources and credits (${credits.length})`),
    credits.map((credit) =>
      h("p", { lang: credit.lang || "en" }, credit.text, " ",
        credit.url ? h("a", { href: credit.url, rel: "noopener" }, credit.link_text || new URL(credit.url).hostname) : null,
        credit.license ? ` · ${credit.license}` : null)));
}

// The reader's own suggestion for re-reading, under the course's "How to read this book".
function readingPasses() {
  return h("aside", { class: "reading-passes", lang: "en" },
    h("h2", null, "Reading a chapter more than once"),
    h("p", null, "Read each chapter first with its margin notes. If the chapter has a recording, listen next while you follow the text. Then re-read it with Hide notes on: the notes and underlines go and the page is plain text."));
}

function showIntro(focus) {
  const text = introText();
  const paragraphs = Array.isArray(text) ? text : String(text).split(/\n\s*\n/);
  const body = paragraphs.map((block) => {
    const lines = block.split("\n");
    if (state.course?.lang === "ja" && lines.length >= 3 && lines.every(line => /^\|.*\|$/.test(line.trim()))) {
      const cells = line => line.trim().slice(1, -1).split("|").map(cell => cell.trim());
      const rows = lines.filter(line => !/^\|[\s:|+-]+\|$/.test(line.trim()));
      return h("div", { class: "kana-reference" }, h("table", null,
        h("thead", null, h("tr", null, cells(rows[0]).map(cell => h("th", { scope: "col" }, cell)))),
        h("tbody", null, rows.slice(1).map(row => h("tr", null, cells(row).map(cell => h("td", null, cell)))))));
    }
    if (state.course?.lang === "ja" && /^#{1,3} /.test(block)) return h("h2", null, block.replace(/^#{1,3} /, ""));
    if (lines.every((line) => /^\s*[-•]\s+/.test(line))) {
      return h("ul", null, lines.map((line) => h("li", null, line.replace(/^\s*[-•]\s+/, ""))));
    }
    return h("p", null, block);
  });
  const begin = () => {
    store(introSeenKey(), "1");
    if (location.hash === "#contents") route(); else location.hash = "contents";
  };
  const introTitle = state.course.intro_title_en || (readingList() ? t("about_readings") : "How to read this book");
  $("#intro").replaceChildren(
    h("div", { class: "intro-card", lang: "en" },
      h("p", { class: "eyebrow", lang: targetLang() }, state.course.title || ""),
      h("h1", { id: "intro-title" }, introTitle),
      body, readingList() ? null : readingPasses(),
      h("div", { class: "intro-actions" }, ui("button", readingList() ? "browse_readings" : "start", { class: "button primary", type: "button", onclick: begin })),
      courseCredits())
  );
  showView("intro");
  document.title = `${introTitle} · ${state.course.title}`;
  window.scrollTo(0, 0);
  if (focus) focusHeading("#intro-title");
}

// ------------------------------------------------------------------ what next (design §13)

function paragraphsOf(text, lang) {
  const blocks = Array.isArray(text) ? text : String(text ?? "").split(/\n\s*\n/);
  return blocks.filter((block) => String(block).trim()).map((block) => {
    const lines = String(block).split("\n");
    if (lines.every((line) => /^\s*[-•]\s+/.test(line))) {
      return h("ul", { lang }, lines.map((line) => h("li", null, line.replace(/^\s*[-•]\s+/, ""))));
    }
    return h("p", { lang }, block);
  });
}

async function showWhatsNext(focus) {
  let page = whatsNext();
  if (page.path && !page.body && !page.title) {
    try { page = await loadJSON(resolve(page.path)); } catch (error) { showError(error); return; }
  }
  let list = page.lemma_list || null;
  if (page.lemma_list_path) {
    try { list = await loadJSON(resolve(page.lemma_list_path)); } catch { list = null; }
  }
  const lang = page.lang || targetLang();
  const [fallbackTitle, fallbackLang] = tl("whats_next");
  const items = list?.items || (Array.isArray(list) ? list : []);
  $("#whats-next").replaceChildren(
    h("div", { class: "intro-card next-card" },
      h("p", { class: "eyebrow", lang: targetLang() }, state.course.title || ""),
      h("h1", { id: "whats-next-title", lang: page.title ? lang : fallbackLang }, page.title || fallbackTitle),
      paragraphsOf(page.body, lang),
      items.length ? h("section", { class: "lemma-list" },
        list.title ? h("h2", { lang }, list.title) : null,
        h("ol", null, items.map((item) => h("li", null,
          h("span", { class: "lemma", lang: targetLang() }, item.lemma || item.word || ""),
          item.sense_en ? h("span", { class: "sense", lang: "en" }, ` — ${item.sense_en}`) : null)))) : null,
      h("div", { class: "intro-actions" }, ui("a", "contents", { class: "button secondary", href: "#contents" })))
  );
  showView("whats-next");
  document.title = `${page.title || fallbackTitle} · ${state.course.title}`;
  window.scrollTo(0, 0);
  if (focus) focusHeading("#whats-next-title");
}

// ------------------------------------------------------------------ Sounds and letters primer

// course.primer_path (always primer.json; build.mjs validates the shape). Fetched on first
// use; until then entry points carry the default title.
function primerPath() { return typeof state.course?.primer_path === "string" && state.course.primer_path ? state.course.primer_path : null; }
// The title comes from the page once loaded, else from the built course (primer_title_en),
// else the default: the primer itself is fetched only when the reader opens it.
function primerTitle() {
  const shipped = typeof state.course?.primer_title_en === "string" && state.course.primer_title_en.trim() ? state.course.primer_title_en.trim() : null;
  return state.primer?.title_en || shipped || "Sounds and letters";
}
let primerLoad = null;
function loadPrimer() {
  if (!primerLoad || primerLoad.course !== state.course) {
    const promise = loadJSON(resolve(primerPath())).then((data) => { state.primer = data; return data; });
    primerLoad = { course: state.course, promise };
    promise.catch(() => { if (primerLoad?.promise === promise) primerLoad = null; });
  }
  return primerLoad.promise;
}

async function showPrimer(focus, seq = routeSeq) {
  if (state.view !== "primer") $("#loading").hidden = false;
  let primer;
  try { primer = await loadPrimer(); } catch (error) { if (routeCurrent(seq, "primer")) showError(error); return; }
  if (!routeCurrent(seq, "primer")) return;
  const lang = targetLang();
  const sections = Array.isArray(primer.sections) ? primer.sections.filter((section) => section && typeof section === "object") : [];
  // Ids are namespaced per kind (primer-section-, primer-heading-, primer-practice-), so no
  // authored id can reach the page's own ids or another kind's. The build limits ids to
  // [A-Za-z0-9_-]; raw dev data with other characters is made safe here.
  const idPart = (value) => String(value ?? "").replace(/[^A-Za-z0-9_-]/g, "_");
  const sectionId = (section, i) => `primer-section-${idPart(section.id ?? i)}`;
  const headingId = (section, i) => `primer-heading-${idPart(section.id ?? i)}`;
  const jump = (id) => (event) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const table = (spec) => {
    if (!spec || !Array.isArray(spec.rows)) return null;
    const target = new Set(Array.isArray(spec.target_columns) ? spec.target_columns : []);
    const cellLang = (c) => (target.has(c) ? lang : "en");
    return tableFrame(h("table", { class: "grammar-table primer-table" },
      spec.caption_en ? h("caption", { lang: "en" }, spec.caption_en) : null,
      Array.isArray(spec.header) ? h("thead", null, h("tr", null, spec.header.map((cell, c) => h("th", { scope: "col", lang: cellLang(c) }, cell)))) : null,
      h("tbody", null, spec.rows.map((row) => h("tr", null, (Array.isArray(row) ? row : []).map((cell, c) => h("td", { lang: cellLang(c) }, cell)))))), spec.caption_en || "Table");
  };
  // Practice items keep a stable id from their own `id`: voice drills will attach audio there.
  const practice = (items) => Array.isArray(items) && items.length ? h("ul", { class: "primer-practice" }, items.map((item) => h("li", {
    id: `primer-practice-${idPart(item?.id)}`, "data-practice-id": item?.id ?? null },
    h("span", { class: "primer-practice-text", lang }, item?.text ?? ""),
    item?.en ? h("span", { class: "primer-practice-en", lang: "en" }, ` — ${item.en}`) : null,
    item?.note_en ? h("span", { class: "primer-practice-note", lang: "en" }, ` (${item.note_en})`) : null))) : null;
  $("#primer").replaceChildren(
    h("div", { class: "intro-card primer-card", lang: "en" },
      h("p", { class: "eyebrow", lang }, state.course.title || ""),
      h("h1", { id: "primer-title" }, primerTitle()),
      primer.lead_en ? h("p", { class: "primer-lead" }, primer.lead_en) : null,
      sections.length > 1 ? h("nav", { class: "primer-toc", "aria-label": "Sections" }, h("ol", null, sections.map((section, i) =>
        h("li", null, h("a", { href: "#primer", onclick: jump(sectionId(section, i)) }, section.heading_en || section.id || ""))))) : null,
      sections.map((section, i) => h("section", { class: "primer-section", id: sectionId(section, i), "aria-labelledby": headingId(section, i) },
        h("h2", { id: headingId(section, i), tabindex: "-1" }, section.heading_en || ""),
        (Array.isArray(section.paragraphs_en) ? section.paragraphs_en : []).map((text) => h("p", null, text)),
        table(section.table),
        practice(section.practice))),
      h("div", { class: "intro-actions" }, ui("a", "contents", { class: "button secondary", href: "#contents" })))
  );
  showView("primer");
  $("#primer-link").textContent = primerTitle();
  renderNav();
  document.title = `${primerTitle()} · ${state.course.title}`;
  window.scrollTo(0, 0);
  if (focus) focusHeading("#primer-title");
}

// ------------------------------------------------------------------ grammar reference

// One page listing every published chapter's grammar title and rule line; each entry opens
// to its tables and links to the chapter's grammar card. Built bundles ship the data as
// course.grammar_index_path (build.mjs, scripts/lib/grammar-index.mjs). Raw Books data (dev
// serve, no shipped workbook flags) has no index: the page then reads the lessons themselves.
function builtCourse() { return entries().some((entry) => typeof entry.workbook === "boolean"); }
function grammarIndexPath() { return typeof state.course?.grammar_index_path === "string" && state.course.grammar_index_path ? state.course.grammar_index_path : null; }
function grammarReferenceAvailable() { return !readingList() && (Boolean(grammarIndexPath()) || (!builtCourse() && entries().some(available))); }
let grammarIndexLoad = null;
function loadGrammarIndex() {
  if (!grammarIndexLoad || grammarIndexLoad.course !== state.course) {
    const course = state.course;
    const promise = grammarIndexPath()
      ? loadJSON(resolve(grammarIndexPath()))
      : Promise.all(entries().filter(available).map((entry, i) => loadJSON(resolve(entryPath(entry)))
        .then((lesson) => grammarIndexChapter(lesson, entry, entryOrder(entry, entries().indexOf(entry)))).catch(() => null)))
        .then((chapters) => ({ chapters: chapters.filter(Boolean) }));
    grammarIndexLoad = { course, promise };
    promise.catch(() => { if (grammarIndexLoad?.promise === promise) grammarIndexLoad = null; });
  }
  return grammarIndexLoad.promise;
}
// The same normalisation as scripts/lib/grammar-index.mjs (kept DOM-free).
function grammarIndexChapter(lesson, entry, order) {
  let grammar = lesson?.grammar || lesson?.grammar_observation;
  if (!grammar) return null;
  if (typeof grammar === "string") grammar = { rule_cy: grammar };
  const text = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);
  const title = text(grammar.title_cy) || text(grammar.title);
  const rule = text(grammar.rule_cy) || text(grammar.rule) || text(grammar.target_language);
  const tables = (Array.isArray(grammar.tables) ? grammar.tables : []).filter((table) => table && Array.isArray(table.rows))
    .map((table) => ({ ...(table.caption ? { caption: table.caption } : {}), ...(Array.isArray(table.header) ? { header: table.header } : {}), rows: table.rows }));
  if (!title && !rule && !tables.length) return null;
  return { id: entry.id, order, title: lesson.title || entry.title || entry.id, ...(title ? { grammar_title: title } : {}), ...(rule ? { rule } : {}), tables };
}

async function showGrammarReference(focus, seq = routeSeq) {
  if (state.view !== "grammar-reference") $("#loading").hidden = false;
  let index;
  try { index = await loadGrammarIndex(); } catch (error) { if (routeCurrent(seq, "grammar-reference")) showError(error); return; }
  if (!routeCurrent(seq, "grammar-reference")) return;
  const lang = targetLang();
  const published = new Map(entries().filter(available).map((entry) => [entry.id, entry]));
  const chapters = (Array.isArray(index?.chapters) ? index.chapters : []).filter((chapter) => chapter && published.has(chapter.id))
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  $("#grammar-reference").replaceChildren(
    h("div", { class: "intro-card grammar-ref-card", lang: "en" },
      h("p", { class: "eyebrow", lang }, state.course.title || ""),
      h("h1", { id: "grammar-reference-title" }, "Grammar reference"),
      h("p", { class: "grammar-ref-lead" }, "Each chapter's grammar point in one place. Open a chapter for its tables."),
      chapters.length ? h("ol", { class: "grammar-ref-list" }, chapters.map((chapter) => h("li", { class: "grammar-ref-item", id: `grammar-ref-${String(chapter.id).replace(/[^\w-]/g, "-")}` },
        h("details", null,
          h("summary", null,
            h("span", { class: "grammar-ref-chapter" }, h("span", { class: "chapter-number", lang: "en" }, `${chapterLabel(chapter, chapter.order)} · `), h("span", { lang }, chapter.title || "")),
            chapter.grammar_title ? h("span", { class: "grammar-ref-title", lang }, chapter.grammar_title) : null,
            chapter.rule ? h("span", { class: "grammar-ref-rule", lang }, chapter.rule) : null),
          h("div", { class: "grammar-ref-body grammar" },
            (Array.isArray(chapter.tables) ? chapter.tables : []).map((table) => renderGrammarTable(table)),
            h("p", { class: "grammar-ref-open" }, h("a", { href: `#${encodeURIComponent(chapter.id)}/grammar-card` },
              `Open the grammar of ${chapterLabel(chapter, chapter.order)}`, h("span", { "aria-hidden": "true" }, " →")))))))) 
        : h("p", null, "No chapter has a grammar note yet."),
      h("div", { class: "intro-actions" }, ui("a", "contents", { class: "button secondary", href: "#contents" })))
  );
  showView("grammar-reference");
  renderNav();
  document.title = `Grammar reference · ${state.course.title}`;
  window.scrollTo(0, 0);
  if (focus) focusHeading("#grammar-reference-title");
}

// Per-Часть afterword (English, optional, collapsed; design §2.4).
function renderAfterword(part) {
  const source = part?.source;
  if (!source?.afterword_en) return null;
  return h("details", { class: "afterword", lang: "en" },
    h("summary", null, ui("span", "afterword"), source.afterword_title_en ? h("span", { lang: "en" }, ` · ${source.afterword_title_en}`) : null),
    paragraphsOf(source.afterword_en, "en"),
    source.afterword_sources?.length ? h("ul", { class: "afterword-sources" }, source.afterword_sources.map((item) => h("li", null, item))) : null);
}

// ------------------------------------------------------------------ overview

// "Continue" reopens the last chapter opened; with none yet, "Start" opens the first.
function continueTarget() {
  const list = entries().filter(available);
  const last = list.find((entry) => entry.id === store(`${state.course.id}:last-lesson`));
  if (last) return { entry: last, resumed: true };
  return !readingList() && list.length ? { entry: list[0], resumed: false } : null;
}

function showOverview(focus) {
  const course = state.course;
  const unnumbered = readingList();
  const target = continueTarget();
  const targetOrder = target ? entryOrder(target.entry, entries().indexOf(target.entry)) : null;
  const targetReading = target && !unnumbered ? readingNumber(target.entry.id) : null;
  const resumedReading = target && unnumbered ? Core.readingIdentity(target.entry) : null;
  const allParts = parts();
  const bookParts = unnumbered ? [] : allParts.filter((part) => !isReadings(part));
  const readingParts = unnumbered ? allParts : allParts.filter(isReadings);
  const renderPart = (part) => {
    const readings = unnumbered || isReadings(part);
    const numbers = unnumbered ? [] : part.members.map(({ entry }) => readingNumber(entry.id));
    return h("section", { class: `part${readings && !unnumbered ? " readings-part" : ""}` },
      h(readings ? "h3" : "h2", { class: "part-title" },
        !readings && part.number !== "" ? h("span", { class: "part-number", lang: tl("part")[1] }, `${t("part")} ${part.number}`) : null,
        part.title ? h("span", { class: "part-name", lang: targetLang() }, part.title) : null,
        partTitleEn(part),
        readings ? (numbers.length ? h("small", { lang: tl("readings_range")[1] }, numbers.length > 1 ? t("readings_range", { from: numbers[0], to: numbers.at(-1) }) : `${t("reading")} ${numbers[0]}`) : null)
          : part.from !== undefined ? h("small", { lang: tl("lessons_range")[1] }, t("lessons_range", { from: part.from, to: part.to })) : null),
      readings && part.source?.dates ? h("p", { class: "part-dates", lang: targetLang() }, part.source.dates) : null,
      h(unnumbered ? "ul" : "ol", { class: `chapter-list${unnumbered ? " catalogue-list" : ""}` }, part.members.map(({ entry, order }) => {
        const { title, reference } = unnumbered ? Core.readingIdentity(entry) : { title: entry.title };
        const content = [
          unnumbered ? null : h("span", { class: "chapter-number", "aria-hidden": "true" }, pad(chapterNumber(entry, order))),
          h("span", { class: "chapter-title", lang: targetLang() }, title || reference || (unnumbered ? t("reading") : entry.id)),
          title ? readingReference(reference) : null,
          !available(entry) ? ui("span", "planned", { class: "chapter-state" }) : null,
          lessonSummary(entry)
        ];
        if (!available(entry)) return h("li", { class: "is-planned" }, h("span", null, content));
        return h("li", { class: entryHasWorkbook(entry) ? "has-workbook" : null },
          h("a", { href: `#${encodeURIComponent(entry.id)}` }, content),
          entryHasWorkbook(entry) ? h("a", { class: "chapter-workbook", href: `#${encodeURIComponent(entry.id)}/workbook`,
            "aria-label": [`${t("workbook")}: ${chapterLabel(entry, order)}`, entry.summary_en].filter(Boolean).join(". "), lang: "en" }, t("workbook")) : null);
      })),
      renderAfterword(part));
  };
  // Parts of one group sit together in a collapsible block that spans the contents grid.
  const renderParts = (list) => partBlocks(list).flatMap((block) => !block.group ? block.parts.map(renderPart)
    : [renderPartGroup(block, { className: "contents-part-group", body: h("div", { class: "parts" }, block.parts.map(renderPart)),
      holdsCurrent: Boolean(target?.resumed) && block.parts.some((part) => part.members.some(({ entry }) => entry.id === target.entry.id)) })]);
  $("#overview").replaceChildren(...[
    h("header", { class: "overview-header" },
      h("p", { class: "eyebrow", lang: targetLang() }, course.language?.name || ""),
      h("h1", { id: "overview-title", lang: targetLang() }, course.title || ""),
      course.subtitle ? h("p", { class: "overview-subtitle", lang: targetLang() }, course.subtitle) : null),
    h("div", { class: "overview-actions" },
      target ? h("a", { class: "button primary", id: "continue-link", href: `#${encodeURIComponent(target.entry.id)}` },
        h("span", null,
          resumedReading ? ui("span", "resume_reading", {}, { title: resumedReading.title || resumedReading.reference || t("reading") })
          : !target.resumed ? ui("span", "contents_start")
          : targetReading ? ui("span", "contents_continue_reading", {}, { n: targetReading })
          : ui("span", "contents_continue", {}, { n: targetOrder }),
          lessonSummary(target.entry))) : null,
      introText() ? ui("a", unnumbered ? "about_readings" : "how_to_read", { class: "button secondary", href: "#intro" }) : null,
      grammarReferenceAvailable() ? h("a", { class: "button secondary", href: "#grammar-reference", lang: "en" }, "Grammar reference") : null,
      drillsUrl() ? ui("a", "drills", { class: "button secondary", id: "drills-link", href: drillsUrl(), target: "_blank", rel: "noopener" }) : null,
      whatsNext() ? ui("a", "whats_next", { class: "button secondary", href: "#whats-next" }) : null),
    renderDownloads(),
    h("div", { class: "parts" }, primerPath() ? h("section", { class: "part primer-part" },
      h("ol", { class: "chapter-list" }, h("li", null, h("a", { href: "#primer" },
        unnumbered ? null : h("span", { class: "chapter-number", "aria-hidden": "true" }, "0"),
        h("span", { class: "chapter-title primer-entry-title", lang: "en" }, primerTitle()))))) : null,
      renderParts(bookParts)),
    readingParts.length ? h("section", { class: "readings", "aria-labelledby": "readings-title" },
      ui("h2", "readings", { class: "readings-title", id: "readings-title" }),
      h("div", { class: `parts${allParts.some((part) => Array.isArray(part.source?.lessons)) ? " listed-parts" : ""}` }, renderParts(readingParts))) : null,
    courseCredits()
  ].filter(Boolean));
  showView("overview");
  document.title = course.title || "Illustrated Input";
  renderNav();
  window.scrollTo(0, 0);
  if (focus) focusHeading("#overview-title");
}

function megabytes(bytes) { return Math.max(0.1, bytes / 1048576).toFixed(1); }

// Offline book files the build generated for this course (content/courses.json `downloads`).
function renderDownloads() {
  const files = state.indexEntry?.id === state.course?.id ? state.indexEntry?.downloads : null;
  if (!files?.html && !files?.epub) return null;
  const size = (bytes) => (Number.isFinite(bytes) ? ` (${megabytes(bytes)} MB)` : "");
  const link = (href, label, bytes) => h("a", { href: new URL(href, location.href).href, download: href.split("/").pop(), lang: "en" }, label, h("small", null, size(bytes)));
  return h("p", { class: "download-links", lang: "en" },
    h("span", { class: "download-label" }, "Download the book: "),
    files.html ? link(files.html, "HTML (to read offline or print)", files.html_bytes) : null,
    files.html && files.epub ? " · " : null,
    files.epub ? link(files.epub, "EPUB (e-readers)", files.epub_bytes) : null);
}

// ------------------------------------------------------------------ lesson

async function fetchLesson(entry) {
  if (state.lessons.has(entry.id)) return state.lessons.get(entry.id);
  const lesson = await loadJSON(resolve(entryPath(entry)));
  lesson._entry = entry;
  if (inflectingCourse()) await loadAnswerForms(lesson, entry);
  state.lessons.set(entry.id, lesson);
  return lesson;
}

// The forms table (design §10.5): inline answer_forms, else answer_forms_path, else the
// analyser's default sidecar analysis/<lesson file>.forms.json. Missing is fine.
async function loadAnswerForms(lesson, entry) {
  if (!lesson.answer_forms && (courseChecker() !== Core.grc || lesson.answer_forms_path)) {
    const file = entryPath(entry).split("/").pop().replace(/\.json$/, "");
    const path = lesson.answer_forms_path || `analysis/${file}.forms.json`;
    try {
      const data = await loadJSON(resolve(path));
      const table = data.answer_forms || data.forms || data;
      lesson.answer_forms = Object.fromEntries(Object.entries(table).filter(([token]) => !token.startsWith("_") && token !== "valid_words"));
      if (data.lexeme_forms && !lesson.lexeme_forms) lesson.lexeme_forms = data.lexeme_forms;
      if (data.valid_words && !lesson.answer_valid_words) lesson.answer_valid_words = data.valid_words;
    } catch { /* no table: the ladder skips the ending and aspect rungs */ }
  }
  const lexicon = await loadLexicon();
  lesson._formsTable = formsTable(lesson, courseChecker());
  lesson._lexemeForms = lexemeFormsIndex(lesson, lexicon, courseChecker());
}

async function openLesson(entry, focus = true, stepId = null, seq = routeSeq) {
  const hash = location.hash;
  if (chapterPlayer && chapterPlayer.lesson.id !== entry.id) stopChapterAudio();
  if (state.view !== "lesson") { $("#loading").hidden = false; }
  try {
    const lesson = await fetchLesson(entry);
    if (seq !== routeSeq || hash !== location.hash) return;
    state.current = lesson;
    // A workbook URL of a chapter without a workbook (old or shared link) opens the chapter.
    const wantsWorkbook = exerciseBook(state.course) && isWorkbookStep(stepId);
    const workbook = wantsWorkbook && hasWorkbook(lesson, state.course, Core);
    if (wantsWorkbook && !workbook) {
      history.replaceState(history.state, "", `#${encodeURIComponent(lesson.id)}`);
      stepId = null;
    }
    state.book = workbook ? "workbook" : "chapter";
    state.navBook = null;
    store(`${state.course.id}:last-lesson`, lesson.id);
    renderLesson(lesson);
    showView("lesson");
    renderNav();
    window.scrollTo(0, 0);
    setLessonTitle(lesson);
    if (stepId && enterStep(lesson, stepId)) { /* scrolled */ } else if (focus) focusHeading("#lesson-title");
  } catch (error) { if (seq === routeSeq && hash === location.hash) showError(error); }
}

function setLessonTitle(lesson) {
  const book = state.book === "workbook" ? `${t("workbook")} · ` : "";
  const reading = readingList() ? Core.readingIdentity(lesson._entry, lesson) : null;
  const title = reading ? [reading.title, reading.reference].filter(Boolean).join(" · ") || t("reading") : lesson.title;
  document.title = `${book}${title} · ${state.course.title || "Illustrated Input"}`;
}

function renderLesson(lesson) {
  closeGloss();
  clearReturn();
  const article = $("#lesson");
  const order = lesson.order ?? lesson._entry?.order;
  const part = partOf(lesson);
  article.classList.toggle("notes-hidden", state.notesHidden);
  const inWorkbook = state.book === "workbook" && exerciseBook(state.course);
  article.classList.toggle("is-workbook", inWorkbook);
  if (inWorkbook) {
    stopChapterAudio();
    article.replaceChildren(...renderWorkbookBook(lesson, order, part).filter(Boolean));
    return;
  }
  const lastOfPart = part && part.members.at(-1)?.entry.id === lesson.id;
  const macronDisplays = [];
  const story = renderStory(lesson, macronDisplays);
  article.replaceChildren(...[
    renderLessonHeader(lesson, order, part),
    renderMetre(lesson.metre),
    renderChapterPreview(lesson),
    renderToolbar(macronDisplays),
    renderChapterAudio(lesson),
    renderStepper(lesson),
    renderCover(lesson),
    renderReadingHeadnote(lesson.reading),
    story,
    renderReadingSources(lesson.reading),
    renderWordsWithHistory(lesson),
    renderGrammar(lesson),
    renderFamilies(lesson),
    renderPensa(lesson),
    renderNapishi(lesson),
    renderWorkbookLink(lesson),
    renderVocabulary(lesson),
    renderAnki(lesson, order),
    lastOfPart ? renderAfterword(part) : null,
    renderPagination(lesson)
  ].filter(Boolean));
  bindStoryObservers(article);
  scheduleAlign();
}

// One recording per chapter: lesson.chapter_audio, which only build.mjs writes (from a
// validated LanguageBooks manifest). The <audio> element is reused when the same chapter
// re-renders, so playback continues; it pauses whenever
// the reader leaves the chapter (another chapter, contents, intro, workbook).
let chapterPlayer = null;
const CHAPTER_AUDIO_PREFIX = "https://github.com/CharlesR-W/illustrated-input-audio/releases/download/";
function stopChapterAudio() { chapterPlayer?.audio.pause(); }
function chapterAudioOf(lesson) {
  const data = lesson?.chapter_audio;
  if (!data || typeof data.url !== "string") return null;
  let url;
  try { url = new URL(data.url); } catch { return null; }
  // Compare the parsed, normalized URL: a raw "prefix/../" must not reach another repository.
  return url.href.startsWith(CHAPTER_AUDIO_PREFIX) && url.href === data.url && !url.search && !url.hash ? data : null;
}
// Playback speed is a remembered preference (per course): 0.8x or 1x.
const AUDIO_RATES = [0.8, 1];
function audioRate() {
  const saved = Number(store(courseKey("audio-rate")));
  return AUDIO_RATES.includes(saved) ? saved : 1;
}
function setAudioRate(rate) {
  if (!AUDIO_RATES.includes(rate)) return;
  store(courseKey("audio-rate"), String(rate));
  if (chapterPlayer) {
    chapterPlayer.audio.defaultPlaybackRate = rate;
    chapterPlayer.audio.playbackRate = rate;
  }
  for (const button of document.querySelectorAll("#lesson .audio-rate")) button.setAttribute("aria-pressed", String(Number(button.dataset.rate) === rate));
}
function rateButtons() {
  const current = audioRate();
  return h("span", { class: "audio-rates", role: "group", "aria-label": "Playback speed", lang: "en" }, AUDIO_RATES.map((rate) =>
    h("button", { type: "button", class: "audio-rate", "data-rate": String(rate), "aria-pressed": String(rate === current),
      onclick: () => setAudioRate(rate) }, `${rate === 1 ? "1" : rate}×`)));
}
// Once the chapter has been played, a slim bar stays at the bottom of the screen while the
// player itself is scrolled out of view: play/pause, back 5 seconds and the speed.
function miniPlayer(audio) {
  const play = h("button", { type: "button", class: "mini-play" });
  const paint = () => {
    const paused = audio.paused;
    play.textContent = paused ? "▶" : "❚❚";
    play.setAttribute("aria-label", paused ? "Play" : "Pause");
    play.title = play.getAttribute("aria-label");
  };
  play.addEventListener("click", () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
  const back = h("button", { type: "button", class: "mini-back", "aria-label": "Back 5 seconds", title: "Back 5 seconds",
    onclick: () => { audio.currentTime = Math.max(0, audio.currentTime - 5); } }, "−5 s");
  const bar = h("div", { class: "mini-player", role: "group", "aria-label": t("listen_chapter"), lang: "en", hidden: true },
    play, back, h("span", { class: "mini-title", lang: targetLang() }, chapterPlayer?.lesson?.title || ""), h("span", { class: "mini-rates" }));
  for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, paint);
  paint();
  return bar;
}
function syncMiniPlayer() {
  const player = chapterPlayer;
  if (!player?.bar) return;
  const hide = !(player.started && !player.inView && state.view === "lesson" && state.book !== "workbook");
  const focused = hide && !player.bar.hidden && player.bar.contains(document.activeElement) ? document.activeElement : null;
  player.bar.hidden = hide;
  // Focus inside the bar moves to the same control on the main player, not to the page.
  if (focused) {
    const rate = focused.dataset.rate;
    const twin = rate ? document.querySelector(`#lesson .chapter-audio-tools .audio-rate[data-rate="${rate}"]`) : null;
    (twin || player.audio).focus({ preventScroll: true });
  }
}
// The player counts as in view only below the sticky header, and only when most of it shows:
// a player behind the header is out of reach, so the bar stays.
function observeChapterAudio() {
  const player = chapterPlayer;
  if (!player || !("IntersectionObserver" in window)) return;
  player.observer?.disconnect();
  const header = Math.round($(".site-header")?.getBoundingClientRect().height || 0);
  player.observer = new IntersectionObserver((entries) => {
    for (const entry of entries) player.inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
    syncMiniPlayer();
  }, { rootMargin: `-${header}px 0px 0px 0px`, threshold: [0, 0.5, 1] });
  player.observer.observe(player.audio);
  player.headerHeight = header;
}
function renderChapterAudio(lesson) {
  const data = chapterAudioOf(lesson);
  if (chapterPlayer && (chapterPlayer.lesson !== lesson || chapterPlayer.url !== data?.url)) {
    stopChapterAudio();
    chapterPlayer.observer?.disconnect();
    chapterPlayer = null;
  }
  if (!data) return null;
  if (!chapterPlayer) {
    const audio = h("audio", { controls: true, preload: "none", src: data.url, class: "chapter-audio-player" });
    audio.defaultPlaybackRate = audio.playbackRate = audioRate();
    chapterPlayer = { lesson, url: data.url, audio, started: false, inView: true };
    const player = chapterPlayer;
    audio.addEventListener("play", () => { player.started = true; syncMiniPlayer(); });
    // A new source resets the rate in some browsers; keep the chosen one.
    audio.addEventListener("loadedmetadata", () => { audio.playbackRate = audioRate(); });
    player.bar = miniPlayer(audio);
  }
  const minutes = Number(data.duration_s) > 0 ? Math.max(1, Math.round(Number(data.duration_s) / 60)) : null;
  chapterPlayer.bar.querySelector(".mini-rates").replaceChildren(rateButtons());
  const section = h("section", { class: "chapter-audio", "aria-labelledby": "chapter-audio-label" },
    h("p", { class: "chapter-audio-label", id: "chapter-audio-label" },
      ui("span", "listen_chapter"),
      minutes ? h("span", { class: "chapter-audio-duration" }, " · ", ui("span", "audio_minutes", {}, { n: minutes })) : null),
    chapterPlayer.audio,
    h("div", { class: "chapter-audio-tools" }, rateButtons()),
    typeof data.credit === "string" && data.credit ? h("p", { class: "chapter-audio-credit", lang: "en" }, data.credit) : null,
    chapterPlayer.bar);
  chapterPlayer.inView = true;
  observeChapterAudio();
  syncMiniPlayer();
  return section;
}

function renderLessonHeader(lesson, order, part) {
  const statusKey = `status_${lesson.status || "draft"}`;
  const reading = readingList() ? Core.readingIdentity(lesson._entry, lesson) : null;
  const title = reading ? reading.title || reading.reference || t("reading") : lesson.title;
  return h("header", { class: "lesson-header" },
    reading ? (part?.title ? h("p", { class: "eyebrow", lang: targetLang() }, part.title) : null) : h("p", { class: "eyebrow" },
      partEyebrow(part),
      h("span", { lang: tl("lesson")[1] }, chapterLabel(lesson, order))),
    h("h1", { id: "lesson-title", lang: targetLang(), tabindex: "-1" }, title || ""),
    reading?.title ? readingReference(reading.reference) : null,
    lesson.status && lesson.status !== "published" ? ui("span", statusKey, { class: "status-badge" }) : null);
}

function renderMetre(metre) {
  if (typeof metre?.name_en !== "string" || typeof metre.scheme !== "string") return null;
  return h("div", { class: "lesson-metre", lang: "en" },
    h("span", null, metre.name_en), h("pre", null, metre.scheme));
}

// lesson.preview (optional): one line under the chapter header naming what the chapter
// introduces, with a target-language example. Any sub-field may be missing.
function previewParts(preview) {
  if (!preview || typeof preview !== "object") return null;
  const text = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);
  const parts = { label: text(preview.label_en), example: text(preview.example), exampleEn: text(preview.example_en) };
  return parts.label || parts.example ? parts : null;
}
function renderChapterPreview(lesson) {
  const parts = previewParts(lesson.preview);
  if (!parts) return null;
  return h("p", { class: "chapter-preview", lang: "en" },
    "Introduced this chapter: ",
    parts.label ? h("strong", null, parts.label) : null,
    parts.example ? [parts.label ? " — " : null, h("span", { class: "chapter-preview-example", lang: targetLang() }, parts.example)] : null,
    parts.example && parts.exampleEn ? ` (${parts.exampleEn})` : null);
}

function renderReadingHeadnote(reading) {
  if (!reading) return null;
  const text = readingList() ? Core.readingHeadnoteText(state.course, reading.headnote_en) : reading.headnote_en;
  const headnote = typeof text === "string" ? paragraphsOf(text, "en") : [];
  return headnote.length ? h("div", { class: "reading-headnote", lang: "en" }, headnote) : null;
}

// Source lines follow the text so the reading itself starts near the top of the page.
function renderReadingSources(reading) {
  const sources = (Array.isArray(reading?.sources) ? reading.sources : []).map(source => {
    const details = [source?.work, source?.edition, source?.pages]
      .map(value => typeof value === "string" || typeof value === "number" ? String(value).trim() : "").filter(Boolean);
    return details.length ? h("p", { class: "reading-source" }, `Source: ${details.join(" · ")}`) : null;
  }).filter(Boolean);
  return sources.length ? h("div", { class: "reading-sources", lang: "en" }, sources) : null;
}

function renderToolbar(macronDisplays) {
  const notesButton = h("button", { type: "button", class: "pill", id: "notes-toggle", "aria-pressed": String(state.notesHidden),
    title: "Hide the margin notes and underlines for a clean re-read" });
  const setLabel = () => {
    const [text, lang] = tl(state.notesHidden ? "show_notes" : "hide_notes");
    notesButton.textContent = text; notesButton.lang = lang;
    notesButton.setAttribute("aria-pressed", String(state.notesHidden));
  };
  setLabel();
  notesButton.addEventListener("click", () => {
    state.notesHidden = !state.notesHidden;
    store(courseKey("notes-hidden"), state.notesHidden ? "1" : "0");
    $("#lesson").classList.toggle("notes-hidden", state.notesHidden);
    for (const marker of document.querySelectorAll("#lesson .note-marker")) marker.tabIndex = state.notesHidden ? -1 : 0;
    unlightNotes();
    setLabel();
    scheduleAlign();
  });
  const toggle = (key, label, id, onChange) => ui("button", label, {
    type: "button", class: "pill", id, "aria-pressed": String(state[key]),
    onclick: (event) => {
      state[key] = !state[key];
      store(id, state[key] ? "1" : "0");
      event.currentTarget.setAttribute("aria-pressed", String(state[key]));
      onChange();
    }
  });
  const macrons = macronDisplays.length ? toggle("macrons", "macrons", "macrons-toggle", () => {
    closeGloss();
    for (const update of macronDisplays) update(state.macrons);
    scheduleAlign();
  }) : null;
  const hover = toggle("glossHover", "gloss_hover", "gloss-hover-toggle", () => {
    if (!state.glossHover && hoveredWord) closeGloss();
  });
  return h("div", { class: "lesson-toolbar" }, notesButton, macrons, hover);
}

function mediaImage(aid, kind) {
  const sizes = { scene: [1600, 1067], cover: [1600, 1067], vignette: [400, 400], diagram: [480, 320] };
  const [w, hgt] = sizes[kind] || [400, 300];
  const img = h("img", {
    src: resolve(aid.src), alt: aid.alt || "", lang: aid.alt ? (aid.alt_lang || state.course.alt_lang || "en") : null,
    width: aid.width || w, height: aid.height || (aid.aspect_ratio ? Math.round((aid.width || w) / aid.aspect_ratio) : hgt),
    loading: kind === "cover" ? "eager" : "lazy", decoding: "async"
  });
  img.addEventListener("load", scheduleAlign);
  return img;
}

function renderScene(aid, kind = "scene") {
  if (!aid?.src) return null;
  const img = mediaImage(aid, kind);
  const button = h("button", { type: "button", class: "enlarge", "aria-label": `${t("enlarge")}${aid.alt ? `: ${aid.alt}` : ""}`, onclick: () => openLightbox(aid) }, img);
  const figure = h("figure", { class: `scene ${kind}`, "data-ref": aid.ref }, button);
  img.addEventListener("error", () => { figure.hidden = true; scheduleAlign(); });
  return figure;
}

function renderCover(lesson) {
  return renderScene(lesson.story?.cover, "cover");
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

// One pronunciation rule per chapter (lesson.pronunciation_note), above the first section's prose.
function renderPronunciationNote(note) {
  const words = (note.words || []).filter(Boolean);
  return h("p", { class: "pronunciation-note", role: "note" },
    ui("span", "pronunciation", { class: "note-label" }), " ",
    h("span", { lang: note.rule_lang || "en" }, note.rule),
    words.length ? h("span", { class: "pronunciation-words", lang: targetLang() }, ": ", words.join(", ")) : null,
    note.note ? h("span", { class: "pronunciation-extra", lang: note.rule_lang || "en" }, " ", note.note) : null);
}

function renderStory(lesson, macronDisplays) {
  const sections = Core.storySections(lesson);
  const verse = lesson.layout === "verse";
  const showSpeakers = verse || lesson.reading?.form === "annotated original";
  const story = h("div", { class: "story", id: "story" }, sections.map((section, sectionIndex) => {
    const prose = h("div", { class: "prose-col", lang: targetLang() });
    const margin = h("div", { class: "margin-col", role: "complementary", "aria-label": t("notes") });
    const seenGlosses = new Set();
    // A paragraph opens at paragraph_start or at a change of speaker.
    const paragraphs = [];
    for (const segment of section.segments || []) {
      const last = paragraphs.at(-1);
      if (verse || !last || segment.paragraph_start || (segment.speaker && segment.speaker !== last.speaker)) paragraphs.push({ speaker: segment.speaker || null, segments: [segment] });
      else last.segments.push(segment);
    }
    let lastSpeaker = null;
    for (const { speaker, segments } of paragraphs) {
      const paragraph = h("p", { class: `story-para${verse ? " verse-line" : ""}${speaker ? " turn" : ""}` });
      if (showSpeakers && speaker && speaker !== lastSpeaker) {
        const label = speaker.startsWith("char-") ? speaker.slice(5).split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ") : speaker;
        paragraph.append(h("span", { class: "story-speaker", lang: "en" }, label, ":"), " ");
      }
      lastSpeaker = speaker;
      const floats = [];
      const scenes = [];
      const strip = [];
      segments.forEach((segment, i) => {
        const rendered = renderSegment(segment, lesson, seenGlosses, macronDisplays);
        if (i) paragraph.append(" ");
        paragraph.append(rendered.sentence);
        margin.append(...rendered.notes);
        strip.push(...rendered.strip);
        floats.push(...rendered.floats);
        scenes.push(...rendered.scenes);
      });
      prose.append(...floats, paragraph);
      // Narrow screens hide the margin column; its text notes run under the paragraph instead.
      if (strip.length) prose.append(h("p", { class: "para-notes" }, strip.flatMap((note, i) => (i ? [" ", note] : [note]))));
      prose.append(...scenes);
    }
    const heading = section.title
      ? h("h2", { class: "section-title", id: `${section.id || `section-${sectionIndex}`}-title`, lang: targetLang() },
        readingList() ? null : h("span", { class: "section-number", "aria-hidden": "true" }, `${ROMAN[sectionIndex] || sectionIndex + 1}. `), section.title)
      : null;
    return h("section", { class: "story-section", id: section.id || `section-${sectionIndex + 1}`, "aria-labelledby": heading ? heading.id : null, "data-section": String(sectionIndex + 1) },
      heading,
      sectionIndex === 0 && lesson.pronunciation_note ? renderPronunciationNote(lesson.pronunciation_note) : null,
      h("div", { class: "section-body" }, prose, margin),
      exerciseBook(state.course) ? null : renderWorkbook(lesson, section, sectionIndex));
  }));
  wireStoryWords(story, lesson);
  return story;
}

const MARGIN = new Set(["margin_gloss", "margin_vignette", "margin_diagram"]);

// A raw development lesson can still carry stress. Match its margin anchors without
// acute marks, then return the original offsets (published text is already stress-free).
function findStoryAnchor(source, anchor) {
  if (!state.course?.stress || (!source.includes(ACUTE) && !anchor.includes(ACUTE))) {
    return Core.findAnchor(source, anchor, state.course);
  }
  const stripped = stripStress(source);
  const found = Core.findAnchor(stripped.text, stripStress(anchor).text, state.course);
  return found && { start: stripped.map[found.start], end: stripped.map[found.end] };
}

// Several sentences of one subsection may carry the same margin gloss for the same word
// (e.g. "δεκάτη = τὸ δέκατον μέρος" three times). Only the first is shown in a subsection.
function marginGlossKey(aid) {
  if (aid.presentation !== "margin_gloss" || !(aid.gloss || aid.text)) return null;
  const target = aid.covers_lexeme_ids?.length ? [...aid.covers_lexeme_ids].sort().join(",") : String(aid.anchor_text || "").normalize("NFC").toLocaleLowerCase();
  return `${String(aid.gloss || aid.text).normalize("NFC").trim()}\u0000${target}\u0000${aid.lang || ""}`;
}

// Display text [from, to) as word spans (docs/reader-glosses.md tokens) and the text between
// them. data-at is the word's source offset, which the dictionary popup looks up.
function wordNodes(slice, from, to, words) {
  const nodes = [];
  let cursor = from;
  for (const word of words) {
    if (word.end <= from || word.start >= to) continue;
    const start = Math.max(word.start, from);
    const end = Math.min(word.end, to);
    if (start > cursor) nodes.push(slice(cursor, start));
    nodes.push(h("span", { class: "w", role: "button", tabindex: "-1", "aria-haspopup": "dialog",
      "aria-describedby": "gloss-keys", "data-at": String(word.start) }, slice(start, end)));
    cursor = end;
  }
  if (cursor < to) nodes.push(slice(cursor, to));
  return nodes;
}


// Ruby ranges are the outer partition; the existing word/anchor renderer is reused
// inside each base. An anchor crossing a ruby boundary has linked fragments, never
// duplicate IDs. Every .w retains its exact original source offset.
function japaneseStoryNodes(length, words, ranges, readings, slice) {
  const pieces = new Map();
  const base = (from, to) => {
    const nodes = [];
    let cursor = from;
    for (const range of ranges) {
      if (range.end <= from || range.start >= to) continue;
      const start = Math.max(from, range.start), end = Math.min(to, range.end);
      if (cursor < start) nodes.push(...wordNodes(slice, cursor, start, words));
      const part = pieces.get(range.anchorId) || 0;
      pieces.set(range.anchorId, part + 1);
      const anchor = h("span", { class: "anchor", id: part ? `${range.anchorId}-p${part}` : range.anchorId,
        "data-note-anchor": range.anchorId }, wordNodes(slice, start, end, words));
      for (const word of anchor.querySelectorAll(".w")) word.setAttribute("aria-describedby", ["gloss-keys", ...range.noteEls.map(note => note.id)].join(" "));
      wireAnchor(anchor, range.noteEls);
      nodes.push(anchor);
      cursor = end;
    }
    if (cursor < to) nodes.push(...wordNodes(slice, cursor, to, words));
    return nodes;
  };
  const nodes = [];
  let cursor = 0;
  for (const span of readings) {
    nodes.push(...base(cursor, span.start));
    nodes.push(h("ruby", { class: "authored-ruby" }, h("rb", null, base(span.start, span.end)),
      h("rp", null, "("), h("rt", null, span.reading), h("rp", null, ")")));
    cursor = span.end;
  }
  nodes.push(...base(cursor, length));
  return nodes;
}

// Map source boundaries to the display variant without changing any gloss or aid offsets.
// A combining macron can add a code unit even when both render as one letter.
function macronOffsets(text, display) {
  if (typeof display !== "string" || !display) return null;
  const graphemes = new Intl.Segmenter();
  const variant = graphemes.segment(display)[Symbol.iterator]();
  const fold = value => value.normalize("NFD").replaceAll("\u0304", "");
  const offsets = [];
  for (const { segment, index } of graphemes.segment(text)) {
    const next = variant.next().value;
    if (!next || fold(segment) !== fold(next.segment)) return null;
    for (let i = 0; i < segment.length; i++) offsets[index + i] = next.index;
  }
  if (!variant.next().done) return null;
  offsets[text.length] = display.length;
  return offsets;
}

function renderSegment(segment, lesson, seenGlosses, macronDisplays) {
  const text = segment.text || "";
  const display = segment.text_macron;
  const offsets = macronOffsets(text, display);
  const slices = [];
  const slice = offsets ? (start, end) => {
    const node = document.createTextNode(state.macrons ? display.slice(offsets[start], offsets[end]) : text.slice(start, end));
    slices.push({ node, start, end });
    return node;
  } : text.slice.bind(text);
  if (offsets) macronDisplays.push((show) => {
    for (const { node, start, end } of slices) node.data = show ? display.slice(offsets[start], offsets[end]) : text.slice(start, end);
  });
  const words = Core.glossTokens(text, state.course);
  const aids = Core.presentedAids(segment);
  const spans = [];
  const loose = [];
  aids.forEach((aid, index) => {
    if (!MARGIN.has(aid.presentation)) return;
    const key = seenGlosses ? marginGlossKey(aid) : null;
    if (key && seenGlosses.has(key)) return;
    if (key) seenGlosses.add(key);
    const found = aid.anchor_text ? findStoryAnchor(text, aid.anchor_text) : null;
    const item = { aid, index };
    if (!found) { loose.push(item); return; }
    spans.push({ ...found, items: [item] });
  });
  const ranges = Core.mergeAnchorRanges(spans);

  const sentence = h("span", { class: "seg", id: segment.id, "data-segment": segment.id });
  const notes = [];
  // Text notes again, for the strip under the paragraph on narrow screens (pictures float).
  const strip = [];
  const stripNotes = (items, anchorId) => {
    for (const { aid, index } of items) {
      if (aid.presentation !== "margin_gloss" && aid.src) continue;
      strip.push(buildNote(aid, `${segment.id}-n${index}`, anchorId, true, "span"));
    }
  };
  if (capability("segment_annotations")) {
    if (segment.receptive) sentence.classList.add("receptive");
    if (segment.preview && (!lesson.reading || lesson.grammar || lesson.grammar_observation)) notes.push(h("a", { class: "note preview-marker", href: "#grammar", "data-anchor": segment.id,
      onclick: (event) => { event.preventDefault(); document.getElementById("grammar")?.scrollIntoView({ behavior: "smooth" }); } }, "→ ", ui("span", "grammar")));
  }
  const readings = state.course?.lang === "ja" ? (Core.japaneseReadings?.(segment)?.spans || []) : [];
  if (readings.length) {
    const anchored = ranges.map((range, k) => {
      const anchorId = `${segment.id}-a${k}`;
      const noteEls = range.items.map(({ aid, index }) => buildNote(aid, `${segment.id}-n${index}`, anchorId));
      notes.push(...noteEls);
      stripNotes(range.items, anchorId);
      return { ...range, anchorId, noteEls };
    });
    sentence.append(...japaneseStoryNodes(text.length, words, anchored, readings, slice));
  } else {
  let cursor = 0;
  ranges.forEach((range, k) => {
    if (range.start > cursor) sentence.append(...wordNodes(slice, cursor, range.start, words));
    const anchorId = `${segment.id}-a${k}`;
    const noteEls = range.items.map(({ aid, index }) => buildNote(aid, `${segment.id}-n${index}`, anchorId));
    notes.push(...noteEls);
    stripNotes(range.items, anchorId);
    // Not a button: its words are the tap targets; tapping one opens the dictionary and
    // lights its note (wireStoryWords). The words carry the note as their description.
    const anchor = h("span", { class: "anchor", id: anchorId }, wordNodes(slice, range.start, range.end, words));
    for (const word of anchor.querySelectorAll(".w")) word.setAttribute("aria-describedby", ["gloss-keys", ...noteEls.map((note) => note.id)].join(" "));
    wireAnchor(anchor, noteEls);
    sentence.append(anchor);
    cursor = range.end;
  });
  if (cursor < text.length) sentence.append(...wordNodes(slice, cursor, text.length, words));
  }
  if (loose.length) {
    const markerId = `${segment.id}-m`;
    const noteEls = loose.map(({ aid, index }) => buildNote(aid, `${segment.id}-n${index}`, segment.id));
    notes.push(...noteEls);
    stripNotes(loose, segment.id);
    const marker = h("button", { type: "button", class: "note-marker", id: markerId, tabindex: state.notesHidden ? "-1" : "0", "aria-label": t("notes"), "aria-describedby": noteEls.map((note) => note.id).join(" ") }, "*");
    wireAnchor(marker, noteEls);
    marker.addEventListener("click", (event) => { event.stopPropagation(); unlightNotes(); lightNotes(segment.id, sentence, marker); });
    sentence.append(marker);
  }
  const scenes = aids.filter((aid) => aid.presentation === "inline_scene").map((aid) => renderScene(aid)).filter(Boolean);
  // Narrow screens hide the margin column; its pictures float small beside the paragraph instead.
  const floats = [...ranges.flatMap((range, k) => range.items.map((item) => ({ ...item, anchorId: `${segment.id}-a${k}` }))),
    ...loose.map((item) => ({ ...item, anchorId: segment.id }))]
    .filter(({ aid }) => aid.presentation !== "margin_gloss" && aid.src)
    .map(({ aid, index, anchorId }) => {
      const figure = buildNote(aid, `${segment.id}-n${index}`, anchorId, true);
      figure.classList.add("note-float");
      figure.querySelector("figcaption")?.remove(); // the label stays on the button and in the lightbox
      return figure;
    });

  return { sentence, notes, strip, scenes, floats };
}

function glossContent(text) {
  return String(text ?? "").split(/(←|↔|→|=)/).map((part) => (/^(←|↔|→|=)$/.test(part) ? h("span", { class: "gloss-op" }, part) : part));
}

function buildNote(aid, id, anchorId, inline = false, tag = "div") {
  const lang = targetLang();
  if (aid.presentation === "margin_gloss") {
    const bridge = Core.isBridgeReference(state.course, aid.lang, aid.gloss);
    return h(tag, { class: `note note-gloss gloss-${aid.gloss_kind || "note"}${bridge ? " bridge-language" : ""}`, id: inline ? null : id, "data-anchor": anchorId, lang: bridge ? aid.lang : lang }, glossContent(bridge ? aid.gloss : aid.gloss || aid.text), capability("gloss_reveal") && aid.reveal_en ? revealEnglish(aid.reveal_en) : null);
  }
  const kind = aid.presentation === "margin_vignette" ? "vignette" : "diagram";
  const label = aid.label || "";
  if (tag === "span") return h("span", { class: "note note-gloss", "data-anchor": anchorId, lang }, label || aid.alt || "");
  const caption = label ? h("figcaption", { lang }, label) : null;
  const figure = h("figure", { class: `note note-${kind}`, id: inline ? null : id, "data-anchor": anchorId });
  if (!aid.src) { figure.classList.add("missing"); figure.append(caption || ""); return figure; }
  const img = mediaImage(aid, kind);
  const button = h("button", { type: "button", class: "enlarge", "aria-label": `${t("enlarge")}${label || aid.alt ? `: ${label || aid.alt}` : ""}`, onclick: () => openLightbox(aid) }, img);
  img.addEventListener("error", () => {
    figure.classList.add("missing");
    button.remove();
    if (!figure.querySelector("figcaption")) figure.hidden = true;
    scheduleAlign();
  });
  figure.append(button, caption || "");
  return figure;
}

function sectionBodyOf(el) { return el.closest(".section-body"); }
function isNarrow(el) {
  const col = sectionBodyOf(el)?.querySelector(".margin-col");
  return !col || getComputedStyle(col).display === "none";
}

// Hovering or focusing an anchor pairs it with its notes (margin or strip), and back.
function wireAnchor(anchor, noteEls) {
  const pair = (on) => {
    anchor.classList.toggle("paired", on);
    for (const note of noteEls) note.classList.toggle("paired", on);
  };
  anchor.addEventListener("mouseenter", () => pair(true));
  anchor.addEventListener("mouseleave", () => { if (!anchor.classList.contains("lit")) pair(false); });
  for (const note of noteEls) {
    note.addEventListener("mouseenter", () => pair(true));
    note.addEventListener("mouseleave", () => pair(false));
  }
}

// Light an anchor's notes where they are visible: the margin column on wide screens, the
// strip under the paragraph and any floated picture on narrow ones. The anchor stays lit
// until the dictionary popup closes (unlightNotes).
function lightNotes(anchorId, sentence, lit = document.getElementById(anchorId)) {
  if (state.notesHidden) return;
  const body = sectionBodyOf(sentence);
  if (!body) return;
  const where = isNarrow(sentence) ? ".para-notes .note, .note-float" : ".margin-col .note";
  const notes = [...body.querySelectorAll(where)].filter((note) => note.dataset.anchor === anchorId);
  lit?.classList.add("paired", "lit");
  for (const note of notes) { note.classList.add("paired"); note.classList.remove("flash"); void note.offsetWidth; note.classList.add("flash"); }
}
function unlightNotes() {
  for (const el of document.querySelectorAll("#lesson .lit, #lesson .note.paired")) el.classList.remove("paired", "lit");
}

// ------------------------------------------------------------------ tap-to-gloss (docs/reader-glosses.md)
// Words of the chapter's story open a small dictionary popup. The glosses load on the first
// touch of the story (forms.json once per course, the lesson layer once per lesson); a
// missing file means no popups. Keyboard: one word of the story is in the tab order, the
// arrow keys move between words, Enter or Space opens the popup and Escape closes it.
// A word inside a margin-gloss anchor also lights that note.

const glossFiles = new Map();
function glossFile(path) {
  const url = resolve(path);
  if (!glossFiles.has(url)) {
    // A failed load is forgotten so the next tap retries it; concurrent callers
    // still share one pending request, and successful files stay cached.
    const request = loadJSON(url).catch(() => {
      if (glossFiles.get(url) === request) glossFiles.delete(url);
      return null;
    });
    glossFiles.set(url, request);
  }
  return glossFiles.get(url);
}
function lessonGlosses(lesson) {
  if (!lesson._entry) return Promise.resolve(null);
  const file = entryPath(lesson._entry).split("/").pop();
  return Promise.all([glossFile("glosses/forms.json"), glossFile(`glosses/${file}`), ["lzh", "ja"].includes(state.course?.lang) ? (state.lexicon || glossFile(state.course.lexicon_path || "lexicon.json")) : null]).then(([forms, layer, lexicon]) => {
    if (state.course?.lang === "ja") return { forms: Core.japaneseGlossForms(lexicon, forms?.forms, Number(lesson.order)), segments: Object.fromEntries(Object.entries(layer?.segments || {}).map(([id, segment]) => [id, Core.japaneseGlossSegment(segment)])) };
    if (state.course?.lang !== "lzh") return forms?.forms || layer?.segments ? { forms: forms?.forms || {}, segments: layer?.segments || {} } : null;
    const dictionary = Object.create(null);
    for (const entry of lexicon?.entries || []) {
      for (const surface of [entry.lemma, ...(entry.forms || []).map(f => typeof f === "string" ? f : f.form)].filter(Boolean)) {
        const key = Core.glossKey(surface, state.course);
        (dictionary[key] ||= []).push({ lemma: entry.lemma, pos: entry.part_of_speech, en: entry.sense_en || entry.meaning_en || (entry.senses || []).map(s => s.gloss_en).filter(Boolean).join("; "), lexeme_id: entry.id });
      }
    }
    return { forms: { ...dictionary, ...forms?.forms }, segments: layer?.segments || {} };
  });
}

function glossLookup(text, at, data, id) {
  const layer = data.segments[id];
  const overrides = layer?.gloss_overrides;
  if (layer?.text === text && overrides && Object.hasOwn(overrides, at)) {
    const exact = overrides[at];
    if (exact?.main) return exact;
    const fallback = Core.glossAt(text, at, data.forms, null, state.course);
    return exact && fallback ? { ...fallback, phrase: exact.phrase } : exact || fallback;
  }
  return Core.glossAt(text, at, data.forms, layer, state.course);
}

function wireStoryWords(story, lesson) {
  story.prepend(ui("p", "gloss_keys", { id: "gloss-keys", class: "visually-hidden" }));
  const first = story.querySelector(".w");
  if (first) first.setAttribute("tabindex", "0");
  const warm = () => lessonGlosses(lesson).then((data) => story.classList.toggle("has-glosses", Boolean(data)));
  story.addEventListener("pointerdown", warm, { once: true });
  story.addEventListener("focusin", warm, { once: true });
  story.addEventListener("click", (event) => {
    const word = event.target.closest?.(".w");
    if (word) openWord(word, lesson);
  });
  story.addEventListener("pointerover", (event) => {
    if (!state.glossHover || event.pointerType !== "mouse") return;
    const word = event.target.closest?.(".w");
    if (!word || (glossPop && !hoveredWord)) return;
    if (word === hoveredWord) clearTimeout(hoverCloseTimer);
    else openWord(word, lesson, { hover: true });
  });
  story.addEventListener("pointerout", (event) => {
    if (event.pointerType !== "mouse" || !hoveredWord || event.target.closest?.(".w") !== hoveredWord) return;
    if (hoveredWord.contains(event.relatedTarget) || glossPop?.pop.contains(event.relatedTarget)) return;
    scheduleHoverClose();
  });
  story.addEventListener("keydown", (event) => {
    const word = event.target.closest?.(".w");
    if (!word) return;
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openWord(word, lesson); return; }
    // The open popup's link is next in the keyboard order, though the popup sits at the end
    // of the page: Tab moves into it (see popupKeys for the way out).
    const action = glossPop?.word === word && !event.shiftKey && event.key === "Tab" ? glossActions()[0] : null;
    if (action) { event.preventDefault(); action.focus(); return; }
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const all = [...story.querySelectorAll(".w")];
    const next = all[all.indexOf(word) + (event.key === "ArrowRight" ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    const open = Boolean(glossPop);
    rove(next);
    next.focus();
    if (open) openWord(next, lesson);
  });
}

function rove(word) {
  const story = word.closest(".story");
  for (const old of story?.querySelectorAll('.w[tabindex="0"]') || []) if (old !== word) old.setAttribute("tabindex", "-1");
  word.setAttribute("tabindex", "0");
}

let glossPop = null;
let glossSeq = 0;
let hoveredWord = null;
let hoverCloseTimer;
function scheduleHoverClose() {
  clearTimeout(hoverCloseTimer);
  hoverCloseTimer = setTimeout(closeGloss, 240);
}

async function openWord(word, lesson, { hover = false } = {}) {
  closeGloss();
  if (hover) hoveredWord = word;
  else rove(word);
  const sentence = word.closest(".seg");
  const anchor = word.closest(".anchor");
  if (anchor) {
    if (state.course?.lang === "ja") lightNotes(anchor.dataset.noteAnchor || anchor.id, sentence, anchor);
    else lightNotes(anchor.id, sentence);
  }
  const seq = glossSeq;
  const data = await lessonGlosses(lesson);
  if (seq !== glossSeq || !data || !word.isConnected) return;
  word.closest(".story")?.classList.add("has-glosses");
  const segment = (lesson._segmentIndex ||= Core.segmentIndex(lesson)).get(sentence.dataset.segment);
  const found = segment ? glossLookup(segment.text || "", Number(word.dataset.at), data, segment.id) : null;
  if (found) {
    const readings = state.course?.lang === "ja" ? (Core.japaneseReadings?.(segment)?.spans || []).filter(span => span.start <= Number(word.dataset.at) && span.end > Number(word.dataset.at)).map(span => ({ ...span, text: segment.text.slice(span.start, span.end) })) : [];
    showGloss(word, sentence, found, readings);
  }
}

function glossEntry(analysis, surface, extra = "") {
  const lang = targetLang();
  const lemma = analysis.lemma && Core.glossKey(analysis.lemma, state.course) !== Core.glossKey(surface, state.course) ? analysis.lemma : null;
  const grammar = [analysis.pos, analysis.form].filter(Boolean).join(" ");
  return h("div", { class: `gloss-entry${extra}` },
    h("p", { class: "gloss-head" },
      h("span", { class: "gloss-word", lang }, surface),
      lemma ? [" ", h("span", { class: "gloss-lemma", lang }, lemma)] : null,
      grammar ? [" ", h("span", { class: "gloss-pos", lang: "en" }, grammar)] : null),
    analysis.en ? h("p", { class: "gloss-en", lang: "en" }, analysis.en) : null,
    analysis.note ? h("p", { class: "gloss-note", lang: "en" }, analysis.note) : null);
}

function showGloss(word, sentence, found, readings = []) {
  const lang = targetLang();
  const from = found.phrase?.start ?? found.start;
  const to = found.phrase?.end ?? found.end;
  const active = [...sentence.querySelectorAll(".w")].filter((w) => Number(w.dataset.at) >= from && Number(w.dataset.at) < to);
  for (const w of active) w.classList.add("w-active");
  const pop = h("div", { class: "gloss-pop", id: "gloss-pop", role: "dialog", "aria-label": found.phrase?.text || found.word, onkeydown: popupKeys },
    found.phrase ? glossEntry(found.phrase, found.phrase.text, " gloss-phrase") : null,
    found.main ? glossEntry(found.main, found.word) : null,
    found.alternatives.length ? h("ul", { class: "gloss-alts" }, found.alternatives.map((alt) => h("li", null,
      h("span", { class: "gloss-lemma", lang }, alt.lemma || ""), " ",
      h("span", { class: "gloss-pos", lang: "en" }, [alt.pos, alt.form].filter(Boolean).join(" ")), " ",
      h("span", { lang: "en" }, alt.en || "")))) : null);
  if (readings.length) pop.prepend(...readings.map(reading => h("p", { class: "gloss-reading", lang }, h("span", null, reading.text), " — ", h("span", null, reading.reading))));
  if (hoveredWord === word) {
    pop.addEventListener("pointerenter", () => clearTimeout(hoverCloseTimer));
    pop.addEventListener("pointerleave", (event) => {
      if (!word.contains(event.relatedTarget)) scheduleHoverClose();
    });
  }
  document.body.append(pop);
  const described = word.getAttribute("aria-describedby");
  word.setAttribute("aria-describedby", [described, "gloss-pop"].filter(Boolean).join(" "));
  glossPop = { pop, word, active, described };
  placeGloss();
  const lesson = state.current;
  if (lesson && found.main) firstMet(found.main, lesson, sentence.dataset.segment).then((line) => {
    if (!line || glossPop?.pop !== pop) return;
    pop.append(line);
    placeGloss();
  }).catch(() => {});
}

// "Where did I meet this word?": the lexicon's first_lesson names the chapter; the sentence is
// the earliest one in that chapter's story whose gloss reads as the same lexeme (not the Anki
// card example, which may come later). A word first met in an earlier chapter links there
// (#<lesson>/<segment>); one met earlier in this chapter scrolls back to that sentence.
// Nothing is shown when the lexicon cannot say which entry the word is (homographs first met
// in different chapters), when no earlier sentence of this chapter has it, or when that
// chapter is not published.
const lexiconKey = (text) => stripStress(String(text ?? "")).text.normalize("NFC").toLocaleLowerCase().trim();
let lexiconIndex = null;
function lexiconEntriesFor(analysis, lexicon) {
  if (!lexicon?.entries) return [];
  if (!lexiconIndex || lexiconIndex.lexicon !== lexicon) {
    const byLemma = new Map(), byId = new Map();
    for (const entry of lexicon.entries) {
      if (!entry || typeof entry !== "object") continue;
      if (entry.id) byId.set(entry.id, entry);
      for (const key of new Set([entry.lemma, entry.stressed].filter(Boolean).map(lexiconKey))) {
        if (!byLemma.has(key)) byLemma.set(key, []);
        byLemma.get(key).push(entry);
      }
    }
    lexiconIndex = { lexicon, byLemma, byId };
  }
  if (analysis.lexeme_id && lexiconIndex.byId.has(analysis.lexeme_id)) return [lexiconIndex.byId.get(analysis.lexeme_id)];
  return analysis.lemma ? lexiconIndex.byLemma.get(lexiconKey(analysis.lemma)) || [] : [];
}
const posInitial = (pos) => String(pos || "").trim().toLowerCase().replace(/^proper\s+/, "").charAt(0);
function firstMeeting(analysis, lexicon) {
  let candidates = lexiconEntriesFor(analysis, lexicon).filter((entry) => typeof entry.first_lesson === "string");
  const lessons = (list) => new Set(list.map((entry) => entry.first_lesson));
  if (lessons(candidates).size > 1 && analysis.pos) {
    const narrowed = candidates.filter((entry) => posInitial(entry.part_of_speech) === posInitial(analysis.pos));
    if (narrowed.length) candidates = narrowed;
  }
  if (!candidates.length || lessons(candidates).size > 1) return null;
  return { lessonId: candidates[0].first_lesson };
}
// The same dictionary entry: by lexeme id when both analyses carry one, else by lemma (and
// part of speech when both say).
function sameLexeme(a, b) {
  if (!a || !b) return false;
  if (a.lexeme_id && b.lexeme_id) return a.lexeme_id === b.lexeme_id;
  if (!a.lemma || !b.lemma || lexiconKey(a.lemma) !== lexiconKey(b.lemma)) return false;
  return !a.pos || !b.pos || posInitial(a.pos) === posInitial(b.pos);
}
// The story's first sentence where the gloss data reads a word as this lexeme, scanning in
// story order and stopping after `until` (a segment id) when given. Card examples are not
// evidence of a first meeting: they may come later in the chapter.
function earliestOccurrence(lesson, data, analysis, until = null) {
  if (!data) return null;
  for (const section of lesson?.story?.sections || []) for (const segment of section?.segments || []) {
    if (!segment?.id || typeof segment.text !== "string") continue;
    for (const word of Core.glossTokens(segment.text, state.course)) {
      const found = glossLookup(segment.text, word.start, data, segment.id);
      if (sameLexeme(found?.main, analysis)) return segment;
    }
    if (segment.id === until) return null;
  }
  return null;
}
async function firstMet(analysis, lesson, tappedSegmentId) {
  const lexicon = await loadLexicon();
  const meeting = firstMeeting(analysis, lexicon);
  if (!meeting) return null;
  const list = entries();
  const entry = list.find((item) => item.id === meeting.lessonId);
  if (!entry || !available(entry)) return null;
  const label = h("span", { class: "gloss-met-label", lang: "en" }, "First met: ");
  if (meeting.lessonId === lesson.id) {
    // Only an earlier sentence of this chapter; when none reads as this word, the tapped
    // sentence is the first meeting and nothing is shown. Never a link forward.
    const segment = earliestOccurrence(lesson, await lessonGlosses(lesson), analysis, tappedSegmentId);
    if (!segment || segment.id === tappedSegmentId) return null;
    return h("p", { class: "gloss-met" }, label, h("a", { href: `#${encodeURIComponent(lesson.id)}/${encodeURIComponent(segment.id)}`, onclick: (event) => {
      event.preventDefault();
      const word = glossPop?.word;
      closeGloss();
      jumpWithReturn(segment.id, word);
    } }, h("span", { lang: "en" }, readingList() ? "this reading · " : "this chapter · "), h("span", { lang: targetLang() }, `«${openingWords(segment.text, 5)}»`)));
  }
  const order = entryOrder(entry, list.indexOf(entry));
  const currentIndex = list.findIndex((item) => item.id === lesson.id);
  if (currentIndex >= 0 && order > entryOrder(list[currentIndex], currentIndex)) return null;
  const quote = h("span", { lang: targetLang() });
  const reading = readingList() ? Core.readingIdentity(entry) : null;
  const link = h("a", { href: `#${encodeURIComponent(entry.id)}` },
    reading ? [
      reading.reference ? h("span", { lang: "en" }, reading.reference) : null,
      reading.title ? h("span", { lang: targetLang() }, `${reading.reference ? " · " : ""}${reading.title}`) : null
    ] : [
      h("span", { lang: "en" }, chapterLabel(entry, order)),
      h("span", { lang: targetLang() }, ` · ${entry.title || ""}`)
    ], quote);
  // The chapter link works at once; the sentence (the earliest one there that reads as this
  // word) arrives with that chapter and its gloss layer.
  fetchLesson(entry).then(async (other) => {
    const segment = earliestOccurrence(other, await lessonGlosses(other), analysis);
    if (!segment?.text) return;
    link.setAttribute("href", `#${encodeURIComponent(entry.id)}/${encodeURIComponent(segment.id)}`);
    quote.textContent = ` «${openingWords(segment.text, 5)}»`;
    placeGloss();
  }).catch(() => {});
  return h("p", { class: "gloss-met" }, label, link);
}

// Below the word, or above it when that side has more room; inside the visible area (the
// visual viewport on iOS, less the sticky header). When neither side
// fits, the popup is capped and scrolls, overlapping the word only if it must.
function placeGloss() {
  if (!glossPop) return;
  const { pop, word } = glossPop;
  const rect = word.getClientRects()[0] || word.getBoundingClientRect();
  const view = window.visualViewport;
  const viewTop = view ? view.offsetTop : 0;
  const viewLeft = view ? view.offsetLeft : 0;
  const viewWidth = view ? view.width : document.documentElement.clientWidth;
  const viewHeight = view ? view.height : window.innerHeight;
  // Pinch zoom shrinks the visual viewport without changing CSS vw units.
  pop.style.maxWidth = `min(19rem, ${Math.max(0, viewWidth - 16)}px)`;
  const ceiling = Math.max(viewTop, $(".site-header")?.getBoundingClientRect().bottom || 0) + 6;
  const floor = viewTop + viewHeight - 8;
  pop.style.maxHeight = "";
  const natural = pop.offsetHeight;
  const below = floor - rect.bottom - 6;
  const above = rect.top - 6 - ceiling;
  const up = natural > below && above > below;
  const room = up ? above : below;
  const height = natural <= room ? natural : room >= 72 ? room : Math.min(natural, floor - ceiling);
  if (height < natural) pop.style.maxHeight = `${Math.max(Math.floor(height), 40)}px`;
  const tall = pop.offsetHeight;
  const top = Math.min(Math.max(up ? rect.top - 6 - tall : rect.bottom + 6, ceiling), Math.max(ceiling, floor - tall));
  const left = Math.max(viewLeft + 8, Math.min(rect.left + rect.width / 2 - pop.offsetWidth / 2, viewLeft + viewWidth - pop.offsetWidth - 8));
  pop.style.left = `${Math.round(left + window.scrollX)}px`;
  pop.style.top = `${Math.round(top + window.scrollY)}px`;
  pop.classList.toggle("above", top < rect.top);
}

const glossActions = () => (glossPop ? [...glossPop.pop.querySelectorAll("a[href], button")] : []);
// Keyboard inside the popup: Escape, Shift+Tab before its first link, or Tab past its last
// one close it and return focus to the word.
function popupKeys(event) {
  const actions = glossActions();
  const leaving = event.key === "Escape" || (event.key === "Tab" && (event.shiftKey ? event.target === actions[0] : event.target === actions.at(-1)));
  if (!leaving) return;
  event.preventDefault();
  event.stopPropagation();
  closeGloss();
}
function closeGloss() {
  clearTimeout(hoverCloseTimer);
  hoveredWord = null;
  glossSeq += 1;
  unlightNotes();
  if (!glossPop) return;
  const { pop, word, active, described } = glossPop;
  glossPop = null;
  const hadFocus = pop.contains(document.activeElement);
  pop.remove();
  if (hadFocus && word.isConnected) word.focus({ preventScroll: true });
  for (const w of active) w.classList.remove("w-active");
  if (described) word.setAttribute("aria-describedby", described); else word.removeAttribute("aria-describedby");
}

// Margin alignment: each note sits level with its anchor's line. Text notes come first:
// they are placed in order, each at its anchor's line or just below the note before it.
// Pictures (vignettes, diagrams) then take the first free gap at or below their anchor, so a
// picture never pushes the following notes away from their words. The column grows if it must.
let alignFrame = 0;
function scheduleAlign() {
  if (alignFrame) return;
  // rAF is paused in background tabs; the timeout keeps alignment from stalling.
  const run = () => { if (!alignFrame) return; cancelAnimationFrame(alignFrame); clearTimeout(alignTimer); alignFrame = 0; alignMargins(); };
  alignFrame = requestAnimationFrame(run);
  alignTimer = setTimeout(run, 150);
}
let alignTimer = 0;
const NOTE_GAP = 8;
function placeMarginNotes(items) {
  // items: [{ want, height, picture }] in reading order; returns top offsets (same order).
  const tops = new Array(items.length);
  const taken = [];
  let floor = 0;
  items.forEach((item, i) => {
    if (item.picture) return;
    tops[i] = Math.max(item.want, floor);
    floor = tops[i] + item.height + NOTE_GAP;
    taken.push([tops[i], floor]);
  });
  items.forEach((item, i) => {
    if (!item.picture) return;
    let top = item.want;
    for (const [start, end] of [...taken].sort((a, b) => a[0] - b[0])) {
      if (top + item.height + NOTE_GAP <= start || top >= end) continue;
      top = end;
    }
    tops[i] = top;
    taken.push([top, top + item.height + NOTE_GAP]);
  });
  return tops;
}
function alignMargins() {
  for (const body of document.querySelectorAll("#lesson .section-body")) {
    const col = body.querySelector(".margin-col");
    if (!col || getComputedStyle(col).display === "none") continue;
    const colTop = col.getBoundingClientRect().top;
    const anchorTop = (note) => {
      const anchor = document.getElementById(note.dataset.anchor);
      const rect = anchor ? (anchor.getClientRects()[0] || anchor.getBoundingClientRect()) : null;
      return rect ? { y: rect.top - colTop, x: rect.left } : { y: 0, x: 0 };
    };
    const notes = [...col.children].filter((note) => !note.hidden);
    const ordered = notes.map((note) => ({ note, ...anchorTop(note) })).sort((a, b) => a.y - b.y || a.x - b.x);
    if (ordered.some(({ note }, i) => notes[i] !== note)) col.append(...ordered.map(({ note }) => note));
    col.classList.add("aligned");
    const items = ordered.map(({ note, y }) => ({
      want: Math.max(0, Math.round(y + (note.classList.contains("note-gloss") ? 3 : 0))),
      height: note.offsetHeight,
      picture: note.matches(".note-vignette, .note-diagram")
    }));
    const tops = placeMarginNotes(items);
    let bottom = 0;
    ordered.forEach(({ note }, i) => {
      note.style.top = `${tops[i]}px`;
      bottom = Math.max(bottom, tops[i] + items[i].height);
    });
    col.style.minHeight = `${bottom}px`;
  }
}

let storyObserver = null;
function bindStoryObservers(article) {
  storyObserver?.disconnect();
  if (!("ResizeObserver" in window)) return;
  storyObserver = new ResizeObserver(scheduleAlign);
  for (const el of article.querySelectorAll(".prose-col")) storyObserver.observe(el);
}

// ------------------------------------------------------------------ chapter stepper (design §9)

function stepperCourse() { return state.course?.stepper === true; }
function stepperFor(lesson) {
  if (!lesson || readingList() || state.course?.stepper === false) return false;
  return stepperCourse() || buildSteps(lesson, { core: Core, course: state.course, roman: ROMAN }).some((step) => step.kind === "exercises" || step.kind === "workbook");
}
function lessonSteps(lesson) { return lesson._steps ||= buildSteps(lesson, { core: Core, course: state.course, roman: ROMAN }); }
function stepLabel(step) {
  const key = { read: "step_read", exercises: "step_exercises", grammar: "step_grammar", pensa: "step_pensa", write: "step_write", workbook: "workbook", reread: "step_reread", anki: "step_anki" }[step.kind];
  return tl(key, { n: step.n ?? "" }).map((value, i) => (i === 0 ? String(value).trim() : value));
}

function stepTarget(stepId) {
  // Not steps, but addressable the same way: a story sentence (#<lesson>/<segment id>, from
  // the gloss popup's "first met" line) and the grammar card itself (#<lesson>/grammar-card).
  const own = document.getElementById(stepId);
  if (own?.classList.contains("seg") && own.closest("#lesson")) return own;
  if (stepId === "grammar-card") return document.getElementById("grammar");
  const [kind, n] = stepId.split("-");
  if (kind === "read") return document.querySelector(`#lesson [data-section="${n}"]`);
  if (kind === "ex") return document.getElementById(`wb-${n}`);
  if (kind === "workbook") return document.getElementById("workbook-book");
  if (kind === "grammar") return document.getElementById("words-history") || document.getElementById("grammar");
  if (kind === "pensa") return document.getElementById("pensa");
  if (kind === "write") return document.getElementById("napishi");
  if (kind === "reread") return document.getElementById("story");
  if (kind === "anki") return document.getElementById("lesson-anki");
  return null;
}

function enterStep(lesson, stepId, { restoreY = null } = {}) {
  const book = exerciseBook(state.course) && isWorkbookStep(stepId) ? "workbook" : "chapter";
  if (book === "workbook" && !hasWorkbook(lesson, state.course, Core)) return false; // route() normalises it
  closeNav(false);
  if (state.book !== book) {
    state.book = book;
    state.navBook = null;
    renderLesson(lesson);
    setLessonTitle(lesson); renderNav(); window.scrollTo(0, 0);
  }
  if (typeof restoreY === "number") { window.scrollTo(0, restoreY); return true; }
  const scrolled = scrollToStep(stepId);
  return scrolled;
}

// A step link scrolls in place and records #<lesson>/<step> as a history entry, so the URL
// can be shared and Back returns to the previous step (see the hashchange handler).
function goToStep(event, lesson, stepId) {
  if (navigateStep(lesson, stepId)) event.preventDefault();
}
function navigateStep(lesson, stepId) {
  if (!enterStep(lesson, stepId)) return false;
  const hash = `#${encodeURIComponent(lesson.id)}/${stepId}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
  return true;
}

function scrollToStep(stepId) {
  const target = stepTarget(stepId);
  if (!target) return false;
  if (target.classList.contains("seg")) { requestAnimationFrame(() => scrollToSegment(target.id)); return true; }
  target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  const heading = target.querySelector("h2, h3, h4") || target;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  return true;
}

function renderStepper(lesson) {
  if (!stepperFor(lesson)) return null;
  const nav = h("nav", { class: "stepper", id: "stepper", "aria-labelledby": "stepper-title" });
  nav._lesson = lesson;
  paintStepper(nav, lesson);
  return nav;
}

// A plain jump list of the chapter's parts; it keeps no state.
function paintStepper(nav, lesson) {
  const [title, titleLang] = tl("stepper");
  nav.replaceChildren(
    h("h2", { class: "stepper-title", id: "stepper-title", lang: titleLang }, title),
    h("ol", { class: "steps" }, lessonSteps(lesson).map((step) => {
      const [label, lang] = stepLabel(step);
      return h("li", { class: "step" }, h("a", { class: "step-link", href: `#${encodeURIComponent(lesson.id)}/${step.id}`, lang,
        onclick: (event) => goToStep(event, lesson, step.id) }, label));
    })));
}

// ------------------------------------------------------------------ lightbox

function openLightbox(aid) {
  const dialog = $("#lightbox");
  const img = $("#lightbox-image");
  img.src = resolve(aid.src);
  img.alt = aid.alt || aid.label || "";
  img.lang = aid.alt ? (aid.alt_lang || state.course.alt_lang || "en") : targetLang();
  const caption = $("#lightbox-caption");
  caption.textContent = aid.label || "";
  caption.lang = targetLang();
  caption.hidden = !aid.label;
  if (aid.label?.trim()) {
    dialog.setAttribute("aria-labelledby", "lightbox-caption");
    dialog.removeAttribute("aria-label");
  } else {
    dialog.removeAttribute("aria-labelledby");
    dialog.setAttribute("aria-label", t("enlarge"));
  }
  if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  $("#lightbox-close").focus();
}

// ------------------------------------------------------------------ grammar

function scrollToSegment(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  target.classList.remove("flash"); void target.offsetWidth; target.classList.add("flash");
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

// Grammar prose may cite reading sentences by their short id ("s031", "(s016–s017)",
// "in s010 and s009"). Learners never see the id: a citation becomes a small ↑ link and an
// id used as a noun becomes the sentence's opening words; both scroll to and flash the
// sentence (the first of a range). Unknown ids are left as written. Blank lines in the
// source are paragraph breaks.
const SEG_REF = String.raw`\bs\d{3}(?:\s*[–-]\s*s\d{3})?\b`;
const SEG_REF_RE = new RegExp(String.raw`\s?\((${SEG_REF}(?:\s*,\s*${SEG_REF})*)\)|(${SEG_REF})`, "g");
function openingWords(text, count = 3) {
  const words = String(text || "").replace(/^[\s«“"'‘(]+/, "").split(/\s+/).filter(Boolean);
  return words.length > count ? `${words.slice(0, count).join(" ").replace(/[,.;:·»”]+$/, "")} …` : words.join(" ");
}
function segmentRefs(lesson) {
  const refs = new Map();
  if (!lesson) return refs;
  for (const [id, segment] of Core.segmentIndex(lesson)) {
    const short = id.startsWith(`${lesson.id}-`) ? id.slice(lesson.id.length + 1) : null;
    if (short) refs.set(short, segment);
  }
  return refs;
}
function segmentRefLink(segment, inline) {
  const words = openingWords(segment.text, inline ? 3 : 6);
  return h("a", { class: `seg-ref${inline ? " seg-ref-words" : ""}`, href: `#${segment.id}`, title: words,
    "aria-label": inline ? null : `${t("in_story")}: ${words}`,
    onclick: (event) => { event.preventDefault(); jumpWithReturn(segment.id, event.currentTarget); } },
  inline ? h("span", { lang: targetLang() }, `«${words}»`) : h("span", { "aria-hidden": "true" }, "↑"));
}
function linkSegmentRefs(text, refs) {
  const out = [];
  let cursor = 0;
  const firstOf = (ref) => refs.get(ref.match(/s\d{3}/)[0]);
  for (const match of String(text).matchAll(SEG_REF_RE)) {
    const list = match[1] ? match[1].match(new RegExp(SEG_REF, "g")) : [match[2]];
    const segments = list.map(firstOf);
    if (segments.some((segment) => !segment)) continue;
    let before = text.slice(cursor, match.index);
    if (match[1]) {
      out.push(before, " ", ...segments.flatMap((segment, i) => [i ? " " : "", segmentRefLink(segment, false)]));
    } else {
      // An id after a word ("in s010") is part of the sentence; after "(" or "," it is a citation.
      const inline = /\p{L}$/u.test(before.trimEnd());
      if (!inline && /\)/.test(text.slice(match.index + match[0].length, match.index + match[0].length + 1))) before = before.replace(/,\s*$/, " ");
      out.push(before, segmentRefLink(segments[0], inline));
    }
    cursor = match.index + match[0].length;
  }
  out.push(text.slice(cursor));
  return out.filter((part) => part !== "");
}
function richParagraphs(text, lesson, attrs = {}) {
  const refs = segmentRefs(lesson);
  return String(text ?? "").split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean)
    .map((block) => h("p", attrs, linkSegmentRefs(block.replace(/\s*\n\s*/g, " "), refs)));
}
function richText(text, lesson) { return linkSegmentRefs(String(text ?? ""), segmentRefs(lesson)); }

// "↑ in the story" (Pensa, workbook, grammar examples, word families) opens the sentence and
// its margin notes in place, just under the item, with a "Go to it" link that jumps to the
// story and offers a way back (chapter view) or uses the workbook's own return button.
let peekCount = 0;
function storyLink(segmentId) {
  const button = h("button", { type: "button", class: "story-link", lang: tl("in_story")[1], "aria-expanded": "false", "data-segment-ref": segmentId },
    h("span", { "aria-hidden": "true" }, "↑ "), t("in_story"));
  button.addEventListener("click", () => toggleStoryPeek(button, segmentId));
  return button;
}
function segmentOf(lesson, segmentId) { return (lesson._segments ||= Core.segmentIndex(lesson)).get(segmentId) || null; }
function toggleStoryPeek(button, segmentId) {
  const lesson = state.current;
  const open = button._peek?.isConnected ? button._peek : null;
  if (open) { open.remove(); button._peek = null; button.setAttribute("aria-expanded", "false"); return; }
  const segment = lesson ? segmentOf(lesson, segmentId) : null;
  if (!segment) return;
  const peek = renderStoryPeek(segment, lesson, button);
  peek.id = `story-peek-${++peekCount}`;
  button.setAttribute("aria-controls", peek.id);
  // Under the item: after a Pensa/workbook item's action row, else inside its list item,
  // else after its paragraph.
  const actions = button.closest(".item-actions");
  const item = button.closest("li");
  if (actions) actions.after(peek);
  else if (item) item.append(peek);
  else (button.closest("p") || button).after(peek);
  button._peek = peek;
  button.setAttribute("aria-expanded", "true");
}
function renderStoryPeek(segment, lesson, origin) {
  const lang = targetLang();
  const notes = Core.presentedAids(segment).filter((aid) => MARGIN.has(aid.presentation))
    .map((aid) => {
      const note = buildNote(aid, null, segment.id, true, "span");
      if (!note.textContent.trim()) return null;
      return h("li", null, aid.anchor_text ? [h("span", { class: "peek-anchor", lang }, aid.anchor_text), h("span", { "aria-hidden": "true" }, " · ")] : null, note);
    }).filter(Boolean);
  const go = h("a", { class: "peek-go", href: `#${encodeURIComponent(lesson.id)}/${encodeURIComponent(segment.id)}`, lang: "en", onclick: (event) => {
    event.preventDefault();
    if (state.book === "workbook") jumpToStory(lesson, segment.id); else jumpWithReturn(segment.id, origin);
  } }, "Go to it in the story", h("span", { "aria-hidden": "true" }, " ↑"));
  return h("div", { class: "story-peek", role: "group", "aria-label": t("in_story") },
    h("p", { class: "peek-sentence", lang }, segment.text || ""),
    notes.length ? h("ul", { class: "peek-notes" }, notes) : null,
    h("p", { class: "peek-actions" }, go));
}
// The source sentence beside a revealed answer.
function revealSource(lesson, segmentId) {
  const segment = segmentId ? segmentOf(lesson, segmentId) : null;
  if (!segment?.text) return null;
  return h("p", { class: "reveal-source" }, ui("span", "in_story", { class: "answer-label" }), " ",
    h("span", { lang: targetLang() }, segment.text));
}

// A jump from the grammar or an exercise to a story sentence leaves a floating button that
// returns to where the reader was. It goes when used, when the place is scrolled back into
// view, or when the chapter re-renders. Only one return control shows at a time: a jump made
// after arriving from the workbook hides "Back to the exercise" (the workbook's history
// entry) until this nearer return is used or dismissed, so the two unwind in order.
let returnState = null;
function clearReturn() {
  if (!returnState) return;
  returnState.observer?.disconnect();
  clearTimeout(returnState.timer);
  returnState.button.remove();
  if (returnState.under?.isConnected) returnState.under.hidden = false;
  returnState = null;
}
function returnLabel(origin) {
  if (origin?.closest?.("#grammar, .grammar")) return "back_to_grammar";
  if (origin?.closest?.("#pensa, .workbook, #napishi")) return "back_to_exercise";
  return "back_to_place";
}
function jumpWithReturn(segmentId, origin) {
  clearReturn();
  const y = window.scrollY;
  const anchor = origin?.closest?.(".item, li, p, .grammar, section") || origin;
  const back = () => {
    clearReturn();
    if (anchor?.isConnected) {
      anchor.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      (origin?.isConnected ? origin : anchor).focus?.({ preventScroll: true });
    } else window.scrollTo(0, y);
  };
  const button = h("button", { type: "button", class: "button primary return-to-origin", onclick: back },
    h("span", { "aria-hidden": "true" }, "← "), ui("span", returnLabel(origin)));
  const under = $("#lesson .return-to-workbook:not([hidden])");
  if (under) under.hidden = true;
  $("#lesson").append(button);
  returnState = { button, under };
  // Once the jump has settled, scrolling back to the place by hand also dismisses it.
  if ("IntersectionObserver" in window && anchor) {
    returnState.timer = setTimeout(() => {
      if (!returnState || returnState.button !== button) return;
      returnState.observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) clearReturn(); }, { threshold: 0.6 });
      returnState.observer.observe(anchor);
    }, 1200);
  }
  scrollToSegment(segmentId);
}

// Russian tables mark forms the story has not reached yet with a literal "[reference/preview]"
// tag. The tag is never printed: the cell is muted and a one-line key follows the table.
const NOT_YET_TAG = /\s*\[reference\/preview\]\s*/g;
function tableCellParts(cell) {
  const text = String(cell ?? "");
  const notYet = text.includes("[reference/preview]");
  return { text: notYet ? text.replace(NOT_YET_TAG, " ").trim() : text, notYet };
}
function renderGrammarTable(table, { caption = true } = {}) {
  const header = table.header || [];
  let notYet = false;
  const cell = (tag, value, attrs) => {
    const parts = tableCellParts(value);
    if (parts.notYet) notYet = true;
    return h(tag, { ...attrs, class: parts.notYet ? "not-yet" : null, title: parts.notYet ? "Not met in the story yet" : null }, parts.text);
  };
  const element = h("table", { lang: targetLang(), "data-table": table.id },
    caption && table.caption ? h("caption", null, table.caption) : null,
    header.some((value) => String(value).trim()) ? h("thead", null, h("tr", null, header.map((value) => cell("th", value, { scope: "col" })))) : null,
    h("tbody", null, (table.rows || []).map((row, r) => h("tr", null,
      (Array.isArray(row) ? row : []).map((value, c) => cell("td", value, { "data-row": r, "data-col": c }))))));
  return [tableFrame(element, table.caption || t("grammar")),
    notYet ? h("p", { class: "table-key", lang: "en" }, "Grey italic forms are not in the story yet.") : null];
}

// A wide table scrolls sideways inside its frame. The first column stays put, and a fade
// with an arrow at the right edge shows that more columns are there.
function tableFrame(table, label) {
  const wrap = h("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-label": label }, table);
  const frame = h("div", { class: "table-frame" }, wrap);
  const update = () => {
    const more = wrap.scrollWidth - wrap.clientWidth;
    frame.classList.toggle("is-wide", more > 2);
    frame.classList.toggle("more-right", more > 2 && wrap.scrollLeft < more - 2);
    frame.classList.toggle("more-left", more > 2 && wrap.scrollLeft > 2);
  };
  wrap.addEventListener("scroll", update, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(wrap);
  requestAnimationFrame(update);
  return frame;
}
function revealEnglish(text) {
  return h("details", { class: "english-reveal", ontoggle: scheduleAlign }, ui("summary", "reveal_english"), h("span", { lang: "en" }, text));
}
function renderFamilies(lesson) {
  if (!capability("families") || !lesson.families?.length) return null;
  const segments = Core.segmentIndex(lesson);
  return h("section", { class: "families", id: "families", "aria-labelledby": "families-title" },
    ui("h2", "families", { id: "families-title" }), lesson.families.map((family) => {
      const diagram = typeof family.diagram === "string" ? { src: family.diagram, alt: family.root } : family.diagram;
      return h("article", { class: "family" }, h("h3", { lang: targetLang() }, family.root),
        h("div", { class: "family-pair" }, family.pair.map((member) => h("div", { class: "family-member" },
          h("h4", { lang: targetLang() }, member.lemma), h("p", { lang: targetLang() }, member.sense_grc),
          member.sense_en ? revealEnglish(member.sense_en) : null,
          segments.has(member.example_segment) ? h("p", { class: "family-example", lang: targetLang() },
            segments.get(member.example_segment).text, " ", storyLink(member.example_segment)) : null))),
        family.spelling_note ? h("p", { class: "spelling-note" }, richText(family.spelling_note, lesson)) : null,
        family.non_compositional ? h("p", { class: "non-compositional" },
          typeof family.non_compositional === "string" ? richText(family.non_compositional, lesson) : ui("span", "family_non_compositional")) : null,
        diagram?.src ? h("figure", { class: "family-diagram" }, mediaImage(diagram, "diagram")) : null);
    }));
}
function renderGrammar(lesson) {
  let grammar = lesson.grammar || lesson.grammar_observation;
  if (!grammar) return null;
  if (typeof grammar === "string") grammar = { rule_cy: grammar };
  const rule = grammar.rule_cy || grammar.rule || grammar.target_language;
  const nodyn = grammar.nodyn_en || grammar.note_en || grammar.bridge_language;
  const title = grammar.title_cy || grammar.title;
  const segments = Core.segmentIndex(lesson);
  const lang = targetLang();
  // The English note follows the rule line in every course (open or closed per course).
  const englishNote = nodyn ? h("details", { class: "nodyn", open: capability("grammar_note_open") },
    lang === "ru" && capability("grammar_note_open") ? h("summary", { lang: "en" }, "Grammar explained in English") : ui("summary", "grammar_note_en"),
    richParagraphs(nodyn, lesson, { lang: "en" })) : null;
  return h("section", { class: "grammar", id: "grammar", "aria-labelledby": "grammar-title" },
    h("h2", { id: "grammar-title" }, ui("span", "grammar"), title ? h("span", { lang }, ` · ${title}`) : null),
    rule ? h("p", { class: "grammar-rule", lang }, rule) : null,
    (grammar.bridge_notes || []).filter(note => Core.isBridgeReference(state.course, note.lang, note.text))
      .map(note => h("p", { class: "grammar-bridge-note" },
        h("span", { class: "bridge-language", lang: note.lang }, note.text),
        note.target_text ? [" → ", h("span", { class: "grammar-bridge-target", lang }, note.target_text)] : null)),
    englishNote,
    (grammar.tables || []).map((table) => renderGrammarTable(table)),
    grammar.examples?.length ? h("ul", { class: "grammar-examples" }, grammar.examples.map((example) => {
      const segment = segments.get(example.segment_id);
      const text = example.text || segment?.text;
      if (!text) return null;
      return h("li", null, h("span", { lang }, text), segment ? [" ", storyLink(example.segment_id)] : null);
    })) : null,
    grammar.parergon ? h("aside", { class: "parergon" },
      h("h3", { lang }, grammar.parergon.title || ""),
      richParagraphs(grammar.parergon.body_en || "", lesson, { lang: "en" }),
      grammar.parergon.table ? renderGrammarTable(grammar.parergon.table) : null) : null);
}

// ------------------------------------------------------------------ pensa

function pensaGroups(pensa) {
  if (!pensa) return [];
  if (Array.isArray(pensa)) return pensa.map((group, i) => visibleExercise({ key: group.label || "ABC"[i], ...group })).filter(Boolean);
  return ["A", "B", "C"].map((key) => {
    const value = pensa[key] || pensa[key.toLowerCase()];
    if (!value) return null;
    return visibleExercise({ key, ...(Array.isArray(value) ? { items: value } : value) });
  }).filter(Boolean);
}

function pensumItemCount(group) {
  if (Array.isArray(group)) return group.length;
  return (group?.items || group?.questions || []).length + (group?.blocks || []).reduce((n, block) => n + (block.items || []).length, 0);
}

// Typed workbook answers, per lesson and item (Pensa keep nothing).
function draftStore(lesson) {
  if (!state.drafts.has(lesson.id)) {
    const drafts = readJSONStore("drafts")[lesson.id] || {};
    state.drafts.set(lesson.id, new Map(Object.entries(drafts).map(([key, values]) => [key, { values }])));
  }
  return state.drafts.get(lesson.id);
}

function saveDraft(lesson, key, values) {
  writeRecords("drafts", [[[lesson.id, key], [...values]]]);
}

function lessonPensa(lesson) {
  if (lesson.pensa) return lesson.pensa;
  return Array.isArray(lesson.exercises) && lesson.exercises.some(isWorkbookExercise) ? null : lesson.exercises;
}

// The workbook's "oral mode" (persisted per course). Pensa are always oral.
function oralToggle() {
  const button = h("button", { type: "button", class: "pill oral-toggle", "aria-pressed": String(state.oral) });
  const [text, lang] = tl("oral_mode");
  button.textContent = text; button.lang = lang;
  button.addEventListener("click", () => {
    state.oral = !state.oral;
    store(courseKey("oral"), state.oral ? "1" : "0");
    for (const el of document.querySelectorAll("#lesson .workbook")) el.classList.toggle("oral", state.oral);
    for (const el of document.querySelectorAll("#lesson .oral-toggle")) el.setAttribute("aria-pressed", String(state.oral));
    if (state.oral) hideAccentBar();
  });
  return button;
}

const ANSWER_FIELDS = ".workbook input, .workbook textarea, .napishi textarea";
function bindAccentBar(section) {
  section.addEventListener("focusin", (event) => {
    if (event.target.matches(ANSWER_FIELDS)) showAccentBar(event.target);
  });
  // The bar stays put on blur: removing it would pull Check and Show up under the pointer
  // between mousedown and click, so the click lands on the wrong button or none.
}

function renderObrazec(example) {
  if (!example) return null;
  const prompt = typeof example === "string" ? example : example.prompt;
  const answer = typeof example === "string" ? "" : example.answer;
  const rule = typeof example === "string" ? "" : example.rule;
  return h("div", { class: "enghraifft" },
    ui("span", inflectingCourse() ? "obrazec" : "example", { class: "enghraifft-label" }),
    h("span", { lang: targetLang() }, rule ? [rule, h("br")] : null,
      prompt, answer ? [" ", h("strong", null, answer)] : null));
}

// Pensa are oral (owner, 2026-12-03): each item is said aloud, then "Show answer" reveals
// the accepted or model answer in place. No fields, checking or stored state.
function renderPensa(lesson) {
  // A Pensum may hold its items directly or in blocks (each with its own Образец); an
  // emptied Pensum is not shown.
  const groups = pensaGroups(lessonPensa(lesson)).filter((group) => pensumItemCount(group));
  if (!groups.length) return null;
  const aids = Core.lessonAidIndex(lesson);
  const wordBank = (words) => words?.length
    ? h("ul", { class: "word-bank", "aria-label": t("word_bank") }, words.map((word) => h("li", { class: "chip", lang: targetLang() }, word)))
    : null;
  return h("section", { class: "pensa", id: "pensa", "aria-labelledby": "pensa-title" },
    h("header", { class: "pensa-head" }, ui("h2", "pensa", { id: "pensa-title" })),
    groups.map((group) => {
      const groupId = group.id || `pensum-${group.key}`;
      const hint = state.course?.pensa_hints_en?.[group.key] ?? PENSA_HINTS_EN[group.key];
      const blocks = group.blocks?.length ? group.blocks : [{ items: group.items || group.questions || [] }];
      let counter = 0;
      return h("section", { class: "pensum", id: groupId, "aria-labelledby": `${groupId}-title` },
        h("header", { class: "pensum-head" },
          h("h3", { id: `${groupId}-title`, lang: targetLang() }, group.title || `Pensum ${group.key}`),
          hint ? h("p", { class: "en-hint", lang: "en" }, hint) : null),
        group.instruction ? h("p", { class: "pensum-instruction", lang: group.instruction_lang || null }, group.instruction) : null,
        wordBank(group.word_bank),
        renderObrazec(group.obrazec || group.enghraifft),
        blocks.map((block) => {
          const start = counter + 1;
          const items = (block.items || []).map((item) => renderPensaItem(item, group, ++counter, aids, lesson));
          // A block may carry its own directions (which transformation, which forms).
          return [
            block.instruction ? h("p", { class: "pensum-instruction block-instruction", lang: block.instruction_lang || null }, block.instruction) : null,
            block.hint_en ? h("p", { class: "en-hint block-hint", lang: "en" }, block.hint_en) : null,
            renderObrazec(block.enghraifft || block.obrazec), wordBank(block.word_bank),
            h("ol", { class: "items", start: String(start) }, items)];
        }));
    }));
}

function renderPensaItem(item, group, number, aids, lesson) {
  const lang = targetLang();
  const mode = Core.answerMode(item);
  const prefix = String(group.key).startsWith(lesson.id) ? group.key : `${lesson.id}-${group.key}`;
  const baseId = `${prefix}-${item.id || number}`.replace(/[^\w-]/g, "-");
  const li = h("li", { class: `item mode-${mode}`, id: baseId });
  const aid = item.aid_ref ? aids.get(item.aid_ref) : null;
  if (aid) li.append(renderScene(aid, "exercise"));
  // A cloze gap is a visible blank.
  const parts = Core.promptParts(item.prompt || item.question || "");
  li.append(h("p", { class: "prompt", lang }, parts.flatMap((part, i) =>
    i < parts.length - 1 ? [part, h("span", { class: "gap", role: "img", "aria-label": t("blank", { n: i + 1 }) }, "_____")] : [part])));
  // Owner, 2026-10-23: one-word answers are never picked from a word bank.
  const choices = (item.choices || []).map((choice) => (typeof choice === "string" ? choice : choice.text || ""));
  if (mode === "choice" && choices.length && !choices.every((text) => !/\s/.test(text.trim()))) {
    li.append(h("ul", { class: "choices", "aria-label": t("word_bank") }, choices.map((text) => h("li", { class: "chip", lang }, text))));
  }
  const reveal = h("div", { class: "reveal", id: `${baseId}-answer`, hidden: true });
  const answers = Core.revealAnswers(item);
  if (answers.length) {
    reveal.append(h("p", { class: "answer" }, ui("span", mode === "self_check" ? "model_answer" : "answer", { class: "answer-label" }), " ", h("span", { lang }, answers.join(" / "))));
  }
  if (mode === "self_check" && item.rubric) {
    const rubricLang = item.rubric_lang || (lessonPart(lesson) <= 2 ? "en" : lang);
    reveal.append(h("p", { class: "rubric" }, ui("span", "rubric", { class: "answer-label" }), " ", h("span", { lang: rubricLang }, item.rubric)));
  }
  if (item.explanation) reveal.append(h("p", { class: "explanation", lang }, item.explanation));
  lesson._segments ||= Core.segmentIndex(lesson);
  const source = (item.source_segment_ids || []).find((id) => lesson._segments.has(id));
  const sourceLine = revealSource(lesson, source);
  if (sourceLine) reveal.append(sourceLine);
  const toggle = h("button", { type: "button", class: "small-button show-answer", "aria-expanded": "false", "aria-controls": reveal.id });
  const paint = () => {
    const open = !reveal.hidden;
    toggle.textContent = t(open ? "hide_answer" : "show_answer");
    toggle.lang = "en";
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => { reveal.hidden = !reveal.hidden; paint(); });
  paint();
  li.append(h("div", { class: "item-actions" }, toggle, source ? storyLink(source) : null), reveal);
  return li;
}

function chip(word, onclick) {
  return h("button", { type: "button", class: "chip", lang: targetLang(), onclick }, word);
}

function fillFromBank(groupEl, word) {
  let field = state.activeField && groupEl.contains(state.activeField) ? state.activeField : null;
  if (!field) field = [...groupEl.querySelectorAll("input.answer-field")].find((input) => !input.value.trim());
  if (!field) return;
  field.value = word;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.focus();
}

// Dispatch to each course's normaliser and feedback ladder; Welsh remains unchanged.
function checkAnswer(item, values, group, lesson) {
  return courseChecker().checkResponse(item, values, {
    forms: lesson._formsTable || formsTable(lesson, courseChecker()), validWords: lesson.answer_valid_words,
    mutationHint: Boolean(item.mutation_hint ?? group.mutation_hint), unmutation: state.course?.unmutation
  });
}

// Typed token with the differing ending marked (design §8.3 "highlight the ending").
function markedEnding(item, slotIndex, result) {
  const lang = targetLang();
  const typed = result.token || "";
  const checker = courseChecker();
  const key = (value) => checker.foldYo ? checker.foldYo(checker.normalise(value)) : checker.normalise(value);
  const answers = Core.slotAnswers(item)[slotIndex] || [];
  let prefix = Math.max(typed.length - 1, 0);
  for (const answer of answers) {
    const tokens = key(answer).split(" ");
    const expected = tokens[result.tokenIndex];
    if (expected !== undefined) { prefix = Math.min(commonPrefix(key(typed), expected), Math.max(typed.length - 1, 0)); break; }
  }
  return h("span", { class: "typed", lang }, typed.slice(0, prefix), h("mark", null, typed.slice(prefix)));
}

// The ё the learner left out, shown in the expected answer.
function markedYo(text) {
  return h("span", { class: "typed", lang: targetLang() }, text.split(/(ё|Ё)/).map((part) => (/^[ёЁ]$/.test(part) ? h("mark", null, part) : part)));
}

function renderItem(item, group, number, memory, aids, lesson, opts = {}) {
  const key = `${group.key}:${item.id || number}`;
  const saved = memory.get(key) || { values: [] };
  memory.set(key, saved);
  const mode = Core.answerMode(item);
  const lang = targetLang();
  const inflectingLadder = inflectingCourse();
  const prefix = String(group.key).startsWith(lesson.id) ? group.key : `${lesson.id}-${group.key}`;
  const baseId = `${prefix}-${item.id || number}`.replace(/[^\w-]/g, "-");
  const feedback = h("div", { class: "feedback", id: `${baseId}-fb`, "aria-live": "polite" });
  const promptTextId = `${baseId}-prompt`;
  const li = h("li", { class: `item mode-${mode}`, id: baseId, "data-mode": item.mode || null });
  const aid = item.aid_ref ? aids.get(item.aid_ref) : null;
  if (aid) li.append(renderScene(aid, "exercise"));
  const parts = Core.promptParts(item.prompt || item.question || "");
  const slots = Core.slotAnswers(item);
  const fields = [];
  const itemLabel = t("item", { n: `${group.labelPrefix ?? group.key}${number}` });
  const latin = h("p", { class: "latin-warning", hidden: true, role: "status" });
  const warnLatin = () => {
    if (!cyrillicCourse() || (courseChecker() === Core.ru && window.RussianInput)) return;
    const found = latinLetters(fields.map((field) => field.value).join(" ") + (textarea?.value || ""));
    latin.hidden = !found.length;
    if (found.length) { const [text, tlang] = tl("latin_warning", { chars: found.join(", ") }); latin.textContent = `⚠ ${text}`; latin.lang = tlang; }
  };

  const makeInput = (slotIndex, inline) => {
    const longest = Math.max(4, ...(slots[slotIndex] || []).map((answer) => String(answer).length));
    const input = h("input", {
      type: "text", class: `answer-field${inline ? " blank" : " line"}`, lang, autocomplete: "off", autocapitalize: "off",
      spellcheck: "false", "aria-label": parts.length > 2 ? `${itemLabel}, ${t("blank", { n: slotIndex + 1 })}` : itemLabel,
      "aria-describedby": `${promptTextId} ${feedback.id}`,
      style: inline ? `width:${Math.min(longest + 3, 22)}ch` : null
    });
    input.value = saved.values[slotIndex] || "";
    input.addEventListener("input", () => {
      saved.values[slotIndex] = input.value; clearState(); warnLatin();
      saveDraft(lesson, key, saved.values);
    });
    input.addEventListener("focus", () => { state.activeField = input; });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) { event.preventDefault(); check(true); }
    });
    fields.push(input);
    if (capability("scaffolded_answers")) {
      const answer = (slots[slotIndex] || [])[0] || "";
      const letters = firstLetters(answer, item.first_letters);
      if (letters || item.ending_shown) input.placeholder = `${letters}___${item.ending_shown || ""}`;
    }
    return inputWithPreview(input);
  };

  // Inline blanks sit inside the prompt; a hidden copy of the full prompt (with ___)
  // describes each field to assistive technology.
  const prompt = h("p", { class: "prompt", lang });
  const inlineBlanks = parts.length > 1 && mode !== "self_check";
  if (inlineBlanks) {
    prompt.append(h("span", { id: promptTextId, hidden: true }, parts.join("___")));
    parts.forEach((part, i) => {
      prompt.append(part);
      if (i < parts.length - 1) prompt.append(h("span", { class: "blank-wrap" }, makeInput(i, true), h("span", { class: "blank-oral", "aria-hidden": "true" }, "___")));
    });
  } else {
    prompt.append(h("span", { id: promptTextId }, parts.join("___")));
  }
  li.append(prompt);

  let textarea = null;
  if (mode === "self_check") {
    textarea = h("textarea", { class: "answer-field self", lang, rows: "2", "aria-label": itemLabel, "aria-describedby": `${promptTextId} ${feedback.id}`, spellcheck: "false" });
    textarea.value = saved.values[0] || "";
    textarea.addEventListener("input", () => {
      saved.values[0] = textarea.value;
      saveDraft(lesson, key, saved.values);
      li.querySelector(".key-terms")?._redraw?.();
      warnLatin();
    });
    textarea.addEventListener("focus", () => { state.activeField = textarea; });
    li.append(h("div", { class: "answer-line" }, inputWithPreview(textarea)));
  } else if (parts.length === 1) {
    li.append(h("div", { class: "answer-line" }, makeInput(0, false)));
  }
  // Owner, 2026-10-23: one-word answers are typed, never picked from a word bank.
  const choiceTexts = (item.choices || []).map((choice) => typeof choice === "string" ? choice : choice.text || "");
  const oneWordChoices = choiceTexts.every((text) => !/\s/.test(text.trim()));
  if (mode === "choice" && item.choices?.length && !oneWordChoices) {
    li.append(h("div", { class: "choices", role: "group", "aria-label": t("word_bank") }, item.choices.map((choice) => {
      const value = typeof choice === "string" ? choice : choice.text;
      return chip(value, () => {
        const target = fields.find((field) => field === state.activeField) || fields.find((field) => !field.value.trim()) || fields[0];
        if (!target) return;
        target.value = value; target.dispatchEvent(new Event("input", { bubbles: true })); target.focus();
      });
    })));
  }
  li.append(latin, h("div", { class: "accent-slot" }));

  const reveal = h("div", { class: "reveal", hidden: true });
  const actions = h("div", { class: "item-actions" });
  lesson._segments ||= Core.segmentIndex(lesson);
  const sourceIds = (item.source_segment_ids || []).filter((id) => lesson._segments.has(id));
  const retry = inflectingLadder || opts.retry
    ? ui("button", "retry", { type: "button", class: "small-button retry-button", hidden: true, onclick: () => {
      fields.forEach((field, i) => { field.value = ""; saved.values[i] = ""; field.dispatchEvent(new Event("input", { bubbles: true })); });
      clearState(); warnLatin();
      fields[0]?.focus();
    } })
    : null;

  function clearState() {
    saved.checked = false;
    feedback.className = "feedback"; feedback.replaceChildren();
    for (const field of fields) field.classList.remove("is-correct", "is-wrong");
    if (retry) retry.hidden = true;
  }

  function showExplanation() {
    if (item.explanation && !reveal.querySelector(".explanation")) {
      reveal.append(h("p", { class: "explanation", lang }, item.explanation));
    }
    if (item.explanation) reveal.hidden = false;
  }

  function check(advance, record = true) {
    const values = fields.map((field) => field.value);
    const result = checkAnswer(item, values, group, lesson);
    saved.checked = true;
    const good = (status) => status === "correct" || status === "correct_yo" || status === "correct_letters";
    fields.forEach((field, i) => {
      const status = result.slots[i]?.status;
      field.classList.toggle("is-correct", good(status));
      field.classList.toggle("is-wrong", Boolean(status) && !good(status) && status !== "empty");
    });
    feedback.className = `feedback status-${result.status}`;
    const messages = { correct_letters: "correct_letters", ambiguous_letters: "ambiguous_letters", correct: "correct", correct_yo: "correct_yo", accent: state.course?.lang === "ja" ? "japanese_spelling_hint" : "accent_hint", capitalisation: "capitalisation_hint", mutation: "mutation_hint", ending: "ending_hint", aspect: "aspect_hint", wrong: "wrong", empty: "empty" };
    if (result.status === "common_wrong") {
      feedback.replaceChildren(h("span", { lang }, result.hint || t("wrong")));
    } else {
      const content = [inflectingLadder && !good(result.status) && result.status !== "empty" ? h("span", { "aria-hidden": "true" }, "• ") : null, ui("span", result.status === "ending" && result.feature ? `${result.feature}_hint` : messages[result.status] || "wrong", {}, { answer: result.answer || "" })].filter(Boolean);
      if (result.status === "mutation" && result.token) {
        content.push(" ", h("span", { class: "typed", lang }, h("mark", null, result.token.slice(0, 1)), result.token.slice(1)));
      }
      if (result.status === "ending" && result.token) {
        const slotIndex = result.slots.findIndex((slot) => slot.status === "ending");
        content.push(" ", markedEnding(item, slotIndex, result.slots[slotIndex] || result));
      }
      if (result.status === "correct_yo") {
        const slot = result.slots.find((entry) => entry.status === "correct_yo");
        if (slot?.answer) content.push(" ", markedYo(slot.answer));
      }
      feedback.replaceChildren(...content);
    }
    const replaced = result.lookalike || result.lookalikes || [];
    if (replaced.length) {
      const [text, wlang] = tl("lookalike_warning", { chars: [...new Set(replaced)].join(", ") });
      feedback.append(h("span", { class: "lookalike-note", lang: wlang }, ` ⚠ ${text}`));
    }
    if (retry) retry.hidden = good(result.status) || result.status === "empty";
    if (result.status !== "empty") showExplanation();
    if (record) opts.onOutcome?.(item, result.status);
    if (good(result.status) && advance) focusNextItem(li);
  }

  function doReveal(record = true) {
    saved.revealed = true;
    reveal.hidden = false;
    if (!reveal.querySelector(".answer")) {
      const answers = Core.revealAnswers(item);
      if (answers.length) {
        reveal.prepend(h("p", { class: "answer" }, ui("span", mode === "self_check" ? "model_answer" : "answer", { class: "answer-label" }), " ", h("span", { lang }, answers.join(" / "))));
      }
      if (mode === "self_check") {
        if (item.rubric) {
          const rubricLang = item.rubric_lang || ((lessonPart(lesson) ?? 1) <= 2 ? "en" : lang);
          reveal.append(h("p", { class: "rubric" }, ui("span", "rubric", { class: "answer-label" }), " ", h("span", { lang: rubricLang }, item.rubric)));
        }
        if (item.key_terms?.length) reveal.append(keyTermsLine(item.key_terms, () => textarea?.value || "", lesson));
        const yes = ui("button", "self_yes", { type: "button", class: "small-button", "aria-pressed": String(saved.self === "yes") });
        const no = ui("button", "self_no", { type: "button", class: "small-button", "aria-pressed": String(saved.self === "no") });
        const grade = (value) => {
          saved.self = value;
          yes.setAttribute("aria-pressed", String(value === "yes"));
          no.setAttribute("aria-pressed", String(value === "no"));
          opts.onOutcome?.(item, `self_${value}`);
        };
        yes.addEventListener("click", () => grade("yes"));
        no.addEventListener("click", () => grade("no"));
        reveal.append(h("div", { class: "self-grade" }, yes, no));
      }
    }
    if (sourceIds.length && !reveal.querySelector(".reveal-source")) {
      const sourceLine = revealSource(lesson, sourceIds[0]);
      if (sourceLine) reveal.append(sourceLine);
    }
    showExplanation();
    if (record) opts.onOutcome?.(item, "revealed", true);
  }
  li._reveal = doReveal;

  if (mode !== "self_check") actions.append(ui("button", "check", { type: "button", class: "small-button check-button", onclick: () => check(false) }));
  if (retry) actions.append(retry);
  actions.append(ui("button", "reveal", { type: "button", class: "small-button", onclick: doReveal }));
  if (sourceIds.length) actions.append(storyLink(sourceIds[0]));
  li.append(actions, feedback, reveal);
  if (saved.revealed) doReveal(false);
  if (saved.checked && fields.some((field) => field.value.trim())) check(false, false);
  warnLatin();
  return li;
}

// Key terms (lexeme IDs) highlighted when the learner's text contains the lemma; for Russian,
// any form of the lexeme from the forms table or lexicon (lemma match, design §8.3).
function keyTermsLine(ids, getText, lesson) {
  const lang = targetLang();
  const line = h("p", { class: "key-terms" });
  const draw = () => {
    const typed = getText();
    line.replaceChildren(ui("span", "key_terms", { class: "answer-label" }), " ", ...ids.map((id) => {
      const lemma = lemmaFor(id);
      const found = Boolean(typed.trim()) && (inflectingCourse()
        ? containsLexeme(typed, lesson._lexemeForms || lexemeFormsIndex(lesson, state.lexicon, courseChecker()), id, lemma)
        : Core.containsLemma(typed, lemma, state.course?.unmutation));
      return h("span", { class: `term${found ? " found" : ""}`, lang }, lemma);
    }));
  };
  draw();
  line._redraw = draw;
  return line;
}

function focusNextItem(li) {
  const all = [...(li.closest(".workbook")?.querySelectorAll(".item") || [])];
  const next = all[all.indexOf(li) + 1];
  const field = next?.querySelector(".answer-field");
  if (field && field.offsetParent) field.focus();
}

function lemmaFor(id) {
  const entry = state.lexicon?.entries?.find((item) => item.id === id);
  if (entry?.lemma) return entry.lemma;
  const vocab = state.current?.vocabulary?.find((word) => word.lexeme_id === id);
  if (vocab?.citation_form) return vocab.citation_form.replace(/\(.*?\)/g, "").split(",")[0].trim();
  const lesson = state.current;
  for (const value of Object.values(lesson?.answer_forms || {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item?.lexeme_id === id && item.lemma) return item.lemma;
      if (item?.aspect_partner?.lexeme_id === id && item.aspect_partner.lemma) return item.aspect_partner.lemma;
    }
  }
  if (lesson?.lexeme_forms?.[id]?.[0]) return lesson.lexeme_forms[id][0];
  return String(id).replace(/^[a-z]{2,3}-(ph-)?/, "").replace(/-/g, " ");
}

// Accent bar: one shared element, moved under the focused answer field. Its buttons are
// keyboard and pointer targets that insert at the caret of the last focused field.
let accentBar = null;
function accentCharacters() { return state.course?.special_characters || []; }
function showAccentBar(field) {
  const chars = accentCharacters();
  if (!chars.length || state.oral) return;
  state.activeField = field;
  if (!accentBar) {
    accentBar = h("div", { class: "accent-bar", role: "toolbar" });
    accentBar.addEventListener("mousedown", (event) => event.preventDefault());
  }
  accentBar.replaceChildren(...chars.map((char) => h("button", {
    type: "button", lang: targetLang(), onclick: (event) => insertChar(event.shiftKey ? char.toUpperCase() : char)
  }, char)));
  accentBar.setAttribute("aria-label", chars.join(" "));
  field.closest(".item, .napishi-field")?.querySelector(".accent-slot")?.append(accentBar);
}
function hideAccentBar() { accentBar?.remove(); }
function insertChar(char) {
  const field = state.activeField;
  if (!field) return;
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? field.value.length;
  field.setRangeText(char, start, end, "end");
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.focus();
}

// ------------------------------------------------------------------ workbook (design §8.2)

function workbookRecord(lesson) {
  const all = readJSONStore("workbook");
  const record = all[lesson.id] ||= { skipped: {}, items: {} };
  record.skipped ||= {}; record.items ||= {};
  return { all, record };
}

function recordOutcome(lesson, exerciseId, item, status) {
  const { record } = workbookRecord(lesson);
  const key = `${exerciseId}:${item.id}`;
  const entry = record.items[key];
  const fields = {};
  if (status === "revealed") fields.revealed = new Date().toISOString();
  else if (status.startsWith("self_")) fields.self = status.slice(5);
  else if (status !== "empty") { fields.tries = (entry?.tries || 0) + 1; fields.status = status; }
  fields.at = new Date().toISOString();
  writeRecords("workbook", Object.entries(fields).map(([field, value]) => [[lesson.id, "items", key, field], value]));
}

// An exercise heading: the English type label (Endings, Transform, ...) where the type has
// one, followed by the exercise's own target-language title, so neither is lost.
function exerciseTitle(exercise) {
  const typeKey = `ex_type_${String(exercise.type || "").toLowerCase()}`;
  const typeLabel = lookup(courseStrings("en"), typeKey) ?? UI_DEFAULTS[typeKey];
  const own = exercise.title ? h("span", { lang: targetLang() }, exercise.title) : null;
  if (!typeLabel) return own || h("span", { lang: "en" }, exercise.type || "");
  return [h("span", { lang: "en" }, typeLabel), own ? [h("span", { class: "exercise-title-sep", "aria-hidden": "true" }, " · "), own] : null];
}

function renderWorkbook(lesson, section, sectionIndex, { book = false } = {}) {
  const exercises = sectionExercises(lesson, section, sectionIndex);
  if (!exercises.length) return null;
  const n = ROMAN[sectionIndex] || sectionIndex + 1;
  const id = `wb-${sectionIndex + 1}`;
  const memory = draftStore(lesson);
  const aids = Core.lessonAidIndex(lesson);
  // In the workbook book each block is named after the story section it practises.
  const heading = book
    ? h("h2", { id: `${id}-title`, lang: targetLang() }, h("span", { class: "section-number" }, `${n}.`), section.title ? ` ${section.title}` : "")
    : h("h3", { id: `${id}-title` }, h("span", { lang: tl("workbook")[1] }, t("workbook")), ` ${n}`);
  const block = h("section", { class: `workbook${state.oral ? " oral" : ""}`, id, "aria-labelledby": `${id}-title` },
    h("header", { class: "workbook-head" }, heading, oralToggle()),
    exercises.map((exercise, i) => renderExercise(exercise, i + 1, lesson, memory, aids, sectionIndex)));
  bindAccentBar(block);
  return block;
}

function renderExercise(exercise, number, lesson, memory, aids, sectionIndex) {
  const exId = exercise.id || `${lesson.id}-ex${sectionIndex + 1}-${number}`;
  const domId = exId.replace(/[^\w-]/g, "-");
  const title = exerciseTitle(exercise);
  const group = { key: exId, labelPrefix: `${sectionIndex + 1}.${number}.` };
  const body = h("div", { class: "exercise-body", id: `${domId}-body` });
  const el = h("section", { class: "exercise", id: domId, "data-type": exercise.type || null, "aria-labelledby": `${domId}-title` });
  const isSkipped = () => Boolean(workbookRecord(lesson).record.skipped[exId]);
  const skip = h("button", { type: "button", class: "small-button skip-button", "aria-controls": body.id });
  const skippedNote = ui("span", "skipped", { class: "skipped-note" });
  const paint = () => {
    const skipped = isSkipped();
    el.classList.toggle("is-skipped", skipped);
    body.hidden = skipped;
    skippedNote.hidden = !skipped;
    const [label, lang] = tl(skipped ? "unskip" : "skip_exercise");
    skip.textContent = label; skip.lang = lang;
    skip.setAttribute("aria-expanded", String(!skipped));
  };
  skip.addEventListener("click", () => {
    const { record } = workbookRecord(lesson);
    writeRecords("workbook", [[[lesson.id, "skipped", exId], record.skipped[exId] ? undefined : new Date().toISOString()]]);
    paint();
  });
  const revealAll = ui("button", "reveal_all", { type: "button", class: "small-button oral-only", onclick: () => {
    for (const item of body.querySelectorAll(".item")) item._reveal?.();
  } });
  const hint = exercise.hint_en || exercise.hint;
  el.append(h("header", { class: "exercise-head" },
    h("h4", { id: `${domId}-title` }, h("span", { class: "exercise-number", "aria-hidden": "true" }, `${number}. `), title),
    h("div", { class: "exercise-actions" }, skippedNote, revealAll, skip),
    hint ? h("p", { class: "en-hint", lang: "en" }, hint) : null));
  if (exercise.instruction) body.append(h("p", { class: "exercise-instruction", lang: targetLang() }, exercise.instruction));
  const example = renderObrazec(exercise.obrazec || exercise.example || exercise.enghraifft);
  if (example) body.append(example);
  if (exercise.word_bank?.length) {
    body.append(h("div", { class: "word-bank", role: "group", "aria-label": t("word_bank") },
      exercise.word_bank.map((word) => chip(word, () => fillFromBank(body, word)))));
  }
  const list = h("ol", { class: "items" });
  (exercise.items || []).forEach((item, i) => {
    list.append(renderItem(item, group, i + 1, memory, aids, lesson, {
      retry: true, onOutcome: (it, status) => recordOutcome(lesson, exId, it, status)
    }));
  });
  body.append(list);
  el.append(body);
  paint();
  return el;
}

// ------------------------------------------------------------------ Слова с историей (§7.6)

function renderWordsWithHistory(lesson) {
  const words = lesson.words_with_history || lesson.slova_s_istoriey;
  if (!words) return null;
  const lang = targetLang();
  const word = words.word || words.title_word;
  return h("section", { class: "words-history", id: "words-history", "aria-labelledby": "words-history-title" },
    h("h2", { id: "words-history-title" }, words.title ? h("span", { lang }, words.title) : ui("span", "words_with_history"),
      word ? h("span", { lang, class: "words-history-word" }, ` · ${word}`) : null),
    paragraphsOf(words.text, lang),
    words.proverb ? h("p", { class: "proverb", lang }, words.proverb) : null,
    words.note_en ? h("details", { class: "nodyn" }, ui("summary", "note_en"), richParagraphs(words.note_en, lesson, { lang: "en" })) : null);
}

// ------------------------------------------------------------------ Напиши (§8.2 item 7)

function writingKey(lesson) { return `writing:${lesson.id}`; }

function renderNapishi(lesson) {
  const task = napishiOf(lesson, Core.storySections(lesson));
  if (!task) return null;
  const lang = targetLang();
  const saved = readJSONStore(writingKey(lesson), {});
  const save = () => { saved.updated = new Date().toISOString(); writeJSONStore(writingKey(lesson), saved); };
  const field = (name, labelKey, rows) => {
    const id = `napishi-${name}`;
    const box = h("textarea", { class: "answer-field self napishi-text", id, lang, rows: String(rows), spellcheck: "false" });
    box.value = saved[name] || "";
    const count = h("span", { class: "word-count", "aria-live": "off" });
    const latin = h("p", { class: "latin-warning", hidden: true, role: "status" });
    const update = () => {
      const words = box.value.trim() ? box.value.trim().split(/\s+/).length : 0;
      const [text, clang] = tl("words_typed", { n: words });
      count.textContent = text; count.lang = clang;
      const found = cyrillicCourse() && !(courseChecker() === Core.ru && window.RussianInput) ? latinLetters(box.value) : [];
      latin.hidden = !found.length;
      if (found.length) { const [warn, wlang] = tl("latin_warning", { chars: found.join(", ") }); latin.textContent = `⚠ ${warn}`; latin.lang = wlang; }
    };
    box.addEventListener("input", () => { saved[name] = box.value; save(); update(); terms?._redraw?.(); });
    box.addEventListener("focus", () => { state.activeField = box; });
    update();
    return { area: box, block: h("div", { class: "napishi-field" }, h("label", { for: id }, ui("span", labelKey)), inputWithPreview(box), h("div", { class: "napishi-meta" }, count), latin, h("div", { class: "accent-slot" })) };
  };
  const draft = field("draft", "napishi_draft", 6);
  const rewrite = field("rewrite", "napishi_rewrite", 5);
  let terms = null;
  const reveal = h("div", { class: "reveal napishi-reveal", hidden: true });
  const buildReveal = () => {
    if (reveal.childNodes.length) return;
    const models = task.model_answers || (task.model_answer ? [task.model_answer] : []);
    const rubric = Array.isArray(task.rubric) ? task.rubric : task.rubric ? [task.rubric] : [];
    const rubricLang = task.rubric_lang || (lessonPart(lesson) <= 2 ? "en" : lang);
    if (models.length) reveal.append(ui("h3", "model_answers"), h("ol", { class: "model-answers", lang }, models.map((model) => h("li", null, model))));
    if (rubric.length) reveal.append(ui("h3", "rubric"), h("ul", { class: "rubric-list" }, rubric.map((point) => h("li", { lang: rubricLang }, point))));
    if (task.key_terms?.length) { terms = keyTermsLine(task.key_terms, () => `${draft.area.value} ${rewrite.area.value}`, lesson); reveal.append(terms); }
    const errors = task.typical_errors || task.tipichnye_oshibki || [];
    if (errors.length) {
      reveal.append(ui("h3", "napishi_typical"), h("ul", { class: "typical-errors" }, errors.map((error) => h("li", null,
        h("span", { lang }, h("s", null, error.wrong || error.error), h("span", { "aria-hidden": "true" }, " → "), h("strong", null, error.right || error.correction)),
        error.note ? h("span", { class: "error-note", lang: error.note_lang || rubricLang }, ` · ${error.note}`) : null))));
    }
    reveal.append(ui("p", "napishi_mark", { class: "napishi-instruction" }), rewrite.block);
  };
  const show = () => {
    buildReveal();
    reveal.hidden = false;
    saved.revealed = saved.revealed || new Date().toISOString();
    save();
  };
  const copyBox = h("textarea", { class: "copy-fallback", readonly: true, rows: "8", hidden: true, lang });
  const copy = async () => {
    const parts = [courseString("feedback_prompt"), "", `${courseString("feedback_task")}:`, stripStress(task.prompt || "").text, "", `${courseString("feedback_text")}:`, draft.area.value.trim()];
    if (rewrite.area.value.trim()) parts.push("", `${courseString("feedback_rewrite")}:`, rewrite.area.value.trim());
    const text = parts.join("\n");
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = false; }
    if (!ok) {
      copyBox.value = text; copyBox.hidden = false; copyBox.focus(); copyBox.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
    }
    const [msg, mlang] = tl(ok ? "copied" : "copy_failed");
    toast(msg, mlang);
  };
  const hint = task.hint_en || task.hint;
  const section = h("section", { class: "napishi", id: "napishi", "aria-labelledby": "napishi-title" },
    h("header", { class: "napishi-head" }, ui("h2", "napishi", { id: "napishi-title" })),
    h("p", { class: "prompt", lang }, task.prompt || ""),
    task.length_hint ? h("p", { class: "length-hint", lang }, task.length_hint) : null,
    hint ? h("p", { class: "en-hint", lang: "en" }, hint) : null,
    draft.block,
    h("div", { class: "item-actions" },
      ui("button", "reveal", { type: "button", class: "small-button", "aria-controls": "napishi-reveal", onclick: show }),
      ui("button", "copy_feedback", { type: "button", class: "small-button", onclick: copy })),
    copyBox,
    reveal);
  reveal.id = "napishi-reveal";
  if (saved.revealed) show();
  bindAccentBar(section);
  return section;
}

// ------------------------------------------------------------------ vocabulary

function posLabel(pos) {
  return String(pos || "").split("/").map((part) => POS_EN[part.trim()] || part.trim()).join(" / ");
}

function renderVocabulary(lesson) {
  const words = lesson.vocabulary || [];
  if (!words.length) return null;
  const lang = targetLang();
  return h("details", { class: "vocabulary" },
    h("summary", null, ui("span", "vocabulary", { class: "vocab-title" }), " ", ui("small", ["lzh", "ja"].includes(state.course?.lang) ? "lexical_senses_count" : "words_count", null, { n: words.length })),
    h("dl", { class: "vocab-list" }, words.map((word) => {
      const form = word.citation_form || word.display_form || "";
      const gender = word.gender && !/\(.*\)/.test(form) ? ` (${t(`gender_${word.gender}`)})` : "";
      return h("div", { class: `vocab-row${word.new === false ? " recycled" : ""}` },
        h("dt", { lang }, form, gender),
        h("dd", null,
          word.part_of_speech ? h("abbr", { class: "pos", title: word.part_of_speech, lang: "en" }, posLabel(word.part_of_speech)) : null,
          h("span", { lang: "en" }, word.current_sense || ""),
          capability("vocabulary_self_check") ? vocabularySelfCheck(lesson, word) : null));
    })),
    capability("vocabulary_self_check") ? ui("button", "vocabulary_export", { type: "button", class: "small-button vocabulary-export", onclick: exportVocabulary }) : null);
}

function vocabularySelfCheck(lesson, word) {
  const id = word.lexeme_id || word.id || word.citation_form;
  const group = h("div", { class: "vocabulary-self-check", role: "group", "aria-label": word.citation_form || id });
  const saved = vocabularyStore().rating(lesson.id, id);
  for (const value of ["knew", "context", "no"]) {
    const button = ui("button", `vocabulary_${value}`, { type: "button", class: "small-button", "data-rating": value,
      "aria-pressed": String(saved === value), onclick: () => {
        vocabularyStore().rate(lesson.id, id, value);
        for (const item of group.children) item.setAttribute("aria-pressed", String(item === button));
      } });
    group.append(button);
  }
  return group;
}
function exportVocabulary() {
  const blob = new Blob([`${JSON.stringify(vocabularyStore().exportVocabulary(), null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = h("a", { href: url, download: `${state.course.id}-vocabulary.json` });
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ------------------------------------------------------------------ workbook book and Anki

function renderWorkbookBook(lesson, order, part) {
  const groups = Core.storySections(lesson).map((section, i) => renderWorkbook(lesson, section, i, { book: true })).filter(Boolean);
  const statusKey = `status_${lesson.status || "draft"}`;
  return [
    h("header", { class: "lesson-header", id: "workbook-book" },
      h("p", { class: "eyebrow" },
        h("span", { lang: tl("workbook")[1] }, `${t("workbook")} · `),
        partEyebrow(part),
        h("span", { lang: tl("lesson")[1] }, chapterLabel(lesson, order))),
      h("h1", { id: "lesson-title", lang: targetLang(), tabindex: "-1" }, lesson.title || ""),
      lesson.status && lesson.status !== "published" ? ui("span", statusKey, { class: "status-badge" }) : null),
    h("p", { class: "workbook-back" }, h("a", { href: `#${encodeURIComponent(lesson.id)}` },
      h("span", { "aria-hidden": "true" }, "← "), ui("span", "back_to_chapter"))),
    renderStepper(lesson),
    ...groups,
    groups.length ? null : ui("p", "no_exercises", { class: "status-card" }),
    renderPagination(lesson, "/workbook")
  ];
}

function renderWorkbookLink(lesson) {
  if (!exerciseBook(state.course) || !hasWorkbook(lesson, state.course, Core)) return null;
  return h("p", { class: "workbook-link" }, h("a", { class: "button secondary", href: `#${encodeURIComponent(lesson.id)}/workbook` },
    ui("span", "open_workbook"), h("span", { "aria-hidden": "true" }, " →")));
}

// "↑ in the story" from the workbook opens the chapter at that sentence. The workbook's
// history entry keeps its scroll position, so Back (or the floating button) returns there.
function jumpToStory(lesson, segmentId) {
  const here = location.hash.includes("/") ? location.hash : `#${encodeURIComponent(lesson.id)}/workbook`;
  history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "", here);
  history.pushState({ fromWorkbook: true, segment: segmentId }, "", `#${encodeURIComponent(lesson.id)}`);
  showStoryFromWorkbook(lesson, segmentId);
}
function showStoryFromWorkbook(lesson, segmentId) {
  state.book = "chapter";
  state.navBook = null;
  renderLesson(lesson);
  setLessonTitle(lesson);
  renderNav();
  $("#lesson").append(h("button", { type: "button", class: "button primary return-to-workbook", onclick: () => history.back() },
    h("span", { "aria-hidden": "true" }, "← "), ui("span", "back_to_exercise")));
  requestAnimationFrame(() => scrollToSegment(segmentId));
}

// Ready-made decks with audio: course.anki_decks, which only build.mjs writes (from a validated
// LanguageBooks manifest, shipped lessons only). Such a course never offers the text file:
// its cards would use another note type, which blocks later audio updates from a deck.
function renderAnkiDecks(lesson, decks) {
  const link = (deck, key) => {
    if (!deck) return null;
    const href = `https://github.com/${decks.repo}/releases/download/${encodeURIComponent(decks.tag)}/${encodeURIComponent(deck.file)}`;
    return h("a", { class: "button secondary", href }, ui("span", key), " ",
      ui("small", "anki_deck_size", {}, { n: deck.cards.toLocaleString("en"), size: megabytes(deck.bytes) }));
  };
  // The build keys decks by the course index's lesson id, which a lesson file may not repeat.
  const chapter = decks.lessons[lesson._entry?.id ?? lesson.id];
  return h("footer", { class: "lesson-anki", id: "lesson-anki" },
    chapter ? null : ui("p", "anki_deck_pending", { class: "anki-note" }),
    chapter || decks.course ? h("div", { class: "anki-actions anki-decks" }, link(chapter, "anki_deck_lesson"), link(decks.course, "anki_deck_course")) : null,
    chapter || decks.course ? ui("p", "anki_deck_hint", { class: "anki-note" }) : null);
}

function renderAnki(lesson, order) {
  if (state.course.anki_decks) return renderAnkiDecks(lesson, state.course.anki_decks);
  const cumulative = !readingList() && order > 1 ? ui("button", "anki_cumulative", { type: "button", class: "button secondary", onclick: () => downloadAnki(lesson, true) }, { n: order }) : null;
  let includeKnown = null;
  if (inflectingAnki()) {
    const box = h("input", { type: "checkbox", id: "anki-include-known", checked: setting("anki-include-known") === "1" });
    box.addEventListener("change", () => store(courseKey("anki-include-known"), box.checked ? "1" : "0"));
    includeKnown = h("label", { class: "anki-known", for: "anki-include-known" }, box, " ", ui("span", "anki_include_known"));
  }
  return h("footer", { class: "lesson-anki", id: "lesson-anki" },
    h("div", { class: "anki-actions" },
      ui("button", readingList() ? "anki_reading" : "anki_lesson", { type: "button", class: "button secondary", onclick: () => downloadAnki(lesson, false) }),
      cumulative, includeKnown));
}

function renderPagination(lesson, suffix = "") {
  const list = entries();
  const index = list.findIndex((entry) => entry.id === lesson.id);
  const unnumbered = readingList();
  const eligible = (entry) => available(entry) && (suffix !== "/workbook" || entryHasWorkbook(entry));
  let previous, next;
  if (unnumbered) {
    const members = partOf(lesson)?.members.map(({ entry }) => entry) || [];
    const current = list[index];
    previous = members.find(entry => entry.id === current?.continues_from && eligible(entry));
    next = members.find(entry => entry.continues_from === lesson.id && eligible(entry));
    if (!previous && !next) return null;
  } else {
    // Keep supplements on a separate track; workbook links also skip chapters without one.
    const readingIds = new Set(parts().filter(isReadings).flatMap(part => part.members.map(({ entry }) => entry.id)));
    const reading = readingIds.has(lesson.id);
    const sameTrack = entry => readingIds.has(entry.id) === reading && eligible(entry);
    previous = list.slice(0, index).reverse().find(sameTrack);
    next = list.slice(index + 1).find(sameTrack);
  }
  const link = (entry, key, rel) => {
    if (!entry) return h("span");
    const { title, reference } = unnumbered ? Core.readingIdentity(entry) : { title: entry.title };
    return h("a", { class: `page-link ${rel}`, href: `#${encodeURIComponent(entry.id)}${suffix}`, rel },
      rel === "prev" ? h("span", { "aria-hidden": "true" }, "← ") : null,
      ui("span", key), h("span", { class: "page-title", lang: targetLang() }, ` · ${title || reference || t("reading")}`),
      rel === "next" ? h("span", { "aria-hidden": "true" }, " →") : null,
      title ? readingReference(reference) : null,
      lessonSummary(entry));
  };
  return h("nav", { class: "lesson-pagination", "data-reading-parts": unnumbered ? "" : null, "aria-label": unnumbered ? t("work_parts") : `${t("previous")} / ${t("next")}` },
    link(previous, unnumbered ? "previous_work_part" : "previous", "prev"), link(next, unnumbered ? "next_work_part" : "next", "next"));
}

async function loadLexicon() {
  if (state.lexicon !== undefined) return state.lexicon;
  try { state.lexicon = await loadJSON(resolve(state.course.lexicon_path || "lexicon.json")); }
  catch { state.lexicon = null; }
  return state.lexicon;
}

// Scaffolded exports support known-word baselines independently of morphology.
function inflectingAnki() { return state.course?.anki?.mode === "scaffolded" || Core.isInflectingCourse(state.course); }

// Known lexemes for exports: baseline_path (default plan/baseline.json) plus, when
// the plan is reachable (serving the source repository), its rows marked known. The public
// bundle's baseline file already holds the merged list.
async function loadKnown() {
  if (state.known !== undefined) return state.known;
  const optional = async (file) => { try { return file ? await loadJSON(resolve(file)) : null; } catch { return null; } };
  // Scaffolded courses derive their complete known list ahead of time. Their
  // private authoring plan is not needed by the reader (nor shipped publicly).
  const planPath = state.course.anki?.mode === "scaffolded" ? null : state.course.plan_path || "plan/chapters.json";
  const [baseline, plan] = await Promise.all([optional(state.course.baseline_path || "plan/baseline.json"), optional(planPath)]);
  state.known = knownList(baseline, plan);
  return state.known;
}

async function downloadAnki(lesson, cumulative) {
  const order = lesson.order ?? lesson._entry?.order ?? 1;
  const list = entries().filter(available).filter((entry, i) => (cumulative ? entryOrder(entry, i) <= order : entry.id === lesson.id));
  const [lexicon, lessons] = await Promise.all([
    loadLexicon(),
    Promise.all(list.map((entry) => fetchLesson(entry).catch(() => null)))
  ]);
  const labels = {};
  if (!readingList()) list.forEach((entry) => { labels[entry.id] = `${courseString("lesson")} ${entry.order ?? ""}`.trim(); });
  const extra = inflectingAnki() ? { known: await loadKnown(), includeKnown: setting("anki-include-known") === "1" } : {};
  const { cards, text } = Core.ankiExport({
    course: state.course, lexicon, lessons: lessons.filter(Boolean), lessonIds: list.map((entry) => entry.id),
    lessonLabels: labels, unmutation: state.course?.unmutation, ...extra
  });
  if (!cards.length) { const [msg, lang] = tl(readingList() ? "anki_reading_empty" : "anki_empty"); toast(msg, lang); return; }
  let name;
  if (readingList()) {
    const { title, reference } = Core.readingIdentity(lesson._entry, lesson);
    const slug = [title, reference].filter(Boolean).join(" ").toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80);
    name = `${slug || "reading"}-anki.txt`;
  } else {
    name = cumulative ? `${state.course.id}-01-${pad(order)}-anki.txt` : `${state.course.id}-${pad(order)}-anki.txt`;
  }
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = h("a", { href: url, download: name });
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const [msg, lang] = tl("anki_done", { n: cards.length });
  toast(msg, lang);
}

// ------------------------------------------------------------------ navigation drawer

// Narrow screens open the course panel as a drawer; wide screens fold the sidebar away.
const narrowNav = () => window.matchMedia?.("(max-width: 860px)").matches;
function syncNavToggle() {
  const expanded = narrowNav() ? $("#course-nav").classList.contains("open") : !document.documentElement.classList.contains("nav-collapsed");
  $("#nav-toggle").setAttribute("aria-expanded", String(expanded));
}
function toggleSidebar() {
  const collapsed = document.documentElement.classList.toggle("nav-collapsed");
  store("nav-collapsed", collapsed ? "1" : null);
  syncNavToggle();
  scheduleAlign();
}

function openNav() {
  $("#course-nav").classList.add("open");
  $("#nav-toggle").setAttribute("aria-expanded", "true");
  $("#main").inert = true;
  ($("#course-nav a[aria-current]") || $("#course-nav a"))?.focus();
}
function closeNav(returnFocus) {
  if (!$("#course-nav").classList.contains("open")) return;
  $("#course-nav").classList.remove("open");
  $("#nav-toggle").setAttribute("aria-expanded", "false");
  $("#main").inert = false;
  syncNavToggle();
  if (returnFocus) $("#nav-toggle").focus();
}

function showError(error) {
  stopChapterAudio();
  $("#loading").hidden = true;
  for (const id of VIEWS) if ($(`#${id}`)) $(`#${id}`).hidden = true;
  const box = $("#error");
  box.hidden = false;
  box.replaceChildren(ui("strong", "load_error"), " ", h("span", { lang: "en" }, error.message), " ", ui("span", "serve_hint"));
}

// ------------------------------------------------------------------ boot

async function init() {
  state.index = await loadIndex();
  const picked = pickCourse(state.index);
  state.baseUrl = picked.base;
  state.indexEntry = picked.entry;
  try {
    state.course = await loadJSON(new URL("course.json", state.baseUrl).href);
  } catch (error) { showError(error); return; }
  if (state.course.id && (state.index?.courses || []).some((course) => course.id === state.course.id)) store("last-course", state.course.id);
  state.notesHidden = setting("notes-hidden", "notes-hidden") === "1";
  state.macrons = store("macrons-toggle") === "1";
  state.glossHover = store("gloss-hover-toggle") === "1";
  state.oral = setting("oral", "pensa-oral") === "1";
  applyChrome();
  await route();
}

function applyTheme() {
  const light = document.documentElement.dataset.theme === "light";
  const button = $("#theme-toggle");
  button.textContent = light ? "☾" : "☀";
  button.setAttribute("aria-label", light ? "Switch to night mode" : "Switch to day mode");
  button.title = button.getAttribute("aria-label");
}

function boot() {
  $(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    closeNav(false);
    $("#main").focus({ preventScroll: true });
    $("#main").scrollIntoView();
  });
  applyTheme();
  $("#theme-toggle").addEventListener("click", () => {
    const light = document.documentElement.dataset.theme !== "light";
    if (light) document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
    store("theme", light ? "light" : null);
    applyTheme();
  });
  syncNavToggle();
  $("#nav-toggle").addEventListener("click", () => {
    if (!narrowNav()) toggleSidebar();
    else if ($("#course-nav").classList.contains("open")) closeNav(true); else openNav();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && glossPop) { event.preventDefault(); closeGloss(); return; }
    if (event.key === "Escape") closeGloss(); // also cancels a lookup still loading
    if (event.key === "Escape" && $("#course-nav").classList.contains("open")) { event.preventDefault(); closeNav(true); }
  });
  // A tap outside the popup and the story's words closes it (a word opens its own).
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest?.(".gloss-pop, .story .w, .note-marker")) closeGloss();
  }, true);
  $("#lightbox").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
  window.addEventListener("hashchange", () => {
    invalidatePendingViews();
    const hash = decodeURIComponent(location.hash.slice(1));
    if (document.getElementById(hash)?.classList.contains("seg")) return;
    // Back/forward between steps of the open lesson scrolls instead of re-rendering it.
    const [lessonHash, stepHash] = hash.split("/");
    const restoreY = typeof history.state?.scrollY === "number" ? history.state.scrollY : null;
    if (stepHash && state.view === "lesson" && state.current?.id === lessonHash && enterStep(state.current, stepHash, { restoreY })) return;
    // Back from the workbook to a chapter of the open lesson: switch books without a refetch.
    if (!stepHash && state.view === "lesson" && state.current?.id === lessonHash && state.book === "workbook") {
      closeNav(false);
      if (history.state?.fromWorkbook && history.state.segment) return showStoryFromWorkbook(state.current, history.state.segment);
      state.book = "chapter"; state.navBook = null;
      renderLesson(state.current); setLessonTitle(state.current); renderNav();
      window.scrollTo(0, restoreY ?? 0);
      return;
    }
    if (state.course) route();
  });
  window.addEventListener("resize", () => {
    if (!narrowNav()) closeNav(false);
    // The sticky header's height changes at the narrow breakpoint.
    if (chapterPlayer && Math.round($(".site-header")?.getBoundingClientRect().height || 0) !== chapterPlayer.headerHeight) observeChapterAudio();
    syncNavToggle();
    placeGloss();
    scheduleAlign();
  });
  document.fonts?.ready?.then(scheduleAlign);
  window.visualViewport?.addEventListener("resize", placeGloss);
  init();
}

// Pure helpers for Node tests (tests/fast/static-app.test.cjs loads this file in a vm).
globalThis.IllustratedReader = {
  stripStress, latinLetters, formsTable, lexemeFormsIndex, containsLexeme, commonPrefix,
  knownList, isWorkbookExercise, isNapishi, sectionExercises, napishiOf, buildSteps, STEP_KINDS,
  exerciseBook, hasWorkbook, isWorkbookStep, entryHasWorkbook, placeMarginNotes, tableCellParts, grammarIndexChapter,
  UI_DEFAULTS
};
if (typeof document !== "undefined" && document.getElementById?.("main")) boot();
