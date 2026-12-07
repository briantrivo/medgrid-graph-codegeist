/**
 * MedGrid Graph — Hospital Teamwork Graph & Clinical Recall Engine
 * Zero-dependency Runs-on-Atlassian ES module for Specialized Industries (Healthcare).
 */

export const NODE_TYPES = Object.freeze([
  "BiomedicalDevice",
  "HospitalWard",
  "JiraIncident",
  "ConfluenceSOP",
  "OnCallClinician",
  "FDARecallBulletin",
]);

export const DEFAULT_HOSPITAL_GRAPH = Object.freeze({
  nodes: [
    { id: "dev-pump-al2", type: "BiomedicalDevice", label: "Alaris Syringe Pump #AL2", fdaClass: 3, activeBeds: 18, calibrationOverdueDays: 12 },
    { id: "dev-mri-ge7", type: "BiomedicalDevice", label: "GE 3T MRI Scanner #MR7", fdaClass: 2, activeBeds: 6, calibrationOverdueDays: 38 },
    { id: "dev-spo2-m9", type: "BiomedicalDevice", label: "Masimo Pulse Oximeter #OX9", fdaClass: 1, activeBeds: 24, calibrationOverdueDays: 0 },
    { id: "ward-icu-north", type: "HospitalWard", label: "ICU North Wing (18 Beds)", acuity: "CRITICAL", beds: 18 },
    { id: "ward-nicu", type: "HospitalWard", label: "Neonatal ICU (12 Beds)", acuity: "CRITICAL", beds: 12 },
    { id: "ward-radiology", type: "HospitalWard", label: "Radiology Suite B", acuity: "HIGH", beds: 6 },
    { id: "ward-outpatient", type: "HospitalWard", label: "Outpatient Triage", acuity: "STANDARD", beds: 24 },
    { id: "jira-med-104", type: "JiraIncident", label: "MED-104: Occlusion Alarm Drift", severity: "P1", phiExposed: true },
    { id: "jira-med-208", type: "JiraIncident", label: "MED-208: Cryogen Pressure Alert", severity: "P2", phiExposed: false },
    { id: "sop-sterile-icu", type: "ConfluenceSOP", label: "SOP-ICU-09: Sterile Pump Calibration", staleDays: 124 },
    { id: "sop-mri-shield", type: "ConfluenceSOP", label: "SOP-RAD-04: MRI RF Shielding Check", staleDays: 97 },
    { id: "sop-ox-routine", type: "ConfluenceSOP", label: "SOP-OUT-02: Oximeter Daily Wipe", staleDays: 18 },
    { id: "fda-class3-2026", type: "FDARecallBulletin", label: "FDA-Z-2026-0891 (Class III Urgent)", recallClass: 3 },
    { id: "clin-dr-chen", type: "OnCallClinician", label: "Dr. E. Chen (Chief Biomedical Eng)" },
    { id: "clin-nurse-lin", type: "OnCallClinician", label: "RN M. Lin (ICU Patient Safety)" },
    { id: "clin-rad-patel", type: "OnCallClinician", label: "Dr. R. Patel (Radiology Lead)" },
  ],
  edges: [
    { from: "dev-pump-al2", to: "ward-icu-north", rel: "DEPLOYED_IN" },
    { from: "dev-pump-al2", to: "ward-nicu", rel: "DEPLOYED_IN" },
    { from: "dev-pump-al2", to: "jira-med-104", rel: "REPORTED_AGAINST" },
    { from: "dev-pump-al2", to: "sop-sterile-icu", rel: "GOVERNED_BY" },
    { from: "dev-pump-al2", to: "fda-class3-2026", rel: "AFFECTED_BY_RECALL" },
    { from: "ward-icu-north", to: "clin-nurse-lin", rel: "OWNED_BY" },
    { from: "jira-med-104", to: "clin-dr-chen", rel: "OWNED_BY" },
    { from: "dev-mri-ge7", to: "ward-radiology", rel: "DEPLOYED_IN" },
    { from: "dev-mri-ge7", to: "jira-med-208", rel: "REPORTED_AGAINST" },
    { from: "dev-mri-ge7", to: "sop-mri-shield", rel: "GOVERNED_BY" },
    { from: "ward-radiology", to: "clin-rad-patel", rel: "OWNED_BY" },
    { from: "dev-spo2-m9", to: "ward-outpatient", rel: "DEPLOYED_IN" },
    { from: "dev-spo2-m9", to: "sop-ox-routine", rel: "GOVERNED_BY" },
    { from: "ward-outpatient", to: "clin-nurse-lin", rel: "OWNED_BY" },
  ],
});

/**
 * Validate device/graph payload before executing traversal.
 */
export function validateGraphQueryInput({ rootNodeId, maxDepth = 3 } = {}) {
  if (!rootNodeId || typeof rootNodeId !== "string") {
    throw new Error("rootNodeId must be a non-empty Teamwork Graph node identifier.");
  }
  if (!Number.isInteger(maxDepth) || maxDepth < 1 || maxDepth > 5) {
    throw new Error("maxDepth must be an integer between 1 and 5 hops.");
  }
}

/**
 * Audit clinical SOP staleness (> 90 days) and HIPAA PHI incident controls.
 */
export function auditClinicalSopDrift({
  sopTitle = "SOP-ICU-09",
  staleDays = 0,
  calibrationOverdueDays = 0,
  fdaClass = 1,
  phiExposed = false,
} = {}) {
  if (staleDays < 0 || calibrationOverdueDays < 0) {
    throw new Error("staleDays and calibrationOverdueDays must be non-negative.");
  }
  if (![1, 2, 3].includes(fdaClass)) {
    throw new Error("fdaClass must be 1, 2, or 3.");
  }

  const findings = [];
  let driftPenalty = 0;

  if (staleDays > 90) {
    driftPenalty += 30;
    findings.push(`Confluence SOP '${sopTitle}' unreviewed for ${staleDays} days (> 90-day Joint Commission limit)`);
  }
  if (calibrationOverdueDays > 0) {
    const step = calibrationOverdueDays > 30 ? 35 : 15;
    driftPenalty += step;
    findings.push(`Biomedical calibration overdue by ${calibrationOverdueDays} days (FDA Class ${fdaClass})`);
  }
  if (phiExposed) {
    driftPenalty += 25;
    findings.push("Jira attachment/comment flagged for potential HIPAA PHI exposure");
  }

  return {
    sopTitle,
    compliant: findings.length === 0,
    driftPenalty,
    findings,
  };
}

/**
 * Build an Atlassian Teamwork Graph GraphQL query envelope (zero external egress).
 */
export function buildTeamworkGraphCypherPayload(rootNodeId, maxDepth = 3) {
  validateGraphQueryInput({ rootNodeId, maxDepth });
  return {
    protocol: "atlassian-teamwork-graph/v1",
    graphAriPrefix: "ari:cloud:graph::relationship",
    runsOnAtlassian: true,
    externalNetworkEgress: false,
    query: `query MedGridBlastRadius($rootAri: ID!, $depth: Int!) { graphStore { cypherQuery(query: "MATCH (d {id: $rootAri})-[r*1..$depth]-(n) RETURN d, r, n", params: {rootAri: "${rootNodeId}", depth: ${maxDepth}}) { edges { node { id type } } } } }`,
  };
}

/**
 * Multi-hop BFS traversal across Hospital Teamwork Graph returning blast radius,
 * affected beds/wards, SOP drift, and clinical escalation chain.
 */
export function traceRecallBlastRadius({
  rootNodeId,
  maxDepth = 3,
  graph = DEFAULT_HOSPITAL_GRAPH,
} = {}) {
  validateGraphQueryInput({ rootNodeId, maxDepth });

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const rootNode = nodeMap.get(rootNodeId);
  if (!rootNode) {
    throw new Error(`Node '${rootNodeId}' not found in Hospital Teamwork Graph.`);
  }

  const adjacency = new Map();
  for (const edge of graph.edges) {
    if (!adjacency.has(edge.from)) adjacency.set(edge.from, []);
    adjacency.get(edge.from).push({ target: edge.to, rel: edge.rel });
  }

  const visited = new Map([[rootNodeId, 0]]);
  const queue = [rootNodeId];
  const traversedEdges = [];

  while (queue.length > 0) {
    const curr = queue.shift();
    const depth = visited.get(curr);
    if (depth >= maxDepth) continue;
    for (const next of adjacency.get(curr) || []) {
      traversedEdges.push({ from: curr, to: next.target, rel: next.rel, hop: depth + 1 });
      if (!visited.has(next.target)) {
        visited.set(next.target, depth + 1);
        queue.push(next.target);
      }
    }
  }

  const reachedNodes = [...visited.keys()]
    .filter((id) => id !== rootNodeId)
    .map((id) => ({ ...nodeMap.get(id), hopDistance: visited.get(id) }));

  const wards = reachedNodes.filter((n) => n.type === "HospitalWard");
  const incidents = reachedNodes.filter((n) => n.type === "JiraIncident");
  const sops = reachedNodes.filter((n) => n.type === "ConfluenceSOP");
  const clinicians = reachedNodes.filter((n) => n.type === "OnCallClinician");
  const recalls = reachedNodes.filter((n) => n.type === "FDARecallBulletin");

  const affectedBeds = wards.reduce((acc, w) => acc + (w.beds || 0), 0);
  const fdaClass = rootNode.fdaClass || 1;
  const maxStale = sops.reduce((m, s) => Math.max(m, s.staleDays || 0), 0);
  const phiExposed = incidents.some((inc) => Boolean(inc.phiExposed));

  const sopAudit = auditClinicalSopDrift({
    sopTitle: sops[0]?.label || "No Linked Confluence SOP",
    staleDays: maxStale,
    calibrationOverdueDays: rootNode.calibrationOverdueDays || 0,
    fdaClass,
    phiExposed,
  });

  let score = 100 - sopAudit.driftPenalty;
  const blockers = [...sopAudit.findings];
  const escalationOwners = ["Biomedical Engineering"];

  if (recalls.length > 0) {
    const recallClass = Math.max(...recalls.map((r) => r.recallClass || 2));
    score -= recallClass === 3 ? 65 : 40;
    blockers.unshift(`Active FDA Recall linked via Teamwork Graph: ${recalls.map((r) => r.label).join(", ")}`);
    escalationOwners.push("Patient Safety Officer", "Chief Medical Officer (CMO)");
  }

  if (incidents.some((inc) => inc.severity === "P1")) {
    score -= 20;
    escalationOwners.push("Clinical ICU Charge Nurse");
  }
  if (phiExposed) {
    escalationOwners.push("HIPAA Privacy Officer");
  }
  for (const cl of clinicians) {
    if (!escalationOwners.includes(cl.label)) escalationOwners.push(cl.label);
  }

  const safetyScore = Math.max(0, Math.min(100, score));
  let decision = "SAFE_TO_OPERATE";
  if (recalls.some((r) => r.recallClass === 3) || safetyScore < 35) {
    decision = "IMMEDIATE_FDA_LOCKDOWN";
  } else if (safetyScore < 75 || blockers.length > 0) {
    decision = "QUARANTINE_REQUIRED";
  }

  return {
    rootNodeId,
    deviceLabel: rootNode.label,
    fdaClass,
    maxDepth,
    safetyScore,
    decision,
    affectedWards: wards.map((w) => w.label),
    affectedBeds,
    linkedIncidents: incidents.map((i) => i.label),
    staleSops: sops.filter((s) => (s.staleDays || 0) > 90).map((s) => `${s.label} (${s.staleDays}d)`),
    escalationChain: [...new Set(escalationOwners)],
    blockers,
    traversedNodeCount: reachedNodes.length,
    traversedEdgesCount: traversedEdges.length,
    teamworkGraphQuery: buildTeamworkGraphCypherPayload(rootNodeId, maxDepth),
  };
}
