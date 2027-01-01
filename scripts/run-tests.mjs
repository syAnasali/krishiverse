import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const outDir = path.join(root, ".test-dist");
const srcRoot = path.join(root, "src");

fs.rmSync(outDir, { recursive: true, force: true });

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts")) {
      results.push(full);
    }
  }
  return results;
}

const testFiles = walk(path.join(root, "tests")).filter((f) =>
  f.endsWith(".test.ts")
);

const files = [
  ...walk(path.join(srcRoot, "lib")),
  ...walk(path.join(srcRoot, "data")),
  ...testFiles,
];

for (const file of files) {
  const rel = path.relative(root, file);
  const outFile = path.join(outDir, rel).replace(/\.ts$/, ".mjs");
  const source = fs.readFileSync(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      esModuleInterop: true,
      skipLibCheck: true,
    },
  });

  // Resolve "@/*" imports and local extensionless relative imports to ".mjs"
  const rewritten = outputText.replace(
    /((?:import|export)\s+(?:[^"']*?from\s+)?["'])([^"']+)(["'])/g,
    (full, prefix, specifier, suffix) => {
      if (specifier.startsWith("node:") || (!specifier.startsWith("@/") && !specifier.startsWith("."))) {
        return full;
      }
      const targetBase = specifier.startsWith("@/")
        ? path.join(outDir, "src", specifier.slice(2))
        : path.resolve(path.dirname(outFile), specifier);

      const srcBase = specifier.startsWith("@/")
        ? path.join(srcRoot, specifier.slice(2))
        : path.resolve(path.dirname(file), specifier);

      let resolved = targetBase;
      if (fs.existsSync(`${srcBase}.ts`)) {
        resolved = `${targetBase}.mjs`;
      } else if (fs.existsSync(path.join(srcBase, "index.ts"))) {
        resolved = path.join(targetBase, "index.mjs");
      } else if (!targetBase.endsWith(".mjs")) {
        resolved = `${targetBase}.mjs`;
      }

      let relSpec = path.relative(path.dirname(outFile), resolved).replace(/\\/g, "/");
      if (!relSpec.startsWith(".")) relSpec = `./${relSpec}`;
      return `${prefix}${relSpec}${suffix}`;
    }
  );

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, rewritten, "utf8");
}

const testEntries = testFiles.map((file) =>
  path.join(outDir, path.relative(root, file)).replace(/\.ts$/, ".mjs")
);
const result = spawnSync(process.execPath, ["--test", ...testEntries], {
  stdio: "inherit",
});

fs.rmSync(outDir, { recursive: true, force: true });
process.exit(result.status ?? 1);
