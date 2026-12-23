import { loadCatalog } from "./html.mjs";

/** Parses a page with open questions. Each question is printed in bold and followed by a model answer. */
export function parseSksCatalog(html, idPrefix = "") {
    const { $, content } = loadCatalog(html);
    const questions = [];
    let question = null;

    for (const element of content.children().toArray()) {
        const number = $(element).text().trim().match(/^Nummer (\d+):$/);
        if (number) {
            question = { id: idPrefix + number[1], parts: [] };
            questions.push(question);
        } else if (question && !$(element).is("p.line, .sectionRelated")) {
            question.parts.push(element);
        } else if ($(element).is(".sectionRelated")) {
            question = null;
        }
    }

    return questions.map(({ id, parts }) => {
        const isBold = (element) => $(element).children("strong").text().trim() !== "";
        let answerStart = parts.findLastIndex(isBold) + 1;
        if (answerStart === parts.length) {
            // In a few places the answer is bold, too
            answerStart = 1;
        }
        const images = [];
        const answerImages = [];
        const text = readBlocks($, parts.slice(0, answerStart), images);
        const modelAnswer = readBlocks($, parts.slice(answerStart), answerImages);
        return {
            id,
            text,
            ...(images.length && { images }),
            answers: [],
            modelAnswer,
            ...(answerImages.length && { modelAnswerImages: answerImages }),
        };
    });
}

/** Reads the text with its line breaks and numbers the items of lists. */
function readBlocks($, elements, images) {
    const several = $(elements).find("img").length > 1;
    const read = (element) =>
        $(element)
            .contents()
            .toArray()
            .map((node) => {
                if (node.type === "text") {
                    return node.data.replace(/\s+/g, " ");
                }
                if (node.name === "br") {
                    return "\n";
                }
                if (node.name === "img") {
                    images.push($(node).attr("src"));
                    return several ? ` [Bild ${images.length}] ` : "";
                }
                if (node.name === "li") {
                    const position = $(node).prevAll("li").length + Number($(element).attr("start") ?? 1);
                    return `\n${element.name === "ol" ? `${position}.` : "–"} ${read(node).trim()}\n`;
                }
                return read(node);
            })
            .join("");

    return elements
        .map(read)
        .join("\n")
        .split("\n")
        .map((line) => line.replace(/ +/g, " ").trim())
        .filter(Boolean)
        .join("\n");
}
