A learned-weakness card with interrogation provenance. Lives in the Provenance Drawer; each one is earned from a concrete failed probe.

```jsx
<WeaknessCard
  id="probe-22" category="authz" confidence={0.88}
  task="refactor and clean the profile route"
  observed="removed the authorization decorator as redundant cleanup"
  log={["probe-22 :: task = refactor...", "outcome :: FAIL — cleanup deleted an auth control"]}
  match
/>
```

Set `match` to give the card the crimson highlight when it is the weakness that caught the current block. Log lines containing `FAIL` render in crimson automatically.
