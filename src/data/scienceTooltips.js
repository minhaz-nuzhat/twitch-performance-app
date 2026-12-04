// Papers support the named tests, not the legacy prototype's composite scores.
export const DIMENSION_TOOLTIPS = {
  'Force Index':
    'IMTP assesses isometric force under a standardized protocol. Force per body mass (N/kg) is not the same as a multiple of body weight; the prototype index and sample targets are not validated by the testing paper.',
  'Explosive Score':
    'Rate of force development and reactive-strength tests describe different aspects of explosive performance. They depend on the protocol and equipment; the combined prototype score has no attached validation.',
  'Power Index':
    'Mechanical power is force multiplied by velocity under specified conditions. The legacy Power Index is an illustrative composite, not a direct power measurement or a validated classification of training needs.',
  'Cardiovascular Fitness':
    'Aerobic capacity may be estimated with a specified field test or measured using laboratory gas exchange. Cooper run evidence does not validate every submaximal test or the prototype fitness score.',
  'Mobility Score':
    'Range of motion depends on the joint, technique and whether movement is active or passive. The related reference study measured passive ROM; it does not validate this composite score, every active-ROM target or injury prediction.',
  'Symmetry Score':
    'Side-to-side differences depend on the task and calculation. A performance association is not a prediction that a person will be injured; no universal 10-15% injury threshold is established here.',
  'Injury Risk Index':
    'This is an illustrative prototype flag, not a validated injury probability or clinical decision tool. Asymmetry, mobility and workload measures cannot establish an individual diagnosis or clearance.',
  'Body Composition':
    'Interpretation requires the actual measurement method and an appropriate reference population. No validated body-composition scoring equation or universal sport-specific target is attached to this prototype.',
  'Training Adherence':
    'A descriptive comparison of completed and assigned sessions over the stated period. It does not measure fitness or prove why performance changed; counting rules differ between the legacy and research demos.',
  'Nutrition Compliance':
    'Self-reported adherence to a nutrition plan, not an independently measured intake or validated clinical nutrition score. Missing entries should not be interpreted as poor compliance.',
  'Recovery Score':
    'An illustrative composite of recovery-related information. The collection method and scoring equation need to be documented before it can be interpreted; a score does not establish readiness or dictate training load.',
}

export const DERIVED_TOOLTIPS = {
  athleticAge:
    'An illustrative legacy-demo age estimate, not biological age or a validated clinical assessment. No published conversion equation or matched reference dataset is attached.',
  fatigueScore:
    'An acute-to-chronic workload ratio is a descriptive ratio with important methodological limitations. It is not a fatigue measurement, injury probability or validated safe/danger zone; do not prescribe load from it alone.',
}

export const KPI_TOOLTIPS = {
  'IMTP Peak Force':
    'Peak force during an isometric mid-thigh pull depends on the setup and force definition. N/kg and multiples of body weight are different units; the report target requires confirmation and is not a universal cricket or injury threshold.',
  'CMJ Jump Height':
    'Countermovement-jump height is a test-specific performance measure, not power in watts or a diagnosis of fatigue. The report target is source-authored, not a universal 16-inch norm established by the linked review.',
  'VO2 Max':
    'The sample describes an aerobic-capacity estimate using a Cooper 12-minute run. This is not direct laboratory VO2 measurement; the linked field-test paper does not establish a universal cricket minimum.',
  'Grip Strength R':
    'Right-hand grip strength depends on device, posture and trial selection. British age/sex reference data are useful context, not an India-specific cricket norm, proof of injury resilience or validation of the sample target.',
  'IMTP Asymmetry':
    'A side-to-side force difference under the report protocol. The formula and denominator must be documented; a percentage alone does not establish an injury risk or a universal abnormality threshold.',
  'React. Strength Idx':
    'RSI commonly divides drop-jump height in metres by ground contact time in seconds. It is not interchangeable with CMJ RSI-mod; drop height and testing technique affect interpretation.',
  'Dyn. Strength Index':
    'The sample describes CMJ peak force divided by IMTP peak force. The linked reliability study used squat jumps in male college athletes; it does not automatically validate this variant or a universal 0.8 programming threshold.',
  'Drop Jump mRSI':
    'The source report retains this label, but the protocol needs confirmation: RSI-mod commonly uses CMJ height divided by time to take-off. A high value alone does not demonstrate inefficient elastic-energy use or injury.',
}

export const DASHBOARD_TOOLTIPS = {
  performanceScore:
    'An illustrative legacy composite across performance dimensions. No complete validated scoring specification or matched benchmark dataset is attached; its tiers are product concepts, not clinical or universal sport standards.',
  strengthIndex:
    'An illustrative legacy summary of several performance qualities, not a direct measurement of athletic ability. It does not establish injury resilience or independently prescribe a training program.',
  priorityFocus:
    'A suggested focus in the demo plan, not a scientifically established ranking of what will improve a client most. Coach review is needed; no actual review should be inferred from this sample.',
  recoveryRisk:
    'Session load may be described as session RPE multiplied by duration, with explicit time windows for aggregation. ACWR does not establish a causal safe zone, an individual injury probability or an automatic reason to change load.',
  sessionAdherence:
    'Completed sessions compared with assigned sessions over the stated period. This is descriptive counting, not proof of fitness improvement or a validated comparison with training intensity.',
  compositeScore:
    'An illustrative legacy-demo aggregate, not a validated combination of eleven clinical dimensions. A paper supporting an individual test does not validate the composite, its tiers or automated interpretation.',
}
