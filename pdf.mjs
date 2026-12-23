import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

/** Running headers are above and page footers below the text. */
const TOP = 770;
const BOTTOM = 55;
/** On some pages the footer is as high as the last answer on others. */
const FOOTER = /^(Alle Rechte vorbehalten|nur mit ausdrücklicher Genehmigung|Stand: |ABVT Koblenz)/;

/**
 * Reads the lines of a PDF in the order in which they are stored, without headers and footers.
 * Each line has the position of its first character: { page, x, y, text }.
 */
export async function readPdfLines(data) {
    const pdf = await getDocument({ data: new Uint8Array(data), verbosity: 0 }).promise;
    const lines = [];
    for (let page = 1; page <= pdf.numPages; page++) {
        const { items } = await (await pdf.getPage(page)).getTextContent();
        lines.push(...toLines(items).map((line) => ({ page, ...line })));
    }
    return lines;
}

/** Joins the text fragments of a page to lines. */
export function toLines(items) {
    const lines = [];
    let current = null;
    let end = 0;
    for (const { str, transform, width } of items) {
        const [x, y] = transform.slice(4);
        if (!str || y > TOP || y < BOTTOM) {
            continue;
        }
        if (!current || Math.abs(current.y - y) > 2 || x < end - 5) {
            current = { x, y, text: "" };
            lines.push(current);
        } else if (x - end > 1.5) {
            current.text += " ";
        }
        current.text += str;
        end = x + width;
    }
    return lines
        .map((line) => ({ ...line, text: normalize(line.text) }))
        .filter((line) => line.text && !FOOTER.test(line.text));
}

/**
 * Joins lines to a text and repairs words that were divided at the end of a line:
 * "Schiff-" + "Kanal" is "Schiff-Kanal", "vorzugs-" + "weise" is "vorzugsweise",
 * but "See-" + "und Binnenfunk" is "See- und Binnenfunk".
 */
export function joinLines(lines) {
    return normalize(lines.join(" "))
        .replace(/(\p{L})- (?=\p{Lu})/gu, "$1-")
        .replace(/(\p{Ll})- (?!(?:und|oder|bzw|sowie|bis)\b)(?=\p{Ll})/gu, "$1")
        .replace(/(\p{L}) -(?=\p{Lu})/gu, "$1-");
}

/** Some umlauts are stored as a letter and a separate diaeresis, followed by a wrong space. */
export function normalize(text) {
    return text
        .replace(/([aou]\u0308) (?=\p{Ll})/giu, "$1")
        .normalize("NFC")
        .replace(/\s+/g, " ")
        .trim();
}
