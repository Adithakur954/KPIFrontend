import { AlertTriangle, Eye, EyeOff, FileText, Filter, Layers, Sparkles } from "lucide-react";
import ToggleSwitch from "@/shared/components/common/ToggleSwitch";
import LbPredictionControls from "./LbPredictionControls";
import MapKpiSelector from "./MapKpiSelector";

export default function MapFilterPanel({
  fetchError,
  dataLoading = false,
  mapPreparing = false,
  mapPreparationError = "",
  onReloadMap,
  onRetryData,
  totalSiteRows,
  missingCoordinateRows,
  mapDataCount,
  siteUploads,
  selectedSiteFileId,
  onSiteFileChange,
  uploads,
  selectedFileId,
  onKpiFileChange,
  metrics,
  selectedMetric,
  onMetricChange,
  technologyOptions,
  selectedTechnology,
  onTechnologyChange,
  bandOptions,
  selectedBand,
  onBandChange,
  pciOptions,
  pciFilter,
  onPciFilterChange,
  onClearDataFilters,
  showCells,
  onToggleCells,
  showWorstSites,
  onToggleWorstSites,
  showPredictions,
  onTogglePredictions,
  lbPredictionControlProps,
  showAlarms,
  onToggleAlarms,
  alarmUploads,
  selectedAlarmUploadId,
  onAlarmUploadChange,
  uploadedAlarmStatus,
  showTechHandovers,
  onToggleTechHandovers,
  showBandHandovers,
  onToggleBandHandovers,
  showPciHandovers,
  onTogglePciHandovers,
  showPciCollision,
  onTogglePciCollision,
  showPciConfusion,
  onTogglePciConfusion,
  showOvershooting,
  onToggleOvershooting,
  showMissingNeighbours,
  onToggleMissingNeighbours,
}) {
  return (
    <div className="space-y-4 border-b border-slate-800/80 bg-slate-950 p-4 text-slate-100">
      {dataLoading && <p role="status" className="text-sm text-blue-300">Loading all site-data pages...</p>}
      {!dataLoading && mapPreparing && !mapPreparationError && <p role="status" className="text-sm text-blue-300">Site data fetched. Preparing map and site layers...</p>}
      {mapPreparationError && <div role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200"><p>{mapPreparationError}</p><button type="button" onClick={onReloadMap} className="mt-2 rounded border px-3 py-1.5">Reload map</button></div>}
      {!dataLoading && (fetchError || mapDataCount === 0) && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 shadow-md backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>Site data map status</span>
          </div>
          {fetchError && onRetryData && <button type="button" onClick={onRetryData} className="mt-3 rounded-lg border border-amber-400/50 px-3 py-1.5 text-xs text-amber-100">Retry site data</button>}
          <div className="mt-1.5 text-xs leading-5 text-amber-300/90">
            {fetchError ||
              (totalSiteRows > 0
                ? `${totalSiteRows} site row(s) found, but ${missingCoordinateRows} row(s) do not have valid lat/lon values.`
                : "No uploaded site rows found yet. Upload Site Data first.")}
          </div>
        </div>
      )}

      {/* Group 1: Data Sources */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-400">
          <FileText className="h-4 w-4" />
          <span>Data Sources</span>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="map-site-upload" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Site Upload File
            </label>
            <select
              id="map-site-upload"
              value={selectedSiteFileId}
              onChange={(event) => onSiteFileChange(event.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="" className="bg-slate-900 text-slate-400">Select Site Data file</option>
              {siteUploads.map((upload) => (
                <option key={`site-upload-${upload.id}`} value={upload.id} className="bg-slate-900 text-white">
                  #{upload.id} - {upload.fileName}
                </option>
              ))}
            </select>
            {siteUploads.length === 0 && (
              <p className="mt-1.5 text-[11px] font-semibold text-amber-400">
                No Site Data upload found. Upload Site Data first.
              </p>
            )}
          </div>

          <MapKpiSelector
            showMetric
            uploads={uploads}
            selectedFileId={selectedFileId}
            onKpiFileChange={onKpiFileChange}
            metrics={metrics}
            selectedMetric={selectedMetric}
            onMetricChange={onMetricChange}
            compact
          />
          <div className="rounded-xl border border-orange-500/30 bg-orange-950/20 px-3 py-2 text-xs font-semibold leading-5 text-orange-200">
            Worst Cells are ranked using the selected single KPI metric only.
          </div>
        </div>
      </div>

      {/* Group 2: Site Data Filters */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-400">
            <Filter className="h-4 w-4" />
            <span>Site Data Filters</span>
          </div>
          <button
            type="button"
            onClick={onClearDataFilters}
            className="rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-[11px] font-bold text-slate-300 shadow-sm transition-all hover:bg-slate-700 hover:text-white"
          >
            Clear
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Technology
            </label>
            <select
              value={selectedTechnology}
              onChange={(event) => onTechnologyChange(event.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500"
            >
              <option value="" className="bg-slate-900 text-slate-400">All technologies</option>
              {technologyOptions.map((technology) => (
                <option key={technology} value={technology} className="bg-slate-900 text-white">
                  {technology}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Band
            </label>
            <select
              value={selectedBand}
              onChange={(event) => onBandChange(event.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500"
            >
              <option value="" className="bg-slate-900 text-slate-400">All bands</option>
              {bandOptions.map((band) => (
                <option key={band} value={band} className="bg-slate-900 text-white">
                  {band}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              PCI
            </label>
            <input
              value={pciFilter}
              onChange={(event) => onPciFilterChange(event.target.value)}
              list="map-pci-filter-options"
              placeholder="All PCI"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
            />
            <datalist id="map-pci-filter-options">
              {pciOptions.map((pci) => (
                <option key={pci} value={pci} />
              ))}
            </datalist>
          </div>
        </div>
      </div>

      {/* Group 3: Map Layer Toggles */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-400">
          <Layers className="h-4 w-4" />
          <span>Map Layer Controls</span>
        </div>

        <div className="space-y-3">
          <ToggleSwitch
            enabled={showCells}
            onChange={onToggleCells}
            label={showCells ? "Cells ON" : "Cells OFF"}
            description="Coverage Layer"
            activeColor="bg-blue-500"
            Icon={showCells ? Eye : EyeOff}
          />

          <ToggleSwitch
            enabled={showWorstSites}
            onChange={onToggleWorstSites}
            label={showWorstSites ? "Worst Sites ON" : "Worst Sites OFF"}
            description={showWorstSites ? "Orange poor-site markers visible" : "Turn on to show orange poor-site markers"}
            activeColor="bg-orange-500"
            Icon={AlertTriangle}
          />

          <ToggleSwitch
            enabled={showPredictions}
            onChange={onTogglePredictions}
            label={showPredictions ? "Recommendations ON" : "Recommendations OFF"}
            description="Recommendations"
            activeColor="bg-purple-500"
            Icon={Sparkles}
          />

          {showPredictions && (
            <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-2">
              {lbPredictionControlProps && (
                <LbPredictionControls {...lbPredictionControlProps} compact />
              )}
            </div>
          )}

          <ToggleSwitch
            enabled={showAlarms}
            onChange={onToggleAlarms}
            label={showAlarms ? "Alarms ON" : "Alarms OFF"}
            description="Alarm Markers"
            activeColor="bg-red-500"
            Icon={AlertTriangle}
          />
          {showAlarms && <div className="space-y-2 rounded-xl border border-slate-700 p-3 text-xs text-slate-300">
            <label htmlFor="map-alarm-upload" className="font-bold">Alarm source</label>
            <select id="map-alarm-upload" value={selectedAlarmUploadId} onChange={event => onAlarmUploadChange(event.target.value)} className="w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-white">
              <option value="">KPI-generated alarms</option>{alarmUploads.map(upload => <option key={upload.id} value={upload.id}>#{upload.id} - {upload.fileName}</option>)}
            </select>
            <p>{selectedAlarmUploadId ? uploadedAlarmStatus : "Open KPI-generated alarms for the selected KPI file."}</p>
          </div>}

          <ToggleSwitch
            enabled={showPciCollision}
            onChange={onTogglePciCollision}
            label={showPciCollision ? "PCI Collision ON" : "PCI Collision OFF"}
            description="Same PCI in nearby cells"
            activeColor="bg-red-500"
            Icon={AlertTriangle}
          />

          <ToggleSwitch
            enabled={showPciConfusion}
            onChange={onTogglePciConfusion}
            label={showPciConfusion ? "PCI Confusion ON" : "PCI Confusion OFF"}
            description="PCI reuse and overlap risk"
            activeColor="bg-orange-500"
            Icon={AlertTriangle}
          />

          <ToggleSwitch
            enabled={showOvershooting}
            onChange={onToggleOvershooting}
            label={showOvershooting ? "Overshooting ON" : "Overshooting OFF"}
            description="Overshooting risk markers"
            activeColor="bg-purple-500"
            Icon={Sparkles}
          />

          <ToggleSwitch
            enabled={showMissingNeighbours}
            onChange={onToggleMissingNeighbours}
            label={showMissingNeighbours ? "Missing Neighbours ON" : "Missing Neighbours OFF"}
            description="Missing neighbor markers"
            activeColor="bg-emerald-500"
            Icon={Layers}
          />

          <div className="mt-2 rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-3">
            <div className="mb-3 flex items-center gap-2 text-sm font-black text-white">
              <span>Mobility</span>
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] text-white">
                {(showTechHandovers ? 1 : 0) + (showBandHandovers ? 1 : 0) + (showPciHandovers ? 1 : 0)}
              </span>
            </div>
            <div className="space-y-3">
              <ToggleSwitch
                enabled={showTechHandovers}
                onChange={onToggleTechHandovers}
                label="Tech Handovers"
                description="Technology change points"
                activeColor="bg-violet-500"
                Icon={Eye}
              />
              <ToggleSwitch
                enabled={showBandHandovers}
                onChange={onToggleBandHandovers}
                label="Band Handovers"
                description="Frequency band changes"
                activeColor="bg-emerald-500"
                Icon={Eye}
              />
              <ToggleSwitch
                enabled={showPciHandovers}
                onChange={onTogglePciHandovers}
                label="PCI Handovers"
                description="PCI changes and conflicts"
                activeColor="bg-red-500"
                Icon={Eye}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
