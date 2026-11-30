import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisInputsChanged, captureAnalysisConfig } from './analysisRunConfig.mjs';

test('captures the actual settings and detects changes without comparing only filenames', () => {
  const taFile = { name: 'ta.csv' };
  const input = { fileId: 2, method: 'both', mlMode: '3', quantile: '0.10', taFile };
  const captured = captureAnalysisConfig(input);
  assert.equal(analysisInputsChanged(captured, { ...input, quantile: '0.1' }), false);
  for (const change of [{ method: 'rule-based' }, { mlMode: '2' }, { quantile: '' },
    { quantile: '0.2' }, { fileId: 3 }, { taFile: { name: 'ta.csv' } }, { taFile: null }]) {
    assert.equal(analysisInputsChanged(captured, { ...input, ...change }), true);
  }
  assert.equal(captured.quantile, 0.1);
  assert.equal(analysisInputsChanged(null, input), false);
});
