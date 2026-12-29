# Apotheosis Notes agent guide

## Adding class material

1. Read the supplied chapter or class notes. Preserve names, dates, important terminology and source references. Mark uncertainty and keep your own practice examples distinct. Never invent quotations, exam predictions or page numbers.
2. Keep one long, readable note per chapter or grammar topic. Group keywords with their context. Only split exceptionally long material into two or three numbered parts at natural topic boundaries. Place those parts in the same folder with increasing order.
3. Reuse existing folder names. English / Hornbill / Prose and English / Hornbill / Poetry are for the main textbook. Use English / Snapshots for supplementary reading, English / Grammar for language topics and English / Writing skills for formats. Create additional paths as needed.
4. Use short paragraphs, h2 for sections, h3 for subsections, lists for sequences, b for keywords and mark for a few ideas to recall. The outline and study reader use these headings. Avoid a single enormous paragraph or list because the reader keeps individual blocks intact. Escape text inside HTML. Avoid scripts, styles and external embeds.
5. Copy agent-template.json into a separate UTF-8 file. Replace the example with the new material. Keep format "apotheosis-notes-v2" and include a notes array. Each entry needs title and html strings plus a path array of folder names. The path [] means Library root. Use up to 100 nonempty components of at most 250 characters each. Folder matching ignores case. Optional order sorts incoming notes within a folder before appending. Optional favorite is a boolean. Optional cover is Egypt, Mist, Coast or Dusk.
6. Omit folders for ordinary additions. The app creates missing paths. Include folders as an ordered array of paths to create empty folders or arrange siblings. Matching folders may be reordered. Avoid changing an existing arrangement unless requested.
7. Validate JSON, open the app in a disposable browser profile, use Library > Import, and inspect the path, heading outline, study sections, highlights and reload. Deliver the JSON for import once. Each import adds copies with fresh IDs. To revise a live note use the editor after backing up. Never reimport an entire backup for a small edit.

## Maintaining the app

This is a local offline editor. A Git push or a file placed beside the HTML cannot update the live IndexedDB database. Do not commit personal backups or publish the private sample. Keep the question bank independent.

- dist/index.html and dist/notes.css define the interface, mobile layout and print styles.
- dist/app.js handles editing, recall, persistence, sanitization and imports. ApotheosisNotesFolders stores notes and library metadata. Preserve IDs, folder references and user edits.
- dist/folders.js handles tree operations, migration, backups, outlines and section reading. dist/seed.js contains first-run source material assembled by chapter(). Changing the seed only affects new libraries.
- dist/art.js generates decorative covers and motion. Retain ReactBits-LICENSE.txt.
- Run node build.mjs from this directory after editing dist. Open Apotheosis-Notes.html. No dependencies are required beyond Node for the build.
- Before delivery, verify typing, pictures, recall, nested moves, ordering, empty folders, reload, mobile navigation, backups and importing into a separate test profile.
