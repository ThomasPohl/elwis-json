import * as cheerio from "cheerio";

/**
 * Loads a catalogue page. The pictures on elwis.de are paragraphs inside of paragraphs. That is
 * invalid HTML and would tear the text apart, so only the plain image is kept.
 */
export function loadCatalog(html) {
    const $ = cheerio.load(
        html
            .toString()
            .replace(/<p class="picture[^>]*>[\s\S]*?<\/p>/g, (picture) => picture.match(/<img[^>]*>/)?.[0] ?? ""),
    );
    return { $, content: $("#content") };
}
