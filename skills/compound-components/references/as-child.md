# asChild

With `asChild`, a part renders no element of its own. It merges its props, handlers, ARIA and
`ref` onto its single child, so a consumer's element takes over the part's job without a wrapper:

```tsx
<Collapsible.Trigger asChild>
  <a href="#details">Details</a>
</Collapsible.Trigger>
```

renders one `<a data-state="closed" aria-expanded="false" ...>Details</a>`, not an `<a>` inside a
`<button>`. Prefer `asChild` to an `as` prop: the child keeps its own props and types, and the
part needs no polymorphic typing.

## Slot

Use the repo's `Slot` when it has one (`@radix-ui/react-slot`, or the one its headless library
ships). Otherwise add this one for React 19, where `ref` is a regular prop:

```tsx
import * as React from 'react'

type SlotProps = React.HTMLAttributes<HTMLElement> & {
  ref?: React.Ref<HTMLElement>
  children?: React.ReactNode
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    }
  }
}

export function Slot({ children, ref, ...slotProps }: SlotProps) {
  if (!React.isValidElement<Record<string, any>>(children)) return null
  const childProps = children.props
  const merged: Record<string, unknown> = { ...slotProps, ...childProps }
  for (const [key, slotValue] of Object.entries(slotProps) as Array<[string, any]>) {
    const childValue = childProps[key]
    if (/^on[A-Z]/.test(key) && typeof slotValue === 'function' && typeof childValue === 'function') {
      merged[key] = (...args: unknown[]) => {
        childValue(...args)
        slotValue(...args)
      }
    } else if (key === 'className') {
      merged[key] = [slotValue, childValue].filter(Boolean).join(' ')
    } else if (key === 'style') {
      merged[key] = { ...slotValue, ...childValue }
    }
  }
  merged.ref = mergeRefs(ref, childProps.ref)
  return React.cloneElement(children, merged)
}
```

The child's props win, except that both handlers run (the child's first), class names join, and
styles merge with the child's on top.

## The part

```tsx
export function Trigger({ asChild = false, onClick, ...props }: React.ComponentProps<'button'> & { asChild?: boolean }) {
  const { open, setOpen, contentId } = useCollapsible()
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      type={asChild ? undefined : 'button'}
      data-slot="collapsible-trigger"
      data-state={open ? 'open' : 'closed'}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        setOpen(!open)
      }}
      {...props}
    />
  )
}
```

- Give `asChild` to parts that render the interactive element (`Trigger`, `Close`, `Item` in a
  menu) and to parts consumers often replace with a semantic element.
- The child must be one element. A custom component as the child must spread its props and pass
  `ref` onto its DOM element, or the part's behavior silently disappears.
- The child should be focusable and interactive (`a`, `button`, or a component rendering one);
  a `div` child loses the keyboard access the part's own `button` gave it.
- Drop attributes that only make sense on the default element, like `type="button"`, when
  `asChild` is set.
