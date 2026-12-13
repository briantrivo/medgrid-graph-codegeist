const GRAPH = {
  nodes: [
    { id: "dev-pump-al2", type: "BiomedicalDevice", label: "Alaris Pump #AL2", fdaClass: 3, calibrationOverdueDays: 12 },
    { id: "dev-mri-ge7", type: "BiomedicalDevice", label: "GE 3T MRI #MR7", fdaClass: 2, calibrationOverdueDays: 38 },
    { id: "dev-spo2-m9", type: "BiomedicalDevice", label: "Pulse Oximeter #OX9", fdaClass: 1, calibrationOverdueDays: 0 },
    { id: "ward-icu-north", type: "HospitalWard", label: "ICU North (18 Beds)", beds: 18 },
    { id: "ward-nicu", type: "HospitalWard", label: "Neonatal ICU (12 Beds)", beds: 12 },
    { id: "ward-radiology", type: "HospitalWard", label: "Radiology Suite B (6 Beds)", beds: 6 },
    { id: "ward-outpatient", type: "HospitalWard", label: "Outpatient Triage (24 Beds)", beds: 24 },
    { id: "jira-med-104", type: "JiraIncident", label: "MED-104: Occlusion Drift", severity: "P1", phiExposed: true },
    { id: "jira-med-208", type: "JiraIncident", label: "MED-208: Cryogen Alert", severity: "P2", phiExposed: false },
    { id: "sop-sterile-icu", type: "ConfluenceSOP", label: "SOP-ICU-09 (124d stale)", staleDays: 124 },
    { id: "sop-mri-shield", type: "ConfluenceSOP", label: "SOP-RAD-04 (97d stale)", staleDays: 97 },
    { id: "sop-ox-routine", type: "ConfluenceSOP", label: "SOP-OUT-02 (18d fresh)", staleDays: 18 },
    { id: "fda-class3-2026", type: "FDARecallBulletin", label: "FDA-Z-2026-0891 (Class III)", recallClass: 3 },
    { id: "clin-dr-chen", type: "OnCallClinician", label: "Dr. Chen (Chief Biomed)" },
    { id: "clin-nurse-lin", type: "OnCallClinician", label: "RN Lin (ICU Safety)" },
    { id: "clin-rad-patel", type: "OnCallClinician", label: "Dr. Patel (Radiology)" }
  ],
  edges: [
    { from: "dev-pump-al2", to: "ward-icu-north", rel: "DEPLOYED_IN" },
    { from: "dev-pump-al2", to: "ward-nicu", rel: "DEPLOYED_IN" },
    { from: "dev-pump-al2", to: "jira-med-104", rel: "REPORTED_AGAINST" },
    { from: "dev-pump-al2", to: "sop-sterile-icu", rel: "GOVERNED_BY" },
    { from: "dev-pump-al2", to: "fda-class3-2026", rel: "AFFECTED_BY" },
    { from: "ward-icu-north", to: "clin-nurse-lin", rel: "OWNED_BY" },
    { from: "jira-med-104", to: "clin-dr-chen", rel: "OWNED_BY" },
    { from: "dev-mri-ge7", to: "ward-radiology", rel: "DEPLOYED_IN" },
    { from: "dev-mri-ge7", to: "jira-med-208", rel: "REPORTED_AGAINST" },
    { from: "dev-mri-ge7", to: "sop-mri-shield", rel: "GOVERNED_BY" },
    { from: "ward-radiology", to: "clin-rad-patel", rel: "OWNED_BY" },
    { from: "dev-spo2-m9", to: "ward-outpatient", rel: "DEPLOYED_IN" },
    { from: "dev-spo2-m9", to: "sop-ox-routine", rel: "GOVERNED_BY" },
    { from: "ward-outpatient", to: "clin-nurse-lin", rel: "OWNED_BY" }
  ]
};

const COLORS = {
  BiomedicalDevice: "#38bdf8",
  HospitalWard: "#2dd4bf",
  JiraIncident: "#fbbf24",
  ConfluenceSOP: "#a78bfa",
  FDARecallBulletin: "#fb7185",
  OnCallClinician: "#34d399"
};

let selectedDev = "dev-pump-al2";
let maxDepth = 3;

function runBfs(rootId, depthLimit) {
  const nodeMap = new Map(GRAPH.nodes.map(n => [n.id, n]));
  const adj = new Map();
  for (const e of GRAPH.edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from).push({ target: e.to, rel: e.rel });
  }
  const visited = new Map([[rootId, 0]]);
  const q = [rootId];
  const activeEdges = [];
  while (q.length) {
    const cur = q.shift();
    const d = visited.get(cur);
    if (d >= depthLimit) continue;
    for (const nx of adj.get(cur) || []) {
      activeEdges.push({ from: cur, to: nx.target, rel: nx.rel });
      if (!visited.has(nx.target)) {
        visited.set(nx.target, d + 1);
        q.push(nx.target);
      }
    }
  }
  return { root: nodeMap.get(rootId), visited, nodeMap, activeEdges };
}

function drawGraph(trace) {
  const canvas = document.getElementById("graphCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const layers = { 0: [], 1: [], 2: [], 3: [] };
  for (const [id, dist] of trace.visited.entries()) {
    layers[Math.min(3, dist)].push(trace.nodeMap.get(id));
  }
  const pos = new Map();
  const xCols = [110, 325, 535, 690];
  for (let d = 0; d <= 3; d++) {
    const arr = layers[d];
    arr.forEach((n, idx) => {
      const stepY = H / (arr.length + 1);
      pos.set(n.id, { x: xCols[d], y: stepY * (idx + 1), node: n, dist: d });
    });
  }

  const drawn = new Set();
  for (const e of trace.activeEdges) {
    const key = [e.from, e.to].sort().join("--");
    if (drawn.has(key)) continue;
    drawn.add(key);
    const p1 = pos.get(e.from), p2 = pos.get(e.to);
    if (!p1 || !p2) continue;
    ctx.strokeStyle = e.rel === "AFFECTED_BY" ? "#fb7185" : "#334155";
    ctx.lineWidth = e.rel === "AFFECTED_BY" ? 2.5 : 1.7;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    ctx.fillStyle = "#64748b";
    ctx.font = "10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(e.rel, mx, my - 4);
  }

  for (const { x, y, node } of pos.values()) {
    const col = COLORS[node.type] || "#94a3b8";
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(node.type.replace("Biomedical", "").replace("Bulletin", ""), x, y + 3);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 11.5px Segoe UI, sans-serif";
    ctx.fillText(node.label, x, y + 37);
  }
}

function renderList(elId, items) {
  const list = document.getElementById(elId);
  list.replaceChildren();
  for (const item of items) {
    const li = document.createElement("li");
    if (item.warn) li.className = "warn";
    li.textContent = item.text;
    list.appendChild(li);
  }
}

function render() {
  const trace = runBfs(selectedDev, maxDepth);
  drawGraph(trace);

  const reached = [...trace.visited.keys()].filter(id => id !== selectedDev).map(id => trace.nodeMap.get(id));
  const wards = reached.filter(n => n.type === "HospitalWard");
  const incidents = reached.filter(n => n.type === "JiraIncident");
  const sops = reached.filter(n => n.type === "ConfluenceSOP");
  const recalls = reached.filter(n => n.type === "FDARecallBulletin");
  const clinicians = reached.filter(n => n.type === "OnCallClinician");

  const beds = wards.reduce((s, w) => s + (w.beds || 0), 0);
  const findings = [];
  let score = 100;

  if (recalls.length) {
    score -= 65;
    findings.push({ warn: true, text: `FDA Recall Linked: ${recalls.map(r => r.label).join(", ")}` });
  }
  if (trace.root.calibrationOverdueDays > 0) {
    score -= trace.root.calibrationOverdueDays > 30 ? 35 : 15;
    findings.push({ warn: true, text: `Biomedical calibration overdue by ${trace.root.calibrationOverdueDays} days (FDA Class ${trace.root.fdaClass})` });
  }
  sops.filter(s => (s.staleDays || 0) > 90).forEach(s => {
    score -= 30;
    findings.push({ warn: true, text: `Confluence SOP '${s.label}' past 90-day Joint Commission review limit` });
  });
  if (incidents.some(i => i.phiExposed)) {
    score -= 25;
    findings.push({ warn: true, text: "Linked Jira ticket flagged for potential HIPAA PHI attachment exposure" });
  }
  if (!findings.length) {
    findings.push({ warn: false, text: "All Confluence SOPs (<90d), calibration intervals, and HIPAA PHI checks clear." });
  }
  score = Math.max(0, score);

  let decision = "SAFE_TO_OPERATE", pillClass = "pill-safe", statusClass = "status-safe";
  if (recalls.length || score < 35) {
    decision = "IMMEDIATE_FDA_LOCKDOWN"; pillClass = "pill-lockdown"; statusClass = "status-lockdown";
  } else if (score < 75 || findings.some(f => f.warn)) {
    decision = "QUARANTINE_REQUIRED"; pillClass = "pill-quarantine"; statusClass = "status-quarantine";
  }

  const kStatus = document.getElementById("kStatus");
  kStatus.textContent = decision;
  kStatus.className = `kpi-val kpi-val-sm ${statusClass}`;

  const kScore = document.getElementById("kScore");
  kScore.textContent = `${score}/100`;
  kScore.className = `kpi-val ${statusClass}`;

  document.getElementById("kBeds").textContent = `${beds} Beds`;
  document.getElementById("kNodes").textContent = `${reached.length} Entities`;

  const pill = document.getElementById("statusPill");
  pill.textContent = decision;
  pill.className = `pill ${pillClass}`;

  renderList("findingsList", findings);

  const esc = [
    ...wards.map(w => `Affected Ward: ${w.label}`),
    ...clinicians.map(c => `Escalated Owner: ${c.label}`),
    ...(recalls.length ? ["Executive Gate: Patient Safety Officer + Chief Medical Officer (CMO)"] : []),
    ...(incidents.some(i => i.phiExposed) ? ["Privacy Gate: HIPAA Privacy Officer"] : [])
  ];
  const escItems = (esc.length ? esc : ["Routine clinical engineering sign-off only."]).map(text => ({ warn: false, text }));
  renderList("escalationList", escItems);

  document.getElementById("gqlBox").textContent =
`query MedGridBlastRadius($rootAri: ID!, $depth: Int!) {
  graphStore {
    cypherQuery(query: "MATCH (d {id: $rootAri})-[r*1..$depth]-(n) RETURN d, r, n",
      params: { rootAri: "ari:cloud:graph::node/${selectedDev}", depth: ${maxDepth} }) {
      edges { node { id type } }
    }
  }
}`;
}

function init() {
  document.querySelectorAll("button[data-dev]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("button[data-dev]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedDev = btn.dataset.dev;
      render();
    });
  });
  document.getElementById("hopSlider").addEventListener("input", e => {
    maxDepth = Number(e.target.value);
    document.getElementById("hopVal").textContent = maxDepth;
    render();
  });
  render();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
