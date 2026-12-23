import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

const ATTEMPTS = 5;

/** Downloads a file, or takes it from the folder "cache" if it was downloaded before. */
export async function download(url) {
    // Different pages can have the same file name, so the name alone is not enough
    const name = new URL(url).pathname.split("/").pop();
    const file = `cache/${createHash("sha256").update(url).digest("hex").slice(0, 12)}-${name}`;
    try {
        return await fs.readFile(file);
    } catch {
        const data = await fetchWithRetry(url);
        await fs.mkdir("cache", { recursive: true });
        await fs.writeFile(file, data);
        return data;
    }
}

async function fetchWithRetry(url) {
    for (let attempt = 1; ; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return Buffer.from(await response.arrayBuffer());
        } catch (error) {
            if (attempt === ATTEMPTS) {
                throw new Error(`Could not download ${url}`, { cause: error });
            }
            await wait(attempt * 2000);
        }
    }
}

const IMAGE_TYPES = [
    ["image/gif", "474946"],
    ["image/png", "89504e47"],
    ["image/jpeg", "ffd8ff"],
];

/** Downloads a picture and returns it as a data URL. */
export async function downloadImage(url) {
    const data = await download(url);
    const type = IMAGE_TYPES.find(([, signature]) => data.toString("hex", 0, 4).startsWith(signature))?.[0];
    if (!type) {
        throw new Error(`Not a picture: ${url}`);
    }
    return `data:${type};base64,${data.toString("base64")}`;
}
