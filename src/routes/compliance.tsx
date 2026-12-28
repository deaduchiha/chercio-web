import { Link, createFileRoute } from '@tanstack/react-router'

import { RIOT_LEGAL_NOTICE } from '#/components/SiteLayout'

export const Route = createFileRoute('/compliance')({
  head: () => ({
    meta: [
      { title: 'Riot Games API & Fair Play Compliance — Chercio' },
      {
        name: 'description',
        content:
          'Riot Games API usage, caching architecture, read-only LCU policy alignment, and fair play guarantees for Chercio.',
      },
    ],
  }),
  component: CompliancePage,
})

const RIOT_APIS = [
  {
    name: 'ACCOUNT-V1',
    usage: 'Resolves a user-searched Riot ID (Name#TAG) to its PUUID.',
  },
  {
    name: 'SUMMONER-V4',
    usage: 'Fetches summoner level and profile icon ID for Player Lookup.',
  },
  {
    name: 'LEAGUE-V4',
    usage:
      'Retrieves ranked Solo/Duo & Flex entries by PUUID and samples the Challenger league list for aggregate core build reference.',
  },
  {
    name: 'MATCH-V5',
    usage:
      'Fetches match ID lists and completed match details (cached immutably after completion) for match history breakdowns and aggregate builds.',
  },
  {
    name: 'Data Dragon',
    usage:
      'Provides static champion, item, rune, and profile icon assets, cached locally on the user’s device.',
  },
]

const NEVER_DOES = [
  'No client hooks, DLL injection, or game memory reading.',
  'No in-game overlays or real-time gameplay assistance.',
  'No automated picks, bans, locks, or queue acceptance.',
  'No hidden or anonymized lobby teammate/enemy scouting.',
  'No MMR estimation or fabricated win-rate uplift claims.',
  'No monetization, paywalls, gambling, or betting features.',
]

function CompliancePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
        Compliance &amp; Fair Play
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
        Riot Games API &amp; Fair Play Compliance
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
        Chercio is a personal match review and champion select preparation tool designed to align
        strictly with Riot Games developer policies and competitive integrity standards.
      </p>

      <div className="mt-10 space-y-8 border-t border-[var(--divider)] pt-8">
        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">Riot APIs &amp; Static Assets Used</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            When online features are enabled, Chercio uses only the following Riot API endpoints
            and official static assets:
          </p>
          <div className="mt-4 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {RIOT_APIS.map((api) => (
              <div
                key={api.name}
                className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <code className="w-32 shrink-0 font-mono text-xs font-semibold text-[var(--text)]">
                  {api.name}
                </code>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{api.usage}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">What Chercio Never Does</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--muted)]">
            {NEVER_DOES.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">
            Caching Strategy &amp; Proxy Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            All Riot API requests are routed exclusively through a private server-side Cloudflare
            Worker proxy so that a Riot API key is never shipped in the desktop binary. To minimize
            API traffic and stay well within rate limits:
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                <strong className="font-medium text-[var(--text)]">Immutable match caching:</strong>{' '}
                Completed match payloads from <code className="text-[var(--text)]">MATCH-V5</code>{' '}
                are cached immutably on both the Cloudflare edge and local disk.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                <strong className="font-medium text-[var(--text)]">6-hour shared meta-builds cache:</strong>{' '}
                Aggregate high-elo core item build references refresh on a 6-hour edge cache and
                filter out remakes.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]"
                aria-hidden="true"
              />
              <span>
                <strong className="font-medium text-[var(--text)]">Local icon caching:</strong>{' '}
                Champion, item, rune, and profile icons from Data Dragon are cached locally under{' '}
                <code className="text-[var(--text)]">~/.chercio/</code>.
              </span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">
            Read-Only League Client Sync &amp; Manual Import
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            When League of Legends is open, Chercio automatically reads only{' '}
            <code className="text-[var(--text)]">GET /lol-gameflow/v1/gameflow-phase</code> and{' '}
            <code className="text-[var(--text)]">GET /lol-champ-select/v1/session</code> on{' '}
            <code className="text-[var(--text)]">127.0.0.1</code> to mirror champion picks, bans,
            side, and role in memory. All player identity fields are ignored, and no session data is
            transmitted off your device.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            One-click <strong className="font-medium text-[var(--text)]">Import to LoL</strong>{' '}
            runs only when you explicitly click it and writes your chosen configuration to{' '}
            <code className="text-[var(--text)]">/lol-perks/v1/pages</code> (rune page),{' '}
            <code className="text-[var(--text)]">/lol-item-sets/v1/item-sets/&#123;summonerId&#125;/sets</code>{' '}
            (item set), and{' '}
            <code className="text-[var(--text)]">/lol-champ-select/v1/session/my-selection</code>{' '}
            (Champ Select summoner spells). Chercio never auto-picks, auto-bans, or auto-locks.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text)]">Verification Token</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Riot Developer Portal ownership verification is served as plain text at{' '}
            <a
              href="/riot.txt"
              className="font-mono text-xs text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--text)]"
            >
              /riot.txt
            </a>
            .
          </p>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            Legal Notice
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">{RIOT_LEGAL_NOTICE}</p>
        </section>

        <div className="border-t border-[var(--divider)] pt-6">
          <Link
            to="/privacy"
            className="text-sm text-[var(--muted)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--text)]"
          >
            View Privacy Policy →
          </Link>
        </div>
      </div>
    </div>
  )
}
