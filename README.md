# Verifly Email Verification GitHub Action

## Free email tools & API

- [Catch-all email verifier](https://verifly.email/tools/catch-all-checker) — check if a domain is accept-all
- [Disposable email checker](https://verifly.email/tools/disposable-email-checker)
- [Bulk email verification API](https://verifly.email/bulk-email-verification-api) — clean CSV lists
- [Email verification API for developers](https://verifly.email/email-verification-api-for-developers) — pay-as-you-go, 100 free credits, no monthly fee

Use [Verifly](https://verifly.email) in CI to verify or clean an email list before a campaign, import, signup test, or seed job.

The action calls the Verifly API with a `vf_` API key stored in GitHub Secrets and writes a JSON result artifact.

## Example

```yaml
name: Verify emails

on:
  workflow_dispatch:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: james-sib/verifly-email-verification-action@v1
        with:
          api-key: ${{ secrets.VERIFLY_API_KEY }}
          file: emails.txt
          mode: verify
          output: verifly-results.json
      - uses: actions/upload-artifact@v4
        with:
          name: verifly-results
          path: verifly-results.json
```

## Inputs

- `api-key`: Verifly API key. Use `${{ secrets.VERIFLY_API_KEY }}`.
- `file`: Path to a file containing one email per line, CSV, or whitespace-separated emails.
- `mode`: `verify` for up to 100 emails, or `clean` for list cleaning.
- `output`: JSON output path. Defaults to `verifly-results.json`.

## Outputs

- `output`: JSON result path.
- `total`: number of unique email addresses submitted.

## Release

This repo uses `v1` as the stable major-version tag:

```bash
git tag v1
git push origin main --tags
```
