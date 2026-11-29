#!/usr/bin/env node
/**
 * Verifies that video projects stay isolated:
 *
 * - a file in src/projects/<a>/ never imports from src/projects/<b>/
 * - src/lib/ never imports from src/projects/
 * - a project only reads media from public/projects/<itself>/ or public/shared/
 *
 * Run with `npm run check`.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const projectsDir = path.join(src, "projects");
const libDir = path.join(src, "lib");

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return walk(full);
    }

    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });

const importPattern = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
const assetPattern = /["'`]projects\/([^/"'`$]+)\//g;
const resolverPattern = /createProjectAssets\(\s*["']([^"']+)["']\s*\)/g;

const isInside = (file, dir) => !path.relative(dir, file).startsWith("..");
const problems = [];

for (const file of walk(src)) {
  const source = readFileSync(file, "utf8");
  const display = path.relative(root, file);
  const ownProject = isInside(file, projectsDir)
    ? path.relative(projectsDir, file).split(path.sep)[0]
    : null;

  for (const [, specifier] of source.matchAll(importPattern)) {
    if (!specifier.startsWith(".")) {
      continue;
    }

    const target = path.resolve(path.dirname(file), specifier);
    if (!isInside(target, projectsDir)) {
      continue;
    }

    const targetProject = path.relative(projectsDir, target).split(path.sep)[0];
    if (isInside(file, libDir)) {
      problems.push(
        `${display}: the shared library imports from project "${targetProject}".`,
      );
    } else if (ownProject && targetProject !== ownProject) {
      problems.push(
        `${display}: imports from another project ("${targetProject}").`,
      );
    }
  }

  if (ownProject) {
    // The template refers to itself through a placeholder that new-project replaces.
    const expected = ownProject.startsWith("_template")
      ? "project-template"
      : ownProject;
    for (const pattern of [assetPattern, resolverPattern]) {
      for (const [, referenced] of source.matchAll(pattern)) {
        if (referenced !== expected) {
          problems.push(
            `${display}: reads assets of another project ("${referenced}").`,
          );
        }
      }
    }
  }
}

if (problems.length > 0) {
  console.error("Project isolation check failed:\n");
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }

  console.error(
    "\nMove shared code to src/lib/ and shared media to public/shared/.\n",
  );
  process.exit(1);
}

console.log("Project isolation check passed.");
