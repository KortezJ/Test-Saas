# HeySolvely Desktop

The Windows desktop app and study overlay for HeySolvely. The official website is maintained separately in the `HeySolvely-Official-Website` repository.

## Local development

1. Copy `.env.example` to `.env.local` and fill in the local values.
2. Run `npm install`.
3. Run `npm run dev`.

Environment files and generated renderer builds are intentionally ignored. Never commit a service-role key, Gemini key, private key, or another secret.

## Verification

```text
npm test
npm run build:desktop
```

## Windows release

```text
npm run release:win
```

The portable Windows artifact is written to `release/HeySolvely.exe`. Pushing a `v*` tag runs the GitHub Actions release workflow and publishes the artifact to GitHub Releases.

Release notes are generated from the commit messages included in each update. Use clear commit subjects so the automatic patch notes stay useful.
