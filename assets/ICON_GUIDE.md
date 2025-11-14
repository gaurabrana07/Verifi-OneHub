# Verifi OneHub - Application Icons Guide

## Required Icon Sizes and Formats

### Windows (.ico)
- 16x16, 32x32, 48x48, 64x64, 128x128, 256x256 pixels
- Format: ICO (icon.ico)
- Location: assets/icon.ico

### macOS (.icns)
- 16x16, 32x32, 64x64, 128x128, 256x256, 512x512, 1024x1024 pixels
- Format: ICNS (icon.icns)
- Location: assets/icon.icns

### Linux (.png)
- 512x512 pixels (high resolution)
- Format: PNG (icon.png)
- Location: assets/icon.png

## Design Guidelines

### Brand Colors
- Primary: #6366f1 (Indigo-500)
- Secondary: #8b5cf6 (Violet-500)
- Accent: #06b6d4 (Cyan-500)
- Background: #0f172a (Slate-900)

### Design Elements
- Modern, clean design with glassmorphic elements
- Circular or rounded square shape
- Gradient background using brand colors
- Simple, recognizable symbol (e.g., interconnected nodes, AI symbol)
- High contrast for visibility at small sizes

## Tools for Icon Creation

### Online Tools
1. **Favicon.io** - Generate icons from text or images
2. **Canva** - Professional icon design
3. **IconJar** - Icon management and conversion

### Desktop Tools
1. **Adobe Illustrator** - Professional vector design
2. **Figma** - Free design tool with icon templates
3. **Sketch** - macOS design tool

### Conversion Tools
1. **ImageMagick** - Command-line image conversion
2. **Online ICO Converter** - Convert PNG to ICO
3. **Iconutil** - macOS tool for ICNS creation

## Quick Start with Placeholder Icons

For development purposes, you can use these placeholder commands:

### Create basic PNG icon (requires ImageMagick)
```bash
# Create a 512x512 PNG with gradient background
convert -size 512x512 gradient:#6366f1-#8b5cf6 assets/icon.png
```

### Convert to Windows ICO
```bash
# Convert PNG to ICO with multiple sizes
convert assets/icon.png -define icon:auto-resize=256,128,64,48,32,16 assets/icon.ico
```

### Create macOS ICNS (macOS only)
```bash
# Create iconset directory
mkdir assets/icon.iconset

# Create different sizes
sips -z 16 16 assets/icon.png --out assets/icon.iconset/icon_16x16.png
sips -z 32 32 assets/icon.png --out assets/icon.iconset/icon_16x16@2x.png
sips -z 32 32 assets/icon.png --out assets/icon.iconset/icon_32x32.png
sips -z 64 64 assets/icon.png --out assets/icon.iconset/icon_32x32@2x.png
sips -z 128 128 assets/icon.png --out assets/icon.iconset/icon_128x128.png
sips -z 256 256 assets/icon.png --out assets/icon.iconset/icon_128x128@2x.png
sips -z 256 256 assets/icon.png --out assets/icon.iconset/icon_256x256.png
sips -z 512 512 assets/icon.png --out assets/icon.iconset/icon_256x256@2x.png
sips -z 512 512 assets/icon.png --out assets/icon.iconset/icon_512x512.png
sips -z 1024 1024 assets/icon.png --out assets/icon.iconset/icon_512x512@2x.png

# Create ICNS file
iconutil -c icns assets/icon.iconset
```

## Production Ready Icons

For production deployment, ensure you have:
1. **High-quality SVG source** - Scalable vector graphics
2. **Professional design** - Clean, modern appearance
3. **Brand consistency** - Matches overall application design
4. **Cross-platform compatibility** - Works well on all operating systems
5. **Size optimization** - Compressed for smaller file sizes

## Installer Assets

### Windows NSIS
- Installer header icon: 150x57 pixels
- Installer icon: 164x314 pixels
- Uninstaller icon: Same as main icon

### macOS DMG
- Background image: 540x380 pixels (dmg-background.png)
- Should include application icon and Applications folder arrow
- Professional, branded appearance

### Linux
- Desktop entry icon: 512x512 PNG
- Package manager icon: Various sizes supported
- Should follow Linux desktop guidelines

## Implementation Status

- [ ] Create base icon design (SVG recommended)
- [ ] Generate Windows ICO file (16x16 to 256x256)
- [ ] Generate macOS ICNS file (16x16 to 1024x1024)
- [ ] Generate Linux PNG file (512x512)
- [ ] Create Windows installer assets
- [ ] Create macOS DMG background
- [ ] Test icons on all platforms
- [ ] Optimize file sizes for distribution

## Next Steps

1. Design or commission professional application icon
2. Generate all required formats and sizes
3. Update build configuration with correct paths
4. Test installation and appearance on all platforms
5. Optimize for file size and visual quality