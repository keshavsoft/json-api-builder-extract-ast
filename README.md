# json-api-builder-extract-ast

> **Reverse Stage**: Backend Output (`app.js` + `api/`) &rarr; Clean ESTree ASTs &amp; `tree.json`

Part of the modular **JSON API Builder** ecosystem by **KeshavSoft**.

---

## 1. Purpose

The forward pipeline (`create-folders` &rarr; `create-files` &rarr; `insert-content` &rarr; `alter-content` &rarr; `create-app` &rarr; `create-endpoints`) turns ESTree JSON templates and `tree.json` into a working Node/Hono backend.

**`json-api-builder-extract-ast`** closes the loop in reverse:
- Takes a proven backend (`source/app.js` + `source/api/**`, **excluding `public/`, `data/`, `node_modules/`**).
- Parses the JavaScript modules with `acorn` (stripping `start` / `end` offsets) to produce clean ESTree AST JSON files compatible with **`json-api-builder-input` (`v7`+)**:
  - `tree.json`
  - `templates/app.json`
  - `templates/routes.estree.json` (extracted skeleton without child mounts)
  - `templates/end-points.estree.json`
  - `templates/handlers/*.estree.json`, `templates/save/*.estree.json`, `templates/save-redirect/*.estree.json`
  - `snippets/routes/{import.json,mount.json}`

---

## 2. Planned Folder Layout

```text
json-api-builder-extract-ast/
├── package.json
├── README.md
├── source/                     # Backend snapshot copied from test/v24/output (app.js + api/)
│   ├── app.js
│   └── api/
├── src/                        # (Pending review before writing v1)
│   ├── index.js                # Re-exports ./v1/index.js
│   └── v1/
│       ├── index.js            # Entry: extractAst({ sourceRoot, outputRoot })
│       ├── buildTree.js        # Walks source/api/ -> tree.json
│       ├── parseToAst.js       # acorn.parse + strip start/end offsets
│       └── extractSkeleton.js  # Separates routes.js / end-points.js skeleton from child mounts
└── test/
    └── v1/
        ├── index.test.js       # Runs extraction on source/ and verifies astring round-trip
        └── output/             # Extracted AST bundle (tree.json + templates/ + snippets/)
```

---

## 3. Extraction Flow (Planned `src/v1`)

1. **Walk `source/api/`** (`buildTree.js`):
   - Emit `tree.json` mapping folders and `.js` files to template keys.
2. **Parse `source/app.js` &amp; leaf files** (`parseToAst.js`):
   - `app.js` &rarr; `templates/app.json`
   - `handlers/*.js`, `save/*.js`, `save-redirect/*.js` &rarr; individual `.estree.json` files.
3. **Strip child mounts from routers** (`extractSkeleton.js`):
   - Remove local child `ImportDeclaration`s and `app.route(...)` statements from `routes.js` &rarr; clean `templates/routes.estree.json` (`export default function (input) { const app = new Hono(); return app; }`).
   - Emit `snippets/routes/import.json` and `snippets/routes/mount.json` matching `app.route("__ROUTE_PATH__", __LOCAL_NAME__(input))`.
4. **Verify round-trip**:
   - Regenerate JS via `astring.generate(ast)` and verify every file runs cleanly.
# json-api-builder-extract-ast
