import { traceRecallBlastRadius } from "./teamworkGraphEngine.mjs";

export function runClinicalGraphBenchmark() {
  return [
    traceRecallBlastRadius({ rootNodeId: "dev-pump-al2", maxDepth: 3 }),
    traceRecallBlastRadius({ rootNodeId: "dev-mri-ge7", maxDepth: 2 }),
    traceRecallBlastRadius({ rootNodeId: "dev-spo2-m9", maxDepth: 2 }),
  ];
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("cliGraphDemo.mjs")) {
  const results = runClinicalGraphBenchmark();
  console.log(JSON.stringify(results, null, 2));
}
