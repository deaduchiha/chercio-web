import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

import {
  ArrowUpRightIcon,
  ChercioSymbol,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  NikzadMark,
  SunIcon,
} from '#/components/BrandIcons'
import { GITHUB_REPO_URL } from '#/lib/releases'
import { useTheme } from '#/lib/theme'

export const RIOT_LEGAL_NOTICE =
  "Chercio isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc."

export function SiteLayout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--elevated)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex items-center gap-2.5 rounded-md py-1 text-[var(--text)] no-underline"
          >
            <ChercioSymbol size={26} />
            <span className="text-[15px] font-semibold tracking-tight">Chercio</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              to="/"
              hash="features"
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              Features
            </Link>
            <Link
              to="/"
              hash="downloads"
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              Downloads
            </Link>
            <Link
              to="/compliance"
              activeProps={{ className: 'text-[var(--text)] bg-[var(--surface)]' }}
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              Fair Play
            </Link>
            <Link
              to="/privacy"
              activeProps={{ className: 'text-[var(--text)] bg-[var(--surface)]' }}
              className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              Privacy
            </Link>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              <span>GitHub</span>
              <ArrowUpRightIcon size={13} />
            </a>

            <div className="mx-1.5 h-4 w-px bg-[var(--border)]" aria-hidden="true" />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]"
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </button>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            >
              {menuOpen ? <CloseIcon size={17} /> : <MenuIcon size={17} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav
            id="mobile-nav"
            aria-label="Mobile primary"
            className="border-t border-[var(--border)] bg-[var(--elevated)] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                hash="features"
                onClick={closeMenu}
                className="rounded-md px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                Features
              </Link>
              <Link
                to="/"
                hash="downloads"
                onClick={closeMenu}
                className="rounded-md px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                Downloads
              </Link>
              <Link
                to="/compliance"
                onClick={closeMenu}
                className="rounded-md px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                Fair Play
              </Link>
              <Link
                to="/privacy"
                onClick={closeMenu}
                className="rounded-md px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                Privacy
              </Link>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                className="inline-flex items-center justify-between rounded-md px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <span>GitHub</span>
                <ArrowUpRightIcon size={14} />
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <a
              href="https://nikzad.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 text-sm text-[var(--text)] no-underline transition-opacity hover:opacity-85"
            >
              <NikzadMark size={18} />
              <span>Created by Alireza Nikzad</span>
              <span className="text-[var(--muted)]">nikzad.dev</span>
            </a>

            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--muted)] transition-colors hover:text-[var(--text)]"
              >
                <span>GitHub</span>
                <ArrowUpRightIcon size={12} />
              </a>
              <Link
                to="/privacy"
                className="text-[var(--muted)] transition-colors hover:text-[var(--text)]"
              >
                Privacy
              </Link>
              <Link
                to="/compliance"
                className="text-[var(--muted)] transition-colors hover:text-[var(--text)]"
              >
                Compliance
              </Link>
              <a
                href="/riot.txt"
                className="font-mono text-xs text-[var(--muted)] transition-colors hover:text-[var(--text)]"
              >
                riot.txt
              </a>
            </nav>
          </div>

          <div className="mt-8 border-t border-[var(--divider)] pt-6">
            <p className="max-w-4xl text-xs leading-relaxed text-[var(--muted)]">
              {RIOT_LEGAL_NOTICE}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
