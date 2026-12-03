# UI guidelines

## Theme

Tokens are CSS variables in `src/styles/tokens.css`, defined for `:root` (light) and `.dark`. Components use the
Tailwind names mapped in `index.css`: `bg-surface`, `bg-muted`, `text-ink`, `text-ink-2`, `border-line`, `bg-brand`,
`text-ok`, `text-bad`, `text-warn`. Never hardcode colors in components.

- `index.html` sets the `dark` class before first paint from LocalStorage or `prefers-color-scheme`.
- `ThemeProvider` toggles the class in a layout effect, so child effects always read the new tokens.
- Cytoscape cannot read CSS variables, so `graphAdapter.readGraphTokens` reads them with `getComputedStyle` and the
  graph restyles itself when the theme changes.

## Graph semantics

| Meaning | Treatment |
|---|---|
| Initial state | Incoming arrow labelled Start |
| Accepting state | Double circle, always, even when inactive |
| Active state | Primary outline, tinted fill, glow |
| Visited state | Teal outline and light fill |
| Transition just used | Thick green edge |
| ε-closure transition just used | Thick primary edge |
| Earlier transitions | Teal edge |
| ε-transition | Dashed edge labelled ε |
| Final accepted or rejected | Active states take a green or red outline |

Parallel transitions between the same two states share one edge labelled like "0, 1". Highlighting still works per
transition because the edge keeps every transition id.

## Accessibility

- Semantic buttons, labels and headings. Skip link and focus moved to the page on route change.
- Icon-only buttons have an `aria-label` and a tooltip.
- Accept and reject always include an icon and a word. The result banner is a polite live region.
- Visible focus ring on every control. Reduced motion disables transitions.
- The state diagram has a text label and a transition table with the same content.
- Playback keys: Left, Right, Space, R and `/` (ignored while typing).

## Responsive layout

- Desktop (1024 px and up): three columns (controls, graph, inspector) and a bottom input and playback panel.
- Smaller: graph first, then input and playback, then collapsible drawers for the inspector and automaton details.
- Wide tables and the trace scroll inside their own container, so the page never scrolls sideways.
