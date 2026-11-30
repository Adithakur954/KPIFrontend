// Upload remarks contain the dataset marker set by the backend; fileType is
// usually a file extension, so it is only used when it is a dataset name.
export function uploadDatasetType(upload) {
  const declared = [upload?.uploadType, upload?.type, upload?.category, upload?.fileType]
    .map(value => String(value || '').trim().toLowerCase())
    .filter(value => ['kpi', 'site', 'alarm'].includes(value));
  const remarks = String(upload?.remarks || upload?.description || '');
  const markers = [...remarks.matchAll(/\[(kpi|site|alarm)\]/gi)].map(match => match[1].toLowerCase());
  const authoritative = new Set([...declared, ...markers]);
  if (authoritative.size) return authoritative.size === 1 ? [...authoritative][0] : null;
  // Older uploads may lack a marker. Ambiguous filenames remain unclassified.
  const tokens = String(upload?.fileName || upload?.filename || upload?.originalName || '').toLowerCase().split(/[^a-z0-9]+/);
  const inferred = ['kpi', 'site', 'alarm'].filter(type => tokens.includes(type));
  return inferred.length === 1 ? inferred[0] : null;
}
export const isKpiUpload = upload => uploadDatasetType(upload) === 'kpi';
export const isSiteUpload = upload => uploadDatasetType(upload) === 'site';
export const isAlarmUpload = upload => uploadDatasetType(upload) === 'alarm';
