---
name: compound-components
description: Design a React component's API as props, slots, or compound components (Root, Trigger, Content parts sharing state through context). Use when building or refactoring a reusable or design-system component, splitting a prop-heavy component, or typing a compound component's value.
---

# Compound components

A component's API takes one of three **shapes**. Pick the shape first, then build it. The
compound shape is the strongest and the most often misapplied: it pays off only when the consumer
owns the layout.

## 1. Pick the shape

Ask who owns the layout and where the content comes from:

| Shape | Fits when | Examples |
|-------|-----------|----------|
| **Props** | Content is dynamic, usually mapped from data, and the layout is fixed | `Select` with `options`, `Combobox`, `Table` with `columns` |
| **Slots** | Order and spacing must stay consistent; consumers fill named regions | `ModalDialog` with `header`, `body`, `footer` |
| **Compound** | Consumers arrange parts and interleave their own elements; content is mostly static | `RadioGroup`, `Tabs`, `ButtonGroup`, `Accordion`, `Menu` |

Signals:

- Every call site maps an array into child parts: use props. A typed `options` array beats
  repeated mapping, and needs no restriction on `children`.
- You want `children` limited to one part type: the layout is fixed, so use props or slots.
  TypeScript cannot restrict `children` by component type, and wanting to is the sign the
  compound shape is wrong.
- Rendering parts in the wrong order would be a bug (footer above header, missing backdrop): use
  slots. Build the slot component from internal compound primitives and expose only the slot
  component.
- A prop-heavy component keeps growing flags like `showIcon`, `titleClassName`, `renderFooter`:
  consumers need layout control, so use compound.

The step is done when you can name the shape and the signal that picked it. Props or slots: build
that and stop here.

## 2. Build the compound

Each part has one job, and the **Root** holds the shared state. Parts reach that state
implicitly, the way `<option>` knows the `<select>`'s value without being told.

Start from the repo's **primitives**. When it already depends on Radix, Base UI, React Aria or a
similar headless library, wrap that library's parts: they bring focus management, keyboard
navigation and ARIA that a hand-rolled version gets subtly wrong. Your parts then add styling,
`data-slot` and the design system's defaults on top. Hand-roll only when no such library is
present; for a widget with a keyboard model (`RadioGroup`, `Tabs`, `Menu`, `Listbox`), implement
its [WAI-ARIA APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/) in full, roving `tabIndex`
and arrow keys included.

The template below is hand-rolled to show every rule; the rules hold for wrapped primitives too.

```tsx
import * as React from 'react'

type CollapsibleState = { open: boolean; setOpen: (open: boolean) => void; contentId: string }

const CollapsibleContext = React.createContext<CollapsibleState | null>(null)

function useCollapsible() {
  const context = React.useContext(CollapsibleContext)
  if (!context) throw new Error('Collapsible parts must be rendered inside <Collapsible.Root>')
  return context
}

function useControllableState<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const controlled = value !== undefined
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setUncontrolled(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [controlled ? value : uncontrolled, setValue] as const
}

export type RootProps = React.ComponentProps<'div'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Root({ open: openProp, defaultOpen = false, onOpenChange, ...props }: RootProps) {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange)
  const contentId = React.useId()
  const value = React.useMemo(() => ({ open, setOpen, contentId }), [open, setOpen, contentId])
  return (
    <CollapsibleContext.Provider value={value}>
      <div data-slot="collapsible" data-state={open ? 'open' : 'closed'} {...props} />
    </CollapsibleContext.Provider>
  )
}

export function Trigger({ onClick, ...props }: React.ComponentProps<'button'>) {
  const { open, setOpen, contentId } = useCollapsible()
  return (
    <button
      type="button"
      data-slot="collapsible-trigger"
      data-state={open ? 'open' : 'closed'}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event) => {
        onClick?.(event)
        setOpen(!open)
      }}
      {...props}
    />
  )
}

export function Content(props: React.ComponentProps<'div'>) {
  const { open, contentId } = useCollapsible()
  return open ? <div id={contentId} data-slot="collapsible-content" data-state="open" {...props} /> : null
}
```

```tsx
import * as Collapsible from './collapsible'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger className="data-[state=open]:font-bold">Details</Collapsible.Trigger>
  <Collapsible.Content>Shown when open</Collapsible.Content>
</Collapsible.Root>
```

Rules, each visible in the template:

- **Context, not `cloneElement`.** Context reaches parts at any depth, so consumers can wrap them
  in layout elements; `cloneElement` only reaches direct children.
- **Guarded hook.** Parts read state only through a `use<Name>` hook that throws a message naming
  the Root when rendered outside it. The context default is `null`, never a fake no-op value
  that hides the mistake.
- **Memoized value.** The Root passes a `useMemo` value so parts re-render only when state
  changes.
- **Controlled or uncontrolled.** The Root takes the triple `open`, `defaultOpen`, `onOpenChange`
  (or `value`, `defaultValue`, `onValueChange`) and owns the state only when the controlled prop
  is absent. Reuse the repo's `useControllableState` when it has one, such as Radix's.
- **Data attributes.** Each part sets `data-slot="<component>-<part>"` so it can be targeted, and
  `data-state` (`open`/`closed`, `active`/`inactive`, `checked`/`unchecked`) so consumers style
  states with selectors like `data-[state=open]:`. State-specific class props such as
  `openClassName` are what this replaces.
- **Native props.** Each part takes `React.ComponentProps<'element'>` and spreads the rest onto
  its element, so `className`, `aria-*`, `ref` and handlers work without new props (on React 18,
  wrap the part in `forwardRef` for `ref`). A part composes the handlers it sets: call the
  consumer's `onClick`, then its own.
- **Parts own behavior.** The part that renders the element sets its ARIA, focus handling and
  event wiring; the consumer never wires them up.
- **Callbacks in handlers.** Report changes (`onOpenChange`, `onValueChange`) from the event
  handler that caused them, not from an effect watching state.
- **Standard names.** `Root` holds state; `Item` wraps one entry; `Trigger` initiates (open,
  close, toggle); `Content` is what shows or hides; `Header`, `Body`, `Footer` for regions;
  `Title`, `Description` for text. Export parts from one module and import it as a namespace
  (`import * as Accordion`) so call sites read `Accordion.Root`, `Accordion.Trigger`.

If the Root carries a typed value its items must match (a `RadioGroup<'light' | 'dark'>` whose
items take `value`), read [references/typed-factory.md](references/typed-factory.md): JSX children
do not inherit the parent's type parameter.

If a part renders an interactive element consumers may want to swap (a `Trigger` that should be
their router `Link` or their `Button`), read [references/as-child.md](references/as-child.md) and
give it an `asChild` prop.

## 3. Check

Done when every part passes all of these:

- It reads shared state only through the guarded hook, and rendering it outside the Root throws
  a message naming the Root.
- It accepts its element's native props and forwards them, `className` and `ref` included.
- It carries `data-slot`, and `data-state` when it has a visual state.
- The Root works both with and without its controlled prop.
- It works when wrapped in an extra `<div>` inside the Root.
- Its ARIA attributes and keyboard behavior come from the part, not the call site, and come
  from the repo's headless library when it has one.
- A typed value, if any, is checked at every item: a wrong literal on one item is a type error.
