// Simple test content script
console.log('🧪 TEST: Content script loaded!');
console.log('🧪 TEST: URL:', window.location.href);
console.log('🧪 TEST: Hostname:', window.location.hostname);

// Test if we can find the ChatGPT input
setTimeout(() => {
  const promptTextarea = document.querySelector('#prompt-textarea');
  console.log('🧪 TEST: Found #prompt-textarea:', !!promptTextarea);
  
  if (promptTextarea) {
    console.log('🧪 TEST: Element details:', {
      tagName: promptTextarea.tagName,
      className: promptTextarea.className,
      id: promptTextarea.id,
      textContent: promptTextarea.textContent
    });
    
    // Add a simple input listener
    promptTextarea.addEventListener('input', () => {
      console.log('🧪 TEST: Input detected:', promptTextarea.textContent);
    });
  }
  
  // Try fallback selectors
  const proseMirror = document.querySelector('.ProseMirror');
  console.log('🧪 TEST: Found .ProseMirror:', !!proseMirror);
  
  const contentEditable = document.querySelector('div[contenteditable="true"]');
  console.log('🧪 TEST: Found contenteditable div:', !!contentEditable);
  
}, 2000);
