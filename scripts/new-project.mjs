#!/usr/bin/env node
/**
 * Creates a new, isolated video project from src/projects/_template.
 *
 *   npm run new-project -- spring-campaign
 *
 * It creates src/projects/spring-campaign/ and public/projects/spring-campaign/,
 * and registers the project in src/Root.tsx. The new compositions are named
 * SpringCampaign-Landscape, SpringCampaign-Portrait and SpringCampaign-Square.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const fail = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

const projectId = (process.argv[2] ?? "").trim();
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(projectId)) {
  fail(
    "Provide a project name in lower-case kebab-case, for example:\n" +
      "  npm run new-project -- spring-campaign",
  );
}

const pascal = projectId
  .split("-")
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join("");

const templateDir = path.join(root, "src", "projects", "_template");
const projectDir = path.join(root, "src", "projects", projectId);
const publicDir = path.join(root, "public", "projects", projectId);
const rootFile = path.join(root, "src", "Root.tsx");

if (existsSync(projectDir)) {
  fail(`src/projects/${projectId} already exists. Choose another name.`);
}

const rootSource = readFileSync(rootFile, "utf8");
const endMarker = "{/* projects:end */}";
if (!rootSource.includes(endMarker)) {
  fail(`src/Root.tsx no longer contains the "${endMarker}" marker.`);
}

if (rootSource.includes(`${pascal}Compositions`)) {
  fail(`A project named ${pascal} is already registered in src/Root.tsx.`);
}

// 1. Copy the template and replace its placeholders.
cpSync(templateDir, projectDir, { recursive: true });

const rewrite = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewrite(full);
      continue;
    }

    const updated = readFileSync(full, "utf8")
      .replaceAll("project-template", projectId)
      .replaceAll("ProjectTemplate", pascal);
    writeFileSync(full, updated);
  }
};

rewrite(projectDir);

// 2. Create the project's media folder.
mkdirSync(publicDir, { recursive: true });
writeFileSync(path.join(publicDir, ".gitkeep"), "");

// 3. Register the project in src/Root.tsx.
const importLine = `import { ${pascal}Compositions } from "./projects/${projectId}";`;
const imports = [...rootSource.matchAll(/^import .*;$/gm)];
const lastImport = imports.at(-1);
const insertAt = lastImport.index + lastImport[0].length;
const indent =
  /^([ \t]*)\{\/\* projects:end \*\/\}/m.exec(rootSource)?.[1] ?? "      ";

const withImport = `${rootSource.slice(0, insertAt)}\n${importLine}${rootSource.slice(insertAt)}`;
writeFileSync(
  rootFile,
  withImport.replace(
    endMarker,
    `<${pascal}Compositions />\n${indent}${endMarker}`,
  ),
);

console.log(`
Created project "${projectId}".

  Code    src/projects/${projectId}/
  Media   public/projects/${projectId}/
  IDs     ${pascal}-Landscape, ${pascal}-Portrait, ${pascal}-Square

Next: run "npm run dev" to preview it, or "npm run check" to validate.
`);
