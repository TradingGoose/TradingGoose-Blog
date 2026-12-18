indicator('Paper Trade EMA Cross')

const fast = ta.ema(close, 9)
const slow = ta.ema(close, 21)
plot(fast, 'Fast EMA')
plot(slow, 'Slow EMA')
trigger('bullish_cross', {
  condition: ta.crossover(fast, slow),
  input: 'Trend Trigger',
  signal: 'long',
  position: 'aboveBar',
  color: '#22c55e',
})
