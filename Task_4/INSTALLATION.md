# TimeTracker Pro - Installation Guide

## Quick Start (Without Icons)

The extension is currently configured to work without icons. Follow these steps:

### 1. Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `Task_4` folder
5. The extension should load successfully

### 2. Start Using

- Click the extension icon in the toolbar (it will show as a puzzle piece without custom icons)
- The popup will open showing your time tracking data
- Click "View Dashboard" for detailed analytics

## Adding Icons (Optional)

If you want custom icons:

### Method 1: Use the Icon Generator

1. Open `generate-icons.html` in your browser
2. Click "Generate Icons" 
3. Click "Download All Icons"
4. Save the downloaded files as:
   - `icons/icon16.png`
   - `icons/icon32.png` 
   - `icons/icon48.png`
   - `icons/icon128.png`

### Method 2: Add Icon References to Manifest

After adding the PNG files, update `manifest.json`:

```json
{
  "action": {
    "default_popup": "popup.html",
    "default_title": "TimeTracker Pro",
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

Then reload the extension in `chrome://extensions/`.

## Troubleshooting

### Extension Won't Load
- Make sure you selected the `Task_4` folder (not a subfolder)
- Check that `manifest.json` exists in the selected folder
- Ensure Developer mode is enabled

### Icons Not Showing
- The extension works fine without icons
- Icons are purely cosmetic and don't affect functionality
- You can add them later using the methods above

### Permission Errors
- The extension needs permissions to track websites
- Click "Allow" when Chrome asks for permissions
- Check that all required permissions are granted in `chrome://extensions/`

## Features Available

Once loaded, you'll have access to:

- ✅ Real-time time tracking
- ✅ Dark theme popup interface  
- ✅ Comprehensive analytics dashboard
- ✅ Website categorization (productive/wasteful)
- ✅ Productivity scoring
- ✅ Activity detection
- ✅ Settings and customization
- ✅ Data export/import

## Next Steps

1. **Start browsing** - The extension automatically tracks your time
2. **Check the popup** - Click the extension icon to see current stats
3. **Open the dashboard** - Click "View Dashboard" for detailed analytics
4. **Customize settings** - Click the settings button to configure preferences

The extension is now ready to help you track and improve your productivity! 🚀