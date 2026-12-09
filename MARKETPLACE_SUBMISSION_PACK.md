# Atlassian Marketplace Submission Pack — MedGrid Graph

- **Submission Status (`2026-12-09`):** **`PENDING APPROVAL` by Atlassian** (`This app is pending approval by Atlassian and cannot be edited`)
- **Marketplace Review Ticket URL:** `https://ecosystem.atlassian.net/browse/ECOHELP-195122`
- **Public Marketplace App URL:** `https://marketplace.atlassian.com/apps/3180612760`
- **Manage Versions URL:** `https://marketplace.atlassian.com/manage/apps/3180612760/versions`
- **Forge App ID:** `661af189-c32a-4d77-8fdb-d1bc981088c8`
- **Distribution Console URL:** `https://developer.atlassian.com/console/myapps/661af189-c32a-4d77-8fdb-d1bc981088c8/manage/distribution`
- **Developer Space:** `OhanaBountySpace` (`d1aafd88-d094-4ef6-944a-289265a1c0a9` — Public)
- **Marketplace Vendor:** `OhanaBountySpace` (`545713973`)
- **App Name / Key:** `MedGrid Graph` (`com.ohanalabs.medgrid.graph`, Marketplace ID `3180612760`, Version `2.0.0` Build `2000000` `PUBLIC` `Cloud`)
- **Tagline:** `Healthcare Teamwork Graph FDA recall blast-radius mapper and HIPAA SOP drift auditor`
- **Summary:** `MedGrid Graph is a serverless Atlassian Forge app (Runs on Atlassian) combining a Jira Clinical Recall Gate, Confluence HIPAA SOP drift auditor, and Rovo Clinical Agent with deterministic blast-radius BFS and zero external data egress.`
- **Pricing:** `Free` (`Commercial - no charge`, `Runs on Atlassian` serverless `nodejs24.x`)
- **Compliance & Support URLs (Live GitHub Pages):**
  - **Privacy Policy URL:** `https://briantrivo.github.io/medgrid-graph-codegeist/privacy.html`
  - **EULA / Terms URL:** `https://briantrivo.github.io/medgrid-graph-codegeist/terms.html`
  - **Support URL / Email:** `https://briantrivo.github.io/medgrid-graph-codegeist/support.html` (`trivomanulife@gmail.com`)
- **Visual Assets:**
  - **Marketplace Logo (`144x144`):** `docs/assets/medgrid_logo_144x144.png`
  - **Hi-Res Logo (`512x512`):** `docs/assets/medgrid_logo_512x512.png`
  - **Banner (`1120x548`):** `docs/assets/medgrid_banner_1120x548.png`
  - **Screenshots (`1280x720`):** `screenshots/medgrid_graph_hero_1280x720.png`, `screenshots/medgrid_sop_audit_1280x720.png`
- **Exact Scope Justification (3 Scopes in `manifest.yml`):**
  `MedGrid Graph runs 100% natively on Atlassian Forge (Runs on Atlassian) with zero external network egress and zero third-party data storage. It requests only 3 least-privilege scopes defined in manifest.yml: (1) read:jira-work to evaluate the active Jira clinical recall or biomedical device issue fields inside the issue panel and trace-device-graph Rovo action; (2) read:confluence-content.summary to read Confluence sterilization and calibration SOP summaries when auditing drift in audit-hipaa-sop-drift; and (3) storage:app to cache deterministic blast-radius and audit snapshots strictly inside tenant-scoped Atlassian Forge Storage.`
