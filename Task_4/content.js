// Enhanced Content Script for Activity Detection
let pageStartTime = Date.now();
let isPageVisible = true;
let idleTimer = null;
let lastActivity = Date.now();
let activityLevel = 0;

// Track page visibility changes
document.addEventListener('visibilitychange', () => {
  isPageVisible = !document.hidden;
  
  if (isPageVisible) {
    pageStartTime = Date.now();
    lastActivity = Date.now();
    resetIdleTimer();
    sendActivityUpdate('page-visible');
  } else {
    sendActivityUpdate('page-hidden');
  }
});

// Track user activity with enhanced detection
const activityEvents = [
  'mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 
  'click', 'dblclick', 'contextmenu', 'wheel', 'keydown', 'keyup'
];

activityEvents.forEach(event => {
  document.addEventListener(event, handleActivity, true);
});

function handleActivity(event) {
  lastActivity = Date.now();
  activityLevel++;
  resetIdleTimer();
  
  // Send activity burst every 10 actions
  if (activityLevel % 10 === 0) {
    sendActivityUpdate('high-activity');
  }
}

// Reset idle timer
function resetIdleTimer() {
  if (idleTimer) {
    clearTimeout(idleTimer);
  }
  
  // Consider user idle after 3 minutes of inactivity
  idleTimer = setTimeout(() => {
    sendActivityUpdate('idle-detected');
  }, 3 * 60 * 1000);
}

// Send activity updates to background script
function sendActivityUpdate(type) {
  if (!isPageVisible && type !== 'page-hidden') return;
  
  const timeSpent = Date.now() - pageStartTime;
  const timeSinceActivity = Date.now() - lastActivity;
  
  // Only send meaningful updates
  if (timeSpent > 1000 && timeSinceActivity < 3 * 60 * 1000) {
    chrome.runtime.sendMessage({
      action: 'activityUpdate',
      type: type,
      domain: window.location.hostname.replace('www.', ''),
      timeSpent: timeSpent,
      url: window.location.href,
      title: document.title,
      activityLevel: activityLevel,
      timestamp: Date.now()
    }).catch(() => {
      // Extension context invalidated, ignore
    });
  }
  
  // Reset counters
  if (type === 'page-visible') {
    pageStartTime = Date.now();
    activityLevel = 0;
  }
}

// Send final update when page unloads
window.addEventListener('beforeunload', () => {
  sendActivityUpdate('page-unload');
});

// Productivity reminder system
let reminderShown = false;
let siteStartTime = Date.now();

// Check if site needs productivity reminder
function checkProductivityReminder() {
  const timeOnSite = Date.now() - siteStartTime;
  const domain = window.location.hostname.replace('www.', '');
  
  // Show reminder after 30 minutes on wasteful sites
  if (timeOnSite > 30 * 60 * 1000 && !reminderShown) {
    chrome.runtime.sendMessage({
      action: 'checkProductivityReminder',
      domain: domain,
      timeSpent: timeOnSite
    }).then(response => {
      if (response && response.showReminder) {
        showProductivityReminder(response.category);
        reminderShown = true;
      }
    }).catch(() => {
      // Extension context invalidated, ignore
    });
  }
}

// Show productivity reminder
function showProductivityReminder(category) {
  // Don't show on productive sites
  if (category === 'highly-productive' || category === 'productive') return;
  
  const reminder = document.createElement('div');
  reminder.id = 'timetracker-reminder';
  reminder.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
    color: #ffffff;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    max-width: 320px;
    cursor: pointer;
    animation: slideInRight 0.4s ease-out;
    border: 1px solid #404040;
  `;
  
  const categoryColors = {
    'wasteful': '#ff6b6b',
    'highly-wasteful': '#ff4757'
  };
  
  const categoryMessages = {
    'wasteful': 'You\'ve been on this site for a while. Consider taking a productive break!',
    'highly-wasteful': 'Time flies! You\'ve spent significant time here. Maybe switch to something productive?'
  };
  
  reminder.innerHTML = `
    <div style="display: flex; align-items: center; margin-bottom: 12px;">
      <div style="width: 8px; height: 8px; background: ${categoryColors[category] || '#ff6b6b'}; border-radius: 50%; margin-right: 12px; animation: pulse 2s infinite;"></div>
      <div style="font-weight: 600; font-size: 16px;">⏰ TimeTracker Pro</div>
    </div>
    <div style="line-height: 1.4; margin-bottom: 12px;">
      ${categoryMessages[category] || 'Consider taking a break and doing something productive!'}
    </div>
    <div style="font-size: 12px; opacity: 0.7;">
      Click to dismiss • Auto-dismiss in 15s
    </div>
  `;
  
  reminder.addEventListener('click', () => {
    reminder.remove();
  });
  
  document.body.appendChild(reminder);
  
  // Auto-remove after 15 seconds
  setTimeout(() => {
    if (reminder.parentNode) {
      reminder.remove();
    }
  }, 15000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.7; transform: scale(1.1); }
  }
`;
document.head.appendChild(style);

// Initialize
resetIdleTimer();

// Check for productivity reminders every 5 minutes
setInterval(checkProductivityReminder, 5 * 60 * 1000);

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showCustomReminder') {
    showProductivityReminder(request.category);
    sendResponse({ success: true });
  } else if (request.action === 'getPageInfo') {
    sendResponse({
      domain: window.location.hostname.replace('www.', ''),
      url: window.location.href,
      title: document.title,
      timeOnPage: Date.now() - pageStartTime,
      activityLevel: activityLevel,
      isVisible: isPageVisible
    });
  }
  
  return true;
});