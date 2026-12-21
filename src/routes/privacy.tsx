import { Link, createFileRoute, useLoaderData } from '@tanstack/react-router'

import { ArrowUpRightIcon } from '#/components/BrandIcons'

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy Policy — Chercio' },
      {
        name: 'description',
        content:
          'Privacy Policy for Chercio: zero accounts, zero tracking, zero cookies, local-only storage in ~/.chercio/, and opt-in read-only League Client sync.',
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
            <code className="text-[var(--text)]">chercio-theme</code>), and{' '}
            <code className="text-[var(--text)]">sessionStorage</code> briefly caches the public
            GitHub Releases API response to avoid hitting anonymous rate limits.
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
                App preferences (theme, default server platform, optional proxy URL, and the
                opt-in League Client live sync toggle).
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
            Optional League Client (LCU) Sync
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            League Client live sync is <strong className="font-medium text-[var(--text)]">off by default</strong>.
            If you explicitly opt in under{' '}
            <code className="text-[var(--text)]">Settings → League Client → Live sync</code>:
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                Chercio connects only to your local machine at{' '}
                <code className="text-[var(--text)]">127.0.0.1</code> and reads{' '}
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
                It never reads or stores summoner names, PUUIDs, Riot IDs, chat logs, or lockfile
                passwords.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                It never transmits any League Client session data to any external server.
              </span>
            </li>
          </ul>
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
