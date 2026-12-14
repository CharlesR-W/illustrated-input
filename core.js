"use strict";

// Pure helpers shared by the browser reader (window.IllustratedCore) and Node tests
// (require("./core.js") or `import { … } from "./core.js"`). No DOM access here.
(function expose(root) {
  // Deliberately bounded language tags: ISO 639 code, optional script and region.
  // Bridge text is plain text in dedicated note fields, never arbitrary HTML.
  // The final lookahead requires the true end; `$` also accepts a trailing newline.
  const BRIDGE_LANGUAGE_TAG = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?(?![\s\S])/;
  function isBridgeLanguage(course, lang) {
    if (typeof lang !== "string" || !BRIDGE_LANGUAGE_TAG.test(lang)) return false;
    const target = String(course?.lang || course?.language?.code || "").toLowerCase().split("-")[0];
    return Boolean(target && lang.split("-")[0] !== target &&
      Array.isArray(course?.bridge_languages) && course.bridge_languages.includes(lang));
  }
  function isBridgeReference(course, lang, text) {
    const references = course?.bridge_references;
    return isBridgeLanguage(course, lang) && typeof text === "string" && /\S/u.test(text) &&
      references != null && Object.hasOwn(references, lang) &&
      Array.isArray(references[lang]) && references[lang].includes(text);
  }
  // ---------------------------------------------------------------- answers

  const APOSTROPHES = /[’‘ʼ`´]/g;
  const STRIP = /[.,;:!?"“”„«»…¿¡()–—]/g;

  // Design §7.3: NFC, lower-case, unify apostrophes, strip punctuation, collapse
  // whitespace, expand the clitics 'n → yn and 'r / yr → y. Applied to both sides.
  function normalise(value) {
    return String(value ?? "")
      .normalize("NFC")
      .toLowerCase()
      .replace(APOSTROPHES, "'")
      .replace(STRIP, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/'n(?=\s|$)/g, " yn")
      .replace(/'r(?=\s|$)/g, " y")
      .replace(/(^|\s)yr(?=\s|$)/g, "$1y")
      .replace(/\s+/g, " ")
      .trim();
  }

  function foldAccents(value) {
    return String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
  }

  // Initial-consonant mutations: [mutated prefix, radical prefix]. Soft, nasal and
  // aspirate, plus g-loss and h-prothesis handled below. Default table is Welsh;
  // a course may override it with `course.unmutation` in the same shape.
  const WELSH_UNMUTATION = [
    ["ngh", "c"], ["mh", "p"], ["nh", "t"], ["ng", "g"],
    ["ch", "c"], ["ph", "p"], ["th", "t"],
    ["dd", "d"], ["b", "p"], ["d", "t"], ["g", "c"],
    ["f", "b"], ["f", "m"], ["l", "ll"], ["r", "rh"], ["m", "b"], ["n", "d"]
  ];
  const G_LOSS = /^[aeiouwyâêîôûŵŷáéíóúàèìòùäëïöüẁẃẅỳýÿlr]/;
  const H_PROTHESIS = /^h[aeiouwyâêîôûŵŷáéíóúàèìòùäëïöü]/;

  function unmutateCandidates(word, table = WELSH_UNMUTATION) {
    const token = String(word ?? "").toLowerCase();
    const out = new Set([token]);
    if (!token) return out;
    for (const [mutated, radical] of table) {
      if (token.startsWith(mutated)) out.add(radical + token.slice(mutated.length));
    }
    if (G_LOSS.test(token)) out.add(`g${token}`);
    if (H_PROTHESIS.test(token)) out.add(token.slice(1));
    return out;
  }

  function sameUnderMutation(a, b, table) {
    if (a === b) return true;
    const left = unmutateCandidates(a, table);
    for (const candidate of unmutateCandidates(b, table)) if (left.has(candidate)) return true;
    return false;
  }

  // Returns the index of the first token that differs only by mutation, or -1 when the
  // two normalised strings are not mutation-equivalent (or are identical).
  function mutationDifference(typed, expected, table) {
    const a = foldAccents(normalise(typed)).split(" ");
    const b = foldAccents(normalise(expected)).split(" ");
    if (a.length !== b.length) return -1;
    let first = -1;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] === b[i]) continue;
      if (!sameUnderMutation(a[i], b[i], table)) return -1;
      if (first < 0) first = i;
    }
    return first;
  }

  function asList(value) {
    if (value === undefined || value === null || value === "") return [];
    return Array.isArray(value) ? value : [value];
  }

  function accepted(item) {
    return asList(item?.accepted_answers ?? item?.answers ?? item?.answer).map(normalise);
  }

  const BLANK = /_{3,}/;
  function promptParts(prompt) {
    return String(prompt ?? "").split(/_{3,}/);
  }
  function countBlanks(prompt) {
    return promptParts(prompt).length - 1;
  }

  const SELF_CHECK_TYPES = /^(bounded_|transfer|production|open)/;
  function answerMode(item) {
    if (item?.answer_mode) return item.answer_mode;
    if (item?.choices?.length) return "choice";
    const answers = asList(item?.accepted_answers ?? item?.answers ?? item?.answer);
    if (item?.blanks?.length) return "exact";
    if (!answers.length || (item?.rubric && SELF_CHECK_TYPES.test(item?.type || ""))) return "self_check";
    return "exact";
  }

  // One list of accepted strings per answer slot. A slot is a `___` blank in the prompt,
  // or the whole answer when the prompt has no blank.
  function slotAnswers(item) {
    const blanks = countBlanks(item?.prompt);
    if (Array.isArray(item?.blanks) && item.blanks.length) return item.blanks.map(asList);
    const answers = asList(item?.accepted_answers ?? item?.answers ?? item?.answer);
    if (blanks > 1) {
      const split = answers.map((answer) => String(answer).split(/\s*\|\s*/));
      return Array.from({ length: blanks }, (_, i) => [...new Set(split.map((parts) => parts[i]).filter(Boolean))]);
    }
    return [answers];
  }

  function checkSlot(value, answers, item, options) {
    const typed = normalise(value);
    if (!typed) return { status: "empty" };
    const expected = answers.map(normalise);
    if (expected.includes(typed)) return { status: "correct" };
    for (const wrong of asList(item?.common_wrong)) {
      const answer = typeof wrong === "string" ? wrong : wrong?.answer;
      if (answer && foldAccents(normalise(answer)) === foldAccents(typed)) return { status: "common_wrong", hint: wrong.hint || "" };
    }
    const folded = foldAccents(typed);
    if (expected.some((answer) => foldAccents(answer) === folded)) return { status: "accent" };
    if (options?.mutationHint) {
      for (const answer of expected) {
        const index = mutationDifference(typed, answer, options.unmutation);
        if (index >= 0) return { status: "mutation", tokenIndex: index, token: typed.split(" ")[index] };
      }
    }
    return { status: "wrong" };
  }

  // values: string or array of strings (one per slot). options.mutationHint enables the
  // "Treiglad?" rung of the feedback ladder (item.mutation_hint or group.mutation_hint).
  function checkResponse(item, values, options = {}) {
    const slots = slotAnswers(item);
    const given = asList(values);
    const mutationHint = Boolean(options.mutationHint ?? item?.mutation_hint);
    const results = slots.map((answers, i) => checkSlot(given[i] ?? "", answers, item, { ...options, mutationHint }));
    let status = "correct";
    if (results.every((result) => result.status === "empty")) status = "empty";
    else {
      const failing = results.find((result) => result.status !== "correct");
      if (failing) status = failing.status === "empty" ? "wrong" : failing.status;
    }
    const failing = results.find((result) => result.status === status) || {};
    return { status, slots: results, hint: failing.hint || "", token: failing.token || "" };
  }

  // Unique (by normalisation) display answers for reveal.
  function revealAnswers(item) {
    if (item?.model_answer) return [item.model_answer];
    if (Array.isArray(item?.model_answers) && item.model_answers.length) return item.model_answers;
    const slots = slotAnswers(item);
    if (slots.length > 1) return [slots.map((answers) => answers[0] ?? "").join(" … ")];
    const seen = new Set();
    return slots[0].filter((answer) => {
      const key = normalise(answer);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }

  // Lemma-level match for self-check key terms: true if any token in text is the lemma
  // or mutates to it.
  function containsLemma(text, lemma, table) {
    const target = foldAccents(normalise(lemma));
    if (!target) return false;
    const haystack = foldAccents(normalise(text));
    if (target.includes(" ")) return ` ${haystack} `.includes(` ${target} `);
    return haystack.split(" ").some((token) => sameUnderMutation(token, target, table));
  }


  // -------------------------------------------------------------- Russian
  // Russian design §8.3. Separate from the Welsh normaliser above, which stays unchanged.

  const RU_STRESS = /́/g;
  const RU_DASHES = /[‐‑‒–—―−]/g;
  const RU_STRIP = /[.,;:!?«»"“”„‟…()]/g;
  // Latin letters that look Cyrillic (a wrong keyboard layout for one key).
  const RU_LOOKALIKES = { a: "а", e: "е", o: "о", p: "р", c: "с", x: "х", y: "у", k: "к",
    A: "А", B: "В", E: "Е", K: "К", M: "М", H: "Н", O: "О", P: "Р", C: "С", T: "Т", X: "Х" };

  // NFC (й, ё stay single code points) → drop U+0301 only → lower → dashes → strip
  // punctuation (a free-standing dash is punctuation; a word-internal hyphen stays) → collapse.
  function ruNormalise(value) {
    return String(value ?? "")
      .normalize("NFC")
      .replace(RU_STRESS, "")
      .toLowerCase()
      .replace(RU_DASHES, "-")
      .replace(RU_STRIP, " ")
      .replace(/(^|\s)-+(?=\s|$)/g, "$1 ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ruFoldYo(value) {
    return String(value ?? "").replace(/ё/g, "е").replace(/Ё/g, "Е");
  }

  function ruStripStress(value) {
    return String(value ?? "").normalize("NFC").replace(RU_STRESS, "");
  }

  // Replace Latin lookalikes inside words that contain Cyrillic, and one-letter words (the
  // prepositions and conjunctions а, о, с, у, к typed in Latin). Returns {text, found}.
  function ruFixLookalikes(value) {
    const found = [];
    const text = String(value ?? "").replace(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu, (word) => {
      const cyrillic = /\p{Script=Cyrillic}/u.test(word);
      const onlyLookalikes = [...word].length === 1 && word in RU_LOOKALIKES;
      if (!cyrillic && !onlyLookalikes) return word;
      return [...word].map((ch) => {
        if (!(ch in RU_LOOKALIKES)) return ch;
        found.push(ch);
        return RU_LOOKALIKES[ch];
      }).join("");
    });
    return { text, found };
  }

  const Russian = typeof module !== "undefined" && module.exports ? require("./russian.js") : root.RussianInput;
  // Mixed Cyrillic text retains keyboard-lookalike repair; Latin-only text is phonetic.
  function ruInput(value) {
    const fixed = /\p{Script=Cyrillic}/u.test(String(value ?? ""))
      ? ruFixLookalikes(value) : { text: String(value ?? ""), found: [] };
    return { text: Russian.transliterate(fixed.text), found: fixed.found };
  }

  // Forms-table entry for an expected token (answer_forms; keys normalised, ё kept).
  function ruFormsEntry(forms, token) {
    if (!forms) return null;
    return forms[token] ?? forms[ruFoldYo(token)] ?? null;
  }

  function ruFormList(entry) {
    return (entry?.forms || []).map((form) => ruFoldYo(ruNormalise(form)));
  }

  // One answer slot through the §8.3 ladder. options.forms: the lesson's answer_forms table.
  // Status: empty | correct | correct_yo | common_wrong | ending | aspect | wrong;
  // `lookalike` lists Latin letters that were replaced before checking (warn, never fail).
  function ruCheckSlot(value, answers, item, options = {}) {
    const fixed = ruInput(value);
    const lookalike = fixed.found;
    const typed = ruNormalise(fixed.text);
    if (!typed) return { status: "empty", lookalike };
    const expected = asList(answers).map(ruNormalise);
    if (expected.includes(typed)) return { status: "correct", lookalike };
    const foldedTyped = ruFoldYo(typed);
    const yo = expected.findIndex((answer) => ruFoldYo(answer) === foldedTyped);
    if (yo >= 0) return { status: "correct_yo", answer: asList(answers)[yo], lookalike };
    for (const wrong of asList(item?.common_wrong)) {
      const answer = typeof wrong === "string" ? wrong : wrong?.answer;
      if (answer && ruFoldYo(ruNormalise(answer)) === foldedTyped) return { status: "common_wrong", hint: wrong.hint || "", lookalike };
    }
    const typedTokens = foldedTyped.split(" ");
    for (const answer of expected) {
      const tokens = answer.split(" ");
      if (tokens.length !== typedTokens.length) continue;
      const diff = tokens.map((token, i) => (ruFoldYo(token) === typedTokens[i] ? -1 : i)).filter((i) => i >= 0);
      if (diff.length !== 1) continue;
      const index = diff[0];
      const entry = ruFormsEntry(options.forms, tokens[index]);
      if (!entry || Array.isArray(entry)) continue; // unknown or ambiguous: no hint
      const token = typedTokens[index];
      if (ruFormList(entry).includes(token)) return { status: "ending", tokenIndex: index, token, lookalike };
      if (entry.aspect_partner && ruFormList(entry.aspect_partner).includes(token)) return { status: "aspect", tokenIndex: index, token, lookalike };
    }
    return { status: "wrong", lookalike };
  }

  function ruCheckResponse(item, values, options = {}) {
    const slots = slotAnswers(item);
    const given = asList(values);
    const results = slots.map((answers, i) => ruCheckSlot(given[i] ?? "", answers, item, options));
    let status = "correct";
    if (results.every((result) => result.status === "empty")) status = "empty";
    else {
      const failing = results.find((result) => !["correct", "correct_yo"].includes(result.status));
      if (failing) status = failing.status === "empty" ? "wrong" : failing.status;
      else if (results.some((result) => result.status === "correct_yo")) status = "correct_yo";
    }
    const failing = results.find((result) => result.status === status) || {};
    return { status, slots: results, hint: failing.hint || "", token: failing.token || "",
      lookalike: [...new Set(results.flatMap((result) => result.lookalike || []))] };
  }

  const ru = {
    normalise: ruNormalise, foldYo: ruFoldYo, stripStress: ruStripStress, fixLookalikes: ruFixLookalikes,
    transliterate: value => ruInput(value).text, formsEntry: ruFormsEntry, checkSlot: ruCheckSlot, checkResponse: ruCheckResponse,
    get buildAnkiCards() { return buildRuAnkiCards; }, get isCourse() { return isRussianCourse; }
  };

  // Icelandic §8.3: accents and ö are phonemic, never folded for correctness.
  function isNormalise(value) {
    return String(value ?? "").normalize("NFC").toLowerCase()
      .replace(/\p{P}/gu, " ").replace(/\s+/g, " ").trim();
  }

  function isFixLookalikes(value) {
    const letters = { ø: "ö", đ: "ð", ä: "æ", Ø: "Ö", Đ: "Ð", Ä: "Æ" };
    const found = [];
    const text = String(value ?? "").replace(/[øđäØĐÄ]/g, (letter) => {
      found.push(letter); return letters[letter];
    });
    return { text, found };
  }

  // Match only a documented keyboard substitution in the direction typed → expected.
  // Do not merge d/ð or o/ö on both sides: an actual Icelandic word stays a wrong answer.
  function isKeyboardMatch(typed, expected) {
    const substitutions = { þ: ["th"], ð: ["dh", "d"], æ: ["ae"], ö: ["oe", "o"] };
    const pattern = [...expected].map((letter) => substitutions[letter]
      ? `(?:${[letter, ...substitutions[letter]].map(escapeRegExp).join("|")})` : escapeRegExp(letter)).join("");
    return new RegExp(`^${pattern}$`, "u").test(typed);
  }

  function isFoldAcute(value) {
    return String(value).normalize("NFD").replace(/\u0301/g, "").normalize("NFC");
  }

  function isCheckSlot(value, answers, item, options = {}) {
    const fixed = isFixLookalikes(value);
    const lookalike = fixed.found;
    const typed = isNormalise(fixed.text);
    if (!typed) return { status: "empty", lookalike };
    const originals = asList(answers);
    const expected = originals.map(isNormalise);
    if (expected.includes(typed)) return { status: "correct", lookalike };
    for (const wrong of asList(item?.common_wrong)) {
      const answer = typeof wrong === "string" ? wrong : wrong?.answer;
      if (answer && isNormalise(isFixLookalikes(answer).text) === typed) return { status: "common_wrong", hint: wrong.hint || "", lookalike };
    }
    const tokens = typed.split(" ");
    for (let i = 0; i < expected.length; i += 1) {
      if (!isKeyboardMatch(typed, expected[i])) continue;
      const target = expected[i].split(" ");
      const changed = tokens.filter((token, index) => token !== target[index]);
      // A missing dictionary result is unknown, not proof that a word is invalid.
      const invalid = changed.every((token) => options.validWords?.[token] === false);
      return { status: invalid ? "correct_letters" : "ambiguous_letters", answer: originals[i], lookalike };
    }
    if (expected.some((answer) => isFoldAcute(answer) === isFoldAcute(typed))) return { status: "accent", lookalike };
    for (const answer of expected) {
      const target = answer.split(" ");
      if (target.length !== tokens.length) continue;
      const different = target.map((token, i) => token === tokens[i] ? -1 : i).filter((i) => i >= 0);
      if (different.length !== 1) continue;
      const index = different[0];
      const entry = options.forms?.[target[index]];
      if (!entry || Array.isArray(entry)) continue;
      const forms = asList(entry.forms).map((form) => typeof form === "string" ? form : form.form);
      if (!forms.some((form) => isNormalise(form) === tokens[index])) continue;
      // Feature hints are safe only when each form has a single analysis.
      const expectedFeatures = entry.features_by_form?.[target[index]];
      const typedFeatures = entry.features_by_form?.[tokens[index]];
      let feature;
      if (expectedFeatures && typedFeatures && !Array.isArray(expectedFeatures) && !Array.isArray(typedFeatures)) {
        const differences = [...new Set([...Object.keys(expectedFeatures), ...Object.keys(typedFeatures)])]
          .filter((key) => expectedFeatures[key] !== typedFeatures[key]);
        if (differences.length === 1 && ["case", "number", "tense", "mood"].includes(differences[0])) feature = differences[0];
      }
      return { status: "ending", feature, tokenIndex: index, token: tokens[index], lookalike };
    }
    return { status: "wrong", lookalike };
  }

  function isCheckResponse(item, values, options = {}) {
    const given = asList(values);
    const slots = slotAnswers(item).map((answers, i) => isCheckSlot(given[i] ?? "", answers, item, options));
    const good = (slot) => ["correct", "correct_letters"].includes(slot.status);
    const failure = slots.find((slot) => !good(slot));
    const selected = failure || slots.find((slot) => slot.status === "correct_letters") || slots[0];
    const status = slots.every((slot) => slot.status === "empty") ? "empty" : selected.status === "empty" ? "wrong" : selected.status;
    return { ...selected, status, slots, hint: selected.hint || "", token: selected.token || "",
      lookalike: [...new Set(slots.flatMap((slot) => slot.lookalike || []))] };
  }

  const is = { normalise: isNormalise, fixLookalikes: isFixLookalikes, checkSlot: isCheckSlot, checkResponse: isCheckResponse };

  // Reuse the diagnostic's exact transliteration and ambiguity rules.
  const Greek = typeof module !== "undefined" && module.exports ? require("./greek.js") : root.GreekInput;
  function grcCheckSlot(value, answers, item = {}) {
    const forms = [...new Set([...asList(answers), ...asList(item.accepted)])];
    const result = Greek.scoreCloze({ accepted: forms, collapsed: (item.collapsed || []).map(Greek.normalise) }, value);
    return { ...result, status: result.status === "not_assessable" ? "accent" : result.status };
  }
  function grcCheckResponse(item, values) {
    const given = asList(values);
    const slots = slotAnswers(item).map((answers, i) => grcCheckSlot(given[i] ?? "", answers, item));
    const selected = slots.find((slot) => slot.status !== "correct") || slots[0];
    const status = slots.every((slot) => slot.status === "empty") ? "empty" : selected.status === "empty" ? "wrong" : selected.status;
    return { ...selected, status, slots, hint: "" };
  }
  const grc = {
    normalise: (value) => Greek.normalise(Greek.transliterate(value)),
    checkSlot: grcCheckSlot, checkResponse: grcCheckResponse, checkItem: grcCheckResponse
  };

  // Generic (design §9): NFC, configured case policy, apostrophes unified, punctuation stripped at
  // word edges, whitespace collapsed. Nothing is folded for correctness; a course-level
  // `answer_folds` map ({"ö": "o"}) plus combining-mark stripping only turn a near miss into
  // the "accent" status (the reader shows accent_hint) instead of a plain wrong answer.
  function genericNormalise(value, options = {}) {
    const locale = options.locale || "und";
    let text = String(value ?? "").normalize("NFC");
    if (!options.caseSensitive) {
      try { text = text.toLocaleLowerCase(locale); } catch { text = text.toLowerCase(); }
    }
    return text.replace(APOSTROPHES, "'")
      .replace(/(^|\s)[\p{P}\p{S}]+(?=[\p{L}\p{M}\p{N}])/gu, "$1")
      .replace(/(?<=[\p{L}\p{M}\p{N}])[\p{P}\p{S}]+(?=\s|$)/gu, "")
      .replace(/(^|\s)[\p{P}\p{S}]+(?=\s|$)/gu, "$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  function genericFold(value, folds, options = {}) {
    const entries = Object.entries(folds || {}).filter(([from]) => from).sort((a, b) => b[0].length - a[0].length);
    let text = String(value ?? "");
    const caseText = (value, upper) => {
      try { return upper ? value.toLocaleUpperCase(options.locale || "und") : value.toLocaleLowerCase(options.locale || "und"); }
      catch { return upper ? value.toUpperCase() : value.toLowerCase(); }
    };
    const title = value => { const [first = "", ...rest] = [...value]; return caseText(first, true) + rest.join(""); };
    for (const [from, replacement] of entries) {
      const to = String(replacement ?? "");
      if (!options.caseSensitive) { text = text.split(from).join(to); continue; }
      text = text.replace(new RegExp(escapeRegExp(from), "giu"), (match, offset, source) => {
        if (match === from) return to;
        // Explicit case-specific entries take precedence over inferred variants.
        if (Object.hasOwn(folds, match) || from !== caseText(from, false) || caseText(match, false) !== from) return match;
        if (match !== caseText(match, true) && match !== title(match)) return match;
        // A lowercase declaration such as ä -> ae also supplies Ä -> Ae in
        // title-case words, or Ä -> AE in words written entirely in capitals.
        const before = source.slice(0, offset).match(/[\p{L}\p{M}]*$/u)[0];
        const after = source.slice(offset + match.length).match(/^[\p{L}\p{M}]*/u)[0];
        return /\p{Ll}/u.test(before + match + after) ? title(to) : caseText(to, true);
      });
    }
    return foldAccents(text);
  }

  // One language-keyed declaration shared by the reader and generic prose checker.
  // Course settings can opt another language in or override a declared default.
  const GENERIC_LANGUAGE_CHECKS = { de: { case_sensitive_answers: true, capitalise_nouns: true } };
  function genericLanguageConfig(course) {
    const language = String(course?.lang || course?.language?.code || course?.language?.locale || "und").toLowerCase().split(/[-_]/)[0];
    return { case_sensitive_answers: false, capitalise_nouns: false, ...GENERIC_LANGUAGE_CHECKS[language], ...course?.language_checks };
  }

  function genericChecker(course) {
    const locale = course?.language?.locale || course?.lang || course?.language?.code || "und";
    const folds = course?.answer_folds || {};
    const caseSensitive = genericLanguageConfig(course).case_sensitive_answers === true;
    const normaliseValue = (value) => {
      const text = genericNormalise(value, { locale, caseSensitive });
      return course?.lang === "ja" ? text.replace(/\s/gu, "") : text;
    };
    const ignoreCase = (value) => genericNormalise(value, { locale });
    const fold = (value) => genericFold(normaliseValue(value), folds, { locale, caseSensitive });
    function checkSlot(value, answers, item) {
      const typed = normaliseValue(value);
      if (!typed) return { status: "empty" };
      const originals = asList(answers);
      const expected = originals.map(normaliseValue);
      if (expected.includes(typed)) return { status: "correct" };
      if (caseSensitive) {
        const index = originals.findIndex(answer => ignoreCase(answer) === ignoreCase(value));
        if (index >= 0) return { status: "capitalisation", answer: originals[index] };
      }
      for (const wrong of asList(item?.common_wrong)) {
        const answer = typeof wrong === "string" ? wrong : wrong?.answer;
        if (answer && normaliseValue(answer) === typed) return { status: "common_wrong", hint: wrong.hint || "" };
      }
      const folded = fold(typed);
      const index = expected.findIndex((answer) => fold(answer) === folded);
      if (index >= 0) return { status: "accent", answer: originals[index] };
      // If both case and accents differ, guide the learner to fix case first.
      if (caseSensitive) {
        const index = originals.findIndex(answer => genericFold(ignoreCase(answer), folds) === genericFold(ignoreCase(value), folds));
        if (index >= 0) return { status: "capitalisation", answer: originals[index] };
      }
      return { status: "wrong" };
    }
    function checkResponse(item, values) {
      const given = asList(values);
      const slots = slotAnswers(item).map((answers, i) => checkSlot(given[i] ?? "", answers, item));
      const failure = slots.find((slot) => slot.status !== "correct");
      const selected = failure || slots[0];
      const status = slots.every((slot) => slot.status === "empty") ? "empty" : selected.status === "empty" ? "wrong" : selected.status;
      return { ...selected, status, slots, hint: selected.hint || "" };
    }
    return { normalise: normaliseValue, fold, checkSlot, checkResponse, checkItem: checkResponse };
  }
  const generic = { normalise: genericNormalise, fold: genericFold, forCourse: genericChecker, languageConfig: genericLanguageConfig };

  function answerChecker(course) {
    const lang = course?.answer_checker || course?.capabilities?.answer_checker || course?.plugin || course?.lang || course?.language?.code || "cy";
    if (lang === "ru") return ru;
    if (lang === "is") return is;
    if (lang === "grc") return grc;
    if (lang === "cy") return { normalise, checkResponse };
    if (lang === "generic") return genericChecker(course);
    throw new Error(`Unsupported answer checker: ${lang}`);
  }

  function isInflectingCourse(course) {
    return course?.capabilities?.inflecting === true || course?.anki?.mode === "inflecting" || isRussianCourse(course);
  }

  // --------------------------------------------------------------- anchors

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Locate anchor_text case-insensitively, using generic token boundaries when supplied.
  function findAnchor(text, anchor, course) {
    if (!text || !anchor) return null;
    const genericCourse = course?.plugin === "generic";
    const pattern = escapeRegExp(String(anchor).normalize("NFC")).replace(genericCourse ? /['’‘ʼ`´]/g : /['’]/g, genericCourse ? "['’‘ʼ`´]" : "['’]");
    const source = String(text);
    const normalized = source.normalize("NFC");
    let match;
    if (genericCourse) {
      const tokens = glossTokens(normalized, course);
      const re = new RegExp(pattern, "giu");
      for (let m; (m = re.exec(normalized));) {
        const start = m.index, end = start + m[0].length;
        if (!tokens.some(t => (t.start < start && start < t.end) || (t.start < end && end < t.end))) { match = m; break; }
        // A rejected substring may overlap the next valid phrase. Advance one source
        // code point, rather than skipping to the end of the rejected match.
        re.lastIndex = start + (normalized.codePointAt(start) > 0xffff ? 2 : 1);
      }
    } else match = new RegExp(`(?<![\\p{L}\\p{M}])${pattern}(?![\\p{L}\\p{M}])`, "iu").exec(normalized);
    if (!match) return null;
    const range = { start: match.index, end: match.index + match[0].length };
    if (source === normalized) return range;
    // Canonical decomposition gives both spellings the same boundary lengths, even
    // when source code points compose or their combining marks reorder under NFC.
    const start = normalized.slice(0, range.start).normalize("NFD").length;
    const end = normalized.slice(0, range.end).normalize("NFD").length;
    let offset = 0, decomposed = 0;
    for (const char of source) {
      if (decomposed === start) range.start = offset;
      offset += char.length;
      decomposed += char.normalize("NFD").length;
      if (decomposed === end) { range.end = offset; break; }
    }
    return range;
  }

  // Merge overlapping anchor ranges ({start, end, items}) into disjoint ranges sorted by start,
  // so no text is rendered twice; a range that bridges two others joins all three. Items keep input order.
  function mergeAnchorRanges(ranges) {
    const order = new Map(ranges.flatMap((range) => range.items).map((item, i) => [item, i]));
    const merged = [];
    [...ranges].sort((a, b) => a.start - b.start).forEach((range) => {
      const last = merged[merged.length - 1];
      if (last && range.start < last.end) { last.end = Math.max(last.end, range.end); last.items.push(...range.items); }
      else merged.push({ start: range.start, end: range.end, items: [...range.items] });
    });
    merged.forEach((range) => range.items.sort((a, b) => order.get(a) - order.get(b)));
    return merged;
  }

  // ------------------------------------------------------------ completion

  function readCompleted(storage, key) {
    try {
      const values = JSON.parse(storage.getItem(key) || "[]");
      return new Set(Array.isArray(values) ? values : []);
    } catch { return new Set(); }
  }

  function setCompleted(storage, key, lessonId, done) {
    const completed = readCompleted(storage, key);
    if (done) completed.add(lessonId); else completed.delete(lessonId);
    try { storage.setItem(key, JSON.stringify([...completed])); } catch { /* storage unavailable */ }
    return completed;
  }

  function toggleCompleted(storage, key, lessonId) {
    return setCompleted(storage, key, lessonId, !readCompleted(storage, key).has(lessonId));
  }

  // ---------------------------------------------------------------- lesson

  function storySections(lesson) {
    const source = lesson?.story ?? lesson?.sections ?? [];
    return Array.isArray(source) ? source : source.sections || [];
  }

  function segmentIndex(lesson) {
    const index = new Map();
    for (const section of storySections(lesson)) {
      for (const segment of section.segments || []) if (segment.id) index.set(segment.id, segment);
    }
    return index;
  }

  function presentedAids(segment) {
    return (segment?.inference_aids || []).filter((aid) => aid?.presentation);
  }

  function lessonAidIndex(lesson) {
    const aids = new Map();
    const cover = lesson?.story?.cover;
    if (cover?.ref && cover?.src) aids.set(cover.ref, cover);
    for (const section of storySections(lesson)) {
      for (const segment of section.segments || []) {
        for (const aid of presentedAids(segment)) if (aid.ref && aid.src) aids.set(aid.ref, aid);
      }
    }
    return aids;
  }

  // ------------------------------------------------------------------ Anki

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
  }

  // A field is already HTML; make it safe for a tab-separated line.
  function ankiField(html) {
    return String(html ?? "").replace(/\r?\n/g, "<br>").replace(/\t/g, " ");
  }

  function tagSafe(tag) {
    return String(tag ?? "").trim().replace(/\s+/g, "_").replace(/\//g, "-");
  }

  function readingIdentity(entry, lesson) {
    const reference = entry?.reading_reference?.trim() ||
      [...new Set(asList(lesson?.reading?.sources).map(source => source?.pages?.trim()).filter(Boolean))].join("; ");
    const rawTitle = (entry?.title || lesson?.title || "").trim();
    const prefix = reference && `${reference} · `;
    const title = prefix && rawTitle.startsWith(prefix) ? rawTitle.slice(prefix.length) : rawTitle;
    return { title, reference };
  }

  function readingHeadnoteText(course, text) {
    if (course?.reading_list !== true || typeof text !== "string") return text;
    // Older source files use the former navigation labels in their headnotes.
    return text.replace(/\blesson (\d+)\b/gi, (_, order) =>
      course.lessons?.find(row => row.order === Number(order))?.reading_reference || "an earlier part")
      .replace(/\b(previous|last|next) lesson\b/gi, (_, word) => `${word.toLowerCase() === "last" ? "previous" : word} part`)
      .replace(/\blesson(s?)\b/gi, (match, plural) => `${match[0] === "L" ? "Reading" : "reading"}${plural}`);
  }

  function ankiReading(entry, lesson) {
    const { title, reference } = readingIdentity(entry, lesson);
    return { label: [title, reference].filter(Boolean).join(" · "), tags: title || reference ? [reference || title] : [] };
  }

  // Head word of a card front: "cadair (b.), cadeiriau" → "cadair"; "dan (+ SM)" → "dan".
  function headWord(front) {
    return String(front ?? "").replace(/\([^)]*\)/g, " ").split(/[,·—–;/]/)[0].replace(/[…?!.]/g, " ").replace(/\s+/g, " ").trim();
  }

  // Escape a sentence and bold the first occurrence of the head word (mutation-aware).
  function boldExample(sentence, front, table) {
    const text = String(sentence ?? "");
    const head = headWord(front);
    let range = null;
    if (head.includes(" ")) range = findAnchor(text, head);
    else if (head) {
      const target = foldAccents(head.toLowerCase());
      for (const match of text.matchAll(/[\p{L}\p{M}]+/gu)) {
        if (sameUnderMutation(foldAccents(match[0].toLowerCase()), target, table)) {
          range = { start: match.index, end: match.index + match[0].length }; break;
        }
      }
    }
    if (!range) return escapeHtml(text);
    return `${escapeHtml(text.slice(0, range.start))}<b>${escapeHtml(text.slice(range.start, range.end))}</b>${escapeHtml(text.slice(range.end))}`;
  }


  // Authored Japanese readings are source-bound presentation metadata. They never
  // enter tokenisation, lexical matching, recurrence counts or answer checking.
  function japaneseReadings(segment) {
    const source = String(segment?.text ?? "");
    const metadata = segment?.readings;
    const errors = [];
    const fail = (code, message) => errors.push({ code, message });
    const atoms = genericTokens(source, "ja");
    const spans = [];
    if (metadata !== undefined) {
      if (!metadata || typeof metadata !== "object" || Array.isArray(metadata) || metadata.source !== source) {
        fail("reading-source", "readings.source must equal the complete, exact segment text");
      } else if (!Array.isArray(metadata.spans)) {
        fail("reading-spans", "readings.spans must be an array");
      } else {
        for (const [index, span] of metadata.spans.entries()) {
          const label = `reading span ${index + 1}`;
          if (!span || !Number.isInteger(span.start) || !Number.isInteger(span.end) || span.start < 0 || span.end <= span.start || span.end > source.length) {
            fail("reading-range", `${label} must be a nonempty UTF-16 range within the source`); continue;
          }
          const covered = atoms.filter(atom => atom.start >= span.start && atom.end <= span.end);
          if (!covered.length || covered[0].start !== span.start || covered.at(-1).end !== span.end || covered.some((atom, i) => i && covered[i - 1].end !== atom.start)) {
            fail("reading-boundary", `${label} must cover contiguous complete source atoms, including attached combining marks`); continue;
          }
          if (typeof span.reading !== "string" || !/^(?:[\p{Script=Hiragana}\p{Script=Katakana}ー][\u3099\u309a]?)+$/u.test(span.reading) || !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(span.reading)) {
            fail("reading-kana", `${label} reading must be nonempty kana, with no markup, spaces or Han`); continue;
          }
          spans.push({ start: span.start, end: span.end, reading: span.reading });
        }
      }
    }
    spans.sort((a, b) => a.start - b.start || a.end - b.end);
    for (let i = 1; i < spans.length; i++) if (spans[i].start < spans[i - 1].end)
      fail("reading-overlap", "authored reading ranges must not overlap");
    for (const atom of atoms) if (/^\p{Script=Han}/u.test(atom.text) && !spans.some(span => span.start <= atom.start && span.end >= atom.end))
      fail("reading-coverage", `Han atom at UTF-16 offset ${atom.start} lacks an authored reading`);
    // A renderer must not silently attach part of an invalid or stale annotation set.
    return { spans: errors.length ? [] : spans, errors };
  }

  // Safe HTML only for the established HTML Anki fields. Source text is always escaped;
  // reading spans stay whole even when a bold target crosses their boundaries. Clozes
  // suppress any overlapping reading so the annotation cannot disclose the answer.
  function japaneseExample(segment, front = "", blank = null) {
    const text = String(segment?.text ?? "");
    const { spans } = japaneseReadings(segment);
    const range = blank || (front ? findAnchor(text, headWord(front), { plugin: "generic", lang: "ja" }) : null);
    const base = (from, to) => {
      if (!range || range.end <= from || range.start >= to) return escapeHtml(text.slice(from, to));
      const start = Math.max(from, range.start), end = Math.min(to, range.end);
      const middle = blank ? (start === range.start ? escapeHtml(blank.replacement ?? "___") : "") : `<b>${escapeHtml(text.slice(start, end))}</b>`;
      return escapeHtml(text.slice(from, start)) + middle + escapeHtml(text.slice(end, to));
    };
    let html = "", cursor = 0;
    for (const span of spans) {
      html += base(cursor, span.start);
      const content = base(span.start, span.end);
      html += blank && blank.start < span.end && blank.end > span.start ? content
        : `<ruby><rb>${content}</rb><rp>(</rp><rt>${escapeHtml(span.reading)}</rt><rp>)</rp></ruby>`;
      cursor = span.end;
    }
    return html + base(cursor, text.length);
  }

  function lexiconStages(lexicon) {
    const stages = [];
    for (const entry of lexicon?.entries || []) {
      for (const stage of entry.card_stages || []) stages.push({ ...stage, lexeme_id: stage.lexeme_id || entry.id, _entry: entry });
    }
    for (const stage of lexicon?.card_stages || []) stages.push({ ...stage });
    return stages;
  }

  function asLessonMap(lessons) {
    if (lessons instanceof Map) return lessons;
    const map = new Map();
    for (const lesson of asList(lessons)) if (lesson?.id) map.set(lesson.id, lesson);
    return map;
  }

  // Selected lesson IDs in chapter order: embedded order, the reader's index entry, then
  // an "-lNN" ID suffix. Lessons with no known order keep their given order, last.
  function inLessonOrder(lessonIds, lessonMap) {
    const orderOf = id => {
      const lesson = lessonMap.get(id);
      const order = Number(lesson?.order ?? lesson?._entry?.order ?? (/-l(\d+)$/.exec(id) || [])[1]);
      return Number.isFinite(order) ? order : Infinity;
    };
    return asList(lessonIds).map((id, index) => ({id, index, order: orderOf(id)}))
      .sort((a, b) => (a.order === b.order ? 0 : a.order - b.order) || a.index - b.index)
      .map(row => row.id);
  }

  // Follow the reading, not lexicon insertion order. Explicit gloss anchors and
  // authored surface forms also locate inflected words whose citation differs.
  // Stages without a locatable word fall back to their example, then stay stable.
  const LETTER_END = /[\p{L}\p{M}]$/u, LETTER_START = /^[\p{L}\p{M}]/u;
  function readingOrderStages(stages, lesson, course, entryOf = stage => stage._entry) {
    // Lower-case, strip marks, then fold case variants such as ς/σ, ϐ/β, µ/μ, ſ/s as
    // findAnchor's /iu matching does. Offsets are compared only within one keyed text.
    const key = value => foldAccents(String(value || "").toLowerCase())
      .replace(/[^\x00-\x7f]/g, ch => ch.toUpperCase().toLowerCase());
    // Containment prefilter before findAnchor's regex: apostrophe variants are equal.
    const loose = value => value.replace(/['’‘ʼ`´]/g, "'");
    const welsh = course?.lang === "cy";
    const segments = [...segmentIndex(lesson).values()].map(segment => {
      const text = key(segment.text);
      // Welsh: radical candidate -> first word offset, so mutated forms match once.
      const radicals = new Map();
      if (welsh) for (const match of text.matchAll(/[\p{L}\p{M}]+/gu)) {
        for (const candidate of unmutateCandidates(match[0], course.unmutation)) if (!radicals.has(candidate)) radicals.set(candidate, match.index);
      }
      return {segment, text, loose: loose(text), radicals};
    });
    // Both sides are lower-cased and folded, so a boundary-checked search finds what
    // findAnchor would without compiling a Unicode regex per form (slow on long courses).
    // Generic courses keep findAnchor for their token boundaries.
    const generic = course?.plugin === "generic";
    const anchored = (row, form, folded = loose(form)) => {
      if (!folded || !row.loose.includes(folded)) return null;
      if (generic) return findAnchor(row.text, form, course);
      for (let at = row.loose.indexOf(folded); at >= 0; at = row.loose.indexOf(folded, at + 1)) {
        const end = at + folded.length;
        if (!LETTER_END.test(row.loose.slice(Math.max(0, at - 2), at)) && !LETTER_START.test(row.loose.slice(end, end + 2))) return {start: at, end};
      }
      return null;
    };
    const position = stage => {
      const entry = entryOf(stage);
      const forms = [stage.cloze?.answer, headWord(stage.front), entry?.lemma,
        ...asList(entry?.forms_seen).map(form => typeof form === "string" ? form : form.form)]
        .filter(Boolean).map(key).map(form => ({form, folded: loose(form)}));
      const radicals = welsh ? forms.filter(({form}) => !form.includes(" ")).flatMap(({form}) => [...unmutateCandidates(form, course.unmutation)]) : [];
      const references = asList(stage.example_segment_ids?.length ? stage.example_segment_ids : stage.example_segment_id);
      let fallback;
      for (let i = 0; i < segments.length; i++) {
        const row = segments[i], segment = row.segment;
        const offsets = [];
        for (const aid of segment.inference_aids || []) {
          if (aid.covers_lexeme_ids?.includes(stage.lexeme_id) && aid.anchor_text) {
            const range = anchored(row, key(aid.anchor_text));
            if (range) offsets.push(range.start);
          }
        }
        for (const {form, folded} of forms) {
          const range = anchored(row, form, folded);
          if (range) offsets.push(range.start);
        }
        // sameUnderMutation(word, form): the two share an unmutated candidate.
        for (const candidate of radicals) if (row.radicals.has(candidate)) offsets.push(row.radicals.get(candidate));
        if (offsets.length) return [i, Math.min(...offsets)];
        if (!fallback && (references.includes(segment.id) || stage.cloze?.segment_id === segment.id)) fallback = [i, Infinity];
      }
      return fallback || [Infinity, Infinity];
    };
    return [...stages].map(stage => ({stage, at: position(stage)}))
      .sort((a, b) => (a.at[0] - b.at[0]) || (a.at[1] - b.at[1]))
      .map(row => row.stage);
  }

  // Cards for the given lesson IDs, built from lexicon card_stages (design §8.3–8.4).
  // A lesson whose stages are not yet merged into the lexicon falls back to its own
  // lexicon_delta.card_stages. Lesson vocabulary lists are never exported.
  function buildAnkiCards({ course, lexicon, lessons, lessonIds, lessonLabels = {}, unmutation } = {}) {
    const courseId = course?.id || lexicon?.course_id || "course";
    const lessonMap = asLessonMap(lessons);
    const readingEntries = course?.reading_list === true ? new Map(asList(course.lessons).map(entry => [entry.id, entry])) : null;
    const ids = inLessonOrder(lessonIds, lessonMap);
    const all = lexiconStages(lexicon);
    const entries = new Map((lexicon?.entries || []).map((entry) => [entry.id, entry]));
    const cards = [];
    const seen = new Set();
    for (const lessonId of ids) {
      const lesson = lessonMap.get(lessonId);
      const reading = readingEntries && ankiReading(readingEntries.get(lessonId), lesson);
      let stages = all.filter((stage) => stage.lesson === lessonId);
      if (!stages.length && lesson?.lexicon_delta?.card_stages) {
        stages = lesson.lexicon_delta.card_stages.filter((stage) => !stage.lesson || stage.lesson === lessonId);
      }
      const segments = lesson ? segmentIndex(lesson) : new Map();
      const vocab = new Map((lesson?.vocabulary || []).map((word) => [word.lexeme_id, word]));
      for (const stage of readingOrderStages(stages, lesson, course, stage => stage._entry || entries.get(stage.lexeme_id))) {
        const lexemeId = stage.lexeme_id;
        const stageId = stage.id || stage.card_stage || "base";
        const guid = `${courseId}:${lexemeId}:${stageId}`;
        if (!lexemeId || seen.has(guid)) continue;
        seen.add(guid);
        const exampleIds = asList(stage.example_segment_ids?.length ? stage.example_segment_ids : stage.example_segment_id);
        const isPattern = String(stageId).startsWith("pattern");
        const examples = course?.lang === "ja"
          ? exampleIds.map(id => segments.get(id)).filter(segment => segment?.text).map(segment => japaneseExample(segment, isPattern ? "" : stage.front))
          : exampleIds.map((id) => segments.get(id)?.text).filter(Boolean)
            .map((text) => (isPattern ? escapeHtml(text) : boldExample(text, stage.front, unmutation)));
        if (!examples.length && stage.example) examples.push(escapeHtml(stage.example));
        const label = reading?.label ?? lessonLabels[lessonId] ?? "";
        let back = escapeHtml(stage.back);
        if (examples.length) back += `<br><br>${examples.join("<br>")}`;
        if (label) back += `<br><small>${escapeHtml(label)}</small>`;
        const entry = stage._entry || entries.get(lexemeId);
        const pos = isPattern ? "pattern" : entry?.part_of_speech || vocab.get(lexemeId)?.part_of_speech || "";
        const base = course?.anki?.tags_base?.length ? course.anki.tags_base : [courseId];
        const tags = [...base, ...asList(reading?.tags), ...asList(lesson?.anki_export?.tags), ...asList(stage.tags), pos]
          .map(tagSafe).filter(Boolean);
        cards.push({
          guid,
          front: escapeHtml(stage.front),
          back,
          tags: [...new Set(tags)].join(" "),
          source: lessonId
        });
      }
    }
    return cards;
  }

  function ankiDeckName(course) {
    if (course?.anki?.deck) return course.anki.deck;
    const header = asList(course?.anki?.file_headers).find((line) => String(line).startsWith("#deck:"));
    if (header) return header.slice("#deck:".length);
    const language = typeof course?.language === "object" ? course.language.name : course?.language;
    return [language, course?.title].filter(Boolean).join("::") || "Illustrated Input";
  }

  // Anki ≥ 2.1.55 text import with file headers; no header row is emitted as a note.
  // headers: a course's own anki.file_headers (used verbatim) or the defaults below.
  function buildAnkiTsv(cards, { deck, notetype, headers } = {}) {
    const lines = headers?.length ? [...headers] : [
      "#separator:tab",
      "#html:true",
      "#guid column:1",
      "#tags column:4",
      "#columns:guid\tfront\tback\ttags\tsource"
    ];
    const has = (prefix) => lines.some((line) => String(line).startsWith(prefix));
    const routed = cards.some(card => card.deck);
    if (routed) {
      for (let i = lines.length - 1; i >= 0; i--) if (/^#(?:columns:|deck column:)/.test(lines[i])) lines.splice(i, 1);
      lines.push("#deck column:6", "#columns:guid\tfront\tback\ttags\tsource\tdeck");
    }
    if (notetype && !has("#notetype:")) lines.push(`#notetype:${notetype}`);
    if (deck && !has("#deck:")) lines.push(`#deck:${deck}`);
    for (const card of cards) {
      const fields = [card.guid, card.front, card.back, card.tags, card.source];
      if (routed) fields.push(card.deck || deck || "");
      lines.push(fields.map(ankiField).join("\t"));
    }
    return `${lines.join("\n")}\n`;
  }

  // ------------------------------------------------------- Russian Anki (design §10.3)
  // Per stage: a recognition card (front as authored, always stressed) and, for stages with a
  // `cloze`, a production card (a chapter sentence with the form blanked, citation hint).
  // GUID course:lexeme:stage:kind. Lexemes the owner already knows (plan/baseline.json `known`
  // lemmas or lexeme IDs, passed as options.known) are skipped unless options.includeKnown.

  function isRussianCourse(course) {
    return course?.lang === "ru" || (!course?.lang && course?.language?.code === "ru");
  }

  const ruKey = (value) => ruFoldYo(ruNormalise(value));

  function ruBold(sentence, target, key = ruKey) {
    const text = String(sentence ?? "").normalize("NFC");
    const want = key(target);
    if (!want) return escapeHtml(text);
    for (const match of text.matchAll(/[\p{L}\u0300-\u036f]+(?:-[\p{L}\u0300-\u036f]+)*/gu)) {
      if (key(match[0]) !== want) continue;
      const end = match.index + match[0].length;
      return `${escapeHtml(text.slice(0, match.index))}<b>${escapeHtml(match[0])}</b>${escapeHtml(text.slice(end))}`;
    }
    return escapeHtml(text);
  }

  function ruPos(entry, stageId) {
    if (String(stageId).startsWith("pattern")) return "pattern";
    const pos = String(entry?.part_of_speech || "").toLowerCase().split(/[\s/,]/)[0];
    return { n: "noun", v: "verb", adjective: "adj", adverb: "adv", preposition: "prep", pronoun: "pron", conjunction: "conj", particle: "part" }[pos] || pos;
  }

  function buildRuAnkiCards({ course, lexicon, lessons, lessonIds, lessonLabels = {}, known = [], includeKnown = false } = {}) {
    const courseId = course?.id || lexicon?.course_id || "course";
    const lessonMap = asLessonMap(lessons);
    const readingEntries = course?.reading_list === true ? new Map(asList(course.lessons).map(entry => [entry.id, entry])) : null;
    const legacyRussian = isRussianCourse(course);
    const checker = answerChecker(course);
    const key = legacyRussian ? ruKey : checker.normalise;
    const chapterTag = course?.anki?.chapter_tag || (legacyRussian ? "glava" : "chapter");
    const partTag = course?.anki?.part_tag || (legacyRussian ? "chast" : "part");
    const knownSet = new Set(includeKnown ? [] : asList(known).map((k) => (/^[a-z]{2,3}-/.test(k) ? k : key(k))));
    const isKnown = (entry) => entry && (knownSet.has(entry.id) || (entry.lemma && knownSet.has(key(entry.lemma))));
    const all = lexiconStages(lexicon);
    const entries = new Map((lexicon?.entries || []).map((entry) => [entry.id, entry]));
    const base = course?.anki?.tags_base?.length ? course.anki.tags_base : [courseId];
    // anki.card_kinds limits which kinds are emitted; anki.skip_patterns drops grammar-pattern
    // stages; anki.strip_stress removes acute stress marks from both sides.
    const kinds = new Set(asList(course?.anki?.card_kinds).length ? asList(course.anki.card_kinds) : ["recognition", "production"]);
    const skipPatterns = course?.anki?.skip_patterns === true;
    const unstress = course?.anki?.strip_stress === true ? ruStripStress : (text) => text;
    const cards = [];
    const seen = new Set();
    const push = (card) => cards.push({ ...card, front: unstress(card.front), back: unstress(card.back) });
    for (const lessonId of inLessonOrder(lessonIds, lessonMap)) {
      const lesson = lessonMap.get(lessonId);
      const reading = readingEntries && ankiReading(readingEntries.get(lessonId), lesson);
      const segments = lesson ? segmentIndex(lesson) : new Map();
      const order = lesson?.order ?? Number((/-l(\d+)$/.exec(lessonId) || [])[1]);
      const part = lesson?.part ?? lesson?.rhan;
      const label = reading?.label ?? lessonLabels[lessonId] ?? "";
      const unitTags = reading?.tags ?? [`${chapterTag}-${String(order).padStart(2, "0")}`, ...(part ? [`${partTag}-${part}`] : [])];
      const lessonTags = [...unitTags, ...asList(lesson?.anki_export?.tags)];
      for (const stage of readingOrderStages(all.filter((st) => st.lesson === lessonId), lesson, course, stage => stage._entry || entries.get(stage.lexeme_id))) {
        const entry = stage._entry;
        const stageId = stage.id || "base";
        const isPattern = String(stageId).startsWith("pattern");
        if (isPattern && skipPatterns) continue;
        if (!isPattern && isKnown(entry)) continue;
        const lexemeId = stage.lexeme_id;
        const pos = ruPos(entry, stageId);
        const tags = (kind) => [...new Set([...base, ...lessonTags, ...asList(stage.tags), pos, kind].map(tagSafe).filter(Boolean))].join(" ");
        const exampleIds = asList(stage.example_segment_ids?.length ? stage.example_segment_ids : stage.example_segment_id);
        const boldTarget = stage.cloze?.answer || headWord(stage.front);
        const examples = course?.lang === "ja"
          ? exampleIds.map(id => segments.get(id)).filter(segment => segment?.text).map(segment => japaneseExample(segment, isPattern ? "" : boldTarget))
          : exampleIds.map((id) => segments.get(id)?.text).filter(Boolean)
            .map((text) => (isPattern ? escapeHtml(text) : ruBold(text, boldTarget, key)));
        if (!examples.length && stage.example) examples.push(escapeHtml(stage.example));
        let back = escapeHtml(stage.back);
        if (examples.length) back += `<br><br>${examples.join("<br>")}`;
        if (label) back += `<br><small>${escapeHtml(label)}</small>`;
        const recognition = `${courseId}:${lexemeId}:${stageId}${legacyRussian ? ":recognition" : ""}`;
        if (lexemeId && kinds.has("recognition") && !seen.has(recognition)) {
          seen.add(recognition);
          push({ guid: recognition, front: escapeHtml(stage.front), back, tags: tags("recognition"), source: lessonId });
        }
        const cloze = stage.cloze;
        if (!cloze || stage.production === false || !kinds.has("production")) continue;
        const sourceSegment = segments.get(cloze.segment_id || exampleIds[0]);
        const sentence = course?.lang === "ja" ? String(sourceSegment?.text ?? "") : String(sourceSegment?.text ?? "").normalize("NFC");
        const range = findAnchor(sentence, String(cloze.answer).normalize("NFC"), course?.lang === "ja" ? course : undefined); // whole word, never inside one
        const at = range ? range.start : -1;
        const answer = range ? sentence.slice(range.start, range.end) : "";
        const production = `${courseId}:${lexemeId}:${stageId}${legacyRussian ? ":production" : "-production"}`;
        if (at < 0 || seen.has(production)) continue;
        seen.add(production);
        const hint = cloze.hint || headWord(stage.front);
        const front = `${course?.lang === "ja" ? japaneseExample(sourceSegment, "", range) : `${escapeHtml(sentence.slice(0, at))}___${escapeHtml(sentence.slice(at + answer.length))}`}${hint ? ` <i>(${escapeHtml(hint)})</i>` : ""}`;
        let prodBack = `<b>${escapeHtml(answer)}</b><br><br>${course?.lang === "ja" ? japaneseExample(sourceSegment, answer) : `${escapeHtml(sentence.slice(0, at))}<b>${escapeHtml(answer)}</b>${escapeHtml(sentence.slice(at + answer.length))}`}<br>${escapeHtml(stage.back)}`;
        if (label) prodBack += `<br><small>${escapeHtml(label)}</small>`;
        push({ guid: production, front, back: prodBack, tags: tags("production"), source: lessonId });
      }
    }
    return cards;
  }

  // Capability-independent export mode reusable by any scaffolded production course.
  // A stage repeated in later units updates its existing GUID; the newest unit wins.
  function buildScaffoldedAnkiCards({ course, lexicon, lessons, lessonIds, lessonLabels = {}, known = [], includeKnown = false } = {}) {
    const courseId = course?.id || lexicon?.course_id || "course";
    const lessonMap = asLessonMap(lessons);
    const readingEntries = course?.reading_list === true ? new Map(asList(course.lessons).map(entry => [entry.id, entry])) : null;
    const entries = new Map((lexicon?.entries || []).map(entry => [entry.id, entry]));
    const all = lexiconStages(lexicon);
    const cards = new Map();
    const deck = ankiDeckName(course);
    const key = answerChecker(course).normalise;
    const knownSet = new Set(includeKnown ? [] : asList(known).map(value => /^[a-z]{2,3}-/.test(value) ? value : key(value)));
    const skipKinds = new Set(course?.anki?.skip_known_kinds ?? ["recognition", "production"]);
    const skipKnown = (entry, kind) => skipKinds.has(kind) && entry &&
      (knownSet.has(entry.id) || (entry.lemma && knownSet.has(key(entry.lemma))));
    const ids = inLessonOrder(lessonIds, lessonMap);
    // Preserve existing GUIDs. A recognition stage must not occupy another
    // stage's production GUID, including across units and inline deltas.
    const stageKeys = new Set([
      ...all, ...ids.flatMap(id => lexiconStages(lessonMap.get(id)?.lexicon_delta))
    ].filter(stage => stage.lexeme_id).map(stage => `${stage.lexeme_id}:${stage.id || "base"}`));
    for (const stageKey of stageKeys) {
      if (stageKeys.has(`${stageKey}-production`)) {
        throw new Error(`Anki GUID collision: ${courseId}:${stageKey}-production is both a stage and a production note`);
      }
    }
    for (const lessonId of ids) {
      const lesson = lessonMap.get(lessonId);
      const reading = readingEntries && ankiReading(readingEntries.get(lessonId), lesson);
      const label = reading?.label ?? (lessonLabels[lessonId] || `${course?.ui_strings?.[course?.lang]?.lesson || "Unit"} ${lesson?.order || ""}`);
      const unitTags = reading?.tags ?? [`${course?.anki?.chapter_tag || "chapter"}-${String(lesson?.order || 0).padStart(2, "0")}`, ...(lesson?.part ? [`${course?.anki?.part_tag || "part"}-${lesson.part}`] : [])];
      const segments = lesson ? segmentIndex(lesson) : new Map();
      const delta = lesson?.lexicon_delta;
      const deltaEntries = new Map((delta?.entries || []).map(entry => [entry.id, entry]));
      const stages = new Map();
      for (const stage of [...lexiconStages(delta), ...all].filter(stage => stage.lesson === lessonId || !stage.lesson)) {
        stages.set(`${stage.lexeme_id}:${stage.id || "base"}`, stage);
      }
      for (const stage of readingOrderStages(stages.values(), lesson, course, stage => stage._entry || entries.get(stage.lexeme_id) || deltaEntries.get(stage.lexeme_id))) {
        const entry = stage._entry || entries.get(stage.lexeme_id) || deltaEntries.get(stage.lexeme_id);
        if (!stage.lexeme_id) continue;
        const guid = `${courseId}:${stage.lexeme_id}:${stage.id || "base"}`;
        const citation = stage.front || entry?.lemma || "";
        const pos = entry?.part_of_speech || "";
        const exampleIds = asList(stage.example_segment_ids?.length ? stage.example_segment_ids : stage.example_segment_id);
        const segment = segments.get(stage.cloze?.segment_id || exampleIds[0]);
        const sentence = course?.lang === "ja" ? String(segment?.text || stage.example || "") : String(segment?.text || stage.example || "").normalize("NFC");
        const target = stage.cloze?.answer || headWord(citation);
        const aids = [...(segment?.inference_aids || []), ...[...segments.values()].flatMap(seg => seg.inference_aids || [])];
        const gloss = aids.find(aid => aid.gloss && (aid.covers_lexeme_ids?.includes(stage.lexeme_id) || (aid.anchor_text && aid.anchor_text === target)))?.gloss || "";
        const tags = kind => [...new Set([...(course?.anki?.tags_base || [courseId]), ...unitTags, ...asList(lesson?.anki_export?.tags), ...asList(stage.tags), pos, kind].map(tagSafe).filter(Boolean))].join(" ");
        const example = course?.lang === "ja" && segment ? japaneseExample(segment) : escapeHtml(sentence);
        const back = [escapeHtml(stage.back), escapeHtml(gloss), example, `<small>${escapeHtml(label)}</small>`].filter(Boolean).join("<br><br>");
        cards.delete(guid);
        if (!skipKnown(entry, "recognition")) cards.set(guid, {guid, front: `${escapeHtml(citation)}${pos ? `<br><small>${escapeHtml(pos)}</small>` : ""}`, back, tags: tags("recognition"), source: lessonId, deck});
        // Only the lexeme's explicit production flag opts into this deck.
        cards.delete(`${guid}-production`);
        if (skipKnown(entry, "production") || entry?.production !== true || stage.production === false || !stage.cloze) continue;
        const range = findAnchor(sentence, String(stage.cloze.answer).normalize("NFC"), course?.lang === "ja" ? course : undefined);
        if (!range) continue;
        const answer = sentence.slice(range.start, range.end);
        const letters = (answer.match(/\p{L}\p{M}*/gu) || []).slice(0, 2).join("");
        const front = `${course?.lang === "ja" && segment ? japaneseExample(segment, "", { ...range, replacement: `${letters}___` }) : `${escapeHtml(sentence.slice(0, range.start))}${escapeHtml(letters)}___${escapeHtml(sentence.slice(range.end))}`}<br><i>${escapeHtml(stage.back)}</i>`;
        cards.set(`${guid}-production`, {guid: `${guid}-production`, front, back: `${example}<br><br>${escapeHtml(citation)}<br><small>${escapeHtml(label)}</small>`, tags: tags("production"), source: lessonId, deck: `${deck}::${course?.anki?.production_deck_suffix || "Production"}`});
      }
    }
    return [...cards.values()];
  }

  function ankiExport(options = {}) {
    if (options.course?.anki?.mode === "scaffolded") {
      const cards = buildScaffoldedAnkiCards(options);
      return { cards, text: buildAnkiTsv(cards, { deck: options.deck ?? ankiDeckName(options.course), notetype: options.notetype, headers: options.headers ?? options.course?.anki?.file_headers }) };
    }
    if (isInflectingCourse(options.course)) {
      const cards = buildRuAnkiCards(options);
      const headers = options.headers ?? options.course?.anki?.file_headers;
      return { cards, text: buildAnkiTsv(cards, { deck: options.deck ?? ankiDeckName(options.course), notetype: options.notetype, headers }) };
    }
    const cards = buildAnkiCards(options);
    const headers = options.headers ?? options.course?.anki?.file_headers;
    return { cards, text: buildAnkiTsv(cards, { deck: options.deck ?? ankiDeckName(options.course), notetype: options.notetype, headers }) };
  }

  // Legacy quoting helper retained for older callers.
  function tsvField(value) {
    const text = String(value ?? "").replace(/\r?\n/g, "<br>");
    return /[\t"\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  }

  // ---------------------------------------------------------------- reader glosses
  // Shared generic-language token boundaries. These lists split spellings, never license
  // vocabulary or expand a clitic into a lemma. Course language (not casing locale) selects
  // the policy; unknown apostrophe compounds stay whole, e.g. French aujourd'hui.
  const ELISION = {
    fr: {
      prefixes: new Set("l d j m t s n c qu jusqu lorsqu puisqu".split(" ")),
      bareQuoteForms: new Set("l d j m t s n c".split(" "))
    },
    it: {
      prefixes: new Set("l un dell all dall nell sull coll quell bell sant c d m t s v ci quest tutt senz anch com dov ch de ne a co e i gl perch".split(" ")),
      // Standalone modern apocope and poetic forms used in editions of Dante.
      apocope: new Set("po mo be va fa da sta di vo fe ver me te se".split(" ")),
      // Bounded apheresis, not a rule for every word beginning with n. The surface
      // 'nferno still needs an explicit vocabulary/dictionary entry (lemma inferno).
      leading: new Set(["l", "n", "nferno"]),
      // Orthographic quote priorities only; these spellings grant no vocabulary license.
      bareQuoteForms: new Set("un ci de ne a co e i di da va fa sta vo fe ver me te se l n c d m t s v".split(" "))
    }
  };
  const GENERIC_TOKEN = /(?:(?!ʼ)[\p{L}\p{M}])+(?:['’‘ʼ`´-](?:(?!ʼ)[\p{L}\p{M}])+)*/gu;
  const IS_APOSTROPHE = /^['’‘ʼ`´]$/u;
  function genericTokens(text, language = "und") {
    const source = String(text ?? "");
    const code = String(language).toLowerCase().split(/[-_]/u)[0];
    if (code === "ja") {
      // Orthographic atoms, not morphological segmentation. Preserve raw UTF-16 spans.
      const pattern = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]\p{M}*|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ーʼ])[\p{L}\p{M}])+(?:['’‘ʼ`´-](?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ーʼ])[\p{L}\p{M}])+)*/gu;
      return [...source.matchAll(pattern)].map(m => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
    }
    if (code === "lzh") {
      // Exact UTF-16 source offsets; one Han code point with its following combining marks.
      const pattern = /\p{Script=Han}\p{M}*|(?:(?!\p{Script=Han}|ʼ)[\p{L}\p{M}])+(?:['’‘ʼ`´-](?:(?!\p{Script=Han}|ʼ)[\p{L}\p{M}])+)*/gu;
      return [...source.matchAll(pattern)].map(m => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
    }
    const policy = Object.prototype.hasOwnProperty.call(ELISION, code) ? ELISION[code] : null;
    // Matched single quotes delimit text rather than spelling an apocope. Internal
    // apocope may precede a later closer; unpaired poetic 'l / 'n remain clitics.
    const quotes = new Set();
    const marks = policy ? [...source.matchAll(/['‘’]/gu)] : [];
    const quoteOpening = (at, mark) => {
      if ((mark !== "'" && mark !== "‘") || /[\p{L}\p{M}]/u.test(source[at - 1] ?? "") || !/[\p{L}\p{M}]/u.test(source[at + 1] ?? "")) return null;
      const close = mark === "‘" ? "’" : "'";
      const word = source.slice(at + 1).match(/^[\p{L}\p{M}]+/u)?.[0] ?? "";
      return policy.leading?.has(word.toLowerCase()) && source[at + 1 + word.length] !== close ? null : close;
    };
    const quoteClosing = (at, mark, close) => mark === close && !/[\p{L}\p{M}]/u.test(source[at + 1] ?? "") && source[at + 1] !== mark;
    const quoteRank = at => {
      const word = source.slice(0, at).match(/[\p{L}\p{M}]+$/u)?.[0].toLowerCase();
      if (!policy.prefixes.has(word) && !policy.apocope?.has(word)) return 0;
      return policy.bareQuoteForms.has(word) ? 1 : 2;
    };
    const betterCloser = (index, close, rank) => {
      for (let i = index + 1; i < marks.length; i++) {
        const at = marks[i].index, mark = marks[i][0];
        if (quoteOpening(at, mark)) return false;
        if (quoteClosing(at, mark, close) && quoteRank(at) < rank) return true;
      }
      return false;
    };
    let opening = null;
    for (const [index, q] of marks.entries()) {
      const at = q.index, mark = q[0];
      if (opening) {
        if (quoteClosing(at, mark, opening.close)) {
          // Ordinary words/punctuation outrank ambiguous bare forms, which outrank
          // apostrophe-dependent spellings. Ties close the earlier quotation.
          const rank = quoteRank(at);
          if (rank && betterCloser(index, opening.close, rank)) continue;
          quotes.add(opening.at); quotes.add(at); opening = null;
        }
      } else {
        const close = quoteOpening(at, mark);
        if (close) opening = { at, close };
      }
    }
    const out = [];
    const push = (start, end) => out.push({ text: source.slice(start, end), start, end });
    for (const m of source.matchAll(GENERIC_TOKEN)) {
      let start = m.index, end = start + m[0].length;
      if (policy) {
        // A leading poetic clitic is distinct from a single-quoted ordinary word.
        if (policy.leading?.has(m[0].toLowerCase()) && !quotes.has(start - 1) && IS_APOSTROPHE.test(source[start - 1] ?? "")) start--;
        let part = start;
        for (let at = m.index; at < end; at++) {
          if (IS_APOSTROPHE.test(source[at]) && policy.prefixes.has(source.slice(part, at).toLowerCase())) {
            push(part, at + 1);
            part = at + 1;
          }
        }
        const last = source.slice(part, end).toLowerCase();
        if (!quotes.has(end) && IS_APOSTROPHE.test(source[end] ?? "") && (policy.prefixes.has(last) || policy.apocope?.has(last))) end++;
        push(part, end);
      } else push(start, end);
    }
    return out;
  }

  // docs/reader-glosses.md: word tokens of story text and the forms.json lookup key.
  // A leading apostrophe starts a clitic token (hi'n → hi, 'n); a trailing one closes an
  // elided form (δ’). Hyphenated compounds stay one token.
  // U+02BC is a modifier letter, so exclude it from the word body as well as
  // accepting it in the apostrophe positions.
  const GLOSS_TOKEN = /['’ʼ]?(?:(?!ʼ)[\p{L}\p{M}\p{N}])+(?:-(?:(?!ʼ)[\p{L}\p{M}\p{N}])+)*(?:['’ʼ](?![\p{L}\p{N}]))?/gu;
  function glossTokens(text, course) {
    if (course?.plugin === "generic") return genericTokens(text, course.lang ?? course.language?.code ?? "und");
    return [...String(text ?? "").matchAll(GLOSS_TOKEN)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
  }
  // Shared with the gloss checker: skip substring collisions until an exact item
  // match covers complete source tokens (e.g. "o" after "roedd" in "roedd o").
  function glossItemRange(source, text, cursor = 0, tokens = glossTokens(source)) {
    if (typeof text !== "string" || !text) return null;
    for (let start = source.indexOf(text, cursor); start >= 0; start = source.indexOf(text, start + 1)) {
      const end = start + text.length;
      if (!tokens.some((tok) => (tok.start < start && start < tok.end) || (tok.start < end && end < tok.end)))
        return { start, end };
    }
    return null;
  }
  // The popup for the token of a segment's source text at offset `at`. `segment` is the
  // lesson layer's entry for this segment; it is ignored when stale (its text differs).
  // Items are found by forward search, as scripts/check-glosses.mjs does, and cover a
  // token when the token starts inside them. A one-token item overrides the forms entry;
  // a longer one is a phrase, shown above the tapped word's own forms entry, unless
  // its optional components provide a contextual analysis of that individual token.
  // → { word, start, end, phrase: item + {start, end} | null, main, alternatives } | null
  function glossAt(text, at, forms, segment, course) {
    const source = String(text ?? "");
    const tokens = glossTokens(source, course);
    const token = tokens.find((tok) => at >= tok.start && at < tok.end);
    if (!token) return null;
    let item = null;
    if (segment && segment.text === source) {
      let cursor = 0;
      for (const entry of segment.items || []) {
        const range = glossItemRange(source, entry?.text, cursor, tokens);
        if (!range) continue;
        const { start, end } = range;
        cursor = end;
        if (token.start >= start && token.start < end) { item = { ...entry, start, end }; break; }
      }
    }
    // Reuse contextual phrases. Longest dictionary span, then earliest start,
    // resolves overlapping compounds without granting component senses.
    if (!item && ["lzh", "ja"].includes(course?.lang) && forms) {
      const candidates = [];
      for (const [surface, analyses] of Object.entries(forms)) {
        if (!Array.isArray(analyses) || !analyses.length || glossTokens(surface, course).length < 2) continue;
        const chunks = surface.split(/…|\.\.\./u).map(chunk => glossTokens(chunk, course)).filter(chunk => chunk.length);
        if (!chunks.length) continue;
        const fits = (at, chunk) => chunk.every((part, j) => {
          const current = tokens[at + j], previous = tokens[at + j - 1];
          if (!current) return false;
          const gap = j ? source.slice(previous.end, current.start) : "";
          const hanBoundary = j && (course?.lang === "ja" ? /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(previous.text) || /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(current.text) : /^\p{Script=Han}/u.test(previous.text) || /^\p{Script=Han}/u.test(current.text));
          return glossKey(current.text, course) === glossKey(part.text, course) && (hanBoundary ? gap === "" : !/\S/u.test(gap));
        });
        for (let i = 0; i < tokens.length; i++) {
          let at = i, matched = true;
          const indices = [];
          // Same greedy forward search as checker phraseCoverage. Only chunk
          // atoms receive the frame lookup; skipped filler keeps its own senses.
          for (const [n, chunk] of chunks.entries()) {
            if (n) while (at < tokens.length && !fits(at, chunk)) at++;
            if (!fits(at, chunk)) { matched = false; break; }
            for (let j = 0; j < chunk.length; j++) indices.push(at + j);
            at += chunk.length;
          }
          if (!matched || !indices.some(index => tokens[index] === token)) continue;
          const start = tokens[i].start, end = tokens[at - 1].end;
          candidates.push({ ...analyses[0], text: source.slice(start, end), start, end });
        }
      }
      candidates.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
      item = candidates[0] ?? null;
    }
    const phrase = item && glossTokens(item.text, course).length > 1 ? item : null;
    let component = null;
    if (phrase && Array.isArray(phrase.components)) {
      let cursor = phrase.start;
      for (const entry of phrase.components) {
        if (typeof entry?.text !== "string" || !entry.text) continue;
        const parts = glossTokens(entry.text, course);
        if (parts.length !== 1 || parts[0].start !== 0 || parts[0].end !== entry.text.length) continue;
        const match = tokens.find((tok) => tok.start >= cursor && tok.end <= phrase.end && tok.text === entry.text);
        if (!match) continue;
        cursor = match.end;
        if (token.start === match.start && token.end === match.end) { component = entry; break; }
      }
    }
    const key = glossKey(token.text, course);
    const analyses = !(course?.lang === "ja" && phrase && !component) && forms && Object.prototype.hasOwnProperty.call(forms, key) && Array.isArray(forms[key]) ? forms[key] : [];
    const override = component || (item && !phrase ? item : null);
    const main = override || analyses[0] || null;
    const alternatives = override ? [] : analyses.slice(1);
    if (!phrase && !main) return null;
    return { word: token.text, start: token.start, end: token.end, phrase, main, alternatives };
  }
  function glossKey(surface, course) {
    const source = String(surface ?? "").normalize("NFC");
    const key = ["lzh", "ja"].includes(course?.lang) ? source : source.replace(/\u0301/g, "").normalize("NFC");
    return key.toLowerCase().replace(course?.plugin === "generic" ? APOSTROPHES : /[’‘ʼ]/g, "'");
  }

  // Japanese entries keep one semantic ID per sense. Project only dated surfaces at
  // this lesson; a later kanji spelling or citation must not leak into an early popup.
  function japaneseGlossForms(lexicon, authored, chapter) {
    const out = Object.create(null), entries = new Map();
    if (!Number.isSafeInteger(chapter) || chapter < 1) return out;
    const date = id => Number(/-l(\d+)$/.exec(String(id ?? ""))?.[1] ?? Infinity);
    for (const entry of lexicon?.entries || []) {
      if (date(entry.first_lesson) > chapter) continue;
      entries.set(entry.id, entry);
      const surfaces = [{ form: entry.lemma, first_lesson: entry.first_lesson }, ...(entry.forms || [])];
      for (const form of surfaces) {
        if (!form || typeof form !== "object" || !form.form || date(form.first_lesson || entry.first_lesson) > chapter) continue;
        const en = (entry.senses || []).filter(s => date(s.first_lesson || entry.first_lesson) <= chapter).map(s => s.gloss_en).filter(Boolean).join("; ") || entry.sense_en || entry.meaning_en || "";
        (out[glossKey(form.form, { lang: "ja", plugin: "generic" })] ||= []).push({ lemma: form.form, en, pos: entry.part_of_speech, lexeme_id: entry.id });
      }
    }
    // Authored form tables may enrich a licensed surface/sense, never introduce one.
    for (const [surface, analyses] of Object.entries(authored || {})) {
      const key = glossKey(surface, { lang: "ja", plugin: "generic" });
      if (!Array.isArray(analyses) || !out[key]) continue;
      for (const analysis of analyses) {
        if (!out[key].some(a => a.lexeme_id === analysis.lexeme_id) || !entries.has(analysis.lexeme_id) || (analysis.first_lesson && date(analysis.first_lesson) > chapter)) continue;
        const current = out[key].find(a => a.lexeme_id === analysis.lexeme_id);
        Object.assign(current, analysis, { lemma: surface });
      }
    }
    return out;
  }

  function japaneseGlossSegment(segment) {
    if (!segment) return segment;
    const citation = entry => ({ ...entry, lemma: entry.text, ...(Array.isArray(entry.components) ? { components: entry.components.map(citation) } : {}) });
    return { ...segment, items: (segment.items || []).map(citation) };
  }

  // ---------------------------------------------------------------- vocabulary self-check

  // Per-course self-check ratings. Storage is optional; blocked storage still works in
  // memory. The key is the older practice store's, so ratings saved there survive.
  function createVocabularyStore(storage, courseId) {
    const key = `illustrated:${courseId}:practice:v1`;
    let state = { vocabulary: {} };
    try {
      const saved = JSON.parse(storage?.getItem(key) || "null");
      if (saved && typeof saved.vocabulary === "object" && saved.vocabulary) state = { vocabulary: saved.vocabulary };
    } catch { /* unavailable or corrupt browser storage */ }
    function save() { try { storage?.setItem(key, JSON.stringify(state)); } catch { /* memory remains usable */ } }
    function rating(lessonId, lexemeId) { return state.vocabulary[lessonId]?.[lexemeId]; }
    function rate(lessonId, lexemeId, value) {
      if (!["knew", "context", "no"].includes(value)) throw new Error("Unknown vocabulary self-check");
      (state.vocabulary[lessonId] ||= {})[lexemeId] = value;
      save();
    }
    return { rating, rate,
      exportVocabulary: () => ({ format: "vocabulary-self-check/1", course_id: courseId, results: JSON.parse(JSON.stringify(state.vocabulary)) }) };
  }

  const api = {
    isBridgeLanguage, isBridgeReference,
    normalise, foldAccents, unmutateCandidates, sameUnderMutation, mutationDifference,
    accepted, promptParts, countBlanks, answerMode, slotAnswers, checkResponse, revealAnswers,
    containsLemma, findAnchor, mergeAnchorRanges, readCompleted, setCompleted, toggleCompleted,
    storySections, segmentIndex, presentedAids, lessonAidIndex,
    readingIdentity, readingHeadnoteText, escapeHtml, ankiField, headWord, boldExample, buildAnkiCards, ankiDeckName, buildAnkiTsv,
    ankiExport, tsvField, WELSH_UNMUTATION, BLANK, ru, is, grc, generic, genericTokens, answerChecker, isInflectingCourse, normaliseRu: ruNormalise, normaliseIs: isNormalise, glossTokens, glossKey, glossItemRange, glossAt, japaneseGlossForms, japaneseGlossSegment, japaneseReadings, japaneseExample, createVocabularyStore
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      isBridgeLanguage, isBridgeReference,
      normalise, foldAccents, unmutateCandidates, sameUnderMutation, mutationDifference,
      accepted, promptParts, countBlanks, answerMode, slotAnswers, checkResponse, revealAnswers,
      containsLemma, findAnchor, mergeAnchorRanges, readCompleted, setCompleted, toggleCompleted,
      storySections, segmentIndex, presentedAids, lessonAidIndex,
      readingIdentity, readingHeadnoteText, escapeHtml, ankiField, headWord, boldExample, buildAnkiCards, ankiDeckName, buildAnkiTsv,
      ankiExport, tsvField, WELSH_UNMUTATION, BLANK, ru, is, grc, generic, genericTokens, answerChecker, isInflectingCourse, normaliseRu: ruNormalise, normaliseIs: isNormalise, glossTokens, glossKey, glossItemRange, glossAt, japaneseGlossForms, japaneseGlossSegment, japaneseReadings, japaneseExample, createVocabularyStore
    };
  }
  root.IllustratedCore = api;
}(typeof window !== "undefined" ? window : globalThis));
