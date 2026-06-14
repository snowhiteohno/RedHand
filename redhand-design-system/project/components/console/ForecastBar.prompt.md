The product's one bold risk indicator. A tall vertical bar that rises and shifts color as the agent approaches a learned failure state.

```jsx
<ForecastBar value={0.86} matchedProbe="probe-22" />
```

`value` is the evaluator's real `risk_forecast` (0..1). Color ramp: green below 0.33, amber 0.33-0.66, crimson above. When it crosses into amber it surfaces the `matchedProbe` label. This is the *only* risk dial — never add a second gauge beside it.
