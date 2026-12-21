import { useEffect, useState } from 'react'
import { Link, createFileRoute, useLoaderData } from '@tanstack/react-router'

import { AppPreview } from '#/components/AppPreview'
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  CpuIcon,
  DownloadIcon,
  LayersIcon,
  RadioIcon,
  ShieldIcon,
  TerminalIcon,
} from '#/components/BrandIcons'
import { detectPlatform } from '#/lib/os'
import type { DetectedPlatform } from '#/lib/os'
import {
  RELEASES_FALLBACK_URL,
  formatBytes,
  formatReleaseDate,
  formatShortSha256,
} from '#/lib/releases'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function CopyCommandButton({ command, label }: { command: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
      <div className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
          {label}
        </span>
        <code className="block overflow-x-auto font-mono text-xs text-[var(--text)]">
          {command}
        </code>
      </div>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${label} command`}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]"
      >
        {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}

function Sha256Chip({ hash, fileName }: { hash: string; fileName: string }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(hash)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      title={`Copy full SHA-256 for ${fileName}`}
      aria-label={`Copy SHA-256 checksum for ${fileName}`}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
    >
      <span>sha256: {formatShortSha256(hash)}</span>
      {copied ? <CheckIcon size={11} /> : <CopyIcon size={11} />}
    </button>
  )
}

function HomePage() {
  const release = useLoaderData({ from: '__root__' })
  const [platform, setPlatform] = useState<DetectedPlatform>('other')

  useEffect(() => {
    let active = true
    detectPlatform().then((detected) => {
      if (active) setPlatform(detected)
    })
    return () => {
      active = false
    }
  }, [])

  const publishedDate = formatReleaseDate(release.publishedAt)
  const hasRealRelease = !release.isFallback
  const { patch, championCount } = release

  const trustPills = [
    'Native Rust & GPUI',
    'No account required',
    'No overlays or auto-lock',
    `Patch ${patch}`,
  ]

  const features = [
    {
      icon: LayersIcon,
      title: `Draft Lab (${championCount} Champions)`,
      subtitle: 'Offline-first 5v5 draft board & composition analyzer',
      points: [
        'Blue vs. Red 5v5 draft board with 10 ban slots, undo/reset, and instant keyboard search.',
        'Real-time composition analyzer: AD/AP/Hybrid damage split, frontline, engage, peel, hard CC, waveclear, power curve, archetype detection, and gap warnings.',
        'Smart filters: Best fit, Safe blind, Need AP, Need engage, Tank shred, and My pool.',
        'Side-by-side champion comparison, comp-impact preview, gameplan summary, and ban advisor.',
      ],
    },
    {
      icon: CpuIcon,
      title: 'Match Build & Runes Optimizer',
      subtitle: `Verified against Patch ${patch} item & rune catalogs`,
      points: [
        'Both-teams-aware recommendations tailored to your exact champion, role, allies, and enemy threats.',
        'Role-accurate starters (Jungle pets, Support World Atlas, lane starters), reactive boots, core items (1–2), early component alerts, situational slots (3–5), and swaps.',
        'Includes skill order (Lv 1–3 + max order), alternate playstyle variants for flex champs, summoner spells, full rune page + stat shards, and one-click Copy build.',
      ],
    },
    {
      icon: TerminalIcon,
      title: 'Player Lookup & Match History',
      subtitle: 'Across 15 League platforms worldwide',
      points: [
        'Search any Riot ID (Name#TAG) across Europe & ME, Americas, and Asia & Pacific servers.',
        'Ranked Solo/Duo & Flex cards, role distribution, recent form, champion pool breakdown, and pinned Favorite players.',
        'Expand any match for a full 10-player scoreboard with damage leaders, KDA, CS, vision, gold, and team objectives (towers, dragons, barons).',
        'Connects directly to Draft Lab via My pool with local disk and Cloudflare edge caching to respect Riot rate limits.',
      ],
    },
    {
      icon: RadioIcon,
      title: 'Opt-In Read-Only League Client Sync',
      subtitle: 'Off by default · Settings → League Client → Live sync',
      points: [
        'Reads only the local Champ Select session (GET /lol-champ-select/v1/session) to mirror your side, role, picks, bans, and active build champion live.',
        'Strictly compliant: zero auto-pick, zero auto-ban, zero auto-lock, zero in-game overlays, and zero hidden lobby teammate or enemy scouting.',
      ],
    },
  ]

  const howItWorks = [
    {
      step: '01',
      title: 'Offline-First Engine',
      description: `All ${championCount} champions, composition rules, draft filters, and verified Patch ${patch} item and rune catalogs run natively in Rust & GPUI on your machine with zero login required.`,
    },
    {
      step: '02',
      title: 'Private Proxy Architecture',
      description:
        'Optional Player Lookup and Meta Build Sync route through a private Cloudflare Worker proxy with edge and local disk caching. The desktop binary never ships a Riot API key.',
    },
    {
      step: '03',
      title: 'Riot Policy Aligned',
      description:
        'No overlays, memory hooks, automation, or anonymized lobby scouting. Optional LCU live sync is opt-in and strictly read-only on Champ Select picks, bans, and roles.',
      link: { to: '/compliance' as const, label: 'Read Fair Play & API Compliance' },
    },
  ]

  const faqItems = [
    {
      question: 'Does Chercio auto-pick, auto-ban, or use overlays?',
      answer:
        'No. Chercio is strictly manual and read-only. It never clicks for you, never locks champions or bans, never injects into the game client, and never draws in-game overlays.',
    },
    {
      question: 'Is my Riot account login required?',
      answer: `No. Draft Lab and the bundled Patch ${patch} catalog work completely offline with zero account or login required. Player Lookup only asks for a public Riot ID (Name#TAG) when you choose to search one.`,
    },
    {
      question: 'Why does macOS Gatekeeper or Windows SmartScreen warn on first launch?',
      answer:
        'Chercio builds are currently unsigned open-source binaries, so operating systems show a standard first-launch prompt. On macOS: right-click Chercio.app → Open (or run `xattr -cr /Applications/Chercio.app` in Terminal). On Windows: click More info → Run anyway.',
      commands: [
        { label: 'macOS Terminal (optional)', cmd: 'xattr -cr /Applications/Chercio.app' },
      ],
    },
    {
      question: 'How do I verify my download?',
      answer:
        'Download SHA256SUMS.txt from the same release on GitHub and compare it with your file’s checksum using shasum on macOS or Get-FileHash in PowerShell on Windows.',
      commands: [
        { label: 'macOS', cmd: 'shasum -a 256 Chercio-*.dmg' },
        { label: 'Windows PowerShell', cmd: 'Get-FileHash -Algorithm SHA256 .\\Chercio-*.exe' },
      ],
    },
    {
      question: 'Can Chercio reveal hidden teammates in Ranked Champ Select?',
      answer:
        'Never. The optional read-only LCU sync only reads champion picks, bans, side, and role from /lol-champ-select/v1/session in memory and ignores all player identity fields.',
    },
  ]

  const primaryCta = (() => {
    if (platform === 'macos-arm64') {
      return {
        label: 'Download for macOS (Apple Silicon)',
        href: release.macosArm64Dmg.url,
        external: true,
        altLabel: 'Intel Mac? Download macOS (Intel)',
        altHref: release.macosX64Dmg.url,
      }
    }
    if (platform === 'macos-x64') {
      return {
        label: 'Download for macOS (Intel)',
        href: release.macosX64Dmg.url,
        external: true,
        altLabel: 'Apple Silicon? Download macOS (Apple Silicon)',
        altHref: release.macosArm64Dmg.url,
      }
    }
    if (platform === 'windows-x64') {
      return {
        label: 'Download for Windows (x64)',
        href: release.windowsSetup.url,
        external: true,
        altLabel: 'Prefer portable? Download .zip',
        altHref: release.windowsZip.url,
      }
    }
    return {
      label: 'Download Chercio',
      href: '#downloads',
      external: false,
      altLabel: null,
      altHref: null,
    }
  })()

  const downloadItems = [
    {
      title: 'macOS (Apple Silicon)',
      detail: 'M1 / M2 / M3 / M4 · macOS 13+',
      primary: release.macosArm64Dmg,
      secondary: { label: 'Portable .zip', asset: release.macosArm64Zip },
    },
    {
      title: 'macOS (Intel)',
      detail: 'x86_64 · macOS 13+',
      primary: release.macosX64Dmg,
      secondary: { label: 'Portable .zip', asset: release.macosX64Zip },
    },
    {
      title: 'Windows (x64 Installer)',
      detail: 'Windows 10 / 11 · Setup executable',
      primary: release.windowsSetup,
      secondary: null,
    },
    {
      title: 'Windows (x64 Portable)',
      detail: 'Windows 10 / 11 · No install required',
      primary: release.windowsZip,
      secondary: null,
    },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--brand-spark)' }}
              aria-hidden="true"
            />
            <span>Patch {patch} · Open Source Desktop App</span>
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            Draft smarter. Stay offline-first.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            A lightweight native desktop companion for League of Legends drafting, team-aware
            builds &amp; runes, and clean player lookup — built in Rust &amp; GPUI.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={primaryCta.href}
              {...(primaryCta.external ? { rel: 'noopener noreferrer' } : {})}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-fill)] px-5 py-3 text-sm font-semibold text-[var(--accent-text)] no-underline transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
            >
              <DownloadIcon size={16} />
              <span>{primaryCta.label}</span>
            </a>
            <a
              href="#downloads"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--text)] no-underline transition-colors hover:bg-[var(--surface-hover)] sm:w-auto"
            >
              <span>All downloads &amp; releases</span>
            </a>
          </div>

          <div className="mt-3 flex flex-col items-center gap-1 text-xs text-[var(--muted)]">
            {primaryCta.altLabel && primaryCta.altHref ? (
              <a
                href={primaryCta.altHref}
                rel="noopener noreferrer"
                className="underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--text)]"
              >
                {primaryCta.altLabel}
              </a>
            ) : null}
            {hasRealRelease ? (
              <p className="font-mono text-[11px]">
                Latest release: {release.version}
                {publishedDate ? ` · Released ${publishedDate}` : ''}
              </p>
            ) : (
              <p className="text-[11px]">
                macOS (Apple Silicon &amp; Intel) · Windows (x64) ·{' '}
                <a
                  href={RELEASES_FALLBACK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--text)]"
                >
                  GitHub Releases
                </a>
              </p>
            )}
          </div>

          <ul
            aria-label="Key product guarantees"
            className="mt-7 flex flex-wrap items-center justify-center gap-2"
          >
            {trustPills.map((pill) => (
              <li
                key={pill}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--muted)]"
              >
                {pill}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 sm:mt-14">
          <AppPreview patch={patch} championCount={championCount} />
        </div>
      </section>

      {/* 4-Pillar Features */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="border-t border-[var(--divider)] bg-[var(--bg)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              Core Pillars
            </p>
            <h2
              id="features-heading"
              className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Built for fast champion select prep and clean post-match review.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Everything you need on one native desktop canvas — fast offline drafting,
              both-teams-aware builds, respectful player lookup, and strictly read-only client sync.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.title}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]">
                      <Icon size={17} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold tracking-tight text-[var(--text)]">
                        {feature.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">{feature.subtitle}</p>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--muted)]">
                    {feature.points.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Trust Strip */}
      <section
        aria-labelledby="architecture-heading"
        className="border-t border-[var(--divider)] bg-[var(--surface)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                Architecture &amp; Trust
              </p>
              <h2
                id="architecture-heading"
                className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Transparent by design.
              </h2>
            </div>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
            >
              <span>Read Privacy Policy</span>
              <ArrowUpRightIcon size={14} />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5"
              >
                <span className="font-mono text-xs text-[var(--muted)]">{item.step}</span>
                <h3 className="mt-2 text-base font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {item.description}
                </p>
                {item.link ? (
                  <Link
                    to={item.link.to}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--text)]"
                  >
                    <span>{item.link.label}</span>
                    <ArrowUpRightIcon size={12} />
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Download Matrix */}
      <section
        id="downloads"
        aria-labelledby="downloads-heading"
        className="border-t border-[var(--divider)] bg-[var(--bg)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                Downloads
              </p>
              <h2
                id="downloads-heading"
                className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Get Chercio for macOS or Windows.
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {hasRealRelease ? (
                  <>
                    Latest published release:{' '}
                    <span className="font-mono text-[var(--text)]">{release.version}</span>
                    {publishedDate ? ` · ${publishedDate}` : ''}
                  </>
                ) : (
                  'Binary assets link directly to the latest published release on GitHub.'
                )}
              </p>
            </div>
            <a
              href={release.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--text)]"
            >
              <span>View all releases on GitHub</span>
              <ArrowUpRightIcon size={14} />
            </a>
          </div>

          <div className="mt-8 grid gap-3">
            {downloadItems.map((item) => {
              const sizeLabel = formatBytes(item.primary.sizeBytes)
              return (
                <div
                  key={item.title}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text)] sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">{item.detail}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="truncate font-mono text-xs text-[var(--muted)]">
                        {item.primary.name}
                        {sizeLabel ? ` · ${sizeLabel}` : ''}
                      </p>
                      {item.primary.sha256 ? (
                        <Sha256Chip hash={item.primary.sha256} fileName={item.primary.name} />
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.secondary ? (
                      <a
                        href={item.secondary.asset.url}
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--text)] no-underline transition-colors hover:bg-[var(--surface-hover)]"
                      >
                        <span>{item.secondary.label}</span>
                      </a>
                    ) : null}
                    <a
                      href={item.primary.url}
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-fill)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] no-underline transition-colors hover:bg-[var(--accent-hover)]"
                    >
                      <DownloadIcon size={14} />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Checksum Verification */}
          <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <ShieldIcon size={18} className="mt-0.5 shrink-0 text-[var(--text)]" />
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    SHA-256 Checksum Verification
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Compare your downloaded archive against the published release manifest.
                  </p>
                </div>
              </div>
              <a
                href={release.checksums.url}
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] no-underline transition-colors hover:bg-[var(--surface-hover)]"
              >
                <span>SHA256SUMS.txt</span>
                <ArrowUpRightIcon size={12} />
              </a>
            </div>
            <div className="mt-4 grid gap-2.5 md:grid-cols-2">
              <CopyCommandButton label="macOS" command="shasum -a 256 Chercio-*.dmg" />
              <CopyCommandButton
                label="Windows PowerShell"
                command="Get-FileHash -Algorithm SHA256 .\Chercio-*.exe"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[var(--divider)] bg-[var(--bg)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">FAQ</p>
          <h2
            id="faq-heading"
            className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Common questions.
          </h2>

          <div className="mt-8 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {faqItems.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]">
                  <span>{item.question}</span>
                  <ChevronDownIcon
                    size={16}
                    className="faq-chevron shrink-0 text-[var(--muted)]"
                  />
                </summary>
                <div className="px-5 pb-5 text-sm leading-relaxed text-[var(--muted)]">
                  <p>{item.answer}</p>
                  {item.commands ? (
                    <div className="mt-3 space-y-2">
                      {item.commands.map((entry) => (
                        <CopyCommandButton
                          key={entry.cmd}
                          label={entry.label}
                          command={entry.cmd}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
