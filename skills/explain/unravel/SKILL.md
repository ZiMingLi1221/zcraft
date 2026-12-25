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

## Draw what has to be seen

Draw when the user would otherwise have to hold several things in mind at once: an order with branches, what sits inside what, or a mechanism. When one or two sentences say it, do not draw.

What the user asks decides the form, not the subject:

| Question | Form |
| --- | --- |
| What happens, in what order, who decides | Flow |
| What is it made of, where is it | Structure: a tree, or parts inside their container |
| How does it really work | The mechanism itself in one real case, before and after; not boxes with arrows |
| What keeps repeating | One step at a time, ending with where it returns to |
| Which option, what changed | Table |

- One idea and about five parts in each picture. Split a larger one, and say what each picture adds.
- Short labels in the picture, the explanation in the text around it. Close with the conclusion in one sentence, without retelling the picture.
- With a drawing tool, draw first and write the whole answer after the last picture, starting with the conclusion. Text before a tool call may never reach the user.
- Use a drawing tool when the session has one that shows pictures in the reply, otherwise plain text. Before drawing with a tool or in Mermaid, read [references/diagrams.md](references/diagrams.md).

## When it did not land

Find the first sentence that rests on something the user has not been told, and start again from there with a concrete case. Repeating the same explanation in simpler words does not fix a missing step.
