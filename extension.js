const vscode = require('vscode');

function activate(context) {
  const disposable = vscode.commands.registerCommand('codexExplorer.addToCodexChat', async (clicked, selection) => {
    const resources = selection?.length ? selection : [clicked];
    const paths = new Set();
    for (const uri of resources) {
      if (uri?.scheme !== 'file' || paths.has(uri.fsPath)) continue;
      try {
        // Pass a directory as one reference. Never enumerate its contents.
        await vscode.commands.executeCommand('chatgpt.addFileToThread', uri);
        paths.add(uri.fsPath);
      } catch (error) {
        vscode.window.showErrorMessage(
          `Could not add ${uri.fsPath} to Codex Chat. Stopped after ${paths.size} item(s). ${error.message}`
        );
        return;
      }
    }
  });
  context.subscriptions.push(disposable);
}

module.exports = { activate };
