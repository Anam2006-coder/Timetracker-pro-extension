// Enhanced Dashboard Script with Dark Theme Analytics
class TimeTrackerDashboard {
    constructor() {
        this.currentTab = 'overview';
        this.selectedDate = new Date();
        this.selectedWeek = this.getWeekStart(new Date());
        this.charts = {};
        this.data = {
            timeData: {},
            dailyData: {},
            hourlyData: {},
            weeklyData: {}
        };
        
        this.init();
    }

    async init() {
        this.showLoading();
        await this.loadData();
        this.setupEventListeners();
        this.setupNavigation();
        
        // Render current tab immediately (without charts)
        this.renderCurrentTab();
        this.hideLoading();
        
        // Load charts asynchronously after the page is ready
        this.loadChartsAsync();
    }
    
    // Load charts asynchronously
    async loadChartsAsync() {
        // Wait a bit for the page to settle
        setTimeout(() => {
            if (typeof Chart !== 'undefined') {
                // Re-render current tab with charts
                this.renderCurrentTab();
            }
        }, 1000);
    }

    // Data Loading
    async loadData() {
        try {
            const result = await chrome.storage.local.get(['timeData', 'dailyData', 'hourlyData', 'weeklyData']);
            this.data = {
                timeData: result.timeData || {},
                dailyData: result.dailyData || {},
                hourlyData: result.hourlyData || {},
                weeklyData: result.weeklyData || {}
            };
        } catch (error) {
            console.error('Error loading data:', error);
            this.showError('Failed to load data');
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Header buttons
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());

        // Date navigation
        document.getElementById('prevDay')?.addEventListener('click', () => this.changeDate(-1));
        document.getElementById('nextDay')?.addEventListener('click', () => this.changeDate(1));
        document.getElementById('prevWeek')?.addEventListener('click', () => this.changeWeek(-1));
        document.getElementById('nextWeek')?.addEventListener('click', () => this.changeWeek(1));

        // Filters
        document.getElementById('categoryFilter')?.addEventListener('change', () => this.updateSitesTable());
        document.getElementById('timeFilter')?.addEventListener('change', () => this.updateSitesTable());

        // Chart controls
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleChartControl(e));
        });

        // View all sites
        document.getElementById('viewAllSites')?.addEventListener('click', () => this.switchTab('sites'));
    }

    // Navigation
    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });
    }

    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        this.currentTab = tabName;
        this.renderCurrentTab();
    }

    // Render Current Tab
    async renderCurrentTab() {
        switch (this.currentTab) {
            case 'overview':
                await this.renderOverview();
                break;
            case 'daily':
                await this.renderDaily();
                break;
            case 'weekly':
                await this.renderWeekly();
                break;
            case 'sites':
                await this.renderSites();
                break;
            case 'productivity':
                await this.renderProductivity();
                break;
        }
    }

    // Overview Tab
    async renderOverview() {
        const today = new Date().toDateString();
        const todayData = this.data.dailyData[today] || {};
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
        const yesterdayData = this.data.dailyData[yesterday] || {};

        // Calculate stats
        const stats = this.calculateDayStats(todayData);
        const yesterdayStats = this.calculateDayStats(yesterdayData);

        // Update quick stats
        this.updateQuickStats(stats, yesterdayStats);

        // Update charts (or fallbacks)
        if (typeof Chart !== 'undefined') {
            await this.renderActivityChart();
            await this.renderCategoryChart(todayData);
        } else {
            this.renderTextFallbacks(todayData);
        }

        // Update top sites
        this.updateTopSites(todayData);
    }
    
    // Text fallbacks when charts aren't available
    renderTextFallbacks(todayData) {
        // Activity chart fallback
        const activityContainer = document.getElementById('activityChart')?.parentElement;
        if (activityContainer) {
            const totalMinutes = Object.values(todayData).reduce((sum, site) => sum + site.time, 0) / (1000 * 60);
            activityContainer.innerHTML = `
                <div class="no-chart">
                    <h4>Today's Activity</h4>
                    <p>Total active time: ${Math.round(totalMinutes)} minutes</p>
                    <p>Sites visited: ${Object.keys(todayData).length}</p>
                </div>
            `;
        }
        
        // Category chart fallback
        const categoryContainer = document.getElementById('categoryChart')?.parentElement;
        if (categoryContainer) {
            const stats = this.calculateDayStats(todayData);
            const categories = [
                { name: 'Highly Productive', time: stats.categoryTimes['highly-productive'], color: '#4CAF50' },
                { name: 'Productive', time: stats.categoryTimes['productive'], color: '#8BC34A' },
                { name: 'Neutral', time: stats.categoryTimes['neutral'], color: '#FF9800' },
                { name: 'Wasteful', time: stats.categoryTimes['wasteful'], color: '#FF5722' },
                { name: 'Highly Wasteful', time: stats.categoryTimes['highly-wasteful'], color: '#F44336' }
            ].filter(cat => cat.time > 0);
            
            categoryContainer.innerHTML = `
                <div class="no-chart">
                    <h4>Category Breakdown</h4>
                    ${categories.map(cat => `
                        <div style="display: flex; justify-content: space-between; margin: 8px 0; color: ${cat.color};">
                            <span>${cat.name}</span>
                            <span>${this.formatTime(cat.time)}</span>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    }

    calculateDayStats(dayData) {
        const sites = Object.values(dayData);
        const totalTime = sites.reduce((sum, site) => sum + site.time, 0);
        const sitesCount = sites.length;
        
        const categoryTimes = {
            'highly-productive': 0,
            'productive': 0,
            'neutral': 0,
            'wasteful': 0,
            'highly-wasteful': 0
        };

        sites.forEach(site => {
            categoryTimes[site.category] += site.time;
        });

        const productiveTime = categoryTimes['highly-productive'] + categoryTimes['productive'];
        const productivityScore = totalTime > 0 ? Math.round((productiveTime / totalTime) * 100) : 0;

        return {
            totalTime,
            sitesCount,
            productiveTime,
            productivityScore,
            categoryTimes
        };
    }

    updateQuickStats(stats, yesterdayStats) {
        // Total time
        document.getElementById('totalTimeToday').textContent = this.formatTime(stats.totalTime);
        const timeChange = this.calculatePercentageChange(stats.totalTime, yesterdayStats.totalTime);
        this.updateStatChange('timeChange', timeChange);

        // Productivity score
        document.getElementById('productivityScore').textContent = `${stats.productivityScore}%`;
        const scoreChange = stats.productivityScore - yesterdayStats.productivityScore;
        this.updateStatChange('scoreChange', scoreChange, '%');

        // Sites visited
        document.getElementById('sitesVisited').textContent = stats.sitesCount;
        const sitesChange = stats.sitesCount - yesterdayStats.sitesCount;
        this.updateStatChange('sitesChange', sitesChange, '');

        // Productive time
        document.getElementById('productiveTime').textContent = this.formatTime(stats.productiveTime);
        const productiveChange = this.calculatePercentageChange(stats.productiveTime, yesterdayStats.productiveTime);
        this.updateStatChange('productiveChange', productiveChange);
    }

    updateStatChange(elementId, change, suffix = '%') {
        const element = document.getElementById(elementId);
        const isPositive = change >= 0;
        
        element.textContent = `${isPositive ? '+' : ''}${change}${suffix}`;
        element.className = `stat-change ${isPositive ? 'positive' : 'negative'}`;
    }

    calculatePercentageChange(current, previous) {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - previous) / previous) * 100);
    }

    // Activity Chart
    async renderActivityChart() {
        const canvas = document.getElementById('activityChart');
        
        if (!canvas) return;
        
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            canvas.parentElement.innerHTML = '<div class="no-chart">Chart.js not loaded - showing data in text format</div>';
            return;
        }
        
        const ctx = canvas.getContext('2d');
        
        // Clear previous chart
        if (this.charts.activity) {
            this.charts.activity.destroy();
        }

        const today = new Date().toDateString();
        const hourlyData = this.getHourlyDataForDay(today);

        const labels = Array.from({length: 24}, (_, i) => `${i}:00`);
        const data = labels.map((_, hour) => {
            const hourKey = `${today}-${hour}`;
            const hourData = this.data.hourlyData[hourKey] || {};
            return Object.values(hourData).reduce((sum, site) => sum + site.time, 0) / (1000 * 60); // Convert to minutes
        });

        this.charts.activity = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Activity (minutes)',
                    data: data,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: '#333'
                        },
                        ticks: {
                            color: '#888'
                        }
                    },
                    y: {
                        grid: {
                            color: '#333'
                        },
                        ticks: {
                            color: '#888'
                        }
                    }
                }
            }
        });
    }

    // Category Chart
    async renderCategoryChart(dayData) {
        const canvas = document.getElementById('categoryChart');
        
        if (!canvas) return;
        
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            canvas.parentElement.innerHTML = '<div class="no-chart">Chart.js not loaded - showing data in text format</div>';
            return;
        }
        
        const ctx = canvas.getContext('2d');
        
        // Clear previous chart
        if (this.charts.category) {
            this.charts.category.destroy();
        }

        const categoryTimes = {
            'highly-productive': 0,
            'productive': 0,
            'neutral': 0,
            'wasteful': 0,
            'highly-wasteful': 0
        };

        Object.values(dayData).forEach(site => {
            categoryTimes[site.category] += site.time;
        });

        const labels = ['Highly Productive', 'Productive', 'Neutral', 'Wasteful', 'Highly Wasteful'];
        const data = Object.values(categoryTimes).map(time => time / (1000 * 60)); // Convert to minutes
        const colors = ['#4CAF50', '#8BC34A', '#FF9800', '#FF5722', '#F44336'];

        // Update legend
        this.updateCategoryLegend(labels, colors, data);

        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderColor: '#1a1a1a',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    updateCategoryLegend(labels, colors, data) {
        const legend = document.getElementById('categoryLegend');
        const total = data.reduce((sum, value) => sum + value, 0);
        
        legend.innerHTML = labels.map((label, index) => {
            const percentage = total > 0 ? Math.round((data[index] / total) * 100) : 0;
            return `
                <div class="legend-item">
                    <div class="legend-dot" style="background: ${colors[index]}"></div>
                    <span>${label} (${percentage}%)</span>
                </div>
            `;
        }).join('');
    }

    // Top Sites
    updateTopSites(dayData) {
        const sites = Object.values(dayData)
            .sort((a, b) => b.time - a.time)
            .slice(0, 6);

        const container = document.getElementById('topSitesGrid');
        
        if (sites.length === 0) {
            container.innerHTML = '<div class="no-data"><div class="no-data-icon">🌐</div>No websites visited today</div>';
            return;
        }

        container.innerHTML = sites.map(site => `
            <div class="site-card">
                <div class="site-card-header">
                    <div class="site-favicon">
                        ${site.favicon ? 
                            `<img src="${site.favicon}" alt="" style="width: 20px; height: 20px; border-radius: 4px;">` : 
                            this.getCategoryIcon(site.category)
                        }
                    </div>
                    <div class="site-info">
                        <div class="site-name">${site.domain}</div>
                        <div class="site-category ${site.category}">${this.formatCategory(site.category)}</div>
                    </div>
                </div>
                <div class="site-stats">
                    <div class="site-time">${this.formatTime(site.time)}</div>
                    <div class="site-visits">${site.visits} visits</div>
                </div>
            </div>
        `).join('');
    }

    // Daily Tab
    async renderDaily() {
        const dateStr = this.selectedDate.toDateString();
        const dayData = this.data.dailyData[dateStr] || {};
        const stats = this.calculateDayStats(dayData);

        // Update date display
        document.getElementById('selectedDate').textContent = this.formatDate(this.selectedDate);

        // Update daily stats
        document.getElementById('dailyTotalTime').textContent = this.formatTime(stats.totalTime);
        document.getElementById('dailyProductiveTime').textContent = this.formatTime(stats.productiveTime);
        
        const wastefulTime = stats.categoryTimes['wasteful'] + stats.categoryTimes['highly-wasteful'];
        document.getElementById('dailyWastefulTime').textContent = this.formatTime(wastefulTime);
        document.getElementById('dailyScore').textContent = `${stats.productivityScore}%`;

        // Render hourly chart
        await this.renderHourlyChart(dateStr);

        // Update sites list
        this.updateDailySitesList(dayData);
    }

    async renderHourlyChart(dateStr) {
        const canvas = document.getElementById('hourlyChart');
        const ctx = canvas.getContext('2d');
        
        if (this.charts.hourly) {
            this.charts.hourly.destroy();
        }

        const labels = Array.from({length: 24}, (_, i) => `${i}:00`);
        const datasets = [
            {
                label: 'Productive',
                data: [],
                backgroundColor: 'rgba(76, 175, 80, 0.8)',
                borderColor: '#4CAF50',
                borderWidth: 1
            },
            {
                label: 'Neutral',
                data: [],
                backgroundColor: 'rgba(255, 152, 0, 0.8)',
                borderColor: '#FF9800',
                borderWidth: 1
            },
            {
                label: 'Wasteful',
                data: [],
                backgroundColor: 'rgba(255, 87, 34, 0.8)',
                borderColor: '#FF5722',
                borderWidth: 1
            }
        ];

        // Populate data
        labels.forEach((_, hour) => {
            const hourKey = `${dateStr}-${hour}`;
            const hourData = this.data.hourlyData[hourKey] || {};
            
            let productive = 0, neutral = 0, wasteful = 0;
            
            Object.values(hourData).forEach(site => {
                const minutes = site.time / (1000 * 60);
                if (site.category === 'highly-productive' || site.category === 'productive') {
                    productive += minutes;
                } else if (site.category === 'neutral') {
                    neutral += minutes;
                } else {
                    wasteful += minutes;
                }
            });

            datasets[0].data.push(productive);
            datasets[1].data.push(neutral);
            datasets[2].data.push(wasteful);
        });

        this.charts.hourly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: true,
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    },
                    y: {
                        stacked: true,
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#888' }
                    }
                }
            }
        });
    }

    updateDailySitesList(dayData) {
        const sites = Object.values(dayData).sort((a, b) => b.time - a.time);
        const container = document.getElementById('dailySitesList');

        if (sites.length === 0) {
            container.innerHTML = '<div class="no-data"><div class="no-data-icon">🌐</div>No websites visited on this day</div>';
            return;
        }

        container.innerHTML = sites.map(site => `
            <div class="site-list-item">
                <div class="site-list-info">
                    <div class="site-list-favicon">
                        ${site.favicon ? 
                            `<img src="${site.favicon}" alt="" style="width: 16px; height: 16px; border-radius: 2px;">` : 
                            this.getCategoryIcon(site.category)
                        }
                    </div>
                    <div class="site-list-details">
                        <div class="site-list-name">${site.domain}</div>
                        <div class="site-list-category">${this.formatCategory(site.category)} • ${site.type || 'Other'}</div>
                    </div>
                </div>
                <div class="site-list-stats">
                    <div class="site-list-time">${this.formatTime(site.time)}</div>
                    <div class="site-list-visits">${site.visits} visits</div>
                </div>
            </div>
        `).join('');
    }

    // Weekly Tab
    async renderWeekly() {
        const weekStart = this.selectedWeek;
        const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
        
        document.getElementById('selectedWeek').textContent = this.formatWeekRange(weekStart, weekEnd);

        await this.renderWeeklyChart();
        this.updateWeeklySummary();
    }

    async renderWeeklyChart() {
        const canvas = document.getElementById('weeklyChart');
        const ctx = canvas.getContext('2d');
        
        if (this.charts.weekly) {
            this.charts.weekly.destroy();
        }

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const datasets = [
            {
                label: 'Productive',
                data: [],
                backgroundColor: 'rgba(76, 175, 80, 0.8)',
                borderColor: '#4CAF50',
                borderWidth: 2
            },
            {
                label: 'Neutral',
                data: [],
                backgroundColor: 'rgba(255, 152, 0, 0.8)',
                borderColor: '#FF9800',
                borderWidth: 2
            },
            {
                label: 'Wasteful',
                data: [],
                backgroundColor: 'rgba(255, 87, 34, 0.8)',
                borderColor: '#FF5722',
                borderWidth: 2
            }
        ];

        // Populate weekly data
        for (let i = 0; i < 7; i++) {
            const date = new Date(this.selectedWeek.getTime() + i * 24 * 60 * 60 * 1000);
            const dateStr = date.toDateString();
            const dayData = this.data.dailyData[dateStr] || {};
            const stats = this.calculateDayStats(dayData);

            const productiveHours = (stats.categoryTimes['highly-productive'] + stats.categoryTimes['productive']) / (1000 * 60 * 60);
            const neutralHours = stats.categoryTimes['neutral'] / (1000 * 60 * 60);
            const wastefulHours = (stats.categoryTimes['wasteful'] + stats.categoryTimes['highly-wasteful']) / (1000 * 60 * 60);

            datasets[0].data.push(productiveHours);
            datasets[1].data.push(neutralHours);
            datasets[2].data.push(wastefulHours);
        }

        this.charts.weekly = new Chart(ctx, {
            type: 'line',
            data: {
                labels: days,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    },
                    y: {
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#888' }
                    }
                }
            }
        });
    }

    updateWeeklySummary() {
        // Calculate weekly summary data
        let totalProductiveTime = 0;
        let dailyScores = [];
        let mostProductiveDay = '';
        let maxProductiveTime = 0;

        for (let i = 0; i < 7; i++) {
            const date = new Date(this.selectedWeek.getTime() + i * 24 * 60 * 60 * 1000);
            const dateStr = date.toDateString();
            const dayData = this.data.dailyData[dateStr] || {};
            const stats = this.calculateDayStats(dayData);

            const dayProductiveTime = stats.categoryTimes['highly-productive'] + stats.categoryTimes['productive'];
            totalProductiveTime += dayProductiveTime;
            dailyScores.push(stats.productivityScore);

            if (dayProductiveTime > maxProductiveTime) {
                maxProductiveTime = dayProductiveTime;
                mostProductiveDay = date.toLocaleDateString('en-US', { weekday: 'long' });
            }
        }

        const avgDailyScore = dailyScores.length > 0 ? Math.round(dailyScores.reduce((a, b) => a + b, 0) / dailyScores.length) : 0;

        // Update summary cards
        document.getElementById('mostProductiveDay').textContent = mostProductiveDay || 'None';
        document.getElementById('avgDailyScore').textContent = `${avgDailyScore}%`;
        document.getElementById('weeklyProductiveTime').textContent = this.formatTime(totalProductiveTime);
        
        // Calculate improvement (placeholder)
        document.getElementById('weeklyImprovement').textContent = '+5%';
    }

    // Sites Tab
    async renderSites() {
        this.updateSitesTable();
    }

    updateSitesTable() {
        const categoryFilter = document.getElementById('categoryFilter').value;
        const timeFilter = document.getElementById('timeFilter').value;
        
        let sites = [];
        
        // Get sites based on time filter
        if (timeFilter === 'today') {
            const today = new Date().toDateString();
            sites = Object.values(this.data.dailyData[today] || {});
        } else if (timeFilter === 'all') {
            sites = Object.values(this.data.timeData);
        }
        // Add week and month filters as needed

        // Apply category filter
        if (categoryFilter !== 'all') {
            sites = sites.filter(site => site.category === categoryFilter);
        }

        // Sort by time spent
        sites.sort((a, b) => (b.totalTime || b.time || 0) - (a.totalTime || a.time || 0));

        const tbody = document.getElementById('sitesTableBody');
        
        if (sites.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No websites found</td></tr>';
            return;
        }

        tbody.innerHTML = sites.map(site => {
            const time = site.totalTime || site.time || 0;
            const visits = site.visits || 0;
            const avgSession = visits > 0 ? time / visits : 0;
            const lastVisit = site.lastVisit ? new Date(site.lastVisit).toLocaleDateString() : 'Unknown';

            return `
                <tr>
                    <td>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            ${site.favicon ? 
                                `<img src="${site.favicon}" alt="" style="width: 16px; height: 16px; border-radius: 2px;">` : 
                                this.getCategoryIcon(site.category)
                            }
                            <span>${site.domain}</span>
                        </div>
                    </td>
                    <td><span class="site-category ${site.category}">${this.formatCategory(site.category)}</span></td>
                    <td>${this.formatTime(time)}</td>
                    <td>${visits}</td>
                    <td>${this.formatTime(avgSession)}</td>
                    <td>${lastVisit}</td>
                </tr>
            `;
        }).join('');
    }

    // Productivity Tab
    async renderProductivity() {
        await this.renderProductivityTrend();
        this.updateFocusSessions();
        this.updateInsights();
    }

    async renderProductivityTrend() {
        const canvas = document.getElementById('productivityTrendChart');
        const ctx = canvas.getContext('2d');
        
        if (this.charts.productivityTrend) {
            this.charts.productivityTrend.destroy();
        }

        // Get last 7 days of data
        const labels = [];
        const data = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
            const dateStr = date.toDateString();
            const dayData = this.data.dailyData[dateStr] || {};
            const stats = this.calculateDayStats(dayData);
            
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            data.push(stats.productivityScore);
        }

        this.charts.productivityTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Productivity Score',
                    data: data,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#4CAF50',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    },
                    y: {
                        min: 0,
                        max: 100,
                        grid: { color: '#333' },
                        ticks: { color: '#888' }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    updateFocusSessions() {
        const today = new Date().toDateString();
        const todayData = this.data.dailyData[today] || {};
        
        // Find focus sessions (productive sites with >15 minutes)
        const focusSessions = Object.values(todayData)
            .filter(site => 
                (site.category === 'highly-productive' || site.category === 'productive') && 
                site.time > 15 * 60 * 1000
            )
            .sort((a, b) => b.time - a.time);

        const container = document.getElementById('focusSessions');
        
        if (focusSessions.length === 0) {
            container.innerHTML = '<div class="no-data">No focus sessions today</div>';
            return;
        }

        container.innerHTML = focusSessions.map(session => `
            <div class="focus-session">
                <div class="session-info">
                    <div class="session-site">${session.domain}</div>
                    <div class="session-time">${session.type || 'Productive'}</div>
                </div>
                <div class="session-duration">${this.formatTime(session.time)}</div>
            </div>
        `).join('');
    }

    updateInsights() {
        const insights = this.generateInsights();
        const container = document.getElementById('insightsList');
        
        container.innerHTML = insights.map(insight => `
            <div class="insight-item">
                <div class="insight-icon">${insight.icon}</div>
                <div class="insight-content">
                    <div class="insight-title">${insight.title}</div>
                    <div class="insight-description">${insight.description}</div>
                </div>
            </div>
        `).join('');
    }

    generateInsights() {
        const today = new Date().toDateString();
        const todayData = this.data.dailyData[today] || {};
        const stats = this.calculateDayStats(todayData);
        
        const insights = [];

        // Productivity insights
        if (stats.productivityScore >= 80) {
            insights.push({
                icon: '🎉',
                title: 'Excellent Productivity!',
                description: 'You\'re having a highly productive day. Keep up the great work!'
            });
        } else if (stats.productivityScore < 40) {
            insights.push({
                icon: '⚠️',
                title: 'Focus Opportunity',
                description: 'Consider reducing time on distracting websites to boost your productivity score.'
            });
        }

        // Time management insights
        const totalHours = stats.totalTime / (1000 * 60 * 60);
        if (totalHours > 8) {
            insights.push({
                icon: '⏰',
                title: 'Long Screen Time',
                description: 'You\'ve been online for over 8 hours today. Consider taking regular breaks.'
            });
        }

        // Site diversity insights
        if (stats.sitesCount < 5) {
            insights.push({
                icon: '🎯',
                title: 'Focused Browsing',
                description: 'You\'re staying focused on fewer websites today. This can improve concentration.'
            });
        }

        // Default insight if none apply
        if (insights.length === 0) {
            insights.push({
                icon: '📊',
                title: 'Track Your Progress',
                description: 'Keep using TimeTracker Pro to build better browsing habits and improve productivity.'
            });
        }

        return insights;
    }

    // Date Navigation
    changeDate(days) {
        this.selectedDate.setDate(this.selectedDate.getDate() + days);
        this.renderDaily();
    }

    changeWeek(weeks) {
        this.selectedWeek.setDate(this.selectedWeek.getDate() + (weeks * 7));
        this.renderWeekly();
    }

    // Chart Controls
    handleChartControl(e) {
        const button = e.currentTarget;
        const period = button.dataset.period;
        
        // Update button states
        button.parentElement.querySelectorAll('.chart-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        
        // Update chart based on period
        if (period === 'week') {
            // Implement weekly activity chart
        }
    }

    // Utility Functions
    formatTime(milliseconds) {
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

    formatCategory(category) {
        const categoryNames = {
            'highly-productive': 'Highly Productive',
            'productive': 'Productive',
            'neutral': 'Neutral',
            'wasteful': 'Wasteful',
            'highly-wasteful': 'Highly Wasteful'
        };
        return categoryNames[category] || 'Unknown';
    }

    getCategoryIcon(category) {
        const icons = {
            'highly-productive': '🚀',
            'productive': '✅',
            'neutral': '⚪',
            'wasteful': '⚠️',
            'highly-wasteful': '🚫'
        };
        return icons[category] || '🌐';
    }

    formatDate(date) {
        const today = new Date();
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        }
    }

    formatWeekRange(start, end) {
        const today = new Date();
        const thisWeekStart = this.getWeekStart(today);
        
        if (start.toDateString() === thisWeekStart.toDateString()) {
            return 'This Week';
        } else {
            return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
        }
    }

    getWeekStart(date) {
        const start = new Date(date);
        start.setDate(date.getDate() - date.getDay());
        start.setHours(0, 0, 0, 0);
        return start;
    }

    getHourlyDataForDay(dateStr) {
        const hourlyData = {};
        for (let hour = 0; hour < 24; hour++) {
            const hourKey = `${dateStr}-${hour}`;
            hourlyData[hour] = this.data.hourlyData[hourKey] || {};
        }
        return hourlyData;
    }

    // Actions
    async exportData() {
        try {
            const exportData = {
                ...this.data,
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
        } catch (error) {
            console.error('Error exporting data:', error);
        }
    }

    openSettings() {
        chrome.tabs.create({
            url: chrome.runtime.getURL('settings.html')
        });
    }

    // Loading States
    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    showError(message) {
        console.error(message);
        // Could implement toast notifications here
    }
}

// Chart.js Configuration
Chart.defaults.color = '#888';
Chart.defaults.borderColor = '#333';
Chart.defaults.backgroundColor = 'rgba(76, 175, 80, 0.1)';

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Try to load Chart.js from CDN with timeout
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    
    let chartJsLoaded = false;
    
    script.onload = () => {
        if (!chartJsLoaded) {
            chartJsLoaded = true;
            new TimeTrackerDashboard();
        }
    };
    
    script.onerror = () => {
        if (!chartJsLoaded) {
            chartJsLoaded = true;
            console.warn('Chart.js failed to load from CDN, initializing without charts');
            new TimeTrackerDashboard();
        }
    };
    
    // Timeout fallback - if Chart.js doesn't load in 3 seconds, proceed anyway
    setTimeout(() => {
        if (!chartJsLoaded) {
            chartJsLoaded = true;
            console.warn('Chart.js loading timeout, initializing without charts');
            new TimeTrackerDashboard();
        }
    }, 3000);
    
    document.head.appendChild(script);
});