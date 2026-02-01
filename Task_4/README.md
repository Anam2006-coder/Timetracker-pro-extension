# TimeTracker Pro - Chrome Extension for Time Tracking and Productivity Analytics

A comprehensive Chrome extension that tracks time spent on different websites and provides detailed productivity analytics with a beautiful dark theme dashboard.

## 🚀 Features

### Core Functionality
- **Real-time Time Tracking**: Automatically tracks time spent on every website
- **Smart Website Categorization**: Classifies websites into 5 categories:
  - 🚀 Highly Productive (Development, Learning platforms)
  - ✅ Productive (Work tools, Communication)
  - ⚪ Neutral (Search engines, Information sites)
  - ⚠️ Wasteful (Social media, Entertainment)
  - 🚫 Highly Wasteful (Shopping, Games)

### Analytics Dashboard
- **Dark Theme Interface**: Beautiful, modern dark theme design
- **Multiple Views**: Overview, Daily, Weekly, Sites, and Productivity tabs
- **Interactive Charts**: Activity charts, category breakdowns, productivity trends
- **Detailed Statistics**: Time spent, visits, productivity scores, focus sessions

### Smart Features
- **Activity Detection**: Monitors user activity and idle time
- **Productivity Reminders**: Smart notifications for wasteful site usage
- **Focus Sessions**: Identifies and tracks productive work sessions
- **Custom Categories**: Add custom website categorizations
- **Data Export/Import**: Full data backup and restore functionality

### Privacy & Control
- **Local Storage**: All data stored locally in Chrome storage
- **Optional Backend**: Server component for advanced analytics (optional)
- **Customizable Settings**: Extensive configuration options
- **Excluded Sites**: Ability to exclude specific websites from tracking

## 📁 Project Structure

```
Task_4/
├── manifest.json           # Extension manifest
├── background.js          # Service worker for tracking logic
├── content.js            # Content script for activity detection
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling (dark theme)
├── popup.js              # Popup functionality
├── dashboard.html        # Analytics dashboard
├── dashboard.css         # Dashboard styling (dark theme)
├── dashboard.js          # Dashboard functionality with charts
├── settings.html         # Settings page
├── icons/                # Extension icons
│   ├── icon16.png        # 16x16 icon
│   ├── icon32.png        # 32x32 icon
│   ├── icon48.png        # 48x48 icon
│   └── icon128.png       # 128x128 icon
├── server/               # Optional backend server
│   ├── package.json      # Server dependencies
│   ├── server.js         # Express.js server
│   └── .env              # Environment configuration
└── README.md             # This file
```

## 🛠️ Installation & Setup

### Method 1: Load as Unpacked Extension (Development)

1. **Clone or Download** the Task_4 folder
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top right)
4. **Click "Load unpacked"** and select the Task_4 folder
5. **Pin the extension** to your toolbar for easy access

### Method 2: Create Icons (Optional)

The extension works without icons, but for a better experience:

1. Create PNG files for each icon size (16x16, 32x32, 48x48, 128x128)
2. Use the green gradient design (#4CAF50 to #45a049)
3. Add a white clock/timer symbol
4. Save as `icon16.png`, `icon32.png`, `icon48.png`, `icon128.png` in the `icons/` folder

## 🖥️ Backend Server Setup (Optional)

The extension works fully offline, but you can optionally run the backend server for advanced features:

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation
```bash
cd Task_4/server
npm install
```

### Configuration
1. Copy `.env.example` to `.env` (if needed)
2. Modify environment variables as needed
3. Change JWT_SECRET in production

### Running the Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3001` by default.

### Database
- Uses SQLite database (`timetracker.db`)
- Automatically creates tables on first run
- Stores user accounts, sessions, and analytics data

## 📊 Usage Guide

### Getting Started
1. **Install the extension** following the installation steps
2. **Click the extension icon** in your toolbar
3. **Start browsing** - tracking begins automatically
4. **View your stats** in the popup or dashboard

### Popup Interface
- **Current Session**: Shows active website and time spent
- **Today's Overview**: Category breakdown with time spent
- **Productivity Score**: Real-time productivity percentage
- **Top Sites**: Most visited websites today
- **Quick Actions**: Access dashboard, pause tracking, settings

### Dashboard Features
- **Overview Tab**: Daily summary with charts and top sites
- **Daily Tab**: Detailed daily analysis with hourly breakdown
- **Weekly Tab**: Weekly trends and productivity patterns
- **Sites Tab**: Complete website analytics with filtering
- **Productivity Tab**: Focus sessions and insights

### Settings & Customization
- **General Settings**: Enable/disable tracking, notifications, theme
- **Productivity Goals**: Set daily targets and break reminders
- **Custom Categories**: Add your own website classifications
- **Excluded Sites**: Websites to ignore during tracking
- **Data Management**: Export, import, or reset all data

## 🎯 Productivity Features

### Smart Categorization
The extension automatically categorizes websites:
- **Development**: GitHub, Stack Overflow, documentation sites
- **Learning**: Coursera, Udemy, educational platforms
- **Work Tools**: Google Workspace, Slack, project management
- **Social Media**: Facebook, Twitter, Instagram, TikTok
- **Shopping**: Amazon, eBay, e-commerce sites

### Productivity Insights
- **Daily Productivity Score**: Percentage of productive vs wasteful time
- **Focus Sessions**: Continuous productive work periods
- **Activity Trends**: Hourly and daily usage patterns
- **Smart Reminders**: Notifications for excessive wasteful browsing
- **Weekly Reports**: Productivity trends and improvements

### Customization Options
- **Custom Categories**: Override default categorizations
- **Productivity Goals**: Set personal daily targets
- **Break Reminders**: Configurable break notifications
- **Excluded Sites**: Skip tracking for specific domains
- **Theme Options**: Dark/light theme preferences

## 🔧 Technical Details

### Architecture
- **Manifest V3**: Uses latest Chrome extension standards
- **Service Worker**: Background script for continuous tracking
- **Content Scripts**: Activity detection on all websites
- **Local Storage**: Chrome storage API for data persistence
- **Chart.js**: Interactive charts and visualizations

### Data Storage
- **Local First**: All data stored in Chrome's local storage
- **Privacy Focused**: No data sent to external servers by default
- **Exportable**: Full data export in JSON format
- **Secure**: No sensitive data collection

### Performance
- **Lightweight**: Minimal impact on browsing performance
- **Efficient**: Smart activity detection and data aggregation
- **Responsive**: Real-time updates and smooth animations
- **Scalable**: Handles large amounts of tracking data

## 🛡️ Privacy & Security

### Data Collection
- **Website URLs**: Only domain names, not full URLs
- **Time Tracking**: Start/end times and duration
- **Activity Level**: General activity indicators
- **No Personal Data**: No passwords, form data, or personal information

### Data Storage
- **Local Only**: Data stored locally in Chrome storage
- **No Cloud Sync**: No automatic cloud synchronization
- **User Control**: Full control over data export/import/deletion
- **Transparent**: Open source code for full transparency

### Permissions
- **activeTab**: Access to current tab information
- **tabs**: Monitor tab changes for tracking
- **storage**: Store tracking data locally
- **alarms**: Schedule periodic data saves
- **scripting**: Inject activity detection scripts

## 🚀 Advanced Features

### API Integration (Backend Server)
- **User Accounts**: Multi-user support with authentication
- **Cloud Sync**: Synchronize data across devices
- **Advanced Analytics**: Server-side data processing
- **Team Features**: Shared productivity insights
- **Data Backup**: Automatic cloud backups

### Customization
- **Custom Categories**: Define your own productivity categories
- **Site Rules**: Advanced rules for website classification
- **Productivity Goals**: Personalized daily/weekly targets
- **Notification Settings**: Customizable reminder system
- **Theme Options**: Multiple color schemes and layouts

### Integrations
- **Calendar Integration**: Sync with Google Calendar (planned)
- **Task Management**: Integration with productivity tools (planned)
- **Reporting**: Automated productivity reports (planned)
- **Team Dashboards**: Shared team analytics (planned)

## 🐛 Troubleshooting

### Common Issues

**Extension not tracking:**
- Ensure extension is enabled in chrome://extensions/
- Check if tracking is enabled in settings
- Verify permissions are granted

**Data not showing:**
- Wait a few seconds for data to sync
- Check if you're on an excluded site
- Refresh the dashboard page

**Charts not loading:**
- Ensure internet connection for Chart.js CDN
- Check browser console for errors
- Try refreshing the dashboard

**Performance issues:**
- Check if too many tabs are open
- Clear old data if storage is full
- Restart Chrome if needed

### Reset Extension
If you encounter persistent issues:
1. Open extension settings
2. Click "Reset All Data"
3. Confirm the reset
4. Restart Chrome

## 📈 Future Enhancements

### Planned Features
- **Mobile App**: Companion mobile application
- **AI Insights**: Machine learning productivity insights
- **Team Features**: Collaborative productivity tracking
- **Integrations**: Calendar, task management, and productivity tools
- **Advanced Reports**: Detailed productivity reports and trends

### Contributing
This is a demonstration project, but contributions and suggestions are welcome:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is created for educational and demonstration purposes. Feel free to use and modify as needed.

## 🙏 Acknowledgments

- **Chart.js**: For beautiful interactive charts
- **Chrome Extensions API**: For powerful browser integration
- **Modern Web Standards**: HTML5, CSS3, ES6+ JavaScript
- **Dark Theme Design**: Inspired by modern productivity tools

---

**TimeTracker Pro** - Take control of your digital productivity! 🚀