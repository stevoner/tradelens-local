# TradeLens Local

[Try the live demo](https://tradelens-local-bykk.onrender.com/) · [Share feedback](https://github.com/stevoner/tradelens-local/issues/new)

An offline viewer for closed trades. Open **index.html** in a modern browser, then select **Открыть CSV** to import your own file. Select English, Ukrainian or Russian at the top. No installation, account, API keys, or server required.

## Try it

The built-in fictional journal matches sample.csv. Its 12 trades produce 204 gross, 42 in fees, 162 net, seven positive outcomes and a maximum drawdown of 43. Filter by symbol to recompute the curve for that subset. **Скачать расчёт** downloads the selected rows with an additional net column. On reimport, net is recomputed from gross and fees.

## Spot fills

Try [Bybit](bybit.csv) or [Binance](binance.csv) with the file picker. Use the English headers from these fictional samples. Formats vary by export and region. Only spot fills in USDT are supported. Fields may be reordered. Use a single file per exchange, with the full history starting from zero holdings. Transfers and starting balances are not reconstructed. Avoid duplicate fills. Supplied Bybit transaction IDs must be unique.

Time is sorted as recorded with no timezone conversion. Keep equal timestamps in execution order. Each sell is one realized outcome. The FIFO queue for that pair consumes buys from oldest to newest. Buy-side base fees reduce available quantity. Sell-side base fees increase the quantity consumed. USDT fees increase basis or reduce proceeds. The fee breakdown values base fees at fill value divided by quantity. Gross is net plus attributed fees. Open lots remain excluded. Other fee assets, including BNB on unrelated pairs, require conversion outside the app.

Fill inputs accept up to 12 decimals. Allocation uses integer arithmetic in trillionths, carrying rounding remainders into the last lot portion. Realized results and fees are rounded to millionths per sale. Profit factor divides winning net amounts by absolute losses and shows a dash without losses. The daily plot groups only dates with sales.

## Local journal input

UTF-8, comma separated, optional double quotes, no multiline fields. Use exactly this header and one row per completed trade.

```csv
date,symbol,gross,fees
2026-01-03,ALPHA,44.20,4
2026-01-04,BETA,-13,3
```

- Use a single currency. Gross is signed profit before fees, not sale proceeds. Fees are the nonnegative total for both legs. Do not deduct fees twice.
- Use ISO closing dates. Same-day trades keep file order. Symbols start with an uppercase ASCII letter or digit, with up to 29 more uppercase letters, digits or characters from . _ / -
- Maximum 2 MB and 10,000 rows. Up to 12 integer and 6 fractional digits with a decimal point. Repeated rows count separately.
- Net equals gross minus fees. Win rate counts strictly positive outcomes over all rows. Drawdown measures the largest decline from a previous cumulative net high, starting at zero. Open positions and intratrade price changes are excluded.
- Calculations use integer millionths. Chart coordinates and screen labels use approximate numbers. Export preserves millionths.

This is a retrospective journal viewer. It does not simulate alternate orders, connect to exchanges or predict returns. Broker-specific exports require conversion. Files stay in browser memory. Downloaded reports remain on your device.

## Быстрый старт

Откройте index.html в браузере. Кнопка «Пример» возвращает вымышленные сделки. Для своих данных подготовьте файл по образцу sample.csv. Укажите результат до вычета комиссий и общую комиссию за покупку и продажу. Все суммы должны быть в одной валюте.

## Development

Run `node --test test.mjs` on Node.js 20 or later. The tests load the same calculation code as the page. No package installation is required. To report an issue, include browser version, expected result and a minimal fictional CSV. Never post account statements, credentials or private data. Contributions should include regression tests for changes to calculations.

MIT licensed. Built with assistance from OpenAI Codex.
