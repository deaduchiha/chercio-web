import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import {
  CheckIcon,
  ChercioSymbol,
  ChevronDownIcon,
  CopyIcon,
  MoonIcon,
  SunIcon,
} from '#/components/BrandIcons'
import { useTheme } from '#/lib/theme'
import type { Theme } from '#/lib/theme'

type PreviewTab = 'draft' | 'build' | 'player'

const TABS: { id: PreviewTab; label: string }[] = [
  { id: 'draft', label: 'Draft Lab' },
  { id: 'build', label: 'Build & Runes' },
  { id: 'player', label: 'Player Lookup' },
]

const DRAFT_FILTERS = [
  'Best fit',
  'Safe blind',
  'Need AP',
  'Need engage',
  'Tank shred',
  'My pool',
]

const BLUE_PICKS = [
  { role: 'TOP', champ: 'Ornn', tag: 'Tank / Engage' },
  { role: 'JGL', champ: 'Viego', tag: 'Skirmish' },
  { role: 'MID', champ: 'Orianna', tag: 'Control Mage' },
  { role: 'ADC', champ: 'Kai’Sa', tag: 'Hybrid DPS' },
  { role: 'SUP', champ: 'Open pick', tag: 'Suggested: Peel / CC' },
]

const RED_PICKS = [
  { role: 'TOP', champ: 'K’Sante', tag: 'Frontline' },
  { role: 'JGL', champ: 'Vi', tag: 'Dive / Lockdown' },
  { role: 'MID', champ: 'Sylas', tag: 'AP Bruiser' },
  { role: 'ADC', champ: 'Varus', tag: 'Poke / Lethality' },
  { role: 'SUP', champ: 'Nautilus', tag: 'Hard Engage' },
]

const BLUE_BANS = ['Skarner', 'Aurora', 'Maokai', 'Zyra', 'Yone']
const RED_BANS = ['Aatrox', 'Sejuani', 'Azir', 'Ashe', 'Rell']

const COMP_METRICS = [
  { label: 'Frontline', level: 'High', bars: 4 },
  { label: 'Engage', level: 'Medium', bars: 3 },
  { label: 'Peel', level: 'Low', bars: 2 },
  { label: 'Hard CC', level: 'High', bars: 4 },
  { label: 'Waveclear', level: 'High', bars: 4 },
]

const buildCopyText = (patch: string) =>
  [
    `Chercio Build Summary — Orianna (MID) · Patch ${patch}`,
    'Matchup: vs. Sylas / Vi / Nautilus',
    'Starter: Doran’s Ring + 2x Health Potion',
    'Boots: Sorcerer’s Shoes (or Mercury’s Treads vs heavy CC)',
    'Core 1–2: Blackfire Torch -> Seraph’s Embrace',
    'Early Alert: Oblivion Orb (800g anti-heal vs Sylas)',
    'Situational 3–5: Zhonya’s Hourglass, Cryptbloom, Rabadon’s Deathcap',
    'Skills: Q -> W -> E | Max Q > W > E',
    'Spells: Flash + Teleport',
    'Runes: Phase Rush / Manaflow Band / Transcendence / Scorch | Presence of Mind / Cut Down | AH / Adaptive / Scaling HP',
  ].join('\n')

const SCOREBOARD_BLUE = [
  { name: 'Ornn', role: 'TOP', kda: '2/3/11', cs: 198, dmg: '19.4k', gold: '11.2k', vision: 24 },
  { name: 'Viego', role: 'JGL', kda: '7/4/6', cs: 214, dmg: '22.8k', gold: '13.6k', vision: 31 },
  { name: 'Orianna', role: 'MID', kda: '6/2/9', cs: 262, dmg: '28.1k', gold: '14.4k', vision: 29 },
  { name: 'Kai’Sa', role: 'ADC', kda: '8/3/5', cs: 271, dmg: '31.5k', gold: '15.1k', vision: 22 },
  { name: 'Braum', role: 'SUP', kda: '1/3/16', cs: 38, dmg: '8.2k', gold: '9.4k', vision: 64 },
]

const SCOREBOARD_RED = [
  { name: 'K’Sante', role: 'TOP', kda: '3/4/5', cs: 206, dmg: '17.9k', gold: '11.4k', vision: 19 },
  { name: 'Vi', role: 'JGL', kda: '4/6/7', cs: 189, dmg: '16.2k', gold: '11.9k', vision: 28 },
  { name: 'Sylas', role: 'MID', kda: '5/5/4', cs: 229, dmg: '24.6k', gold: '12.8k', vision: 21 },
  { name: 'Varus', role: 'ADC', kda: '2/5/6', cs: 248, dmg: '23.1k', gold: '12.6k', vision: 20 },
  { name: 'Nautilus', role: 'SUP', kda: '1/4/9', cs: 42, dmg: '9.0k', gold: '8.7k', vision: 57 },
]

export function AppPreview({
  patch,
  championCount,
}: {
  patch: string
  championCount: number
}) {
  const { theme } = useTheme()
  const [previewTheme, setPreviewTheme] = useState<Theme>(theme)
  const [activeTab, setActiveTab] = useState<PreviewTab>('draft')
  const [activeFilter, setActiveFilter] = useState<string>('Best fit')
  const [copied, setCopied] = useState(false)
  const [expandedMatch, setExpandedMatch] = useState(true)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    setPreviewTheme(theme)
  }, [theme])

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = TABS.length - 1
    if (nextIndex === null) return

    event.preventDefault()
    const nextTab = TABS[nextIndex]
    setActiveTab(nextTab.id)
    tabRefs.current[nextIndex]?.focus()
  }

  const handleCopyBuild = async () => {
    try {
      await navigator.clipboard.writeText(buildCopyText(patch))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      data-theme={previewTheme}
      className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] text-left text-[var(--text)]"
      aria-label="Interactive Chercio desktop interface preview"
    >
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)]" />
          </div>
          <div className="flex items-center gap-2 border-l border-[var(--border)] pl-3">
            <ChercioSymbol size={16} />
            <span className="text-xs font-semibold tracking-tight">Chercio</span>
            <span className="hidden rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:inline-block">
              Patch {patch}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Application preview views"
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5"
        >
          {TABS.map((tab, index) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`preview-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`preview-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-[var(--accent-fill)] text-[var(--accent-text)]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => setPreviewTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          aria-label={`Switch app preview to ${previewTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)]"
        >
          {previewTheme === 'dark' ? <SunIcon size={12} /> : <MoonIcon size={12} />}
          <span>{previewTheme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>
      </div>

      {/* Preview body */}
      <div className="p-4 sm:p-5">
        {activeTab === 'draft' ? (
          <div
            id="preview-panel-draft"
            role="tabpanel"
            aria-labelledby="preview-tab-draft"
            className="grid gap-4 lg:grid-cols-12"
          >
            {/* Draft Board */}
            <div className="space-y-3 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {DRAFT_FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        activeFilter === filter
                          ? 'border-[var(--text)] bg-[var(--surface-hover)] text-[var(--text)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  Offline · {championCount} Champions
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {/* Blue side */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: 'var(--blue)' }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold">Blue Side</span>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--muted)]">Your team</span>
                  </div>
                  <div className="space-y-1.5">
                    {BLUE_PICKS.map((slot) => (
                      <div
                        key={slot.role}
                        className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs ${
                          slot.champ === 'Open pick'
                            ? 'border-dashed border-[var(--border)] bg-[var(--bg)]'
                            : 'border-[var(--border)] bg-[var(--elevated)]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono text-[10px] text-[var(--muted)]">
                            {slot.role}
                          </span>
                          <span
                            className={
                              slot.champ === 'Open pick'
                                ? 'text-[var(--muted)]'
                                : 'font-medium text-[var(--text)]'
                            }
                          >
                            {slot.champ}
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--muted)]">{slot.tag}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 border-t border-[var(--divider)] pt-2">
                    <p className="text-[10px] text-[var(--muted)]">
                      Bans: {BLUE_BANS.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Red side */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: 'var(--red)' }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold">Red Side</span>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--muted)]">Enemy team</span>
                  </div>
                  <div className="space-y-1.5">
                    {RED_PICKS.map((slot) => (
                      <div
                        key={slot.role}
                        className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--elevated)] px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono text-[10px] text-[var(--muted)]">
                            {slot.role}
                          </span>
                          <span className="font-medium text-[var(--text)]">{slot.champ}</span>
                        </div>
                        <span className="text-[11px] text-[var(--muted)]">{slot.tag}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 border-t border-[var(--divider)] pt-2">
                    <p className="text-[10px] text-[var(--muted)]">
                      Bans: {RED_BANS.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Composition Analyzer */}
            <aside className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold">Comp Analyzer</h3>
                <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]">
                  Front-to-Back
                </span>
              </div>

              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--muted)]">Damage Split</span>
                  <span className="font-mono text-[10px] text-[var(--text)]">
                    44% AD · 42% AP · 14% Hybrid
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg)]">
                  <div
                    className="h-full"
                    style={{ width: '44%', backgroundColor: 'var(--text)' }}
                  />
                  <div
                    className="h-full"
                    style={{ width: '42%', backgroundColor: 'var(--blue)' }}
                  />
                  <div
                    className="h-full"
                    style={{ width: '14%', backgroundColor: 'var(--muted)' }}
                  />
                </div>
              </div>

              <div className="mt-3.5 space-y-2 border-t border-[var(--divider)] pt-3">
                {COMP_METRICS.map((metric) => (
                  <div key={metric.label} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">{metric.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((segment) => (
                          <span
                            key={segment}
                            className={`h-1.5 w-3 rounded-sm ${
                              segment <= metric.bars
                                ? 'bg-[var(--text)]'
                                : 'bg-[var(--border)]'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="w-12 text-right font-mono text-[10px] text-[var(--text)]">
                        {metric.level}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 rounded-md border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Gap warning · {activeFilter}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text)]">
                  Enemy dive (Vi + Nautilus + Sylas) threatens Kai’Sa. Consider disengage/peel support such as Braum, Milio, or Lulu.
                </p>
              </div>
            </aside>
          </div>
        ) : null}

        {activeTab === 'build' ? (
          <div
            id="preview-panel-build"
            role="tabpanel"
            aria-labelledby="preview-tab-build"
            className="grid gap-4 lg:grid-cols-12"
          >
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <div>
                  <p className="text-sm font-semibold">Orianna · Mid</p>
                  <p className="text-xs text-[var(--muted)]">
                    vs. Sylas / Vi / Nautilus · Control Mage variant
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyBuild}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]"
                >
                  {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                  <span>{copied ? 'Copied build' : 'Copy build'}</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Starter & Boots
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    <li className="flex justify-between">
                      <span>Doran’s Ring + 2x Pot</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">Lane</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Sorcerer’s Shoes</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">Default</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Mercury’s Treads</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">vs CC</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Early Component Alert
                  </p>
                  <div className="mt-2 rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-xs">
                    <p className="font-medium">Oblivion Orb (800g)</p>
                    <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                      Anti-heal advised into Sylas Kingslayer sustain before completing slot 2.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Core (1–2) & Situational (3–5)
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-md border border-[var(--text)] bg-[var(--elevated)] px-2.5 py-1 font-medium">
                    1. Blackfire Torch
                  </span>
                  <span className="rounded-md border border-[var(--text)] bg-[var(--elevated)] px-2.5 py-1 font-medium">
                    2. Seraph’s Embrace
                  </span>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--muted)]">
                    3. Zhonya’s Hourglass
                  </span>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--muted)]">
                    4. Cryptbloom
                  </span>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--muted)]">
                    5. Rabadon’s Deathcap
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Rune Page & Shards
                  </p>
                  <span className="font-mono text-[10px] text-[var(--muted)]">Patch {patch}</span>
                </div>
                <div className="mt-2.5 space-y-2 text-xs">
                  <div>
                    <p className="font-medium">Sorcery (Primary)</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Phase Rush · Manaflow Band · Transcendence · Scorch
                    </p>
                  </div>
                  <div className="border-t border-[var(--divider)] pt-2">
                    <p className="font-medium">Precision (Secondary)</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Presence of Mind · Cut Down
                    </p>
                  </div>
                  <div className="border-t border-[var(--divider)] pt-2">
                    <p className="font-medium">Stat Shards</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      +8 Ability Haste · +9 Adaptive Force · +65–180 Scaling HP
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Skill Order
                  </p>
                  <p className="mt-1.5 font-mono text-xs font-medium">Lv 1–3: Q → W → E</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">Max Q &gt; W &gt; E</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    Summoner Spells
                  </p>
                  <p className="mt-1.5 text-xs font-medium">Flash + Teleport</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">Swap: Cleanse vs CC</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'player' ? (
          <div
            id="preview-panel-player"
            role="tabpanel"
            aria-labelledby="preview-tab-player"
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px]">
                  EUW1
                </span>
                <span className="font-semibold">SamplePlayer#EUW</span>
                <span className="text-[var(--muted)]">· Level 214 · Favorite</span>
              </div>
              <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
                Synced to My pool
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Ranked Solo/Duo
                </p>
                <p className="mt-1 text-sm font-semibold">Emerald II · 48 LP</p>
                <p className="mt-0.5 text-[11px] text-[var(--muted)]">64 Games · Mid / Top</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Ranked Flex
                </p>
                <p className="mt-1 text-sm font-semibold">Platinum I · 12 LP</p>
                <p className="mt-0.5 text-[11px] text-[var(--muted)]">19 Games · Recent form</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Role Distribution
                </p>
                <div className="mt-2 flex h-2 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg)]">
                  <div className="h-full bg-[var(--text)]" style={{ width: '58%' }} />
                  <div className="h-full bg-[var(--muted)]" style={{ width: '26%' }} />
                  <div className="h-full bg-[var(--border)]" style={{ width: '16%' }} />
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-[var(--muted)]">
                  MID 58% · TOP 26% · OTHER 16%
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
              <button
                type="button"
                onClick={() => setExpandedMatch((prev) => !prev)}
                aria-expanded={expandedMatch}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--surface-hover)]"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      color: 'var(--bg)',
                      backgroundColor: 'var(--blue)',
                    }}
                  >
                    Victory
                  </span>
                  <span className="font-semibold">Orianna · MID</span>
                  <span className="font-mono text-[var(--muted)]">6 / 2 / 9</span>
                  <span className="text-[var(--muted)]">262 CS · 31m 14s · Ranked Solo</span>
                </div>
                <ChevronDownIcon
                  size={15}
                  className={`shrink-0 text-[var(--muted)] transition-transform ${
                    expandedMatch ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {expandedMatch ? (
                <div className="border-t border-[var(--divider)] px-3.5 py-3">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: 'var(--blue)' }}
                            aria-hidden="true"
                          />
                          Blue Team
                        </span>
                        <span className="font-mono text-[10px] text-[var(--muted)]">
                          9 Towers · 3 Drags · 1 Baron
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead>
                            <tr className="border-b border-[var(--divider)] text-left font-mono text-[10px] text-[var(--muted)]">
                              <th className="py-1 font-normal">Champ</th>
                              <th className="py-1 font-normal">KDA</th>
                              <th className="py-1 text-right font-normal">CS</th>
                              <th className="py-1 text-right font-normal">DMG</th>
                              <th className="py-1 text-right font-normal">Gold</th>
                            </tr>
                          </thead>
                          <tbody>
                            {SCOREBOARD_BLUE.map((row) => (
                              <tr
                                key={row.name}
                                className="border-b border-[var(--divider)] last:border-0"
                              >
                                <td className="py-1 font-medium">
                                  {row.name}{' '}
                                  <span className="font-mono text-[10px] text-[var(--muted)]">
                                    {row.role}
                                  </span>
                                </td>
                                <td className="py-1 font-mono">{row.kda}</td>
                                <td className="py-1 text-right font-mono text-[var(--muted)]">
                                  {row.cs}
                                </td>
                                <td className="py-1 text-right font-mono">{row.dmg}</td>
                                <td className="py-1 text-right font-mono text-[var(--muted)]">
                                  {row.gold}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: 'var(--red)' }}
                            aria-hidden="true"
                          />
                          Red Team
                        </span>
                        <span className="font-mono text-[10px] text-[var(--muted)]">
                          4 Towers · 1 Drag · 0 Barons
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead>
                            <tr className="border-b border-[var(--divider)] text-left font-mono text-[10px] text-[var(--muted)]">
                              <th className="py-1 font-normal">Champ</th>
                              <th className="py-1 font-normal">KDA</th>
                              <th className="py-1 text-right font-normal">CS</th>
                              <th className="py-1 text-right font-normal">DMG</th>
                              <th className="py-1 text-right font-normal">Gold</th>
                            </tr>
                          </thead>
                          <tbody>
                            {SCOREBOARD_RED.map((row) => (
                              <tr
                                key={row.name}
                                className="border-b border-[var(--divider)] last:border-0"
                              >
                                <td className="py-1 font-medium">
                                  {row.name}{' '}
                                  <span className="font-mono text-[10px] text-[var(--muted)]">
                                    {row.role}
                                  </span>
                                </td>
                                <td className="py-1 font-mono">{row.kda}</td>
                                <td className="py-1 text-right font-mono text-[var(--muted)]">
                                  {row.cs}
                                </td>
                                <td className="py-1 text-right font-mono">{row.dmg}</td>
                                <td className="py-1 text-right font-mono text-[var(--muted)]">
                                  {row.gold}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
