// Fills one smoke's verdicts in the #213 Check ledger.md (a slice tool, deleted at the close).
// Usage from the repo root: node "docs/issue-files/issue-213/fill-ledger.js" <verdicts.json>
// verdicts.json: { "smoke": "smoke-x.js", "rows": { "1": ["keep", "area/test"], ... }, "note": "optional text" }
// The progress row's status is counted from the verdicts.
const fs = require('fs');
const ledgerPath = require('path').join(__dirname, 'check-ledger.md');
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let text = fs.readFileSync(ledgerPath, 'utf8');
const start = text.indexOf('## ' + spec.smoke + '\n');
if (start < 0) throw new Error('no section for ' + spec.smoke);
const nextHeading = text.indexOf('\n## ', start + 5);
const end = nextHeading < 0 ? text.length : nextHeading;
let section = text.slice(start, end).replace(/\n+$/, '\n');
let filled = 0;
const counts = {};
section = section.replace(/^\| (\d+) \| (\d+) \| (.*?) \|[^|]*\|[^|]*\|$/gm, (row, number, line, check) => {
  const verdict = spec.rows[number];
  if (!verdict) return row;
  filled++;
  counts[verdict[0]] = (counts[verdict[0]] || 0) + 1;
  return '| ' + number + ' | ' + line + ' | ' + check + ' | ' + verdict[0] + ' | ' + verdict[1] + ' |';
});
const rowCount = (section.match(/^\| \d+ \|/gm) || []).length;
if (filled !== rowCount) throw new Error(spec.smoke + ': filled ' + filled + ' of ' + rowCount + ' rows');
if (spec.note) section += '\n' + spec.note + '\n';
text = text.slice(0, start) + section + (nextHeading < 0 ? '' : '\n' + text.slice(nextHeading + 1));
const words = { keep: 'kept', rewrite: 'rewritten', fold: 'folded', delete: 'deleted' };
const status = 'done: ' + ['keep', 'rewrite', 'fold', 'delete'].map((k) => (counts[k] || 0) + ' ' + words[k]).join(', ');
text = text.replace(new RegExp('(\\| `' + spec.smoke.replace(/\./g, '\\.') + '` \\| \\d+ \\| \\d+ \\| )[^|]*( \\|)'), '$1' + status + '$2');
fs.writeFileSync(ledgerPath, text);
console.log(spec.smoke + ': ' + status);
