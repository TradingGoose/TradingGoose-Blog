---
title: "From Signal to Trade: How We Built an AI Trading Workflow in TradingGoose"
description: "See how we built an AI trading workflow in TradingGoose that adds a holdings check and an AI brief before you approve or decline a one-share trade."
date: "2026-12-22"
image: "studio-workflow-canvas.png"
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

## When the same alert appears again

By 24 February 2026, Apple had rebounded $11.56 over three sessions, from $260.58 on 19 February to $272.14 on 24 February. On that day, TradingGoose Studio's daily chart with Yahoo Finance prices marked the 9-day exponential moving average crossing above the 21-day exponential moving average, a late alert after the rebound. The indicator labels that a bullish cross. Would we add a share after that run?

The chart had marked the same cross earlier in the month. On 3 February, the close was $269.48, and three trading days later, on 6 February, it was $278.12. Whether the 24 February alert meant a first share or another one depended on what the account already held, and the chart cannot tell us.

That question is what we built a TradingGoose workflow around. With a connected account, configure and enable [Monitor](https://docs.tradinggoose.ai/en/triggers/indicator) with the AAPL EMA Cross indicator and the deployed workflow as its target, so future alerts receive the same check.

![TradingGoose's daily AAPL chart labels 3 February 2026 and 24 February 2026, with bullish-cross markers and fast and slow EMA lines.](./market-signal-view.png)

*TradingGoose Studio's daily AAPL chart with the 24 February 2026 crosshair selected at the second labeled bullish cross. The 3 February 2026 crossing is also marked.*

## Building the check in TradingGoose

In TradingGoose Studio's visual workflow editor, the alert from the chart's AAPL EMA Cross indicator and the Portfolio Detail block feed an AI step called Market Analyst. Choose the same account in Portfolio Detail and Buy AAPL so the brief reflects those holdings. We asked Market Analyst to check the setup against portfolio exposure and flag reasons to reconsider before preparing a brief for [Human Review](https://docs.tradinggoose.ai/en/blocks/human_in_the_loop), where the reviewer decides whether the next step is worth taking before any order is attempted. We did not give it account limits or an exposure policy.

We placed Human Review and the Approval Gate before the order. The gate is designed so only an approved bullish alert is routed toward Buy AAPL. Any other decision follows the decline path to Rejected - No Order.

![A configured TradingGoose workflow places portfolio context and AI analysis before human review, with branches to Buy AAPL or Rejected - No Order, and the Portfolio Detail and Buy AAPL Broker Account fields are blank.](./studio-workflow-canvas.png)

*The saved Signal to Trade workflow in TradingGoose Studio. The alert and portfolio context feed Market Analyst, Human Review pauses for a decision, and the plan splits toward Buy AAPL or a decline.*

## The brief that led to a pause

In December, we ran a separate review in TradingGoose Studio using the February chart facts through 24 February. It had no broker step, and no holdings or account limits were supplied.

The AI brief asked us to verify the selected account's current AAPL position, its limits and the applicable exposure policy before considering another share, and said that lacking that context could justify declining now.

We declined, submitting this reason.

> Decline: verify AAPL exposure before adding another share.

The run finished on the declining path, and the reason was preserved in the final output. For your own runs, you can find it in [Records → Logs](https://docs.tradinggoose.ai/en/execution/logging).

![Replay output labeled Declined - No Order shows the reason to verify AAPL exposure before adding another share and the decision declined.](./aapl-review-decline.png)

*The replay's final output records the declined decision and the reason submitted at review.*

Apple closed at $264.18 on 27 February, three trading days after the alert. Those later candles are hindsight and were not part of what we supplied.

## What approval would request

With the same account selected in Buy AAPL, approving a bullish alert lets the workflow attempt a market buy of one AAPL share, valid for the day. The account's environment determines whether an order is simulated or live. We chose one share as the example size.

![TradingGoose's saved Buy AAPL proposal shows a market buy of one AAPL share for the day, with no broker account selected.](./aapl-order-proposal.png)

*The saved Buy AAPL proposal for one AAPL share at market for the day. The broker account is blank.*

## Before the next Apple alert

After a submission, **Records → Orders** is where to find the order, and the workflow's **Order Detail** step fetches the latest broker status and filled quantity. Compare the shares requested with the shares filled, along with the fill price and time. Fill price can vary, so recheck open orders. Then check current holdings before the next alert. A fill answers what that order did, while holdings answer what you still own and whether another share would start a position or add to one.

You can build the same flow in TradingGoose. Choose the alert to watch, have the AI brief check your holdings, and keep the decision with you before an order.

[Explore TradingGoose](https://www.tradinggoose.ai/en)
