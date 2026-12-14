# Codex Explorer Actions

Right-click a local file, folder, or multiple selected items in VS Code Explorer and choose **Add to Codex Chat**. The official OpenAI Codex extension handles the chat and the references. Review them before sending.

Each directory is passed as one path. This extension does not read files, expand directories, or submit prompts. Remote and virtual resources are excluded.

This local extension depends on the Codex command `chatgpt.addFileToThread`. Codex updates may change how it handles paths. To remove the menu, uninstall **Codex Explorer Actions**.

## Build the VSIX

With Node.js and npm installed, run these commands from the project root. If you already have `vsce` installed, skip the first line.

```sh
npm install --global @vscode/vsce
vsce package --allow-missing-repository --skip-license
```

The flags let you package this local extension without a repository URL or license file. The output is `codex-explorer-<version>.vsix` in the project root, using the version from `package.json`.
