// Enhanced Background Script for Advanced Time Tracking
let currentTab = null;
let startTime = null;
let isTracking = true;
let sessionData = new Map();

// Enhanced website categories with more comprehensive classification
const WEBSITE_CATEGORIES = {
  // Highly Productive - Development & Learning
  'github.com': { category: 'highly-productive', type: 'Development' },
  'stackoverflow.com': { category: 'highly-productive', type: 'Development' },
  'developer.mozilla.org': { category: 'highly-productive', type: 'Development' },
  'w3schools.com': { category: 'highly-productive', type: 'Learning' },
  'codepen.io': { category: 'highly-productive', type: 'Development' },
  'jsfiddle.net': { category: 'highly-productive', type: 'Development' },
  'replit.com': { category: 'highly-productive', type: 'Development' },
  'codesandbox.io': { category: 'highly-productive', type: 'Development' },
  'leetcode.com': { category: 'highly-productive', type: 'Learning' },
  'hackerrank.com': { category: 'highly-productive', type: 'Learning' },
  'freecodecamp.org': { category: 'highly-productive', type: 'Learning' },
  'coursera.org': { category: 'highly-productive', type: 'Learning' },
  'udemy.com': { category: 'highly-productive', type: 'Learning' },
  'edx.org': { category: 'highly-productive', type: 'Learning' },
  'khanacademy.org': { category: 'highly-productive', type: 'Learning' },
  'pluralsight.com': { category: 'highly-productive', type: 'Learning' },
  'docs.microsoft.com': { category: 'highly-productive', type: 'Documentation' },
  'nodejs.org': { category: 'highly-productive', type: 'Documentation' },
  'reactjs.org': { category: 'highly-productive', type: 'Documentation' },
  'vuejs.org': { category: 'highly-productive', type: 'Documentation' },

  // Productive - Work & Tools
  'docs.google.com': { category: 'productive', type: 'Work Tools' },
  'sheets.google.com': { category: 'productive', type: 'Work Tools' },
  'slides.google.com': { category: 'productive', type: 'Work Tools' },
  'notion.so': { category: 'productive', type: 'Productivity' },
  'trello.com': { category: 'productive', type: 'Project Management' },
  'asana.com': { category: 'productive', type: 'Project Management' },
  'slack.com': { category: 'productive', type: 'Communication' },
  'teams.microsoft.com': { category: 'productive', type: 'Communication' },
  'zoom.us': { category: 'productive', type: 'Communication' },
  'meet.google.com': { category: 'productive', type: 'Communication' },
  'calendar.google.com': { category: 'productive', type: 'Productivity' },
  'gmail.com': { category: 'productive', type: 'Communication' },
  'outlook.com': { category: 'productive', type: 'Communication' },
  'figma.com': { category: 'productive', type: 'Design' },
  'canva.com': { category: 'productive', type: 'Design' },

  // Neutral - Information & Utilities
  'google.com': { category: 'neutral', type: 'Search' },
  'bing.com': { category: 'neutral', type: 'Search' },
  'wikipedia.org': { category: 'neutral', type: 'Information' },
  'news.google.com': { category: 'neutral', type: 'News' },
  'bbc.com': { category: 'neutral', type: 'News' },
  'cnn.com': { category: 'neutral', type: 'News' },
  'medium.com': { category: 'neutral', type: 'Reading' },
  'dev.to': { category: 'neutral', type: 'Reading' },

  // Wasteful - Social Media & Entertainment
  'facebook.com': { category: 'wasteful', type: 'Social Media' },
  'instagram.com': { category: 'wasteful', type: 'Social Media' },
  'twitter.com': { category: 'wasteful', type: 'Social Media' },
  'x.com': { category: 'wasteful', type: 'Social Media' },
  'tiktok.com': { category: 'wasteful', type: 'Social Media' },
  'snapchat.com': { category: 'wasteful', type: 'Social Media' },
  'reddit.com': { category: 'wasteful', type: 'Social Media' },
  'youtube.com': { category: 'wasteful', type: 'Entertainment' },
  'netflix.com': { category: 'wasteful', type: 'Entertainment' },
  'hulu.com': { category: 'wasteful', type: 'Entertainment' },
  'twitch.tv': { category: 'wasteful', type: 'Entertainment' },
  'pinterest.com': { category: 'wasteful', type: 'Social Media' },
  'tumblr.com': { category: 'wasteful', type: 'Social Media' },
  'discord.com': { category: 'wasteful', type: 'Social Media' },
  'whatsapp.com': { category: 'wasteful', type: 'Social Media' },
  'telegram.org': { category: 'wasteful', type: 'Social Media' },
  'spotify.com': { category: 'wasteful', type: 'Entertainment' },
  'soundcloud.com': { category: 'wasteful', type: 'Entertainment' },

  // Highly Wasteful - Shopping & Games
  'amazon.com': { category: 'highly-wasteful', type: 'Shopping' },
  'ebay.com': { category: 'highly-wasteful', type: 'Shopping' },
  'aliexpress.com': { category: 'highly-wasteful', type: 'Shopping' },
  'flipkart.com': { category: 'highly-wasteful', type: 'Shopping' },
  'myntra.com': { category: 'highly-wasteful', type: 'Shopping' },
  'zomato.com': { category: 'highly-wasteful', type: 'Food Delivery' },
  'swiggy.com': { category: 'highly-wasteful', type: 'Food Delivery' },
  'games.com': { category: 'highly-wasteful', type: 'Games' },
  'miniclip.com': { category: 'highly-wasteful', type: 'Games' },
  'pogo.com': { category: 'highly-wasteful', type: 'Games' }
};

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('TimeTracker Pro installed');
  initializeStorage();
  setupAlarms();
});

// Handle tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await handleTabChange(activeInfo.tabId);
});

// Handle tab updates
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    await handleTabChange(tabId);
  }
});

// Handle window focus changes
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await stopTracking();
  } else {
    const tabs = await chrome.tabs.query({ active: true, windowId: windowId });
    if (tabs.length > 0) {
      await handleTabChange(tabs[0].id);
    }
  }
});

// Handle alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'saveData') {
    await saveCurrentSession();
  } else if (alarm.name === 'dailyReset') {
    await performDailyReset();
  }
});

// Handle tab change
async function handleTabChange(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      await stopTracking();
      return;
    }

    await stopTracking();
    await startTracking(tab);
  } catch (error) {
    console.error('Error handling tab change:', error);
  }
}

// Start tracking
async function startTracking(tab) {
  if (!isTracking) return;

  const domain = extractDomain(tab.url);
  if (!domain) return;

  const websiteInfo = getWebsiteInfo(domain);
  
  currentTab = {
    id: tab.id,
    url: tab.url,
    domain: domain,
    title: tab.title,
    category: websiteInfo.category,
    type: websiteInfo.type,
    favicon: tab.favIconUrl
  };
  
  startTime = Date.now();
  
  // Update badge
  updateBadge();
  
  console.log(`Started tracking: ${domain} (${websiteInfo.category})`);
}

// Stop tracking
async function stopTracking() {
  if (!currentTab || !startTime) return;

  const endTime = Date.now();
  const timeSpent = endTime - startTime;
  
  // Only save if spent more than 3 seconds
  if (timeSpent > 3000) {
    await saveTimeData(currentTab, timeSpent);
  }
  
  currentTab = null;
  startTime = null;
  
  // Clear badge
  chrome.action.setBadgeText({ text: '' });
}

// Save time data
async function saveTimeData(tab, timeSpent) {
  const today = new Date().toDateString();
  const hour = new Date().getHours();
  
  const data = await chrome.storage.local.get(['timeData', 'dailyData', 'hourlyData', 'weeklyData']);
  
  // Initialize data structures
  if (!data.timeData) data.timeData = {};
  if (!data.dailyData) data.dailyData = {};
  if (!data.hourlyData) data.hourlyData = {};
  if (!data.weeklyData) data.weeklyData = {};
  
  const domain = tab.domain;
  
  // Update all-time data
  if (!data.timeData[domain]) {
    data.timeData[domain] = {
      domain: domain,
      totalTime: 0,
      visits: 0,
      category: tab.category,
      type: tab.type,
      lastVisit: Date.now(),
      title: tab.title,
      favicon: tab.favicon,
      firstVisit: Date.now()
    };
  }
  
  data.timeData[domain].totalTime += timeSpent;
  data.timeData[domain].visits += 1;
  data.timeData[domain].lastVisit = Date.now();
  data.timeData[domain].title = tab.title;
  data.timeData[domain].favicon = tab.favicon;
  
  // Update daily data
  if (!data.dailyData[today]) data.dailyData[today] = {};
  if (!data.dailyData[today][domain]) {
    data.dailyData[today][domain] = {
      domain: domain,
      time: 0,
      visits: 0,
      category: tab.category,
      type: tab.type,
      title: tab.title,
      favicon: tab.favicon
    };
  }
  
  data.dailyData[today][domain].time += timeSpent;
  data.dailyData[today][domain].visits += 1;
  
  // Update hourly data
  const hourKey = `${today}-${hour}`;
  if (!data.hourlyData[hourKey]) data.hourlyData[hourKey] = {};
  if (!data.hourlyData[hourKey][domain]) {
    data.hourlyData[hourKey][domain] = {
      domain: domain,
      time: 0,
      visits: 0,
      category: tab.category,
      type: tab.type
    };
  }
  
  data.hourlyData[hourKey][domain].time += timeSpent;
  data.hourlyData[hourKey][domain].visits += 1;
  
  // Update weekly data
  const weekKey = getWeekKey(new Date());
  if (!data.weeklyData[weekKey]) data.weeklyData[weekKey] = {};
  if (!data.weeklyData[weekKey][domain]) {
    data.weeklyData[weekKey][domain] = {
      domain: domain,
      time: 0,
      visits: 0,
      category: tab.category,
      type: tab.type
    };
  }
  
  data.weeklyData[weekKey][domain].time += timeSpent;
  data.weeklyData[weekKey][domain].visits += 1;
  
  await chrome.storage.local.set({
    timeData: data.timeData,
    dailyData: data.dailyData,
    hourlyData: data.hourlyData,
    weeklyData: data.weeklyData
  });
  
  console.log(`Saved ${Math.round(timeSpent/1000)}s for ${domain} (${tab.category})`);
}

// Extract domain from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return null;
  }
}

// Get website information
function getWebsiteInfo(domain) {
  // Check exact match first
  if (WEBSITE_CATEGORIES[domain]) {
    return WEBSITE_CATEGORIES[domain];
  }
  
  // Check partial matches
  for (const [siteDomain, info] of Object.entries(WEBSITE_CATEGORIES)) {
    if (domain.includes(siteDomain) || siteDomain.includes(domain)) {
      return info;
    }
  }
  
  // Default classification
  return { category: 'neutral', type: 'Other' };
}

// Update badge with current time
function updateBadge() {
  if (!startTime) return;
  
  const elapsed = Date.now() - startTime;
  const minutes = Math.floor(elapsed / 60000);
  
  if (minutes > 0) {
    chrome.action.setBadgeText({ text: `${minutes}m` });
  } else {
    chrome.action.setBadgeText({ text: '•' });
  }
  
  // Set badge color based on category
  const colors = {
    'highly-productive': '#4CAF50',
    'productive': '#8BC34A',
    'neutral': '#FF9800',
    'wasteful': '#FF5722',
    'highly-wasteful': '#F44336'
  };
  
  const color = currentTab ? colors[currentTab.category] || '#9E9E9E' : '#9E9E9E';
  chrome.action.setBadgeBackgroundColor({ color: color });
  
  // Update badge every minute
  setTimeout(updateBadge, 60000);
}

// Initialize storage
async function initializeStorage() {
  const data = await chrome.storage.local.get(['settings', 'timeData', 'dailyData']);
  
  if (!data.settings) {
    await chrome.storage.local.set({
      settings: {
        trackingEnabled: true,
        showNotifications: true,
        productivityGoal: 8 * 60 * 60 * 1000, // 8 hours
        breakReminder: 60 * 60 * 1000, // 1 hour
        darkTheme: true,
        customCategories: {},
        excludedSites: []
      }
    });
  }
  
  if (!data.timeData) {
    await chrome.storage.local.set({ timeData: {} });
  }
  
  if (!data.dailyData) {
    await chrome.storage.local.set({ dailyData: {} });
  }
}

// Setup alarms
function setupAlarms() {
  chrome.alarms.create('saveData', { periodInMinutes: 1 });
  chrome.alarms.create('dailyReset', { when: getNextMidnight() });
}

// Save current session
async function saveCurrentSession() {
  if (currentTab && startTime) {
    const timeSpent = Date.now() - startTime;
    if (timeSpent > 1000) { // Save if more than 1 second
      await saveTimeData(currentTab, timeSpent);
      startTime = Date.now(); // Reset start time
    }
  }
}

// Perform daily reset
async function performDailyReset() {
  console.log('Daily reset performed');
  chrome.alarms.create('dailyReset', { when: getNextMidnight() });
}

// Get next midnight
function getNextMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime();
}

// Get week key
function getWeekKey(date) {
  const startOfWeek = new Date(date);
  startOfWeek.setDate(date.getDate() - date.getDay());
  return startOfWeek.toDateString();
}

// Message handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCurrentTab') {
    sendResponse({
      currentTab: currentTab,
      isTracking: isTracking,
      startTime: startTime
    });
  } else if (request.action === 'toggleTracking') {
    isTracking = !isTracking;
    if (!isTracking) {
      stopTracking();
    }
    sendResponse({ success: true, isTracking: isTracking });
  } else if (request.action === 'getStats') {
    getStats().then(stats => sendResponse(stats));
    return true;
  }
  
  return true;
});

// Get comprehensive stats
async function getStats() {
  const data = await chrome.storage.local.get(['timeData', 'dailyData', 'hourlyData', 'weeklyData']);
  const today = new Date().toDateString();
  
  // Calculate today's stats
  const todayData = data.dailyData?.[today] || {};
  let todayStats = {
    'highly-productive': 0,
    'productive': 0,
    'neutral': 0,
    'wasteful': 0,
    'highly-wasteful': 0
  };
  
  Object.values(todayData).forEach(site => {
    todayStats[site.category] += site.time;
  });
  
  const totalToday = Object.values(todayStats).reduce((a, b) => a + b, 0);
  const productiveToday = todayStats['highly-productive'] + todayStats['productive'];
  const productivityScore = totalToday > 0 ? Math.round((productiveToday / totalToday) * 100) : 0;
  
  return {
    currentTab,
    isTracking,
    startTime,
    todayStats,
    totalToday,
    productivityScore,
    topSites: Object.values(todayData).sort((a, b) => b.time - a.time).slice(0, 5)
  };
}