export type DetectedPlatform = 'macos-arm64' | 'macos-x64' | 'windows-x64' | 'other'

interface NavigatorUAData {
  platform?: string
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>
}

interface NavigatorWithUAData extends Navigator {
  userAgentData?: NavigatorUAData
}

function detectMacArchitectureViaWebGL(): 'arm64' | 'x64' | null {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ??
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (!gl) return null

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '')
      : ''

    const loseContext = gl.getExtension('WEBGL_lose_context')
    if (loseContext) {
      loseContext.loseContext()
    }

    if (/apple/i.test(renderer)) return 'arm64'
    if (/intel|amd|radeon|nvidia/i.test(renderer)) return 'x64'
    return null
  } catch {
    return null
  }
}

export async function detectPlatform(): Promise<DetectedPlatform> {
  if (typeof navigator === 'undefined') return 'other'

  const nav = navigator as NavigatorWithUAData
  const ua = nav.userAgent ?? ''
  const platform = nav.userAgentData?.platform ?? nav.platform ?? ''

  // Ignore mobile/tablet devices
  if (/android|iphone|ipad|ipod|mobile/i.test(ua)) {
    return 'other'
  }

  if (/win/i.test(platform) || /windows/i.test(ua)) {
    return 'windows-x64'
  }

  if (/mac/i.test(platform) || /macintosh|mac os x/i.test(ua)) {
    if (nav.userAgentData?.getHighEntropyValues) {
      try {
        const values = await nav.userAgentData.getHighEntropyValues(['architecture'])
        const arch = values.architecture?.toLowerCase() ?? ''
        if (arch.includes('arm')) return 'macos-arm64'
        if (arch.includes('x86')) return 'macos-x64'
      } catch {
        // Fall through to WebGL heuristic
      }
    }

    const webglArch = detectMacArchitectureViaWebGL()
    if (webglArch === 'x64') return 'macos-x64'
    if (webglArch === 'arm64') return 'macos-arm64'

    return 'macos-arm64'
  }

  return 'other'
}
