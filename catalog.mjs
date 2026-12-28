// Blumora's catalog and its one search tool, which the MCP server of server.mjs serves to the chat.
// Products and prices are Bilal's real store prices, verified from his WhatsApp order agent:
// HiSmile 1pc Rs 1000 / 2pc Rs 1500; 7.5% Hydroxyapatite Toothpaste 1pc Rs 1000 / 2pc Rs 1500;
// Ecrin 1pc Rs 1200 / 2pc Rs 1800; FEG 1pc Rs 1500 / 2pc Rs 1800; Arencia Rs 1500; Coracode Rs 1500.
// Cash on delivery is available on every product and delivery is free.

// Truthful medical line, agreed by Bilal: the toothpaste "stops decay and cavity from progressing and
// protects the tooth from getting worse". It never removes or cures a cavity, and a visible decayed tooth
// needs a dentist and a filling. That wording is in the product descriptions and in the chat system
// prompt in index.html, and must stay there.
const CARE_LINE =
  'Stops decay and cavity from progressing and protects the tooth from getting worse. ' +
  'It does not remove or cure a cavity; a visible decayed tooth needs a dentist and a filling.';

export const PRODUCTS = [
  {
    name: 'HiSmile Toothpaste',
    brand: 'HiSmile',
    price1pc: 1000,
    price2pc: 1500,
    bestFor: ['whitening', 'fresh breath'],
    description: `Whitening toothpaste for a brighter smile and fresh breath. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
  {
    name: '7.5% Hydroxyapatite Toothpaste',
    brand: '7.5',
    price1pc: 1000,
    price2pc: 1500,
    bestFor: ['sensitivity', 'cavity care', 'enamel support'],
    description:
      `Hydroxyapatite toothpaste that supports enamel and helps with sensitivity. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
  {
    name: 'Ecrin Toothpaste',
    brand: 'Ecrin',
    price1pc: 1200,
    price2pc: 1800,
    bestFor: ['whitening', 'sensitivity'],
    description: `Everyday toothpaste for whitening and gentle care for sensitive teeth. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
  {
    name: 'FEG Toothpaste',
    brand: 'FEG',
    price1pc: 1500,
    price2pc: 1800,
    bestFor: ['cavity care', 'gum care'],
    description: `Toothpaste for cavity care and healthy gums. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
  {
    name: 'Arencia Toothpaste',
    brand: 'Arencia',
    price1pc: 1500,
    price2pc: null,
    bestFor: ['whitening', 'fresh breath'],
    description: `Premium toothpaste for whitening and lasting fresh breath. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
  {
    name: 'Coracode Toothpaste',
    brand: 'Coracode',
    price1pc: 1500,
    price2pc: null,
    bestFor: ['sensitivity', 'cavity care'],
    description: `Toothpaste for sensitive teeth and cavity care. ${CARE_LINE}`,
    cod: true,
    delivery: 'Free delivery, cash on delivery available',
  },
];

// The catalog's best-for words, offered to the model as the only values of `concern`: a word outside them,
// such as "pain" for the catalog's "sensitivity", would find no product.
export const CONCERNS = [...new Set(PRODUCTS.flatMap((product) => product.bestFor))].sort();

// A limit above the highest price filters nothing, so the schema stops there.
const HIGHEST_PRICE = Math.max(...PRODUCTS.flatMap((p) => [p.price1pc, p.price2pc ?? 0]));

export const SEARCH_PRODUCTS = 'search_products';

export const PRODUCT_TOOLS = [
  {
    name: SEARCH_PRODUCTS,
    // A model asked for the whole catalog would otherwise search concern by concern (#586).
    description: 'Find products in the Blumora catalog by concern and maximum price. With no arguments it lists every product.',
    inputSchema: {
      type: 'object',
      properties: {
        concern: { type: 'string', enum: CONCERNS, description: 'The concern the visitor asks about, such as sensitivity or whitening. Leave it out for any concern.' },
        maxPrice: {
          type: 'number',
          minimum: 0,
          maximum: HIGHEST_PRICE,
          description: 'The most rupees a product may cost. Leave it out for any price.',
        },
      },
    },
    // readOnlyHint tells an MCP client that the search only reads the catalog, so the client may run it without
    // asking the visitor first.
    annotations: { readOnlyHint: true },
  },
];

// The price limit the model sent. A model may write it as text, such as "1500", so a numeric string counts as the
// number it names, and null or no value means any price. A negative price is rejected, since no product costs less
// than Rs 0. Any other value is an error the model reads and corrects, since a search without the limit would
// offer products dearer than the visitor asked for.
export function readMaxPrice(value) {
  if (value === undefined || value === null) {
    return { maxPrice: Infinity };
  }
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof number === 'number' && Number.isFinite(number)) {
    if (number < 0) {
      return { error: `maxPrice must be Rs 0 or more. It was ${JSON.stringify(value)}.` };
    }
    return { maxPrice: number };
  }
  return { error: `maxPrice must be a price in rupees, such as 1500, or left out. It was ${JSON.stringify(value)}.` };
}

// The products of the concern and the price limit, or the error the model reads when maxPrice is not a number.
export function searchProducts(args) {
  const limit = readMaxPrice(args.maxPrice);
  if ('error' in limit) {
    return limit;
  }
  const concern = typeof args.concern === 'string' ? args.concern.toLowerCase() : null;
  return {
    products: PRODUCTS.filter(
      (product) =>
        (!concern || product.bestFor.includes(concern)) && product.price1pc <= limit.maxPrice,
    ),
  };
}
