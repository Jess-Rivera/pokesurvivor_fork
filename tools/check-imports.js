// tools/check-imports.js: checks each import in pokehades/src against the matrix in import-rules.json.
// Usage: node tools/check-imports.js           list the new violations (exit code 1 if there are any)
//        node tools/check-imports.js --prune   remove the known violations that the code no longer has
// import-violations.json holds the violations from before the matrix. The list can only get shorter.
// check.js runs this on every check, and .claude/hooks/import-guard.js runs it on each edit and each commit.
// A test file (*.test.ts) may import anything.
const fs = require('fs'),
  path = require('path');
const typescript = require('typescript');

const SOURCE = path.join(__dirname, '..', 'pokehades', 'src');
const RULES = JSON.parse(fs.readFileSync(path.join(__dirname, 'import-rules.json'), 'utf8'));
const KNOWN_FILE = path.join(__dirname, 'import-violations.json');
const { SyntaxKind } = typescript;

const isTest = (file) => /\.test\.tsx?$/.test(file);
const isInside = (file, place) => file === place || file.startsWith(place + '/');
// The row of the matrix that a file belongs to, for example "sim". Undefined if the file has no row.
const rowOf = (file) => {
  if (RULES.files[file]) return file;
  const folder = file.split('/')[0];
  return file.includes('/') && RULES.folders[folder] ? folder : undefined;
};
const packageOf = (name) =>
  name
    .split('/')
    .slice(0, name.startsWith('@') ? 2 : 1)
    .join('/');

/** The problems of one file. The file is a path inside pokehades/src, and the text can be newer than the disk. */
function findViolations(file, text) {
  if (isTest(file)) return [];
  const row = rowOf(file);
  if (!row) return [`${file}: this place has no row in tools/import-rules.json`];
  if (!/\.tsx?$/.test(file)) return [];
  const tree = typescript.createSourceFile(file, text, typescript.ScriptTarget.Latest, true);
  const allowed = (RULES.folders[row] || RULES.files[row]).mayImport;
  const problems = new Set();
  const componentNames = new Set();

  for (const { target, typesOnly, names } of importsOf(tree)) {
    const isFile = target.startsWith('.');
    const imported = isFile ? path.posix.join(path.posix.dirname(file), target) : target;
    const importedRow = isFile ? rowOf(imported) : packageOf(target);
    if (importedRow === 'components') names.forEach((name) => componentNames.add(name));
    const isOutside = isFile && !importedRow;
    const isAllowed =
      importedRow === row ||
      allowed.includes('*') ||
      allowed.includes(importedRow) ||
      (typesOnly && allowed.includes(importedRow + ':types'));
    const isPrivate = Object.entries(RULES.onlyImportedBy).some(
      ([place, importers]) => isInside(imported, place) && !importers.some((importer) => isInside(file, importer))
    );
    if (isOutside || !isAllowed || isPrivate) problems.add(`${file} -> ${imported}`);
  }
  if (!RULES.mayWriteComponents.includes(row)) {
    for (const name of writtenNames(tree)) if (componentNames.has(name)) problems.add(`${file} writes ${name}`);
  }
  return [...problems];
}

// Each import and re-export of a file, with import() and the import of a type inside a line.
function importsOf(tree) {
  const found = [];
  const visit = (node) => {
    if (typescript.isImportDeclaration(node)) found.push(readImport(node));
    else if (typescript.isExportDeclaration(node) && node.moduleSpecifier) {
      found.push({ target: node.moduleSpecifier.text, typesOnly: node.isTypeOnly, names: [] });
    } else if (typescript.isCallExpression(node) && node.expression.kind === SyntaxKind.ImportKeyword) {
      // A path that is not plain text cannot be checked, so it counts as a package that no row allows.
      const [argument] = node.arguments;
      const target =
        argument && typescript.isStringLiteralLike(argument) ? argument.text : 'an import() with no fixed path';
      found.push({ target, typesOnly: false, names: [] });
    } else if (typescript.isImportTypeNode(node)) {
      found.push({ target: node.argument.literal.text, typesOnly: true, names: [] });
    }
    typescript.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

function readImport(node) {
  const clause = node.importClause;
  const bindings = clause && clause.namedBindings;
  const parts = bindings && typescript.isNamedImports(bindings) ? bindings.elements : [];
  const names = parts.map((part) => part.name.text);
  if (clause && clause.name) names.push(clause.name.text);
  if (bindings && typescript.isNamespaceImport(bindings)) names.push(bindings.name.text);
  const onlyTypeParts = parts.length > 0 && !clause.name && parts.every((part) => part.isTypeOnly);
  return { target: node.moduleSpecifier.text, typesOnly: Boolean(clause && clause.isTypeOnly) || onlyTypeParts, names };
}

// The first name of each thing that the file assigns to: Position for `Position.x[unit] = 1`.
function writtenNames(tree) {
  const names = new Set();
  const addRoot = (node) => {
    let root = node;
    while (typescript.isPropertyAccessExpression(root) || typescript.isElementAccessExpression(root)) {
      root = root.expression;
    }
    if (typescript.isIdentifier(root)) names.add(root.text);
  };
  const visit = (node) => {
    const isAssignment =
      typescript.isBinaryExpression(node) &&
      node.operatorToken.kind >= SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= SyntaxKind.LastAssignment;
    const isStep =
      (typescript.isPrefixUnaryExpression(node) || typescript.isPostfixUnaryExpression(node)) &&
      [SyntaxKind.PlusPlusToken, SyntaxKind.MinusMinusToken].includes(node.operator);
    if (isAssignment) addRoot(node.left);
    if (isStep) addRoot(node.operand);
    typescript.forEachChild(node, visit);
  };
  visit(tree);
  return names;
}

function sourceFiles(folder = SOURCE) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : [path.relative(SOURCE, file).replace(/\\/g, '/')];
  });
}

const knownViolations = () => JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8'));

/** The violations that are not on the known list. */
const newViolations = (file, text) => {
  const known = knownViolations();
  return findViolations(file, text).filter((problem) => !known.includes(problem));
};

/** All of pokehades/src: the new violations, the known ones that remain, and the known ones that are gone. */
function checkAll() {
  const found = sourceFiles().flatMap((file) => findViolations(file, fs.readFileSync(path.join(SOURCE, file), 'utf8')));
  const known = knownViolations();
  return {
    added: found.filter((problem) => !known.includes(problem)),
    remaining: known.filter((problem) => found.includes(problem)),
    gone: known.filter((problem) => !found.includes(problem)),
  };
}

module.exports = { checkAll, newViolations };

if (require.main === module) {
  const { added, remaining, gone } = checkAll();
  if (process.argv.includes('--prune')) fs.writeFileSync(KNOWN_FILE, JSON.stringify(remaining, null, 2) + '\n');
  else if (gone.length) console.log('Gone, so run --prune:\n  ' + gone.join('\n  '));
  if (added.length) console.log('New violations:\n  ' + added.join('\n  '));
  console.log(`imports: ${added.length} new, ${remaining.length} known`);
  process.exit(added.length ? 1 : 0);
}
