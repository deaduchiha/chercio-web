import { Link, createFileRoute, useLoaderData } from '@tanstack/react-router'

import { ArrowUpRightIcon } from '#/components/BrandIcons'

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy Policy — Chercio' },
      {
        name: 'description',
        content:
          'Privacy Policy for Chercio: zero accounts, zero tracking, zero cookies, local-only storage in ~/.chercio/, and read-only League Client sync.',
      },
    ],
  }),
  component: PrivacyPage,
})

function PrivacyPage() {
  const { patch } = useLoaderData({ from: '__root__' })

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">Privacy</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
        Chercio is built to stay offline-first and collect as little data as possible. This page
        describes how the Chercio desktop app and this website handle your information.
      </p>

      <div className="mt-10 space-y-8 border-t border-[var(--divider)] pt-8">
        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">
            No accounts, tracking, ads, or analytics cookies
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Neither the Chercio website nor the desktop application uses user accounts, advertising
            networks, third-party trackers, telemetry beacons, or analytics cookies. On this website,
            your browser&apos;s <code className="text-[var(--text)]">localStorage</code> stores
            only your light/dark theme preference (
            <code className="text-[var(--text)]">chercio-theme</code>). Release metadata is
            fetched server-side and cached briefly at the edge.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">
            Local storage on your device (<code className="font-mono">~/.chercio/</code>)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            All desktop app data stays locally on your computer inside{' '}
            <code className="text-[var(--text)]">~/.chercio/</code>:
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                App preferences (theme, font size, default server platform, and optional proxy
                URL).
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>Pinned favorite Riot IDs and your Draft Lab champion pool keys.</span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                Locally cached match details and Data Dragon champion, item, rune, and profile
                icons to keep lookups fast and reduce Riot API requests.
              </span>
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            You can clear all stored app data at any time by deleting the{' '}
            <code className="text-[var(--text)]">~/.chercio/</code> directory.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">Optional Riot API Proxy</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            When you manually use Player Lookup or Meta Build Sync, requests go through the
            user-configured Cloudflare Worker proxy. The desktop application never ships a Riot API
            key. The Draft Lab and bundled Patch {patch} item and rune catalogs operate completely
            offline without contacting any proxy server.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">
            Read-Only League Client (LCU) Sync &amp; Manual Import
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Chercio automatically watches locally for League of Legends when open and connects only
            to your local machine at <code className="text-[var(--text)]">127.0.0.1</code>:
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                Read-only background sync calls{' '}
                <code className="text-[var(--text)]">GET /lol-gameflow/v1/gameflow-phase</code>{' '}
                and{' '}
                <code className="text-[var(--text)]">GET /lol-champ-select/v1/session</code> in
                memory.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                It never reads or stores teammate/opponent summoner names, PUUIDs, Riot IDs, chat
                logs, or lockfile passwords, and never transmits LCU data to any external server.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                When you explicitly click <strong className="font-medium text-[var(--text)]">Import to LoL</strong>,
                Chercio writes only your selected rune page, item set, or Champ Select summoner
                spells to your local League Client.
              </span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">Automatic Update Checks</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            On launch, the desktop app checks public GitHub Releases (
            <code className="text-[var(--text)]">release-manifest.json</code>) to notify you of
            newer versions. When you choose to update, Chercio downloads the matching installer
            directly from GitHub and verifies its SHA-256 checksum locally before installing.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">Contact</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Questions about privacy or data handling can be directed to Alireza Nikzad via{' '}
            <a
              href="https://nikzad.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--text)]"
            >
              <span>nikzad.dev</span>
              <ArrowUpRightIcon size={12} />
            </a>
            .
          </p>
        </section>

        <div className="border-t border-[var(--divider)] pt-6">
          <Link
            to="/compliance"
            className="text-sm text-[var(--muted)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--text)]"
          >
            View Riot Games API &amp; Fair Play Compliance →
          </Link>
        </div>
      </div>
    </div>
  )
}
