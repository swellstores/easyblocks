import { spawnSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, "dist-packages");

const PACKAGES = [
  {
    name: "@lololabs/easyblocks-core",
    tarball: "lololabs-easyblocks-core-1.0.0.tgz",
    expectedCoreDep: null,
  },
  {
    name: "@lololabs/easyblocks-canvas",
    tarball: "lololabs-easyblocks-canvas-1.0.0.tgz",
    expectedCoreDep: "^1.0.0",
  },
  {
    name: "@lololabs/easyblocks-editor",
    tarball: "lololabs-easyblocks-editor-1.0.0.tgz",
    expectedCoreDep: "^1.0.0",
  },
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const spec of PACKAGES) {
  const result =
    process.platform === "win32"
      ? spawnSync(
          "cmd.exe",
          [
            "/d",
            "/c",
            "pnpm",
            "--filter",
            spec.name,
            "pack",
            "--pack-destination",
            outDir,
          ],
          { cwd: rootDir, stdio: "inherit" }
        )
      : spawnSync(
          "pnpm",
          ["--filter", spec.name, "pack", "--pack-destination", outDir],
          { cwd: rootDir, stdio: "inherit" }
        );

  if (result.status !== 0) {
    console.error(`Failed to pack ${spec.name}`);
    process.exit(result.status ?? 1);
  }

  const tgzPath = path.join(outDir, spec.tarball);
  if (!fs.existsSync(tgzPath)) {
    console.error(`Expected tarball not found: ${tgzPath}`);
    process.exit(1);
  }

  const rawManifest = execFileSync(
    "tar",
    ["-xOf", tgzPath, "package/package.json"],
    { encoding: "utf8" }
  );
  const pkg = JSON.parse(rawManifest);

  if (pkg.name !== spec.name) {
    throw new Error(`Unexpected package name in ${spec.tarball}: ${pkg.name}`);
  }
  if (pkg.version !== "1.0.0") {
    throw new Error(
      `Unexpected package version in ${spec.tarball}: ${pkg.version}`
    );
  }
  if (pkg.publishConfig?.access !== "public") {
    throw new Error(`Missing publishConfig.access="public" in ${spec.tarball}`);
  }

  const deps = pkg.dependencies ?? {};
  for (const [depName, depVersion] of Object.entries(deps)) {
    if (typeof depVersion === "string" && depVersion.startsWith("workspace:")) {
      throw new Error(
        `Leaked workspace protocol dependency in ${spec.tarball}: ${depName}@${depVersion}`
      );
    }
    if (depName.startsWith("@swell/") || depName.startsWith("@easyblocks/")) {
      throw new Error(
        `Leaked private/upstream dependency in ${spec.tarball}: ${depName}@${depVersion}`
      );
    }
  }

  if (
    spec.expectedCoreDep &&
    deps["@lololabs/easyblocks-core"] !== spec.expectedCoreDep
  ) {
    throw new Error(
      `Expected @lololabs/easyblocks-core@${spec.expectedCoreDep} in ${spec.tarball}, got ${deps["@lololabs/easyblocks-core"]}`
    );
  }

  const sizeKb = (fs.statSync(tgzPath).size / 1024).toFixed(1);
  console.log(
    `Verified ${spec.tarball} (${sizeKb} KB) — dependencies: ${JSON.stringify(
      deps
    )}`
  );
}
