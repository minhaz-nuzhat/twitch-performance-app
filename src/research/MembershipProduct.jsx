import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarDays, Check, ChevronRight, ClipboardList, Clock3, CreditCard, Dumbbell, Info, Layers, MessageCircle, ReceiptText, Sparkles } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import CoachRequest from './CoachRequest'
import { clientJourneyState } from './navigation'
import ClientBackLink from './ClientBackLink'
import { membershipDate, membershipJourney, membershipMoney, membershipPath, membershipPlans, membershipSelection, membershipUrl, membershipViews } from './membershipJourney'
import './membershipProduct.css'

const viewIcons = { membership: CreditCard, plans: Layers, billing: ReceiptText }
const features = [
  { Icon: Dumbbell, title: 'Your training', detail: 'The current plan and workout log.', path: '/experience/training' },
  { Icon: ClipboardList, title: 'Your assessments', detail: 'Recorded results and complete reports.', path: '/experience/assessment' },
  { Icon: MessageCircle, title: 'Your coach', detail: 'Guidance and your conversation with Ravi.', path: '/experience/guidance' },
]

export default function MembershipProduct() {
  const { member } = useResearch()
  return member ? <MemberMembership key={member.id} member={member} /> : null
}

function MemberMembership({ member }) {
  const { state } = useResearch()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const { view, invalid } = membershipSelection(params.get('view'))
  const journey = membershipJourney(member, state.today)
  const { plan, current, latestPayment, upcoming, payments, status, daysRemaining } = journey
  const [sheet, setSheet] = useState(null)
  const requestedPlan = params.get('plan')
  const selectedPlan = membershipPlans.find(item => item.id === requestedPlan) || plan || membershipPlans[1]
  const invalidPlan = requestedPlan !== null && !membershipPlans.some(item => item.id === requestedPlan)
  const requestedPayment = params.get('payment')
  const selectedPayment = payments.find(item => item.id === requestedPayment)
  const returnState = clientJourneyState(location)
  const active = ['active', 'ending'].includes(status)
  const statusLabel = { active: 'Active period', ending: daysRemaining === 0 ? 'Ends today' : `Ends in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}`, expired: 'Period ended', upcoming: 'Starts soon' }[status]
  function selection(key, value, replace = false) {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace, state: location.state })
  }
  const requestText = view === 'plans'
    ? `Hi Ravi, could you help me understand the ${selectedPlan.name} plan at ${membershipMoney(selectedPlan.price)} per month and connect me with the gym team? This is a question, not a plan change or payment authorisation.`
    : `Hi Ravi, could you help me review my membership${plan ? ` (${plan.name}, recorded period ending ${membershipDate(current.end)})` : ''} and connect me with the gym team? I have not authorised a payment or a change.`
  const needsRenewal = ['ending', 'expired'].includes(status) && !(upcoming && upcoming !== current)
  const prioritiseHelp = view === 'membership' && needsRenewal
  const help = <CoachRequest key={requestText} text={requestText} label="Membership help from Ravi" title={view === 'plans' ? `Ask about ${selectedPlan.name}` : needsRenewal ? 'Talk about your next period' : 'Need a hand with membership?'} description={view === 'plans' ? 'Send Ravi a question about this option. It does not purchase, reserve or change a plan.' : 'Ravi can help you connect with the gym team. Sending a question does not renew, cancel or charge your membership.'} buttonLabel="Send question to Ravi" sentTitle="Your question is in the conversation" sentDetail="No reply is recorded yet unless one appears in your conversation. Your membership and payments are unchanged." />
  return <div className="rp-page rp-stack mb-product">
    <ClientBackLink className="mb-back" />
    <header className="rp-compact-heading"><h1>Membership & billing</h1><button type="button" className="rp-icon-button" aria-label="About membership records" onClick={() => setSheet('about')}><Info size={20} /></button></header>
    <nav className="mb-navigation" aria-label="Membership pages">{membershipViews.map(item => {
      const Icon = viewIcons[item.id]
      return <Link key={item.id} to={membershipUrl(item.id)} state={location.state} aria-current={view === item.id ? 'page' : undefined}><Icon size={18} aria-hidden="true" />{item.label}</Link>
    })}</nav>
    {invalid && <p className="rp-notice" role="status">That membership view is unavailable. <Link className="rp-link" to={membershipPath} state={location.state} replace>Reset membership view</Link></p>}
    {status === 'invalid' && <p className="rp-error" role="alert">This membership record is incomplete or does not match your account. No plan or payment status can be confirmed. Ask Ravi to help review it.</p>}
    {view === 'membership' && <>
      {plan ? <>
        <section className={`mb-pass${plan.id === 'elite' ? ' mb-pass-elite' : ''}`} aria-labelledby="mb-plan-heading">
          <div className="mb-pass-top"><span>TWITCH · MEMBERSHIP</span><BadgeCheck size={25} aria-hidden="true" /></div>
          <div className="mb-pass-name"><div><p>{member.name}</p><h2 id="mb-plan-heading">{plan.name}</h2></div><span className="mb-pass-mark" aria-hidden="true">{member.avatarInitials || member.name.split(' ').map(part => part[0]).join('')}</span></div>
          <div className="mb-pass-bottom"><span className={`mb-status${!active ? ' mb-status-inactive' : ''}`}>{statusLabel}</span><span>{current.months === 3 ? '3 months prepaid' : 'Monthly'} · {membershipMoney(plan.price)} / month</span></div>
        </section>
        <section className="mb-section" aria-labelledby="mb-period-heading">
          <div className="mb-heading"><span className="mb-icon mb-mint"><CalendarDays size={22} aria-hidden="true" /></span><div><h2 id="mb-period-heading">{status === 'expired' ? 'Your last recorded period' : 'Your recorded period'}</h2><p>Your paid membership dates.</p></div></div>
          <div className="mb-period"><div><small>From</small><strong>{membershipDate(current.start)}</strong></div><span className="mb-period-line" aria-hidden="true"><i /><i /></span><div><small>Through</small><strong>{membershipDate(current.end)}</strong></div></div>
          <p className="mb-period-note">{upcoming && upcoming !== current ? `Your next paid period is already recorded: ${membershipDate(upcoming.start)} to ${membershipDate(upcoming.end)}.` : status === 'ending' ? 'Planning to continue? Ask the gym team about your next period.' : status === 'expired' ? 'No later paid period is recorded. Confirm your next period with the gym team.' : status === 'upcoming' ? 'This paid period has not started yet.' : 'Renewal is agreed with the gym team, not charged automatically here.'}</p>
          <Link className="rp-link" to={membershipUrl('billing')} state={location.state}>See payment records<ArrowRight size={16} /></Link>
        </section>
      </> : <section className="mb-empty"><span className="mb-empty-art" aria-hidden="true"><CreditCard size={38} /><Sparkles size={20} /></span><h2>{status === 'invalid' ? 'Let us check your record' : `${member.name.split(' ')[0]}, find your starting plan`}</h2><p>{status === 'invalid' ? 'Your existing record has not been replaced by a sample account.' : 'No paid membership period is recorded. Explore the options, then agree the details with the gym team.'}</p><Link className="rp-secondary" to={membershipUrl('plans')} state={location.state}>Explore plans<ArrowRight size={17} /></Link></section>}
      {prioritiseHelp && help}
      {active && <section className="mb-section" aria-labelledby="mb-connected-heading"><h2 id="mb-connected-heading">Keep your routine connected</h2><p className="rp-muted">Jump back into your own coaching journey.</p><div className="mb-shortcuts">{features.map(({ Icon, title, detail, path }) => <Link key={path} to={path} state={returnState}><span className="mb-icon"><Icon size={21} aria-hidden="true" /></span><span><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>)}</div></section>}
      {plan && <Link className="mb-compare" to={membershipUrl('plans')} state={location.state}><Layers size={23} aria-hidden="true" /><span><strong>Considering a different plan?</strong><small>Compare first. Nothing changes automatically.</small></span><ChevronRight size={19} aria-hidden="true" /></Link>}
    </>}
    {view === 'plans' && <>
      <header className="mb-view-heading"><h2>A plan that fits your routine</h2><p>Illustrative INR prices. Confirm the final price, taxes and inclusions with the gym team.</p></header>
      {invalidPlan && <p className="rp-notice" role="status">That plan is unavailable. <button className="rp-link" type="button" onClick={() => selection('plan', null, true)}>Clear plan selection</button></p>}
      <div className="mb-plan-options" role="group" aria-label="Compare membership plans">{membershipPlans.map(item => <button key={item.id} type="button" aria-pressed={selectedPlan.id === item.id} onClick={() => selection('plan', item.id)}>
        <span className="mb-plan-choice" aria-hidden="true">{selectedPlan.id === item.id && <Check size={15} />}</span><span className="mb-plan-label"><strong>{item.name}</strong><small>{plan?.id === item.id ? active ? 'Your recorded plan' : 'Your last recorded plan' : 'Explore this option'}</small></span><span className="mb-plan-price">{membershipMoney(item.price)}<small>/ month</small></span>
      </button>)}</div>
      <section className="mb-section" aria-labelledby="mb-inclusions-heading"><div className="mb-heading"><span className="mb-icon mb-lilac"><Layers size={22} aria-hidden="true" /></span><div><h2 id="mb-inclusions-heading">{selectedPlan.name} at a glance</h2><p>Plan comparison, not a change to your account.</p></div></div>
        <ul className="mb-inclusions">{selectedPlan.features.map(feature => {
          const unavailable = /wearable|video analysis|AI insights/i.test(feature)
          const research = /research/i.test(feature)
          const Icon = unavailable || research ? Clock3 : Check
          return <li key={feature}><Icon size={17} aria-hidden="true" /><span>{feature}{unavailable && <small>Concept only · not connected</small>}{research && <small>Concept only · never enrolls you in research</small>}</span></li>
        })}</ul>
        <p className="mb-fine-print">Assessment frequency is a plan concept, not a clinical recommendation or a booked visit. Selecting a plan does not change your current coaching access, research choices or billing.</p>
      </section>
    </>}
    {view === 'billing' && <>
      <header className="mb-view-heading"><h2>Your payment records</h2><p>{member.name} · INR</p></header>
      {payments.length ? <>
        <div className="mb-billing-summary"><span className="mb-icon mb-mint"><ReceiptText size={24} aria-hidden="true" /></span><div><small>Latest recorded payment</small><strong>{membershipMoney(latestPayment.amount)}</strong><span>{membershipDate(latestPayment.paidOn)} · {latestPayment.months === 3 ? '3 months prepaid' : '1 month'}</span></div><span className="mb-paid"><Check size={14} aria-hidden="true" />Paid</span></div>
        <section className="mb-section" aria-label="Payment history"><ul className="mb-payment-list">{payments.map(item => <li key={item.id}><Link to={`${membershipUrl('billing')}&payment=${encodeURIComponent(item.id)}`} state={location.state} aria-label={`View payment ${item.id}, ${membershipMoney(item.amount)}, ${membershipDate(item.paidOn)}`}><span className="mb-payment-icon"><ReceiptText size={22} aria-hidden="true" /></span><span><strong>{membershipMoney(item.amount)}</strong><small>{membershipDate(item.paidOn)} · Paid</small><small>{item.id}</small></span><ChevronRight size={19} aria-hidden="true" /></Link></li>)}</ul></section>
      </> : <section className="mb-empty"><ReceiptText size={36} aria-hidden="true" /><h3>No payments recorded</h3><p>{status === 'invalid' ? 'Payment history cannot be confirmed until this record is reviewed.' : 'Browsing a plan does not create a payment or an invoice.'}</p></section>}
      {requestedPayment !== null && !selectedPayment && <p className="rp-error" role="alert">That payment is not available in your history. <button type="button" className="rp-link" onClick={() => selection('payment', null, true)}>Clear payment selection</button></p>}
      <p className="mb-service-note"><Info size={17} aria-hidden="true" /><span>Fictional payment history for this walkthrough. No money is collected here; official invoices come from the gym team.</span></p>
    </>}
    {!prioritiseHelp && help}
    <p className="mb-footer-note">Demo membership · no automatic charges or live billing.</p>
    <DetailSheet open={sheet === 'about'} onClose={() => setSheet(null)} title="About membership records"><div className="rp-stack"><p>These are fictional, persona-specific memberships and payment histories for the walkthrough, not live accounts. Dates are compared with the saved scenario date: {membershipDate(state.today)}.</p><p>Your record is separate from other members. Prepaid periods use the monthly price multiplied by the number of months, with no assumed discount. New-joiner accounts have no recorded membership.</p><p>All renewals are manual. There is no checkout, recurring charge, cancellation, refund, tax invoice or payment gateway. No card or bank details are collected.</p><p>Plan prices and feature lists retain the original catalogue. Unconnected concepts are marked; a research badge is never consent. Billing records do not prescribe tests, book visits or change training access.</p><p>Questions use your existing conversation with Ravi and stay in this browser. Nothing is sent to a payment provider.</p></div></DetailSheet>
    <DetailSheet open={view === 'billing' && !!selectedPayment} onClose={() => selection('payment', null, true)} title="Payment record">{selectedPayment && <div className="rp-stack"><div className="mb-receipt-total"><span className="mb-paid"><Check size={15} aria-hidden="true" />Recorded paid</span><strong>{membershipMoney(selectedPayment.amount)}</strong></div><dl className="mb-record">{[
      ['Member', member.name], ['Record', selectedPayment.id], ['Plan', plan.name], ['Recorded payment', membershipDate(selectedPayment.paidOn)], ['Covered period', `${membershipDate(selectedPayment.start)} to ${membershipDate(selectedPayment.end)}`], ['Price basis', `${membershipMoney(plan.price)} × ${selectedPayment.months} ${selectedPayment.months === 1 ? 'month' : 'months'}`], ['Method', selectedPayment.method],
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="mb-fine-print">Fictional payment summary, not a tax invoice or proof of a real transaction. Ask the gym team for official billing documents. No payment details or transaction credentials are stored.</p></div>}</DetailSheet>
  </div>
}
