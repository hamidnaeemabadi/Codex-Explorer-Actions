const vscode = require('vscode');
const assert = require('node:assert/strict');

// Run only against an isolated fixture with a staged retry-count change.
exports.run = async () => {
  const root = vscode.workspace.workspaceFolders[0].uri;
  const git = (await vscode.extensions.getExtension('vscode.git').activate()).getAPI(1);
  const repo = await git.openRepository(root);
  assert(repo);
  await repo.status();
  assert.equal(repo.inputBox.value, '');
  const diff = await repo.diff(true);
  assert.match(diff, /^diff --git a\/retry.js b\/retry.js\nnew file mode 100644\nindex [a-f0-9.]+\n--- \/dev\/null\n\+\+\+ b\/retry.js\n@@ -0,0 \+1 @@\n\+const retries = 3;\n$/);
  await vscode.commands.executeCommand('codexExplorer.generateCommitMessage', root, [], new vscode.CancellationTokenSource().token);
  console.log('Generated draft:', repo.inputBox.value);
  assert.match(repo.inputBox.value, /retr/i);
  assert.match(repo.inputBox.value, /^[^\n]+\n\n\S/);
  assert.doesNotMatch(repo.inputBox.value, /^- /m);
  assert.doesNotMatch(repo.inputBox.value, /unrelated/i);
};
