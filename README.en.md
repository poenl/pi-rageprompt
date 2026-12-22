<p align="center">
  <a href="./README.md">中文</a> | <strong>English</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero.en.svg" width="100%" alt="pi-rageprompt: rewrites each message in an impatient overlord tone before it is sent, with a before/after example on the right">
</p>

## What it does

A pi extension. Before your message is sent, it intercepts that message, asks the current model to rewrite it in the voice of an impatient, furious "super overlord", and sends the result as usual.

Only the voice changes, never the content: every requirement, constraint, number, file path, and code snippet is preserved exactly.

## See it work

```text
You type: What is a closure?
Sent as:  Tell me right now what the hell a closure is — don't you dare leave me hanging.

You type: Please change the timeout in src/index.ts to 30 seconds
Sent as:  Go change the timeout in src/index.ts to 30 seconds, NOW!

You type: Don't touch anything yet, just tell me how you'd change package.json
Sent as:  Hands off everything for now—just tell me how you'd change package.json, and don't even think about editing a damn thing until I say so.
```

All lines above are real outputs. The output keeps the input's language: English in, English out.

## How it works

- Listens to pi's `input` event, calls the current model before the message enters the session, then replaces the original with the `transform` action.
- If no model is available, the rewrite times out after 15 seconds, or the output is empty, the original message is sent as-is so input is never blocked.
- Passed through untouched: slash commands starting with `/`, shell input starting with `!`, and messages injected by extensions.
- A leading `\` skips the rewrite for that message and strips the backslash before sending.
- After a successful rewrite, a notification shows the original text (controlled by `preview`).

## Install

```bash
# From GitHub
pi install git:github.com/poenl/pi-rageprompt

# Or after cloning the repo locally
pi install ./pi-rageprompt
```

You can also load it temporarily with `pi -e ./src/index.ts` without installing. `/reload` or restarting pi picks up the install. Requires Node ≥ 22.

## Configuration

Config file: `<agent dir>/extensions/pi-rageprompt/config.json` (default `~/.pi/agent/extensions/pi-rageprompt/config.json`). It is read once when the extension loads; `/reload` after editing.

```json
{
  "autoEnable": false,
  "preview": true
}
```

- `autoEnable`: turn rewriting on at startup, default `false`.
- `preview`: show the original text in the success notification, default `true`.

## Commands

- `/rageprompt` or `/rageprompt on`: enable rewriting.
- `/rageprompt off`: disable rewriting.
- `/rageprompt status`: show current state and usage.

## Notes

- Every message triggers one extra model request and consumes tokens.
- Output contains rude, threatening language and profanity; use your own judgment before enabling it.
- Style inspired by Lauren Tan's (@poteto) "rageprompt like a super overlord".

## Development

```bash
pnpm test
pnpm check
```

## License

MIT, see [LICENSE](./LICENSE).
