# Not tested yet

What nobody has seen working. Remove a line once it was seen, and open an issue when it fails. The results of earlier trials are in the history of `HANDOFF.md`, up to `v0.2.0`.

| Skill | Not seen yet |
| --- | --- |
| all | Running in another tool than Claude Code; only the installation was tried |
| `setup-project`, `create-project-rules`, `maintain-project-rules` | Writing to `.claude/` itself, which needs a person to allow it. The trials wrote to another folder |
| `carry-out` | Waiting for CI and review on a real pull request, the Auto-fix of the tool, the check before a merge |
| `write-pr` | Opening a pull request on GitHub |
| `agent-code-review` | Running in CI, posting a comment, reading the previous round from a pull request |
| `wrap-up` | A merged pull request of a real project, and a folder that stays behind after a removal |
| `unravel` | Drawing with the real tool of an app, where a person sees the result; the trials used a stand-in tool. A loop, and Mermaid |
| `release` | A project that deploys, attached files, merging back a release branch, the tracking issue |

When trying a skill: use a throwaway project and a new session each time, and at least three runs before saying how often something happens, because the model does not act the same way every time.
