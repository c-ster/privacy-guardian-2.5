# 🛡️ Privacy Guardian 2.5

> **A local-first Chrome extension that detects and protects PII/PHI in LLM prompts with advanced health data protection.**

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chrome.google.com/webstore)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green?style=for-the-badge)](https://developer.chrome.com/docs/extensions/mv3/)
[![Privacy First](https://img.shields.io/badge/Privacy-First-red?style=for-the-badge&logo=shield&logoColor=white)](https://github.com)
[![HIPAA Aware](https://img.shields.io/badge/HIPAA-Aware-blue?style=for-the-badge&logo=medical&logoColor=white)](https://www.hhs.gov/hipaa)

## 🚀 Features

### 🔍 **Real-Time Detection**
- **PII Protection**: SSN, email, phone, credit cards, addresses
- **Medical Information**: 100+ medical terms, conditions, medications  
- **Mental Health**: 50+ mental health terms with enhanced privacy
- **Local Processing**: Zero external API calls, 100% local detection

### 🎭 **Smart Pseudonymization**
```
❌ "Is my statin interacting with my fish oil?"
✅ "Is my uncle Henry's statin interacting with my uncle Henry's fish oil?"
```
- **Contextual Replacement**: Maintains medical relevance
- **Family Member Attribution**: Converts first-person to third-person
- **Preserves Intent**: LLM responses remain accurate and helpful

### 🎨 **Intelligent UI**
- **🚨 HIGH RISK**: SSN, Mental Health (Red, Pulsing)
- **🏥 HEALTH DATA**: Medical Info (Orange, HIPAA Protected)  
- **⚠️ SENSITIVE**: Other PII (Standard Warning)
- **Persistent Notifications**: Until user takes action

## 🌐 Supported Platforms

| Platform | Status | URL |
|----------|--------|-----|
| **ChatGPT** | ✅ Working | `chatgpt.com`, `chat.openai.com` |
| **Google Gemini** | ✅ Working | `gemini.google.com` |
| **Claude** | ✅ Working | `claude.ai` |
| **Perplexity AI** | ✅ Working | `www.perplexity.ai` |
| **Microsoft Copilot** | ✅ Working | `copilot.microsoft.com` |

## 🛡️ Detection Categories

<details>
<summary><strong>📋 Personal Identifiable Information (PII)</strong></summary>

- Social Security Numbers (`123-45-6789`)
- Email addresses (`user@example.com`)
- Phone numbers (`(555) 123-4567`)
- Credit card numbers (`4111-1111-1111-1111`)
- Physical addresses (`123 Main Street`)
- ZIP codes (`12345`, `12345-6789`)

</details>

<details>
<summary><strong>🏥 Protected Health Information (PHI)</strong></summary>

**Medications**: statin, lipitor, metformin, insulin, prozac, xanax, adderall...

**Conditions**: diabetes, hypertension, cancer, asthma, depression, anxiety...

**Procedures**: surgery, MRI, colonoscopy, chemotherapy, blood test...

**Symptoms**: chest pain, headache, nausea, fatigue, dizziness...

**Providers**: doctor, hospital, cardiologist, therapist, psychiatrist...

</details>

<details>
<summary><strong>🧠 Mental Health Information</strong></summary>

**Conditions**: depression, anxiety, PTSD, bipolar, schizophrenia, OCD...

**Treatments**: therapy, psychiatrist, antidepressant, mood stabilizer...

**Crisis Terms**: suicide, self-harm, addiction, substance abuse...

**Facilities**: inpatient, outpatient, rehab, detox, recovery...

</details>

## 🚀 Quick Start

### Installation
1. **Download**: Clone or download this repository
2. **Chrome Extensions**: Navigate to `chrome://extensions/`
3. **Developer Mode**: Enable in top-right corner
4. **Load Extension**: Click "Load unpacked" → select folder
5. **Ready**: Extension appears in Chrome toolbar

### Usage
1. **Visit LLM Site**: Go to ChatGPT, Gemini, Claude, etc.
2. **Type Normally**: Start entering your prompt
3. **Auto-Detection**: Privacy Guardian scans in real-time
4. **Take Action**: Choose Pseudonymize, Redact, or Dismiss
5. **Stay Protected**: Notifications persist until you decide

## 🧪 Example Transformations

### Medical Queries
```diff
- "I have diabetes and take metformin daily"
+ "My aunt Helen has diabetes and takes metformin daily"

- "My anxiety is getting worse, should I increase Prozac?"
+ "My brother Mike's anxiety is getting worse, should my brother Mike increase my brother Mike's Prozac?"
```

### PII Protection
```diff
- "My SSN is 123-45-6789 and I live at 456 Oak Street"
+ "My SSN is XXX-XX-XXXX and I live at 123 Main Street"

- "Contact me at john@gmail.com or (555) 123-4567"
+ "Contact me at user@example.com or (555) 123-4567"
```

## 🔧 Technical Architecture

### Performance Metrics
- **⚡ <500ms**: Detection latency
- **💾 <200MB**: Memory usage
- **🔄 Real-time**: Continuous monitoring
- **🔒 Local-only**: Zero external calls

### Core Technologies
- **Manifest V3**: Latest Chrome extension standard
- **Vanilla JavaScript**: No external dependencies
- **Web Crypto API**: AES encryption for local storage
- **MutationObserver**: Dynamic content detection
- **RegEx + NLP**: Hybrid detection engine

### Project Structure
```
privacy-guardian-2.5/
├── 📄 manifest.json              # Extension configuration
├── 📁 src/
│   ├── 🔧 background/           # Service worker
│   ├── 📝 content/              # Content scripts & styles
│   ├── 🎨 popup/                # Extension popup UI
│   ├── ⚙️ options/              # Settings page
│   └── 🔐 core/                 # Detection & encryption
├── 🎭 assets/                   # Icons & resources
├── 📚 README.md                 # This file
└── 📦 package.json              # Project metadata
```

## 🔐 Privacy & Security

### 🏠 **Local-First Architecture**
- **Zero External APIs**: All processing happens locally
- **No Data Transmission**: Nothing leaves your browser
- **AES-256-GCM Encryption**: Secure local storage
- **Session-Limited Data**: Automatic cleanup

### 🏥 **HIPAA Compliance Features**
- **Health Data Recognition**: Special handling for medical info
- **Enhanced Notifications**: Clear HIPAA protection indicators
- **Audit Trail**: Console logging for compliance verification
- **Risk Assessment**: Automatic risk level determination

### 🌍 **GDPR Compliance**
- **Data Minimization**: Only process what's necessary
- **User Control**: Full control over data handling
- **Transparency**: Clear notifications about data detection
- **Right to Deletion**: Automatic session cleanup

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **🍴 Fork** the repository
2. **🌿 Branch** from main (`git checkout -b feature/amazing-feature`)
3. **💻 Code** your changes
4. **🧪 Test** on all supported platforms
5. **📝 Commit** with clear messages
6. **🚀 Push** to your branch
7. **📬 Submit** a pull request

### Development Setup
```bash
git clone https://github.com/yourusername/privacy-guardian-2.5.git
cd privacy-guardian-2.5
# Load as unpacked extension in Chrome
```

## 📈 Roadmap

### 🎯 **Phase 1: Foundation** ✅
- [x] Multi-platform support
- [x] Real-time PII detection
- [x] Contextual pseudonymization
- [x] Persistent notifications

### 🎯 **Phase 2: Enhancement** 🚧
- [ ] Custom detection rules
- [ ] Advanced medical lexicons
- [ ] Export/import settings
- [ ] Performance optimizations

### 🎯 **Phase 3: Enterprise** 📋
- [ ] Admin dashboard
- [ ] Compliance reporting
- [ ] Team deployment
- [ ] Advanced analytics

## 📊 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| **Chrome** | ✅ Full | Primary target |
| **Edge** | ✅ Full | Chromium-based |
| **Brave** | ✅ Full | Chromium-based |
| **Firefox** | 🔄 Planned | Manifest V3 migration |
| **Safari** | 📋 Future | Different extension model |

## 📄 License

**MIT License** - See [LICENSE](LICENSE) file for details.

## 🆘 Support

- **🐛 Bug Reports**: [Open an issue](https://github.com/yourusername/privacy-guardian-2.5/issues)
- **💡 Feature Requests**: [Start a discussion](https://github.com/yourusername/privacy-guardian-2.5/discussions)
- **❓ Questions**: Check our [FAQ](https://github.com/yourusername/privacy-guardian-2.5/wiki/FAQ)
- **📧 Contact**: [privacy-guardian@example.com](mailto:privacy-guardian@example.com)

## 🌟 Acknowledgments

- **Medical Lexicons**: ICD-10, DSM-5, SNOMED CT, RxNorm
- **Privacy Standards**: HIPAA, GDPR, CCPA compliance research
- **Community**: Beta testers and early adopters
- **Security**: Chrome Extension security best practices

---

<div align="center">

**🛡️ Privacy Guardian 2.5**  
*Protecting your privacy in the age of AI*

[![GitHub stars](https://img.shields.io/github/stars/yourusername/privacy-guardian-2.5?style=social)](https://github.com/yourusername/privacy-guardian-2.5/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/yourusername/privacy-guardian-2.5?style=social)](https://github.com/yourusername/privacy-guardian-2.5/network/members)
[![GitHub issues](https://img.shields.io/github/issues/yourusername/privacy-guardian-2.5)](https://github.com/yourusername/privacy-guardian-2.5/issues)

</div>
