// Blumora's product search: a price limit sent as a number or as a numeric string filters the products,
// a negative price is an error, and any other value answers an error the model can read in place of a
// search without the limit. The tool's description tells the model that a search with no arguments lists
// every product.

import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCT_TOOLS, PRODUCTS, readMaxPrice, searchProducts } from './catalog.mjs';

const names = (found) => found.products.map((product) => product.name);

test('a limit given as a number or as a numeric string keeps the products that fit it', () => {
  assert.deepEqual(names(searchProducts({ maxPrice: 1200 })), [
    'HiSmile Toothpaste',
    '7.5% Hydroxyapatite Toothpaste',
    'Ecrin Toothpaste',
  ]);
  for (const maxPrice of ['1200', ' 1200 ', '1.2e3', '1200.5']) {
    assert.deepEqual(names(searchProducts({ maxPrice })), [
      'HiSmile Toothpaste',
      '7.5% Hydroxyapatite Toothpaste',
      'Ecrin Toothpaste',
    ], maxPrice);
  }
  assert.deepEqual(names(searchProducts({ concern: 'sensitivity', maxPrice: '1200' })), [
    '7.5% Hydroxyapatite Toothpaste',
    'Ecrin Toothpaste',
  ]);
});

test('no limit, or null, finds products of any price', () => {
  assert.equal(searchProducts({}).products.length, 6);
  assert.equal(searchProducts({ maxPrice: null }).products.length, 6);
});

test('a limit that is no number, or negative, is an error naming the expected type and the value sent', () => {
  for (const maxPrice of ['1200 rupees', 'abc', '', true, [1200], 'Infinity', Number.NaN, { price: 1200 }]) {
    const found = searchProducts({ maxPrice });
    assert.ok('error' in found, JSON.stringify(maxPrice));
    assert.match(found.error, /^maxPrice must be a price in rupees/);
  }
  assert.equal(readMaxPrice('1200 rupees').error, 'maxPrice must be a price in rupees, such as 1500, or left out. '
    + 'It was "1200 rupees".');
  assert.equal(readMaxPrice(-100).error, 'maxPrice must be Rs 0 or more. It was -100.');
  assert.equal(readMaxPrice('-50').error, 'maxPrice must be Rs 0 or more. It was "-50".');
});

test('the description says that a search with no arguments lists every product', () => {
  assert.match(PRODUCT_TOOLS[0].description, /With no arguments it lists every product\./);
  assert.deepEqual(names(searchProducts({})), PRODUCTS.map((product) => product.name));
});

test('every product carries the truthful care line and COD with free delivery', () => {
  for (const product of PRODUCTS) {
    assert.match(product.description, /stops decay and cavity from progressing/i);
    assert.doesNotMatch(product.description, /removes a cavity|cures a cavity|khatm/);
    assert.equal(product.cod, true);
    assert.match(product.delivery, /Free delivery/);
  }
});
