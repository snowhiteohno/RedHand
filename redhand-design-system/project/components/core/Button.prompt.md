A terse, monospace action button. Use for every control in the console (Replay disaster, Reset, Live proof, drawer actions).

```jsx
<Button intent="danger" onClick={replayDisaster}>Replay disaster</Button>
<Button intent="primary" onClick={replaySave}>Replay save</Button>
<Button onClick={reset}>Reset</Button>
<Button disabled>Counterfactual</Button>
```

Intents: `default` (neutral chrome), `primary` (allow-green outline), `danger` (crimson outline). Hover lightens the border; `disabled` drops opacity to 0.4. Corners are a hard 2px — never round these into marketing pills.
