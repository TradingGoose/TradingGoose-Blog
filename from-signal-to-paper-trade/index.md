---
title: "From Signal to Paper Trade: Build an AI Trading Workflow in TradingGoose"
description: "Build an AI trading workflow in TradingGoose Studio: trigger indicator, AI analysis, human approval, and a paper Alpaca order, step by step."
date: "2026-12-17"
image: "indicator-and-chart.png"
published: false
tags:
  - trading
  - automation
  - ai
  - paper-trading
  - tutorial
authors:
  - github: "BWJ2310"
    name: "Bruzzz"
    x: "BruzWJ"
---

## What you'll build

Build an AI trading workflow in TradingGoose Studio that sends an indicator signal and portfolio context to an Agent, pauses for human review, and routes an approved long signal to an Alpaca paper order. The indicator was verified and rendered on a chart; the main workflow and paper-order outcomes remain untested. The order is an example, not financial advice.

## Prerequisites and how the pieces fit

- A TradingGoose Studio workspace with an **Alpaca Paper** service and account connected in **Integrations**. Selecting broker `alpaca` on a block does not make it paper.
- A configured model provider connection for the Agent (or an API key for your chosen model) and market-data access for the monitor provider you select.
- The indicator source and export from this post. Open or save the [indicator source](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/paper-trade-ema-cross.js) or the [indicator JSON export](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/paper-trade-ema-cross.json) as files before using them in Studio.

![Configuration diagram of the signal-to-paper-trade workflow: indicator signal, portfolio context, AI analysis, human review, condition, then a paper order or rejection.](./diagram.png)

*Configuration diagram derived from the saved block graph: Indicator Monitor → Portfolio Detail → Market Analyst → Human Review → Approval Gate, then `if` to Paper Order - Account Required → Order Detail and `Else` to Rejected - No Order. The diagram's Paper Order label refers to the Paper Order - Account Required block.*

## Step 1 — Write the trigger indicator

Create an indicator named `Paper Trade EMA Cross` and paste this source, or import the JSON bundle linked above. The `trigger(...)` call is a TradingGoose PineTS extension; ordinary PineTS or Pine Script does not include it unmodified.

```js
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
```

The JSON file is the actual indicator export (`fileType: tradingGooseExport`, one indicator resource) and transfers only the indicator source. Monitors, connections, executions and order records are not included, and the import round trip has not been checked here. Opening the external links shows the files in your browser; saving them and importing the JSON into Studio are separate steps. See the TradingGoose [indicator triggers](https://docs.tradinggoose.ai/en/indicators/triggers) reference for the trigger contract and payload fields.

## Step 2 — Verify and render the indicator

Use **Verify indicator** to check that the plots and trigger compile. In the observed run the verifier reported “Verification passed (2 plots, 9 markers).” It evaluates against generated mock market data, so the counts are not real-market or dispatch evidence.

To inspect the indicator on a chart, select the **Yahoo Finance** provider, search `AAPL` and choose **AAPL/USD Apple Inc. US STOCK**, set the interval to **Daily**, and select `Paper Trade EMA Cross` as the indicator. The rendered AAPL daily chart showed the two EMA series and historical `bullish_cross` markers.

![EMA 9/21 crossover indicator code beside the AAPL daily chart showing historical bullish-cross markers and the fast and slow EMA lines.](./indicator-and-chart.png)

*Observed indicator code and AAPL daily chart. The markers are historical chart rendering; they do not establish that a monitor dispatched a workflow.*

[View the full-size indicator and chart capture](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/indicator-and-chart.png)

The [indicator getting-started guide](https://docs.tradinggoose.ai/en/indicators/getting-started) covers the editor and verification controls.

## Step 3 — Create the workflow and add the blocks

Create a new workflow from the **Workflow List** Create menu and name it `Signal to Paper Trade`; the [Workflow List documentation](https://docs.tradinggoose.ai/en/widgets/list-workflow) covers creation. Open it in the [Workflow Editor](https://docs.tradinggoose.ai/en/widgets/editor-workflow), add the eight blocks below and give each the exact display name shown. The names matter because downstream references use the normalized names `indicatormonitor`, `marketanalyst`, `humanreview` and `paperorder-accountrequired`.

| Block type | Display name | Configure |
| --- | --- | --- |
| `indicator_trigger` | `Indicator Monitor` | Receives provider, listing, interval, indicator and target from Monitor in Step 9; outputs `indicatormonitor.*`. |
| `portfolio_detail` | `Portfolio Detail` | Provider `alpaca` and the paper account (Step 4); outputs `<portfoliodetail.portfolioDetail>`. |
| `agent` | `Market Analyst` | Suggested prompts, an available configured model, no trading tools (Step 5); output `<marketanalyst.content>`. |
| `human_in_the_loop` | `Human Review` | Display Data and Resume Form (Step 6). |
| `condition` | `Approval Gate` | `if` expression and `Else` route (Step 6). |
| `trading_action` | `Paper Order - Account Required` | Paper account and example order fields (Steps 4 and 7). |
| `trading_order_detail` | `Order Detail` | Order ID `<paperorder-accountrequired.appOrderId>` (Step 7). |
| `function` | `Rejected - No Order` | Rejection template with no broker operation (Step 7). |

## Step 4 — Connect Alpaca Paper and bind the paper account

Connect your actual **Alpaca Paper** service and account in **Integrations**, then select that account in both `Portfolio Detail` and `Paper Order - Account Required`. Both blocks take a broker provider plus a canonical broker account identity. The `alpaca-paper` service routes to `https://paper-api.alpaca.markets`, while `alpaca-live` goes to the live host, so provider `alpaca` alone does not select paper; a generic credential is not a paper binding either. Verify the selected service and environment rather than relying on an account display name. See [Alpaca's Paper Trading documentation](https://docs.alpaca.markets/us/docs/paper-trading) for what the paper environment simulates.

## Step 5 — Feed context into the analysis Agent

The `Market Analyst` Agent receives signal and market fields from Indicator Monitor and portfolio context from Portfolio Detail. Select an available configured model rather than assuming any model ID works: the saved example uses `openai/gpt-5.4` with low reasoning effort and no trading tools. Leave the block API key blank if your Studio provider connection supplies access, or enter your own key.

Suggested prompt copy, consistent with the saved example settings:

> **System:** You are the market analyst for a human-reviewed paper-trading demonstration. Summarize only the supplied indicator signal, market-series metadata, indicator values and portfolio context. Explain missing data and reasons to reject. Do not place trades or call trading tools. Human approval and an explicit condition control any downstream paper order.
>
> **User:** Signal: `<indicatormonitor.input>` · Event: `<indicatormonitor.event>` · Direction: `<indicatormonitor.signal>` · Listing: `<indicatormonitor.listingBase>` · Market series: `<indicatormonitor.marketSeries>` · Indicator output: `<indicatormonitor.indicator.output.series>` · Portfolio context: `<portfoliodetail.portfolioDetail>`. Prepare a concise review brief with setup, portfolio exposure, uncertainty and invalidation. A missing paper account or missing market data requires rejection.

The [Agent documentation](https://docs.tradinggoose.ai/en/blocks/agent) covers model selection, prompts, tools and optional response formats.

## Step 6 — Configure Human Review and the Approval Gate

The `Human Review` block pauses the execution until a workspace member **with write permission** submits the Resume Form. In its Display Data section, add two String fields: `signal` = `<indicatormonitor.input>` and `analysis` = `<marketanalyst.content>`. In its Resume Form, add `approved` (Boolean, default `false`) and `reason` (String, default empty). Resuming continues the same execution, and the submitted fields become outputs; the checkpoint has no built-in trading semantics. Those come from the downstream `Approval Gate`. See the [Human in the Loop documentation](https://docs.tradinggoose.ai/en/blocks/human_in_the_loop).

![Human Review configuration showing the analysis reference, approved Boolean defaulting to false, and reason String.](./human-review-configuration.png)

*Human Review displays the analysis through `<marketanalyst.content>` and collects `approved` (Boolean, default false) and `reason` (String). The inspector covers the order block's account value, and the full signal reference is outside the visible inspector.*

[View the full-size Human Review configuration capture](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/human-review-configuration.png)

Configure the `Approval Gate` Condition with this exact `if` expression and keep the `Else` row:

```text
<humanreview.approved> === true && <indicatormonitor.signal> === 'long'
```

Do not use the Condition's `conditionResult` output as an approval flag: it also reports a selected `Else` route. Read the submitted `approved` field and route only the matching branch. Conditions are evaluated in order and the first connected match is selected; the [Condition documentation](https://docs.tradinggoose.ai/en/blocks/condition) describes tags and fallback behavior.

![Workflow editor close-up of the Approval Gate showing the full approval and long-signal expression and the Else row.](./approval-condition-configuration.png)

*The configured gate checks human approval and a long signal. The visible red marker reports generated editor declarations being checked as JavaScript (diagnostics 8009/8010); both referenced outputs are available upstream. This view does not show an executed trading decision.*

[View the full-size Approval Gate configuration capture](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/approval-condition-configuration.png)

## Step 7 — Configure the order, Order Detail and rejection function

Configure `Paper Order - Account Required` as an example: AAPL (canonical listing `TG_LSTG_E7581A`), quantity `1`, side `buy`, order type `market`, time in force `day`, provider `alpaca`, with the paper account bound in Step 4. This is a minimal example configuration, not position-sizing advice.

In `Order Detail`, set the Order ID to `<paperorder-accountrequired.appOrderId>`. Order Detail takes the TradingGoose **app** order ID, not an arbitrary broker order ID; it resolves the saved broker ID and fetches the latest broker detail.

In `Rejected - No Order`, use this Studio Function template, which records the rejection without any broker operation:

```text
return { decision: 'rejected', submitted: false, reason: <humanreview.reason> };
```

See the TradingGoose docs for [Trading Action](https://docs.tradinggoose.ai/en/tools/trading_action), [Order Detail](https://docs.tradinggoose.ai/en/tools/trading_order_detail) and [Order History](https://docs.tradinggoose.ai/en/tools/trading_order_history).

## Step 8 — Wire the seven connections and deploy

Connect the blocks in the Workflow Editor:

1. `Indicator Monitor` → `Portfolio Detail` → `Market Analyst` → `Human Review` → `Approval Gate`.
2. From `Approval Gate`, connect the visible **`if`** port to `Paper Order - Account Required`, then connect `Paper Order - Account Required` → `Order Detail`.
3. From `Approval Gate`, connect the visible **`Else`** port to `Rejected - No Order`.

Do not connect the `Else` branch to `Paper Order - Account Required` or share its output with the approved path. Check every block setting and connection, save, then deploy the completed workflow. The workflow overview below shows the saved configuration at 90% zoom with all eight blocks and both branches.

![TradingGoose Studio workflow editor overview showing all eight configured blocks and the separate approved and rejected branches.](./workflow-overview.png)

*Saved workflow configuration at 90% zoom: the eight named blocks, the approved order branch and the separate rejection branch.*

[View the full-size workflow overview](https://raw.githubusercontent.com/TradingGoose/TradingGoose-Blog/main/from-signal-to-paper-trade/workflow-overview.png)

## Step 9 — Add the Indicator Monitor in Paused

Deploy the workflow before you configure the monitor. The **Workflow Target** picker reads the deployed workflow blocks, so an undeployed draft leaves the target empty. After deployment, the target `Signal to Paper Trade - Indicator Monitor` and the `Paper Trade EMA Cross` indicator appeared in the picker and dropdown.

Open **Monitor → Config → Add monitor in Paused**. Select **Yahoo Finance** as the provider (the observed default was Alpha Vantage with a required API Key field; choosing Yahoo Finance removed that field, and provider access depends on your connection). For the listing, search `AAPL` and select **AAPL/USD Apple Inc. US STOCK**, using [how TradingGoose resolves ticker symbols](/blog/building-tradinggoose-market) and its canonical listing identity. Set the interval to **Daily** (`1d`) to match the example chart, select `Paper Trade EMA Cross` as the indicator, and choose the deployed `Signal to Paper Trade - Indicator Monitor` target. Keep the monitor **Paused** while you check the settings; save and activate it when you are ready to test dispatch. The observed form remained Paused and was not saved. Do not assume every historical chart marker starts a workflow or rely on a specific latency. See the [Indicator Monitor documentation](https://docs.tradinggoose.ai/en/triggers/indicator).

## How to check both paths

Use these checks when you test your configured workflow:

| Path | Configured route | What to check |
| --- | --- | --- |
| Approved | `Approval Gate` `if` → `Paper Order - Account Required` → `Order Detail` | Review output has `approved: true` and signal `long`; an app submission record exists; Order Detail shows the broker's latest state. |
| Rejected | `Approval Gate` `Else` → `Rejected - No Order` | Function returns the rejection record with `submitted: false`; Order History shows no submission for that execution. |

Order status has three distinct stages. Trading Action can create a workspace submission record before the broker request completes, so an app order row does not prove broker acceptance. The broker's response status does not prove a fill; acceptance, `new` or queued states are not fills. Check the latest Order Detail and linked app, broker and execution IDs. Order History lists workspace-local recorded submissions, not the broker's complete transaction ledger. Alpaca's [orders documentation](https://docs.alpaca.markets/us/docs/orders-at-alpaca) describes broker-side statuses.

## FAQ

### What does paper trading simulate, and what does it miss?

Alpaca paper trading simulates fills against real-time quotes without routing orders to a live exchange. It does not account for market impact, information leakage, latency slippage, order queue position for non-marketable limit orders, price improvement, regulatory fees or dividends. It is a testing environment, not a performance forecast.

### How do I keep the AI from trading without my approval?

Leave the Agent without trading tools, let Human Review collect `approved` and `reason`, and route only an `if` expression requiring `approved === true` and a `'long'` signal to `Paper Order - Account Required`. The `Else` branch goes only to `Rejected - No Order`. Verify that topology and check your own run's trace and order records.

### Why doesn't selecting the broker `alpaca` make it paper?

The broker provider chooses Alpaca; the connected service and account identity choose paper versus live. Bind the `alpaca-paper` service and account in both `Portfolio Detail` and `Paper Order - Account Required` and confirm the paper environment.

### Does the monitor fire a workflow for every historical chart marker?

No. Historical markers are chart rendering. The monitor targets the deployed workflow on its configured listing, interval and indicator; do not assume every historical or simultaneous marker starts a run. Verify dispatch in your workspace.

### What's the difference between a submitted order, broker acceptance, and a fill?

A submission is a local record created around the broker request. Acceptance means the broker accepted the order. A fill means shares executed. Check Order Detail and the broker's records for each stage.

## What to read next

For the market-data layer behind listing selection, read [canonical ticker identity across market data providers](/blog/building-tradinggoose-market). For the deeper architecture this tutorial adapts, see Alpaca's [Building a Multi-Agent AI Trading System on Alpaca](https://alpaca.markets/learn/building-a-multi-agent-ai-trading-system-on-alpaca). This tutorial adapts its analysis, review and execution-control pattern to one Agent and a deterministic approval route.
