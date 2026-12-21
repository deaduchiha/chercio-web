import { createServerFn } from '@tanstack/react-start'

import {
  RELEASES_API_URL,
  RELEASE_MANIFEST_URL,
  createFallbackRelease,
  parseGitHubRelease,
  parseReleaseManifest,
} from '#/lib/releases'
import type { LatestRelease } from '#/lib/releases'

const CACHE_TTL_SECONDS = 300
const CACHE_TTL_MS = CACHE_TTL_SECONDS * 1000
const EDGE_CACHE_KEY_URL = 'https://chercio-internal.cache/latest-release/v1'
const FETCH_TIMEOUT_MS = 4000

interface MemoryCacheEntry {
  data: LatestRelease
  expiresAt: number
}

let memoryCache: MemoryCacheEntry | null = null

function getEdgeCache(): Cache | null {
  try {
    if (typeof caches !== 'undefined' && 'default' in caches) {
      return (caches as unknown as { default: Cache }).default
    }
  } catch {
    // Edge cache unavailable outside Cloudflare Workers runtime
  }
  return null
}

function getOptionalGitHubToken(): string | null {
  try {
    const token = process?.env?.GITHUB_TOKEN
    return typeof token === 'string' && token.trim().length > 0 ? token.trim() : null
  } catch {
    return null
  }
}

async function readEdgeCache(): Promise<LatestRelease | null> {
  const edgeCache = getEdgeCache()
  if (!edgeCache) return null
  try {
    const cached = await edgeCache.match(new Request(EDGE_CACHE_KEY_URL))
    if (!cached || !cached.ok) return null
    const parsed = (await cached.json()) as LatestRelease
    if (!parsed || typeof parsed.version !== 'string' || parsed.isFallback) return null
    return parsed
  } catch {
    return null
  }
}

async function writeEdgeCache(release: LatestRelease): Promise<void> {
  if (release.isFallback) return
  const edgeCache = getEdgeCache()
  if (!edgeCache) return
  try {
    const response = new Response(JSON.stringify(release), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
      },
    })
    await edgeCache.put(new Request(EDGE_CACHE_KEY_URL), response)
  } catch {
    // Ignore cache write errors
  }
}

async function fetchFromManifest(): Promise<LatestRelease | null> {
  try {
    const res = await fetch(RELEASE_MANIFEST_URL, {
      redirect: 'follow',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'chercio-web',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (!res.ok) return null
    const json: unknown = await res.json()
    return parseReleaseManifest(json)
  } catch {
    return null
  }
}

async function fetchFromGitHubApi(): Promise<LatestRelease | null> {
  try {
    const token = getOptionalGitHubToken()
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'chercio-web',
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const res = await fetch(RELEASES_API_URL, {
      headers,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (!res.ok) return null
    const json: unknown = await res.json()
    return parseGitHubRelease(json)
  } catch {
    return null
  }
}

async function resolveLatestRelease(): Promise<LatestRelease> {
  const now = Date.now()
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.data
  }

  const edgeHit = await readEdgeCache()
  if (edgeHit) {
    memoryCache = { data: edgeHit, expiresAt: now + CACHE_TTL_MS }
    return edgeHit
  }

  const manifestRelease = await fetchFromManifest()
  if (manifestRelease) {
    memoryCache = { data: manifestRelease, expiresAt: now + CACHE_TTL_MS }
    await writeEdgeCache(manifestRelease)
    return manifestRelease
  }

  const apiRelease = await fetchFromGitHubApi()
  if (apiRelease) {
    memoryCache = { data: apiRelease, expiresAt: now + CACHE_TTL_MS }
    await writeEdgeCache(apiRelease)
    return apiRelease
  }

  if (memoryCache) {
    return memoryCache.data
  }

  return createFallbackRelease()
}

export const getLatestRelease = createServerFn({ method: 'GET' }).handler(
  async (): Promise<LatestRelease> => resolveLatestRelease(),
)
