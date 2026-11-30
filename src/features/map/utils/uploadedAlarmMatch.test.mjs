import test from 'node:test';
import assert from 'node:assert/strict';
import { matchUploadedAlarm } from './uploadedAlarmMatch.mjs';

test('uploaded alarms map only to unique exact site or cell identifiers', () => {
  const a = { SITEID: 'A', Site_Name: 'Alpha', cells: [{ Cell_Name: 'CELL_A' }] };
  const b = { SITEID: 'B', Site_Name: 'Beta', cells: [{ Cell_Name: 'CELL_B' }] };
  assert.equal(matchUploadedAlarm({ Name: 'cell_a' }, [a, b]), a);
  assert.equal(matchUploadedAlarm({ Name: 'Alpha' }, [a, b]), a);
  assert.equal(matchUploadedAlarm({ Name: 'Unknown', EnodeBID: 'B' }, [a, b]), b);
  assert.equal(matchUploadedAlarm({ Name: 'CELL', EnodeBID: 'A' }, [a, b]), null);
  assert.equal(matchUploadedAlarm({ Name: 'CELL_A', EnodeBID: 'B' }, [a, b]), null);
  assert.equal(matchUploadedAlarm({ Name: 'CELL_A' }, [a, { ...b, cells: [{ Cell_Name: 'CELL_A' }] }]), null);
});
