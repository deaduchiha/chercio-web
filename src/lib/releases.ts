export const GITHUB_REPO = 'deaduchiha/chercio'
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`
export const RELEASES_FALLBACK_URL = `${GITHUB_REPO_URL}/releases/latest`
export const RELEASE_MANIFEST_URL = `${GITHUB_REPO_URL}/releases/latest/download/release-manifest.json`
export const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`

export const DEFAULT_PATCH = '16.24.1'
export const DEFAULT_CHAMPION_COUNT = 173

export type ReleaseSource = 'manifest' | 'github-api' | 'fallback'

export interface ReleaseAssetInfo {
  name: string
  url: string
  sizeBytes: number | null
  sha256: string | null
}

export interface LatestRelease {
  version: string
  publishedAt: string | null
  patch: string
  championCount: number
  releaseUrl: string
  macosArm64Dmg: ReleaseAssetInfo
  macosArm64Zip: ReleaseAssetInfo
  macosX64Dmg: ReleaseAssetInfo
  macosX64Zip: ReleaseAssetInfo
  windowsSetup: ReleaseAssetInfo
  windowsZip: ReleaseAssetInfo
  checksums: ReleaseAssetInfo
  source: ReleaseSource
  isFallback: boolean
}

const SHA256_DIGEST_RE = /^sha256:([a-f0-9]{64})$/i
const SHA256_HEX_RE = /^[a-f0-9]{64}$/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function asPositiveNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
}

function asSha256(value: unknown): string | null {
  const str = asNonEmptyString(value)
  if (!str) return null
  if (SHA256_HEX_RE.test(str)) return str.toLowerCase()
  const digestMatch = SHA256_DIGEST_RE.exec(str)
  return digestMatch ? digestMatch[1].toLowerCase() : null
}

function fallbackAsset(name: string): ReleaseAssetInfo {
  return {
    name,
    url: RELEASES_FALLBACK_URL,
    sizeBytes: null,
    sha256: null,
  }
}

export function createFallbackRelease(): LatestRelease {
  return {
    version: 'latest',
    publishedAt: null,
    patch: DEFAULT_PATCH,
    championCount: DEFAULT_CHAMPION_COUNT,
    releaseUrl: RELEASES_FALLBACK_URL,
    macosArm64Dmg: fallbackAsset('Chercio-<ver>-macos-arm64.dmg'),
    macosArm64Zip: fallbackAsset('Chercio-<ver>-macos-arm64.zip'),
    macosX64Dmg: fallbackAsset('Chercio-<ver>-macos-x64.dmg'),
    macosX64Zip: fallbackAsset('Chercio-<ver>-macos-x64.zip'),
    windowsSetup: fallbackAsset('Chercio-<ver>-windows-x64-setup.exe'),
    windowsZip: fallbackAsset('Chercio-<ver>-windows-x64.zip'),
    checksums: fallbackAsset('SHA256SUMS.txt'),
    source: 'fallback',
    isFallback: true,
  }
}

function parseManifestAsset(raw: unknown, fallbackName: string): ReleaseAssetInfo {
  if (!isRecord(raw)) return fallbackAsset(fallbackName)
  const name = asNonEmptyString(raw.name)
  const url = asNonEmptyString(raw.url)
  if (!name || !url) return fallbackAsset(fallbackName)
  return {
    name,
    url,
    sizeBytes: asPositiveNumber(raw.size),
    sha256: asSha256(raw.sha256),
  }
}

export function parseReleaseManifest(raw: unknown): LatestRelease | null {
  if (!isRecord(raw) || raw.schema !== 1) return null
  if (!isRecord(raw.assets)) return null

  const version = asNonEmptyString(raw.tag) ?? asNonEmptyString(raw.version)
  if (!version) return null

  const verLabel = version.replace(/^v/i, '')
  const publishedAt = asNonEmptyString(raw.publishedAt)
  const patch = asNonEmptyString(raw.patch) ?? DEFAULT_PATCH
  const championCountRaw = raw.championCount
  const championCount =
    typeof championCountRaw === 'number' && Number.isInteger(championCountRaw) && championCountRaw > 0
      ? championCountRaw
      : DEFAULT_CHAMPION_COUNT
  const releaseUrl = asNonEmptyString(raw.releaseUrl) ?? RELEASES_FALLBACK_URL
  const assets = raw.assets

  return {
    version,
    publishedAt,
    patch,
    championCount,
    releaseUrl,
    macosArm64Dmg: parseManifestAsset(assets.macosArm64Dmg, `Chercio-${verLabel}-macos-arm64.dmg`),
    macosArm64Zip: parseManifestAsset(assets.macosArm64Zip, `Chercio-${verLabel}-macos-arm64.zip`),
    macosX64Dmg: parseManifestAsset(assets.macosX64Dmg, `Chercio-${verLabel}-macos-x64.dmg`),
    macosX64Zip: parseManifestAsset(assets.macosX64Zip, `Chercio-${verLabel}-macos-x64.zip`),
    windowsSetup: parseManifestAsset(assets.windowsSetup, `Chercio-${verLabel}-windows-x64-setup.exe`),
    windowsZip: parseManifestAsset(assets.windowsZip, `Chercio-${verLabel}-windows-x64.zip`),
    checksums: parseManifestAsset(assets.checksums, 'SHA256SUMS.txt'),
    source: 'manifest',
    isFallback: false,
  }
}

function findGitHubAsset(
  assets: unknown[],
  pattern: RegExp,
  fallbackName: string,
): ReleaseAssetInfo {
  for (const candidate of assets) {
    if (!isRecord(candidate)) continue
    const name = asNonEmptyString(candidate.name)
    const url = asNonEmptyString(candidate.browser_download_url)
    if (!name || !url || !pattern.test(name)) continue
    return {
      name,
      url,
      sizeBytes: asPositiveNumber(candidate.size),
      sha256: asSha256(candidate.digest),
    }
  }
  return fallbackAsset(fallbackName)
}

export function parseGitHubRelease(raw: unknown): LatestRelease | null {
  if (!isRecord(raw)) return null
  const version = asNonEmptyString(raw.tag_name)
  if (!version) return null

  const assets = Array.isArray(raw.assets) ? raw.assets : []
  const verLabel = version.replace(/^v/i, '')

  return {
    version,
    publishedAt: asNonEmptyString(raw.published_at),
    patch: DEFAULT_PATCH,
    championCount: DEFAULT_CHAMPION_COUNT,
    releaseUrl: asNonEmptyString(raw.html_url) ?? RELEASES_FALLBACK_URL,
    macosArm64Dmg: findGitHubAsset(assets, /-macos-arm64\.dmg$/i, `Chercio-${verLabel}-macos-arm64.dmg`),
    macosArm64Zip: findGitHubAsset(assets, /-macos-arm64\.zip$/i, `Chercio-${verLabel}-macos-arm64.zip`),
    macosX64Dmg: findGitHubAsset(assets, /-macos-x64\.dmg$/i, `Chercio-${verLabel}-macos-x64.dmg`),
    macosX64Zip: findGitHubAsset(assets, /-macos-x64\.zip$/i, `Chercio-${verLabel}-macos-x64.zip`),
    windowsSetup: findGitHubAsset(assets, /-windows-x64-setup\.exe$/i, `Chercio-${verLabel}-windows-x64-setup.exe`),
    windowsZip: findGitHubAsset(assets, /-windows-x64\.zip$/i, `Chercio-${verLabel}-windows-x64.zip`),
    checksums: findGitHubAsset(assets, /^SHA256SUMS\.txt$/i, 'SHA256SUMS.txt'),
    source: 'github-api',
    isFallback: false,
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

export function formatShortSha256(hash: string): string {
  if (hash.length <= 16) return hash
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`
}
