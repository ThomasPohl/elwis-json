/** Texts from headers and footers of the PDFs that must not end up in a question. */
const FOOTERS = /ABVT|FVT Koblenz|Alle Rechte vorbehalten|Stand: ?\d|Fragenkatalog/i;

/**
 * Checks the questions of a category. Returns a list of problems.
 * If the catalogue has changed on purpose, adjust the numbers in config.mjs.
 */
export function validateCategory(exam, name, questions) {
    const { from, to, idPrefix = "" } = exam.categories[name];
    const problems = [];
    const report = (id, message) => problems.push(`${exam.shortName}, ${name}, ${id}: ${message}`);

    const ids = questions.map(({ id }) => id);
    const expected = Array.from({ length: to - from + 1 }, (_, i) => `${idPrefix}${from + i}`);
    for (const id of expected.filter((id) => !ids.includes(id))) {
        report(id, "question is missing");
    }
    for (const id of ids.filter((id, i) => !expected.includes(id) || ids.indexOf(id) !== i)) {
        report(id, "question is unexpected or duplicate");
    }

    for (const { id, text, answers, modelAnswer, modelAnswerImages } of questions) {
        if (exam.type === "SKS") {
            if (!modelAnswer && !modelAnswerImages) {
                report(id, "no model answer");
            }
        } else {
            if (answers.length !== 4) {
                report(id, `${answers.length} instead of 4 answers`);
            }
            if (new Set(answers).size !== answers.length) {
                report(id, "identical answers");
            }
        }
        for (const part of [text, ...answers]) {
            if (!part) {
                report(id, "empty text");
            } else if (/[(,-]$/.test(part) || /\(\s*\)/.test(part)) {
                report(id, `text is cut off: ${part}`);
            } else if (FOOTERS.test(part)) {
                report(id, `text contains a header or footer: ${part}`);
            }
        }
    }
    return problems;
}

/** Checks the question sheets against the questions of the exam. Returns a list of problems. */
export function validateDistribution(exam, sheets, questionsByCategory) {
    const { sheets: count, perSheet, total } = exam.distribution;
    const problems = [];
    if (sheets.length !== count) {
        problems.push(`${exam.shortName}: ${sheets.length} instead of ${count} question sheets`);
    }
    for (const { id, questions } of sheets) {
        const report = (message) => problems.push(`${exam.shortName}, sheet ${id}: ${message}`);
        const expected = total ?? Object.values(perSheet).reduce((sum, n) => sum + n, 0);
        if (new Set(questions).size !== questions.length || questions.length !== expected) {
            report(`${questions.length} questions (${new Set(questions).size} different) instead of ${expected}`);
        }
        const known = Object.values(questionsByCategory).flat().map((question) => question.id);
        for (const unknown of questions.filter((question) => !known.includes(question))) {
            report(`unknown question ${unknown}`);
        }
        for (const [category, n] of Object.entries(perSheet ?? {})) {
            const actual = questionsByCategory[category].filter((question) => questions.includes(question.id)).length;
            if (actual !== n) {
                report(`${actual} instead of ${n} questions of ${category}`);
            }
        }
    }
    return problems;
}
