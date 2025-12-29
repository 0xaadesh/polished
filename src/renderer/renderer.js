const { ipcRenderer } = require('electron');

const textInput = document.getElementById('textInput');
const correctBtn = document.getElementById('correctBtn');
const outputText = document.getElementById('outputText');
const copyOutputBtn = document.getElementById('copyOutputBtn');
const btnText = document.getElementById('btnText');
const loadingSpinner = document.getElementById('loadingSpinner');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const settingsBtn = document.getElementById('settingsBtn');
const body = document.body;

let isProcessing = false;

// Theme management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
}

// Correct grammar function
function correctGrammar() {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter some text to correct.');
        return;
    }

    if (isProcessing) {
        return;
    }

    isProcessing = true;
    btnText.textContent = 'PROCESSING';
    loadingSpinner.style.display = 'inline';
    correctBtn.disabled = true;
    outputText.value = '';

    // Send text to main process for grammar correction
    ipcRenderer.send('correct-grammar', text);
}

// Listen for grammar correction result
ipcRenderer.on('grammar-corrected', (event, correctedText) => {
    outputText.value = correctedText;
    isProcessing = false;
    btnText.textContent = 'CORRECT';
    loadingSpinner.style.display = 'none';
    correctBtn.disabled = false;
});

// Listen for grammar correction error
ipcRenderer.on('grammar-error', (event, errorMessage) => {
    alert('Error: ' + errorMessage);
    isProcessing = false;
    btnText.textContent = 'CORRECT';
    loadingSpinner.style.display = 'none';
    correctBtn.disabled = false;
});

// Copy output to clipboard
function copyOutput() {
    const text = outputText.value.trim();
    if (text) {
        ipcRenderer.send('copy-to-clipboard', text);
        // Visual feedback
        const originalText = copyOutputBtn.textContent;
        copyOutputBtn.textContent = 'COPIED';
        setTimeout(() => {
            copyOutputBtn.textContent = 'COPY';
        }, 2000);
    }
}

// Event listeners
correctBtn.addEventListener('click', correctGrammar);
copyOutputBtn.addEventListener('click', copyOutput);
themeToggle.addEventListener('click', toggleTheme);
settingsBtn.addEventListener('click', () => {
    window.location.href = 'settings.html';
});

// Allow Enter key to submit (with Ctrl for new line)
textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        correctGrammar();
    }
});

// Update shortcut display based on platform
function updateShortcutDisplay() {
    const shortcutKeys = document.getElementById('shortcutKeys');
    const platform = process.platform;
    
    if (platform === 'darwin') {
        // Mac: Show ⌃⌥J (Control+Option+J)
        shortcutKeys.textContent = '⌃⌥J';
        shortcutKeys.title = 'Control+Option+J';
    } else {
        // Windows/Linux: Show Ctrl+Alt+J
        shortcutKeys.textContent = 'Ctrl+Alt+J';
    }
}

// Initialize theme on load
initTheme();
updateShortcutDisplay();

