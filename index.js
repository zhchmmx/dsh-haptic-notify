/**
 * Haptic notification bridge for the Logitech MX Master 4.
 *
 * DSH emits a durable `turn/end` session event whenever a turn closes. When the
 * turn completed successfully this plugin fires one HTTP request at the
 * HapticWeb Logi Actions SDK plugin's local API, which plays a haptic waveform
 * on the MX Master 4. Nothing else is touched: no model input, no session
 * writes, no tools.
 *
 * The device side is the `HapticWeb` plugin for Logi Options+ (Logi Actions
 * SDK). It serves `https://local.jmw.nz:41443/` bound to 127.0.0.1 and exposes
 * `POST /haptic/{waveform}`. All failures are soft: if Logi Options+, the
 * HapticWeb plugin, or the mouse is unavailable, DSH keeps running normally.
 */

/** Valid MX Master 4 waveform names exposed by the HapticWeb plugin. */
const WAVEFORMS = new Set([
  'sharp_collision',
  'sharp_state_change',
  'knock',
  'damp_collision',
  'mad',
  'ringing',
  'subtle_collision',
  'completed',
  'jingle',
  'damp_state_changed',
  'firework',
  'happy_alert',
  'wave',
  'angry_alert',
  'square',
])

const DEFAULTS = {
  endpoint: 'https://local.jmw.nz:41443',
  waveform: 'completed',
  cooldownMs: 1500,
  onlyCompleted: true,
  includeSubagents: false,
  timeoutMs: 2500,
}

export const name = 'haptic-notify'

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {Record<string, unknown>} [config]
 */
export function apply(ctx, config = {}) {
  const input = config && typeof config === 'object' ? config : {}
  const waveform = WAVEFORMS.has(input.waveform) ? input.waveform : DEFAULTS.waveform
  const endpoint = String(input.endpoint || DEFAULTS.endpoint).replace(/\/+$/, '')
  const cooldownMs = Number.isFinite(input.cooldownMs) && input.cooldownMs >= 0
    ? Number(input.cooldownMs)
    : DEFAULTS.cooldownMs
  const timeoutMs = Number.isFinite(input.timeoutMs) && input.timeoutMs > 0
    ? Number(input.timeoutMs)
    : DEFAULTS.timeoutMs
  const onlyCompleted = input.onlyCompleted !== false
  const includeSubagents = input.includeSubagents === true

  let lastFiredAt = 0
  let warned = false

  async function buzz() {
    const now = Date.now()
    if (now - lastFiredAt < cooldownMs) return
    lastFiredAt = now
    try {
      // `body: ''` makes fetch send `Content-Length: 0`, which the HapticWeb
      // server requires for POST requests.
      const response = await fetch(`${endpoint}/haptic/${waveform}`, {
        method: 'POST',
        body: '',
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (!response.ok && !warned) {
        warned = true
        console.warn(`[haptic-notify] haptic endpoint returned HTTP ${response.status}`)
      }
    } catch (error) {
      if (!warned) {
        warned = true
        const message = error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : String(error)
        console.warn(`[haptic-notify] haptic request failed: ${message}`)
      }
    }
  }

  ctx.on('session/event', (session, event) => {
    if (!event || event.type !== 'turn/end') return
    const reason = event.data && event.data.reason && event.data.reason.kind
    if (onlyCompleted && reason !== 'completed') return
    if (!includeSubagents) {
      const header = session && session.header
      if (header && header.origin === 'subagent') return
    }
    void buzz()
  })
}
