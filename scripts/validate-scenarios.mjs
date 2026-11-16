import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../validation/scenario-cases.csv', import.meta.url), 'utf8').trim();
const [header, ...rows] = text.split(/\r?\n/);
const expectedHeader = 'case_id,description,scenario_id,now,expected_status,expected_issue_code,source_ids';

if (header !== expectedHeader) throw new Error('Scenario matrix header does not match the contract.');
if (rows.length !== 20) throw new Error(`Expected exactly 20 scenarios, found ${rows.length}`);

const ids = rows.map((row) => row.split(',')[0]);
if (new Set(ids).size !== ids.length) throw new Error('Scenario case IDs must be unique.');

for (const prefix of ['EL', 'MI', 'HR', 'WU', 'BD']) {
  const count = ids.filter((id) => id.startsWith(`${prefix}-`)).length;
  if (count !== 4) throw new Error(`Expected 4 ${prefix} cases, found ${count}.`);
}

for (const boundary of ['weight_exact', 'weight_point_over', 'size_exact', 'size_point_over']) {
  if (!rows.some((row) => row.split(',')[2] === boundary)) throw new Error(`Missing boundary scenario: ${boundary}`);
}

for (const [index, row] of rows.entries()) {
  if (row.split(',').length !== 7) throw new Error(`Scenario row ${index + 2} must contain 7 columns.`);
}

for (const status of ['eligible', 'missing-info', 'human-review', 'ineligible']) {
  if (!rows.some((row) => row.includes(`,${status},`))) throw new Error(`Missing status coverage: ${status}`);
}

console.log(`Validated ${rows.length} scenario definitions.`);
