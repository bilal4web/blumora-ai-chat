# Blumora store chat — built with AI Connect

A Blumora storefront page with an AI chat that answers from the store's own catalog. A visitor asks
which toothpaste fits their teeth, and the chat searches the catalog through an MCP server before it
answers, instead of guessing.

Built for Bilal Ahmad's TensorPass application for the Social Media and Creator Manager role, after
TensorPass invited him to stand out by building a project with their AI Connect SDK.

## What it is

- `index.html` — the Blumora storefront: six real products with real prices, plus an
  `<aiconnect-chat>` that talks to the MCP server. The chat's system prompt is warm and
  Urdu-friendly, and it carries the truthful care line: the toothpaste stops decay and cavity from
  progressing and protects the tooth from getting worse. It never claims to remove or cure a cavity.
- `server.mjs` — serves the page and the Streamable HTTP MCP server at `/api/mcp`.
- `catalog.mjs` — the real Blumora catalog and the `search_products` tool, with `concern` and
  `maxPrice` filters (a negative price is rejected, and `maxPrice` has a numeric schema minimum of 0).
- `cors.mjs` — the answers for a browser on another origin, as the MCP specification asks.

## The catalog

Real products and real prices from Bilal's store (Durrani Traders / blumora.pk). Delivery is free and
cash on delivery is available on every product.

| Product | 1 piece | 2 pieces | Best for |
|---|---|---|---|
| HiSmile Toothpaste | Rs 1000 | Rs 1500 | Whitening, fresh breath |
| 7.5% Hydroxyapatite Toothpaste | Rs 1000 | Rs 1500 | Sensitivity, cavity care, enamel support |
| Ecrin Toothpaste | Rs 1200 | Rs 1800 | Whitening, sensitivity |
| FEG Toothpaste | Rs 1500 | Rs 1800 | Cavity care, gum care |
| Arencia Toothpaste | Rs 1500 | — | Whitening, fresh breath |
| Coracode Toothpaste | Rs 1500 | — | Sensitivity, cavity care |

## Run it

```bash
npm install
npm start
```

The page is at http://localhost:7107. Try the suggestions: "Which toothpaste is best for sensitive
teeth?", "7.5 toothpaste price?", "2-piece offer kya hai?"

Run the tests with:

```bash
npm test
```

## What to expect

The page loads and the product cards show. The chat itself answers on the visitor's own AI account,
through AI Wallet or a sign in to OpenRouter, so no provider key is needed and none is stored here.
Open the page in its own tab (not inside an editor preview) for AI Wallet to work.

## A chat on another site

A site built in GoHighLevel, Webflow, Wix, Squarespace or Framer takes the script tag and
`<aiconnect-chat>` as pasted code, and has no way to serve `/api/mcp` on its own domain. Run this
server where you can, and point the chat at it with `mcp="https://tools.example.com/api/mcp"`. Name
the site so the browser may read the tools:

```bash
ALLOWED_ORIGIN=https://mysite.example npm start
```

`ALLOWED_ORIGIN` takes several sites separated by commas, or `*` for any site.

## Attribution

Adapted from the TensorPass AI Connect example `examples/web-components` in
[tensorpass/aiconnect](https://github.com/tensorpass/aiconnect), licensed under the Apache License
2.0 (see `LICENSE`). The bookshop example was re-skinned as the Blumora store: the book catalog
became the real Blumora product catalog, `search_books` became `search_products`, and the page copy
and chat prompts were rewritten for the store. The original authors' work is credited here and the
license is kept.
