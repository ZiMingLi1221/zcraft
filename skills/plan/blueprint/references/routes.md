# Routes

Three separate choices decide how a request is handled. Make each one on its own: a small change can carry a large risk.

| Choice | Decides |
| --- | --- |
| Type | What has to be known before the plan can be written, and what the scenarios look like |
| Size | Short or full plan, and whether the user is asked first |
| Risk | What gets attacked. Most risks also call for the full plan |

## Type

Take the type from the result the user wants, not from the word they use: "refactor this so that it also handles X" is new behavior. A request with two types becomes two waves, or two plans when they can land apart.

| Type | Before the plan | In the plan |
| --- | --- | --- |
| New or different behavior | Find out why the present behavior is as it is: read the commits and pull requests that introduced it | `changed` scenarios, and `unchanged` ones for what sits next to them |
| Bug, cause known | Confirm the cause in the code | The first check is a test that fails today because of the bug |
| Bug, cause unknown | Follow [diagnose.md](diagnose.md) until the cause is shown by running something | As above, with the cause as an `F` record, or in Goal in a short plan |
| Refactoring | List the behavior that callers rely on | Every scenario is `unchanged` and has a check with `Break`. Remove what is dead before reshaping the rest |
| Slowness | Measure it, and find what takes the time, by [diagnose.md](diagnose.md) | The number today and the target in `Now` and `After`; the measuring command under Verification |
| Dependency, CI or configuration | Read the release notes or the official documentation for the versions in use | Full plan; say how to go back |
| Question of taste or feasibility | Build a throwaway prototype outside the tracked files and let the user try it | Plan only once the answer is known. The prototype is not carried over |

No plan at all: a question about the code is answered, and a report or specification is a document, not a change.

## Size

`SKILL.md` lists what calls for a full plan. The size also decides how much is asked:

- **Short**: no interview. State what was assumed.
- **Full, with open decisions**: interview first.
- **Too large for one pull request**: split it so that each part can land and be checked alone, one plan per part.

## Risk

The conditions for `Attack` are in [plan-format.md](plan-format.md). Look for them in a one-line change too: a single condition can decide who sees what. A change that needs an attack because of permissions, sign-in, or because it cannot be undone always gets the full plan.

## Principles

Apply the ones that fit, and record what they led to:

| When | Do | Goes to |
| --- | --- | --- |
| Shared code changes, or the risk is high | Name the one fact that makes the change safe and run something that would fail if it were false. Reading the callers is not enough | Impact, Quality, Risks |
| The change crosses modules | Sketch two different shapes. Take the one where each piece of state has one owner and callers need to know least | Design, Decisions |
| Something is added to a grown area | Remove what is no longer needed first, then add | An earlier wave |
| The work has many steps | Order them so that each ends in a check, the riskiest unknown first | Implementation Tasks |
| A new term or a lasting decision appears | Settle the word with the user and use it everywhere | Decisions |
