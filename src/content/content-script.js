/**
 * Privacy Guardian 2.5 - Content Script
 * Monitors LLM input fields and provides real-time PII/PHI protection
 */

console.log('🛡️ Privacy Guardian 2.5 content script loaded on:', window.location.href);
console.log('🛡️ Current hostname:', window.location.hostname);

// Global state
let currentFindings = [];
let activeTextarea = null;
let uiContainer = null;
let detectionTimeout = null;
let isProcessing = false;

const DEBOUNCE_DELAY = 500;

// LLM site selectors - Updated based on actual ChatGPT structure
const SITE_SELECTORS = {
  'chat.openai.com': '#prompt-textarea',
  'chatgpt.com': '#prompt-textarea', // New ChatGPT domain
  'gemini.google.com': '.ql-editor[contenteditable="true"]',
  'claude.ai': 'div[contenteditable="true"]',
  'www.perplexity.ai': 'textarea[placeholder*="Ask"]',
  'copilot.microsoft.com': 'textarea[aria-label*="Ask"]'
};

// Fallback selectors to try if primary fails
const FALLBACK_SELECTORS = [
  '#prompt-textarea',
  'div#prompt-textarea',
  '.ProseMirror',
  'div[contenteditable="true"]',
  'p[contenteditable="true"]',
  'textarea[placeholder*="message"]',
  'textarea[placeholder*="ask"]',
  'textarea[placeholder*="prompt"]',
  'textarea[aria-label*="message"]',
  'textarea[aria-label*="prompt"]',
  '[data-testid*="composer"]'
];

/**
 * Initialize Privacy Guardian on the page
 */
function initializePrivacyGuardian() {
  console.log('[PG 2.5] Initializing Privacy Guardian...');
  
  // Find and attach to text input
  findAndAttachToInput();
  
  // Set up mutation observer for dynamic content
  const observer = new MutationObserver(() => {
    if (!activeTextarea) {
      findAndAttachToInput();
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/**
 * Find and attach to the appropriate input field
 */
function findAndAttachToInput() {
  const hostname = window.location.hostname;
  console.log('[PG 2.5] Looking for input field on:', hostname);
  
  // Try site-specific selector first
  const selector = SITE_SELECTORS[hostname];
  let textarea = null;
  
  if (selector) {
    textarea = document.querySelector(selector);
    console.log('[PG 2.5] Site-specific selector result:', !!textarea);
  }
  
  // If no textarea found, try fallback selectors
  if (!textarea) {
    console.log('[PG 2.5] Trying fallback selectors...');
    for (const fallbackSelector of FALLBACK_SELECTORS) {
      textarea = document.querySelector(fallbackSelector);
      if (textarea) {
        console.log('[PG 2.5] Found with fallback selector:', fallbackSelector);
        break;
      }
    }
  }
  
  if (textarea && !textarea.dataset.pgAttached) {
    console.log('[PG 2.5] Attaching to input field:', textarea.tagName, textarea.className);
    attachToTextarea(textarea);
  } else if (!textarea) {
    console.log('[PG 2.5] No suitable input field found');
  } else {
    console.log('[PG 2.5] Input field already attached');
  }
}

/**
 * Attach Privacy Guardian to a textarea
 */
function attachToTextarea(textarea) {
  activeTextarea = textarea;
  textarea.dataset.pgAttached = 'true';
  
  // Create UI container
  createUIContainer(textarea);
  
  // Add event listeners
  textarea.addEventListener('input', handleInput);
  textarea.addEventListener('keydown', handleKeydown);
  textarea.addEventListener('paste', handlePaste);
  
  console.log('[PG 2.5] Successfully attached to input field');
}

/**
 * Create the UI container for notifications and controls
 */
function createUIContainer(textarea) {
  // Remove existing container if present
  if (uiContainer) {
    uiContainer.remove();
  }
  
  uiContainer = document.createElement('div');
  uiContainer.className = 'pg-ui-container';
  uiContainer.innerHTML = `
    <div class="pg-notification-bar" style="display: none;">
      <div class="pg-notification-content">
        <svg class="pg-shield-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        </svg>
        <span class="pg-notification-text">Sensitive information detected</span>
      </div>
      <div class="pg-notification-actions">
        <button class="pg-btn pg-btn-primary" id="pg-pseudonymize-btn">Pseudonymize</button>
        <button class="pg-btn pg-btn-secondary" id="pg-redact-btn">Redact</button>
        <button class="pg-btn pg-btn-text" id="pg-dismiss-btn">Dismiss</button>
      </div>
    </div>
    <div class="pg-highlights-container" style="display: none;"></div>
  `;
  
  // Insert UI container near the textarea
  const parent = textarea.parentElement;
  parent.insertBefore(uiContainer, textarea.nextSibling);
  
  // Add event listeners to buttons
  document.getElementById('pg-pseudonymize-btn')?.addEventListener('click', handlePseudonymize);
  document.getElementById('pg-redact-btn')?.addEventListener('click', handleRedact);
  document.getElementById('pg-dismiss-btn')?.addEventListener('click', handleDismiss);
}

/**
 * Handle input events
 */
function handleInput(event) {
  if (isProcessing) return;
  
  const text = getTextContent(event.target);
  
  // Debounce the detection
  clearTimeout(detectionTimeout);
  detectionTimeout = setTimeout(() => {
    scanText(text);
  }, DEBOUNCE_DELAY);
}

/**
 * Handle keydown events (especially Enter key)
 */
function handleKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey && currentFindings.length > 0) {
    event.preventDefault();
    event.stopPropagation();
    showRiskDialog();
  }
}

/**
 * Handle paste events
 */
function handlePaste(event) {
  setTimeout(() => {
    const text = getTextContent(event.target);
    scanText(text);
  }, 100);
}

/**
 * Get text content from various input types
 */
function getTextContent(element) {
  if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
    return element.value;
  } else if (element.contentEditable === 'true' || element.id === 'prompt-textarea') {
    // For ProseMirror editors like ChatGPT, get text from the container
    return element.textContent || element.innerText || '';
  } else if (element.classList.contains('ProseMirror')) {
    return element.textContent || element.innerText || '';
  }
  return '';
}

/**
 * Set text content for various input types
 */
function setTextContent(element, text) {
  if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
    element.value = text;
  } else if (element.contentEditable === 'true') {
    element.textContent = text;
  }
  
  // Trigger input event
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Send text to background for scanning
 */
async function scanText(text) {
  if (!text.trim()) {
    hideNotification();
    currentFindings = [];
    return;
  }
  
  console.log('[PG 2.5] Scanning text:', text.substring(0, 100) + '...');
  
  try {
    isProcessing = true;
    
    console.log('[PG 2.5] Sending message to background...');
    const response = await chrome.runtime.sendMessage({
      type: 'SCAN_TEXT',
      text: text
    });
    
    console.log('[PG 2.5] Received response:', response);
    
    if (response.error) {
      console.error('[PG 2.5] Scan error:', response.error);
      return;
    }
    
    currentFindings = response.findings || [];
    
    if (currentFindings.length > 0) {
      showNotification(currentFindings);
      highlightFindings(text, currentFindings);
    } else {
      hideNotification();
    }
    
    // Handle security threats
    if (response.threats && response.threats.length > 0) {
      handleSecurityThreats(response.threats);
    }
    
  } catch (error) {
    console.error('[PG 2.5] Error scanning text:', error);
  } finally {
    isProcessing = false;
  }
}

/**
 * Show notification bar
 */
function showNotification(findings) {
  const notificationBar = uiContainer?.querySelector('.pg-notification-bar');
  if (!notificationBar) return;
  
  const text = notificationBar.querySelector('.pg-notification-text');
  const count = findings.length;
  const hasHealthInfo = findings.some(f => 
    f.category.includes('Medical') || f.category.includes('Mental Health')
  );
  
  if (hasHealthInfo) {
    text.textContent = `${count} sensitive health item(s) detected - High Risk`;
    notificationBar.classList.add('pg-health-warning');
  } else {
    text.textContent = `${count} sensitive item(s) detected`;
    notificationBar.classList.remove('pg-health-warning');
  }
  
  notificationBar.style.display = 'flex';
}

/**
 * Hide notification bar
 */
function hideNotification() {
  const notificationBar = uiContainer?.querySelector('.pg-notification-bar');
  if (notificationBar) {
    notificationBar.style.display = 'none';
  }
  
  const highlightsContainer = uiContainer?.querySelector('.pg-highlights-container');
  if (highlightsContainer) {
    highlightsContainer.style.display = 'none';
  }
}

/**
 * Highlight detected findings in the text
 */
function highlightFindings(text, findings) {
  const highlightsContainer = uiContainer?.querySelector('.pg-highlights-container');
  if (!highlightsContainer) return;
  
  let highlightedHtml = '';
  let lastIndex = 0;
  
  // Sort findings by position
  const sortedFindings = [...findings].sort((a, b) => a.index - b.index);
  
  for (const finding of sortedFindings) {
    // Add text before the finding
    highlightedHtml += escapeHtml(text.substring(lastIndex, finding.index));
    
    // Add highlighted finding
    const categoryClass = getCategoryClass(finding.category);
    highlightedHtml += `<span class="pg-highlight ${categoryClass}" title="${finding.category}: ${finding.confidence}% confidence">${escapeHtml(finding.value)}</span>`;
    
    lastIndex = finding.index + finding.value.length;
  }
  
  // Add remaining text
  highlightedHtml += escapeHtml(text.substring(lastIndex));
  
  highlightsContainer.innerHTML = `<div class="pg-text-preview">${highlightedHtml}</div>`;
  highlightsContainer.style.display = 'block';
}

/**
 * Get CSS class for finding category
 */
function getCategoryClass(category) {
  const classMap = {
    'Email Address': 'pg-highlight-email',
    'Phone Number': 'pg-highlight-phone',
    'Social Security Number': 'pg-highlight-ssn',
    'Credit Card Number': 'pg-highlight-credit',
    'Date of Birth': 'pg-highlight-date',
    'Address': 'pg-highlight-address',
    'Medical Information': 'pg-highlight-medical',
    'Mental Health Information': 'pg-highlight-mental'
  };
  
  return classMap[category] || 'pg-highlight-default';
}

/**
 * Handle pseudonymization
 */
async function handlePseudonymize() {
  if (!activeTextarea || currentFindings.length === 0) return;
  
  try {
    const text = getTextContent(activeTextarea);
    
    const response = await chrome.runtime.sendMessage({
      type: 'PSEUDONYMIZE_TEXT',
      text: text,
      findings: currentFindings
    });
    
    if (response.error) {
      console.error('[PG 2.5] Pseudonymization error:', response.error);
      return;
    }
    
    setTextContent(activeTextarea, response.text);
    hideNotification();
    currentFindings = [];
    
  } catch (error) {
    console.error('[PG 2.5] Error during pseudonymization:', error);
  }
}

/**
 * Handle redaction
 */
async function handleRedact() {
  if (!activeTextarea || currentFindings.length === 0) return;
  
  try {
    const text = getTextContent(activeTextarea);
    
    const response = await chrome.runtime.sendMessage({
      type: 'REDACT_TEXT',
      text: text,
      findings: currentFindings
    });
    
    if (response.error) {
      console.error('[PG 2.5] Redaction error:', response.error);
      return;
    }
    
    setTextContent(activeTextarea, response.text);
    hideNotification();
    currentFindings = [];
    
  } catch (error) {
    console.error('[PG 2.5] Error during redaction:', error);
  }
}

/**
 * Handle dismiss
 */
function handleDismiss() {
  hideNotification();
}

/**
 * Show risk dialog when user tries to submit with sensitive data
 */
function showRiskDialog() {
  const hasHealthInfo = currentFindings.some(f => 
    f.category.includes('Medical') || f.category.includes('Mental Health')
  );
  
  const findingsList = currentFindings.map(f => 
    `• ${f.category}: ${f.value}`
  ).join('\n');
  
  const message = hasHealthInfo 
    ? `⚠️ HIGH RISK: Health information detected!\n\n${findingsList}\n\nSharing health data with AI systems may violate HIPAA and expose you to privacy risks.\n\nRecommended: Use Pseudonymize or Redact before submitting.`
    : `🛡️ Sensitive information detected:\n\n${findingsList}\n\nRecommended: Use Pseudonymize or Redact before submitting.`;
  
  if (confirm(message + '\n\nClick OK to submit anyway, or Cancel to review options.')) {
    // User chose to submit anyway - allow the original action
    activeTextarea.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true
    }));
  }
}

/**
 * Handle security threats
 */
function handleSecurityThreats(threats) {
  for (const threat of threats) {
    console.warn('[PG 2.5] Security threat detected:', threat);
    
    if (threat.severity === 'high') {
      alert('🚨 Security Alert: Potential malicious content detected in your prompt. Please review your input.');
    }
  }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializePrivacyGuardian);
} else {
  initializePrivacyGuardian();
}
