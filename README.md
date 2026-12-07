# MedGrid Graph — Hospital Teamwork Graph & FDA Recall Blast-Radius Console

> Built for **Atlassian Codegeist 2026** (**Apps for Specialized Industries — Healthcare** + **Best apps with Teamwork Graph integration**, completing all 3 Codegeist main tracks alongside `ShipGuard Rovo` and `DealPulse Rovo`).

**MedGrid Graph** models a hospital's biomedical devices, patient wards, Jira clinical incidents, Confluence sterilization SOPs, FDA recall bulletins, and on-call clinicians as an Atlassian Teamwork Graph so clinical engineering teams instantly trace multi-hop patient safety blast radius without external data egress.

- **GitHub Repository:** https://github.com/briantrivo/medgrid-graph-codegeist
- **Live Interactive Graph Console (GitHub Pages):** https://briantrivo.github.io/medgrid-graph-codegeist/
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
