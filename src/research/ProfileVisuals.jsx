import { Activity, CalendarDays, ClipboardList, HeartPulse, MessageCircle, Moon, PersonStanding, Target, Utensils } from 'lucide-react'

const sectionIcons = {
  sport: Activity, health: HeartPulse, goals: Target, physical: PersonStanding,
  recovery: Moon, nutrition: Utensils, training: CalendarDays, mindset: MessageCircle,
}

export const profileSectionLabels = {
  sport: 'Activity', health: 'Health', goals: 'Goals', physical: 'Movement',
  recovery: 'Recovery', nutrition: 'Nutrition', training: 'My week', mindset: 'Coaching',
}

export function ProfileSectionIcon({ section, size = 20 }) {
  const Icon = sectionIcons[section] || ClipboardList
  return <Icon size={size} aria-hidden="true" />
}

function Head({ x, y }) {
  return <g transform={`translate(${x} ${y})`}><circle r="10" className="pf-art-skin-fill" /><path d="M-10 0a10 10 0 0 1 20-2L7-7 0-5-7-5Z" fill="#34313c" /></g>
}

export function ProfileGoalArt({ memberId }) {
  const known = ['everyday', 'recreational', 'competitive', 'longevity', 'returning'].includes(memberId)
  return <svg className="pf-goal-art" viewBox="0 0 220 148" aria-hidden="true" focusable="false" data-scene={known ? memberId : 'goal'}>
    <circle cx="124" cy="68" r="61" className="pf-art-halo" />
    <circle cx="179" cy="27" r="5" className="pf-art-spark" />
    <path d="M31 134H202M42 124h13m131-13h12" className="pf-art-ground" />
    {memberId === 'everyday' && <g>
      <path d="M140 133V113h27V93h29V73h17" className="pf-art-equipment" />
      <Head x={104} y={28} />
      <path d="m93 43 23 2 6 36-32 1Z" className="pf-art-shirt" />
      <path d="m97 84-5 25-16 20m37-45 8 25 14 19" className="pf-art-legs" />
      <path d="m94 49-15 19-9 24m45-41 13 19 14 21" className="pf-art-skin" />
      <path d="M56 96h26v29H56Zm72 0h27v29h-27Z" className="pf-art-bag" />
      <path d="M64 96v-5a5 5 0 0 1 10 0v5m62 0v-5a5 5 0 0 1 10 0v5" className="pf-art-handle" />
      <path d="M68 131h14m48 0h13" className="pf-art-shoes" />
    </g>}
    {memberId === 'recreational' && <g>
      <path d="M33 133 62 100h127M159 45v82" className="pf-art-court" />
      <Head x={105} y={32} />
      <path d="m97 47 23 4 14 30-28 11-17-23Z" className="pf-art-shirt" />
      <path d="m110 89-21 17-28 22m67-44 18 21 29 18" className="pf-art-legs" />
      <path d="m97 53-19 8-20-10m62 4 23-10 17-20" className="pf-art-skin" />
      <path d="m161 25 8-12" className="pf-art-handle" />
      <ellipse cx="176" cy="9" rx="8" ry="12" transform="rotate(32 176 9)" className="pf-art-racket" />
      <path d="m199 32-8 9 10 4 3-12Zm-8 9 7 2" className="pf-art-shuttle" />
      <path d="M52 131h16m102-5 15 6" className="pf-art-shoes" />
    </g>}
    {memberId === 'competitive' && <g>
      <path d="M173 132V92m9 40V92m9 40V92m-20-3h23" className="pf-art-equipment" />
      <path d="m43 129 28-35h91l-14 35Z" className="pf-art-court" />
      <Head x={111} y={29} />
      <path d="m99 43 24 1 7 39-33 2Z" className="pf-art-shirt" />
      <path d="m105 86-8 23-12 21m37-45 10 22 17 20" className="pf-art-legs" />
      <path d="m99 49-14 13 30 3m8-15 7 14-14 1" className="pf-art-skin" />
      <path d="m118 63 13-27" className="pf-art-handle" />
      <path d="m126 37 10-25 10 5-11 25Z" className="pf-art-bat" />
      <circle cx="45" cy="81" r="4" className="pf-art-ball" />
      <path d="m28 91 8-4m-13-5 10-3" className="pf-art-ground" />
      <path d="M77 132h15m51-2h15" className="pf-art-shoes" />
    </g>}
    {memberId === 'longevity' && <g>
      <path d="M126 133v-24h39v24M165 109V61h29v72" className="pf-art-equipment" />
      <Head x={108} y={28} />
      <path d="m97 43 22 1 9 39-31 2Z" className="pf-art-shirt" />
      <path d="m103 86-6 22-12 22m35-46 23 5-3 18" className="pf-art-legs" />
      <path d="m99 50-16 18-4 22m41-38 17 16 28-6" className="pf-art-skin" />
      <path d="M77 132h16m42-24h16" className="pf-art-shoes" />
      <path d="M42 124v-18m-6 9h12" className="pf-art-ground" />
    </g>}
    {memberId === 'returning' && <g>
      <path d="M138 102h53m-46 0v30m38-30v30" className="pf-art-equipment" />
      <Head x={104} y={40} />
      <path d="m95 55 23 1 16 35-31 8-17-23Z" className="pf-art-shirt" />
      <path d="m109 96 24 8-7 26m2-39 24 12 3 27" className="pf-art-legs" />
      <path d="m96 61-16 15 21-1m17-12 8 13-23-1" className="pf-art-skin" />
      <path d="M100 65v19m-7-20h14m-14 21h14" className="pf-art-weight" />
      <path d="M118 132h15m15 0h15" className="pf-art-shoes" />
      <path d="M56 85a38 38 0 0 1 6-37m-9 8 9-9 3 13" className="pf-art-court" />
    </g>}
    {!known && <g className="pf-art-target"><circle cx="112" cy="71" r="40" /><circle cx="112" cy="71" r="25" /><circle cx="112" cy="71" r="9" /><path d="m112 71 49-46m-2-9 1 10 12 1" /></g>}
  </svg>
}
