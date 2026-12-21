export const GITHUB_REPO_URL = 'https://github.com/deaduchiha/chercio'
export const RELEASES_FALLBACK_URL = 'https://github.com/deaduchiha/chercio/releases/latest'
export const RELEASES_API_URL = 'https://api.github.com/repos/deaduchiha/chercio/releases/latest'

const CACHE_KEY = 'chercio-latest-release'
const CACHE_TTL_MS = 5 * 60 * 1000

export interface ReleaseAssetInfo {
  url: string
  name: string
  sizeBytes: number | null
}

export interface LatestRelease {
  version: string
  publishedAt: string | null
  releaseUrl: string
  macosArm64Dmg: ReleaseAssetInfo
  macosArm64Zip: ReleaseAssetInfo
  macosX64Dmg: ReleaseAssetInfo
  macosX64Zip: ReleaseAssetInfo
  windowsSetup: ReleaseAssetInfo
  windowsZip: ReleaseAssetInfo
  checksums: ReleaseAssetInfo
  isFallback: boolean
}

interface GitHubAsset {
  name?: unknown
  browser_download_url?: unknown
  size?: unknown
}

interface GitHubReleaseResponse {
  tag_name?: unknown
  published_at?: unknown
  html_url?: unknown
  assets?: unknown
}

interface CachedReleasePayload {
  timestamp: number
  data: LatestRelease
}

function fallbackAsset(name: string): ReleaseAssetInfo {
  return {
    url: RELEASES_FALLBACK_URL,
    name,
    sizeBytes: null,
  }
}

export function createFallbackRelease(): LatestRelease {
  return {
    version: 'latest',
    publishedAt: null,
    releaseUrl: RELEASES_FALLBACK_URL,
    macosArm64Dmg: fallbackAsset('Chercio-<ver>-macos-arm64.dmg'),
    macosArm64Zip: fallbackAsset('Chercio-<ver>-macos-arm64.zip'),
    macosX64Dmg: fallbackAsset('Chercio-<ver>-macos-x64.dmg'),
    macosX64Zip: fallbackAsset('Chercio-<ver>-macos-x64.zip'),
    windowsSetup: fallbackAsset('Chercio-<ver>-windows-x64-setup.exe'),
    windowsZip: fallbackAsset('Chercio-<ver>-windows-x64.zip'),
    checksums: fallbackAsset('SHA256SUMS.txt'),
    isFallback: true,
  }
}

function readCachedRelease(): LatestRelease | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedReleasePayload
    if (!parsed || typeof parsed.timestamp !== 'number' || !parsed.data) return null
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null
    return parsed.data
  } catch {
    return null
  }
}

function writeCachedRelease(data: LatestRelease): void {
  if (typeof window === 'undefined') return
  try {
    const payload: CachedReleasePayload = {
      timestamp: Date.now(),
      data,
    }
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage errors
  }
}

function findAsset(assets: GitHubAsset[], pattern: RegExp, fallbackName: string): ReleaseAssetInfo {
  const match = assets.find((asset) => typeof asset.name === 'string' && pattern.test(asset.name))
  if (match && typeof match.name === 'string' && typeof match.browser_download_url === 'string') {
    return {
      url: match.browser_download_url,
      name: match.name,
      sizeBytes: typeof match.size === 'number' ? match.size : null,
    }
  }
  return fallbackAsset(fallbackName)
}

export async function loadLatestRelease(signal?: AbortSignal): Promise<LatestRelease> {
  const cached = readCachedRelease()
  if (cached) return cached

  try {
    const res = await fetch(RELEASES_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      signal,
    })
    if (!res.ok) {
      return createFallbackRelease()
    }

    const data = (await res.json()) as GitHubReleaseResponse
    const assets = Array.isArray(data.assets) ? (data.assets as GitHubAsset[]) : []
    const version = typeof data.tag_name === 'string' && data.tag_name.trim() ? data.tag_name : 'latest'
    const publishedAt = typeof data.published_at === 'string' ? data.published_at : null
    const releaseUrl = typeof data.html_url === 'string' ? data.html_url : RELEASES_FALLBACK_URL
    const verLabel = version.replace(/^v/i, '')

    const release: LatestRelease = {
      version,
      publishedAt,
      releaseUrl,
      macosArm64Dmg: findAsset(assets, /-macos-arm64\.dmg$/i, `Chercio-${verLabel}-macos-arm64.dmg`),
      macosArm64Zip: findAsset(assets, /-macos-arm64\.zip$/i, `Chercio-${verLabel}-macos-arm64.zip`),
      macosX64Dmg: findAsset(assets, /-macos-x64\.dmg$/i, `Chercio-${verLabel}-macos-x64.dmg`),
      macosX64Zip: findAsset(assets, /-macos-x64\.zip$/i, `Chercio-${verLabel}-macos-x64.zip`),
      windowsSetup: findAsset(assets, /-windows-x64-setup\.exe$/i, `Chercio-${verLabel}-windows-x64-setup.exe`),
      windowsZip: findAsset(assets, /-windows-x64\.zip$/i, `Chercio-${verLabel}-windows-x64.zip`),
      checksums: findAsset(assets, /^SHA256SUMS\.txt$/i, 'SHA256SUMS.txt'),
      isFallback: false,
    }

    writeCachedRelease(release)
    return release
  } catch {
    return createFallbackRelease()
  }
}

export function formatBytes(bytes: number | null): string | null {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) return null
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

export function formatReleaseDate(iso: string | null): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}
