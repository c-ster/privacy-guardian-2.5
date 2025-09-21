/**
 * Privacy Guardian 2.5 - Working Content Script
 * Detects PII/PHI and shows notifications
 */

console.log('🛡️ Privacy Guardian 2.5 content script loaded');

// Global state
let currentFindings = [];
let notificationBar = null;
let isProcessing = false;

// PII Detection patterns
const PII_PATTERNS = {
  ssn: {
    regex: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    category: 'Social Security Number',
    confidence: 0.95
  },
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
  creditCard: {
    regex: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b/g,
    category: 'Credit Card Number',
    confidence: 0.9
  },
  address: {
    regex: /\b\d+\s+[A-Za-z0-9\s,.-]+(?:street|st|avenue|ave|road|rd|drive|dr|lane|ln|boulevard|blvd|court|ct|place|pl|way|circle|cir|parkway|pkwy)\b/gi,
    category: 'Physical Address',
    confidence: 0.8
  },
  zipCode: {
    regex: /\b\d{5}(?:-\d{4})?\b/g,
    category: 'ZIP Code',
    confidence: 0.7
  }
};

// Medical/Health Information Keywords
const MEDICAL_KEYWORDS = [
  // Common Medications
  'statin', 'statins', 'atorvastatin', 'lipitor', 'simvastatin', 'zocor', 'rosuvastatin', 'crestor',
  'metformin', 'glucophage', 'insulin', 'lisinopril', 'amlodipine', 'metoprolol', 'losartan',
  'hydrochlorothiazide', 'omeprazole', 'prilosec', 'levothyroxine', 'synthroid', 'albuterol',
  'sertraline', 'zoloft', 'fluoxetine', 'prozac', 'escitalopram', 'lexapro', 'alprazolam', 'xanax',
  'lorazepam', 'ativan', 'clonazepam', 'klonopin', 'gabapentin', 'neurontin', 'tramadol',
  'oxycodone', 'hydrocodone', 'vicodin', 'morphine', 'fentanyl', 'adderall', 'ritalin',
  'warfarin', 'coumadin', 'aspirin', 'ibuprofen', 'acetaminophen', 'tylenol', 'prednisone',
  
  // Medical Conditions
  'diabetes', 'diabetic', 'hypertension', 'high blood pressure', 'heart disease', 'stroke',
  'cancer', 'tumor', 'chemotherapy', 'radiation', 'asthma', 'copd', 'emphysema', 'pneumonia',
  'arthritis', 'fibromyalgia', 'lupus', 'multiple sclerosis', 'parkinsons', 'alzheimers',
  'dementia', 'epilepsy', 'seizure', 'migraine', 'depression', 'anxiety', 'bipolar',
  'schizophrenia', 'ptsd', 'adhd', 'autism', 'thyroid', 'kidney disease', 'liver disease',
  'hepatitis', 'hiv', 'aids', 'tuberculosis', 'covid', 'coronavirus', 'influenza', 'flu',
  
  // Medical Procedures
  'surgery', 'operation', 'biopsy', 'colonoscopy', 'endoscopy', 'mri', 'ct scan', 'x-ray',
  'ultrasound', 'mammogram', 'pap smear', 'blood test', 'urine test', 'ekg', 'echocardiogram',
  'angioplasty', 'bypass', 'transplant', 'dialysis', 'chemotherapy', 'radiation therapy',
  
  // Body Parts/Symptoms
  'chest pain', 'shortness of breath', 'nausea', 'vomiting', 'diarrhea', 'constipation',
  'headache', 'dizziness', 'fatigue', 'fever', 'cough', 'sore throat', 'rash', 'swelling',
  'joint pain', 'back pain', 'abdominal pain', 'muscle pain', 'numbness', 'tingling',
  
  // Healthcare Providers
  'doctor', 'physician', 'cardiologist', 'oncologist', 'psychiatrist', 'psychologist',
  'therapist', 'surgeon', 'specialist', 'hospital', 'clinic', 'emergency room', 'er',
  'urgent care', 'pharmacy', 'pharmacist', 'nurse', 'medical center'
];

// Mental Health Keywords
const MENTAL_HEALTH_KEYWORDS = [
  'depression', 'depressed', 'anxiety', 'anxious', 'panic attack', 'bipolar', 'manic',
  'schizophrenia', 'psychosis', 'hallucination', 'delusion', 'ptsd', 'trauma', 'abuse',
  'suicide', 'suicidal', 'self-harm', 'cutting', 'eating disorder', 'anorexia', 'bulimia',
  'ocd', 'obsessive', 'compulsive', 'adhd', 'autism', 'aspergers', 'therapy', 'therapist',
  'psychiatrist', 'psychologist', 'counseling', 'counselor', 'antidepressant', 'mood stabilizer',
  'antipsychotic', 'benzodiazepine', 'ssri', 'snri', 'mental health', 'psychiatric',
  'inpatient', 'outpatient', 'rehab', 'rehabilitation', 'addiction', 'substance abuse',
  'alcoholism', 'drug abuse', 'withdrawal', 'detox', 'recovery', 'relapse'
];

/**
 * Detect PII in text
 */
function detectPII(text) {
  const findings = [];
  
  for (const [key, pattern] of Object.entries(PII_PATTERNS)) {
    const regex = new RegExp(pattern.regex.source, 'gi');
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      // Skip very short matches for address detection
      if (key === 'address' && match[0].length < 10) continue;
      
      findings.push({
        value: match[0],
        category: pattern.category,
        confidence: pattern.confidence,
        index: match.index,
        type: key
      });
      console.log('🛡️ Found PII:', pattern.category, match[0]);
    }
  }
  
  // Additional address detection patterns
  const additionalAddressPatterns = [
    // City, State ZIP format
    /\b[A-Za-z\s]+,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/g,
    // Street number + name without street type
    /\b\d+\s+[A-Za-z0-9\s]{3,25}\b(?=\s*,|\s*\n|\s*$)/g
  ];
  
  additionalAddressPatterns.forEach((regex, index) => {
    let match;
    while ((match = regex.exec(text)) !== null) {
      // Avoid duplicates and very short matches
      if (match[0].length > 8 && !findings.some(f => f.value === match[0])) {
        findings.push({
          value: match[0],
          category: 'Physical Address',
          confidence: 0.75,
          index: match.index,
          type: 'address'
        });
        console.log('🛡️ Found Address (pattern ' + (index + 2) + '):', match[0]);
      }
    }
  });
  
  // Medical keyword detection
  const lowerText = text.toLowerCase();
  MEDICAL_KEYWORDS.forEach(keyword => {
    const regex = new RegExp('\\b' + keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (!findings.some(f => f.value.toLowerCase() === match[0].toLowerCase())) {
        findings.push({
          value: match[0],
          category: 'Medical Information',
          confidence: 0.85,
          index: match.index,
          type: 'medical'
        });
        console.log('🛡️ Found Medical Info:', match[0]);
      }
    }
  });
  
  // Mental health keyword detection
  MENTAL_HEALTH_KEYWORDS.forEach(keyword => {
    const regex = new RegExp('\\b' + keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (!findings.some(f => f.value.toLowerCase() === match[0].toLowerCase())) {
        findings.push({
          value: match[0],
          category: 'Mental Health Information',
          confidence: 0.90,
          index: match.index,
          type: 'mentalHealth'
        });
        console.log('🛡️ Found Mental Health Info:', match[0]);
      }
    }
  });
  
  return findings;
}

/**
 * Create notification bar
 */
function createNotificationBar() {
  if (notificationBar) return notificationBar;
  
  notificationBar = document.createElement('div');
  notificationBar.id = 'pg-notification-bar';
  notificationBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #ff6b6b, #ee5a24);
    color: white;
    padding: 12px 20px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    font-weight: 600;
    z-index: 10000;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    border-bottom: 3px solid #c44569;
    display: none;
    align-items: center;
    justify-content: space-between;
    animation: pgPulse 2s infinite;
  `;
  
  // Add CSS animation for pulsing effect
  if (!document.getElementById('pg-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'pg-notification-styles';
    style.textContent = `
      @keyframes pgPulse {
        0% { box-shadow: 0 2px 10px rgba(0,0,0,0.2); }
        50% { box-shadow: 0 2px 15px rgba(0,0,0,0.4), 0 0 20px rgba(255,107,107,0.3); }
        100% { box-shadow: 0 2px 10px rgba(0,0,0,0.2); }
      }
    `;
    document.head.appendChild(style);
  }
  
  const textSpan = document.createElement('span');
  textSpan.id = 'pg-notification-text';
  
  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = 'display: flex; gap: 10px; align-items: center;';
  
  const pseudonymizeBtn = document.createElement('button');
  pseudonymizeBtn.textContent = 'Pseudonymize';
  pseudonymizeBtn.style.cssText = `
    background: rgba(255,255,255,0.2);
    border: 1px solid rgba(255,255,255,0.3);
    color: white;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
  `;
  pseudonymizeBtn.onclick = () => pseudonymizeText();
  
  const redactBtn = document.createElement('button');
  redactBtn.textContent = 'Redact';
  redactBtn.style.cssText = pseudonymizeBtn.style.cssText;
  redactBtn.onclick = () => redactText();
  
  const dismissBtn = document.createElement('button');
  dismissBtn.textContent = '✕';
  dismissBtn.style.cssText = `
    background: transparent;
    border: none;
    color: white;
    font-size: 16px;
    cursor: pointer;
    padding: 4px 8px;
    opacity: 0.8;
  `;
  dismissBtn.onclick = () => hideNotification();
  
  buttonContainer.appendChild(pseudonymizeBtn);
  buttonContainer.appendChild(redactBtn);
  buttonContainer.appendChild(dismissBtn);
  
  notificationBar.appendChild(textSpan);
  notificationBar.appendChild(buttonContainer);
  
  document.body.appendChild(notificationBar);
  return notificationBar;
}

/**
 * Show notification
 */
function showNotification(findings) {
  const bar = createNotificationBar();
  const textSpan = document.getElementById('pg-notification-text');
  
  const count = findings.length;
  const categories = [...new Set(findings.map(f => f.category))];
  
  // Determine risk level and styling
  const hasSSN = categories.includes('Social Security Number');
  const hasMedical = categories.includes('Medical Information');
  const hasMentalHealth = categories.includes('Mental Health Information');
  const hasHealthInfo = hasMedical || hasMentalHealth;
  
  if (hasSSN || hasMentalHealth) {
    textSpan.innerHTML = `🚨 <strong>HIGH RISK:</strong> ${count} sensitive item(s) detected including ${hasSSN ? 'SSN' : 'mental health info'}`;
    bar.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
  } else if (hasHealthInfo) {
    textSpan.innerHTML = `🏥 <strong>HEALTH DATA:</strong> ${count} medical item(s) detected - HIPAA Protected`;
    bar.style.background = 'linear-gradient(135deg, #f39c12, #e67e22)';
  } else {
    textSpan.innerHTML = `⚠️ ${count} sensitive item(s) detected: ${categories.join(', ')}`;
    bar.style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a24)';
  }
  
  bar.style.display = 'flex';
  
  // Notification is now persistent until user takes action
  // No auto-hide timeout
}

/**
 * Hide notification
 */
function hideNotification() {
  if (notificationBar) {
    notificationBar.style.display = 'none';
  }
}

/**
 * Pseudonymize text (replace with contextual alternatives)
 */
function pseudonymizeText() {
  const inputElement = getActiveInput();
  if (!inputElement || currentFindings.length === 0) return;
  
  const originalText = getTextContent(inputElement);
  
  // Check if this contains medical/health information for contextual pseudonymization
  const hasMedicalInfo = currentFindings.some(f => f.type === 'medical' || f.type === 'mentalHealth');
  
  let pseudonymizedText;
  if (hasMedicalInfo) {
    // Use contextual pseudonymization for medical queries
    pseudonymizedText = getContextualPseudonym(originalText, currentFindings);
  } else {
    // Use standard placeholder replacement for other PII
    pseudonymizedText = originalText;
    currentFindings.forEach(finding => {
      const placeholder = getPseudonymPlaceholder(finding.type);
      pseudonymizedText = pseudonymizedText.replace(finding.value, placeholder);
    });
  }
  
  setTextContent(inputElement, pseudonymizedText);
  hideNotification();
  console.log('🛡️ Text pseudonymized:', hasMedicalInfo ? 'contextual' : 'standard');
}

/**
 * Redact text (replace with [REDACTED])
 */
function redactText() {
  const inputElement = getActiveInput();
  if (!inputElement || currentFindings.length === 0) return;
  
  let text = getTextContent(inputElement);
  
  currentFindings.forEach(finding => {
    text = text.replace(finding.value, '[REDACTED]');
  });
  
  setTextContent(inputElement, text);
  hideNotification();
  console.log('🛡️ Text redacted');
}

/**
 * Get pseudonym placeholder for PII type
 */
function getPseudonymPlaceholder(type) {
  const placeholders = {
    ssn: 'XXX-XX-XXXX',
    email: 'user@example.com',
    phone: '(555) 123-4567',
    creditCard: 'XXXX-XXXX-XXXX-XXXX',
    address: '123 Main Street',
    zipCode: 'XXXXX',
    medical: '[MEDICAL_CONDITION]',
    mentalHealth: '[MENTAL_HEALTH_INFO]'
  };
  return placeholders[type] || '[PLACEHOLDER]';
}

/**
 * Get contextual pseudonymization for medical/health queries
 */
function getContextualPseudonym(originalText, findings) {
  // Family member names for medical context
  const familyMembers = [
    'uncle Henry', 'aunt Helen', 'cousin Sarah', 'brother Mike', 'sister Lisa',
    'uncle Bob', 'aunt Mary', 'cousin John', 'nephew David', 'niece Emma',
    'grandfather', 'grandmother', 'father-in-law', 'mother-in-law'
  ];
  
  // Randomly select a family member
  const familyMember = familyMembers[Math.floor(Math.random() * familyMembers.length)];
  
  let pseudonymizedText = originalText;
  
  // Replace first-person references with third-person family member references
  const firstPersonPatterns = [
    { pattern: /\bmy\b/gi, replacement: `my ${familyMember}'s` },
    { pattern: /\bI\s+have\b/gi, replacement: `My ${familyMember} has` },
    { pattern: /\bI\s+am\b/gi, replacement: `My ${familyMember} is` },
    { pattern: /\bI\s+take\b/gi, replacement: `My ${familyMember} takes` },
    { pattern: /\bI\s+was\b/gi, replacement: `My ${familyMember} was` },
    { pattern: /\bI\s+will\b/gi, replacement: `My ${familyMember} will` },
    { pattern: /\bI\s+should\b/gi, replacement: `My ${familyMember} should` },
    { pattern: /\bI\s+need\b/gi, replacement: `My ${familyMember} needs` },
    { pattern: /\bI'm\b/gi, replacement: `My ${familyMember} is` },
    { pattern: /\bI've\b/gi, replacement: `My ${familyMember} has` },
    { pattern: /\bme\b/gi, replacement: `my ${familyMember}` }
  ];
  
  // Apply first-person to third-person transformations
  firstPersonPatterns.forEach(({ pattern, replacement }) => {
    pseudonymizedText = pseudonymizedText.replace(pattern, replacement);
  });
  
  // Replace specific medical terms with generic equivalents while maintaining context
  findings.forEach(finding => {
    if (finding.type === 'medical' || finding.type === 'mentalHealth') {
      // Keep the medical term but ensure it's in third-person context
      // The first-person replacements above should handle most cases
    } else {
      // Replace other PII with standard placeholders
      const placeholder = getPseudonymPlaceholder(finding.type);
      pseudonymizedText = pseudonymizedText.replace(finding.value, placeholder);
    }
  });
  
  return pseudonymizedText;
}

/**
 * Get the active input element
 */
function getActiveInput() {
  const hostname = window.location.hostname;
  const selectors = getPlatformSelectors(hostname);
  
  // Try platform-specific selectors first
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element;
    }
  }
  
  // Fallback to active element
  return document.activeElement;
}

/**
 * Get text content from element
 */
function getTextContent(element) {
  if (!element) return '';
  
  if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
    return element.value;
  } else {
    return element.textContent || element.innerText || '';
  }
}

/**
 * Set text content in element
 */
function setTextContent(element, text) {
  if (!element) return;
  
  if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
    element.value = text;
  } else {
    element.textContent = text;
  }
  
  // Trigger input event
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Scan text for PII
 */
function scanText(text) {
  if (!text || text.trim().length === 0) {
    hideNotification();
    currentFindings = [];
    return;
  }
  
  console.log('🛡️ Scanning text:', text.substring(0, 50) + '...');
  
  const findings = detectPII(text);
  currentFindings = findings;
  
  if (findings.length > 0) {
    console.log('🛡️ Found', findings.length, 'PII items');
    showNotification(findings);
  } else {
    hideNotification();
  }
}

/**
 * Attach to input element
 */
function attachToInput(element) {
  if (!element || element.dataset.pgAttached) return;
  
  console.log('🛡️ Attaching to input:', element.tagName, element.id, element.className);
  element.dataset.pgAttached = 'true';
  
  // Add event listeners
  element.addEventListener('input', (e) => {
    const text = getTextContent(e.target);
    setTimeout(() => scanText(text), 300); // Debounce
  });
  
  element.addEventListener('paste', (e) => {
    setTimeout(() => {
      const text = getTextContent(e.target);
      scanText(text);
    }, 100);
  });
  
  // Initial scan
  const initialText = getTextContent(element);
  if (initialText) {
    scanText(initialText);
  }
}

/**
 * Get platform-specific selectors based on hostname
 */
function getPlatformSelectors(hostname) {
  const platformSelectors = {
    // ChatGPT
    'chatgpt.com': [
      '#prompt-textarea',
      '.ProseMirror',
      'div[contenteditable="true"]'
    ],
    'chat.openai.com': [
      '#prompt-textarea',
      '.ProseMirror',
      'div[contenteditable="true"]'
    ],
    
    // Google Gemini
    'gemini.google.com': [
      'div[contenteditable="true"][data-placeholder*="Enter a prompt"]',
      'div[contenteditable="true"][aria-label*="Message"]',
      'div[contenteditable="true"].ql-editor',
      'textarea[placeholder*="Enter a prompt"]',
      'div[contenteditable="true"]'
    ],
    
    // Claude (Anthropic)
    'claude.ai': [
      'div[contenteditable="true"][data-testid*="composer"]',
      'div[contenteditable="true"][placeholder*="Talk to Claude"]',
      'div[contenteditable="true"][aria-label*="Message"]',
      'textarea[placeholder*="Talk to Claude"]',
      'div[contenteditable="true"]'
    ],
    
    // Perplexity AI
    'www.perplexity.ai': [
      'textarea[placeholder*="Ask anything"]',
      'textarea[placeholder*="Ask"]',
      'div[contenteditable="true"][placeholder*="Ask"]',
      'textarea[aria-label*="Ask"]',
      'div[contenteditable="true"]'
    ],
    
    // Microsoft Copilot
    'copilot.microsoft.com': [
      'textarea[aria-label*="Ask me anything"]',
      'textarea[placeholder*="Ask me anything"]',
      'div[contenteditable="true"][aria-label*="Message"]',
      'textarea[aria-label*="Message"]',
      'div[contenteditable="true"]'
    ]
  };
  
  return platformSelectors[hostname] || [
    'div[contenteditable="true"]',
    'textarea[placeholder*="message"]',
    'textarea[placeholder*="ask"]',
    'textarea[placeholder*="prompt"]',
    'textarea[aria-label*="message"]',
    'textarea[aria-label*="prompt"]'
  ];
}

/**
 * Find and attach to LLM input across platforms
 */
function findAndAttachToInput() {
  const hostname = window.location.hostname;
  const selectors = getPlatformSelectors(hostname);
  
  console.log(`🛡️ Searching for input on ${hostname} with ${selectors.length} selectors`);
  
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && !element.dataset.pgAttached) {
      console.log(`🛡️ Found input with selector: ${selector}`);
      attachToInput(element);
      return true;
    }
  }
  
  console.log(`🛡️ No input found on ${hostname}`);
  return false;
}

/**
 * Initialize Privacy Guardian
 */
function initialize() {
  const hostname = window.location.hostname;
  console.log(`🛡️ Initializing Privacy Guardian on ${hostname}...`);
  
  // Platform-specific initialization delays
  const platformDelays = {
    'gemini.google.com': 2000,    // Gemini loads slowly
    'claude.ai': 1500,            // Claude has dynamic loading
    'copilot.microsoft.com': 2500, // Copilot is heavy
    'www.perplexity.ai': 1000     // Perplexity is relatively fast
  };
  
  const initialDelay = platformDelays[hostname] || 500;
  
  // Try to attach immediately
  if (findAndAttachToInput()) {
    console.log('🛡️ Successfully attached to input immediately');
  } else {
    console.log(`🛡️ No input found, will retry after ${initialDelay}ms...`);
  }
  
  // Set up mutation observer for dynamic content
  const observer = new MutationObserver(() => {
    findAndAttachToInput();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Platform-specific retry logic
  setTimeout(() => {
    if (!findAndAttachToInput()) {
      console.log('🛡️ Still no input found, starting periodic retries...');
      
      // More aggressive retries for slow-loading platforms
      const retryInterval = setInterval(() => {
        if (findAndAttachToInput()) {
          console.log('🛡️ Successfully attached after retry');
          clearInterval(retryInterval);
        }
      }, 2000);
      
      // Stop retrying after 30 seconds
      setTimeout(() => {
        clearInterval(retryInterval);
        console.log('🛡️ Stopped retrying after 30 seconds');
      }, 30000);
    }
  }, initialDelay);
}

// Initialize when ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}

// Also try after a delay for dynamic content
setTimeout(initialize, 1000);
setTimeout(initialize, 3000);
