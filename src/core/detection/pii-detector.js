/**
 * Privacy Guardian 2.5 - PII/PHI Detection Engine
 * Local-only processing with AES encryption and HIPAA compliance
 */

class PIIDetector {
  constructor() {
    this.regexPatterns = this.initializeRegexPatterns();
    this.healthKeywords = this.initializeHealthKeywords();
    this.mentalHealthKeywords = this.initializeMentalHealthKeywords();
  }

  /**
   * Main detection function - orchestrates all detection methods
   * @param {string} text - Text to analyze
   * @returns {Promise<Array>} - Array of detected PII/PHI items
   */
  async detectSensitiveInfo(text) {
    if (!text || typeof text !== 'string') {
      return [];
    }

    console.log('[PG 2.5] Starting PII/PHI detection...');
    
    const findings = [];
    
    // Run regex-based detection for structured data
    findings.push(...this.detectWithRegex(text));
    
    // Run keyword-based detection for health terms
    findings.push(...this.detectHealthTerms(text));
    
    // Run mental health detection
    findings.push(...this.detectMentalHealthTerms(text));
    
    // Remove duplicates and sort by position
    const uniqueFindings = this.deduplicateFindings(findings);
    
    console.log(`[PG 2.5] Detection complete: ${uniqueFindings.length} items found`);
    return uniqueFindings;
  }

  /**
   * Initialize regex patterns for structured PII detection
   */
  initializeRegexPatterns() {
    return {
      email: {
        pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
        category: 'Email Address',
        confidence: 0.95
      },
      phone: {
        pattern: /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g,
        category: 'Phone Number',
        confidence: 0.9
      },
      ssn: {
        pattern: /\b\d{3}-?\d{2}-?\d{4}\b/g,
        category: 'Social Security Number',
        confidence: 0.95
      },
      creditCard: {
        pattern: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3[0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,
        category: 'Credit Card Number',
        confidence: 0.9
      },
      dateOfBirth: {
        pattern: /\b(?:\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2})\b/g,
        category: 'Date of Birth',
        confidence: 0.7
      },
      address: {
        pattern: /\d{1,6}\s+[A-Za-z0-9\s,]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Place|Pl)\b/gi,
        category: 'Address',
        confidence: 0.8
      }
    };
  }

  /**
   * Initialize health-related keywords and terms
   */
  initializeHealthKeywords() {
    return [
      // Common medical conditions
      'diabetes', 'hypertension', 'cancer', 'tumor', 'malignant', 'benign',
      'surgery', 'operation', 'procedure', 'diagnosis', 'prognosis',
      'prescription', 'medication', 'treatment', 'therapy', 'chemotherapy',
      'radiation', 'biopsy', 'MRI', 'CT scan', 'X-ray', 'ultrasound',
      'blood pressure', 'cholesterol', 'glucose', 'insulin', 'allergy',
      'infection', 'virus', 'bacteria', 'antibiotic', 'vaccine',
      
      // Medical specialties and providers
      'doctor', 'physician', 'surgeon', 'cardiologist', 'oncologist',
      'neurologist', 'psychiatrist', 'psychologist', 'therapist',
      'hospital', 'clinic', 'medical center', 'emergency room', 'ER',
      
      // Body systems and anatomy
      'heart', 'lung', 'liver', 'kidney', 'brain', 'spine', 'bone',
      'joint', 'muscle', 'nerve', 'artery', 'vein', 'blood',
      
      // Symptoms and conditions
      'pain', 'fever', 'nausea', 'fatigue', 'shortness of breath',
      'chest pain', 'headache', 'dizziness', 'weakness', 'numbness'
    ];
  }

  /**
   * Initialize mental health keywords and DSM-related terms
   */
  initializeMentalHealthKeywords() {
    return [
      // Mental health conditions
      'depression', 'anxiety', 'bipolar', 'schizophrenia', 'PTSD',
      'panic disorder', 'OCD', 'ADHD', 'autism', 'eating disorder',
      'anorexia', 'bulimia', 'addiction', 'substance abuse',
      
      // Mental health treatments
      'therapy', 'counseling', 'psychotherapy', 'CBT', 'DBT',
      'antidepressant', 'antipsychotic', 'mood stabilizer',
      'psychiatric', 'mental health', 'psychological',
      
      // Crisis terms
      'suicide', 'suicidal', 'self-harm', 'cutting', 'overdose',
      'crisis', 'emergency', 'hospitalization', 'inpatient',
      
      // Trauma and abuse
      'trauma', 'abuse', 'assault', 'violence', 'neglect',
      'flashback', 'nightmare', 'trigger'
    ];
  }

  /**
   * Detect PII using regex patterns
   */
  detectWithRegex(text) {
    const findings = [];
    
    for (const [key, pattern] of Object.entries(this.regexPatterns)) {
      const regex = new RegExp(pattern.pattern.source, 'gi');
      let match;
      
      while ((match = regex.exec(text)) !== null) {
        findings.push({
          value: match[0],
          category: pattern.category,
          confidence: pattern.confidence,
          index: match.index,
          method: 'regex'
        });
      }
    }
    
    return findings;
  }

  /**
   * Detect health-related terms
   */
  detectHealthTerms(text) {
    const findings = [];
    const lowerText = text.toLowerCase();
    
    for (const keyword of this.healthKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      let match;
      
      while ((match = regex.exec(text)) !== null) {
        findings.push({
          value: match[0],
          category: 'Medical Information',
          confidence: 0.8,
          index: match.index,
          method: 'keyword'
        });
      }
    }
    
    return findings;
  }

  /**
   * Detect mental health terms
   */
  detectMentalHealthTerms(text) {
    const findings = [];
    
    for (const keyword of this.mentalHealthKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      let match;
      
      while ((match = regex.exec(text)) !== null) {
        findings.push({
          value: match[0],
          category: 'Mental Health Information',
          confidence: 0.85,
          index: match.index,
          method: 'keyword'
        });
      }
    }
    
    return findings;
  }

  /**
   * Remove duplicate findings and merge overlapping detections
   */
  deduplicateFindings(findings) {
    // Sort by index position
    findings.sort((a, b) => a.index - b.index);
    
    const unique = [];
    let lastEnd = -1;
    
    for (const finding of findings) {
      const currentStart = finding.index;
      const currentEnd = finding.index + finding.value.length;
      
      // Skip if this finding overlaps with the previous one
      if (currentStart <= lastEnd) {
        continue;
      }
      
      unique.push(finding);
      lastEnd = currentEnd;
    }
    
    return unique;
  }
}

// Export for use in other modules
export { PIIDetector };
