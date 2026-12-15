const vscode = require('vscode');
const { readChanges, generateMessage } = require('./commitMessage');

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
  context.subscriptions.push(disposable,
    vscode.commands.registerCommand('codexExplorer.generateCommitMessage', generateCommitMessage)
  );
}

module.exports = { activate };

const pending = new Set();

async function generateCommitMessage(sourceControl) {
  if (!vscode.workspace.isTrusted) return;
  const { window } = vscode;
  try {
    const git = (await vscode.extensions.getExtension('vscode.git')?.activate())?.getAPI(1);
    const repos = git?.repositories.filter(repo => repo.rootUri.scheme === 'file') ?? [];
    let repo;
    if (sourceControl?.rootUri) {
      repo = repos.find(item => item.rootUri.fsPath === sourceControl.rootUri.fsPath);
    } else if (repos.length > 1) {
      const choice = await window.showQuickPick(repos.map(item => ({
        label: item.rootUri.fsPath, repo: item
      })), { placeHolder: 'Choose a repository for the commit message' });
      if (!choice) return;
      repo = choice.repo;
    } else {
      repo = repos[0];
    }
    if (!repo) return window.showWarningMessage('Open a local Git repository first.');

    const cwd = repo.rootUri.fsPath;
    if (pending.has(cwd)) return;
    pending.add(cwd);
    try {
      const original = repo.inputBox.value;
      if (original.trim() && await window.showWarningMessage(
        'Replace the current commit message with a Codex draft?', { modal: true }, 'Replace'
      ) !== 'Replace') return;

      await window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Generating commit message with Codex',
        cancellable: true
      }, async (_, token) => {
        const controller = new AbortController();
        const listener = token.onCancellationRequested(() => controller.abort());
        try {
          const changes = await readChanges(git.git.path, cwd, controller.signal);
          if (!changes) {
            window.showInformationMessage('No tracked changes. Stage new files to include them.');
            return;
          }
          const draft = await generateMessage(changes, controller.signal);
          if (token.isCancellationRequested) return;
          if (repo.inputBox.value !== original) {
            window.showInformationMessage('Kept your edits to the commit message.');
            return;
          }
          repo.inputBox.value = draft;
        } catch (error) {
          if (!token.isCancellationRequested) throw error;
        } finally {
          listener.dispose();
        }
      });
    } finally {
      pending.delete(cwd);
    }
  } catch (error) {
    window.showErrorMessage(`Could not generate commit message. ${error.message}`);
  }
}
