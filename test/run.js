const vscode = require('vscode');
const assert = require('node:assert/strict');

exports.run = async () => {
  const root = vscode.workspace.workspaceFolders[0].uri;
  const file = vscode.Uri.joinPath(root, 'a.txt');
  const folder = vscode.Uri.joinPath(root, 'sub folder');
  const id = 'codexExplorer.addToCodexChat';
  const extension = vscode.extensions.getExtension('hamid-naeemabadi.codex-explorer');
  assert.equal(extension.packageJSON.contributes.menus['explorer/context'][0].command, id);
  await extension.activate();
  const commands = await vscode.commands.getCommands();
  assert(commands.includes('chatgpt.addFileToThread'));
  for (const args of [[file], [folder], [file, [file, folder]]]) {
    await vscode.commands.executeCommand(id, ...args);
    console.log('Command returned for', args[0].fsPath, args[1]?.length ?? 1);
  }
};
