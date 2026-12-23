import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSbfCatalog, parseSbfDistributionLines } from "../sbf.mjs";
import { parseSksCatalog } from "../sks.mjs";

const picture = (name) => `<p class="picture normal " style="width:13px;">
    <span class="wrapper"><img src="https://example.org/${name}.gif?__blob=normal&amp;v=2" alt="x"/></span></p>`;
const page = (content) =>
    `<div id="content"><h1>Titel</h1>${content}<div class="sectionRelated"><p>Mehr</p></div></div>`;

test("SBF: reads questions with signals and pictures", () => {
    const html = page(`<p class="wsv-red line"></p>
        <p>4. Wie lang ist ein kurzer Ton (${picture("EinkurzerTon")})?</p>
        <ol><li>Etwa <abbr>1</abbr> Sekunde.<br/><br/></li><li>Lang (${picture("EinlangerTon")}).</li></ol>
        <p class="line"></p><p>23. Welche Bedeutung haben folgende Tafelzeichen?<br/>${picture("A")}&nbsp;${picture("B")}</p>
        <ol><li>Verbot.</li></ol>`);
    assert.deepEqual(parseSbfCatalog(html), [
        { id: "4", text: "Wie lang ist ein kurzer Ton (●)?", answers: ["Etwa 1 Sekunde.", "Lang (▬)."] },
        {
            id: "23",
            text: "Welche Bedeutung haben folgende Tafelzeichen?",
            images: ["https://example.org/A.gif?__blob=normal&v=2", "https://example.org/B.gif?__blob=normal&v=2"],
            answers: ["Verbot."],
        },
    ]);
});

test("SBF: fails on an unknown picture within a text", () => {
    const html = page(`<p class="line"></p><p>1. Ton (${picture("Neu")})?</p><ol><li>A</li></ol>`);
    assert.throws(() => parseSbfCatalog(html), /Unknown picture/);
});

test("SBF: adds the sailing questions to the sheets", () => {
    const lines = [
        "Fragebogen 1: 8 16",
        "99 102",
        "Die Fragebogen unter Segel",
        "Fragebogen S 1: 1 2",
        "3",
        "Fragebogen 1: 254",
        "299",
        "Im Auftrag",
        "5",
    ].map((text) => ({ text }));
    assert.deepEqual(parseSbfDistributionLines(lines), [
        { id: "1", questions: ["8", "16", "99", "102", "254", "299"] },
    ]);
});

test("SKS: reads open questions with lists and pictures", () => {
    const html = page(`<p>Nummer 1:</p><p><strong>Was sehen Sie?<br/>${picture("A")}</strong></p>
        <p><strong>Und wer weicht aus?</strong></p><ol start="1"><li>Ein <abbr>Kfz</abbr>.<br/></li><li>Ich.</li></ol>
        <p class="line"></p>
        <p>Nummer 2:</p><p><strong>Ergänzen Sie die Skizze.</strong></p><p>${picture("B")}</p>
        <p class="line"></p>
        <p>Nummer 3:</p><p><strong>Frage?</strong></p><p><strong>Fette Antwort.</strong></p>`);
    assert.deepEqual(parseSksCatalog(html, "N"), [
        {
            id: "N1",
            text: "Was sehen Sie?\nUnd wer weicht aus?",
            images: ["https://example.org/A.gif?__blob=normal&v=2"],
            answers: [],
            modelAnswer: "1. Ein Kfz.\n2. Ich.",
        },
        {
            id: "N2",
            text: "Ergänzen Sie die Skizze.",
            answers: [],
            modelAnswer: "",
            modelAnswerImages: ["https://example.org/B.gif?__blob=normal&v=2"],
        },
        { id: "N3", text: "Frage?", answers: [], modelAnswer: "Fette Antwort." },
    ]);
});
