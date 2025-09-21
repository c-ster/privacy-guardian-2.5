/**
 * Privacy Guardian 2.5 - Health Lexicons
 * Comprehensive medical and mental health terminology detection
 * Based on ICD-10, DSM-5, SNOMED CT, and RxNorm standards
 */

export class HealthLexicons {
  constructor() {
    this.icd10Conditions = this.initializeICD10();
    this.dsm5Conditions = this.initializeDSM5();
    this.medications = this.initializeMedications();
    this.medicalProcedures = this.initializeProcedures();
    this.anatomyTerms = this.initializeAnatomy();
    this.mentalHealthTerms = this.initializeMentalHealth();
    this.crisisTerms = this.initializeCrisisTerms();
  }

  /**
   * ICD-10 Medical Conditions (Common subset)
   */
  initializeICD10() {
    return [
      // Cardiovascular
      'hypertension', 'high blood pressure', 'heart disease', 'coronary artery disease',
      'myocardial infarction', 'heart attack', 'stroke', 'atrial fibrillation',
      'heart failure', 'cardiomyopathy', 'angina', 'arrhythmia',
      
      // Endocrine
      'diabetes', 'type 1 diabetes', 'type 2 diabetes', 'diabetic', 'insulin dependent',
      'thyroid disease', 'hyperthyroidism', 'hypothyroidism', 'graves disease',
      'hashimoto', 'adrenal insufficiency', 'cushings syndrome',
      
      // Respiratory
      'asthma', 'copd', 'chronic obstructive pulmonary disease', 'emphysema',
      'bronchitis', 'pneumonia', 'tuberculosis', 'lung cancer', 'pulmonary embolism',
      'sleep apnea', 'respiratory failure',
      
      // Gastrointestinal
      'crohns disease', 'ulcerative colitis', 'inflammatory bowel disease', 'ibd',
      'gastroesophageal reflux', 'gerd', 'peptic ulcer', 'hepatitis', 'cirrhosis',
      'gallstones', 'pancreatitis', 'celiac disease',
      
      // Neurological
      'epilepsy', 'seizure disorder', 'multiple sclerosis', 'ms', 'parkinsons disease',
      'alzheimers disease', 'dementia', 'migraine', 'neuropathy', 'stroke',
      'traumatic brain injury', 'tbi', 'spinal cord injury',
      
      // Musculoskeletal
      'arthritis', 'rheumatoid arthritis', 'osteoarthritis', 'fibromyalgia',
      'osteoporosis', 'lupus', 'scoliosis', 'herniated disc', 'carpal tunnel',
      
      // Cancer/Oncology
      'cancer', 'tumor', 'malignant', 'benign', 'metastasis', 'chemotherapy',
      'radiation therapy', 'oncology', 'breast cancer', 'lung cancer',
      'prostate cancer', 'colon cancer', 'leukemia', 'lymphoma',
      
      // Infectious Diseases
      'hiv', 'aids', 'hepatitis b', 'hepatitis c', 'tuberculosis', 'covid-19',
      'coronavirus', 'influenza', 'pneumonia', 'sepsis', 'meningitis',
      
      // Autoimmune
      'lupus', 'rheumatoid arthritis', 'multiple sclerosis', 'type 1 diabetes',
      'celiac disease', 'inflammatory bowel disease', 'psoriasis', 'scleroderma'
    ];
  }

  /**
   * DSM-5 Mental Health Conditions
   */
  initializeDSM5() {
    return [
      // Mood Disorders
      'major depressive disorder', 'depression', 'bipolar disorder', 'bipolar i',
      'bipolar ii', 'manic episode', 'hypomanic episode', 'cyclothymic disorder',
      'persistent depressive disorder', 'dysthymia', 'seasonal affective disorder',
      
      // Anxiety Disorders
      'generalized anxiety disorder', 'gad', 'panic disorder', 'panic attack',
      'agoraphobia', 'social anxiety disorder', 'social phobia', 'specific phobia',
      'separation anxiety disorder', 'selective mutism',
      
      // Trauma and Stress Disorders
      'post traumatic stress disorder', 'ptsd', 'acute stress disorder',
      'adjustment disorder', 'reactive attachment disorder', 'trauma',
      
      // Obsessive-Compulsive Disorders
      'obsessive compulsive disorder', 'ocd', 'body dysmorphic disorder',
      'hoarding disorder', 'trichotillomania', 'excoriation disorder',
      
      // Psychotic Disorders
      'schizophrenia', 'schizoaffective disorder', 'delusional disorder',
      'brief psychotic disorder', 'schizophreniform disorder', 'psychosis',
      
      // Personality Disorders
      'borderline personality disorder', 'bpd', 'narcissistic personality disorder',
      'antisocial personality disorder', 'histrionic personality disorder',
      'avoidant personality disorder', 'dependent personality disorder',
      'obsessive compulsive personality disorder', 'paranoid personality disorder',
      
      // Neurodevelopmental Disorders
      'autism spectrum disorder', 'asd', 'aspergers syndrome', 'adhd',
      'attention deficit hyperactivity disorder', 'add', 'intellectual disability',
      'learning disorder', 'dyslexia', 'dyscalculia',
      
      // Eating Disorders
      'anorexia nervosa', 'bulimia nervosa', 'binge eating disorder',
      'pica', 'rumination disorder', 'avoidant restrictive food intake disorder',
      
      // Substance Use Disorders
      'alcohol use disorder', 'alcoholism', 'substance use disorder',
      'drug addiction', 'opioid use disorder', 'cocaine use disorder',
      'cannabis use disorder', 'stimulant use disorder',
      
      // Sleep Disorders
      'insomnia disorder', 'hypersomnia', 'narcolepsy', 'sleep apnea',
      'restless leg syndrome', 'nightmare disorder', 'sleepwalking'
    ];
  }

  /**
   * Common Medications (RxNorm subset)
   */
  initializeMedications() {
    return [
      // Psychiatric Medications
      'sertraline', 'zoloft', 'fluoxetine', 'prozac', 'escitalopram', 'lexapro',
      'paroxetine', 'paxil', 'citalopram', 'celexa', 'venlafaxine', 'effexor',
      'duloxetine', 'cymbalta', 'bupropion', 'wellbutrin', 'mirtazapine', 'remeron',
      'trazodone', 'lithium', 'lamotrigine', 'lamictal', 'valproate', 'depakote',
      'quetiapine', 'seroquel', 'risperidone', 'risperdal', 'olanzapine', 'zyprexa',
      'aripiprazole', 'abilify', 'haloperidol', 'haldol', 'clozapine', 'clozaril',
      'lorazepam', 'ativan', 'clonazepam', 'klonopin', 'alprazolam', 'xanax',
      'diazepam', 'valium', 'buspirone', 'buspar',
      
      // Pain Medications
      'morphine', 'oxycodone', 'oxycontin', 'hydrocodone', 'vicodin', 'codeine',
      'tramadol', 'ultram', 'fentanyl', 'methadone', 'buprenorphine', 'suboxone',
      'gabapentin', 'neurontin', 'pregabalin', 'lyrica',
      
      // Cardiovascular
      'lisinopril', 'amlodipine', 'metoprolol', 'atenolol', 'losartan', 'cozaar',
      'hydrochlorothiazide', 'hctz', 'furosemide', 'lasix', 'warfarin', 'coumadin',
      'clopidogrel', 'plavix', 'atorvastatin', 'lipitor', 'simvastatin', 'zocor',
      
      // Diabetes
      'metformin', 'glucophage', 'insulin', 'glipizide', 'glucotrol', 'glyburide',
      'pioglitazone', 'actos', 'sitagliptin', 'januvia',
      
      // Antibiotics
      'amoxicillin', 'azithromycin', 'zithromax', 'ciprofloxacin', 'cipro',
      'doxycycline', 'cephalexin', 'keflex', 'clindamycin', 'cleocin'
    ];
  }

  /**
   * Medical Procedures and Tests
   */
  initializeProcedures() {
    return [
      // Diagnostic Procedures
      'mri', 'magnetic resonance imaging', 'ct scan', 'computed tomography',
      'x-ray', 'ultrasound', 'echocardiogram', 'ekg', 'electrocardiogram',
      'colonoscopy', 'endoscopy', 'bronchoscopy', 'biopsy', 'mammogram',
      'pet scan', 'bone scan', 'stress test', 'holter monitor',
      
      // Surgical Procedures
      'surgery', 'operation', 'appendectomy', 'cholecystectomy', 'hysterectomy',
      'mastectomy', 'prostatectomy', 'tonsillectomy', 'arthroscopy',
      'angioplasty', 'bypass surgery', 'heart surgery', 'brain surgery',
      'knee replacement', 'hip replacement', 'cataract surgery',
      
      // Treatments
      'chemotherapy', 'radiation therapy', 'immunotherapy', 'dialysis',
      'physical therapy', 'occupational therapy', 'speech therapy',
      'psychotherapy', 'counseling', 'cognitive behavioral therapy', 'cbt'
    ];
  }

  /**
   * Anatomical Terms
   */
  initializeAnatomy() {
    return [
      'heart', 'lung', 'liver', 'kidney', 'brain', 'spine', 'spinal cord',
      'stomach', 'intestine', 'colon', 'pancreas', 'gallbladder', 'thyroid',
      'adrenal gland', 'prostate', 'uterus', 'ovary', 'breast', 'bone',
      'joint', 'muscle', 'tendon', 'ligament', 'nerve', 'artery', 'vein',
      'blood vessel', 'lymph node', 'skin', 'eye', 'ear', 'nose', 'throat'
    ];
  }

  /**
   * Mental Health and Therapy Terms
   */
  initializeMentalHealth() {
    return [
      'therapy', 'therapist', 'counseling', 'counselor', 'psychologist',
      'psychiatrist', 'psychotherapy', 'cognitive behavioral therapy', 'cbt',
      'dialectical behavior therapy', 'dbt', 'emdr', 'group therapy',
      'family therapy', 'couples therapy', 'individual therapy',
      'inpatient', 'outpatient', 'psychiatric hospital', 'mental health facility',
      'crisis intervention', 'suicide hotline', 'mental health crisis'
    ];
  }

  /**
   * Crisis and High-Risk Terms
   */
  initializeCrisisTerms() {
    return [
      // Suicide and Self-Harm
      'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
      'better off dead', 'suicide attempt', 'overdose', 'self-harm',
      'cutting', 'self-injury', 'self-mutilation', 'razor', 'pills',
      
      // Violence and Abuse
      'domestic violence', 'abuse', 'sexual abuse', 'physical abuse',
      'emotional abuse', 'neglect', 'assault', 'rape', 'molestation',
      'violence', 'threat', 'weapon', 'gun', 'knife',
      
      // Substance Abuse Crisis
      'overdose', 'withdrawal', 'detox', 'relapse', 'addiction crisis',
      'drug emergency', 'alcohol poisoning', 'substance abuse emergency'
    ];
  }

  /**
   * Detect health-related terms in text
   * @param {string} text - Text to analyze
   * @returns {Array} - Array of detected health terms
   */
  detectHealthTerms(text) {
    const findings = [];
    const lowerText = text.toLowerCase();
    
    // Check ICD-10 conditions
    this.icd10Conditions.forEach(condition => {
      if (this.containsTerm(lowerText, condition)) {
        findings.push({
          value: this.extractOriginalTerm(text, condition),
          category: 'Medical Condition (ICD-10)',
          confidence: 0.85,
          index: lowerText.indexOf(condition.toLowerCase()),
          source: 'ICD-10'
        });
      }
    });
    
    // Check DSM-5 conditions
    this.dsm5Conditions.forEach(condition => {
      if (this.containsTerm(lowerText, condition)) {
        findings.push({
          value: this.extractOriginalTerm(text, condition),
          category: 'Mental Health Diagnosis (DSM-5)',
          confidence: 0.90,
          index: lowerText.indexOf(condition.toLowerCase()),
          source: 'DSM-5'
        });
      }
    });
    
    // Check medications
    this.medications.forEach(medication => {
      if (this.containsTerm(lowerText, medication)) {
        findings.push({
          value: this.extractOriginalTerm(text, medication),
          category: 'Medication',
          confidence: 0.80,
          index: lowerText.indexOf(medication.toLowerCase()),
          source: 'RxNorm'
        });
      }
    });
    
    // Check crisis terms (highest priority)
    this.crisisTerms.forEach(term => {
      if (this.containsTerm(lowerText, term)) {
        findings.push({
          value: this.extractOriginalTerm(text, term),
          category: 'Crisis/High-Risk Term',
          confidence: 0.95,
          index: lowerText.indexOf(term.toLowerCase()),
          source: 'Crisis Detection',
          priority: 'HIGH'
        });
      }
    });
    
    return findings;
  }

  /**
   * Check if text contains a specific term (word boundary aware)
   */
  containsTerm(text, term) {
    const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(text);
  }

  /**
   * Extract the original case term from text
   */
  extractOriginalTerm(text, term) {
    const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    const match = text.match(regex);
    return match ? match[0] : term;
  }

  /**
   * Get lexicon statistics
   */
  getStats() {
    return {
      icd10Terms: this.icd10Conditions.length,
      dsm5Terms: this.dsm5Conditions.length,
      medications: this.medications.length,
      procedures: this.medicalProcedures.length,
      anatomyTerms: this.anatomyTerms.length,
      mentalHealthTerms: this.mentalHealthTerms.length,
      crisisTerms: this.crisisTerms.length,
      totalTerms: this.icd10Conditions.length + this.dsm5Conditions.length + 
                 this.medications.length + this.medicalProcedures.length +
                 this.anatomyTerms.length + this.mentalHealthTerms.length +
                 this.crisisTerms.length
    };
  }
}
