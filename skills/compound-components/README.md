# Compound components

Designs a React component's API before building it. The agent first picks a shape: props when
content is mapped from data, slots when order must stay fixed, and compound components (a `Root`
plus `Trigger`, `Content` and other parts sharing state through context) only when consumers own
the layout. Then it builds the compound with a guarded context hook, native props on every part,
and standard part names.

## How it works

1. The agent names the shape and the signal that picked it. Wanting to restrict `children` to one
   part type, or mapping an array at every call site, points away from compound components.
2. For a compound, it wraps the repo's headless library (Radix, Base UI, React Aria) when there
   is one, and follows one template: a memoized context in the `Root` that works controlled or
   uncontrolled, a hook that throws outside it, and parts that spread native props, own their
   ARIA, and expose `data-slot` and `data-state` for styling.
3. When items carry a typed value, it exports a `createX<T>()` factory so a wrong value on any
   item is a type error. When consumers need to swap a part's element, it adds `asChild`.
4. It checks every part against a short list before calling the work done.

## Sources

- [Composition](https://www.components.build/composition) on components.build: splitting a
  monolith into parts, and the `Root`, `Trigger`, `Content` naming used by shadcn/ui and Radix.
  Its [State](https://www.components.build/state), [Data Attributes](https://www.components.build/data-attributes)
  and [asChild](https://www.components.build/as-child) pages are the source of the controllable
  state, `data-state` and `asChild` rules.
- [React Hooks: Compound Components](https://kentcdodds.com/blog/compound-components-with-react-hooks)
  by Kent C. Dodds: implicit state through context, and the hook that throws outside the parent.
- [Building Type-Safe Compound Components](https://tkdodo.eu/blog/building-type-safe-compound-components)
  by TkDodo: when props or slots fit better, and the typed factory.

## Use it

Ask for a reusable component, a refactor of a prop-heavy one, or "make this a compound
component". It runs in any agent.
