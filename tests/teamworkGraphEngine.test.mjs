import assert from "node:assert/strict";
import test from "node:test";
import { runClinicalGraphBenchmark } from "../src/cliGraphDemo.mjs";
import {
  auditHipaaSopDriftAction,
  panelResolver,
  traceDeviceGraphAction,
} from "../src/forgeHandlers.js";
import {
  DEFAULT_HOSPITAL_GRAPH,
  NODE_TYPES,
  auditClinicalSopDrift,
  buildTeamworkGraphCypherPayload,
  traceRecallBlastRadius,
  validateGraphQueryInput,
} from "../src/teamworkGraphEngine.mjs";

test("1. Default hospital graph contains all 6 healthcare Teamwork Graph entity types", () => {
  const typesPresent = new Set(DEFAULT_HOSPITAL_GRAPH.nodes.map((n) => n.type));
  assert.equal(typesPresent.size, NODE_TYPES.length);
  for (const t of NODE_TYPES) {
    assert.ok(typesPresent.has(t), `Missing type ${t}`);
  }
});

test("2. FDA Class III Recall on Alaris Pump triggers IMMEDIATE_FDA_LOCKDOWN across ICU & NICU", () => {
  const res = traceRecallBlastRadius({ rootNodeId: "dev-pump-al2", maxDepth: 3 });
  assert.equal(res.decision, "IMMEDIATE_FDA_LOCKDOWN");
  assert.equal(res.safetyScore, 0);
  assert.equal(res.affectedBeds, 30);
  assert.equal(res.affectedWards.length, 2);
  assert.ok(res.escalationChain.includes("Chief Medical Officer (CMO)"));
  assert.ok(res.escalationChain.includes("HIPAA Privacy Officer"));
});

test("3. Depth 1 BFS only visits immediate ward/incident neighbors without clinicians", () => {
  const hop1 = traceRecallBlastRadius({ rootNodeId: "dev-pump-al2", maxDepth: 1 });
  const hop3 = traceRecallBlastRadius({ rootNodeId: "dev-pump-al2", maxDepth: 3 });
  assert.ok(hop1.traversedNodeCount < hop3.traversedNodeCount);
  assert.ok(!hop1.escalationChain.includes("Dr. E. Chen (Chief Biomedical Eng)"));
  assert.ok(hop3.escalationChain.includes("Dr. E. Chen (Chief Biomedical Eng)"));
});

test("4. MRI Scanner calibration & SOP staleness (>90d) triggers QUARANTINE_REQUIRED", () => {
  const res = traceRecallBlastRadius({ rootNodeId: "dev-mri-ge7", maxDepth: 2 });
  assert.equal(res.decision, "QUARANTINE_REQUIRED");
  assert.equal(res.affectedBeds, 6);
  assert.equal(res.staleSops.length, 1);
  assert.equal(res.safetyScore, 35);
});

test("5. Routine Pulse Oximeter with fresh 18d SOP clears as SAFE_TO_OPERATE at 100/100", () => {
  const res = traceRecallBlastRadius({ rootNodeId: "dev-spo2-m9", maxDepth: 2 });
  assert.equal(res.decision, "SAFE_TO_OPERATE");
  assert.equal(res.safetyScore, 100);
  assert.equal(res.blockers.length, 0);
});

test("6. Unknown rootNodeId throws clean error", () => {
  assert.throws(
    () => traceRecallBlastRadius({ rootNodeId: "dev-unknown-999", maxDepth: 2 }),
    /not found/
  );
});

test("7. Invalid hop depth bounds are rejected", () => {
  assert.throws(() => validateGraphQueryInput({ rootNodeId: "dev-pump-al2", maxDepth: 0 }), /between 1 and 5/);
  assert.throws(() => validateGraphQueryInput({ rootNodeId: "dev-pump-al2", maxDepth: 6 }), /between 1 and 5/);
  assert.throws(() => validateGraphQueryInput({ rootNodeId: "", maxDepth: 2 }), /non-empty/);
});

test("8. SOP audit detects >90-day Confluence sterilization drift cleanly", () => {
  const audit = auditClinicalSopDrift({ sopTitle: "SOP-SURG-11", staleDays: 105, fdaClass: 2 });
  assert.equal(audit.compliant, false);
  assert.equal(audit.driftPenalty, 30);
  assert.match(audit.findings[0], /Joint Commission/);
});

test("9. Calibration overdue >30d incurs higher penalty than <=30d", () => {
  const minor = auditClinicalSopDrift({ calibrationOverdueDays: 10, fdaClass: 2 });
  const major = auditClinicalSopDrift({ calibrationOverdueDays: 45, fdaClass: 2 });
  assert.equal(minor.driftPenalty, 15);
  assert.equal(major.driftPenalty, 35);
});

test("10. HIPAA PHI exposure flag triggers 25-point penalty & HIPAA finding", () => {
  const audit = auditClinicalSopDrift({ phiExposed: true, fdaClass: 1 });
  assert.equal(audit.compliant, false);
  assert.equal(audit.driftPenalty, 25);
  assert.match(audit.findings[0], /HIPAA PHI/);
});

test("11. Invalid fdaClass or negative days throw validation errors", () => {
  assert.throws(() => auditClinicalSopDrift({ fdaClass: 4 }), /1, 2, or 3/);
  assert.throws(() => auditClinicalSopDrift({ staleDays: -5 }), /non-negative/);
});

test("12. Teamwork Graph Cypher GraphQL payload confirms zero external egress", () => {
  const gql = buildTeamworkGraphCypherPayload("dev-pump-al2", 3);
  assert.equal(gql.protocol, "atlassian-teamwork-graph/v1");
  assert.equal(gql.runsOnAtlassian, true);
  assert.equal(gql.externalNetworkEgress, false);
  assert.match(gql.query, /cypherQuery/);
});

test("13. Forge issuePanel resolver routes MED-104 and MED-208 contextually", async () => {
  const icu = await panelResolver({ context: { extension: { issue: { key: "MED-104" } } } });
  const rad = await panelResolver({ context: { extension: { issue: { key: "MED-208" } } } });
  assert.equal(icu.trace.decision, "IMMEDIATE_FDA_LOCKDOWN");
  assert.equal(rad.trace.decision, "QUARANTINE_REQUIRED");
});

test("14. Forge Rovo actions execute traceDeviceGraphAction and auditHipaaSopDriftAction", async () => {
  const trace = await traceDeviceGraphAction({ payload: { rootNodeId: "dev-spo2-m9", maxDepth: 2 } });
  const audit = await auditHipaaSopDriftAction({ payload: { sopTitle: "SOP-ICU-09", staleDays: 95, fdaClass: 3 } });
  assert.equal(trace.decision, "SAFE_TO_OPERATE");
  assert.equal(audit.compliant, false);
});

test("15. CLI 3-ward hospital benchmark returns Lockdown, Quarantine, and Safe decisions", () => {
  const bench = runClinicalGraphBenchmark();
  assert.equal(bench.length, 3);
  assert.deepEqual(
    bench.map((b) => b.decision),
    ["IMMEDIATE_FDA_LOCKDOWN", "QUARANTINE_REQUIRED", "SAFE_TO_OPERATE"]
  );
});
