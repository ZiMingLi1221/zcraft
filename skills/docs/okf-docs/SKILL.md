---
name: okf-docs
license: MIT
description: Write, revise, replace or archive an internal project document with OKF frontmatter, and keep its folder's index.md and log.md in step. Use when asked for a report, spec, decision record or handoff in the docs folder, when findings should be written down for later, or when an existing document is outdated, superseded or moved. Start here before writing or moving the file. Not for README files, published user guides, pull request text, skills or agent rules.
---

# OKF documents

Keep internal documents findable and honest about their state, in the Open Knowledge Format: Markdown with YAML frontmatter, one `index.md` for finding, one `log.md` for history.

The [current specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) decides anything not covered here. Look it up before using a field for the first time.

## Placement

Take the folder, language and extension prefix from `## Docs` in `.claude/project.md`. If the file is missing, follow the neighboring documents; if there are none, use `docs/reports/` and the user's language.

Name the file `<YYYYMMDD>-<short-name>.md`, unless its neighbors use another pattern. Before creating one, search for a document on the same subject, and revise that one if it is still current.

## Frontmatter

Start from [assets/document.md](assets/document.md).

| Key | Value |
| --- | --- |
| `type` | The kind of document: `Report`, `Spec`, `Plan`, `Handoff`, `Decision`, `Guide`. Always required |
| `title`, `description` | What it is, and in one sentence what a reader finds in it |
| `status` | `draft` until the user accepts it, then `stable`; `deprecated` when it no longer holds. A missing status counts as stable, so always write it |
| `tags` | A list of topics |
| `generated` | `by` and `at` of the last meaningful change. Leave it alone for typo and link fixes |
| `verified` | One entry with `by` and `at` for each check against the sources. Use `human:<name>` only when that person did the check |
| `superseded_by` | Path of the replacement, together with `status: deprecated` |

Take the time from the system clock and include the offset, for example `node -p "new Date().toISOString()"`. Project-specific keys start with `x-` and the project's prefix. Keep keys you do not know.

## Content

- Lead with the result, then the reasons and evidence, then what is open.
- Separate what was checked from what is assumed, and give the source of each fact: path and symbol, command, or link.
- Use relative Markdown links, not wikilinks.
- Leave out secrets, personal data and anything the project keeps private.
- When another skill supplies a template for the body, use that template with this frontmatter.

## Index and log

After each addition, move, or change of status, update both files in the same folder.

- `index.md`: one line per document, `* [Title](file.md) - description`, grouped under headings where that helps. Only the index at the top of the documentation folder has frontmatter, which declares `okf_version`; an index in a subfolder has none.
- `log.md`: `## YYYY-MM-DD` headings, newest first, with entries such as `* **Creation**: ...`, `* **Update**: ...`, `* **Deprecation**: ...`. No frontmatter.

If the existing files follow another layout, keep it and mention the difference.

## Revising, replacing, archiving

- **Revise** in place while the subject and purpose stay the same.
- **Replace** when the conclusion changes: write the new document, then mark the old one `deprecated` with `superseded_by`.
- **Move or archive** after showing the user the list of files with old and new paths. Then search for links to each old path and update them.

Older documents without this frontmatter stay as they are until they are revised for another reason.

## Check

The frontmatter parses, every relative link resolves, and the index and log both mention the document.
