import { useEffect, useState } from 'react'
import { createFileRoute, useLoaderData } from '@tanstack/react-router'

import { AppPreview } from '#/components/AppPreview'
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  ShieldIcon,
} from '#/components/BrandIcons'
import { detectPlatform } from '#/lib/os'
import type { DetectedPlatform } from '#/lib/os'
import { formatBytes, formatReleaseDate, formatShortSha256 } from '#/lib/releases'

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

  const faqItems = [
    {
      question: 'Does Chercio auto-pick, auto-ban, or use overlays?',
      answer:
        'No. Chercio never auto-picks, auto-bans, auto-locks, injects into the game, or draws in-game overlays. Its background League Client sync is strictly read-only, and importing runes, item sets, or summoner spells only runs when you click Import to LoL.',
    },
    {
      question: 'Is my Riot account login required?',
      answer: `No. Draft Lab and the bundled Patch ${patch} catalog work completely offline with zero account or login required. Once you configure the lookup proxy, you can search by public Riot ID (Name#TAG).`,
    },
    {
      question: 'What works offline?',
      answer: `Draft Lab, Champion Pool, and matchup-adapted builds, runes & summoner spells all work offline using bundled Patch ${patch} data. Player Lookup (via your configured proxy) and in-app update checks require internet access.`,
    },
    {
      question: 'What does a draft score mean?',
      answer:
        'It measures how well a pick fits your draft based on team composition, counters, synergy and the meta. A score of 73 does not mean a 73% chance of winning.',
    },
    {
      question: 'How do updates work?',
      answer:
        'Chercio checks for new releases on launch, downloads the matching macOS or Windows build, verifies its SHA-256 checksum, and lets you update and restart in one click.',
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
        'Never. The always-on local League Client sync only reads champion picks, bans, side and role from /lol-champ-select/v1/session in memory and ignores all player identity fields.',
    },
  ]

  const primaryCta = (() => {
    if (hasRealRelease && platform === 'macos-arm64') {
      return {
        label: 'Download for macOS',
        architecture: 'Apple Silicon',
        href: release.macosArm64Dmg.url,
        external: true,
      }
    }
    if (hasRealRelease && platform === 'macos-x64') {
      return {
        label: 'Download for macOS',
        architecture: 'Intel',
        href: release.macosX64Dmg.url,
        external: true,
      }
    }
    if (hasRealRelease && platform === 'windows-x64') {
      return {
        label: 'Download for Windows',
        architecture: 'x64',
        href: release.windowsSetup.url,
        external: true,
      }
    }
    return {
      label: 'Download Chercio',
      href: '#downloads',
      external: false,
    }
  })()

  const downloadItems = [
    {
      title: 'macOS (Apple Silicon)',
      detail: 'Apple M series · macOS 13+',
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
      <div className="intro">
        <div className="waves" aria-hidden="true" />
        <section className="pitch">
          <a className="patch" href={release.releaseUrl}>
            <i /> Patch {patch} <span>·</span> {championCount} champions <ArrowUpRightIcon />
          </a>
          <h1>
            Find your <em>next pick.</em>
          </h1>
          <p>
            Practice League of Legends drafts offline, score your champion pool live and import
            matchup-adapted builds, runes and spells into League in one click.
          </p>
          <div className="actions">
            <a href={primaryCta.href}>
              <DownloadIcon size={18} />
              {primaryCta.label}
            </a>
            {primaryCta.external ? (
              <a href="#downloads">
                All downloads <ChevronDownIcon />
              </a>
            ) : (
              <a href="#features">
                Explore the app <ChevronDownIcon />
              </a>
            )}
          </div>
          <small>
            {primaryCta.external ? primaryCta.architecture : 'macOS & Windows'} · Free and open
            source
          </small>
        </section>
        <AppPreview />
      </div>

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
                  'Choose the installer for your operating system under Assets on GitHub.'
                )}
              </p>
            </div>
            <a
              href={release.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--text)]"
            >
              <span>View release on GitHub</span>
              <ArrowUpRightIcon size={14} />
            </a>
          </div>

          {hasRealRelease && (
            <>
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
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary-fill)] px-4 py-2 text-xs font-semibold text-[var(--primary-text)] no-underline transition-colors hover:bg-[var(--primary-hover)]"
                        >
                          <DownloadIcon size={14} />
                          <span>Download</span>
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Auto-Update Note */}
              <p className="mt-4 text-xs text-[var(--muted)]">
                Once installed, Chercio checks for updates on launch, verifies SHA-256 checksums,
                and updates &amp; restarts in one click on macOS and Windows.
              </p>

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
            </>
          )}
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
          <h2 id="faq-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Common questions.
          </h2>

          <div className="mt-8 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {faqItems.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]">
                  <span>{item.question}</span>
                  <ChevronDownIcon size={16} className="faq-chevron shrink-0 text-[var(--muted)]" />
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
