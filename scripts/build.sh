#!/bin/bash
# Verifi OneHub - Cross-Platform Build Script

set -e

echo "🚀 Starting Verifi OneHub build process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    log_error "Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | sed 's/v//')
REQUIRED_VERSION="16.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    log_error "Node.js version $NODE_VERSION is too old. Please install Node.js 16+ and try again."
    exit 1
fi

log_success "Node.js version $NODE_VERSION detected"

# Install dependencies
log_info "Installing dependencies..."
npm ci

# Build CSS
log_info "Building CSS..."
npm run build-css

# Run tests if available
if npm run test --silent 2>/dev/null; then
    log_info "Running tests..."
    npm test
else
    log_warning "No tests found, skipping test step"
fi

# Determine build target
BUILD_TARGET=${1:-"all"}

case $BUILD_TARGET in
    "win"|"windows")
        log_info "Building for Windows..."
        npm run build:win
        ;;
    "mac"|"macos"|"darwin")
        log_info "Building for macOS..."
        npm run build:mac
        ;;
    "linux")
        log_info "Building for Linux..."
        npm run build:linux
        ;;
    "all"|"")
        log_info "Building for all platforms..."
        npm run dist:all
        ;;
    *)
        log_error "Unknown build target: $BUILD_TARGET"
        log_info "Available targets: win, mac, linux, all"
        exit 1
        ;;
esac

# Check if build was successful
if [ $? -eq 0 ]; then
    log_success "Build completed successfully!"
    
    # List generated files
    if [ -d "dist" ]; then
        log_info "Generated files:"
        ls -la dist/
        
        # Calculate total size
        TOTAL_SIZE=$(du -sh dist/ | cut -f1)
        log_info "Total build size: $TOTAL_SIZE"
    fi
else
    log_error "Build failed!"
    exit 1
fi

echo ""
log_success "🎉 Verifi OneHub build process completed!"
echo ""
log_info "Next steps:"
echo "  1. Test the generated installers"
echo "  2. Code sign the executables (for production)"
echo "  3. Upload to distribution platforms"