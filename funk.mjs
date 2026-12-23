import { joinLines, readPdfLines } from "./pdf.mjs";

/** Question numbers, answer letters and headings are in the left column. */
const LEFT_COLUMN = 80;

export async function parseFunkCatalog(data) {
    return parseFunkLines(await readPdfLines(data));
}

/** Parses the lines of a catalogue. Returns the questions sorted by number. */
export function parseFunkLines(lines) {
    const questions = [];
    let question = null;
    // The lines of the question or answer that is currently being read
    let part = null;

    for (const { x, text } of lines) {
        const left = x < LEFT_COLUMN;
        const number = left && text.match(/^(\d+)\s*\.(?:\s+(.*))?$/);
        const answer = left && text.match(/^[a-d1-4]\s*\)(?:\s*(.*))?$/);
        if (number) {
            part = [];
            question = { id: number[1], text: part, answers: [] };
            questions.push(question);
            push(part, number[2]);
        } else if (answer && question) {
            part = [];
            question.answers.push(part);
            push(part, answer[1]);
        } else if (left && /^[IVX]+\s*\.?\s/.test(text)) {
            // Heading of the next category
            part = null;
        } else if (part) {
            part.push(text);
        }
    }

    return questions
        .map(({ id, text, answers }) => ({
            id,
            // Every question is followed by its number in brackets, sometimes with a typo
            text: joinLines(text).replace(/\s*\[\s*\d+\s*\]/g, ""),
            answers: answers.map(joinLines),
        }))
        .sort((a, b) => a.id - b.id);
}

function push(part, text) {
    if (text) {
        part.push(text);
    }
}

export async function parseFunkDistribution(data) {
    return parseFunkDistributionLines(await readPdfLines(data));
}

/** The table has one column per sheet. Its rows look like "2 I 5 4 6 …": row, category, question numbers. */
export function parseFunkDistributionLines(lines) {
    const rows = lines
        .map(({ text }) => text.match(/^\d+ [IVX]+ (\d+(?: \d+)+)$/)?.[1].split(" "))
        .filter(Boolean);
    const count = rows[0]?.length ?? 0;
    return Array.from({ length: count }, (_, i) => ({
        id: `${i + 1}`,
        questions: rows.map((row) => row[i]),
    }));
}
