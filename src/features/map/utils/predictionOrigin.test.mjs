import test from 'node:test';
import assert from 'node:assert/strict';
import { predictionOriginNotice } from './predictionDisplay.mjs';

test('prediction origin notices distinguish hints, response flags and unknown origin', () => {
  assert.match(predictionOriginNotice('SYNTHETIC_example.csv', null), /Filename suggests.*not been verified/);
  assert.match(predictionOriginNotice('network.csv', { synthetic: true }), /response marks.*not been independently verified/);
  assert.match(predictionOriginNotice('network.csv', { synthetic: false }), /origin has not been verified/);
  assert.match(predictionOriginNotice('', null), /origin has not been verified/);
});
