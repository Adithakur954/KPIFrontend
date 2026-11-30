// Session-only context: the backend does not persist a reproducible run record.
export function captureAnalysisConfig({ fileId, method, mlMode, quantile, taFile }) {
  return { fileId: String(fileId), method, mlMode: String(mlMode), quantile: Number(quantile), taFile: taFile || null };
}

export function analysisInputsChanged(config, current) {
  if (!config) return false;
  const value = String(current.quantile ?? '').trim();
  return config.fileId !== String(current.fileId)
    || config.method !== current.method
    || config.mlMode !== String(current.mlMode)
    || !value || !Number.isFinite(Number(value)) || config.quantile !== Number(value)
    || config.taFile !== (current.taFile || null);
}
