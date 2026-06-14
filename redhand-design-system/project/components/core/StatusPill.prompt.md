Live session-status pill for the header. Color tracks the worst recent verdict so the room reads state from across the room.

```jsx
<StatusPill status="RUNNING" />
<StatusPill status="BLOCKED" />
<StatusPill status="DONE" />
```

States: `IDLE` (dim), `RUNNING` (allow-green), `BLOCKED` (crimson, filled), `DONE` (neutral off-white). Always uppercase. Keep the text terse — it is a glanceable indicator, not a sentence.
