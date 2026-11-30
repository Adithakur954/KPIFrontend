import test from 'node:test';
import assert from 'node:assert/strict';
import { findPredictionSite, findWorstCellLocation, predictionEvidence, lbScreeningEvidence } from './predictionDisplay.mjs';

test('maps only the exact source site or cell; never a target or partial name', () => {
  const sites = [{ SITEID: 'RMS401', cells: [{ Cell_Name: 'RMS401_L18_A' }] }];
  assert.equal(findPredictionSite({ site: 'rms401' }, sites), sites[0]);
  assert.equal(findPredictionSite({ cellName: 'rms401_l18_a' }, sites), sites[0]);
  assert.equal(findPredictionSite({ site: 'RMS4012', targetCell: 'RMS401_L18_A' }, sites), null);
  assert.equal(findPredictionSite({ cellName: 'RMS401_L21_A' }, sites), null);
});
test('preserves explanations and does not invent evidence', () => {
  assert.deepEqual(predictionEvidence({ reasons: ['rule'], evidence: ['PRB 90%'] }), { reasons: ['rule'], evidence: ['PRB 90%'] });
  assert.deepEqual(predictionEvidence({}), { reasons: [], evidence: [] });
});
test('worst-cell locations require an exact source match and never select an unrelated cell', () => {
  const site = { SITEID: 'RMS401', cells: [{ Cell_Name: 'RMS401_L18_A', Cell_ID: 'cell-1' }] };
  assert.deepEqual(findWorstCellLocation({ cellName: 'rms401_l18_a' }, [site]), { site, cell: site.cells[0] });
  assert.deepEqual(findWorstCellLocation({ site: 'rms401', cellName: 'RMS401_L21_A' }, [site]), { site, cell: null });
  assert.equal(findWorstCellLocation({ cellName: 'RMS401_L21_A' }, [site]), null);
  assert.equal(findWorstCellLocation({ site: 'RMS4012' }, [site]), null);
});
test('ambiguous and conflicting identifiers never place a marker at an arbitrary site', () => {
  const first = { SITEID: 'A', Site_Name: 'duplicate', cells: [{ Cell_Name: 'CELL_A' }, { Cell_Name: 'shared' }] };
  const second = { SITEID: 'B', Site_Name: 'duplicate', cells: [{ Cell_Name: 'CELL_B' }, { Cell_Name: 'shared' }] };
  const sites = [first, second];
  assert.equal(findPredictionSite({ site: 'duplicate' }, sites), null);
  assert.equal(findPredictionSite({ cellName: 'shared' }, sites), null);
  assert.equal(findPredictionSite({ site: 'A', cellName: 'CELL_B' }, sites), null);
  assert.equal(findPredictionSite({ site: 'B', cellName: 'shared' }, sites), second);
  assert.equal(findWorstCellLocation({ site: 'A', cellName: 'CELL_B' }, sites), null);
});
test('LB evidence keeps observed zero, labels display limits and omits missing or invalid values', () => {
  const evidence = lbScreeningEvidence({ 'PRB DL Utilization %': 0, 'PRB_Threshold': 70, 'RRC_SR%': 97, DL_throughput: 'bad', 'CQI Avg': '' });
  assert.ok(evidence.some(line => line.includes('DL PRB utilization: 0%') && line.includes('≥ 70% (source)')));
  assert.ok(evidence.some(line => line.includes('RRC success: 97%') && line.includes('< 98%')));
  assert.equal(evidence.some(line => line.includes('throughput') || line.includes('CQI')), false);
  assert.ok(lbScreeningEvidence({ 'PRB DL Utilization %': 81 })[0].includes('≥ 85% (default)'));
});
