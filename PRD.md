# Twitch Performance — Product Requirements Document
**Version:** 0.1 — Brainstorm Draft  
**Date:** 2026-07-31  
**Status:** In Review

---

## 1. Vision & Problem Statement

### Research prototype entry points

The public homepage (`#/`) is a facilitator launcher, not the proposed
member-facing home. It offers five fictional client journeys (everyday fitness,
recreational sport, competitive athlete, longevity, and returning to training)
and one employed in-gym coach. No deployed services or credentials are required.

The phone-first member experience starts at `#/experience`; setup is at
`#/experience/setup`. Its Today, Train, Progress, Nutrition and Assessment
navigation is shared with a desktop layout. The phone hamburger menu exposes the
complete client offering in visual groups; coach messages are a persistent
top-right action. The existing desktop sidebar remains unchanged.
Exercise references live inside Train and at the working set. Progress owns
longitudinal measurements and analytics; Assessment and Physio are dated report
services. Coach guidance is separate from the conversation. The connected staff
workspace is at `#/coach`; its screens are not redesigned in this client pass.
The original implementation remains available at `#/login`, `#/dashboard`,
and `#/trainer` for comparison.

#### Client review stages

Review is approval-gated, beginning with Navigation + Home: the complete menu,
five bottom destinations, persistent messages action, workout call to action,
goal/workout explanations, Data & AI insights with method information, and
care-team links. Existing saved implementations on linked pages remain available,
but their presence does not mean they have passed their own product review.
Training, Progress, Data & AI insights, Nutrition, Assessment, Physio,
Coaching/Messages, and Profile/Settings are reviewed in subsequent stages.
The Nutrition route opens a personal Overview / Meals / Guidance service.
The complete 12-week cricket planner remains accessible through Plan library.
Assessment opens a personal Overview / Results / History / Your visit service;
the member's complete detailed report is a primary action.
Physio opens a personal Overview / Your visit / Reports service, with the
member's dated movement findings, joint measurements and team review.
Each stage must build and work locally before review. Public publishing requires
separate approval.

Each persona has distinct goals, prescriptions, measured/self-reported evidence,
coaching notes, and practical meal examples. Member actions and staff review,
measurement entry, plan edits, and messages share one local state model.
Submitted feedback is not marked reviewed until the coach explicitly reviews
it. Changing roles does not reset that state.

#### Client journey consistency

Client drilldowns use destination-labelled exits (for example, Back to Training
calendar, Assessment report, or Membership & billing), rather than a generic
Back or an unrelated default page. Return context retains the originating query
selection and its parent journey. Switching product tabs or opening an
explanation does not discard that context. Conversation, Studies & methods,
exercise references, reports and source examples return to the task that opened
them; standalone links still have a safe client destination. These changes do
not redesign the employed-coach workspace.
Signing out from either the client menu or Settings returns directly to the
demo chooser, without a competing menu-history navigation. It clears the session
and token, not saved research records or unsent-message drafts. Resume on the
chooser reopens those saved records; storage failures remain visible.

On phones, active product tabs use the same red selection treatment, decorative
service panels stay charcoal rather than introducing a separate blue identity,
and secondary actions retain touch-sized targets. Clinical/status colors remain
meaningful rather than becoming decoration.

The complete personal assessment remains available, including all performance
domains, source-value tables, protocols, movement findings, 26 ROM results and
the full print/PDF content. Client charts show exact values, units, side/series
labels and a zero-based local scale, not unexplained colored bars. Force readings
supplied in kg-force are labelled kg-force (kgf); ratios and derived estimates remain
identified in their tables. Horizontal tables scroll within a labelled,
keyboard-focusable region instead of widening the phone page.
Setup and interpretation notes are expandable so the visuals remain prominent;
the complete explanations stay in the print content.

No age-, sex- or sport-matched population norms have been supplied for these
prototype reports. Their illustrative measurements, recorded baselines, planned
targets and review flags must not be presented as population percentiles,
normative cut-offs, diagnoses or clearance. The distinction is visible in both
the interactive report and its print content. Original reference datasets remain
explicitly separate from the client's personal report; unassessed measures stay
unassessed rather than receiving sample values.

The launcher and separate `#/research` controls support six repeatable starts:
ready to train, just joined, awaiting feedback review, coach follow-up, rest day,
and waiting for a plan. Fresh starts replace only the chosen persona. Resume
preserves their work. Full research reset clears all five personas' changes
without changing legacy-demo data. The reference date stays fixed for a study
run; full reset refreshes it. Baselines and latest fixtures are dated relative
to that reference, with future reassessment dates shown separately.

Onboarding saves each step locally and separates required coaching permission
from unchecked optional research and visual-check-in choices. New joiners have
no assigned plan or invented baseline. Recording one measurement establishes
only that measure; unrecorded measures remain pending.

Workout state includes per-set actuals, corrections, skipped/unfinished sets,
readiness, warm-up/cool-down checklists, rest deadline, and session feedback.
Partial sessions are distinguished from completed prescriptions. Readiness is
context for discussion, not automated medical clearance or a load adjustment.
The timer recalculates from a timestamp when returning to the app. A coach
cannot silently rewrite an active session. Completed actuals are retained when
editing the next prescription.

Data is stored under `tp_research_prototype_v1` in localStorage. Reload and
same-origin tab changes preserve/synchronize it; storage failures are surfaced
instead of claiming persistence. All participants must use fictional personal,
health, and image content. Optional sample-image check-ins have a 1 MB limit
and can be deleted. There is no backend, real messaging, wearable integration,
payment service, upload pipeline, clinical diagnosis, push reminder, or research
analytics collection. These screens cannot demonstrate clinical safety, training
effectiveness, actual staff response times, or production reliability.

Research controls contain neutral task prompts and observation goals, separate
from the participant UI. Validate comprehension, next-action findability,
perceived coach attention, logging effort, and evidence interpretation without
giving participants a button-by-button solution. Test both narrow phones and
desktop/keyboard use.

State-transition regression tests use Node's built-in runner:
`npm test` (no additional test dependencies).
Workout rendering regressions also use the existing Vite JSX transform and
React server renderer to cover empty, partial and completed Finish screens,
their return-to-sets action and saved summaries across all five client personas.

#### Phone-first visual review iteration

The member shell is a viewport-height application, not a document-length feed.
Today uses a compact next-session visual, actual attendance ring, goal rail and
coach/physio care-team shortcuts. Full explanations open in accessible sheets.
On mobile, Today, My profile, Membership & billing and Leaderboard share the
Twitch black/charcoal and red visual language. A restrained red session wash,
illustrated profile goal and membership pass provide focal points; other
content uses open groups, integrated lists and single dividers rather than
nested outlined cards. Flat red-underlined account-page tabs keep subviews
visible. Small paid-status and podium accents retain their semantic colours.
This visual treatment preserves all content, group order, destinations and
persona-specific states; desktop and print styles are unchanged.
Short screens and enlarged text retain scrolling rather than clipping controls.
Chat has its own conversation scroll and composer; meal ideas use one selected
meal rather than a stacked meal feed. The connected workout, progress/evidence
and coach workflows now use focused tasks instead of stacked editors. Train
opens a product overview, with program, calendar, library and workout history.
Training uses compact Overview / My plan / Calendar / History navigation and a
persistent Library action. The overview prioritizes starting or continuing the
workout, with goal-related rationale and Ravi's instructions.
The visual overview uses a compact dated workout card, planned-duration and
exercise-count facts, one prominent session action and an expandable ordered
exercise preview. Workout and plan information controls open their rationale;
active or saved-today workout previews and guidance use that workout's snapshot.
Ravi's guidance, a current-week-only block indicator, a dated next-session tile
and saved-history entry remain distinct. The week indicator does not imply
completed attendance or a future prescription. Rest and unscheduled states offer
calendar planning without enabling an unscheduled workout; missing-plan states
retain coach contact and library access.
Plan weeks retain
the current prescription; future weeks show a coach-review next step rather than
mislabeling today's exercises as a future prescription. Calendar month/date and
history filters live in the URL, surviving library and contextual chat returns.
Calendar changes schedule the current prescription without changing attendance
or saved logs. Guides opened from a plan, active session or historical workout
use that context's prescription, not an unrelated current snapshot.
Member-facing training text stays in character; prototype setup and storage
explanations belong in the launcher and About this demo.
The workout at `#/experience/training/session` shows one exercise and one set,
with Warm-up / Sets / Finish tasks and a dedicated rest screen. Training's four
product tabs remain available inside every workout stage, with an explicit Back
to Training link. Overview remains the parent location. Navigating away does not
finish or pause a session: Continue workout restores its stage, exercise, set,
actual entries, optional RIR, warm-up/cool-down marks and feedback drafts. Active
rest uses its original absolute deadline; explicitly paused rest stays paused.
Warm-up uses ordered preparation notes and an exercise preview, with separate
actions to record completion or proceed without recording it. Completion can be
undone. Sets prioritize exercise/set selection, the prescription and actual
reps/load and a visible optional Reps left (RIR) field for supported resistance
exercises. A plain-language good-form prompt and method control explain RIR;
it is never preselected or hidden in a disclosure. Skip/reopen actions, manual
rest and technique notes are in an expandable Set actions & notes section.
Planned values require an explicit
Use plan action. Finish shows completed, skipped and unrecorded set counts, an
optional cool-down, required session effort, optional coach note and discomfort
flag. Saving explicitly distinguishes partial from completed, ends recording,
keeps saved actuals read-only and marks feedback pending review. Rest correction,
guides, library and saved-record access are preserved. Workout content scrolls
as one page beneath the two navigation levels, including on short screens.
Progress has
explicit overview, goals/milestones, training-trends and photo destinations.
Trends and
My measurements offers a compact numbers overview and one selected measure,
with result/history/method drilldown.
The coach chooses a member, then Review / Plans / Nutrition / Assessments /
Messages / Profile. Plans and assessment entries similarly select one item.
Primary actions remain reachable; short screens and enlarged text can scroll
without clipping or hiding fields.

The five bottom tabs are **Today / Train / Progress / Nutrition / Assessment**.
The phone header menu is a visual directory with a distinct Today shortcut and
five open groups: Train & fuel, Your care, Your progress, Insights & community,
and Your account. Red-accented icons and charcoal two-column tiles make the
groups scannable within the black/red brand palette; Today has a deep-red
surface and the current destination has a red border. Account links are quieter
neutral rows. There are no collapsed groups,
new submenu pages or extra taps. All 18 original destinations remain directly
available, including Leaderboard for members without a Today spotlight.
Active destinations have a border and accessible current-page cue; tiles also
add a check mark, not colour alone. Query selections, overlay Back/focus and working-page scroll
remain intact. This refinement is scoped to the mobile drawer; the existing
desktop sidebar rendering and order are retained.
It includes training plan, exercise library, workout history, nutrition, coach
guidance, progress, goals/milestones, body measurements, performance/AI insights,
assessment, physio, photo check-ins, data/science, leaderboard, full profile,
membership/billing, settings and sign out. The header chat action returns to its
origin; unsent member drafts are scoped to the persona and persist locally.
Menu and exercise-guide overlays close safely through Back without changing
the working set. Client layout follows the visual viewport for keyboard/short
screen reflow without changing the coach layout.

Today exposes Workout / Nutrition / Assessment / Guidance shortcuts and direct
care-team links to Coach Ravi's conversation and the Physio service. Train owns
the exercise library and videos. Progress offers a visible **Data & science**
entry. This compact
hub at `#/experience/progress/science` offers My measurements / Full assessment /
Studies & methods / Source examples, plus native Data & AI insights, without
stacking their contents. Measurements and reports
opened from the hub return there; the member study library also links back to
it. Existing direct routes and contextual information icons remain available.
Profile, settings and membership are explicit menu destinations. Older Care,
Coach and Account bookmarks redirect to guidance, messages and settings.

Today has a compact **Data & AI insights** entry at `#/experience/performance`,
with a calculation/source information control alongside it. The native client
surface uses a compact header and Overview / Radar & explore / History views.
The eight-dimension radar lives only in its dedicated exploration view, alongside
all eleven dimension details. Each fictional persona has a distinct authored
assessment profile, goal-specific insight and next action, not the shared
original Arjun score. Composite points are the rounded mean of eight profile
dimensions; both dated checkpoints, deltas and history use the same arithmetic.
The other three dimensions describe habits and training context, not individual
injury probability. Raw assessment comparisons use the member's saved evidence
and remain separate from authored profile points; no raw-to-score normalization
or live AI calculation is implied. A member awaiting baseline sees an assessment
entry rather than a populated profile. Method sheets explain what is compared,
the score bands, practical interpretation and limits. Athletic age remains
preference-gated and unassessed without a conversion model. The original
`#/performance` remains available for comparison, with its legacy return rules.
Why-this-goal and why-this-workout reasoning remain accessible on Today.

Progress has compact, persistent **Overview / Goals / Trends / Photos** product
navigation. Overview leads with the member's goal, dated changes and Ravi's next
step, with review requests and a dated coach note available in context. The
summary counts only measured movement toward each metric's directional target,
and prioritizes a measure moving away for discussion; it is not an overall
health score. Body measurements and Data & AI insights remain direct entries.
Dates use readable day/month/year labels.
The Overview uses a compact focus banner, one grouped checkpoint surface with
muted starting values and prominent latest values, directional change badges,
an identifiable coach-guidance section, and a three-stop cycle preview driven
by the actual milestone states. No decorative trend series or overall health
percentage is invented. Measurement and goal methods stay available from each
information control; full measurement rows remain single-column on phones.

Progress Overview blends the original before/after visual pattern with the
selected member's own dated evidence. Before is the earliest dated observation,
Now the latest; missing or unrecorded values never become original shared sample
scores. It reuses measurement comparisons, goal-aware change colors, information sheets
and protocol references. Tapping a tile opens its result, rationale and recorded
history, using the same earliest observation as the overview and goal-distance
bar. Body measurement overviews
retain their compact layout.

The training-cycle preview opens a coach-led timeline in Goals & milestones: recorded
baseline, assigned current phase/week, and planned reassessment. Completion uses
explicit milestone state and recorded evidence, never an elapsed week or passed
checkpoint date. New/no-plan states offer coach actions; overdue checkpoints say
review is due, not that reassessment occurred. Optional image check-ins remain
separate. This adapts the original storytelling without copying its sample
Foundation/Power-block dates or claiming a new automated program.

Goals keeps current-to-target comparisons and the coach-led milestone timeline.
Trends leads with saved workouts, completed sets and Monday-start weekly
execution; partial workouts remain explicitly labeled. Effort and AU/RPE load
calculations are progressively disclosed and remain unavailable without actual
numeric inputs. Saved workout details return to Trends when entered from there.
Methods returns to the originating Progress page.

Photos is opt-in. Adding a check-in is a separate expandable task, retaining
the explicit fictional-sample-only consent, file validation, dated front/side/back
views, captions, preview and transactional save. Existing images, duplicate views,
incomplete sets and removal are retained inside expandable dated check-ins.
Matched-view comparisons keep pose and dates in the URL, survive Methods/chat
returns, and do not reset page scroll when changing comparison selections.
Invalid or removed selections show a reset action instead of silently comparing
different images. No real health photos or automated image analysis are used.

Nutrition opens a compact personal service: Overview / Meals / Guidance.
Each of the five clients has their own authored focus, Ravi note, meal choices,
vegetarian alternatives and goal-related reasoning. The overview prioritizes
one practical action and a contextual coach conversation rather than calorie
charts or an unassigned athlete plan. Meals selects one meal at a time, shows
why it fits and supports vegetarian browsing without treating alternatives as
allergy-vetted or nutritionally equivalent. Missing alternatives and empty meal
lists have explicit next steps. Guidance covers timing, hydration, individual
targets and qualified specialist support; no personal calorie, macro, fluid
target, intake log or compliance score is invented.
Untouched version-one nutrition fixtures receive the new persona presentation
without rewriting saved state. Custom coach notes, titles and meal edits remain
authoritative. New persona resets use the updated fixtures.
The complete original 12-week cricket planner is retained in Plan library:
all weeks, day types, quantities, macros, alternatives, hydration and rationale.
Its reference identity remains explicit, without dominating personal pages or
being presented as another client's assignment. Week/day/meal/topic selections
and personal meal/filter choices live in the URL, including contextual message
returns and browser Back. Selection changes preserve scroll; changing service
pages or planner sections starts at the top. Invalid selections show reset
actions. Personal printing includes every meal in the current food filter,
the client's goal and coach note. Reference printing retains the schedule,
targets, every selected-day meal and guidance. Standalone legacy planner routes
retain their original default behavior.

Assessment at `#/experience/assessment` puts the member's own recorded checks
first. Overview connects their goal, a measured next step and planned review;
Results shows one measure with source, date, baseline/current/target comparison,
coach interpretation, test setup and Studies links. History groups canonical
dated observations, not attended visits or invented full assessment sessions.
Selecting an older observation opens that date's value and recorded note, never
the latest interpretation relabelled as historical; current targets remain
explicitly current. A direct latest-result action is available on older results.
Unrecorded, invalid, future or awaiting-baseline evidence is not displayed as a
personal result. The first-assessment state instead explains the next step.
Measure/date selection lives in the URL and preserves task scrolling; switching
Assessment pages starts at the top. Invalid selections show a reset action.

Your visit explains goal agreement, preparation and coach/physio responsibilities.
The checkpoint is planned, not an appointment. An explicit assessment request
sends a normal member message through the existing persistent conversation,
including the goal and relevant checkpoint. The sent state is derived from that
saved message, without overwriting an unsent conversation draft, manufacturing
a coach reply or confirming a booking. Follow-up happens in the conversation.

The detailed report is a distinct destination at
`#/experience/assessment/report` (and unchanged `#/coach/assessment` for staff).
Legacy client `section/domain/detail/joint` bookmarks redirect to the detailed report
with their selections intact. Product navigation remains available and contextual
Studies/conversation returns accept the full report URL.
Each of the five fictional members has an independently authored performance
and physio dataset, including goals, force and strength trials, selected power
tests, 26 active ROM readings, findings and coach notes. These are not renamed
or scaled copies of Lavanya's original report. Seven domain destinations
remain available; Kavita and Dev explicitly have no jump or throwing trials.
Kavita's supported timed balance holds are not labelled modified BESS.
Walking distance and self-reported comfortable sessions are not VO2 estimates.
Planned targets and descriptive side differences are not clinical cut-offs.
Print/save-PDF includes every domain, selection/protocol note, raw source
dataset, recorded goal check and all 26 ROM readings regardless of the open tab.

The full report is a stable dated fixture snapshot anchored to all three valid
original goal-check records on the same nonfuture date. Later individual
checks do not rewrite it. Missing, invalid, unrecorded or awaiting-baseline
evidence gives an explicit pending report, never a fallback to another person.
One newly entered check cannot manufacture a complete test battery.
No persistence schema or member state is changed by building reports.
The original Lavanya datasets and staff report remain unchanged for legacy use.

Today, coaches and the in-gym physio manually calculate/evaluate the detailed
assessment. The coach owns training prescription; the physio evaluates movement
findings in coordination with the coach. The personal fixtures identify Ravi and
Nisha Rao, physiotherapist. Frontend display derivations are tested, but no
backend calculation service or automatic clinical interpretation is connected.
Physio has a dedicated client entry at `#/experience/physio`, with compact
Overview / Your visit / Reports navigation. Each persona's authored focus
relates to their own activities and current goal. Authored movement observations
belong to that member's report and do not imply diagnosis, injury history or clearance.
Only explicitly submitted workout discomfort is surfaced; unsent feedback drafts
are not treated as shared concerns. Reports presents the member's dated movement
review and team notes, or a genuine pending state before assessment.

Your visit explains coordination, preparation, roles and confirmation of any
fee. A deliberate request sends the goal and any shared discomfort flag through
the same persistent conversation as Assessment requests. Both services reuse
the request component, preserve unsent message drafts, surface storage errors
and derive sent state from saved member messages. Neither creates a booking,
automatic coach response or exercise change.

The personal Findings / Joint results report is available at
`#/experience/physio/report`, including authored findings, all 26 ROM measures,
review flags, methods and full printing. Legacy Physio findings/joint URLs
redirect there with query selections intact. Personal service navigation stays
available above the report. Domain, chart/source view and joint selections are
carried in the client URL, including contextual returns from studies and
messages. There is no new physio authentication/workspace, booking or
automatically generated sign-off.

#### Coaching and conversation

`#/experience/guidance` and `#/experience/messages` form a connected
Guidance / Conversation service. Guidance starts with the assigned in-gym
coach Ravi, the member's own dated `coachReview` note, and one state-aware
next action. Pending session feedback or requests are separate from that
existing note; neither creates a reply or updates a prescription. Missing,
invalid or future-dated notes are not presented as a current recommendation.
No-plan, active-session and rest-day states retain their appropriate actions.
The member's goal, plan reasoning/instructions, workout, goals, planned
checkpoint and coordinated physio support remain reachable. A planned review
is not an appointment. Personal assessment fixtures identify Nisha Rao as physio.

Conversation retains the existing shared message model, explicit Send action,
member-scoped persistent draft and visible storage-error reporting. It adds
readable day groups, local-time timestamps, empty-thread support, a disabled
empty send button, and synchronous duplicate-submit protection. Messages are
never marked delivered/read or given fabricated replies. Local-only storage
and the absence of a live delivery/notification service are explained in the
care-team information sheet, not repeated through the personal journey.

The mobile thread scrolls independently above its composer and the persistent
app navigation. Reading older messages is not interrupted by incoming messages;
a New messages control returns to the latest. Own sends return to the bottom.
Composer/viewport size changes keep the latest messages visible when already
at the bottom. Incoming supported report, joint, exercise and workout URLs
retain their exact selections through service navigation and contextual return.
Existing assessment/physio requests and coach workspace replies still use the
same conversation. Navigating away never sends or discards an unsent draft.

#### Mobile navigation and reference recovery

The five primary sections consistently own secondary routes: measurements and
analytics highlight Progress; exercise references and workout history highlight
Train; Nutrition and Assessment have their own tabs, with Physio under the
Assessment service family. Messages, guidance and account destinations remain
available without pretending to be one of those tabs. Old `#/experience/more`
bookmarks redirect to settings. Assessment shortcuts remember supported entry
destinations; physio shortcuts open the dedicated service. Staff resources are
reachable from the unchanged coach Assessments view.

Full client intake reuses every actual question in the original eight-section
form (41 questions; its old comment claimed 43). Member-preferred goals are
intake requests, not automatic coach-prescription changes. Extended answers and
notification/visibility preferences persist without replacing saved workouts,
consent or measured results. Membership uses explicitly authored personal demo
records, not live billing. Leaderboard preserves the original five example
positions with an explicit Arjun identity binding, never a rank inferred from
measurements or assigned to another persona.

My Profile opens with a compact personal overview: the agreed training goal and
its everyday purpose, saved activity/experience/availability, own review status
and team links. Overview / My details separates this from the complete intake.
All eight sections, 41 question keys, date input, free-text answers and additional
health notes remain available, with friendly activity-first wording and optional
sport-specific questions. Context codes display as human-readable labels without
rewriting untouched answers. Explicit blanks still override starting answers.
View and section are URL-addressable and survive refresh and contextual
Conversation returns; Settings opens the details editor directly.

Edits autosave a draft and clear the previous self-review date. Review includes
all eight sections; saving records a dated review **by the member**, not coach
approval or clearance. A different preferred goal is shown separately as a saved
preference to discuss, never as a sent request. Opening Conversation does not
send a message or replace its draft. No profile action changes the agreed goal,
identity, prescribed program, workout, consent or preferences. Storage failures
are visible and never reported as persisted success. Device-only storage and
sensitive-information limitations are explained in the profile information sheet.

The profile visual layer adds original, decorative SVG goal scenes for everyday
strength, badminton, cricket, supported stair confidence and a controlled return
to training. They illustrate the established personal journey, not a prescribed
exercise or a measured ability. An unknown member uses a neutral target instead
of another member's scene. Icon-led training tiles open the relevant intake
section; eight visual topic shortcuts preserve access to every question.
Team initials distinguish Ravi and Nisha without invented photographs or online
indicators. These visuals add no completion score, progress claim or new data.

Settings & privacy separates Experience / Privacy / Account with URL-addressable
views, contextual returns and icon-led sections. Guided and Advanced retain their
actual behavior: measurement drill-downs open Result or Method respectively when
no detail view was specified; explicit links and selections take priority.
Photo check-ins hide without deletion, and athletic-age visibility remains
optional with no invented estimate. Notification, reminder, score-drop and email
choices preserve their existing keys but are clearly preference-only, with no
delivery service connected. Research preference is not enrollment, coaching
consent or authorization to transmit data. No OS permission is requested.

Privacy shows the browser-local data categories, shared-browser limitations and
the lack of backup, export or account-deletion services. Those information
actions never submit requests or remove data. Account shows only the selected
member's identity and a matching session email, plus Profile and Membership.
Sign-out requires explicit confirmation, explains that records and drafts stay,
and reports failures rather than navigating as if successful. Preference writes
retain all other records; persistence failures show an unsaved warning rather
than success. No reset, payment, legal-compliance or anonymisation guarantee is
introduced.

Membership & billing separates Membership / Plans / Billing. With explicit
approval for fictional billing histories, each persona has its own stable
record: Meera and Dev use monthly Performance, Rohan prepays three months of
Performance, Arjun uses monthly Elite, and Kavita has three prepaid months of
Performance ending 19 December 2026. Amounts use the original INR monthly
prices, multiplied by the months covered with no invented discount. These are
fixed authored records, never moving dates or automatically renewed periods.
The saved scenario date determines upcoming, active, ending and expired states.
Past payments remain individually readable; future payments are not shown paid.
New joiners and explicitly empty records have no personal membership.

The visual membership card, period timeline, connected service shortcuts, plan
choices and readable payment sheets replace the generic subscription fixture.
Ending or expired periods prioritise the next-period conversation before
routine shortcuts; a prepaid next period is recognised instead of suggesting
another renewal.
Views, plan selections and payment records are URL-addressable. Own payment
identifiers, dates, methods and amounts are visible, with no account credentials
or tax-invoice claim. Old browser saves without the new optional membership field
use the same stable authored records; malformed or cross-member records show an
explicit review error rather than substituting a sample account.

Plan browsing is read-only. Original catalogue prices/features are retained;
unconnected AI, wearable, video and research concepts are marked. An assessment
allowance does not book or prescribe tests, and a research badge is not consent.
An explicit question uses the existing Ravi conversation with duplicate and
storage-failure handling. It never purchases, renews, cancels, refunds, changes
training access or authorises payment. Context returns preserve the selected
Settings, Profile or Membership view. No gateway, recurring charge, real payment
transaction or official invoice service is introduced.

Leaderboard uses Top five / How it works with a trophy-led snapshot, readable
rank/initial/score rows, an own-row highlight only for the linked member, and a
personal goal shortcut. The original five positions, names, program labels,
scores and point changes are retained. The snapshot is undated and illustrative;
it has no live scoring formula or validated matched-cohort dataset. No date,
percentile, sixth place or missing member score is invented. Program labels
belong to the snapshot, not the current prescription.

Automatic Today recognition is only for an explicitly linked integer position
1 through 5. All members retain the menu destination, as confirmed in the UI/UX
direction. Arjun is the existing position-2 example, bound by persona ID and
matching fixture identity rather than a shared "current user" flag or name
alone. New-joiner/no-baseline accounts receive no automatic highlight. Everyone
else can explore the board without being assigned Arjun's rank or being called
outside the top five when no position is recorded.

How it works explains same-measure, same-setup and relevant-group comparisons;
original composite tier ranges remain in an optional information sheet, clearly
separate from strength-index places and personal measurement units. The example
composite is not assigned to the selected member. Neither workouts, attendance,
membership price, research choices nor personal profile points recalculate a
position. Views survive refresh and contextual navigation. Browsing is read-only
and does not send messages, replace drafts or alter training.

The exercise catalog at `#/experience/training/library` reuses the original
catalog and its existing external video URLs. Exact exercise-name matches may
reuse a reference; different variations are not silently substituted. Session
instructions come from the active/historical prescription. Browsing does not
change logged sets, readiness, the session snapshot or rest deadline. Missing or
unsupported video links are stated explicitly. These are third-party examples,
not gym-authored recordings or additional prescribed exercises.

The workout pass places Library in the persistent session header, outside the
readiness survey. Starting a session opens Warm-up before set logging; recording
warm-up remains optional. The current exercise opens its own technique/video
sheet without leaving the logger. Closing the sheet or browser Back restores
the working set; direct guide URLs close safely within the workout. Warm-up,
Sets/Finish and rest-edit mode persist in browser state. Older active sessions
without these optional fields continue in their existing logging view.

Rest records the exercise/set it follows separately from the exercise being
browsed. The timer retains that origin, previews the actual next unfinished set,
and does not skip an unrecorded selected set. Editing the resting set returns to
its original position; saving that correction preserves the existing rest
deadline or paused duration. The compact logger keeps the primary save/advance action
outside the independently scrollable logging controls, above bottom navigation.
Actual fields start visibly blank; Use plan beside the set picker explicitly
copies the prescription without marking the set done. Set controls retain their
full touch height even when the logging region needs to scroll.

Coach → Plans → Edit prescription → Exercises supports an optional exact-
variation YouTube video URL. Supported HTTPS watch/short/shorts/embed/live URL
forms require a video identifier; channel/homepage links are rejected. Links
are attributed as coach-attached or catalog references, not verified playback.
Active/saved prescriptions retain their snapshot, including references. No
missing videos are fabricated or borrowed from a different exercise variation.
Coach recording uploads/storage remain outside this frontend-only iteration.

Information icons open keyboard- and touch-operable sheets instead of
hover-only tooltips. Calculation methods are available in either detail mode.
`#/experience/progress/studies` (or `#/coach/studies`) now includes a newly
researched, curated bibliography of 17 papers/guidelines, rather than claiming
to recover the old index. There is no search field. Six topic groups organize
methods and their papers: Strength & power, Movement & balance, Conditioning,
Everyday function, Training & recovery, and Calculations & limits. Method deep
links select the relevant group. Paper details distinguish relevant evidence
from what the paper does not establish. Citations link to DOI publisher records;
some publishers may require access. This is not a systematic evidence review.

The shared reference data links assessment domains, legacy KPI/dimension info
sheets and relevant member measurement protocols to the corresponding papers.
Pure display arithmetic needs no clinical citation. The source report's raw
values, authored flags and printable tables remain unchanged; its exact targets
still need coach/physio verification and are not represented as published norms.
Important boundaries include passive versus active ROM, modified versus full
BESS, squat-jump versus CMJ DSI, RSI versus RSI-mod, age/population differences,
and units of N/kg versus multiples of body weight. Legacy explanation copy no
longer claims universal asymmetry injury cutoffs, causal ACWR danger zones, or
validated composite scores/athletic ages. No clinical recalculation is added.

The presentation uses flat neutral surfaces and existing brand-red actions,
without the pink/peach session gradient. Facilitator controls retain scrolling.
The connected member and coach UI uses a black canvas with open sections,
borderless destination rows and restrained dividers instead of repeated nested
cards. Underline tabs indicate task selection; primary actions use red pills,
secondary actions use quiet neutral fills, and tertiary actions stay unfilled.
The next-session hero, message bubbles, inputs, errors and modal sheets retain
surfaces where they communicate function. Typography uses a calmer weight
hierarchy; actual workout numbers are prominent rather than boxed form tiles.
Touch targets remain at least 44px for shared controls, keyboard focus stays
visible, and selected states remain identifiable in forced-colors mode.
Optional per-resistance-set RIR is implemented for supported resistance
exercises: 0 / 1 / 2 / 3 / 4 / 5+ / Not sure; blank means not recorded. It
persists in local session history and is visible in coach review. Carries and
throws do not request RIR. RIR is distinct from session-level effort and
readiness, is never inferred, and does not automatically alter the plan.
Editing actual reps, load or RIR reopens a completed set; planned values only
become actual entries through the explicit Use planned values action. Library
navigation/reload preserves the selected exercise/set and exact rest deadline.

#### Measurement overview and original-data parity

Today has a compact **Your numbers** row for latest weight and calculated BMI,
with each result's date and change since its preceding recorded date. It opens
**My measurements**, which defaults to an overview: Body / Performance, then
Result / History / Method for an individual measure. Compact two-column,
Renpho-inspired measurement tiles replace the spreadsheet-like overview,
using icons, prominent values, signed up/down changes, comparison dates and
per-measure information sheets, without enclosing every tile in a box.
Each tile uses its right side and corners: the reading sits left, the signed
change and meaning sit right, paired dates sit below, and the goal occupies the
bottom-right edge. The information control stays independently tappable in the
top-right corner. Compact tiles wrap units beneath the reading rather than
stacking all metadata down the left. Short visible dates retain full ISO dates
in semantic time elements, accessible labels and tooltips; data is unchanged.
Body includes weight,
height, BMI and body-fat percentage; performance retains existing goal measures
and deep links. Overview, chart and dated table use the same underlying records.
Charts connect known dated observations with correctly spaced dates, not
invented daily measurements. The vertical scale is explicitly disclosed.

The coach can record dated body observations under **Assessments / Body
measurements / Record**. Entered values and method/conditions notes persist
locally and appear in that member's overview, trend, history and Today summary.
Blank values stay missing, not zero. Every saved entry remains in history;
multiple entries on a date use the last saved value per metric in the chart.
These records do not create or alter performance baselines, training plans or
workout logs. Existing version-1 saves without body observations remain valid.
No fictional weight-loss trajectory or clinical result is seeded.

BMI is weight (kg) / height (m) squared, calculated only from weight and height
in the **same entry**. Older height is not silently carried forward. The UI
does not interpret BMI as body fat, assign a diagnostic category or generate
coaching advice. Missing values/dates and
insufficient trend history are explicit. Input bounds are prototype entry
guards, not medical reference ranges.

Goal-aware change cues distinguish numerical direction from desired direction.
Green means closer to the current planned goal; red means further away.
No goal, no comparison, rounded zero change, equal goal distance and movement
that remains within the goal are neutral, with textual explanations as well
as arrows so colour is never the sole signal. Performance measures use their
existing explicit higher/lower-is-better planned targets as minimum/maximum
goals. Overview tiles use the preceding dated observation (a dated baseline
when no intervening checkpoint exists); the detailed performance result
continues to label its baseline comparison explicitly.

The coach sets optional body goals under Assessments / Body measurements /
Goals: an explicit minimum, maximum or range and a required context note.
Weight, BMI and body-fat goals are supported; height remains contextual.
No goal is seeded and no clinical range is inferred. Goals are stored
separately from measurements; clearing or changing one never rewrites results,
workouts or performance evidence. Current goals are used for retrospective
comparisons too, explicitly disclosed in information sheets. Tiles, detail,
history, coach review and the Today summary share the same change logic.
Raw chart points stay neutral to avoid implying every red brand-coloured dot
is a negative change. Body goals are optional in version-1 saves.

The legacy audit found height 178 cm and weight 74.2 kg in the original Arjun
profile, but no measurement date and no dated weight/BMI history. Its body-fat
field is blank. The separate score example lists 14.2% BF without a documented
method; these examples are not combined. **Original data** under Data & science
preserves the undated profile (BMI 23.42 calculated explicitly), all eleven
dimension values/indexes and seven original composite-history observations.
Those scores are illustrative, unvalidated concepts, not personal measurements
or injury predictions. The preserved composite history is not relabeled as
body-measurement history. Original radar/score explanations, goals/load charts
and full coaching questionnaire remain reachable as explicitly older shared
sample views, with a banner link back to Data & science. Account/billing and
their placeholder boundaries remain unchanged. Personal detailed assessments
and full print reports, studies, videos and nutrition planner are retained;
Lavanya's original assessment data remains on legacy/staff surfaces only.

Twitch Performance currently operates with PowerBI dashboards fed by manually entered data per member. This process is slow, error-prone, non-scalable, and disconnected from the actual training loop.

The goal is to build a **fully automated, end-to-end performance platform** where:
- Data is collected once and flows everywhere it needs to go
- Trainers prescribe, members execute, the system measures and loops back
- Every user sees a personalized, living dashboard — not a static report
- Over 5+ years, the standardized dataset becomes a proprietary performance science asset

---

## 2. Company & Strategic Context

| Item | Detail |
|------|--------|
| Company | Twitch Performance (sports fitness) |
| Initial user scale | Up to 200 users (Phase 1) |
| Long-term ambition | Thousands of users, proprietary dataset across ages/sports/fitness levels |
| Data strategy | Informed consent, strong privacy, linked to real training outcomes |
| Current state | PowerBI + manual entry per member |
| Target state | Automated tracking → calculation → visualization → prescription → loop |

---

## 3. Personas

### 3.1 Member (Gym Attendant / Athlete)
- Attends training sessions at Twitch facilities 
- Wants to see their own performance data, progress, and assigned plans
- Motivated by visible improvement, scores, and clarity on what to do next
- May range from recreational to competitive athlete
- Has varying digital literacy — the interface must be simple

### 3.2 Trainer / Coach
- Creates and manages personalized training and nutrition programs per member
- Reviews member assessments and performance data
- Prescribes plans, adjusts based on progress, flags underperformers
- Needs a clear operational view: who is on track, who needs attention
- May manage 20–100+ members simultaneously

### 3.3 Admin (Implicit Third Persona)
- Manages user accounts, billing, system configuration
- Can access aggregate analytics across all members
- Controls what data fields exist, what assessment templates look like
- Not a primary end-user of the dashboard UX

---

## 4. Core Feature Modules

---

### 4.1 Authentication & Onboarding

**Members:**
- Sign up via email or invite link from trainer
- Onboarding wizard: collect baseline info (age, sport, fitness history, goals, health conditions)
- Informed consent flow — explicit opt-in for data use in performance research
- Profile photo upload
- Role-based access control: member, trainer, admin

**Trainers:**
- Accounts created by admin only (no self-signup)
- Can manage a roster of assigned members
- Trainer profile: credentials, specializations, bio visible to members

**Requirements:**
- Multi-factor authentication (MFA) support
- Password reset via email
- Session management with configurable timeout
- GDPR/POPIA-style data consent logged with timestamp and version

---

### 4.2 Member Dashboard (The Core Experience)

The member's personal dashboard is the primary product surface. It must be **visual, scannable, and motivating** — not a data dump.

#### 4.2.1 Performance Score (Trust Score / Performance Index)

A single composite score (0–100 or banded: Bronze/Silver/Gold/Elite) calculated from a set of sub-scores, each normalized to age/sex/sport benchmarks:

**Primary Performance Dimensions:**

| Dimension | Weight (configurable) | Description | Source |
|-----------|----------------------|-------------|--------|
| Relative Strength | ~15% | Strength output normalized to bodyweight (e.g. 1RM / BW ratio per lift) | Assessment results |
| Explosive Score | ~12% | Peak power output from jump/sprint tests (CMJ height, RSI, 10m split) | Assessment results |
| Power Index | ~12% | Combined measure of force × velocity; differentiates strength from power | Force plate / sprint data |
| Cardiovascular Fitness | ~12% | VO2 max proxy, aerobic threshold, heart rate recovery | Cardio assessment |
| Mobility Score | ~10% | Joint range of motion across key movement patterns (FMS-based) | Movement screen |
| Symmetry Score | ~10% | Left/right and anterior/posterior balance across strength and movement tests | Bilateral assessment data |
| Injury Risk Index | ~10% | Composite flag derived from asymmetries, mobility deficits, and training load spikes — lower is better | Calculated from above |
| Body Composition | ~8% | Body fat %, lean mass relative to sport-specific norms | DEXA / skinfold / BIA |
| Training Adherence | ~6% | Sessions completed vs. sessions assigned in rolling 30-day window | Session logs |
| Nutrition Compliance | ~3% | Self-reported or trainer-assessed plan adherence | Member logs / trainer input |
| Recovery Score | ~2% | Sleep quality, HRV, subjective readiness (if captured) | Self-report / wearable |

**Derived Contextual Metrics (displayed separately, not weighted into composite):**

| Metric | Description |
|--------|-------------|
| Athletic Age | Functional training age derived from performance profile — may differ significantly from chronological age. Benchmarks member against peers at the same athletic age rather than biological age |
| Fatigue Score | Short-term load vs. chronic load ratio (Acute:Chronic Workload Ratio proxy); flags overtraining risk |

> **Note on Injury Risk:** This is an informational flag surfaced to both trainer and member with clear language ("elevated risk indicators" not "you will get injured"). It triggers a trainer notification when above threshold. It is never used in isolation — trainers make the final clinical judgment.

> **Note on Athletic Age:** Stored and versioned at each assessment. A 35-year-old member may have an Athletic Age of 28 if their performance profile aligns with that cohort — or 45 if deconditioned. This metric is central to the long-term research dataset value.

- Score updates after each new assessment or logged session
- Trend line: is the score going up or down over 30/60/90 days?
- Each dimension drillable — member can tap to see what went into that sub-score
- Visible to both member and their assigned trainer

#### 4.2.2 Active Program Panel
- Currently assigned training program (name, phase, week number)
- Today's session: exercises, sets, reps, load — viewable in a clean card layout
- Mark session as complete (drives adherence score)
- Session history log

#### 4.2.3 Nutrition Plan Panel
- Currently assigned nutrition plan (daily calorie target, macros)
- Meal-by-meal breakdown if trainer provides it
- Basic self-reported meal logging (optional)
- Trainer notes / adjustments visible inline

#### 4.2.4 Assessment History
- Timeline of all completed assessments
- Each assessment shows scores per category with visual comparison to previous
- Radar/spider chart: current vs. last assessment vs. population average (anonymized)

#### 4.2.5 Goals & Milestones
- Trainer-set goals with target dates
- Member-visible progress toward each goal
- Milestone badges when goals are hit (lightweight gamification)

#### 4.2.6 Notifications & Messages
- In-app notifications: new plan assigned, assessment due, goal reached
- Direct message thread between member and their trainer (not group)
- No email-only communication; everything surfaced in-app

---

### 4.3 Trainer Portal

The trainer's working environment. Functional-first, not decorative.

#### 4.3.1 Member Roster
- List of all assigned members with at-a-glance status:
  - Last active date
  - Current performance score
  - Session adherence (last 30 days %)
  - Assessment due flag (red/amber/green)
  - Plan status (active / expiring / none)
- Filters: by sport, fitness level, score band, adherence status
- Quick-action: message, assign plan, schedule assessment

#### 4.3.2 Assessment Builder & Entry
- Configurable assessment templates (admin creates, trainers use)
- Standard battery included: FMS screen, strength metrics, cardio tests, body comp
- Trainer enters results per field after conducting in-person session
- System auto-calculates composite score upon save
- Assessment locked after 24 hours (cannot be edited without admin override)

#### 4.3.3 Program Builder
- Build training programs from scratch or clone from a library
- Structure: Program → Phases → Weeks → Sessions → Exercises
- Exercise library with video link support and notes
- Assign program to one member or broadcast to a cohort
- Program scheduling: start date, session frequency, duration
- Version control: see what was assigned when, and swap without losing history

#### 4.3.4 Nutrition Plan Builder
- Plan templates (cutting, maintenance, bulking, sport-specific)
- Macro targets: calories, protein, carbs, fat per day or per meal
- Assign directly to a member with effective start date
- Optional: attach PDF meal plan as supplementary document

#### 4.3.5 Trainer Analytics View
- Aggregate view across their full roster:
  - Average score by cohort
  - Adherence trends
  - Common weak dimensions across members (flags where programming may need adjustment)
- Not a BI tool — opinionated, pre-built charts, not drag-and-drop

---

### 4.4 Trust / Performance Scoring Engine

This is the system's backbone and most differentiating feature.

#### 4.4.1 Score Calculation
- Triggered automatically whenever a new assessment, session log, or nutrition log is saved
- Each raw metric normalized to a 0–100 scale using age/sex/sport-specific benchmarks
- Composite score = weighted sum of normalized dimension scores (weights admin-configurable per sport)
- Score version tracked: formula version stored alongside every score snapshot so historical scores remain valid if formula changes
- Derived metrics calculated in dependency order: raw inputs → sub-scores → composite score → contextual flags

**Calculation dependency map:**
```
Raw assessment inputs
    ├── 1RM values + bodyweight          → Relative Strength (0–100)
    ├── Jump height + sprint splits      → Explosive Score (0–100)
    ├── Force × velocity curve           → Power Index (0–100)
    ├── VO2 proxy + HR recovery          → Cardiovascular Fitness (0–100)
    ├── ROM measurements (FMS fields)    → Mobility Score (0–100)
    ├── Left/right bilateral deltas      → Symmetry Score (0–100)
    ├── Mobility + Symmetry + load spike → Injury Risk Index (0–100, inverted)
    ├── DEXA / skinfold values           → Body Composition (0–100)
    ├── Session logs                     → Training Adherence (0–100)
    ├── Nutrition logs                   → Nutrition Compliance (0–100)
    └── HRV / self-report                → Recovery Score (0–100)
                  │
                  ▼
         Composite Performance Score (0–100)
                  │
         ┌────────┴────────┐
    Athletic Age          Fatigue Score
   (derived context)    (load ratio flag)
```

#### 4.4.2 Benchmark Tables
- Initial benchmarks seeded from published fitness standards (NSCA, ACSM, EXOS, etc.) per dimension
- Athletic Age benchmarks built from Twitch's own dataset as it matures — not available at launch
- As Twitch's own dataset grows, internal benchmarks can be activated per cohort
- Benchmarks configurable per: age bracket, sex, sport category
- Injury Risk thresholds peer-reviewed by Twitch's training staff before activation — not algorithmically autonomous

#### 4.4.3 Score Transparency
- Member can tap any dimension on their score to see what contributed and why
- "What would improve my score the most?" — system highlights lowest-weighted dimension relative to potential

#### 4.4.4 Score as Trust Signal
- Used by trainers to prioritize check-ins
- Used by system to flag members at risk (score dropping >10 pts in 30 days)
- Intended future use: research dataset, partner integrations, performance prediction models

---

### 4.5 Data Collection & Standardization

This is the long-term strategic asset.

#### 4.5.1 Standardized Assessment Schema
- Every assessment field has: name, unit, data type, sport applicability, age range validity, source standard
- Fields are versioned — no field is deleted, only deprecated
- All assessments tagged with: member age, sport, fitness level at time of assessment, trainer ID, date

#### 4.5.2 Consent Management
- Every member has a consent record: what they've agreed to, when, which version
- Data used for internal scoring vs. anonymized research dataset governed separately
- Members can withdraw research consent without losing their account
- Consent audit log is immutable

#### 4.5.3 Data Export & Research Access
- Admin can export anonymized dataset (no PII) in CSV/JSON
- Future: API access for approved research partners with rate limiting

---

### 4.6 Payment Gateway

#### 4.6.1 Subscription Plans
- Admin defines plan tiers (e.g., Basic, Performance, Elite)
- Each tier maps to: number of assessments per month, program types available, messaging limits
- Member subscribes on signup or after trial period
- Trainer capacity not billed separately (internal user)

#### 4.6.2 Payment Processing
- Integration with **Stripe** (primary recommendation) or **PayFast** (if South Africa-focused)
- Recurring monthly or annual billing
- Payment status visible in member profile and admin view
- Grace period configurable (e.g., 7 days before access restricted on failed payment)
- Invoice PDF generated and emailed on each charge

#### 4.6.3 Admin Billing Dashboard
- MRR (Monthly Recurring Revenue)
- Churn, active subscriptions, failed payments
- Per-member payment history

---

### 4.7 Notifications & Communication

- In-app notification center (bell icon, unread count)
- Push notifications via browser (PWA) — no native app required in Phase 1
- Notification triggers:
  - New program/nutrition plan assigned
  - Assessment results ready
  - Session reminder (configurable by trainer or member)
  - Goal milestone reached
  - Payment due or failed
  - Score drop alert (>10 pts in 30 days, trainer-visible only)
- Direct 1:1 messaging: member ↔ trainer only
- No group chats, forums, or social features in Phase 1

---

### 4.8 Admin Panel

- User management: create/deactivate trainers, members, and admins
- Assessment template management: create, version, deprecate fields
- System configuration: score weights, benchmark tables, notification thresholds
- Subscription plan management
- Aggregate analytics: total active users, assessments completed, revenue
- Data export (anonymized)
- Audit log: all admin actions logged

---

## 5. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | Dashboard loads < 2 seconds for 200 concurrent users |
| Availability | 99.5% uptime target (Phase 1) |
| Scalability | Architecture must support 10x growth without redesign |
| Security | Data encrypted at rest and in transit (TLS 1.2+, AES-256) |
| Privacy | India DPDP Act 2023-aligned consent management, right to erasure supported |
| Auditability | All data writes logged with user, timestamp, and before/after values |
| Accessibility | WCAG 2.1 AA compliance target |
| Mobile | Responsive web first; PWA installable on mobile in Phase 1 |
| Browser support | Chrome, Safari, Firefox, Edge (last 2 major versions) |
| Data retention | Assessment data retained indefinitely (with consent); session logs 3 years |

---

## 6. Out of Scope — Phase 1

- Native iOS / Android app (Phase 3 only — required for Apple HealthKit)
- Wearable integrations (Garmin, Whoop, Polar, Oura) — architecture defined in Section 12, implementation in Phase 2
- Real-time GPS/continuous streaming (Catapult, STATSports) — Phase 3
- AI-generated program recommendations (data collection first)
- Video coaching / live sessions
- Public-facing marketing site
- Multi-language / i18n
- White-label / multi-tenant (other gyms)

---

## 7. Success Metrics

| Metric | Phase 1 Target (6 months) |
|--------|--------------------------|
| Active members on platform | 150+ |
| Assessments completed digitally | 90%+ (vs. manual) |
| Trainer-assigned programs | 80%+ of active members |
| Member dashboard weekly active | 60%+ |
| Manual PowerBI usage | 0% |
| Data entry time per assessment | < 5 min (was 20+ min) |
| Payment collection automation | 100% |

---

## 8. Suggested Azure Architecture — Phase 1 (≤200 Users)

### Design Principles
- Minimize fixed cost; prefer consumption-based where possible
- All services in a single Azure region: **Central India (Pune)** — lowest latency for Indian users
- No over-engineering: no Kubernetes, no microservices, no event mesh in Phase 1
- Infrastructure-as-Code from day one (Bicep or Terraform)

---

### 8.1 Architecture Overview

```
[Browser / PWA]
       │
       ▼
[Azure Static Web Apps] ──── [Azure CDN]
       │ API calls
       ▼
[Azure App Service — B2 tier]    ← Backend API (Node.js / .NET / Python)
       │
       ├──── [Azure Database for PostgreSQL — Flexible Server, Burstable B1ms]
       │
       ├──── [Azure Blob Storage]           ← Profile photos, PDFs, exports
       │
       ├──── [Azure Cache for Redis — Basic C0]  ← Session cache, score cache
       │
       └──── [Azure Key Vault]              ← Secrets, connection strings

[Azure Functions — Consumption Plan]
       ├── Score recalculation trigger (on assessment save)
       ├── Notification dispatch
       └── Scheduled jobs (payment retries, reminders)

[Azure Communication Services]             ← Email (invoices, notifications)
[Stripe Webhooks] ──► App Service API
[Azure Application Insights]               ← Monitoring, performance, errors
[Azure AD B2C]                             ← Authentication (Free tier: 50k MAU)
```

---

### 8.2 Service-by-Service Breakdown

| Service | Tier | Monthly Est. Cost | Purpose |
|---------|------|-------------------|---------|
| Azure Static Web Apps | Free | $0 | React/Next.js frontend hosting + CI/CD |
| Azure App Service | B2 (2 core, 3.5 GB) | ~$60 | Backend API server |
| Azure PostgreSQL Flexible | Burstable B1ms, 32 GB storage | ~$25 | Primary database |
| Azure Blob Storage | LRS, ~50 GB | ~$2 | Files, exports, attachments |
| Azure Redis Cache | Basic C0 (250 MB) | ~$16 | Session + score caching |
| Azure Functions | Consumption | ~$0–3 | Async jobs, score engine, notifications |
| Azure Key Vault | Standard | ~$5 | Secrets management |
| Azure AD B2C | Free (≤50k MAU) | $0 | Auth + MFA |
| Azure Application Insights | Pay-per-use | ~$5 | Monitoring (minimal at 200 users) |
| Azure Communication Services | Pay-per-use | ~$2–5 | Transactional email |
| **Total Estimated** | | **~$115–120/month** | |

> Scale checkpoint: When you hit 500+ users or add wearable integrations, upgrade App Service to P1v3 and PostgreSQL to General Purpose 2 vCores. Redis can stay C0 until 1000+ concurrent users.

---

### 8.3 Database Schema — High-Level Entity Map

```
users
  ├── user_id, email, role (member/trainer/admin), created_at
  ├── consent_records (consent_id, user_id, version, accepted_at, withdrawn_at)
  └── subscriptions (subscription_id, user_id, stripe_customer_id, plan, status)

profiles
  └── profile_id, user_id, full_name, dob, sex, sport, fitness_level, photo_url

trainer_member_assignments
  └── trainer_id → member_id (many-to-many with primary trainer flag)

assessments
  ├── assessment_id, member_id, trainer_id, template_id, conducted_at, locked_at
  └── assessment_results (result_id, assessment_id, field_id, value, unit)

assessment_templates
  └── template_id, name, version, sport_applicability
      └── template_fields (field_id, name, unit, data_type, benchmark_table_ref)

performance_scores
  └── score_id, member_id, composite_score, dimension_scores (JSONB), formula_version, calculated_at

programs
  ├── program_id, created_by (trainer), name, sport, phase count
  └── program_assignments (assignment_id, program_id, member_id, start_date, status)
      └── sessions → exercises (normalized)

nutrition_plans
  └── plan_id, created_by, name, calorie_target, macros (JSONB)
      └── nutrition_assignments (member_id, plan_id, start_date)

session_logs
  └── log_id, member_id, program_session_id, completed_at, notes

messages
  └── message_id, sender_id, recipient_id, body, sent_at, read_at

notifications
  └── notification_id, user_id, type, payload (JSONB), created_at, read_at

payments
  └── payment_id, user_id, stripe_invoice_id, amount, status, paid_at
```

---

### 8.4 Security Architecture

- **Auth**: Azure AD B2C with JWT tokens; short-lived access tokens (15 min) + refresh tokens
- **Authorization**: Role-based (RBAC) enforced server-side on every API route — never trust client role claims
- **Data isolation**: Every DB query scoped by authenticated user_id; trainers can only query their assigned members
- **Secrets**: Zero hardcoded credentials; all secrets in Azure Key Vault, fetched via Managed Identity
- **Encryption**: PostgreSQL TDE enabled; Blob Storage encrypted at rest; TLS 1.2+ enforced
- **Input validation**: Server-side validation on all assessment fields; parameterized queries (no raw SQL)
- **Audit log**: Immutable write log table for all data modifications (user, timestamp, table, old/new value)
- **Consent enforcement**: Research data export pipeline checks consent record before including any row
- **Payment security**: Stripe handles card data; backend only stores Stripe Customer ID (no card numbers ever)

---

### 8.5 CI/CD Pipeline (GitHub Actions → Azure)

```
main branch push
       │
       ├── Frontend: GitHub Actions → Azure Static Web Apps (auto-deploy)
       └── Backend: GitHub Actions → Build → Azure App Service (deployment slot swap)

Pull Request:
       └── Preview environment via Static Web Apps PR environments
```

---

## 9. Phase Roadmap

### Phase 1 — Foundation (Months 1–4)
- Auth, onboarding, member + trainer profiles
- Assessment entry and score calculation engine
- Member dashboard (score, active program, nutrition plan)
- Trainer roster + program builder (basic)
- Payment integration (provider TBD — Razorpay / PayU, basic plans)
- Replace PowerBI entirely

### Phase 2 — Depth (Months 5–8)
- Full program builder (phases, weeks, exercise library with video)
- Nutrition plan builder with macro tracking
- In-app messaging
- Push notifications (PWA)
- Benchmark tables from Twitch's own growing dataset
- Admin analytics dashboard

### Phase 3 — Intelligence (Months 9–18)
- Wearable data ingestion hooks (Garmin, Apple Health, Whoop)
- Score trend prediction ("at this trajectory, you reach Gold by X")
- Azure OpenAI: program draft generator, nutrition macro calculator, member Q&A
- Trainer AI assist: flag underperforming members, AI-drafted program suggestions
- Research dataset export API (anonymized, partner access)

### Phase 4 — Scale (Year 2+)
- Multi-location support
- White-label option for other performance facilities
- Performance prediction models (trained on Twitch's proprietary dataset)
- Native mobile apps

---

## 10. Open Questions — Decision Log

| # | Question | Status | Answer |
|---|----------|--------|--------|
| 1 | Geography / region | ✅ Resolved | **India** — Azure region: Central India (Pune). Privacy law: India DPDP Act 2023. |
| 2 | Backend tech stack | ✅ Resolved | **Node.js** (Express or Fastify) + React frontend. AI layer via Azure OpenAI — see Section 11. |
| 3 | Score formula / weights | ✅ Resolved | Owned by **Twitch's performance scientists** — system exposes admin-configurable weights; we do not define defaults beyond placeholders. |
| 4 | Payment gateway | ✅ Resolved | **TBD by Twitch team.** Likely Razorpay or PayU for India. System built with an adapter pattern so swapping providers is low-effort. |
| 5 | Assessment battery | 🔲 Open | Does Twitch have an existing standardized battery, or do we define it together? |
| 6 | Existing PowerBI data | 🔲 Open | Do historical member records need migrating into the new system? |
| 7 | Research dataset timeline | 🔲 Open | When does Twitch want to activate the anonymized research export feature? |

---

## 11. AI Differentiator — Design Direction

This is what separates Twitch Performance from every generic gym app. The AI layer sits on top of the scoring engine and turns numbers into **actionable intelligence**. It does not replace the trainer — it makes the trainer look sharper and the member feel seen.

### 11.1 Phase 1 — Rule-Based Intelligence (at launch)

Not ML yet, but smart deterministic logic that reads like AI to the end user:

- **Score Insight Generator**: After each assessment, auto-generates a plain-English summary card. *"Your Explosive Score dropped 8 points. Sprint splits are consistent but CMJ height declined — this often follows high-volume lower body weeks. Your trainer has been notified."* Templated logic, no LLM cost.
- **Priority Dimension Callout**: Identifies the single dimension where improvement would produce the largest composite score gain. Surfaced as a prominent card on the member dashboard.
- **Injury Risk Narrative**: Translates the Injury Risk Index into plain language with the specific contributing factors listed — not just a number.
- **Fatigue Alert**: Fires when Acute:Chronic load ratio exceeds threshold. Proactive, not reactive. Visible to trainer before the member feels it.

### 11.2 Phase 2 — Azure OpenAI Integration (months 5–8)

Once 6+ months of session and assessment data exists per member:

| Feature | How it works | Who approves |
|---------|-------------|--------------|
| **Program Draft Generator** | Trainer inputs member goal + score profile → GPT-4o returns a structured program draft | Trainer reviews, edits, approves — never auto-assigned |
| **Nutrition Macro Calculator** | Member inputs goal + current body comp + training load → AI calculates macro targets with reasoning | Trainer can override before member sees it |
| **Progress Prediction** | *"At your current trajectory you reach Gold tier in ~11 weeks."* Extrapolation from score trend history | Displayed as estimate with confidence range |
| **Member Q&A** | Member asks *"Why is my Power Index lower than last month?"* → contextual answer from their actual data | No human gate needed — informational only |

> **Non-negotiable guardrail**: All AI outputs that affect training or nutrition prescription are gated behind trainer review and approval before reaching the member. AI drafts, human signs off. This is a liability and trust requirement, not a suggestion.

### 11.3 Phase 3 — Proprietary Model (Year 2+, Twitch's dataset advantage)

Once thousands of assessments exist across ages and sports:
- Internal benchmarks replace published norms (NSCA/ACSM) for Twitch's specific population
- Athletic Age model trained on Twitch's own cohort data
- Predictive injury risk model trained on longitudinal outcomes
- Fine-tuned performance prediction per sport category

### 11.4 Azure AI Services

| Service | Use Case | Cost at 200 users |
|---------|----------|-------------------|
| Azure OpenAI (GPT-4o) | Program drafts, nutrition calc, Q&A | ~$5–15/month (token-based, minimal at this scale) |
| Azure AI Language | Insight text generation for Phase 1 templates | Free tier covers Phase 1 volume |
| Azure Machine Learning | Phase 3 model training | Not needed until Year 2+ |

---

## 12. Data Pipeline Architecture

How data gets from trackers and devices into the platform automatically — eliminating manual entry entirely over time.

There are two distinct categories of data source, each with a different pipeline pattern.

---

### 12.1 Category 1: Assessment Equipment (Force Plates, Body Composition, Timing Systems)

These devices operate locally and do not stream to the cloud natively. The pipeline uses file-based ingestion:

```
Device (local software / CSV / proprietary export)
        │
        ▼
Azure Blob Storage — "raw-ingest" container (file drop zone)
        │  (Blob upload trigger fires instantly)
        ▼
Azure Function: Parser + Validator
        │  → detect file format (Vald, InBody, Hawkin, generic CSV)
        │  → validate field types, units, physiological range checks
        │  → reject and alert on anomalous values
        ▼
Azure Function: Transformer
        │  → map device field names → internal schema field names
        │  → apply unit conversions (kg, watts, m/s, bpm, cm)
        │  → tag row with: source device, trainer_id, member_id, assessment_id
        ▼
PostgreSQL — assessment_results table
        │
        ▼
Score recalculation triggered automatically
```

**Supported devices and integration method:**

| Device / Platform | Data Captured | Integration Method |
|-------------------|--------------|-------------------|
| Vald Performance (ForceDecks, NordBord) | Force, asymmetry, jump metrics | REST API (direct pull) |
| Hawkin Dynamics | Force plate, CMJ, RSI | REST API (direct pull) |
| InBody (570 / 770) | Body fat %, lean mass, segmental | CSV export → Blob upload |
| Microgate / Brower timing gates | Sprint splits, 10m, 40m | CSV export → Blob upload |
| Generic assessment CSV | Any trainer-defined fields | In-app CSV upload button → Blob trigger |

**For devices with REST APIs (Vald, Hawkin):** An Azure Function runs on schedule (every 15 min during training hours) and pulls new records, running them through the same transformer pipeline.

**For CSV-based devices:** Trainer uploads the exported file via a simple in-app button. No manual field entry — one file upload replaces 20+ minutes of data entry.

---

### 12.2 Category 2: Wearables (Continuous Passive Data)

Wearables use OAuth 2.0 + webhooks or polling APIs. The member connects their device once; data flows automatically thereafter.

```
Member completes one-time OAuth authorization in app
        │
        ▼
Wearable platform → sends webhook to Azure Function endpoint
   OR Azure Function polls platform API on schedule (every 6 hours)
        │
        ▼
Azure Service Bus — "wearable-ingest" queue
        │  (buffers events; guarantees delivery even if DB is temporarily busy)
        ▼
Azure Function: Wearable Transformer
        │  → normalize to internal schema
        │  → map: heart rate → cardiovascular dimension input
        │          HRV      → recovery score input
        │          sleep    → recovery score input
        │          strain   → fatigue score input (Acute load)
        │          activity → training adherence supplement
        │  → tag with source platform and member_id
        ▼
PostgreSQL — wearable_data table (raw) + triggers score recalc if threshold crossed
```

**Supported wearable platforms:**

| Platform | Key Data | Integration Type | Notes |
|----------|----------|-----------------|-------|
| Garmin Connect | HR, HRV, VO2 proxy, sleep, training load | Webhook push | Best for athletes |
| Whoop | Recovery %, HRV, strain, sleep stages | Webhook push | Best recovery signal |
| Polar | HR zones, training load, HRV | Webhook push | Strong for cardio athletes |
| Oura Ring | Sleep, readiness, HRV | REST polling (hourly) | Best sleep data |
| Google Fit | Steps, HR, basic activity | REST polling | Android fallback |
| Apple HealthKit | Everything | Requires native iOS app | Phase 3 only |

---

### 12.3 The Transformer / Normalizer — Core Design Principle

Regardless of source, **raw device data is never written directly to the database**. Every input passes through a normalization layer:

```
Raw input (any format, any device)
        │
        ▼
Transformer Function
        ├── 1. Validate: types, units, physiological plausibility ranges
        ├── 2. Map: device field names → internal canonical field names
        ├── 3. Convert: standardize units (all distances in cm, weights in kg, etc.)
        ├── 4. Tag: source = "garmin_connect" | "inbody_csv" | "vald_api" | "manual_entry"
        └── 5. Flag anomalies: values outside 3σ of population range → quarantine + trainer alert
        │
        ▼
Normalized record → DB
```

This is what makes the long-term dataset scientifically valuable. Every data point is tagged with its source, normalized to consistent units, and traceable — regardless of which device or trainer entered it. A future researcher querying the dataset gets clean, comparable records across all years and cohorts.

---

### 12.4 Phased Rollout

| Phase | What Gets Automated | New Azure Services |
|-------|--------------------|--------------------|
| **Phase 1** | CSV upload → auto-parse for InBody and generic assessments; Vald + Hawkin API pull | Azure Blob Storage (trigger), Azure Functions |
| **Phase 2** | Garmin, Whoop, Polar, Oura OAuth + webhook/polling pipelines | Azure Service Bus (reliable delivery queue) |
| **Phase 3** | Real-time streaming from GPS vests (Catapult, STATSports), continuous HR monitors | Azure Event Hubs, Azure Stream Analytics |

**Cost impact of Phase 2 additions at 200 users:**
- Azure Service Bus (Basic): ~$0.05/million operations — negligible
- Additional Azure Function executions: still within free tier monthly limit
- Net additional cost: **< $2/month**

---

### 12.5 Data Lineage & Audit

Every record in the database carries:
- `source_type`: manual_entry | csv_upload | api_pull | webhook
- `source_platform`: vald | inbody | garmin | whoop | polar | manual | etc.
- `ingested_at`: timestamp of pipeline processing
- `raw_payload_ref`: pointer to the original raw file/payload stored in Blob (immutable, retained 3 years)

This means any score can be traced back to the exact raw data that produced it — critical for both trainer trust and future research integrity.
