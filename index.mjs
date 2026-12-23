import fs from "node:fs/promises";
import { exams } from "./config.mjs";
import { download, downloadImage } from "./download.mjs";
import { parseFunkCatalog, parseFunkDistribution } from "./funk.mjs";
import { parseSbfCatalog, parseSbfDistribution } from "./sbf.mjs";
import { parseSksCatalog } from "./sks.mjs";
import { validateCategory, validateDistribution } from "./validate.mjs";

const BASE_URL = "https://thomaspohl.github.io/elwis-json/";

/** Returns the questions of an exam by category. */
async function loadQuestions(exam) {
    const categories = Object.entries(exam.categories);
    if (exam.type === "Funk") {
        const questions = await parseFunkCatalog(await download(exam.url));
        const last = categories.at(-1)[0];
        return Object.fromEntries(
            categories.map(([name, { from, to }]) => [
                name,
                // The last category also gets additional questions, so that the validation finds them
                questions.filter(({ id }) => id >= from && (id <= to || name === last)),
            ]),
        );
    }
    const result = {};
    for (const [name, { url, idPrefix }] of categories) {
        const html = await download(url);
        result[name] = exam.type === "SKS" ? parseSksCatalog(html, idPrefix) : parseSbfCatalog(html);
    }
    return result;
}

function loadDistribution(exam, data) {
    return exam.type === "Funk" ? parseFunkDistribution(data) : parseSbfDistribution(data);
}

/** Replaces the URLs of the pictures by their content. */
async function embedImages({ images, modelAnswerImages, ...question }) {
    const [imageSrc, ...moreImages] = await Promise.all((images ?? []).map(downloadImage));
    return {
        ...question,
        ...(imageSrc && { imageSrc }),
        ...(moreImages.length && { moreImages }),
        ...(modelAnswerImages && { modelAnswerImages: await Promise.all(modelAnswerImages.map(downloadImage)) }),
    };
}

const files = new Map();
const problems = [];

function publish(name, data) {
    files.set(name, JSON.stringify(data));
    return BASE_URL + encodeURIComponent(name);
}

const index = [];
for (const exam of exams) {
    const questions = await loadQuestions(exam);
    const entry = { name: exam.name, shortName: exam.shortName, categories: [] };
    for (const [name, list] of Object.entries(questions)) {
        problems.push(...validateCategory(exam, name, list));
        const data = [];
        for (const question of list) {
            data.push(await embedImages(question));
        }
        entry.categories.push({ name, url: publish(`${exam.shortName}-${name}.json`, data) });
        console.log(`${exam.shortName}, ${name}: ${list.length} questions`);
    }
    if (exam.distribution) {
        const sheets = await loadDistribution(exam, await download(exam.distribution.url));
        problems.push(...validateDistribution(exam, sheets, questions));
        entry.distribution = publish(`${exam.shortName}-distribution.json`, sheets);
        console.log(`${exam.shortName}: ${sheets.length} question sheets`);
    }
    index.push(entry);
}

if (problems.length) {
    console.error(`\nNothing was written, because the data has ${problems.length} problems:\n${problems.join("\n")}`);
    process.exit(1);
}

// index.html makes the index available at the root of the site
publish("index.json", index);
publish("index.html", index);
await fs.mkdir("data", { recursive: true });
for (const [name, content] of files) {
    await fs.writeFile(`data/${name}`, content);
}
console.log(`\n${files.size} files written to data/`);
