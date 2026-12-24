---
name: unravel
license: MIT
description: 'Explain why something happens or how it works, through the full chain of causes, so the user can judge and decide. Use for every "why" question about behavior, a bug or a past choice, for "how does this work", when an explanation was unclear or skipped steps, and when a stretch of work ends in a decision for the user. Start here before investigating: it sets how to gather the evidence and how to answer. Read-only. Not for looking up a single fact, or for routine completion reports.'
---

# Unravel

The user was not there for the work, and has to decide something because of it. Rebuild the path from cause to consequence, so that the decision makes sense without reading the code.

Change nothing while explaining.

## 1. Read again

Go back to the evidence: the files, the diff, `git log`, the output of commands. What you remember of the conversation is not evidence.

Answer *why* from the record, such as commits, pull requests and documents. If the record is silent, say so, and mark your own conclusion as an inference.

## 2. Open

Give the conclusion in one or two sentences, including what the user will have to decide, if anything. Then list the topics, numbered, ordered so that each one builds on those before it. Two to five topics are usual; a single question may need only one.

## 3. Explain one topic, then stop

Explain the first topic only, and wait. The user can go on, ask, or pick another number. Go through all of them at once only when the user asks for that.

For **work that was done**:

- **Happened**: what was observed, where and when
- **Cause chain**: each step that led to the next, from the first cause to what the user saw
- **Changed**: before → after, with the files involved
- **Now**: the present state, including what was not checked
- **Decision**: the options, what each leads to, and your recommendation; or `None`

For **a concept or design**:

- **Problem it solves**: what goes wrong without it
- **How it works**: the steps, following one concrete case from start to end
- **Where it appears here**: the files or screens in this project
- **Limits**: when it does not help, and what it costs
- **Decision**: as above, or `None`

## How to write it

- Use the user's language, with labels and common terms in that language too. Keep identifiers as they are in the code.
- Write short sentences with one idea each, in the order in which things happen.
- Define a term at its first use: what it is, then an example from this case. Use the project's own vocabulary from its glossary or rules, and one word for one thing.
- State the mechanism itself. A comparison with everyday life, or "it just syncs", leaves the user unable to judge the options.
- Show real values, names and messages from the case instead of describing them.
- Mark the certainty: checked (with the source), inferred, or not known.

Add a picture only when it carries what sentences cannot:

| Content | Form |
| --- | --- |
| Causes, data flow, order of events | Arrows, `A → B → C`, or a small sequence |
| Files and structure | Tree, with a few words beside each entry |
| Options, before and after | Table |

## When it did not land

Find the first sentence that rests on something the user has not been told, and start again from there with a concrete case. Repeating the same explanation in simpler words does not fix a missing step.
