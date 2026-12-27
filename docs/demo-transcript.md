# GeoTrade-AI: demo video transcript (draft)

About 2 minutes per page: roughly a minute of narration (90 to 220 words) plus the clicks and pauses in the **[Screen]** lines. Pause on each **[Screen]** step while the change settles; the rest is narration. Record on the dark theme at 1600 px wide, signed out for the public pages, then as the demo investor, then as the operator. Numbers on screen change with live news, so the script never quotes them.

---

## 1. Introduction and Market overview (`/`)

**[Screen]** Home page, signed out. Let the ticker tape scroll for a second.

GeoTrade-AI reads Indian business news, links every story to NIFTY 50 companies, scores its tone and event type, and turns that into a sentiment index from minus 100 to plus 100, shown next to prices, live. One rule runs through the whole product: it shows signals, never advice. You will not see buy, sell or price targets anywhere.

At the top, the tape rolls through all fifty stocks with their latest price and day move. The live badge means the server is pushing updates to the browser as stories are scored.

**[Screen]** Point at the Market sentiment panel.

The overview has five panels. Market sentiment is the market-cap-weighted news index for the NIFTY 50, with its change over 24 hours and when the latest story arrived.

**[Screen]** Click Price %, then Sentiment on Gainers & losers.

Gainers and losers can be ranked two ways: by today's price move, or by how much news sentiment shifted in 24 hours. Same stocks, two lenses.

**[Screen]** Toggle the Sector heatmap.

The sector heatmap does the same for the thirteen sectors. Green and red tint with the size of the move, and tiny moves read as unchanged rather than as noise.

**[Screen]** Scroll to News and Unusual coverage.

News is the live feed of scored stories. Unusual coverage flags stocks whose story count today is more than three standard deviations above their usual level, often before sentiment fully moves.

**[Screen]** Click a panel's collapse button.

Every panel folds away and the app remembers it. Let's open a stock.

---

## 2. Stocks list (`/stocks`)

**[Screen]** Stocks page.

This is the full NIFTY 50 in one table: price, day change, current news sentiment, its 24-hour change, and how many stories mentioned the stock today.

**[Screen]** Click the Sentiment column header, then Δ 24h.

Every column sorts. Sorting by sentiment shows which companies the news is kindest to right now; sorting by the 24-hour change shows where the story is moving fastest.

**[Screen]** Type "bank" in the filter, then pick a sector.

The filter matches names and tickers, and the sector menu narrows to one industry. A small "stale" marker appears if a price is older than the last session, because prices come from a public feed and can be delayed.

**[Screen]** Hover a sentiment badge.

Sentiment is always shown with an arrow and a number, never colour alone, so it reads the same for colour-blind viewers. Click any row to open the stock.

---

## 3. Stock detail (`/stocks/RELIANCE`)

**[Screen]** Reliance page, header boxes.

The header gives the price box, green or red with today's move, the news sentiment with its 24-hour change and story count, and a three-day sentiment sparkline. If coverage is unusually heavy, a news-spike badge appears beside the sector.

**[Screen]** The chart; switch 1W, 1M, 3M.

The chart puts daily price candles on top and the news sentiment index below, on the same time axis, so the crosshair lines them up. Arrows mark significant events, such as earnings, regulatory action or management changes, coloured by tone. The chart sizes itself to the screen.

**[Screen]** Click "View as table".

For accessibility, the same data opens as a plain table.

**[Screen]** Scroll to News, Events, Matched as.

Below are the stock's stories, its significant events in the selected range, and "Matched as": the names and aliases our entity linker uses to recognise this company in headlines. Signed-in users also see a Watch button here.

**[Screen]** Click a story.

---

## 4. Article and "How we scored this" (`/news/<id>`)

**[Screen]** Article page header.

Every story has its own page: headline, source, time, tone, event type and the companies it was linked to, with a link to the original publisher.

**[Screen]** Point at the How we scored this panel.

This panel is what makes the score explainable. It says which model scored the headline, the confidence, the event type and severity, and why. When the AI model is on, Qwen writes a one-sentence "why this matters", and a validator rejects it if it names another stock or uses advice words.

**[Screen]** Expand Entity matches; point at the stage times.

Entity matches show exactly which phrase was linked to which company and why ambiguous names were kept or dropped. The stage timeline shows the story moving through fetch, dedupe, link, score and aggregate, usually within about two minutes of publication.

**[Screen]** Scroll to Same story elsewhere; point at a credibility chip if one shows.

When several outlets carry the same story, they are grouped as one cluster, so a story counts once. Hedged, single-source stories, the "reportedly" and "sources say" kind, get a "single source, unconfirmed" chip and their severity is discounted.

---

## 5. Sectors and sector detail (`/sectors`, `/sectors/it`)

**[Screen]** Sectors page.

Sectors roll up the stocks inside them, weighted by market cap. Each tile shows the sector's news sentiment and story count, tinted by strength, and the table below adds the 24-hour change and number of stocks.

**[Screen]** Open Information Technology.

A sector page has its own gauge, a thirty-day daily index line, the table of its member stocks with prices and sentiment, and a sector news feed. It answers questions like "is the IT story getting better or worse this month?" in one screen.

**[Screen]** Click a member stock, then come back.

Everything is linked: sector to stock to story and back.

---

## 6. News explorer (`/news`)

**[Screen]** News explorer.

The news explorer is the full archive with filters: search headlines, stock, sector, tone, event type, source and date.

**[Screen]** Filter Event = regulatory, Sentiment = negative.

For example, every negative regulatory story, newest first. Each card shows source, time, tone, event chip, credibility chip, and the stocks it was linked to.

**[Screen]** Wait for a live item, or point at the "new items" button.

New stories arrive live. Instead of shifting the list under you while you read, a button says how many new items are waiting. Older stories load as you scroll with "Load more".

**[Screen]** Hover a ticker chip.

Hovering a ticker shows a quick card with price and sentiment.

---

## 7. Sign up, sign in and onboarding (`/signup`, `/login`, `/onboarding`)

**[Screen]** Sign-up page.

Accounts use email and password only. Passwords are hashed with Argon2, sessions are short-lived tokens in secure, HTTP-only cookies that rotate, and reusing an old token signs out that whole login. Sign-up asks the user to accept that this is not investment advice.

**[Screen]** Sign in, land on onboarding.

Onboarding imports holdings without linking a broker. You can drop a Zerodha or Groww export, any CSV or Excel file with a column mapping, type holdings by hand, or load a twelve-stock sample.

**[Screen]** Drop `my-portfolio.csv`.

The importer recognises the Zerodha format and shows a preview: matched to NIFTY 50, unmatched, or invalid, with the reason. Nothing is saved until you confirm, and an unconfirmed preview expires after thirty minutes. Spreadsheet formulas are neutralised and macros are rejected.

**[Screen]** Confirm, then the alerts step.

The last step picks which alerts you want. Then, to the portfolio.

---

## 8. Portfolio (`/portfolio`)

**[Screen]** Portfolio page, summary boxes.

The portfolio page starts with value, amount invested, overall profit and loss, today's move and the holdings count, with gains in green boxes and losses in red.

**[Screen]** Gauge, Sectors donut, Concentration.

Portfolio sentiment is the news index weighted by how much of each stock you hold. The donut shows sector weights. Concentration compares your largest stock with a 25% guide and your largest sector with 40%.

**[Screen]** Flagged holdings.

Flagged holdings lists anything to review, with the reason: a sharp fall in news sentiment, a severe negative event, or too much concentration. These are information, not instructions.

**[Screen]** Holdings table; sort by Attention.

The holdings table adds weight, price, P&L, sentiment and an attention score, and every column sorts.

**[Screen]** What drives your portfolio sentiment.

Finally, which holdings push your portfolio sentiment up or down the most.

---

## 9. Needs attention (`/attention`)

**[Screen]** Attention page.

Needs attention ranks your holdings by how much they deserve a look today. The score combines five things: how much of your portfolio it is, how sharply sentiment moved, how negative the tone is, how severe the latest event was, and whether coverage is unusually heavy.

**[Screen]** Expand a group; hover the "Why" panel.

Each stock shows its top reasons in plain words and its most important stories, ranked by severity, tone and recency. The side panel breaks the score into its five parts.

**[Screen]** Switch Holdings / Watchlist / Both and 24h / 72h / 7d; open Weights.

You can include your watchlist, change the time window, and adjust how much each factor counts.

**[Screen]** Related stocks to watch.

Related stocks lists companies you do not hold that are connected to your holdings, by sector, business group or being in the news together, and that have positive news momentum. Every one comes with its reasons and the note that these are not recommendations.

---

## 10. Alerts (`/alerts`)

**[Screen]** Alerts inbox; point at the bell.

Alerts reach you live: a toast, the bell count and this inbox. Three rules are on by default: severe negative news on a holding, a sharp fall in news sentiment, and concentration. You get at most two alerts an hour; extra updates are folded into the next one, and quiet hours keep alerts without pushing them.

**[Screen]** Rules tab; move a slider.

Each rule has thresholds you can change, and an optional news-spike rule.

**[Screen]** Type "Tell me if any bank I hold gets RBI news", click Check.

The newest feature is plain-English rules. Type what you want; Qwen, or a keyword parser when the AI is off, turns it into a structured rule and reads it back: "Alert me when a stock you hold in Banking has news mentioning RBI". Nothing is saved until you confirm. The model only proposes; the rule itself decides what alerts you.

**[Screen]** Save, then pause and delete the rule.

---

## 11. Daily Pulse (`/digest`, Settings → Email, the email)

**[Screen]** Settings → Email.

The Daily Pulse is an opt-in email after the market closes on trading days, plus a Saturday recap. Turning it on needs an explicit consent box. You choose the send time and which sections to include.

**[Screen]** `/digest`.

The Daily Pulse page shows today's email exactly as it is sent, and the last thirty days. It opens with a short summary, then your holdings today, holdings to review with the stories behind each flag, positive momentum to watch among stocks you do not hold, your watchlist, market context, and how these signals have behaved historically.

**[Screen]** Point at the summary paragraph.

When the AI is on, Qwen writes the summary from the snapshot alone, and a checker throws it out if it mentions any stock or number that is not in the data, or any advice word.

**[Screen]** Switch to the inbox (Gmail or Mailpit) and open the email.

Here is the real email, sent through Brevo. Every email has a one-click unsubscribe that works without signing in, and the links expire and cannot be reused.

**[Screen]** Open `/unsubscribe` from the email; show the confirm button.

---

## 12. Watchlist and Settings (`/watchlist`, `/settings`)

**[Screen]** Watchlist.

The watchlist follows stocks you do not hold. Add one from the list or the star on a stock page; it gets the same price and sentiment columns, can feed Needs Attention and alerts, and can appear in the Daily Pulse.

**[Screen]** Settings → Profile, Preferences.

Settings has your profile and password, alert preferences and quiet hours.

**[Screen]** Settings → Data.

Privacy is built in. Download exports everything stored about you as a CSV: profile, holdings, watchlist, rules, alerts, email preferences and digest history. Delete everything removes the account and every row tied to it, after you type DELETE to confirm.

**[Screen]** Press "t" to switch to the light theme, then back.

There is a light theme as well, and keyboard shortcuts: slash to search, t for the theme.

---

## 13. Evaluation and Method (`/evaluation`, `/methodology`)

**[Screen]** Evaluation page, the caution box first.

GeoTrade-AI measures itself and shows the results publicly. Against a hand-labelled set of 300 headlines, it reports how accurately stories are linked to companies, how well the keyword baseline and Qwen classify tone, and how well event types are recognised.

**[Screen]** Confusion matrix, independent check.

The confusion matrix shows where the model gets it wrong, and an independent dataset labelled outside the project checks we are not just grading our own homework.

**[Screen]** Backtest panel.

The backtest asks the honest question: did strong news signals line up with the next session's price move? It reports the hit rate against a baseline, with a confidence range, and says plainly that news sentiment has weak predictive power.

**[Screen]** Method page.

The method page explains the pipeline and the maths: impact equals tone times severity times link confidence, decayed with a twelve-hour half-life, then squashed to minus 100 to plus 100. It also lists the limits and the vocabulary rules.

---

## 14. Operator console (`/admin`)

**[Screen]** Sign in as the operator; Pipeline health.

Operators get a console. Pipeline health shows the backlog, the time from publication to visible, the last hour by stage, AI requests used today against the budget, and every news source's state, with Pause and Poll now.

**[Screen]** Demo panel: inject "SEBI orders forensic audit of Adani Enterprises accounts".

The demo panel injects a headline and traces it live through every stage. Watch it dedupe, link to Adani Enterprises, score negative with a regulatory event, and aggregate. A holder of that stock gets a live alert within seconds. Injected stories are marked as sample data and never enter statistics.

**[Screen]** Dead letters.

Stories that fail five times land in dead letters, where they can be retried or discarded.

**[Screen]** Daily Pulse tab.

The Daily Pulse tab shows each run with queued, sent, failed and skipped counts, lets the operator send today's demo digest to themselves, and rebuilds a day without ever sending twice.

---

## 15. Closing (about 30 seconds)

**[Screen]** Back to the overview.

To recap: GeoTrade-AI turns Indian business news into explainable, measured sentiment signals for the NIFTY 50, personalises them to your portfolio with attention scores, alerts and a daily email, and measures its own accuracy in public. It runs as three services: a Next.js interface, a Python backend and PostgreSQL, deployable on Render and Railway. And it never tells you what to buy or sell.
