import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { SiteLayout } from '#/components/SiteLayout'
import { getLatestRelease } from '#/lib/release-server'
import { THEME_INIT_SCRIPT, ThemeProvider } from '#/lib/theme'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  loader: () => getLatestRelease(),
  staleTime: 5 * 60 * 1000,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Chercio — League of Legends draft companion' },
      {
        name: 'description',
        content:
          'Practice League of Legends drafts offline, score your champion pool live and import matchup-adapted builds, runes and spells into League in one click on macOS and Windows.',
      },
      { name: 'theme-color', content: '#14161A' },
      { property: 'og:title', content: 'Chercio — League of Legends draft companion' },
      {
        property: 'og:description',
        content:
          'Practice League of Legends drafts offline, score your champion pool live and import matchup-adapted builds, runes and spells into League in one click on macOS and Windows.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://chercio.nikzad.dev' },
      { property: 'og:image', content: 'https://chercio.nikzad.dev/chercio-app-icon-512.png' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Chercio — League of Legends draft companion' },
      {
        name: 'twitter:description',
        content:
          'Practice League of Legends drafts offline, score your champion pool live and import matchup-adapted builds, runes and spells into League in one click on macOS and Windows.',
      },
    ],
    links: [
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <SiteLayout>{children}</SiteLayout>
        </ThemeProvider>
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
