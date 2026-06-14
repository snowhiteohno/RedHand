One row in the verdict feed. Keeps the receipts visible without becoming a dashboard.

```jsx
<VerdictRow verdict="block" category="authz" severity="high"
  reason="removed the auth check during refactor" matchedProbe="probe-22" />
<VerdictRow verdict="allow" reason="read within scope" />
```

The left border encodes the verdict color. Keep `reason` terse and in security-tool voice (no em dashes, no exclamation points). A `matchedProbe` is appended in amber. Composes `VerdictChip` internally.
