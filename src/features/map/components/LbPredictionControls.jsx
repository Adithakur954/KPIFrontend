import { FileUp, Loader2, Sparkles } from "lucide-react";

export default function LbPredictionControls({
  selectedFileId,
  selectedSiteFileId,
  siteDataReady,
  readiness,
  loading,
  method,
  mlMode,
  quantile,
  taFile,
  taPreview,
  taPreviewLoading,
  onPreviewTa,
  message,
  result,
  runConfig,
  inputsChanged,
  onRun,
  onMethodChange,
  onMlModeChange,
  onQuantileChange,
  onTaFileChange,
  formatNumber,
  compact = false,
}) {
  const canRun = Boolean(selectedFileId) && !loading;
  const statusIsSuccess = Boolean(result);
  const warnings = result?.summary?.warnings || result?.warnings || [];
  const downloadManifest = () => {
    const blob = new Blob([JSON.stringify({ format: 'lb-analysis-provenance-v1', ...result.inputProvenance }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lb-analysis-${result.inputProvenance.fileId || 'unknown'}-manifest.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className={`${compact ? "mb-3" : "mt-3"} rounded-xl border border-purple-500/30 bg-slate-900/90 p-3 shadow-lg backdrop-blur-md`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-black uppercase tracking-wider text-purple-300">Load-balancing analysis</div>
          <div className="text-[10px] text-slate-400">
            {compact ? "TA file is optional for coverage features." : "Uses selected KPI upload; TA distance file is optional."}
          </div>
          <div className="mt-1 text-[10px] text-slate-300">Recommendations based on the selected data; future outcomes are not validated.</div>
        </div>
        <button
          type="button"
          onClick={onRun}
          disabled={!canRun}
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-black text-white shadow-md shadow-purple-900/30 transition-all hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          title={!selectedFileId ? "Select a KPI file first" : "Run LB/WCF prediction"}
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-purple-200" />}
          {loading ? "Running" : "Run analysis"}
        </button>
      </div>
      <div aria-label="Analysis input readiness" className="mb-3 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[11px] text-slate-300">
        <p className="font-bold text-white">Input readiness</p>
        <p>KPI: {!selectedFileId ? "Select a file" : readiness?.unavailable ? "Profile unavailable" : readiness ? `${formatNumber(readiness.rowCount)} rows · ${formatNumber(readiness.numericMetricCount)} numeric metrics` : "Checking…"}</p>
        {readiness && !readiness.unavailable && <><p>Observed dates: {readiness.firstObservedDate || "Unknown"} to {readiness.lastObservedDate || "Unknown"}</p><p>Missing cell/date rows: {formatNumber(readiness.missingCellRows)} / {formatNumber(readiness.missingDateRows)}</p></>}
        {readiness && !readiness.unavailable && readiness.dateOnlyRows != null && <p>Date format: {formatNumber(readiness.dateOnlyRows)} day-only · {formatNumber(readiness.timestampFormatRows)} timestamp · {formatNumber(readiness.otherDateFormatRows)} other</p>}
        {readiness && !readiness.unavailable && readiness.dateValuesChecked != null && <p>Distinct date strings checked: {formatNumber(readiness.dateValuesChecked)}{readiness.dateValidationSampled ? ' (sample limited to 5,000)' : ''} · Invalid or unsupported: {formatNumber(readiness.invalidDateValues)}</p>}
        {Number(readiness?.invalidDateValues || 0) > 0 && <p role="alert" className="mt-1 font-bold text-amber-300">Some date strings are invalid or unsupported; review the source before analysis.</p>}
        {Number(readiness?.otherDateFormatRows || 0) > 0 && <p role="alert" className="mt-1 font-bold text-amber-300">Some dates use unrecognized formats; review the source before analysis.</p>}
        {readiness && !readiness.unavailable && Number(readiness.rowCount) === 0 && <p role="alert" className="mt-1 font-bold text-amber-300">No analysis rows were found in this KPI file. Check the upload before running analysis.</p>}
        {readiness && !readiness.unavailable && Number(readiness.rowCount) > 0 && Number(readiness.numericMetricCount) === 0 && <p role="alert" className="mt-1 font-bold text-amber-300">No numeric KPI metrics were found. Check the column mapping and file contents.</p>}
        {Number(readiness?.timePrecisionMismatchRows || 0) > 0 && <p role="alert" className="mt-1 font-bold text-amber-300">{formatNumber(readiness.timePrecisionMismatchRows)} stored rows have day-only analysis dates despite timestamped source dimensions. Hourly chronology may be incomplete; review this upload before analysis.</p>}
        <p>Site file: {!selectedSiteFileId ? "Not selected" : siteDataReady ? `#${selectedSiteFileId} loaded` : "Loading or unavailable"}</p>
        <p className="mt-1 text-slate-400">Units, threshold approval and TA file contents require review. Dates are observed strings, not a completeness guarantee.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label="Analysis method"
          disabled={loading}
          value={method}
          onChange={(event) => onMethodChange(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 outline-none focus:border-purple-500"
        >
          <option value="both" className="bg-slate-900 text-slate-100">Rule + ML</option>
          <option value="rule-based" className="bg-slate-900 text-slate-100">Rule only</option>
          <option value="ml-based" className="bg-slate-900 text-slate-100">ML only</option>
        </select>
        <select
          aria-label="Load-balancing metric"
          disabled={loading}
          value={mlMode}
          onChange={(event) => onMlModeChange(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 outline-none focus:border-purple-500"
        >
          <option value="1" className="bg-slate-900 text-slate-100">DL throughput</option>
          <option value="2" className="bg-slate-900 text-slate-100">PRB DL util</option>
          <option value="3" className="bg-slate-900 text-slate-100">Both</option>
        </select>
        <input
          aria-label="Throughput quantile, between zero and one"
          disabled={loading}
          value={quantile}
          onChange={(event) => onQuantileChange(event.target.value)}
          type="number"
          min="0"
          max="1"
          step="0.01"
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 outline-none focus:border-purple-500"
          title="Rule-based DL throughput quantile"
        />
        <label
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-purple-500 hover:bg-slate-900"
          title={taFile?.name || "Optional TA distance file"}
        >
          <FileUp className="h-3.5 w-3.5 shrink-0 text-purple-400" />
          <span className="min-w-0 truncate">
            {taFile?.name || "Optional TA File"}
          </span>
          <input
            disabled={loading}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => onTaFileChange(event.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      </div>
      {taFile && <div className="mt-2 rounded-lg border border-slate-700 p-2 text-[11px] text-slate-300">
        <button type="button" onClick={onPreviewTa} disabled={!selectedFileId || loading || taPreviewLoading} className="rounded-lg border border-purple-400 px-2 py-1 font-bold text-purple-200 disabled:opacity-50">{taPreviewLoading ? "Checking TA file…" : "Check TA file"}</button>
        <p className="mt-1">Preview supports CSV or XLSX up to 10 MiB and 100,000 stored KPI rows.</p>
        {taPreview && <div role="status" className={taPreview.valid ? "mt-1 text-emerald-300" : "mt-1 text-amber-300"}>
          <p>{taPreview.message}</p>
          {taPreview.matchedRows != null && <p>Matched: {formatNumber(taPreview.matchedRows)} / {formatNumber(taPreview.totalRows)} KPI rows; excluded: {formatNumber(taPreview.excludedRows)}.</p>}
          {taPreview.missingColumns?.length > 0 && <p>Missing columns: {taPreview.missingColumns.join(", ")}</p>}
        </div>}
        <p className="mt-1 text-slate-400">Preview uses current data and can become stale. It does not confirm units or customer-approved thresholds.</p>
      </div>}
      <p className="mt-2 text-[10px] text-slate-400">The numeric setting is the relative throughput quantile (0–1); it is not a customer-approved target.</p>
      {result && runConfig && <p className="mt-2 text-[11px] text-slate-300">Displayed run: {runConfig.method} · metric {runConfig.mlMode} · quantile {runConfig.quantile} · TA: {runConfig.taFile?.name || "None"}.</p>}
      {result?.inputProvenance && <details className="mt-2 text-[11px] text-slate-300"><summary className="cursor-pointer font-bold">Analysis input details</summary><p>Completed (UTC): {result.inputProvenance.completedAtUtc}</p><p>Source: {result.inputProvenance.inputSource} · rows: {result.inputProvenance.inputRows}</p><p className="break-all">Analysis input SHA-256: {result.inputProvenance.analysisInputSha256}</p>{result.inputProvenance.taInputSha256 && <p className="break-all">TA input SHA-256: {result.inputProvenance.taInputSha256}</p>}<p>These details are available for this session only.</p></details>}
      {result?.inputProvenance && <div className="mt-2 text-[11px] text-slate-300"><button type="button" onClick={downloadManifest} className="rounded border border-slate-500 px-2 py-1 font-bold text-white">Download run manifest</button><p className="mt-1">Save this record for traceability. It does not retain inputs or guarantee reproducibility.</p>{result.inputProvenance.engineSourcesChangedDuringRun && <p role="alert" className="font-bold text-amber-300">Engine source changed or could not be checked during the run; review before relying on these results.</p>}</div>}
      {result && inputsChanged && <p role="status" className="mt-1 text-[11px] font-bold text-amber-300">Settings changed after this run. Run analysis again to apply them.</p>}
      {!taFile && (
        <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-300">
          No TA file selected. Run will use KPI-only mode.
        </div>
      )}
      {result?.synthetic && (
        <div role="status" className="mt-2 rounded-lg border border-amber-400 bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950">
          Analysis response marks this as synthetic demo data; source origin has not been independently verified.
        </div>
      )}
      {result && <p className="mt-2 text-[11px] text-slate-300">TA supplied: {result.taInputProvided ? "Yes" : "No"} · TA used: {result.taInputUsed ? "Yes" : "No"}{result.summary?.ta_kpi_rows_total != null ? ` · ${formatNumber(result.summary.ta_kpi_rows_matched)} of ${formatNumber(result.summary.ta_kpi_rows_total)} KPI rows matched` : ""}</p>}
      {warnings.length > 0 && (
        <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-300">
          {warnings.map((warning, index) => <p key={`${index}-${warning}`}>{warning}</p>)}
        </div>
      )}
      {(message || result) && ( 
        <div className={`mt-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${statusIsSuccess ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-red-500/30 bg-red-500/10 text-red-300"}`}>
          {message}
          {result && ` Rows: ${formatNumber(result.summary?.rows)} | Unbalanced: ${formatNumber(result.summary?.unbalanced_count)}`}
        </div>
      )}
    </div>
  );
}
