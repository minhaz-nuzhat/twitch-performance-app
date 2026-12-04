export const scientificReferences = [
  {
    id: 'bell-bess', authors: 'Bell DR et al.', year: 2011,
    title: 'Systematic Review of the Balance Error Scoring System',
    journal: 'Sports Health', doi: '10.1177/1941738111403122', type: 'Systematic review',
    supports: 'How BESS balance errors are assessed, and the reliability and validity of the test.',
    limits: 'Reliability varies by examiner, stance and population. The full BESS review does not validate this sample report\'s modified protocol or its exact cutoffs.',
  },
  {
    id: 'comfort-imtp', authors: 'Comfort P et al.', year: 2019,
    title: 'Standardization and Methodological Considerations for the Isometric Midthigh Pull',
    journal: 'Strength & Conditioning Journal', doi: '10.1519/SSC.0000000000000433', type: 'Methods review',
    supports: 'Standardizing IMTP positioning, force-time data collection and analysis.',
    limits: 'Equipment, posture, sampling and gross versus net force affect comparisons. This is not a universal force target for Indian gym clients or female cricketers.',
  },
  {
    id: 'maffiuletti-rfd', authors: 'Maffiuletti NA et al.', year: 2016,
    title: 'Rate of force development: physiological and methodological considerations',
    journal: 'European Journal of Applied Physiology', doi: '10.1007/s00421-016-3346-6', type: 'Methods review',
    supports: 'Rate of force development and the importance of contraction onset, sampling and analysis windows.',
    limits: 'Different time windows and testing methods cannot be treated as equivalent. It does not validate the prototype\'s Explosive Score or predict an individual\'s injury.',
  },
  {
    id: 'claudino-cmj', authors: 'Claudino JG et al.', year: 2017,
    title: 'The countermovement jump to monitor neuromuscular status: A meta-analysis',
    journal: 'Journal of Science and Medicine in Sport', doi: '10.1016/j.jsams.2016.08.011', type: 'Meta-analysis',
    supports: 'Using standardized repeated CMJ measurements to monitor neuromuscular status; trial averaging affects sensitivity.',
    limits: 'A single jump is not a diagnosis of fatigue or a direct measurement of power. The paper does not establish a universal 16-inch cricket target.',
  },
  {
    id: 'louder-rsi', authors: 'Louder T, Thompson BJ, Bressel E', year: 2021,
    title: 'Association and Agreement between Reactive Strength Index and Reactive Strength Index-Modified Scores',
    journal: 'Sports', doi: '10.3390/sports9070097', type: 'Measurement study',
    supports: 'Distinguishing drop/depth-jump RSI from countermovement-jump RSI-mod; the two scores showed poor agreement.',
    limits: 'Studied college basketball athletes and active young adults. It does not validate a drop-jump mRSI label, a universal normal range or an injury interpretation.',
  },
  {
    id: 'thomas-dsi', authors: 'Thomas C, Jones PA, Comfort P', year: 2015,
    title: 'Reliability of the Dynamic Strength Index in College Athletes',
    journal: 'International Journal of Sports Physiology and Performance', doi: '10.1123/ijspp.2014-0255', type: 'Reliability study',
    supports: 'Test-retest reliability of a jump-force to IMTP-force ratio under a specified protocol.',
    limits: 'Nineteen male college athletes performed squat jumps, not the sample report\'s CMJ protocol. This does not establish universal 0.8 programming or clinical thresholds.',
  },
  {
    id: 'stockbrugger-throw', authors: 'Stockbrugger BA, Haennel RG', year: 2001,
    title: 'Validity and Reliability of a Medicine Ball Explosive Power Test',
    journal: 'Journal of Strength and Conditioning Research', doi: '10.1519/00124278-200111000-00006', type: 'Validation study',
    supports: 'A specific medicine-ball throwing test as a measure of explosive performance.',
    limits: 'Ball mass, throwing technique and starting position must match. This does not validate every seated, rotational or overhead throw, or the sample report\'s distance targets.',
  },
  {
    id: 'cooper-run', authors: 'Cooper KH', year: 1968,
    title: 'A Means of Assessing Maximal Oxygen Intake',
    journal: 'JAMA', doi: '10.1001/jama.1968.03140030033008', type: 'Field-test study',
    supports: 'The 12-minute run as a field method for estimating aerobic capacity.',
    limits: 'An estimate is not a laboratory gas-exchange measurement. The original population and protocol do not establish a universal cricket minimum or apply to every submaximal test.',
  },
  {
    id: 'dodds-grip', authors: 'Dodds RM et al.', year: 2014,
    title: 'Grip Strength across the Life Course: Normative Data from Twelve British Studies',
    journal: 'PLOS ONE', doi: '10.1371/journal.pone.0113637', type: 'Normative study',
    supports: 'Age- and sex-related context for grip strength in British study populations.',
    limits: 'Device, posture and population matter. These are not India-specific or female-cricket norms, and do not establish the report\'s 30.5 kg target or injury resilience.',
  },
  {
    id: 'soucie-rom', authors: 'Soucie JM et al.', year: 2011,
    title: 'Range of motion measurements: reference values and a database for comparison studies',
    journal: 'Haemophilia', doi: '10.1111/j.1365-2516.2010.02399.x', type: 'Reference-value study',
    supports: 'Age- and sex-dependent passive goniometric ROM reference values in healthy people aged 2-69.',
    limits: 'Passive, not active ROM; selected movements at five joints, not all 26 report rows or wrist measurements. It does not validate the sample\'s active-ROM ranges or clinical flags.',
  },
  {
    id: 'stark-dynamometry', authors: 'Stark T et al.', year: 2011,
    title: 'Hand-held Dynamometry Correlation With the Gold Standard Isokinetic Dynamometry: A Systematic Review',
    journal: 'PM&R', doi: '10.1016/j.pmrj.2010.10.025', type: 'Systematic review',
    supports: 'Evidence on hand-held dynamometry for clinical muscle-strength assessment.',
    limits: 'Hand-held and fixed-frame or force-plate systems are not automatically interchangeable. Confirm the sample report\'s equipment, stabilization, positions and units before applying this evidence.',
  },
  {
    id: 'bishop-asymmetry', authors: 'Bishop C, Turner A, Read P', year: 2018,
    title: 'Effects of inter-limb asymmetries on physical and sports performance: a systematic review',
    journal: 'Journal of Sports Sciences', doi: '10.1080/02640414.2017.1361894', type: 'Systematic review',
    supports: 'Task-specific relationships between inter-limb differences and physical performance.',
    limits: 'This is a performance review, not validation of an individual injury prediction. It does not establish a universal 10-15% injury-risk threshold.',
  },
  {
    id: 'impellizzeri-acwr', authors: 'Impellizzeri FM et al.', year: 2020,
    title: 'Acute:Chronic Workload Ratio: Conceptual Issues and Fundamental Pitfalls',
    journal: 'International Journal of Sports Physiology and Performance', doi: '10.1123/ijspp.2019-0864', type: 'Critical methods paper',
    supports: 'Why workload ratios have methodological and causal-interpretation problems.',
    limits: 'Included as a caution, not an endorsement: ACWR should not be treated as an injury probability, a safe zone or a load-change prescription.',
  },
  {
    id: 'zourdos-rir', authors: 'Zourdos MC et al.', year: 2016,
    title: 'Novel Resistance Training-Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve',
    journal: 'Journal of Strength and Conditioning Research', doi: '10.1519/JSC.0000000000001049', type: 'Scale study',
    supports: 'A resistance-training-specific RPE scale anchored to estimated repetitions remaining.',
    limits: 'Studied experienced and novice squatters. RIR is an estimate, not a sensor measurement; this does not validate every exercise, session-effort score or automatic load adjustment.',
  },
  {
    id: 'jones-chair', authors: 'Jones CJ, Rikli RE, Beam WC', year: 1999,
    title: 'A 30-s chair-stand test as a measure of lower body strength in community-residing older adults',
    journal: 'Research Quarterly for Exercise and Sport', doi: '10.1080/02701367.1999.10608028', type: 'Validation study',
    supports: 'Reliability and validity of a specified 30-second chair-stand test in community-dwelling adults over 60.',
    limits: 'Kavita is 58, outside the studied age group. Different chair heights or hand support change the protocol; the demo targets are coach-set, not published norms or a falls diagnosis.',
  },
  {
    id: 'ats-walk', authors: 'ATS Committee on Proficiency Standards for Clinical Pulmonary Function Laboratories', year: 2002,
    title: 'ATS Statement: Guidelines for the Six-Minute Walk Test',
    journal: 'American Journal of Respiratory and Critical Care Medicine', doi: '10.1164/ajrccm.166.1.at1102', type: 'Practice guideline',
    supports: 'Standardization, safety considerations and interpretation limits for a six-minute walk test.',
    limits: 'The guideline specifies a course and standardized instructions. The demo\'s unspecified indoor route must not be assumed equivalent; distance alone does not diagnose a cardiac or lung condition.',
  },
  {
    id: 'haugen-sprint', authors: 'Haugen T, Buchheit M', year: 2016,
    title: 'Sprint Running Performance Monitoring: Methodological and Practical Considerations',
    journal: 'Sports Medicine', doi: '10.1007/s40279-015-0446-0', type: 'Methods review',
    supports: 'Standardizing sprint timing and accounting for typical measurement error before interpreting changes.',
    limits: 'Start position, timing-gate setup, surface and trial selection affect short sprint times. One small difference is not proof of a true training adaptation.',
  },
]

export function referencesFor(ids) {
  return ids.map(id => {
    const reference = scientificReferences.find(item => item.id === id)
    if (!reference) throw new Error(`Unknown scientific reference: ${id}`)
    return reference
  })
}

export const assessmentDomainMethods = {
  bess: 'balance', imtp: 'imtp', lowerBody: 'strength', upperBody: 'strength',
  jump: 'jump', medBall: 'throw', aerobic: 'aerobic',
}

export const kpiReferenceIds = {
  'IMTP Peak Force': ['comfort-imtp'],
  'CMJ Jump Height': ['claudino-cmj'],
  'VO2 Max': ['cooper-run'],
  'Grip Strength R': ['dodds-grip'],
  'IMTP Asymmetry': ['bishop-asymmetry'],
  'React. Strength Idx': ['louder-rsi'],
  'Dyn. Strength Index': ['thomas-dsi'],
  'Drop Jump mRSI': ['louder-rsi'],
}

export const dimensionReferenceIds = {
  'Force Index': ['comfort-imtp'],
  'Explosive Score': ['maffiuletti-rfd', 'louder-rsi'],
  'Power Index': ['maffiuletti-rfd'],
  'Cardiovascular Fitness': ['cooper-run'],
  'Mobility Score': ['soucie-rom'],
  'Symmetry Score': ['bishop-asymmetry'],
  'Injury Risk Index': ['bishop-asymmetry', 'impellizzeri-acwr'],
  'Body Composition': [], 'Training Adherence': [], 'Nutrition Compliance': [], 'Recovery Score': [],
}

export const memberMetricReferenceIds = {
  jump: ['claudino-cmj'], sprint: ['haugen-sprint'], chair: ['jones-chair'], walk: ['ats-walk'],
}

export const memberMetricMethods = {
  jump: 'jump', sprint: 'sprint', chair: 'chair', walk: 'walk',
}
