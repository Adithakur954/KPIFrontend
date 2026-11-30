const key = value => String(value ?? "").trim().toLowerCase();

// File names are hints only; neither they nor an unverified response flag prove origin.
export function predictionOriginNotice(fileName, result) {
  if (result?.synthetic === true) return 'Analysis response marks this as synthetic demo data; source origin has not been independently verified.';
  if (/synthetic/i.test(fileName || '')) return 'Filename suggests synthetic demo data; source origin has not been verified.';
  return 'Data origin has not been verified. Confirm the source before presenting results as customer findings.';
}

// A matching site is location context only; it does not establish a cell-level match.
function matchSourceLocation(siteValues, cellValues, sites) {
  const siteKeys = siteValues.map(key).filter(Boolean);
  const cellKeys = cellValues.map(key).filter(Boolean);
  const all = sites || [];
  const siteMatches = all.filter(site => [site.SITEID, site.Site_Name].map(key).some(value => value && siteKeys.includes(value)));
  const cellMatches = all.flatMap(site => (site.cells || [])
    .filter(cell => [cell.Cell_Name, cell.Cell_ID].map(key).some(value => value && cellKeys.includes(value)))
    .map(cell => ({ site, cell })));
  if (cellMatches.length) {
    const consistent = siteMatches.length ? cellMatches.filter(match => siteMatches.includes(match.site)) : cellMatches;
    // Reject conflicting or duplicated identifiers instead of choosing the first match.
    return consistent.length === 1 ? consistent[0] : null;
  }
  return siteMatches.length === 1 ? { site: siteMatches[0], cell: null } : null;
}

export function findPredictionSite(prediction, sites) {
  return matchSourceLocation(
    [prediction?.site, prediction?.siteName, prediction?.siteInfo?.siteId, prediction?.siteInfo?.siteName],
    [prediction?.cellName, prediction?.cell, prediction?.sourceCell], sites,
  )?.site || null;
}

export function predictionEvidence(item) {
  const reasons = Array.isArray(item?.reasons) ? item.reasons : [];
  const evidence = Array.isArray(item?.evidence) ? item.evidence : [];
  return { reasons: reasons.length ? reasons : item?.reason ? [item.reason] : [], evidence };
}

// These are display-screening comparisons, not customer-approved targets or engine confidence.
export function lbScreeningEvidence(row) {
  const read = keys => {
    for (const name of keys) {
      const value = row?.[name];
      if (value == null || String(value).trim() === '') continue;
      const n = Number(value);
      if (Number.isFinite(n)) return n;
    }
    return null;
  };
  const rules = [
    { keys: ['Inter_freq_HOSR%', 'Inter freq HOSR%'], label: 'Inter-frequency HOSR', unit: '%', limit: '< 95%' },
    { keys: ['RRC_SR%', 'RRC SR%'], label: 'RRC success', unit: '%', limit: '< 98%' },
    { keys: ['CQI Avg', 'CQI_Avg'], label: 'Average CQI', unit: '', limit: '< 9' },
    { keys: ['Cell Availability %', 'Cell_Availability_%'], label: 'Cell availability', unit: '%', limit: '< 99%' },
    { keys: ['%coverage_upto_2km', 'coverage_upto_2km'], label: 'TA coverage up to 2 km', unit: '%', limit: '< 50%' },
    { keys: ['%coverage_6km_plus', 'coverage_6km_plus'], label: 'TA coverage beyond 6 km', unit: '%', limit: '> 25%' },
    { keys: ['Total Traffic(GB)'], label: 'Traffic', unit: ' GB', limit: '≥ 1.8 GB' },
    { keys: ['Avg_number_of_RRC_users'], label: 'Average RRC users', unit: '', limit: '≥ 32' },
  ];
  const result = rules.flatMap(rule => {
    const observed = read(rule.keys);
    return observed == null ? [] : [`${rule.label}: ${observed}${rule.unit}; display screening comparison ${rule.limit}`];
  });
  const throughput = read(['DL_throughput']);
  if (throughput != null) result.push(`DL throughput: ${throughput}; no display screening limit applied`);
  const prb = read(['PRB DL Utilization %']);
  if (prb != null) {
    const providedLimit = read(['PRB_Threshold']);
    result.push(`DL PRB utilization: ${prb}%; display screening comparison ≥ ${providedLimit ?? 85}%${providedLimit == null ? ' (default)' : ' (source)'}`);
  }
  return result;
}

// Return a real source site/cell only; unmatched records must not acquire a location.
export function findWorstCellLocation(row, sites) {
  return matchSourceLocation([row?.site, row?.siteName, row?.siteId],
    [row?.cellName, row?.cell, row?.shortName, row?.name], sites);
}
