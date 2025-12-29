# Polished

A minimalistic grammar correction app built with Electron and AI, featuring a Swiss design aesthetic.

## Features

- ✨ AI-powered grammar correction using Groq
- ⌨️ Global keyboard shortcut (Ctrl+Alt+J) to correct clipboard text
- 🌓 Dark/Light mode toggle
- ⚙️ Customizable system prompt and API key settings
- 📋 System tray integration
- 🎨 Swiss minimalistic design

## Installation

### Development

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the app:
   ```bash
   npm start
   ```

### Production Builds

#### Windows Setup (.exe)

Build a Windows installer:
```bash
npm run build:win
```

The installer will be created in the `dist/` directory as `Polished Setup.exe`.

#### macOS DMG

Build a macOS DMG (requires macOS):
```bash
npm run build:mac
```

The DMG file will be created in the `dist/` directory.

#### Build All Platforms

Build for both Windows and macOS:
```bash
npm run build:all
```

**Note:** macOS builds require running on a macOS system. Windows builds can be created on Windows or using Wine on Linux/Mac.

## Configuration

1. Open the app and click the Settings button (⚙)
2. Enter your Groq API key (get it from https://console.groq.com/)
3. Optionally customize the system prompt
4. Click Save

## Usage

### Manual Correction

1. Enter text in the input field
2. Click "CORRECT" or press Ctrl+Enter
3. Copy the corrected text using the "COPY" button

### Global Shortcut

Press **Ctrl+Alt+J** from anywhere on your system to:
- Read text from clipboard
- Correct the grammar
- Copy the corrected text back to clipboard
- Show a notification when complete

## Keyboard Shortcuts

- `Ctrl+Alt+J` (Windows/Linux) or `⌃⌥J` (Mac) - Correct clipboard text (global shortcut)
  - On Mac, this uses Control+Option+J (Option key is equivalent to Alt)
- `Ctrl+Enter` - Correct text in input field (when focused)

## Project Structure

```
grammar-corrector/
├── src/
│   ├── main/              # Main process files
│   │   ├── main.js        # Electron main process
│   │   ├── grammar-service.js
│   │   └── settings-store.js
│   └── renderer/          # Renderer process files
│       ├── index.html
│       ├── settings.html
│       ├── renderer.js
│       ├── settings-renderer.js
│       └── styles.css
├── assets/
│   └── icon.png
└── package.json
```

## License

ISC

