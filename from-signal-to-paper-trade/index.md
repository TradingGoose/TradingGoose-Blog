---
title: "From Signal to Paper Trade: Build an AI Trading Workflow in TradingGoose"
description: "Build an AI trading workflow in TradingGoose that adds a holdings check and an AI brief before you approve or decline a one-share paper trade."
date: "2026-12-22"
image: "studio-workflow-canvas.png"
published: false
tags:
  - trading
  - ai
  - paper-trading
  - product
authors:
  - github: "BWJ2310"
    name: "Bruzzz"
    x: "BruzWJ"
---

## When the same signal appears again

On 24 February 2026, TradingGoose Studio's daily Apple chart marked a second bullish signal in the same month. The 9-day exponential moving average crossed above the 21-day exponential moving average on 3 February, and it crossed again on 24 February. If the second signal led to buying one Apple share, would that be a first share or another one? Paper trading lets you explore that purchase with simulated fills. It uses market quotes to simulate the buy without spending real money. What the account already holds decides the answer, and the chart cannot tell us.

That question is what we built a TradingGoose workflow around. A connected paper account is required for the portfolio context and for any paper order to follow. Once saved, the workflow can give future signals the same check when monitoring is set up.

![TradingGoose's daily AAPL chart selects 24 February 2026, with the earlier 3 February 2026 bullish cross, EMA 9/21 markers and two moving-average lines.](./market-signal-view.png)

*TradingGoose Studio's daily AAPL chart with the 24 February 2026 crosshair selected at the second bullish cross. The earlier 3 February 2026 crossing is still visible.*

## Building the check into TradingGoose

In TradingGoose Studio's visual workflow editor, the signal from the chart's indicator and the paper portfolio feed an AI step called Market Analyst. Market Analyst prepares a short brief for [Human Review](https://docs.tradinggoose.ai/en/blocks/human_in_the_loop), where the reviewer decides whether the next step is worth taking before any paper order is attempted.

We chose to build around the crossing that repeated. The saved Paper Trade EMA Cross indicator marks that 9/21 cross on the daily Apple chart. For the AI, we chose the Monitor signal and the Portfolio Detail view as inputs in Market Analyst's prompt. We didn't give it account limits or an exposure policy, so any question about limits has to come back to the reviewer.

Next we placed Human Review and the Approval Gate before the order. In Human Review, approval defaults to false, and the reason is text the reviewer can write. Only an approved bullish signal is routed toward Paper Order - Account Required. Any other decision follows the decline path. Before running the workflow, select the same connected paper account in both Portfolio Detail and Paper Order - Account Required so a paper submission can follow.

![A configured TradingGoose workflow places portfolio context and AI analysis before human review, with order and decline paths.](./studio-workflow-canvas.png)

*The saved plan in TradingGoose Studio. Both Broker Account selections are blank. Human Review pauses for a decision, and the plan splits toward either a proposed paper order or a decline.*

![TradingGoose Studio's workflow canvas shows Human Review feeding Approval Gate, with an upper branch to Paper Order - Account Required and a lower branch to Rejected - No Order.](./aapl-review-decision-branches.png)

*The canvas close-up around Human Review and Approval Gate. The upper branch leads toward Paper Order - Account Required for an approved bullish signal, and the lower branch leads to Rejected - No Order for other decisions.*

Deploy your workflow first. Then open [Monitor](https://docs.tradinggoose.ai/en/triggers/indicator) and choose Yahoo Finance, the AAPL listing, the one-day interval, Paper Trade EMA Cross and the deployed Signal to Paper Trade workflow as the target. Enabling the monitor is a separate step, and saving the workflow does not start monitoring. Enable it when you're ready to watch for future qualifying signals.

## The brief that led to a pause

For the decision, we used a separate manual replay of the February facts in TradingGoose Studio. It had no broker action, the holdings were unknown and no account limits were provided.

The AI brief focused on what the chart could not answer. It asked us to verify the selected paper account's current AAPL position, its limits and the applicable exposure policy before considering another paper share, and said that lacking that context could justify declining now.

We declined. We submitted this reason.

> Decline: verify AAPL exposure before adding another share.

The run finished on the declining path, and the same reason was preserved in the final output. For your own runs, you can find the reason in [Records → Logs](https://docs.tradinggoose.ai/en/execution/logging).

## What approval would request

With a connected paper account selected, approving a bullish signal lets the saved workflow attempt a **market** buy of **one AAPL share**, valid for the **day**. A market order asks for the price available at execution, so there is no guaranteed price. For this proposal, the DAY order is eligible during regular trading hours, and any unfilled remainder is canceled after that session closes. If placed after the close, it queues for the next trading day. We chose one share as the example size, not as advice.

![TradingGoose's saved order proposal shows a market buy of one AAPL share for the day, with the broker account blank.](./aapl-paper-order-proposal.png)

*The saved proposal for a market buy of one AAPL share for the day. The broker account is blank.*

Approval and a submission attempt do not guarantee a fill. Paper trading simulates fills, and the February price on the chart is not a fill price.

## Before the next Apple signal

Once a paper submission exists, find it in **Records → Orders** and confirm the order is in the paper environment. The workflow's **Order Detail** step fetches the latest broker status and filled quantity. Compare the shares requested with the shares filled, along with the fill price and time. If a linked workflow log is available, check that as well. The filled quantity tells you what happened, regardless of a submission record or completed workflow status.

Then check current holdings before the next signal. A filled order answers what that submission did, while current holdings answer what you still own when the next Apple arrow appears, and whether another share would start a position or add to one. You can build the same response in TradingGoose. Choose the signal to watch, have the AI brief check it against your paper holdings, and keep the decision with you before a proposed paper order.

[Explore TradingGoose](https://www.tradinggoose.ai/en)
