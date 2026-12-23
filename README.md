# elwis-json

The official questions for the German boating licences and radio certificates as JSON, updated from [elwis.de](https://www.elwis.de) and [abvt.wsv.de](https://www.abvt.wsv.de). GitHub Pages serves the files, so they can be used like a read-only REST service. The app [sbf](https://github.com/ThomasPohl/sbf) uses them.

## Data

Start at <https://thomaspohl.github.io/elwis-json/index.json>. It lists the exams with the URLs of their categories and question sheets.

| Exam | Questions | Sheets |
| --- | --- | --- |
| SBF Binnen | 300 | 15 |
| SBF See | 285 | 15 |
| SKS | 638, open questions | |
| SRC | 180 | |
| LRC | 76 | |
| UBI (catalogue of October 2026) | 130 | 12 |

A **category** is a list of questions:

| Field | |
| --- | --- |
| `id` | Number in the catalogue. For SKS with a prefix for the category, such as `N12`. |
| `text` | The question. For SKS it can have several lines. |
| `answers` | Four answers, **the first one is correct**. Empty for SKS. |
| `imageSrc` | Picture as a data URL, if there is one. |
| `moreImages` | List of further pictures, if there are several. |
| `modelAnswer` | Only SKS: the answer. Empty if the answer is only a picture. |
| `modelAnswerImages` | Only SKS: list of pictures of the answer, if there are any. |

Sound signals within a text are written as `●` (short) and `▬` (long).

A **distribution** lists the official question sheets: `[{ "id": "1", "questions": ["8", "16", …] }]`. For SBF Binnen, the seven questions of the supplementary sheet for sailing are included.

## Development

Requires Node.js 22.13 or newer.

```sh
npm ci
npm test
npm run build    # writes to data/, keeps downloads in cache/
```

`config.mjs` contains the sources and the expected number of questions. The build checks the data and fails without writing anything if questions are missing, cut off or have identical answers. If a catalogue has changed on purpose, update `config.mjs`.

Every push to `main` publishes the data. It is also rebuilt every month to notice changes at the source. GitHub pauses such schedules after 60 days without activity in the repository; they can be enabled again under "Actions".

## License

The code is licensed under the Apache License 2.0, see [LICENSE](LICENSE).
