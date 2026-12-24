# EasyShoes · Demo API

[Storefront](https://luispazdev.github.io/easyshoes-fe/) · [Frontend source](https://github.com/LuisPazDev/easyshoes-fe)

2026 portfolio edition of the original Node storefront. This deliberately stateless service replaces the former account, payment, database and order administration routes. No customer data, database credentials, payment keys or external packages are needed. The original code is preserved in Git history.

## Run

Node 22+ recommended. Run npm test and npm start. Default address http://127.0.0.1:3000. Set PORT for hosted use. The browser origin allowed for cross-origin access is https://luispazdev.github.io.

## Contract

GET /api/catalog returns six sample products with prices in USD cents and US sizes as strings.

POST /api/quote accepts application/json. Example:

    {"items":[{"id":1,"option":"9","quantity":2}]}

The result is computed from the catalog, without trusting client prices:

    {"total":19600,"count":2,"currency":"USD","simulation":true}

Only distinct product and size pairs are allowed. Maximum 12 pairs per line and 42 lines. Invalid input returns 400, oversized bodies 413 and unsupported formats 415. Retrying a quote never creates an order. No inventory is reserved. The module src/shop.mjs also exports a fetch handler for Web-standard runtimes.
See openapi.json for request constraints and response examples. Run node --test test.js to replay success, bad IDs, invalid sizes and quantities.
