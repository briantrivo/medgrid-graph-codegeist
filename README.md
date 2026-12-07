# MedGrid Graph — Hospital Teamwork Graph & FDA Recall Blast-Radius Console

> Built for **Atlassian Codegeist 2026** (**Apps for Specialized Industries — Healthcare** + **Best apps with Teamwork Graph integration**, completing all 3 Codegeist main tracks alongside `ShipGuard Rovo` and `DealPulse Rovo`).

**MedGrid Graph** models a hospital's biomedical devices, patient wards, Jira clinical incidents, Confluence sterilization SOPs, FDA recall bulletins, and on-call clinicians as an Atlassian Teamwork Graph so clinical engineering teams instantly trace multi-hop patient safety blast radius without external data egress.

- **GitHub Repository:** https://github.com/briantrivo/medgrid-graph-codegeist
- **Live Interactive Graph Console (GitHub Pages):** https://briantrivo.github.io/medgrid-graph-codegeist/
- **Public 1080p Demo Video (YouTube):** https://youtu.be/4Qk5UJBB0Bs
- **Forge Production App ID:** `661af189-c32a-4d77-8fdb-d1bc981088c8` (`v2.0.0`, installed live on `briantrivo-dev.atlassian.net` Jira, eligible for `Runs on Atlassian`)
- **Forge Sharing Installation Link (Jira & Confluence):** https://developer.atlassian.com/console/install/661af189-c32a-4d77-8fdb-d1bc981088c8?signature=AYABeFT7peeu2ag%2FpcHnE%2BC3L7UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBDydgFLaLrNuXnKeyhJ2dAgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDKrfcRMgOyrPkSIqcwIBEIA77k%2BTWwrwaF9i8%2BvwReJN314sDDAyf9PEr8%2F1kD6HUgN5QLNyJyFr5vQeqGpeZEIjaamRhgqbPcPF3%2FEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFQofQShQVke%2BZKdTRRWKDYAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMx5VX4P8liUZNFETgAgEQgDveGiNr434k1xVdQVFg%2FV4NMUW96YiMo8DjnJcwK%2Bms3UNbAPp%2FmHclCxttXZpu3oWzW6O67ZlYA1pmqQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAaO01HwzQ95i8LfZa3YwbLsAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwwPyNRv%2BQb%2FfXy%2FqACARCAOyELm%2FvaDlnmTv7wOIxiXShP2c0HUdtiRMuLceh7e18VbI%2Fs9TAJkbwWf2N6LypxLYkkyyfPExLKfadUAgAAAAAMAAAQAAAAAAAAAAAAAAAAAH0ZaziDwM1sLgDdeCi%2BkRj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI5BFWsTt%2BTPCsHzJy0WRe%2B2TQ3b2Prj11Az9kv9TDryvPLcxP8Okl2rM4B1QHQqhfRiYH9AvTjowJreraxQqYl%2Fj8%3D&product=jira&product=confluence
- **License:** MIT

## Forge + Teamwork Graph Modules (`manifest.yml`)
- `jira:issuePanel` (`medgrid-clinical-panel`): Embedded clinical safety panel showing recall blast-radius score (`0–100`), exposed ICU/NICU bed count, stale Confluence SOPs, and executive escalation chain.
- `rovo:agent` (`medgrid-clinical-agent`): Specialized healthcare Rovo agent invoking `trace-device-graph` and `audit-hipaa-sop-drift`.
- `action` (`trace-device-graph`, `audit-hipaa-sop-drift`): Runs on Atlassian multi-hop BFS traversal & Joint Commission (`>90d`) / HIPAA PHI drift auditors.

## Quick Verification
```bash
npm install
npm test    # 15/15 unit, Teamwork Graph BFS, HIPAA & Forge handler tests PASS
npm run demo
```
