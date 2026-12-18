// @ts-check
/* eslint-disable @typescript-eslint/no-var-requires */
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const SKIP_DIRS = new Set(["node_modules", "es", "cjs"]);
const HAS_EXTENSION_RE = /\.(?:[cm]?js|json|css|d\.[cm]?ts)$/i;

/**
 * Checks whether a filesystem path exists and is a regular file.
 * @param {string} targetPath
 * @returns {boolean}
 */
function isFile(targetPath) {
  try {
    return fs.statSync(targetPath).isFile();
  } catch {
    return false;
  }
}

/**
 * Recursively collects all `.d.ts` files under `dir`.
 * @param {string} dir
 * @param {string[]} out
 * @returns {string[]}
 */
function collectDtsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) {
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        collectDtsFiles(path.join(dir, entry.name), out);
      }
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".d.ts")) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

/**
 * Resolves an extensionless relative `.d.ts` module specifier to an explicit `.js` or `/index.js` specifier.
 * @param {string} filePath
 * @param {string} spec
 * @returns {string}
 */
function resolveRelativeDtsSpecifier(filePath, spec) {
  const isRelative =
    spec === "." ||
    spec === ".." ||
    spec.startsWith("./") ||
    spec.startsWith("../");
  if (!isRelative || HAS_EXTENSION_RE.test(spec)) {
    return spec;
  }

  const dir = path.dirname(filePath);
  const trimmed = spec.endsWith("/") ? spec.slice(0, -1) : spec;

  if (!spec.endsWith("/") && isFile(path.resolve(dir, `${trimmed}.d.ts`))) {
    return `${spec}.js`;
  }
  if (isFile(path.resolve(dir, trimmed, "index.d.ts"))) {
    return trimmed === "." ? "./index.js" : `${trimmed}/index.js`;
  }

  throw new Error(
    `Cannot resolve relative .d.ts specifier "${spec}" from "${filePath}"`
  );
}

/**
 * Rewrites relative module specifiers in a single `.d.ts` file if needed.
 * @param {string} filePath
 * @returns {boolean}
 */
function rewriteDtsFile(filePath) {
  const original = fs.readFileSync(filePath, "utf8");
  const sf = ts.createSourceFile(
    filePath,
    original,
    ts.ScriptTarget.Latest,
    true
  );

  /** @type {Array<{ start: number; end: number; replacement: string }>} */
  const edits = [];

  /** @param {ts.Node} node */
  function visit(node) {
    /** @type {ts.StringLiteral | null} */
    let literal = null;
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      literal = node.moduleSpecifier;
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      literal = node.argument.literal;
    } else if (
      ts.isExternalModuleReference(node) &&
      ts.isStringLiteral(node.expression)
    ) {
      literal = node.expression;
    }

    if (literal) {
      const nextSpec = resolveRelativeDtsSpecifier(filePath, literal.text);
      if (nextSpec !== literal.text) {
        edits.push({
          start: literal.getStart(sf),
          end: literal.getEnd(),
          replacement: JSON.stringify(nextSpec),
        });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);

  if (edits.length === 0) {
    return false;
  }

  edits.sort((a, b) => b.start - a.start);
  let updated = original;
  for (const edit of edits) {
    updated =
      updated.slice(0, edit.start) + edit.replacement + updated.slice(edit.end);
  }

  if (updated !== original) {
    fs.writeFileSync(filePath, updated, "utf8");
    return true;
  }
  return false;
}

const targetDirs = process.argv.slice(2);
if (targetDirs.length === 0) {
  console.error("Usage: node fix-dts-specifiers.cjs <dir> [...dirs]");
  process.exit(1);
}

for (const rawDir of targetDirs) {
  const absDir = path.resolve(process.cwd(), rawDir);
  const files = collectDtsFiles(absDir);
  for (const filePath of files) {
    rewriteDtsFile(filePath);
  }
}
