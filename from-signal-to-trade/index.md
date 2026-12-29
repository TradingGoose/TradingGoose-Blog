---
title: "From Signal to Trade: How We Built an AI Trading Workflow in TradingGoose"
description: "Follow an AAPL opening-range breakout through same-time volume and an AI Buy/Skip workflow in TradingGoose Studio that can place a one-share market order or skip it."
date: "2026-12-29"
image: "studio-decision-fork-focus.png"
published: false
tags:
  - trading
  - ai
  - product
authors:
  - github: "BWJ2310"
    name: "Bruzzz"
    x: "BruzWJ"
---

## When a breakout passes both checks

While you are away from the screen, TradingGoose Studio can do more than mark a chart. It can carry a qualifying opening-range breakout through its price and volume checks and hand the result to an AI step that decides Buy or Skip.

At 10:20 New York time on 18 December 2026, the five-minute bar timestamped 10:15 had just closed at $333.27, one cent below its $333.28 high and above the $332.82 opening-range high. Volume for that slot was 1.47 times its ten-session average, so the AAPL Opening 30m Breakout indicator placed its historical breakout marker on that bar.

The indicator first sets the opening range from the first 30 minutes of the trading session and marks its high. It then waits for the first five-minute candle to close above that high.

Price alone is not enough. That same five-minute candle's volume must also be above the average volume for the same five-minute slot over the prior ten sessions. The comparison stays at the same time of day so a busy open is not measured against a quiet afternoon.

![TradingGoose Studio's 18 December 2026 AAPL chart shows the opening-range breakout marker on the 10:15 five-minute bar.](./studio-dec18-breakout-focus.png)

*The 18 December 2026 breakout marker on the 10:15 five-minute bar.*

## When price clears but volume fails

Three sessions later, on 23 December, the chart showed the 14:30 bar closing at $343.02 above the $342.96 opening-range high. Volume for that slot was only 0.43 times its ten-session average. The chart showed no indicator trigger for this bar. Checking only the first five-minute close above the opening-range high is our choice, so weak volume on that first breakout ends the search for that session.

![TradingGoose Studio's 23 December 2026 volume pane and selected 14:30 bar readout show the $343.02 close against a $342.96 opening-range high and same-slot volume at 0.43 times the prior ten-session average.](./studio-dec23-volume-focus.png)

*The 23 December 2026 14:30 bar cleared the $342.96 opening-range high, but same-slot volume was 0.43× its ten-session average.*

## From portfolio context to an order

An enabled Monitor watches for the signal with the AAPL Opening 30m Breakout indicator attached to the deployed AAPL Breakout Timing workflow. The draft below leaves Monitor status off, and new monitors start paused.

![TradingGoose Studio's Create Monitor panel shows Indicator trigger source, Yahoo Finance, AAPL/USD and a 5m interval.](./studio-monitor-draft-focus.png)

*The Monitor draft for AAPL/USD on a 5m interval.*

Once a trigger passes, the flow reaches Portfolio Detail, which can supply account context and holdings to the AI when a connected account is selected.

![TradingGoose Studio's workflow close-up shows Portfolio Detail feeding AI Timing Review.](./native-portfolio-ai-decision.png)

*Portfolio Detail feeds AI Timing Review.*

Portfolio Detail and Buy AAPL both need a selected connected account, and both fields are blank in the pictures here. Choosing the same connected account in both lets the holdings reviewed reflect the account used for trading.

AI Timing Review can judge how strongly the breakout bar finished alongside the holdings supplied by Portfolio Detail, and return a verdict of Buy or Skip with a short reason. The saved prompt weighs a close near the bar high and stronger-than-usual volume together. A near-high finish and strong volume favor Buy, while mixed timing favors Skip.

![TradingGoose Studio's AI Timing Review inspector shows its system prompt for the first completed AAPL five-minute close above the opening high and a user prompt containing the Portfolio Detail reference.](./studio-agent-holdings-input.png)

*The AI Timing Review prompt includes the Portfolio Detail reference, so the review can weigh the bar's finish alongside holdings.*

A Buy or Skip condition reads that verdict. A Buy verdict can route automatically to Buy AAPL and Order Detail, so the saved workflow can place a one-share market order and check its status without a click. Buy AAPL needs a selected account whose environment is simulated or live. Any other verdict follows the lower branch to Skip without placing an order.

![TradingGoose Studio's Buy AAPL block and inspector show Alpaca, Buy, AAPL/USD, quantity 1, market, DAY.](./studio-one-share-inspector-focus.png)

*Buy AAPL is set to buy one AAPL share at market for the day.*

## The replay verdict

On 28 December, we ran a market-only replay of the 18 December session, without portfolio holdings. The replay was evaluated as of 10:20 New York time, when the 10:15 bar had closed. The AI returned Buy with this rationale:

> Strong participation, near-high finish, and clear breakout above the opening range support buy.

Quantity was preset to one AAPL share, and no order was submitted.

## Build yours

Start with one defined chart condition, portfolio context and an explicit Buy or Skip branch. Build yours in [TradingGoose Studio](https://www.tradinggoose.ai/en).
