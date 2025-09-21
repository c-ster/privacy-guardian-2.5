// Minimal background script for testing
console.log('🛡️ Minimal background script loaded');

chrome.runtime.onInstalled.addListener(() => {
  console.log('🛡️ Extension installed');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('🛡️ Message received:', message);
  sendResponse({status: 'ok'});
});
