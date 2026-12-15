const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { readChanges } = require('../commitMessage');

test('only staged changes go into a draft when the index has changes', async t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'codex-diff-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd });
  git('init', '-q');
  const file = path.join(cwd, 'file.txt');
  fs.writeFileSync(file, 'staged\n');
  assert.equal(await readChanges('git', cwd), '');
  git('add', 'file.txt');
  fs.appendFileSync(file, 'unstaged\n');
  const staged = await readChanges('git', cwd);
  assert.match(staged, /\+staged/);
  assert.doesNotMatch(staged, /unstaged/);

  // An intent-to-add entry exposes the working diff without creating a commit.
  git('rm', '--cached', '-f', 'file.txt');
  git('add', '-N', 'file.txt');
  assert.match(await readChanges('git', cwd), /\+unstaged/);
  fs.appendFileSync(file, 'large\n'.repeat(10000));
  const large = await readChanges('git', cwd);
  assert.match(large, /Partial diff/);
  assert(large.length < 49000);
});
