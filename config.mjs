const ELWIS = "https://www.elwis.de/DE/Sportschifffahrt/Sportbootfuehrerscheine";
const FUNK = "https://www.elwis.de/DE/Schifffahrtsrecht/Sprechfunkzeugnisse";
const ABVT = "https://www.abvt.wsv.de/Webs/WSA/ABVT/DE/SharedDocs/Downloads";

/**
 * All exams with their official sources.
 *
 * type        which parser is used: "SBF" (HTML, multiple choice), "SKS" (HTML, open questions)
 *             or "Funk" (one PDF for all categories)
 * categories  the key is part of the published file name, so renaming it changes a public URL
 *   from/to     first and last question number; the build fails if a question is missing
 *   idPrefix    only for SKS, where the numbers start at 1 in every category
 * distribution  PDF that assigns the questions to the official question sheets
 *   sheets      number of sheets
 *   perSheet    number of questions of each category on every sheet
 */
export const exams = [
    {
        name: "Sportbootfuehrerscheine Binnen",
        shortName: "SBF Binnen",
        type: "SBF",
        categories: {
            "Basisfragen": { url: `${ELWIS}/Fragenkatalog-Binnen/Basisfragen/Basisfragen-node.html`, from: 1, to: 72 },
            "Spezifische Fragen": { url: `${ELWIS}/Fragenkatalog-Binnen/Spezifische-Fragen-Binnen/Spezifische-Fragen-Binnen-node.html`, from: 73, to: 253 },
            "Spezifische Fragen Segeln": { url: `${ELWIS}/Fragenkatalog-Binnen/Spezifische-Fragen-Segeln/Spezifische-Fragen-Segeln-node.html`, from: 254, to: 300 },
        },
        distribution: {
            url: `${ELWIS}/Fragenverteilung-Binnen.pdf?__blob=publicationFile&v=3`,
            sheets: 15,
            perSheet: { "Basisfragen": 7, "Spezifische Fragen": 23, "Spezifische Fragen Segeln": 7 },
        },
    },
    {
        name: "Sportbootfuehrerscheine See",
        shortName: "SBF See",
        type: "SBF",
        categories: {
            "Basisfragen": { url: `${ELWIS}/Fragenkatalog-See/Basisfragen/Basisfragen-node.html`, from: 1, to: 72 },
            "Spezifische Fragen": { url: `${ELWIS}/Fragenkatalog-See/Spezifische-Fragen-See/Spezifische-Fragen-See-node.html`, from: 73, to: 285 },
        },
        distribution: {
            url: `${ELWIS}/Fragenverteilung-See.pdf?__blob=publicationFile&v=3`,
            sheets: 15,
            perSheet: { "Basisfragen": 7, "Spezifische Fragen": 23 },
        },
    },
    {
        name: "Sportküstenschifferschein (SKS)",
        shortName: "SKS",
        type: "SKS",
        categories: {
            "Navigation": { url: `${ELWIS}/Fragenkatalog-SKS/Navigation/Navigation-node.html`, idPrefix: "N", from: 1, to: 118 },
            "Schifffahrtsrecht": { url: `${ELWIS}/Fragenkatalog-SKS/Schifffahrtsrecht/Schifffahrtsrecht-node.html`, idPrefix: "R", from: 1, to: 110 },
            "Wetterkunde": { url: `${ELWIS}/Fragenkatalog-SKS/Wetterkunde/Wetterkunde-node.html`, idPrefix: "W", from: 1, to: 101 },
            "Seemannschaft I": { url: `${ELWIS}/Fragenkatalog-SKS/Seemannschaft-I/Seemannschaft-I-node.html`, idPrefix: "S1-", from: 1, to: 163 },
            "Seemannschaft II": { url: `${ELWIS}/Fragenkatalog-SKS/Seemannschaft-II/Seemannschaft-II-node.html`, idPrefix: "S2-", from: 1, to: 146 },
        },
    },
    {
        name: "Short Range Certificate (SRC)",
        shortName: "SRC",
        type: "Funk",
        url: `${FUNK}/Fragenkatalog-SRC-2018.pdf?__blob=publicationFile&v=3`,
        categories: {
            "I. Mobiler Seefunkdienst und Weltweites Seenot- und Sicherheitsfunksystem (GMDSS)": { from: 1, to: 23 },
            "II. Funkeinrichtungen und Seefunkstellen": { from: 24, to: 52 },
            "III. Digitaler Selektivruf (DSC)": { from: 53, to: 68 },
            "IV. UKW (VHF) – Sprechfunk": { from: 69, to: 84 },
            "V. Betriebsverfahren und Rangfolgen": { from: 85, to: 115 },
            "VI. Nautische und Meteorologische Warnnachrichten (NAVTEX)": { from: 116, to: 124 },
            "VII. Suche und Rettung (SAR), Seenotfunkbake (EPIRB) und Radartransponder (SART)": { from: 125, to: 180 },
        },
    },
    {
        name: "Long Range Certificate (LRC)",
        shortName: "LRC",
        type: "Funk",
        url: `${FUNK}/Fragenkatalog-LRC-2018.pdf?__blob=publicationFile&v=4`,
        categories: {
            "I Mobiler Seefunkdienst, Mobiler Seefunkdienst über Satelliten und Weltweites Seenot- und Sicherheitsfunksystem (GMDSS)": { from: 1, to: 14 },
            "II Funkeinrichtungen und Seefunkstellen": { from: 15, to: 18 },
            "III Digitaler Selektivruf (DSC)": { from: 19, to: 24 },
            "IV GW (MF)_KW (HF)–Sprechfunk und Funkwellenausbreitung": { from: 25, to: 40 },
            "V Betriebsverfahren": { from: 41, to: 50 },
            "VI Inmarsat": { from: 51, to: 76 },
        },
    },
    {
        name: "UKW Sprechfunkzeugnis für den Binnenschifffahrtsfunk (UBI)",
        shortName: "UBI",
        type: "Funk",
        url: `${ABVT}/UBI_Gesamtfragenkatalog_2026-10.pdf?__blob=publicationFile&v=5`,
        categories: {
            "I. Binnenschifffahrtsfunk": { from: 1, to: 24 },
            "II. Funkeinrichtungen und Schiffsfunkstellen": { from: 25, to: 54 },
            "III. Verkehrskreise": { from: 55, to: 79 },
            "IV. Sprechfunk": { from: 80, to: 108 },
            "V. Betriebsverfahren und Rangfolgen": { from: 109, to: 130 },
        },
        distribution: {
            url: `${ABVT}/UBI_Frageverteilung_2026-10.pdf?__blob=publicationFile&v=5`,
            sheets: 12,
            total: 22,
        },
    },
];
