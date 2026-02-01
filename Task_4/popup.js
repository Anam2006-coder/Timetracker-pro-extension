// Enhanced Popup Script with Dark Theme
let currentStats = null;
let updateInterval = null;
let isTracking = true;

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Popup initializing...');
    
    try {
        await loadCurrentStats();
        setupEventListeners();
        
        console.log('Popup initialized successfully');
        
        // Start real-time updates every second
        updateInterval = setInterval(updateCurrentSession, 1000);
        
        // Update stats every 10 seconds
        setInterval(loadCurrentStats, 10000);
    } catch (error) {
        console.error('Error initializing popup:', error);
        // Show basic UI even if there's an error
        showBasicUI();
    }
});

// Show basic UI when there are errors
function showBasicUI() {
    console.log('Showing basic UI...');
    
    // Set default values using correct IDs
    const totalTimeEl = document.getElementById('totalTime');
    const productivityScoreEl = document.getElementById('productivityScore');
    const totalSitesEl = document.getElementById('totalSites');
    const productiveTimeEl = document.getElementById('productiveTime');
    
    if (totalTimeEl) totalTimeEl.textContent = '0h 0m';
    if (productivityScoreEl) productivityScoreEl.textContent = '0%';
    if (totalSitesEl) totalSitesEl.textContent = '0';
    if (productiveTimeEl) productiveTimeEl.textContent = '0h 0m';
    
    // Still setup event listeners
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    try {
        const viewDashboardBtn = document.getElementById('viewDashboard');
        const toggleTrackingBtn = document.getElementById('toggleTracking');
        const openSettingsBtn = document.getElementById('openSettings');
        const exportDataBtn = document.getElementById('exportData');
        const resetDataBtn = document.getElementById('resetData');
        
        if (viewDashboardBtn) {
            viewDashboardBtn.addEventListener('click', openDashboard);
            console.log('View Dashboard button listener added');
        } else {
            console.error('View Dashboard button not found');
        }
        
        if (toggleTrackingBtn) {
            toggleTrackingBtn.addEventListener('click', toggleTracking);
            console.log('Toggle Tracking button listener added');
        } else {
            console.error('Toggle Tracking button not found');
        }
        
        if (openSettingsBtn) {
            openSettingsBtn.addEventListener('click', openSettings);
            console.log('Settings button listener added');
        } else {
            console.error('Settings button not found');
        }
        
        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', exportData);
            console.log('Export button listener added');
        } else {
            console.error('Export button not found');
        }
        
        if (resetDataBtn) {
            resetDataBtn.addEventListener('click', resetData);
            console.log('Reset button listener added');
        } else {
            console.error('Reset button not found');
        }
        
        console.log('Event listeners setup complete');
    } catch (error) {
        console.error('Error setting up event listeners:', error);
    }
}

// Load current statistics
async function loadCurrentStats() {
    try {
        // First try to get data from storage directly
        const data = await chrome.storage.local.get(['timeData', 'dailyData', 'currentTab', 'isTracking', 'startTime']);
        
        console.log('Raw storage data:', data);
        
        // Calculate stats from storage data
        const today = new Date().toDateString();
        const todayData = data.dailyData?.[today] || {};
        
        console.log('Today\'s data:', todayData);
        
        currentStats = {
            currentTab: data.currentTab,
            isTracking: data.isTracking !== false, // default to true
            startTime: data.startTime,
            todayStats: calculateTodayStats(todayData),
            totalToday: Object.values(todayData).reduce((sum, site) => sum + (site.time || 0), 0),
            productivityScore: calculateProductivityScore(todayData),
            topSites: Object.values(todayData).sort((a, b) => (b.time || 0) - (a.time || 0)).slice(0, 5)
        };
        
        console.log('Calculated stats:', currentStats);
        
        updateUI();
    } catch (error) {
        console.error('Error loading stats:', error);
        // Show default data if there's an error
        currentStats = {
            currentTab: null,
            isTracking: true,
            startTime: null,
            todayStats: { 'highly-productive': 0, 'productive': 0, 'neutral': 0, 'wasteful': 0, 'highly-wasteful': 0 },
            totalToday: 0,
            productivityScore: 0,
            topSites: []
        };
        updateUI();
    }
}

// Helper functions
function calculateTodayStats(todayData) {
    const stats = {
        'highly-productive': 0,
        'productive': 0,
        'neutral': 0,
        'wasteful': 0,
        'highly-wasteful': 0
    };
    
    Object.values(todayData).forEach(site => {
        if (site.category && stats.hasOwnProperty(site.category)) {
            stats[site.category] += site.time || 0;
        }
    });
    
    return stats;
}

function calculateProductivityScore(todayData) {
    const sites = Object.values(todayData);
    const totalTime = sites.reduce((sum, site) => sum + (site.time || 0), 0);
    
    if (totalTime === 0) return 0;
    
    const productiveTime = sites
        .filter(site => site.category === 'highly-productive' || site.category === 'productive')
        .reduce((sum, site) => sum + (site.time || 0), 0);
    
    return Math.round((productiveTime / totalTime) * 100);
}

// Update UI with current stats
function updateUI() {
    if (!currentStats) return;
    
    updateTrackingStatus();
    updateCurrentSite();
    updateTodayOverview();
    updateProductivityScore();
    updateTopSites();
    updateQuickStats();
}

// Update tracking status
function updateTrackingStatus() {
    const statusElement = document.getElementById('trackingStatus');
    const statusDot = statusElement.querySelector('.status-dot');
    const statusText = statusElement.querySelector('span');
    
    if (currentStats.isTracking) {
        statusDot.classList.add('active');
        statusText.textContent = 'Active';
        isTracking = true;
    } else {
        statusDot.classList.remove('active');
        statusText.textContent = 'Paused';
        isTracking = false;
    }
}

// Update current site display
function updateCurrentSite() {
    const siteFavicon = document.getElementById('siteFavicon');
    const siteName = document.getElementById('siteName');
    const siteCategory = document.getElementById('siteCategory');
    
    if (currentStats.currentTab && currentStats.isTracking) {
        const tab = currentStats.currentTab;
        
        // Update favicon
        if (tab.favicon) {
            siteFavicon.innerHTML = `<img src="${tab.favicon}" alt="" style="width: 20px; height: 20px; border-radius: 4px;">`;
        } else {
            siteFavicon.textContent = getCategoryIcon(tab.category);
        }
        
        // Update site name
        siteName.textContent = tab.domain || 'Unknown Site';
        
        // Update category
        const categoryText = formatCategory(tab.category);
        siteCategory.innerHTML = `
            <span class="category-dot"></span>
            <span>${categoryText}</span>
        `;
        siteCategory.className = `site-category ${tab.category}`;
    } else {
        siteFavicon.textContent = '🌐';
        siteName.textContent = 'No active site';
        siteCategory.innerHTML = `
            <span class="category-dot"></span>
            <span>Neutral</span>
        `;
        siteCategory.className = 'site-category neutral';
    }
}

// Update current session time
function updateCurrentSession() {
    if (currentStats && currentStats.isTracking && currentStats.startTime) {
        const elapsed = Date.now() - currentStats.startTime;
        const timeDisplay = document.getElementById('currentTime');
        timeDisplay.textContent = formatTime(elapsed);
    } else {
        document.getElementById('currentTime').textContent = '00:00';
    }
}

// Update today's overview
function updateTodayOverview() {
    if (!currentStats.todayStats) return;
    
    const stats = currentStats.todayStats;
    
    const highlyProductiveEl = document.getElementById('highlyProductiveTime');
    const productiveEl = document.getElementById('productiveTime');
    const neutralEl = document.getElementById('neutralTime');
    const wastefulEl = document.getElementById('wastefulTime');
    const highlyWastefulEl = document.getElementById('highlyWastefulTime');
    
    if (highlyProductiveEl) highlyProductiveEl.textContent = formatTime(stats['highly-productive'] || 0);
    if (productiveEl) productiveEl.textContent = formatTime(stats['productive'] || 0);
    if (neutralEl) neutralEl.textContent = formatTime(stats['neutral'] || 0);
    if (wastefulEl) wastefulEl.textContent = formatTime(stats['wasteful'] || 0);
    if (highlyWastefulEl) highlyWastefulEl.textContent = formatTime(stats['highly-wasteful'] || 0);
}

// Update productivity score
function updateProductivityScore() {
    const score = currentStats.productivityScore || 0;
    const scoreElement = document.getElementById('productivityScore');
    const descriptionElement = document.getElementById('scoreDescription');
    const circleElement = document.getElementById('scoreCircle');
    
    if (scoreElement) scoreElement.textContent = `${score}%`;
    
    // Update circle gradient
    if (circleElement) {
        const degrees = (score / 100) * 360;
        const productiveColor = getScoreColor(score);
        circleElement.style.background = `conic-gradient(${productiveColor} 0deg, ${productiveColor} ${degrees}deg, #333 ${degrees}deg)`;
    }
    
    // Update description
    if (descriptionElement) {
        let description = getScoreDescription(score);
        descriptionElement.textContent = description;
    }
    
    // Update breakdown percentages
    const totalTime = currentStats.totalToday || 0;
    if (totalTime > 0) {
        const productiveTime = (currentStats.todayStats['highly-productive'] || 0) + (currentStats.todayStats['productive'] || 0);
        const wastefulTime = (currentStats.todayStats['wasteful'] || 0) + (currentStats.todayStats['highly-wasteful'] || 0);
        
        const productivePercentage = Math.round((productiveTime / totalTime) * 100);
        const wastefulPercentage = Math.round((wastefulTime / totalTime) * 100);
        
        const productivePercentageEl = document.getElementById('productivePercentage');
        const wastefulPercentageEl = document.getElementById('wastefulPercentage');
        
        if (productivePercentageEl) productivePercentageEl.textContent = `${productivePercentage}%`;
        if (wastefulPercentageEl) wastefulPercentageEl.textContent = `${wastefulPercentage}%`;
    } else {
        const productivePercentageEl = document.getElementById('productivePercentage');
        const wastefulPercentageEl = document.getElementById('wastefulPercentage');
        
        if (productivePercentageEl) productivePercentageEl.textContent = '0%';
        if (wastefulPercentageEl) wastefulPercentageEl.textContent = '0%';
    }
}

// Update top sites
function updateTopSites() {
    const topSitesElement = document.getElementById('topSites');
    const sites = currentStats.topSites || [];
    
    if (!topSitesElement) {
        console.error('topSites element not found');
        return;
    }
    
    if (sites.length === 0) {
        topSitesElement.innerHTML = '<div class="no-data">No sites visited today</div>';
        return;
    }
    
    topSitesElement.innerHTML = sites.map(site => `
        <div class="site-item">
            <div class="site-item-info">
                <div class="site-item-favicon">
                    ${site.favicon ? 
                        `<img src="${site.favicon}" alt="" style="width: 16px; height: 16px; border-radius: 2px;">` : 
                        getCategoryIcon(site.category)
                    }
                </div>
                <div class="site-item-details">
                    <div class="site-item-name">${site.domain}</div>
                    <div class="site-item-category">${formatCategory(site.category)} • ${site.type || 'Other'}</div>
                </div>
            </div>
            <div class="site-item-stats">
                <div class="site-item-time">${formatTime(site.time)}</div>
                <div class="site-item-visits">${site.visits} visits</div>
            </div>
        </div>
    `).join('');
}

// Update quick stats
function updateQuickStats() {
    const sites = currentStats.topSites || [];
    const totalTime = currentStats.totalToday || 0;
    
    const totalSitesEl = document.getElementById('totalSites');
    const totalTimeEl = document.getElementById('totalTime');
    const focusScoreEl = document.getElementById('focusScore');
    
    if (totalSitesEl) totalSitesEl.textContent = sites.length;
    if (totalTimeEl) totalTimeEl.textContent = formatTime(totalTime);
    
    // Calculate focus score (time on top site / total time * 100)
    const focusScore = sites.length > 0 && totalTime > 0 ? 
        Math.round(((sites[0].time || 0) / totalTime) * 100) : 0;
    if (focusScoreEl) focusScoreEl.textContent = focusScore;
}

// Toggle tracking
async function toggleTracking() {
    try {
        isTracking = !isTracking;
        
        // Save to storage
        await chrome.storage.local.set({ isTracking: isTracking });
        
        // Update button
        const button = document.getElementById('toggleTracking');
        const icon = button.querySelector('.btn-icon');
        const text = button.querySelector('span:last-child');
        
        if (isTracking) {
            icon.textContent = '⏸️';
            text.textContent = 'Pause Tracking';
            button.className = 'btn btn-secondary';
        } else {
            icon.textContent = '▶️';
            text.textContent = 'Resume Tracking';
            button.className = 'btn btn-primary';
        }
        
        // Reload stats
        await loadCurrentStats();
    } catch (error) {
        console.error('Error toggling tracking:', error);
    }
}

// Open dashboard
function openDashboard() {
    try {
        chrome.tabs.create({
            url: chrome.runtime.getURL('dashboard-simple-html.html')
        });
    } catch (error) {
        console.error('Error opening dashboard:', error);
        // Fallback: try to open in current tab
        window.open(chrome.runtime.getURL('dashboard-simple-html.html'), '_blank');
    }
}

// Open settings
function openSettings() {
    chrome.tabs.create({
        url: chrome.runtime.getURL('settings.html')
    });
}

// Export data
async function exportData() {
    try {
        const data = await chrome.storage.local.get(['timeData', 'dailyData', 'hourlyData', 'weeklyData']);
        
        const exportData = {
            timeData: data.timeData || {},
            dailyData: data.dailyData || {},
            hourlyData: data.hourlyData || {},
            weeklyData: data.weeklyData || {},
            exportDate: new Date().toISOString(),
            version: '2.0.0'
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `timetracker-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        
        showSuccess('Data exported successfully!');
    } catch (error) {
        console.error('Error exporting data:', error);
        showError('Failed to export data');
    }
}

// Reset data
async function resetData() {
    if (!confirm('Are you sure you want to reset all tracking data? This action cannot be undone.')) {
        return;
    }
    
    try {
        await chrome.storage.local.clear();
        
        // Reinitialize storage
        await chrome.runtime.sendMessage({ action: 'initializeStorage' });
        
        // Reload stats
        await loadCurrentStats();
        
        showSuccess('All data has been reset!');
    } catch (error) {
        console.error('Error resetting data:', error);
        showError('Failed to reset data');
    }
}

// Utility functions
function formatTime(milliseconds) {
    if (!milliseconds || milliseconds < 0) return '0m';
    
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
        return `${minutes}m`;
    } else {
        return `${seconds}s`;
    }
}

function formatCategory(category) {
    const categoryNames = {
        'highly-productive': 'Highly Productive',
        'productive': 'Productive',
        'neutral': 'Neutral',
        'wasteful': 'Wasteful',
        'highly-wasteful': 'Highly Wasteful'
    };
    return categoryNames[category] || 'Unknown';
}

function getCategoryIcon(category) {
    const icons = {
        'highly-productive': '🚀',
        'productive': '✅',
        'neutral': '⚪',
        'wasteful': '⚠️',
        'highly-wasteful': '🚫'
    };
    return icons[category] || '🌐';
}

function getScoreColor(score) {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#8BC34A';
    if (score >= 40) return '#FF9800';
    if (score >= 20) return '#FF5722';
    return '#F44336';
}

function getScoreDescription(score) {
    if (score >= 80) return '🎉 Excellent productivity! You\'re crushing it today!';
    if (score >= 60) return '👍 Good productivity! Keep up the great work!';
    if (score >= 40) return '📈 Moderate productivity. You can do better!';
    if (score >= 20) return '⚠️ Low productivity. Time to focus more!';
    if (score > 0) return '🚫 Very low productivity. Let\'s get back on track!';
    return 'Start browsing to see your productivity score!';
}

function showSuccess(message) {
    // Simple success feedback (you could enhance this with a toast notification)
    console.log('Success:', message);
}

function showError(message) {
    // Simple error feedback (you could enhance this with a toast notification)
    console.error('Error:', message);
}

// Clean up on popup close
window.addEventListener('beforeunload', () => {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
});