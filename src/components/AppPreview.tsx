import { useRef, useState } from 'react'
import { Swords, Search, Users, Layers, Maximize2, X } from 'lucide-react'

const screens = [
  {
    title: 'Draft Lab',
    icon: Swords,
    file: 'mains-draft',
    description:
      'Compare picks against both teams. See how each champion affects synergy, counters and the gaps in your lineup.',
  },
  {
    title: 'Build & Runes',
    icon: Layers,
    file: 'build',
    description:
      'Plan your starting items, core build and rune page for the matchup. Check which enemy threats prompted each change.',
  },
  {
    title: 'Player Lookup',
    icon: Search,
    file: 'player',
    description:
      'Search a Riot ID to review recent matches and frequently played champions. Requires an internet connection and a configured proxy in Settings.',
  },
  {
    title: 'Champion Pool',
    icon: Users,
    file: 'mains',
    description:
      'Save your mains by role. Draft Lab shows how each one fits the current draft, including synergy and risks.',
  },
]

export function AppPreview() {
  const [selected, select] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const screen = screens[selected]
  const picture = (
    <img
      key={screen.file}
      src={`/screens/${screen.file}.webp`}
      width="2400"
      height="1520"
      alt={`Chercio desktop — ${screen.title}`}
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
          <X />
        </button>
        <div>{picture}</div>
      </dialog>
    </section>
  )
}
