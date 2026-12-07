import {
  auditClinicalSopDrift,
  traceRecallBlastRadius,
} from "./teamworkGraphEngine.mjs";

export async function panelResolver({ context = {} } = {}) {
  const issueKey = context?.extension?.issue?.key || "MED-104";
  const rootNodeId = issueKey === "MED-208" ? "dev-mri-ge7" : "dev-pump-al2";
  const trace = traceRecallBlastRadius({ rootNodeId, maxDepth: 3 });
  return { issueKey, trace };
}

export async function traceDeviceGraphAction({ payload = {} } = {}) {
  const rootNodeId = payload.rootNodeId || "dev-pump-al2";
  const maxDepth = payload.maxDepth || 3;
  return traceRecallBlastRadius({ rootNodeId, maxDepth });
}

export async function auditHipaaSopDriftAction({ payload = {} } = {}) {
  return auditClinicalSopDrift(payload);
}
