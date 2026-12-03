# Typed factory

A generic Root infers its type parameter from `value` and `onChange`, but its items cannot see it:
JSX children never inherit a parent's type parameter. A generic item then needs an annotation at
every use (`<RadioGroupItem<ThemeValue> value="light">`), and a forgotten one silently widens to
`string`.

Export a **factory** instead of the parts. Called once with the type, it returns the Root and
item typed together. It does nothing at runtime beyond wrapping the parts in an object.

```tsx
import * as React from 'react'

type GroupValue = string | number

type RadioGroupState = { value: GroupValue; onValueChange: (value: GroupValue) => void }

const RadioGroupContext = React.createContext<RadioGroupState | null>(null)

function useRadioGroup() {
  const context = React.useContext(RadioGroupContext)
  if (!context) throw new Error('RadioGroupItem must be rendered inside <RadioGroup>')
  return context
}

type RadioGroupProps<T extends GroupValue> = React.ComponentProps<'div'> & {
  value: T
  onValueChange: (value: T) => void
}

type RadioGroupItemProps<T extends GroupValue> = Omit<React.ComponentProps<'button'>, 'value'> & {
  value: T
}

function RadioGroup<T extends GroupValue>({ value, onValueChange, ...props }: RadioGroupProps<T>) {
  const state = React.useMemo(
    () => ({ value, onValueChange: onValueChange as (value: GroupValue) => void }),
    [value, onValueChange],
  )
  return (
    <RadioGroupContext.Provider value={state}>
      <div role="radiogroup" {...props} />
    </RadioGroupContext.Provider>
  )
}

function RadioGroupItem<T extends GroupValue>({ value, onClick, ...props }: RadioGroupItemProps<T>) {
  const group = useRadioGroup()
  return (
    <button
      type="button"
      role="radio"
      aria-checked={group.value === value}
      onClick={(event) => {
        onClick?.(event)
        group.onValueChange(value)
      }}
      {...props}
    />
  )
}

export const createRadioGroup = <T extends GroupValue = never>(): {
  RadioGroup: (props: RadioGroupProps<T>) => React.ReactElement
  RadioGroupItem: (props: RadioGroupItemProps<T>) => React.ReactElement
} => ({ RadioGroup, RadioGroupItem })
```

The `never` default makes the type parameter mandatory in practice: called without one, the
factory returns parts that accept no value at all.

```tsx
type ThemeValue = 'system' | 'light' | 'dark'

const Theme = createRadioGroup<ThemeValue>()

<Theme.RadioGroup value={theme} onValueChange={setTheme}>
  <Theme.RadioGroupItem value="light">Light</Theme.RadioGroupItem>
  <Theme.RadioGroupItem value="wrong">Oops</Theme.RadioGroupItem> {/* type error */}
</Theme.RadioGroup>
```

- Call the factory at module scope, next to the value's type.
- Export only the factory, so no one can reach the untyped parts.
- The cast inside the Root is the one place the types are loosened; the factory's return type
  re-tightens them for every consumer.
- It is not airtight: items from a differently typed factory still render inside this Root. It
  stops the accidental mismatch, which is the common one.
