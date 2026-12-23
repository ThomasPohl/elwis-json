import assert from "node:assert/strict";
import { test } from "node:test";
import { validateCategory, validateDistribution } from "../validate.mjs";

const exam = {
    shortName: "UBI",
    type: "Funk",
    categories: { Alle: { from: 1, to: 2 } },
    distribution: { sheets: 1, perSheet: { Alle: 2 } },
};
const question = (id, changes) => ({ id, text: "Frage?", answers: ["a", "b", "c", "d"], ...changes });
const check = (...questions) => validateCategory(exam, "Alle", questions);

test("accepts complete questions", () => {
    assert.deepEqual(check(question("1"), question("2")), []);
});

test("reports the errors that the published data used to have", () => {
    const broken = {
        "question is missing": [question("1")],
        "duplicate": [question("1"), question("2"), question("2")],
        "instead of 4 answers": [question("1"), question("2", { answers: ["a", "b", "c"] })],
        "identical answers": [question("1"), question("2", { answers: ["a", "b", "c", "a"] })],
        "empty text": [question("1"), question("2", { answers: ["a", "b", "c", ""] })],
        "cut off": [question("1"), question("2", { text: "Dauer eines kurzen Tons (" })],
        "header or footer": [question("1"), question("2", { answers: ["a", "b", "c", "DSC ABVT Koblenz. Stand 02/2024 6"] })],
    };
    for (const [message, questions] of Object.entries(broken)) {
        const problems = check(...questions);
        assert.equal(problems.length, 1, `${message}: ${problems}`);
        assert.match(problems[0], new RegExp(message));
    }
});

test("checks the question sheets", () => {
    const questions = { Alle: [question("1"), question("2")] };
    const sheets = (...ids) => validateDistribution(exam, [{ id: "1", questions: ids }], questions);
    assert.deepEqual(sheets("1", "2"), []);
    assert.notDeepEqual(sheets("1"), []);
    assert.notDeepEqual(sheets("1", "3"), []);
    assert.notDeepEqual(validateDistribution(exam, [], questions), []);
});
