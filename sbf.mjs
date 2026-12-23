import { loadCatalog } from "./html.mjs";
import { normalize, readPdfLines } from "./pdf.mjs";

/** Small pictures of sound and light signals within a sentence, by the name of the file. */
const SIGNALS = {
    "EinkurzerTon": "●",
    "Schallsignal-723": "●",
    "EinlangerTon": "▬",
    "Schallsignal-728": "▬",
    "Schallsignal-11": "▬",
    "Schallsignal-122": "▬ ▬",
    "Schallsignal-Frage-118-gif": "(▬ ● ●)",
    "Schallsignal-Frage-119-gif": "(▬ ● ● ●)",
    "Schallsignal-Frage-164": "(▬ ▬ ●)",
    "Schallsignal-d-Frage-120-gif": "(● ▬ ●)",
    "Schallsignal-Frage-140-gif": "● ● ● ● ●",
    "Notsignal-Frage-279-gif": "(● ● ● ▬ ▬ ▬ ● ● ●)",
    "Notsignal-Frage-279d-gif": "(▬ ▬ ▬ ● ● ● ▬ ▬ ▬)",
};

/** Parses a page with multiple choice questions. The first answer is the correct one. */
export function parseSbfCatalog(html) {
    const { $, content } = loadCatalog(html);
    const questions = [];

    content.find("ol").each((_, list) => {
        // The question is everything between the separator line and the answers
        const paragraphs = $(list).prevUntil("p.line").toArray().reverse();
        const images = [];
        const text = normalize(paragraphs.map((p) => readText($, p, images)).join(" "));
        const match = text.match(/^(\d+)\.\s*(.+)$/);
        if (!match) {
            throw new Error(`Question without a number: ${text}`);
        }
        questions.push({
            id: match[1],
            text: match[2],
            ...(images.length && { images }),
            answers: $(list)
                .children("li")
                .toArray()
                .map((li) => normalize(readText($, li, null))),
        });
    });
    return questions;
}

/** Reads the text, replaces the signals and collects the URLs of all other pictures. */
function readText($, element, images) {
    let text = "";
    for (const node of $(element).contents().toArray()) {
        if (node.type === "text") {
            text += node.data;
        } else if (node.name === "br") {
            text += " ";
        } else if (node.name === "img") {
            const src = $(node).attr("src");
            // Pictures of the question come after it, signals are part of a sentence
            if (images && /(^|\?)$/.test(text.trim())) {
                images.push(src);
            } else {
                const name = src.split("/").pop().split(".")[0];
                if (!SIGNALS[name]) {
                    throw new Error(`Unknown picture within a text: ${src}`);
                }
                text += ` ${SIGNALS[name]} `;
            }
        } else {
            text += readText($, node, images);
        }
    }
    return text.replace(/\( +/g, "(").replace(/ +([).?])/g, "$1");
}

export async function parseSbfDistribution(data) {
    return parseSbfDistributionLines(await readPdfLines(data));
}

/**
 * Reads the question sheets. For SBF Binnen the sailing questions are on a supplementary sheet with
 * the same number, they are added to the sheet. The sheets "S 1" to "S 15" for an exam without an
 * engine are skipped.
 */
export function parseSbfDistributionLines(lines) {
    const sheets = new Map();
    let questions = null;
    for (const { text } of lines) {
        const heading = text.match(/^Fragebogen (S )?(\d+):\s*(.*)$/);
        const numbers = heading ? heading[3] : text;
        if (heading) {
            questions = [];
            if (!heading[1]) {
                const id = heading[2];
                questions = sheets.get(id) ?? [];
                sheets.set(id, questions);
            }
        }
        if (questions && /^\d+( \d+)*$/.test(numbers)) {
            questions.push(...numbers.split(" "));
        } else if (numbers) {
            questions = null;
        }
    }
    return [...sheets].map(([id, ids]) => ({ id, questions: ids }));
}
