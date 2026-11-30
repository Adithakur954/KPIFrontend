import test from 'node:test';
import assert from 'node:assert/strict';
import { uploadDatasetType } from './uploadType.mjs';

test('recorded dataset markers override misleading filenames', () => {
  assert.equal(uploadDatasetType({ remarks: '[site] upload', fileName: 'kpi_alarm.csv' }), 'site');
  assert.equal(uploadDatasetType({ remarks: '[kpi] upload', fileName: 'RW_LTE_BBH.csv' }), 'kpi');
  assert.equal(uploadDatasetType({ remarks: '[alarm] upload', fileName: 'site_kpi.csv' }), 'alarm');
});
test('ambiguous or unknown legacy files are not placed in an incorrect selector', () => {
  assert.equal(uploadDatasetType({ fileName: 'site_alarm.csv' }), null);
  assert.equal(uploadDatasetType({ remarks: '[kpi] [site]', fileName: 'kpi.csv' }), null);
  assert.equal(uploadDatasetType({ fileName: 'random.csv', fileType: 'csv' }), null);
  assert.equal(uploadDatasetType({ fileName: 'legacy_kpi.csv' }), 'kpi');
});
