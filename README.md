# dsh-haptic-notify

Vibrate a Logitech MX Master 4 when a DeepSeek Harness turn completes.

This is a small Host-only DSH bundle. It listens for the durable `turn/end` session event and, on a completed turn, calls the local haptic API exposed by the **HapticWeb** Logi Actions SDK plugin for Logi Options+.

## Install

1. Device side: install Logi Options+ (1.95+) and the Haptic Web plugin (Logitech Marketplace, or the release `.lplu g4`). Confirmed by `GET https://local.jmw.nz:41443/`.
2. DSH side: install this directory as a local plugin, e.g. `dsh plugin --profile web add D:\Path\To\dsh-haptic-notify`, or **Plugins → Add plugin** with this folder.

## Config

`cordis.patch.yml` accepts `endpoint`, `waveform`, `cooldownMs`, `onlyCompleted`, `includeSubagents`, `timeoutMs`. See `docs/DETAIL.md`.

## Failure behavior

Soft by design: a missing Logi plugin, stopped HapticWeb server, or absent mouse only logs one warning; DSH continues normally.
