# Privacy Guardian 2.5

A local-first Chrome extension that detects and protects PII/PHI in LLM prompts with advanced health data protection.

## Features

- **Real-time PII/PHI Detection**: Detects sensitive information as you type
- **Local-only Processing**: No data sent to external servers
- **Health Data Protection**: Specialized detection for medical and mental health information
- **HIPAA/GDPR Compliant**: Built with privacy regulations in mind
- **Pseudonymization & Redaction**: Replace sensitive data with safe placeholders
- **Multi-platform Support**: Works on ChatGPT, Gemini, Claude, Perplexity, and more

## Installation

### Development Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `privacy-guardian-2.5` folder
5. The extension will be installed and ready to use

### Production Installation

*Coming soon to Chrome Web Store*

## Usage

1. **Automatic Protection**: The extension automatically monitors supported LLM websites
2. **Real-time Alerts**: When sensitive information is detected, you'll see a notification bar
3. **Quick Actions**: Use the Pseudonymize or Redact buttons to protect your data
4. **Manual Control**: Click the extension icon to adjust settings and view statistics

## Supported Websites

- ChatGPT (chat.openai.com)
- Google Gemini (gemini.google.com)
- Claude (claude.ai)
- Perplexity AI (www.perplexity.ai)
- Microsoft Copilot (copilot.microsoft.com)

## Detection Categories

### Personal Information (PII)
- Email addresses
- Phone numbers
- Social Security Numbers
- Credit card numbers
- Dates of birth
- Physical addresses

### Health Information (PHI)
- Medical conditions and diagnoses
- Medication names
- Medical procedures
- Healthcare provider information
- Medical record numbers

### Mental Health Information
- Psychiatric diagnoses
- Mental health treatments
- Crisis-related terms
- Therapy and counseling references

## Privacy & Security

- **Local Processing**: All detection happens on your device
- **No Data Collection**: We don't collect, store, or transmit your data
- **Session-limited**: Data is only kept during your browser session
- **Encrypted Storage**: Local data is encrypted with AES
- **Zero Trust**: No implicit trust of external services

## Development

### Project Structure

```
privacy-guardian-2.5/
├── manifest.json              # Extension manifest
├── src/
│   ├── background/           # Background service worker
│   ├── content/             # Content scripts and styles
│   ├── popup/               # Extension popup interface
│   ├── options/             # Settings page
│   └── core/                # Core detection engine
├── assets/                  # Icons and static assets
└── README.md
```

### Key Components

- **PII Detector**: Core detection engine using regex and keyword matching
- **Content Script**: Monitors input fields and provides UI
- **Background Worker**: Handles detection processing and settings
- **Popup Interface**: Quick controls and statistics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or feature requests, please visit our GitHub repository.

---

**Privacy Guardian 2.5** - Protecting your privacy in the age of AI
