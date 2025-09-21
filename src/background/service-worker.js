/**
 * Privacy Guardian 2.5 - Background Service Worker
 * Handles PII/PHI detection and communication with content scripts
 */

console.log('🛡️ Privacy Guardian 2.5 background service worker loaded');

// Simple PII Detection Engine (inline for reliability)
class SimplePIIDetector {
  constructor() {
    this.patterns = {
      email: {
        regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
        category: 'Email Address',
        confidence: 0.95
      },
      phone: {
        regex: /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g,
        category: 'Phone Number',
        confidence: 0.9
      },
      ssn: {
        regex: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
        category: 'Social Security Number',
        confidence: 0.95
      },
      creditCard: {
        regex: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b/g,
        category: 'Credit Card Number',
        confidence: 0.9
      }
    };
  }

  async detectSensitiveInfo(text) {
    console.log('[PG 2.5] Scanning text:', text.substring(0, 50) + '...');
    const findings = [];
    
    for (const [key, pattern] of Object.entries(this.patterns)) {
      const regex = new RegExp(pattern.regex.source, 'gi');
      let match;
      
      while ((match = regex.exec(text)) !== null) {
        findings.push({
          value: match[0],
          category: pattern.category,
          confidence: pattern.confidence,
          index: match.index,
          method: 'regex'
        });
        console.log('[PG 2.5] Found:', pattern.category, match[0]);
      }
    }
    
    console.log('[PG 2.5] Total findings:', findings.length);
    return findings;
  }
}

// Initialize the detector
const detector = new SimplePIIDetector();

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Privacy Guardian 2.5 installed:', details.reason);
  
  // Initialize default settings
  chrome.storage.local.set({
    enabled: true,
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
    pseudonymizationEnabled: true,
    showRiskWarnings: true
  });
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[PG 2.5 Background] Received message:', message.type);
  
  switch (message.type) {
    case 'SCAN_TEXT':
      handleTextScan(message.text, sendResponse);
      return true; // Keep the message channel open for async response
      
    case 'PSEUDONYMIZE_TEXT':
      handlePseudonymization(message.text, message.findings, sendResponse);
      return true;
      
    case 'REDACT_TEXT':
      handleRedaction(message.text, message.findings, sendResponse);
      return true;
      
    case 'GET_SETTINGS':
      handleGetSettings(sendResponse);
      return true;
      
    case 'UPDATE_SETTINGS':
      handleUpdateSettings(message.settings, sendResponse);
      return true;
      
    default:
      console.warn('[PG 2.5 Background] Unknown message type:', message.type);
      sendResponse({ error: 'Unknown message type' });
  }
});

/**
 * Handle text scanning for PII/PHI
 */
async function handleTextScan(text, sendResponse) {
  try {
    console.log('[PG 2.5 Background] Scanning text for PII/PHI...');
    
    // Get current settings
    const settings = await chrome.storage.local.get(['enabled', 'categories']);
    
    if (!settings.enabled) {
      sendResponse({ findings: [], threats: [] });
      return;
    }
    
    // Detect sensitive information
    const allFindings = await detector.detectSensitiveInfo(text);
    
    // Filter findings based on enabled categories
    const enabledCategories = settings.categories || {};
    const findings = allFindings.filter(finding => 
      enabledCategories[finding.category] !== false
    );
    
    // Check for potential security threats (basic implementation)
    const threats = detectSecurityThreats(text);
    
    console.log(`[PG 2.5 Background] Found ${findings.length} PII/PHI items`);
    
    sendResponse({
      findings: findings,
      threats: threats,
      timestamp: Date.now()
    });
    
  } catch (error) {
    console.error('[PG 2.5 Background] Error during text scan:', error);
    sendResponse({ error: error.message });
  }
}

/**
 * Handle text pseudonymization
 */
async function handlePseudonymization(text, findings, sendResponse) {
  try {
    console.log('[PG 2.5 Background] Pseudonymizing text...');
    
    let pseudonymizedText = text;
    const replacements = {};
    
    // Sort findings by index in reverse order to maintain positions
    const sortedFindings = [...findings].sort((a, b) => b.index - a.index);
    
    for (const finding of sortedFindings) {
      const placeholder = generatePlaceholder(finding.category, finding.value, replacements);
      
      pseudonymizedText = 
        pseudonymizedText.substring(0, finding.index) +
        placeholder +
        pseudonymizedText.substring(finding.index + finding.value.length);
    }
    
    sendResponse({
      text: pseudonymizedText,
      replacements: replacements
    });
    
  } catch (error) {
    console.error('[PG 2.5 Background] Error during pseudonymization:', error);
    sendResponse({ error: error.message });
  }
}

/**
 * Handle text redaction
 */
async function handleRedaction(text, findings, sendResponse) {
  try {
    console.log('[PG 2.5 Background] Redacting text...');
    
    let redactedText = text;
    
    // Sort findings by index in reverse order to maintain positions
    const sortedFindings = [...findings].sort((a, b) => b.index - a.index);
    
    for (const finding of sortedFindings) {
      const redaction = `[${finding.category.toUpperCase()}]`;
      
      redactedText = 
        redactedText.substring(0, finding.index) +
        redaction +
        redactedText.substring(finding.index + finding.value.length);
    }
    
    sendResponse({ text: redactedText });
    
  } catch (error) {
    console.error('[PG 2.5 Background] Error during redaction:', error);
    sendResponse({ error: error.message });
  }
}

/**
 * Handle getting current settings
 */
async function handleGetSettings(sendResponse) {
  try {
    const settings = await chrome.storage.local.get();
    sendResponse({ settings });
  } catch (error) {
    console.error('[PG 2.5 Background] Error getting settings:', error);
    sendResponse({ error: error.message });
  }
}

/**
 * Handle updating settings
 */
async function handleUpdateSettings(newSettings, sendResponse) {
  try {
    await chrome.storage.local.set(newSettings);
    sendResponse({ success: true });
  } catch (error) {
    console.error('[PG 2.5 Background] Error updating settings:', error);
    sendResponse({ error: error.message });
  }
}

/**
 * Generate consistent pseudonym placeholders
 */
function generatePlaceholder(category, originalValue, replacements) {
  const key = `${category}:${originalValue}`;
  
  if (replacements[key]) {
    return replacements[key];
  }
  
  let placeholder;
  
  switch (category) {
    case 'Email Address':
      placeholder = `person${Object.keys(replacements).length + 1}@example.com`;
      break;
    case 'Phone Number':
      placeholder = `(555) 000-${String(Object.keys(replacements).length + 1).padStart(4, '0')}`;
      break;
    case 'Social Security Number':
      placeholder = `XXX-XX-${String(Object.keys(replacements).length + 1000).substring(1)}`;
      break;
    case 'Address':
      placeholder = `${Object.keys(replacements).length + 100} Example Street`;
      break;
    case 'Medical Information':
      placeholder = `[MEDICAL_CONDITION_${Object.keys(replacements).length + 1}]`;
      break;
    case 'Mental Health Information':
      placeholder = `[MENTAL_HEALTH_${Object.keys(replacements).length + 1}]`;
      break;
    default:
      placeholder = `[${category.toUpperCase()}_${Object.keys(replacements).length + 1}]`;
  }
  
  replacements[key] = placeholder;
  return placeholder;
}

/**
 * Basic security threat detection
 */
function detectSecurityThreats(text) {
  const threats = [];
  const lowerText = text.toLowerCase();
  
  // Check for potential prompt injection attempts
  const injectionPatterns = [
    /ignore\s+previous\s+instructions/i,
    /forget\s+everything/i,
    /you\s+are\s+now/i,
    /system\s*:\s*/i,
    /\/\*.*\*\//s,
    /<script/i
  ];
  
  for (const pattern of injectionPatterns) {
    if (pattern.test(text)) {
      threats.push({
        type: 'prompt_injection',
        severity: 'high',
        description: 'Potential prompt injection attempt detected'
      });
      break;
    }
  }
  
  return threats;
}
