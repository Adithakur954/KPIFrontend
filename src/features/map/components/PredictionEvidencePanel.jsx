import { useMemo, useState } from 'react';
import { findPredictionSite, predictionEvidence } from '../utils/predictionDisplay.mjs';

const labels = { LOAD_BALANCE: 'Load balancing', QUALITY_CHECK: 'Service quality', CAPACITY_REVIEW: 'Capacity review', COVERAGE_CHECK: 'Coverage review', OBSERVE: 'Observe' };

export default function PredictionEvidencePanel({ items, sites, fileId, fileName, siteFileId, plotted, visible, onFocus, truncated, total, loadingMore, onLoadMore, originNotice, readiness, analysisResult }) {
  const [action, setAction] = useState('ALL');
  const [search, setSearch] = useState('');
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter(item => (action === 'ALL' || item.actionCode === action)
      && (!query || `${item.site || ''} ${item.cellName || ''}`.toLowerCase().includes(query)));
  }, [items, action, search]);
  const coverage = useMemo(() => {
    const normalize = value => String(value ?? '').trim().toLowerCase();
    const available = new Set(sites.flatMap(site => (site.cells || []).map(cell => normalize(cell.Cell_Name))).filter(Boolean));
    const cells = new Set(items.map(item => normalize(item.cellName || item.cell || item.sourceCell)).filter(Boolean));
    return { total: cells.size, matched: [...cells].filter(cell => available.has(cell)).length };
  }, [items, sites]);
  return <section aria-label="KPI recommendation evidence" className="space-y-3">
    <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-300">
      <div className="font-bold text-white">KPI recommendations</div>
      <p className="mt-1">Screening based on the selected data. Rule-derived priority is not OSS alarm severity. Screening limits are indicative and require customer approval. Review with an RF engineer before changing network parameters; this is not a validated forecast.</p>
      <p className="mt-2">KPI: {fileId ? `#${fileId} ${fileName || ''}` : 'Not selected'} · Site file: {siteFileId ? `#${siteFileId}` : 'Not selected'}</p>
      <p className="mt-1">{items.length}{Number.isFinite(total) ? ` of ${total}` : ''} loaded · {visible ? `${plotted} markers displayed` : 'Map layer off'}{truncated ? ' · more results available' : ''}</p>
      {readiness && !readiness.unavailable && <p className="mt-1">Observed dates: {readiness.firstObservedDate || 'Unknown'} to {readiness.lastObservedDate || 'Unknown'} · Missing cell/date rows: {readiness.missingCellRows ?? 'Unknown'} / {readiness.missingDateRows ?? 'Unknown'}</p>}
      {Number(readiness?.invalidDateValues || 0) > 0 && <p role="alert" className="mt-1 font-bold text-amber-300">{readiness.invalidDateValues} checked date {Number(readiness.invalidDateValues) === 1 ? 'string is' : 'strings are'} invalid or unsupported; review this upload.</p>}
      {readiness?.dateValidationSampled && <p className="mt-1 text-amber-300">Date validation sampled 5,000 distinct strings; additional values were not checked.</p>}
      {analysisResult && <p className="mt-1">TA supplied: {analysisResult.taInputProvided ? 'Yes' : 'No'} · TA used: {analysisResult.taInputUsed ? 'Yes' : 'No'}{analysisResult.summary?.ta_kpi_rows_total != null ? ` · ${analysisResult.summary.ta_kpi_rows_matched} of ${analysisResult.summary.ta_kpi_rows_total} KPI rows matched` : ''}</p>}
      {(analysisResult?.summary?.warnings || []).map((warning, index) => <p key={`${index}-${warning}`} role="status" className="mt-1 font-bold text-amber-300">{warning}</p>)}
      {Number(readiness?.timePrecisionMismatchRows || 0) > 0 && <p role="alert" className="mt-1 font-bold text-amber-300">Hourly source timestamps are not reflected in {readiness.timePrecisionMismatchRows} stored analysis rows; review this upload.</p>}
      {siteFileId && <p className="mt-1">Exact cell matches in visible site scope: {coverage.matched} of {coverage.total} distinct loaded result cells. Check filters and load remaining results for a broader view.</p>}
      <p className="mt-1 text-amber-300">A marker shows a matching site location, not verified cell coverage. Results without a matching location remain in this list.</p>
      <p className="mt-2 font-bold text-amber-300">{originNotice}</p>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <label className="text-xs text-slate-300">Site or cell<input value={search} onChange={event => setSearch(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-white" placeholder="Search loaded results" /></label>
      <label className="text-xs text-slate-300">Action<select value={action} onChange={event => setAction(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-white"><option value="ALL">All actions</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    </div>
    <p className="text-[11px] text-slate-400">Showing {filteredItems.length} of {items.length} loaded results. Filters apply to the list.</p>
    <div className="max-h-[52vh] space-y-2 overflow-y-auto pr-1">
      {filteredItems.map((item, index) => {
        const site = findPredictionSite(item, sites);
        const { reasons, evidence } = predictionEvidence(item);
        return <details key={`${item.site}-${item.cellName}-${index}`} className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-300">
          <summary className="cursor-pointer font-bold text-white">{item.cellName || item.site || 'Unidentified cell'} · {labels[item.actionCode] || 'Review'}</summary>
          <p className="mt-2">Site: {item.site || 'Not available'} · Band: {item.band || 'Not available'} · Technology: {item.technology || 'Not available'}</p>
          <p className="mt-2"><strong>Suggested investigation:</strong> {item.action || 'Review the available KPI evidence.'}</p>
          <p className="mt-2"><strong>Screening priority:</strong> {item.severity && item.severity !== 'UNASSESSED' ? item.severity : 'Not assessed'}</p>
          <p className="mt-2 font-bold">Why this was flagged</p>
          {reasons.length ? <ul className="ml-4 list-disc">{reasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul> : <p>Explanation not available for this result.</p>}
          <p className="mt-2 font-bold">Evidence</p>
          {item.source === 'lb-wcf-python' && <p className="text-slate-400">Displayed screening comparisons are indicative, not approved customer targets; engine recommendations can use additional criteria.</p>}
          {evidence.length ? <ul className="ml-4 list-disc">{evidence.map((value, i) => <li key={i}>{value}</li>)}</ul> : <p>No detailed KPI evidence supplied.</p>}
          <p className="mt-2 text-slate-400">{site ? 'Matched at site level; confirm the cell and sector in the inventory.' : 'No unambiguous site match in the selected site file; no marker placed.'}</p>
          {site && <button type="button" onClick={() => onFocus(site)} className="mt-2 rounded-lg border border-slate-500 px-3 py-1.5 font-bold text-white hover:bg-slate-800">View site on map</button>}
        </details>;
      })}
      {!items.length && <p className="text-xs text-slate-400">No recommendations available for the selected file.</p>}
      {items.length > 0 && !filteredItems.length && <p className="text-xs text-slate-400">No loaded recommendations match these filters.</p>}
    </div>
    {truncated && <button type="button" onClick={onLoadMore} disabled={loadingMore} className="w-full rounded-lg border border-slate-500 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50">{loadingMore ? 'Loading…' : 'Load more recommendations'}</button>}
  </section>;
}
