# UI smells

Finds and removes what models add to interfaces by default: monospace eyebrows over every
heading, pulsing badges on states that never change, purple gradients, cards inside cards, emoji
in headings, marketing copy, and copy that leaks the prompt or the stack to the user. Each element
on a screen has to be motivated: it orients the user, shows a state, or points at the next action.

## How it works

1. When building, the agent writes to the motivated version of each smell from the first draft.
2. When reviewing, it reads each screen's markup, styles and copy, and checks it against all
   eight smells.
3. For every hit it names the element or exact string and gives the replacement, and makes the
   fix when asked.

## Sources

- [LLM UI Smells & How to Avoid Them](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb)
  by birep: the motivated camera move, why models emit slop, and the eight smells.

## Use it

Ask to build or review a UI, or to "de-slop this screen". It runs in any agent.
