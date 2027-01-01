# TradeLens Local

An offline viewer for closed trades. Open **index.html** in a modern browser, then select **Открыть CSV** to import your own file. The interface is in Russian. No installation, account, API keys, or server required.

## Try it

The built-in fictional journal matches sample.csv. Its 12 trades produce 204 gross, 42 in fees, 162 net, seven positive outcomes and a maximum drawdown of 43. Filter by symbol to recompute the curve for that subset. **Скачать расчёт** downloads the selected rows with an additional net column. Remove that column before reimporting.

## Input contract

UTF-8, comma separated, no CSV quoting. Use exactly this header and one row per completed trade.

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
