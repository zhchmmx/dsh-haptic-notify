# MX Master 4 task-completion haptics

Vibrates a Logitech MX Master 4 once when a DeepSeek Harness turn finishes successfully.

## How it works

DSH records a durable `turn/end` event on every turn. This plugin listens on the session event feed, keeps only turns whose reason is `completed`, and sends one request to the local haptic API of the **HapticWeb** plugin for Logi Options+:

```text
POST https://local.jmw.nz:41443/haptic/completed
```

HapticWeb plays the waveform on the mouse. Nothing in the model request, session log, or tool pipeline is changed, and every network failure is ignored.

## Prerequisite: the device-side Logi plugin

This DSH plugin only sends the trigger; the mouse is driven by Logitech's own plugin runtime.

1. Install **Logi Options+** (1.95 or newer, which ships the haptics Plugin API).
2. Install the **HapticWeb** plugin from the Logitech Marketplace page <https://marketplace.logi.com/plugin/HapticWeb/en>, or its `.lplu g4` release from <https://github.com/Fallstop/HapticWebPlugin/releases>.
   In Logi Options+, open the MX Master 4 → **Haptic feedback** → **Install and uninstall plugins**, then load the package.
3. Confirm the local API answers:

   ```text
   GET https://local.jmw.nz:41443/
   GET https://local.jmw.nz:41443/waveforms
   ```

   `local.jmw.nz` resolves to `127.0.0.1`; the HapticWeb plugin serves a valid certificate.

## Configuration

The bundle row accepts a `config` mapping (`cordis.patch.yml`):

| Key | Default | Meaning |
|---|---|---|
| `endpoint` | `https://local.jmw.nz:41443` | HapticWeb local API base URL |
| `waveform` | `completed` | Waveform name played on completion |
| `cooldownMs` | `1500` | Ignore repeats closer than this many milliseconds |
| `onlyCompleted` | `true` | Buzz only for `completed` turns, not aborted/blocked/error |
| `includeSubagents` | `false` | Also buzz for subagent sessions |
| `timeoutMs` | `2500` | Request timeout |

Available waveforms: `sharp_collision`, `sharp_state_change`, `knock`, `damp_collision`, `mad`, `ringing`, `subtle_collision`, `completed`, `jingle`, `damp_state_changed`, `firework`, `happy_alert`, `wave`, `angry_alert`, `square`.

## Limitations

- Requires Logi Options+ with the HapticWeb plugin running on the same machine as the DSH host.
- MX Master 4 is the only mouse with haptic feedback in the Logi Actions SDK; other models do nothing.
- A turn that ends as `aborted`, `blocked`, `error`, `max-tokens`, or `interrupted` does not vibrate unless `onlyCompleted` is set to `false`.
- If the HapticWeb server is not running, the first failure is logged once and later failures stay silent.
