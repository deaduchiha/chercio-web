import { useRef, useState } from 'react'
import { Swords, Search, Users, Layers, Maximize2, X } from 'lucide-react'

import { useTheme } from '#/lib/theme'

const screens = [
  {
    title: 'Draft Lab',
    icon: Swords,
    file: 'mains-draft',
    description:
      'Compare picks across composition, counters, synergy and meta fit. See instant playability verdicts for your Champion Pool mains, hover-aware bans and side-by-side comparisons.',
  },
  {
    title: 'Build & Runes',
    icon: Layers,
    file: 'build',
    description:
      'Plan matchup-adapted item paths, match priorities, 9-slot rune pages and summoner spells with D/F swap. Import runes, item sets and spells into League in one click.',
  },
  {
    title: 'Player Lookup',
    icon: Search,
    file: 'player',
    description:
      'Search any Riot ID across 15 platforms to review rank, role split, champion pool and expandable 10-player scoreboards. Requires a configured proxy in Settings.',
  },
  {
    title: 'Champion Pool',
    icon: Users,
    file: 'mains',
    description:
      'Curate up to 10 mains per lane. Draft Lab scores each one live as Great, Good, Risky or Avoid against both teams.',
  },
]

export function AppPreview() {
  const { theme } = useTheme()
  const [selected, select] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const screen = screens[selected]
  const src = theme === 'light' ? `/screens/${screen.file}-light.webp` : `/screens/${screen.file}.webp`
  const picture = (
    <img
      key={`${screen.file}-${theme}`}
      src={src}
      width="2400"
      height="1520"
      alt={`Chercio desktop (${theme} mode) — ${screen.title}`}
    />
  )
  return (
    <section id="features" className="showcase" aria-label="Explore Chercio">
      <div className="switcher" role="group" aria-label="App screens">
        {screens.map(({ title, icon: Icon }, i) => (
          <button key={title} aria-pressed={i === selected} onClick={() => select(i)}>
            <Icon size={16} />
            {title}
          </button>
        ))}
      </div>
      <button
        className="frame"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Enlarge ${screen.title} screenshot`}
      >
        {picture}
        <span>
          <Maximize2 size={17} />
        </span>
      </button>
      <p aria-live="polite">{screen.description}</p>
      <dialog
        ref={dialog}
        aria-label={screen.title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <button aria-label="Close preview" onClick={() => dialog.current?.close()}>
          <X size={18} />
        </button>
        <div>{picture}</div>
      </dialog>
    </section>
  )
}
