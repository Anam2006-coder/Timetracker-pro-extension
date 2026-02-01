// Simple icon generator for TimeTracker Pro
const fs = require('fs');
const path = require('path');

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir);
}

// SVG icon template
const createSVGIcon = (size) => `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#4CAF50;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#45a049;stop-opacity:1" />
        </linearGradient>
    </defs>
    <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#grad)"/>
    <circle cx="${size * 0.5}" cy="${size * 0.35}" r="${size * 0.15}" fill="white" opacity="0.9"/>
    <rect x="${size * 0.25}" y="${size * 0.55}" width="${size * 0.5}" height="${size * 0.08}" rx="${size * 0.04}" fill="white" opacity="0.9"/>
    <rect x="${size * 0.3}" y="${size * 0.7}" width="${size * 0.4}" height="${size * 0.06}" rx="${size * 0.03}" fill="white" opacity="0.7"/>
    <rect x="${size * 0.35}" y="${size * 0.82}" width="${size * 0.3}" height="${size * 0.06}" rx="${size * 0.03}" fill="white" opacity="0.5"/>
</svg>
`;

// Convert SVG to data URL for use as icon
const svgToDataURL = (svg) => {
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
};

// Create icon files
const sizes = [16, 32, 48, 128];

sizes.forEach(size => {
    const svg = createSVGIcon(size);
    const dataURL = svgToDataURL(svg);
    
    // For demonstration, we'll create simple HTML files that show the icons
    // In a real implementation, you'd convert these to PNG files
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Icon ${size}x${size}</title>
    <style>
        body { 
            margin: 0; 
            padding: 20px; 
            background: #1a1a1a; 
            color: white; 
            font-family: Arial, sans-serif;
        }
        .icon { 
            width: ${size}px; 
            height: ${size}px; 
            background-image: url('${dataURL}'); 
            background-size: contain;
            border: 1px solid #444;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <h2>TimeTracker Pro Icon - ${size}x${size}</h2>
    <div class="icon"></div>
    <p>This is a placeholder for the ${size}x${size} icon.</p>
    <p>In production, this would be a PNG file.</p>
</body>
</html>
    `;
    
    fs.writeFileSync(path.join(iconsDir, `icon${size}.html`), htmlContent);
});

console.log('Icon placeholder files created successfully!');
console.log('Note: In production, these should be actual PNG files.');