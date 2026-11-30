import { findPredictionSite } from './predictionDisplay.mjs';

// A source name may be a site or a cell. Never guess partial identifiers or
// choose between duplicate matches; an explicit name takes precedence over node.
export function matchUploadedAlarm(row, sites) {
  const name = row?.Name && row.Name !== 'Unknown' ? row.Name : '';
  const node = row?.EnodeBID && row.EnodeBID !== 'N/A' ? row.EnodeBID : '';
  const byName = name ? findPredictionSite({ site: name, cellName: name }, sites) : null;
  const byNode = node ? findPredictionSite({ site: node }, sites) : null;
  if (byName && byNode && byName !== byNode) return null;
  return name ? byName : byNode;
}
