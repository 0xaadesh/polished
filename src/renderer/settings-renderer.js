const { ipcRenderer } = require('electron');

const apiKeyInput = document.getElementById('apiKeyInput');
const systemPromptInput = document.getElementById('systemPromptInput');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const resetPromptBtn = document.getElementById('resetPromptBtn');
const backBtn = document.getElementById('backBtn');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const body = document.body;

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

// Load settings
function loadSettings() {
    ipcRenderer.send('get-settings');
}

// Save settings
function saveSettings() {
    const settings = {
        apiKey: apiKeyInput.value.trim(),
        systemPrompt: systemPromptInput.value.trim()
    };
    
    if (!settings.apiKey) {
        alert('Please enter a Groq API key.');
        return;
    }
    
    if (!settings.systemPrompt) {
        alert('Please enter a system prompt.');
        return;
    }
    
    ipcRenderer.send('save-settings', settings);
}

// Reset prompt to default
function resetPrompt() {
    ipcRenderer.send('get-default-prompt');
}

// Listen for settings loaded
ipcRenderer.on('settings-loaded', (event, settings) => {
    apiKeyInput.value = settings.apiKey || '';
    systemPromptInput.value = settings.systemPrompt || '';
});

// Listen for default prompt
ipcRenderer.on('default-prompt', (event, prompt) => {
    systemPromptInput.value = prompt;
});

// Listen for save result
ipcRenderer.on('settings-saved', (event, success) => {
    if (success) {
        alert('Settings saved successfully!');
        window.location.href = 'index.html';
    } else {
        alert('Failed to save settings.');
    }
});

// Event listeners
saveBtn.addEventListener('click', saveSettings);
cancelBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
});
backBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
});
resetPromptBtn.addEventListener('click', resetPrompt);
themeToggle.addEventListener('click', toggleTheme);

// Load settings on page load
loadSettings();
initTheme();

