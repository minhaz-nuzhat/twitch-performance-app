import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, Award, ChartNoAxesCombined, Check, ChevronRight, CircleHelp, Info, Layers, ListOrdered, Ruler, Target, Trophy } from 'lucide-react'
import TierBadge from '../components/ui/TierBadge'
import { mockPerformanceScore } from '../data/mockData'
import { DetailSheet } from './Visuals'
import { useResearch } from './ResearchContext'
import { clientJourneyState, dataSciencePath } from './navigation'
import ClientBackLink from './ClientBackLink'
import { leaderboardPath, leaderboardPosition, leaderboardRows, leaderboardSelection, leaderboardUrl, leaderboardViews } from './leaderboardJourney'
import './leaderboardProduct.css'

export function LeaderboardSpotlight({ member }) {
  const position = leaderboardPosition(member)
  if (!position) return null
  return <Link className="lb-spotlight" to={leaderboardPath} state={{ returnTo: '/experience' }} aria-label={`Top-five spotlight. Position ${position.rank} in the illustrative studio strength-index snapshot. View leaderboard.`}>
    <span className="lb-spotlight-art" aria-hidden="true"><Trophy size={29} /><span>#{position.rank}</span></span><span className="lb-spotlight-copy"><strong>Your top-five spotlight</strong><span>Studio strength index</span><small>Illustrative snapshot</small></span><ChevronRight size={19} aria-hidden="true" />
  </Link>
}

const viewIcons = { ranking: ListOrdered, context: CircleHelp }
const comparisons = [
  { Icon: Ruler, title: 'The same measure', detail: 'A strength-index score is not a jump height, sprint time or overall fitness score.' },
  { Icon: Check, title: 'The same setup', detail: 'Equipment, technique, test conditions and scoring rules need to match.' },
  { Icon: Layers, title: 'A relevant group', detail: 'Training goals, experience and the comparison period matter. A mixed list is not a matched benchmark.' },
]

export default function LeaderboardProduct() {
  const { member } = useResearch()
  return member ? <MemberLeaderboard key={member.id} member={member} /> : null
}

function MemberLeaderboard({ member }) {
  const location = useLocation()
  const [params] = useSearchParams()
  const { view, invalid } = leaderboardSelection(params.get('view'))
  const position = leaderboardPosition(member)
  const [sheet, setSheet] = useState(null)
  const returnState = clientJourneyState(location)
  return <div className="rp-page rp-stack lb-product">
    <ClientBackLink className="lb-back" />
    <header className="rp-compact-heading"><h1>Leaderboard</h1><button type="button" className="rp-icon-button" aria-label="About leaderboard visibility" onClick={() => setSheet('about')}><Info size={20} /></button></header>
    <nav className="lb-navigation" aria-label="Leaderboard pages">{leaderboardViews.map(item => {
      const Icon = viewIcons[item.id]
      return <Link key={item.id} to={leaderboardUrl(item.id)} state={location.state} aria-current={view === item.id ? 'page' : undefined}><Icon size={18} aria-hidden="true" />{item.label}</Link>
    })}</nav>
    {invalid && <p className="rp-notice" role="status">That leaderboard view is unavailable. <Link className="rp-link" to={leaderboardPath} state={location.state} replace>Reset leaderboard view</Link></p>}
    {view === 'ranking' && <>
      <section className="lb-board" aria-labelledby="lb-board-heading">
        <header className="lb-board-heading"><span className="lb-cup" aria-hidden="true"><Trophy size={31} /></span><div><p>STUDIO TOP FIVE</p><h2 id="lb-board-heading">Strength index</h2><span>Illustrative snapshot · not a live ranking</span></div></header>
        <div className="lb-list-heading" aria-hidden="true"><span>Position & member</span><span>Points</span></div>
        <ol className="lb-ranking" aria-label="Illustrative studio top five">{leaderboardRows.map(row => {
          const own = position?.rank === row.rank
          return <li key={row.rank} className={`${own ? 'lb-own-row ' : ''}${row.rank === 1 ? 'lb-first-row' : ''}`} aria-label={`Position ${row.rank}, ${row.name}${own ? ', you' : ''}, ${row.score} strength-index points, recorded change ${row.trend} points`}>
            <span className={`lb-position lb-position-${row.rank}`} aria-label={`Position ${row.rank}`}>{row.rank === 1 ? <Award size={23} aria-hidden="true" /> : row.rank}</span>
            <span className="lb-avatar" aria-hidden="true">{row.initials}</span>
            <span className="lb-member"><strong>{row.name}{own && <span className="lb-you">You</span>}</strong><small>{row.program}</small></span>
            <span className="lb-score"><strong>{row.score}</strong><small aria-label={`Recorded change ${row.trend} points`}>{row.trend}</small></span>
          </li>
        })}</ol>
        <p className="lb-snapshot-note">Changes are recorded points, not percentages. Snapshot and change dates were not supplied.</p>
        <Link className="rp-link" to={leaderboardUrl('context')} state={location.state}>What can I take from this?<ArrowRight size={16} /></Link>
      </section>
      {position ? <section className="lb-recognition"><span className="lb-recognition-mark" aria-hidden="true">#{position.rank}</span><div><h2>{member.name.split(' ')[0]}, you have a place in this snapshot</h2><p>A little recognition alongside your own goals. Keep following the training plan agreed with Ravi.</p></div></section> : <section className="lb-unranked"><ChartNoAxesCombined size={25} aria-hidden="true" /><div><h2>Your progress has its own story</h2><p>No personal position is recorded in this snapshot. Follow your own results and goals below.</p></div></section>}
    </>}
    {view === 'context' && <>
      <section className="lb-comparison-intro"><span className="lb-comparison-art" aria-hidden="true"><Ruler size={31} /><span>=</span><Ruler size={31} /></span><h2>Compare like with like</h2><p>A useful comparison helps you ask a better question—not change your training to chase a place.</p></section>
      <section className="lb-section" aria-label="What makes comparisons useful">{comparisons.map(({ Icon, title, detail }) => <div className="lb-context-row" key={title}><span className="lb-context-icon"><Icon size={22} aria-hidden="true" /></span><div><h3>{title}</h3><p>{detail}</p></div></div>)}</section>
      <section className="lb-section"><h2>What this board does—and does not—say</h2><p>These are the original five example positions and strength-index scores. The scoring formula, matched comparison group and dates are not attached, so this is not a validated benchmark.</p><p>Your own measurements keep their units and testing methods. They are never added together to invent a place here.</p><button className="rp-link" type="button" onClick={() => setSheet('tiers')}>Explore the original tier concept<ArrowRight size={16} /></button></section>
    </>}
    <Link className="lb-personal-goal" to="/experience/progress" state={returnState}><span className="lb-goal-icon"><Target size={26} aria-hidden="true" /></span><span><small>{member.name.split(' ')[0]}’s own direction</small><strong>{member.goal}</strong><span>See my progress<ArrowRight size={16} aria-hidden="true" /></span></span></Link>
    <Link className="lb-evidence-link" to={dataSciencePath} state={returnState}>Explore data & science<ChevronRight size={17} aria-hidden="true" /></Link>
    <DetailSheet open={sheet === 'about'} onClose={() => setSheet(null)} title="Who sees the spotlight?"><div className="rp-stack"><p>The automatic Today spotlight is only for a member with an explicitly linked top-five position. Everyone can open Leaderboard from the menu.</p><p>Arjun is the existing top-five example, linked to position 2 in the original fixture. A matching name alone never assigns that position to another account. New-joiner accounts do not receive the highlight.</p><p>This is an undated illustrative snapshot, not a live studio ranking or an assessment result. Workout logs, attendance, membership price, research preferences and profile scores cannot create or change a position.</p><p>Program labels belong to this snapshot, not your current prescription. Original “current user” flags and the sample’s “your rank” value are not applied to everyone.</p></div></DetailSheet>
    <DetailSheet open={sheet === 'tiers'} onClose={() => setSheet(null)} title="Original tier concept"><div className="rp-stack"><p>These original composite-score ranges are a separate product concept, not strength-index places or clinical standards.</p><div className="lb-tier-grid">{['bronze', 'silver', 'gold', 'elite'].map(tier => <div key={tier}><TierBadge tier={tier} showRange /></div>)}</div><p>The original composite example is {mockPerformanceScore.composite} points with a {mockPerformanceScore.tier} tier. It is not assigned to you here and does not determine the five strength-index positions.</p><p>No tier means medical clearance, a training prescription or a universal sport benchmark.</p></div></DetailSheet>
  </div>
}
