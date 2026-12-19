// Client charts use the saved series directly, without population thresholds.
export function clientAssessmentVisuals(report, domain) {
  const section = report.sections[domain]
  if (section.status === 'not-assessed') return []
  const single = (title, unit, rows, key = 'value', label = 'name') => ({
    title, unit, series: [{ key, label: 'Recorded' }],
    rows: rows.map(row => ({ ...row, name: row[label] })),
  })
  const paired = (title, unit, rows) => ({
    title, unit, rows, series: [{ key: 'left', label: 'Left' }, { key: 'right', label: 'Right' }],
  })
  switch (domain) {
    case 'bess': return [single(section.chart.title, section.unitLabel === 'Errors' ? 'errors' : 's', section.chart.data)]
    case 'imtp': return [
      single(section.chart.title, 'N/s', section.chart.data, 'rfd', 'time'),
      single('Left–right side difference', '%', [{ name: 'Absolute difference / larger side', value: section.donut.value }]),
    ]
    case 'lowerBody': return [
      paired('Knee force', 'kg-force', section.kneeData),
      paired('Hip force', 'kg-force', section.hipData),
      single('Knee flexor:extensor force ratio', '%', section.hqData, 'actual'),
      single('Lower-body side differences', '%', section.asymmetryData),
    ]
    case 'upperBody': return [
      paired('Shoulder force', 'kg-force', section.shoulderData),
      paired('Trunk rotation and straight-leg hold force', 'kg-force', section.trunkData),
      single('Hand grip force', 'kg-force', section.gripData),
      single('Upper-body side differences', '%', section.asymmetryData),
    ]
    case 'jump': return [
      single('CMJ peak force by phase', 'N', section.cmjPhases),
      paired('CMJ force by side', 'N', section.cmjLR),
    ]
    case 'medBall': return [
      paired('Medicine-ball release speed by setup', 'm/s', section.throwData),
      single('Downward slam release speed', 'm/s', section.slamData),
    ]
    case 'aerobic': return [
      single(section.primaryMeasurement.label, section.primaryMeasurement.unit, [{ name: section.primaryMeasurement.label, value: section.primaryMeasurement.value }]),
      ...(Number.isFinite(section.vo2) ? [single('Estimated VO₂ max · Cooper field test', 'ml/kg/min', [{ name: 'Field-test estimate, not direct measurement', value: section.vo2 }])] : []),
      single('Hand grip force · separate measure', 'kg-force', report.sections.upperBody.gripData),
      ...(section.dsiData.length ? [single('Dynamic strength index · descriptive ratio', 'ratio', section.dsiData)] : []),
    ]
    default: return []
  }
}

export function clientChartMaximum(chart) {
  return Math.max(1, ...chart.rows.flatMap(row => chart.series.map(series => row[series.key])))
}

export const clientReportCaveat = 'Prototype report: the detailed test and movement values are supplied illustrative measurements; the goal-check snapshot comes from this member’s saved demo records. No age-, sex- or sport-matched population norms are supplied. Planned targets are not normative cut-offs, and review flags are not diagnoses or clearance.'

export function clientSourceTableTitle(table, section) {
  const suffix = table.id.split('-').slice(1).join('-')
  const labels = {
    table: 'Measurements and comparison notes', cmjTable: 'CMJ measurements and derivations',
    'chart-data': section.chart ? `${section.chart.title}${section.unitLabel ? ` (${section.unitLabel})` : ''}` : null, summary: 'Force summary', kneeData: 'Knee force (kg-force)',
    hipData: 'Hip force (kg-force)', shoulderData: 'Shoulder force (kg-force)',
    trunkData: 'Trunk and straight-leg hold force (kg-force)', gripData: 'Hand grip force (kg-force)',
    hqData: 'Knee flexor:extensor force ratio (%)', asymmetryData: 'Side differences (%)',
    cmjPhases: 'CMJ total peak force by phase (N)', cmjLR: 'CMJ force by side (N)',
    throwData: 'Medicine-ball release speed by setup (m/s)', slamData: 'Slam release speed (m/s)',
    dsiData: 'Dynamic strength index (ratio)',
  }
  return labels[suffix] || table.title
}

export const clientSourceColumnLabels = {
  name: 'Measure / setup', value: 'Recorded value', left: 'Left', right: 'Right',
  time: 'Time window', rfd: 'RFD (N/s)', factor: 'Measured factor', result: 'Result',
  norm: 'Comparison / planned target', status: 'Record type', statusLabel: 'Status',
  label: 'Measure', actual: 'Recorded ratio (%)',
}
