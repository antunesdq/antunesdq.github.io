# antunesdq.github.io

Personal site of Matheus Duque, served by GitHub Pages at www.antunesdq.me.

It is a single page styled like a data workspace: a plain résumé plus a scrolling tour
(SQL editor, dashboard, career pipeline, project demos, platform cards).

## Editing

All content lives in `app/profile.js`. After changing it, regenerate the parts that must be
readable without JavaScript (the résumé inside `index.html`, the search metadata and `llms.txt`):

    node app/build.mjs

## Languages

The site is written in English and offers Portuguese, Spanish, Chinese, German and Swedish through the
picker in the top bar. Each language is a dictionary from the English text to its translation, in
`app/i18n/<lang>.js`; anything not translated falls back to English. After changing any text:

    node app/i18n.mjs check     # lists strings that still need translating, per language

To add or update translations, write a JSON file mapping each English string to its translation and run
`node app/i18n.mjs pack <lang> <file.json>`. `node app/i18n.mjs extract` prints every English string.
The plain résumé inside `index.html` and `llms.txt` (for search engines and AI assistants) stay in English.

## Layout

- `index.html` – page shell and the generated plain résumé
- `app/profile.js` – all content
- `app/app.js`, `app/demos.js`, `app/style.css` – the workspace
- `app/build.mjs` – generator for the static résumé, JSON-LD and `llms.txt`
- `app/i18n.js`, `app/i18n.mjs`, `app/i18n/` – language picker, translation tooling and dictionaries
- `icons/`, `images/`, `certificates/`, `gifs/`, `videos/` – media
- `projects/Parental-Companion/` and `css/style.css` – the Parent Companion pages (terms and privacy policy)

## Local preview

    python3 -m http.server 8765

## License

MIT
