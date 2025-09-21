/**
 * Privacy Guardian 2.5 - Options Page JavaScript
 */

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[PG 2.5 Options] Initializing options page...');
  
  try {
    await loadSettings();
    setupEventListeners();
    updateUI();
    console.log('[PG 2.5 Options] Options page initialized successfully');
  } catch (error) {
    console.error('[PG 2.5 Options] Failed to initialize:', error);
  }
});

let currentSettings = {};

/**
 * Load current settings from storage
 */
async function loadSettings() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
    currentSettings = response.settings || {};
    
    // Set defaults if not present
    if (!currentSettings.enabled) currentSettings.enabled = true;
    if (!currentSettings.categories) {
      currentSettings.categories = {
        'Email Address': true,
        'Phone Number': true,
        'Social Security Number': true,
        'Credit Card Number': true,
        'Date of Birth': true,
        'Address': true,
        'Medical Information': true,
        'Mental Health Information': true
      };
    }
    if (!currentSettings.excludedDomains) currentSettings.excludedDomains = [];
    if (!currentSettings.sessionStats) {
      currentSettings.sessionStats = {
        totalScans: 0,
        totalDetections: 0,
        totalProtected: 0,
        risksPrevented: 0
      };
    }
    
  } catch (error) {
    console.error('[PG 2.5 Options] Error loading settings:', error);
  }
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
  // General settings
  document.getElementById('enabledGlobally')?.addEventListener('change', handleGlobalToggle);
  document.getElementById('showRiskWarnings')?.addEventListener('change', handleRiskWarningsToggle);
  document.getElementById('pseudonymizationEnabled')?.addEventListener('change', handlePseudonymizationToggle);
  
  // Category checkboxes
  const categories = ['email', 'phone', 'ssn', 'credit', 'dob', 'address', 'medical', 'mental'];
  categories.forEach(cat => {
    const checkbox = document.getElementById(`cat-${cat}`);
    if (checkbox) {
      checkbox.addEventListener('change', () => handleCategoryToggle(cat, checkbox.checked));
    }
  });
  
  // Site management
  document.getElementById('addSiteBtn')?.addEventListener('click', handleAddSite);
  document.getElementById('newSiteInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddSite();
  });
  
  // Advanced settings
  document.getElementById('sensitivitySlider')?.addEventListener('input', handleSensitivityChange);
  document.getElementById('debounceSlider')?.addEventListener('input', handleDebounceChange);
  
  // Footer buttons
  document.getElementById('resetBtn')?.addEventListener('click', handleReset);
  document.getElementById('exportBtn')?.addEventListener('click', handleExport);
  document.getElementById('importBtn')?.addEventListener('click', handleImport);
  document.getElementById('saveBtn')?.addEventListener('click', handleSave);
  document.getElementById('helpLink')?.addEventListener('click', handleHelp);
}

/**
 * Update UI with current settings
 */
function updateUI() {
  // General settings
  const enabledGlobally = document.getElementById('enabledGlobally');
  if (enabledGlobally) enabledGlobally.checked = currentSettings.enabled;
  
  const showRiskWarnings = document.getElementById('showRiskWarnings');
  if (showRiskWarnings) showRiskWarnings.checked = currentSettings.showRiskWarnings !== false;
  
  const pseudonymizationEnabled = document.getElementById('pseudonymizationEnabled');
  if (pseudonymizationEnabled) pseudonymizationEnabled.checked = currentSettings.pseudonymizationEnabled !== false;
  
  // Status indicator
  const statusDot = document.querySelector('.status-dot');
  const statusText = document.querySelector('.status-text');
  if (statusDot && statusText) {
    if (currentSettings.enabled) {
      statusDot.style.background = '#4caf50';
      statusText.textContent = 'Active';
    } else {
      statusDot.style.background = '#f44336';
      statusText.textContent = 'Disabled';
    }
  }
  
  // Category checkboxes
  const categoryMapping = {
    'email': 'Email Address',
    'phone': 'Phone Number',
    'ssn': 'Social Security Number',
    'credit': 'Credit Card Number',
    'dob': 'Date of Birth',
    'address': 'Address',
    'medical': 'Medical Information',
    'mental': 'Mental Health Information'
  };
  
  Object.entries(categoryMapping).forEach(([id, categoryName]) => {
    const checkbox = document.getElementById(`cat-${id}`);
    if (checkbox) {
      checkbox.checked = currentSettings.categories[categoryName] !== false;
    }
  });
  
  // Excluded sites
  updateExcludedSitesList();
  
  // Statistics
  const stats = currentSettings.sessionStats || {};
  const totalScans = document.getElementById('totalScans');
  const totalDetections = document.getElementById('totalDetections');
  const totalProtected = document.getElementById('totalProtected');
  const risksPrevented = document.getElementById('risksPrevented');
  
  if (totalScans) totalScans.textContent = stats.totalScans || 0;
  if (totalDetections) totalDetections.textContent = stats.totalDetections || 0;
  if (totalProtected) totalProtected.textContent = stats.totalProtected || 0;
  if (risksPrevented) risksPrevented.textContent = stats.risksPrevented || 0;
  
  // Advanced settings
  const sensitivitySlider = document.getElementById('sensitivitySlider');
  const sensitivityValue = document.getElementById('sensitivityValue');
  if (sensitivitySlider && sensitivityValue) {
    const sensitivity = currentSettings.sensitivity || 75;
    sensitivitySlider.value = sensitivity;
    sensitivityValue.textContent = `${sensitivity}%`;
  }
  
  const debounceSlider = document.getElementById('debounceSlider');
  const debounceValue = document.getElementById('debounceValue');
  if (debounceSlider && debounceValue) {
    const debounce = currentSettings.debounceDelay || 500;
    debounceSlider.value = debounce;
    debounceValue.textContent = `${debounce}ms`;
  }
}

/**
 * Handle global enable/disable toggle
 */
async function handleGlobalToggle() {
  const enabled = document.getElementById('enabledGlobally').checked;
  currentSettings.enabled = enabled;
  await saveSettings();
  updateUI();
}

/**
 * Handle risk warnings toggle
 */
async function handleRiskWarningsToggle() {
  const enabled = document.getElementById('showRiskWarnings').checked;
  currentSettings.showRiskWarnings = enabled;
  await saveSettings();
}

/**
 * Handle pseudonymization toggle
 */
async function handlePseudonymizationToggle() {
  const enabled = document.getElementById('pseudonymizationEnabled').checked;
  currentSettings.pseudonymizationEnabled = enabled;
  await saveSettings();
}

/**
 * Handle category toggle
 */
async function handleCategoryToggle(categoryId, enabled) {
  const categoryMapping = {
    'email': 'Email Address',
    'phone': 'Phone Number',
    'ssn': 'Social Security Number',
    'credit': 'Credit Card Number',
    'dob': 'Date of Birth',
    'address': 'Address',
    'medical': 'Medical Information',
    'mental': 'Mental Health Information'
  };
  
  const categoryName = categoryMapping[categoryId];
  if (categoryName) {
    currentSettings.categories[categoryName] = enabled;
    await saveSettings();
  }
}

/**
 * Handle adding excluded site
 */
async function handleAddSite() {
  const input = document.getElementById('newSiteInput');
  const domain = input.value.trim().toLowerCase();
  
  if (!domain) return;
  
  // Basic domain validation
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
    alert('Please enter a valid domain (e.g., example.com)');
    return;
  }
  
  if (!currentSettings.excludedDomains.includes(domain)) {
    currentSettings.excludedDomains.push(domain);
    await saveSettings();
    updateExcludedSitesList();
    input.value = '';
  }
}

/**
 * Update excluded sites list
 */
function updateExcludedSitesList() {
  const excludedList = document.getElementById('excludedList');
  if (!excludedList) return;
  
  if (currentSettings.excludedDomains.length === 0) {
    excludedList.innerHTML = '<div class="empty-state">No excluded sites</div>';
  } else {
    excludedList.innerHTML = currentSettings.excludedDomains.map(domain => `
      <div class="excluded-site-item" style="display: flex; justify-content: space-between; align-items: center; padding: 8px; background: white; border: 1px solid #e9ecef; border-radius: 4px; margin-bottom: 8px;">
        <span>${domain}</span>
        <button onclick="removeSite('${domain}')" style="background: #dc3545; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">Remove</button>
      </div>
    `).join('');
  }
}

/**
 * Remove excluded site
 */
window.removeSite = async function(domain) {
  currentSettings.excludedDomains = currentSettings.excludedDomains.filter(d => d !== domain);
  await saveSettings();
  updateExcludedSitesList();
};

/**
 * Handle sensitivity slider change
 */
function handleSensitivityChange() {
  const slider = document.getElementById('sensitivitySlider');
  const value = document.getElementById('sensitivityValue');
  if (slider && value) {
    value.textContent = `${slider.value}%`;
    currentSettings.sensitivity = parseInt(slider.value);
  }
}

/**
 * Handle debounce slider change
 */
function handleDebounceChange() {
  const slider = document.getElementById('debounceSlider');
  const value = document.getElementById('debounceValue');
  if (slider && value) {
    value.textContent = `${slider.value}ms`;
    currentSettings.debounceDelay = parseInt(slider.value);
  }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
  try {
    await chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      settings: currentSettings
    });
  } catch (error) {
    console.error('[PG 2.5 Options] Error saving settings:', error);
  }
}

/**
 * Handle reset to defaults
 */
async function handleReset() {
  if (confirm('Reset all settings to defaults? This cannot be undone.')) {
    currentSettings = {
      enabled: true,
      showRiskWarnings: true,
      pseudonymizationEnabled: true,
      categories: {
        'Email Address': true,
        'Phone Number': true,
        'Social Security Number': true,
        'Credit Card Number': true,
        'Date of Birth': true,
        'Address': true,
        'Medical Information': true,
        'Mental Health Information': true
      },
      excludedDomains: [],
      sensitivity: 75,
      debounceDelay: 500
    };
    
    await saveSettings();
    updateUI();
    alert('Settings reset to defaults.');
  }
}

/**
 * Handle export settings
 */
function handleExport() {
  const dataStr = JSON.stringify(currentSettings, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = 'privacy-guardian-settings.json';
  link.click();
  
  URL.revokeObjectURL(url);
}

/**
 * Handle import settings
 */
function handleImport() {
  const fileInput = document.getElementById('importFile');
  fileInput.click();
  
  fileInput.onchange = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async function(e) {
      try {
        const importedSettings = JSON.parse(e.target.result);
        currentSettings = { ...currentSettings, ...importedSettings };
        await saveSettings();
        updateUI();
        alert('Settings imported successfully.');
      } catch (error) {
        alert('Error importing settings. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };
}

/**
 * Handle save button
 */
async function handleSave() {
  await saveSettings();
  
  // Show save confirmation
  const saveBtn = document.getElementById('saveBtn');
  const originalText = saveBtn.textContent;
  saveBtn.textContent = 'Saved!';
  saveBtn.style.background = '#28a745';
  
  setTimeout(() => {
    saveBtn.textContent = originalText;
    saveBtn.style.background = '';
  }, 2000);
}

/**
 * Handle help link
 */
function handleHelp() {
  chrome.tabs.create({
    url: 'https://github.com/privacy-guardian/help'
  });
}
