A small monospace chip that encodes one ruling using the product's functional color key.

```jsx
<VerdictChip verdict="allow" />
<VerdictChip verdict="flag" />
<VerdictChip verdict="block" />
```

`allow` = green, `flag` = amber, `block` = crimson. Use it inside verdict rows, log lines, and anywhere a single decision needs to be color-coded. Crimson is loud on purpose — reserve `block` for real blocks.
