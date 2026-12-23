import assert from "node:assert/strict";
import { test } from "node:test";
import { parseFunkDistributionLines, parseFunkLines } from "../funk.mjs";
import { joinLines, toLines } from "../pdf.mjs";

const item = (str, x, y, width = str.length * 5) => ({ str, transform: [1, 0, 0, 1, x, y], width });

test("reads wrapped questions and answers and ignores headings", () => {
    const lines = [
        [70, "I. Binnenschifffahrtsfunk"],
        [102, "Fortsetzung der Überschrift"],
        [70, "2."],
        [102, "Was ist ein"],
        [102, "„Blockkanal“?"],
        [500, "[2]"],
        [70, "a) Funkkanal der Verkehrsposten"],
        [102, "in den Niederlanden"],
        [70, "b)"],
        [102, "Falsch"],
        [70, "II. Funkeinrichtungen"],
        [102, "und Schiffsfunkstellen"],
        [70, "1. Erste Frage? [7]"],
        [70, "1) Richtig"],
    ].map(([x, text]) => ({ x, text }));

    assert.deepEqual(parseFunkLines(lines), [
        { id: "1", text: "Erste Frage?", answers: ["Richtig"] },
        { id: "2", text: "Was ist ein „Blockkanal“?", answers: ["Funkkanal der Verkehrsposten in den Niederlanden", "Falsch"] },
    ]);
});

test("puts the fragments of a PDF together without headers and footers", () => {
    const lines = toLines([
        item("Fragenkatalog", 70, 797),
        item("c", 70, 549, 5),
        item(")", 75, 549, 4),
        item(" ", 79, 549, 30),
        item("Küstenfunkstelle", 114, 549),
        item("", 114, 540),
        item("zweite Zeile", 114, 535),
        item("Alle Rechte vorbehalten. Abdruck", 50, 62),
        item("ABVT Koblenz. Stand 02/2024", 71, 36),
    ]);
    assert.deepEqual(lines.map(({ text }) => text), ["c) Küstenfunkstelle", "zweite Zeile"]);
});

test("repairs divided words", () => {
    assert.equal(joinLines(["auf einem Schiff-", "Schiff-Kanal"]), "auf einem Schiff-Schiff-Kanal");
    assert.equal(joinLines(["vorzugs-", "weise"]), "vorzugsweise");
    assert.equal(joinLines(["See-", "und Binnenfunk"]), "See- und Binnenfunk");
    assert.equal(joinLines(["Zweikanalu\u0308 berwachung"]), "Zweikanalüberwachung");
});

test("reads the table with the question sheets", () => {
    const lines = ["Bogen: 1 2 3", "1 I 1 2 6", "2 II 25 31 40"].map((text) => ({ text }));
    assert.deepEqual(parseFunkDistributionLines(lines), [
        { id: "1", questions: ["1", "25"] },
        { id: "2", questions: ["2", "31"] },
        { id: "3", questions: ["6", "40"] },
    ]);
});
