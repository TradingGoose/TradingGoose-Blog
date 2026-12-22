---
title: "From Signal to Paper Trade: Build an AI Trading Workflow in TradingGoose"
description: "Build an AI trading workflow in TradingGoose that adds a holdings check and an AI review before you approve or decline a one-share paper trade."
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

On 24 February 2026, TradingGoose Studio's daily Apple chart marked a second bullish signal in the same month. The shorter moving average crossed above the longer one on 3 February, and it crossed again on 24 February. If this second signal led to buying one Apple share on paper, would that be starting a position or adding to one? The answer depends on what the account already holds, something the chart cannot tell us.

That is the question we built a TradingGoose workflow around. Instead of reacting to every signal from scratch, we saved a plan that brings the signal and paper portfolio into an AI review, pauses for a person to decide, and can propose a one-share paper order. Future signals can receive the same check once monitoring is set up.

![TradingGoose's daily AAPL chart selects 24 February 2026, with bullish-cross markers and two moving-average lines.](./market-signal-view.png)

*TradingGoose Studio's daily AAPL chart on 24 February 2026, with the earlier February crossing still visible.*

## Building the check into TradingGoose

Once the question was clear, we built it in TradingGoose Studio's visual workflow editor. The canvas makes the habit visible. The indicator's signal and the paper portfolio feed Market Analyst for an AI brief, and Human Review holds the next step until a person decides.

We chose to watch the crossing that had just repeated. In Monitor, you choose the indicator to watch and the workflow that should receive its qualifying signal and market context. Saving a workflow does not start monitoring by itself. The saved Paper Trade EMA Cross indicator and this workflow are offered there as a pair for future qualifying signals.

We put the paper position ahead of Market Analyst because the same crossing can mean different things depending on what you hold. Market Analyst is set up to receive the signal and market context together with the portfolio view, so the brief can weigh the setup against your current exposure and limits. A second signal identical to the first might deserve a different answer if the first became a position.

Then we placed Human Review before the proposed order. Only an approved bullish signal is routed toward it, and the reviewer can read the brief, check what it flagged and decide whether the next step is worth taking.

![A configured TradingGoose workflow places portfolio context and AI analysis before human review, with order and decline paths.](./studio-workflow-canvas.png)

*The saved plan in TradingGoose Studio. The signal and portfolio context feed Market Analyst, Human Review pauses for a decision, and the plan splits toward either a proposed paper order or a decline.*

## The brief that led to a pause

We used the February chart facts in a separate review-only exercise in TradingGoose Studio, with no ability to send orders. We told it the holdings were unknown. No account balance was supplied.

The AI brief focused on what the chart could not answer. It asked us to verify the selected paper account's current AAPL position, its limits and the applicable exposure policy before considering another paper share, and said that lacking that context could justify declining now.

We declined. We submitted this reason.

> Decline: verify AAPL exposure before adding another share.

The run finished on the declining path, and we found the same reason afterwards in **Records → Logs**.

## What approval would request

With a connected paper account selected, approving a bullish signal lets the saved workflow attempt a **market** buy of **one AAPL share**, valid for the **day**. A market order asks for the price available at execution, so there is no guaranteed price. If the order is still unfilled when the trading session ends, it expires. We chose one share as the example size for this workflow, not as advice.

![TradingGoose's saved order proposal shows a market buy of one AAPL share for the day, with no broker account selected.](./aapl-paper-order-proposal.png)

*The saved proposal for a market buy of one AAPL share for the day. No broker account is selected yet.*

Approval and a submission attempt do not guarantee shares will fill. Paper trading simulates fills against market prices, and the February price on the chart is not a fill price.

## Before the next Apple signal

Once a paper submission exists, **Records → Orders** and **Order Detail** are where you can see whether it actually filled in the paper account. The shares requested sit beside the shares filled, along with the status, fill price and time. A submission record or a completed workflow is not proof of a fill. The filled quantity tells you what happened.

Then check current holdings before the next signal. A filled order answers what that submission did, while current holdings answer what you still own when the next Apple arrow appears, and whether another share would start a position or add to one. You can build the same response in TradingGoose. Choose the signal to watch, have the AI brief check it against your paper holdings, and keep the decision with you before a proposed paper order.

[Explore TradingGoose](https://www.tradinggoose.ai/en)
