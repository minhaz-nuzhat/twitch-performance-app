import { assessmentDate } from './assessmentJourney.js'
import { dateOnly, validDate } from './mobileTasks.js'

const profiles = {
  everyday: {
    force: [625, 655], forceTarget: 1450, rfd: [1480, 1640, 1530, 1390],
    balance: [2, 5, 3], jump: 18, jumpTarget: 22, phases: [[460, 480], [520, 530], [790, 820]],
    lower: [[28, 29], [16, 17], [18, 19], [16, 16.5], [17, 18], [14, 14.5]],
    upper: [[10, 10.5], [8, 8.5], [12, 12.5], [15, 15.5], [25, 27]],
    throws: [[3.1, 3.3], [3.4, 3.6], [3.2, 3.3], [3.5, 3.6]], slams: [4.5, 4.9],
    rom: [[112,114],[14,15],[40,41],[25,26],[32,34],[42,43],[132,134],[0,0],[16,17],[44,46],[14,15],[30,31],[158,165],[47,50],[160,166],[38,39],[62,65],[76,80],[142,144],[0,0],[80,82],[78,80],[70,72],[62,65],[31,32],[17,18]],
    flags: [12], finding: 'Right shoulder flexion measured 158 degrees and left 165 degrees in the seated screen. Recheck the same position at the next movement review.',
    response: 'Ravi will check the setup of your supported row and carries. Keep the agreed training plan while the team reviews your overhead movement.',
    priority: 'Build confidence with repeatable strength work',
    coach: 'Meera, your goblet squat and walking checks give us useful anchors. Keep the same tempo and test setup so the next review tells us more than a single score.',
    balanceNote: 'Single-leg stance had more recorded errors than double-leg stance. Repeat the same firm-surface protocol; this is not an injury-risk score.',
  },
  recreational: {
    force: [935, 1015], forceTarget: 2150, rfd: [2450, 2630, 2510, 2250],
    balance: [1, 3, 2], jump: 31, jumpTarget: 35, phases: [[650,690],[745,785],[1100,1160]],
    lower: [[42,44],[26,28],[26,28],[24,25],[27,29],[23,24]],
    upper: [[15,16],[11,12],[18,19],[22,23],[37,40]],
    throws: [[4.5,4.9],[4.9,5.3],[4.2,4.4],[4.6,4.8]], slams: [6.1,6.6],
    rom: [[119,121],[16,17],[44,46],[27,28],[33,38],[46,48],[138,139],[0,0],[14,19],[48,49],[15,17],[32,34],[172,175],[54,55],[174,177],[42,43],[67,71],[86,91],[147,148],[0,0],[85,87],[83,85],[77,78],[69,71],[35,36],[19,20]],
    flags: [4,8], finding: 'Right ankle dorsiflexion measured 14 degrees and left 19 degrees. Hip rotation also differed between sides in this screen; review alongside your court movement.',
    response: 'Ravi will observe the lateral-lunge setup and discuss the review alongside your Sunday doubles schedule. No additional court or gym volume is assigned by this report.',
    priority: 'Connect lateral strength with court movement',
    coach: 'Rohan, keep the current gym dose around badminton. We will compare repeatable lateral-strength and balance checks, not judge your game from one test.',
    balanceNote: 'Use the same stance, surface and trial duration at the next check. Your court balance hold is recorded separately from these balance-error trials.',
  },
  competitive: {
    force: [1410,1490], forceTarget: 3150, rfd: [3820,4050,3790,3420],
    balance: [0,2,1], jump: 42, jumpTarget: 45, phases: [[870,930],[1070,1130],[1560,1640]],
    lower: [[58,61],[37,39],[38,40],[33,35],[35,37],[30,32]],
    upper: [[20,22],[16,17],[26,28],[29,31],[46,49]],
    throws: [[6.2,6.7],[6.8,7.3],[5.8,6.0],[6.2,6.5]], slams: [8.2,8.9],
    rom: [[121,123],[18,19],[45,47],[28,29],[35,41],[48,50],[140,141],[0,0],[19,20],[49,51],[17,18],[34,35],[174,177],[56,58],[175,178],[43,45],[66,72],[84,92],[148,149],[0,0],[87,89],[85,87],[78,80],[71,74],[36,38],[20,21]],
    flags: [4,17], finding: 'Hip internal rotation measured 35 degrees right and 41 degrees left. Shoulder external rotation was 84 and 92 degrees respectively. Review these positions alongside batting and gym demands.',
    response: 'Ravi will coordinate the movement review with your pre-season checkpoint. Keep the prescribed strength and power volume until that review; these side differences do not establish injury risk.',
    priority: 'Review power alongside the current cricket workload',
    coach: 'Arjun, use the jump and force snapshots alongside your batting and gym workload. Repeat the same testing setup before changing the next power block.',
    balanceNote: 'Errors were recorded under the same firm-surface balance protocol. They are separate from cricket performance and do not provide a clinical clearance.',
  },
  longevity: {
    force: [540,580], forceTarget: 1250, rfd: [1100,1230,1180,1060],
    balance: [18,22,30], jump: null, lower: [[24,25],[14,15],[16,17],[14,15],[15,16],[12,13]],
    upper: [[9,9.5],[7,7.5],[11,11.5],[12,13],[22,24]],
    rom: [[108,110],[9,11],[36,38],[23,24],[28,30],[38,40],[128,130],[2,1],[12,15],[40,42],[12,13],[27,29],[151,155],[43,46],[153,158],[35,37],[58,61],[69,73],[137,139],[2,1],[75,78],[74,77],[65,68],[57,60],[28,30],[15,17]],
    flags: [1,8], finding: 'Hip extension measured 9 degrees right and 11 degrees left; ankle dorsiflexion was 12 and 15 degrees. Use the same supported positions when these are reviewed again.',
    response: 'Ravi will retain the agreed chair height, step height and nearby rail. Discuss the movement review in relation to stairs, walking and travel, not a sport-performance cut-off.',
    priority: 'Make everyday strength checks repeatable',
    coach: 'Kavita, chair stands and your six-minute walk are the main functional checks for this block. Supported balance is recorded with the same hand support. Jump and throwing tests are not part of this visit.',
    balanceNote: 'Supported balance holds: same stance and light fingertip support. These are timed holds, not modified BESS scores.',
  },
  returning: {
    force: [740,800], forceTarget: 1700, rfd: [1760,1920,1850,1680],
    balance: [1,4,3], jump: null, lower: [[33,35],[19,21],[21,23],[19,20],[20,22],[17,18]],
    upper: [[12,13],[9,10],[15,16],[17,18],[32,35]],
    rom: [[113,116],[11,14],[39,41],[25,26],[30,33],[41,43],[133,135],[0,0],[15,17],[44,46],[13,15],[29,31],[159,166],[46,49],[161,168],[37,40],[61,64],[75,80],[141,143],[0,0],[79,82],[77,80],[69,72],[61,64],[30,32],[17,19]],
    flags: [1,12], finding: 'Right shoulder flexion measured 159 degrees and left 166 degrees. Hip extension was 11 and 14 degrees. Repeat the same setup rather than comparing with an old training record.',
    response: 'Ravi will observe the agreed box-squat range and supported row. Your current plan remains the reference; this review does not imply an injury history or clear a return to previous loads.',
    priority: 'Rebuild a consistent routine before adding volume',
    coach: 'Dev, your controlled repetitions and comfortable sessions per week matter more than matching old loads. The force checks establish a fresh reference. Jump and throwing tests were not selected for this visit.',
    balanceNote: 'These firm-surface balance-error trials are a starting reference, not a judgement of readiness for more training.',
  },
}

const joints = [
  ['hip','Hip',['Flexion','Extension','Abduction','Adduction','Internal Rotation','External Rotation']],
  ['knee','Knee',['Flexion','Extension']],
  ['ankle','Ankle',['Dorsiflexion','Plantarflexion','Eversion','Inversion']],
  ['shoulder','Shoulder',['Flexion','Extension','Abduction','Adduction','Internal Rotation','External Rotation']],
  ['elbow','Elbow',['Flexion','Extension','Supination','Pronation']],
  ['wrist','Wrist',['Flexion','Extension','Ulnar Deviation','Radial Deviation']],
]
const round = value => Math.round(value * 100) / 100
const requiredChecks = {
  everyday: ['squat', 'walk', 'confidence'],
  recreational: ['lunge', 'balance', 'effort'],
  competitive: ['jump', 'squat', 'sprint'],
  longevity: ['chair', 'walk', 'balance'],
  returning: ['sessions', 'confidence', 'box'],
}
const difference = (left, right) => round(Math.abs(left - right) / Math.max(left, right) * 100)
const row = (factor, result, norm = 'Recorded baseline') => ({ factor, result: String(result), norm, status: 'baseline', statusLabel: 'Recorded' })
const notAssessed = (title, reason) => ({ title, status: 'not-assessed', reason })

function pairedStrength(values, names) {
  const pairs = values.map(([left,right], index) => ({ name: names[index], left, right }))
  return {
    pairs,
    asymmetryData: pairs.map(pair => ({ name: pair.name, value: difference(pair.left, pair.right) })),
    table: pairs.flatMap(pair => [
      row(`${pair.name} - Left (kg-force)`, pair.left), row(`${pair.name} - Right (kg-force)`, pair.right),
      row(`${pair.name} side difference (%)`, difference(pair.left, pair.right), 'Compare the same setup'),
    ]),
  }
}

function performanceSections(profile, checks, personaId) {
  const force = profile.force[0] + profile.force[1]
  const forceDifference = difference(...profile.force)
  const lower = pairedStrength(profile.lower, ['Knee extension','Knee curl','Hip extension','Hip flexion','Hip abduction','Hip adduction'])
  const upper = pairedStrength(profile.upper, ['Shoulder IR','Shoulder ER','Trunk rotation','Straight-leg hold','Hand grip'])
  const supported = personaId === 'longevity'
  const balanceValues = supported ? [checks.get('balance').value, profile.balance[1], profile.balance[2]] : profile.balance
  const walk = checks.get('walk')
  const coopDistance = personaId === 'competitive' ? 2700 : 2400
  const primaryMeasurement = walk
    ? { label: 'Six-minute walk distance', value: walk.value, unit: 'm' }
    : personaId === 'returning' ? { label: 'Comfortable sessions per week', value: checks.get('sessions').value, unit: 'sessions' }
      : { label: '12-minute Cooper distance', value: coopDistance, unit: 'm' }
  const sections = {
    bess: {
      title: supported ? 'Supported balance holds' : 'Modified BESS - balance errors',
      methodId: supported ? 'assessment' : 'balance', baselineOnly: true, unitLabel: supported ? 'Hold (s)' : 'Errors',
      protocol: supported ? 'Light fingertip support, same stance and surface; lower-side hold is retained in your recorded checks.' : 'Firm surface, 20-second double-leg, single-leg and tandem stances; eyes closed, hands on hips. Errors recorded separately for each stance.',
      chart: { title: supported ? 'Supported holds - same setup' : 'Recorded errors by stance', data: balanceValues.map((value,index) => ({ name: (supported ? ['Right','Left','Double-leg'] : ['Double-leg','Single-leg','Tandem'])[index], value })), refLines: [] },
      alert: { level: 'baseline', text: profile.balanceNote },
      table: balanceValues.map((value,index) => row((supported ? ['Right hold (s)','Left hold (s)','Double-leg hold (s)'] : ['Double-leg errors','Single-leg errors','Tandem errors'])[index], value)),
    },
    imtp: {
      title: 'Isometric mid-thigh pull', methodId: 'imtp', protocol: 'Same fixed bar height and joint position, force plates zeroed before testing; best valid bilateral trial. RFD is reported for the stated time windows.',
      chart: { title: 'Rate of force development (N/s)', data: profile.rfd.map((rfd,index) => ({ time: ['0-100 ms','0-150 ms','0-200 ms','0-250 ms'][index], rfd })) },
      donut: { value: forceDifference },
      summary: [{ label: 'IMTP peak force', value: `${force} N` }, { label: 'Planned target', value: `${profile.forceTarget} N` }, { label: 'Left contribution', value: `${profile.force[0]} N` }, { label: 'Right contribution', value: `${profile.force[1]} N` }, { label: 'Of planned target', value: `${round(force / profile.forceTarget * 100)}%` }],
      table: [row('Peak force (N)', force, `${profile.forceTarget} N planned target`), row('Left contribution (N)',profile.force[0]),row('Right contribution (N)',profile.force[1]),row('Side difference (%)',forceDifference,'Absolute difference / larger side'), ...profile.rfd.map((value,index) => row(`RFD ${['0-100','0-150','0-200','0-250'][index]} ms (N/s)`,value))],
    },
    lowerBody: {
      title: 'Lower-body isometric strength', methodId: 'strength', protocol: 'Handheld dynamometry, same assessor, lever position and supported setup; best valid trial per side. Values are kg-force, not training loads.',
      kneeData: lower.pairs.slice(0,2), hipData: lower.pairs.slice(2), asymmetryData: lower.asymmetryData, asymmetryReference: null,
      hqData: profile.lower[0].map((value,index) => ({ name: `${index === 0 ? 'Left' : 'Right'} H:Q`, actual: round(profile.lower[1][index] / value * 100) })),
      alert: { level: 'baseline', text: 'Compare force and side differences using the same joint position and equipment. These ratios are descriptive; they do not predict injury or prescribe a load.' }, table: [...lower.table, ...profile.lower[0].map((value,index) => row(`${index === 0 ? 'Left' : 'Right'} knee flexor:extensor force ratio (%)`, round(profile.lower[1][index] / value * 100), 'Knee curl / knee extension × 100; no matched norm supplied'))],
    },
    upperBody: {
      title: 'Upper-body and trunk strength', methodId: 'strength', protocol: 'Supported handheld-dynamometer positions for shoulder, trunk and straight-leg hold; seated grip with the same handle setting. Record force in kg-force.',
      shoulderData: upper.pairs.slice(0,2), trunkData: upper.pairs.slice(2,4), gripData: [{name:'Left',value:profile.upper[4][0]},{name:'Right',value:profile.upper[4][1]}],
      asymmetryData: upper.asymmetryData, asymmetryReference: null, gripReference: null, table: upper.table,
    },
    jump: notAssessed('Jump assessment', 'Jump and drop-jump testing were not selected for this visit. Your report retains the domain without assigning an unmeasured score.'),
    medBall: notAssessed('Medicine-ball power', 'Throwing and slam tests were not selected for this visit. Your current training and functional checks remain the focus.'),
    aerobic: {
      title: walk ? 'Walking capacity and grip' : personaId === 'returning' ? 'Activity tolerance and grip' : 'Aerobic capacity and grip',
      methodId: walk || personaId === 'returning' ? 'assessment' : 'aerobic', primaryMeasurement,
      protocol: walk ? 'Six minutes on the same indoor route under coach supervision; distance is not converted into a VO2-max value.' : personaId === 'returning' ? 'Comfortable sessions are member-reported, not a physiological capacity test. Grip is measured using the seated setup.' : '12-minute Cooper field test, distance in metres. VO2 max is an estimate using (distance - 504.9) / 44.73, not a direct gas-analysis measurement.',
      vo2: walk || personaId === 'returning' ? null : round((coopDistance - 504.9) / 44.73),
      dsiData: [], dsiNote: 'Dynamic strength index was not calculated because no paired jump trial was selected.',
      alert: { level: 'baseline', text: 'Use the same protocol at the next review. Walking distance, self-reported tolerance and field-test estimates are different measures and are not interchangeable.' },
      table: [row(`${primaryMeasurement.label} (${primaryMeasurement.unit})`, primaryMeasurement.value), row('Left hand grip (kg-force)',profile.upper[4][0]),row('Right hand grip (kg-force)',profile.upper[4][1])],
    },
  }
  if (sections.aerobic.vo2 !== null) sections.aerobic.table.push(row('Estimated VO2 max (ml/kg/min)',sections.aerobic.vo2,'Cooper field-test estimate'))
  if (profile.jump !== null) {
    const height = checks.get('jump')?.value ?? profile.jump
    const phases = profile.phases.map(([left,right],index) => ({ name: ['Braking','Propulsive','Landing'][index],left,right }))
    const flightTime = round(Math.sqrt(8 * height / 100 / 9.81))
    sections.jump = {
      title: 'Countermovement jump', methodId: 'jump', protocol: 'Hands on hips, same force plate, best of three valid trials with full recovery. Drop jumps were not selected for this visit.',
      cmjPhases: phases.map(phase => ({name:`Peak ${phase.name.toLowerCase()}`,value:phase.left + phase.right})), cmjLR: phases,
      alert: { level: 'baseline', text: `Jump height ${height} cm is a dated performance observation. Side differences do not establish injury risk. Repeat before changing training volume.` },
      cmjTable: [row('Jump height (cm)',height,`${profile.jumpTarget} cm planned target`),row('Derived flight time (s)',flightTime),row('Derived take-off velocity (m/s)',round(Math.sqrt(2 * 9.81 * height / 100))),...phases.map(phase=>row(`${phase.name} side difference (%)`,difference(phase.left,phase.right)))],
      dropJumpTable: [], dropJumpChart: [], dropJumpNote: 'No drop-jump trial recorded at this visit.',
    }
    const dsi = round((phases[1].left + phases[1].right) / force)
    sections.aerobic.dsiData = [{name:'Recorded DSI',value:dsi}]
    sections.aerobic.dsiNote = 'Peak propulsive force / IMTP peak force from this visit. This descriptive ratio is not a diagnosis of a strength or speed deficit.'
    sections.aerobic.table.push(row('Dynamic strength index',dsi,'Same-visit force and jump protocols'))
  }
  if (profile.throws) sections.medBall = {
    title: 'Medicine-ball power', methodId: 'throw',
    protocol: 'Same 2 kg ball and radar position; three valid efforts per setup, average and peak release speed. Side labels refer to the stance/direction, not separate arms for the chest pass.',
    throwData: profile.throws.map(([left,right],index)=>({name:['Rotational avg','Rotational peak','Chest pass avg','Chest pass peak'][index],left,right})),
    slamData: profile.slams.map((value,index)=>({name:index === 0 ? 'Average' : 'Peak',value})),
    table: [...profile.throws.flatMap(([left,right],index) => [
      row(`${['Rotational average','Rotational peak','Chest-pass average','Chest-pass peak'][index]} - Left setup (m/s)`,left),
      row(`${['Rotational average','Rotational peak','Chest-pass average','Chest-pass peak'][index]} - Right setup (m/s)`,right),
    ]),row('Slam average (m/s)',profile.slams[0]),row('Slam peak (m/s)',profile.slams[1])],
  }
  return sections
}

export function memberReports(member, today) {
  const profile = member && profiles[member.id]
  if (!profile || member.hasBaseline === false || !Array.isArray(member.evidence) || !Array.isArray(member.assessmentHistory)) return null
  if (member.evidence.length !== 3 || !requiredChecks[member.id].every(id => member.evidence.some(metric => metric.id === id))) return null
  const seeds = member.evidence.map(metric => {
    if (metric.recorded === false) return null
    const seed = member.assessmentHistory.find(entry => entry.id === `${metric.id}-initial` && entry.evidenceId === metric.id)
    return seed && Number.isFinite(seed.value) && validDate(dateOnly(seed.date)) && dateOnly(seed.date) <= today ? { ...seed, source: metric.source, protocol: metric.protocol } : null
  })
  if (seeds.length !== 3 || seeds.some(seed => !seed) || new Set(seeds.map(seed=>dateOnly(seed.date))).size !== 1) return null
  const date = dateOnly(seeds[0].date)
  const checks = new Map(seeds.map(seed=>[seed.evidenceId,seed]))
  const sections = performanceSections(profile, checks, member.id)
  let movementIndex = 0
  const romJoints = joints.map(([id,label,names]) => {
    const movements = names.map(movement => {
      const index = movementIndex++
      const [right,left] = profile.rom[index]
      return { movement, right, left, reference: 'Repeat same setup', status: profile.flags.includes(index) ? 'review' : 'recorded' }
    })
    return { id, label, movements, status: movements.some(item=>item.status === 'review') ? 'review' : 'recorded', summary: 'Compare these recorded positions with the same assessor and setup at follow-up.' }
  })
  const force = profile.force[0] + profile.force[1]
  const identity = { name: member.name, id: member.id, personaId: member.id, sport: member.sport, position: member.position, coach: 'Ravi', assessmentDate: assessmentDate(date), date, testNo: 1 }
  const performance = {
    member: identity, goal: member.goal, sections, recordedChecks: seeds, coachNote: profile.coach,
    kpis: [{label:'IMTP peak force',value:String(force),unit:'N',target:`${profile.forceTarget} N`,status:'baseline',statusLabel:'Recorded'}],
    priorities: [{id:'training',priority:'Training focus',title:profile.priority,description:profile.coach},{id:'movement',priority:'Movement follow-up',title:'Review with the physio',description:profile.finding}],
    fullResultsSummary: Object.entries(sections).flatMap(([assessment,section]) => section.status === 'not-assessed'
      ? [{assessment:section.title,factor:'Test selection',result:'Not assessed',norm:section.reason,status:'baseline',statusLabel:'Not assessed'}]
      : (section.table || section.cmjTable || []).map(result=>({assessment:section.title || assessment,...result}))),
  }
  const physio = {
    id:`${member.id}-rom-${date}`, memberId:member.id, assessmentDate:assessmentDate(date), date, assessor:'Nisha Rao · Physiotherapist', reviewedBy:'Coach Ravi',
    measurementType:'Active range of motion', unit:'degrees', protocol:'Standard goniometric screen; same supported positions and assessor at follow-up. Side differences are descriptive, not population cut-offs.',
    summary:{review:profile.flags.length,withinReference:0,primaryFinding:profile.finding,programResponse:profile.response}, joints:romJoints,
  }
  return { performance, physio, date }
}
