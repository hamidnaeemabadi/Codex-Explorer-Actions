# Codex Explorer Actions

## Generate a commit message

In a trusted local Git workspace, open **Source Control** and click the sparkle icon inside the commit message box. If several generators are available, choose **Generate Commit Message with Codex** from the dropdown. You can also run **Generate Commit Message with Codex** from the Command Palette. GitHub Copilot can stay disabled.

The inline button uses VS Code’s proposed `contribSourceControlInputBoxMenu` API. For local builds, open **Preferences: Configure Runtime Arguments**, add `"hamid-naeemabadi.codex-explorer"` to the `"enable-proposed-api"` array in `argv.json`, then fully quit and reopen VS Code.

The command sends the staged Git diff to Codex. If nothing is staged, it uses tracked working tree changes. Stage new files to include them. Review your diff for secrets before generating. For large changes, Codex receives a file summary and a partial diff. Stage smaller groups for more precise drafts.

Codex drafts a short Conventional Commit subject followed by a blank line and a detailed body. The body explains what changed and how it affects behavior, with a separate paragraph for each distinct change.

The extension asks before replacing an existing draft and preserves edits made during generation. It never stages or commits files.

Requires VS Code’s built-in Git extension and a recent Codex CLI on PATH. Run `codex login` and restart VS Code after installing the CLI. Generation runs in an ephemeral, read-only session with shell and app tools disabled, using CLI authentication and default model settings.

## Add to Codex Chat

Right-click a local file, folder, or multiple selected items in VS Code Explorer and choose **Add to Codex Chat**. The official OpenAI Codex extension handles the chat and the references. Review them before sending.

Each directory is passed as one path. This Explorer action does not read files, expand directories, or submit prompts. Remote and virtual resources are excluded.

This local extension depends on the Codex command `chatgpt.addFileToThread`. Codex updates may change how it handles paths. To remove the menu, uninstall **Codex Explorer Actions**.

## Build the VSIX

With Node.js and npm installed, run these commands from the project root. If you already have `vsce` installed, skip the first line.

```sh
npm install --global @vscode/vsce
vsce package --allow-missing-repository --skip-license
```

The flags let you package this local extension without a repository URL or license file. The output is `codex-explorer-<version>.vsix` in the project root, using the version from `package.json`.
