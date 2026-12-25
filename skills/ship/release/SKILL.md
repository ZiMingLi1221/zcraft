---
name: release
license: MIT
description: Publish a version, one gate at a time - prepare it, accept it, tag it, check the notes, publish, and follow it until it is deployed and merged back. Started only by the user.
disable-model-invocation: true
---

# Release

A version is what other people install, so it cannot be taken back quietly. Pass one gate after the other, and stop at the first one that does not hold.

## Before you start

Read `## Release` in `.claude/project.md` and the document under `Procedure`. The project's own procedure wins over this skill where they differ; the gates below still have to be passed in some form.

If there is no Release section, stop. Say what you found (existing tags, changelog, release workflows, version files) and propose the values. Go on once the user has confirmed them.

**Ask** marks a step that others will see. Each one needs its own yes. `Allowed without asking` does not cover it.

## Gates

| Gate | Do | Passed when | If not |
| --- | --- | --- | --- |
| 1. Content | List what was merged since the last tag, and the pull requests still open. Propose the version number by the project's scheme | The user confirms the number and that nothing is missing | Wait for the missing work, or leave it for the next version |
| 2. Preparation | Put the changelog entries under the new version, and update every file under `Version files`. It goes in the way other changes do | The change is on the branch that will be tagged | Fix it there, before the tag |
| 3. Acceptance beforehand | Run `Acceptance` on that branch. **Ask** first if it writes to a shared system | It passed for the exact commit that will be tagged | Fix, and run it again. No version number is used up yet |
| 4. Tag | Run the check below, **Ask**, then create the tag and push that tag by name | The tag points at the accepted commit | See Rules |
| 5. Build and notes | Wait for the release workflow. Fill in the notes for the people who will install it. Keep the release a draft | The build passed, and so did acceptance of the tagged build if the project has one | Find the cause before running it again |
| 6. Publish | Run the check below, show the user the notes and the evidence, **Ask**, publish | The published page shows the right version, notes and files | Say what is wrong. Do not replace files silently |
| 7. Follow-up | See After publishing | Every box of the tracking issue is ticked | It stays open |

## Checks

Both only read. The script is in this skill's folder.

```bash
node <skill folder>/scripts/check-release.mjs before-tag <tag> --commit <commit> --changelog <path> --version-file <path> --run <acceptance run ID>
node <skill folder>/scripts/check-release.mjs before-publish <tag> --asset <name or part of it> --run <run ID>
```

`--version-file`, `--asset` and `--run` can be repeated. Leave out what the project does not have and say so in the report: a check that was left out has not passed.

A run counts only if it finished, succeeded, and ran on this commit. Look into it as well: skipped or repeated tests can leave a run green that showed nothing.

## Rules

- A tag is never moved, deleted to be used again, or used twice, also when its build failed. The next attempt gets the next number, and the changelog says so.
- A mistake found after publishing becomes a new version.
- Never force-push. Never edit a published version except to correct its notes.
- Notes say what changed for the reader, what they have to do, and known problems. No internal addresses, accounts or customer data.

## After publishing

1. **Ask** whether to open a tracking issue for this version. Its boxes: published, deployed, deployment checked, merged back. Leave out what does not apply. Without an issue tracker, keep the list in the release document. It holds no internal addresses.
2. If the tag is on another branch than the base branch, bring that branch back the same day, by pull request if the project uses them. This does not wait for the deployment.
3. Once it is deployed, run the project's check of the deployment and tick its box with the evidence. If someone else deploys, say whom you are waiting for.
4. Close the issue only when every box is ticked. Until then the release is not finished: mention the open boxes in each report about it.

## Report

The version and its page, each gate with its evidence, what was left out and why, the boxes still open, and who acts next.
