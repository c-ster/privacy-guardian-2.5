/**
 * Privacy Guardian 2.5 - Popup JavaScript
 * Handles popup interface interactions and settings
 */

// DOM elements
let mainToggle, statusIndicator, currentSiteSpan, excludeSiteBtn;
let categoryCheckboxes = {};
let categoryCounters = {};
let totalDetections, totalProtected;

// State
let currentSettings = {};
let currentTab = null;

/**
 * Initialize popup when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[PG 2.5 Popup] Initializing...');
  
  // Get DOM elements
  initializeElements();
  
  // Load current settings and tab info
  await loadCurrentState();
  
  // Set up event listeners
  setupEventListeners();
  
  // Update UI
  updateUI();
  
  console.log('[PG 2.5 Popup] Initialization complete');
});

/**
 * Get references to DOM elements
 */
function initializeElements() {
  mainToggle = document.getElementById('mainToggle');
  statusIndicator = document.getElementById('statusIndicator');
  currentSiteSpan = document.getElementById('currentSite');
  excludeSiteBtn = document.getElementById('excludeSiteBtn');
  totalDetections = document.getElementById('totalDetections');
  totalProtected = document.getElementById('totalProtected');
  
  // Category checkboxes and counters
  const categories = ['email', 'phone', 'ssn', 'medical', 'mental'];
  categories.forEach(cat => {
    categoryCheckboxes[cat] = document.getElementById(`cat-${cat}`);
    categoryCounters[cat] = document.getElementById(`count-${cat}`);
  });
}

/**
 * Load current settings and tab information
 */
async function loadCurrentState() {
  try {
    // Get current tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];
    
    // Get settings from background
    const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
    currentSettings = response.settings || {};
    
    // Set default values if not present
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
        totalDetections: 0,
        totalProtected: 0,
        categoryStats: {}
      };
    }
    
  } catch (error) {
    console.error('[PG 2.5 Popup] Error loading state:', error);
  }
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
  // Main toggle
  mainToggle.addEventListener('change', handleMainToggle);
  
  // Category checkboxes
  Object.entries(categoryCheckboxes).forEach(([cat, checkbox]) => {
    checkbox.addEventListener('change', () => handleCategoryToggle(cat, checkbox.checked));
  });
  
  // Site exclusion
  excludeSiteBtn.addEventListener('click', handleExcludeSite);
  
  // Footer buttons
  document.getElementById('optionsBtn').addEventListener('click', openOptionsPage);
  document.getElementById('helpBtn').addEventListener('click', openHelpPage);
  document.getElementById('aboutBtn').addEventListener('click', showAboutDialog);
}

/**
 * Update the UI with current state
 */
function updateUI() {
  // Main toggle
  mainToggle.checked = currentSettings.enabled;
  
  // Status indicator
  const statusDot = statusIndicator.querySelector('.status-dot');
  const statusText = statusIndicator.querySelector('.status-text');
  
  if (currentSettings.enabled) {
    statusDot.classList.remove('inactive');
    statusText.textContent = 'Active';
  } else {
    statusDot.classList.add('inactive');
    statusText.textContent = 'Disabled';
  }
  
  // Current site
  if (currentTab) {
    const hostname = new URL(currentTab.url).hostname;
    currentSiteSpan.textContent = hostname;
    
    // Check if site is excluded
    const isExcluded = currentSettings.excludedDomains.includes(hostname);
    excludeSiteBtn.textContent = isExcluded ? 'Include Site' : 'Exclude Site';
    excludeSiteBtn.classList.toggle('btn-primary', isExcluded);
    excludeSiteBtn.classList.toggle('btn-secondary', !isExcluded);
  }
  
  // Category checkboxes
  const categoryMapping = {
    'email': 'Email Address',
    'phone': 'Phone Number',
    'ssn': 'Social Security Number',
    'medical': 'Medical Information',
    'mental': 'Mental Health Information'
  };
  
  Object.entries(categoryCheckboxes).forEach(([cat, checkbox]) => {
    const categoryName = categoryMapping[cat];
    checkbox.checked = currentSettings.categories[categoryName] !== false;
  });
  
  // Statistics
  const stats = currentSettings.sessionStats || {};
  totalDetections.textContent = stats.totalDetections || 0;
  totalProtected.textContent = stats.totalProtected || 0;
  
  // Category counters
  Object.entries(categoryCounters).forEach(([cat, counter]) => {
    const categoryName = categoryMapping[cat];
    const count = stats.categoryStats?.[categoryName] || 0;
    counter.textContent = count;
    counter.classList.toggle('has-detections', count > 0);
  });
}

/**
 * Handle main toggle change
 */
async function handleMainToggle() {
  const enabled = mainToggle.checked;
  
  try {
    await chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      settings: { enabled }
    });
    
    currentSettings.enabled = enabled;
    updateUI();
    
    console.log('[PG 2.5 Popup] Main toggle updated:', enabled);
    
  } catch (error) {
    console.error('[PG 2.5 Popup] Error updating main toggle:', error);
    // Revert toggle state
    mainToggle.checked = !enabled;
  }
}

/**
 * Handle category toggle change
 */
async function handleCategoryToggle(cat, enabled) {
  const categoryMapping = {
    'email': 'Email Address',
    'phone': 'Phone Number',
    'ssn': 'Social Security Number',
    'medical': 'Medical Information',
    'mental': 'Mental Health Information'
  };
  
  const categoryName = categoryMapping[cat];
  
  try {
    const newCategories = { ...currentSettings.categories };
    newCategories[categoryName] = enabled;
    
    await chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      settings: { categories: newCategories }
    });
    
    currentSettings.categories = newCategories;
    
    console.log('[PG 2.5 Popup] Category toggle updated:', categoryName, enabled);
    
  } catch (error) {
    console.error('[PG 2.5 Popup] Error updating category:', error);
    // Revert checkbox state
    categoryCheckboxes[cat].checked = !enabled;
  }
}

/**
 * Handle site exclusion
 */
async function handleExcludeSite() {
  if (!currentTab) return;
  
  const hostname = new URL(currentTab.url).hostname;
  const isCurrentlyExcluded = currentSettings.excludedDomains.includes(hostname);
  
  try {
    let newExcludedDomains;
    
    if (isCurrentlyExcluded) {
      // Remove from excluded list
      newExcludedDomains = currentSettings.excludedDomains.filter(domain => domain !== hostname);
    } else {
      // Add to excluded list
      newExcludedDomains = [...currentSettings.excludedDomains, hostname];
    }
    
    await chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      settings: { excludedDomains: newExcludedDomains }
    });
    
    currentSettings.excludedDomains = newExcludedDomains;
    updateUI();
    
    console.log('[PG 2.5 Popup] Site exclusion updated:', hostname, !isCurrentlyExcluded);
    
  } catch (error) {
    console.error('[PG 2.5 Popup] Error updating site exclusion:', error);
  }
}

/**
 * Open options page
 */
function openOptionsPage() {
  chrome.runtime.openOptionsPage();
  window.close();
}

/**
 * Open help page
 */
function openHelpPage() {
  chrome.tabs.create({
    url: 'https://github.com/privacy-guardian/help'
  });
  window.close();
}

/**
 * Show about dialog
 */
function showAboutDialog() {
  const aboutText = `Privacy Guardian 2.5

A local-first Chrome extension that detects and protects PII/PHI in LLM prompts.

Features:
• Real-time PII/PHI detection
• Local-only processing (no data sent to servers)
• HIPAA/GDPR compliant
• Pseudonymization and redaction
• Health data protection

Version: 2.5.0
License: MIT

For support and documentation, visit:
https://github.com/privacy-guardian`;

  alert(aboutText);
}

/**
 * Listen for messages from background script
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'STATS_UPDATE') {
    // Update statistics in real-time
    currentSettings.sessionStats = message.stats;
    updateUI();
  }
});
