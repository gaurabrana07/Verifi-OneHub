# Broadcast Feature Implementation

## Overview
The broadcast feature allows you to send a single prompt to multiple AI platforms simultaneously, saving time when you want to compare responses from different AIs.

## How to Use

### 1. Toggle Broadcast Bar
- Click the **broadcast icon** (share/network icon) in the floating toolbar
- The broadcast prompt bar will appear at the top of the main content area

### 2. Write Your Prompt
- Type your question or prompt in the large text area
- The textarea expands as you type

### 3. Select Target AIs
- Click the **"X AIs Selected"** button to open the AI selector dropdown
- Check the boxes next to the AI platforms you want to send the prompt to
- Available options: ChatGPT 🤖, Claude 🎭, Gemini 💎, Perplexity 🔮
- Use **"Select All"** to quickly select/deselect all AIs

### 4. Send Broadcast
- Click the **"Broadcast"** button with the send icon
- The prompt will be automatically injected into each selected AI's input field
- The send button for each AI will be automatically clicked
- You'll see console notifications showing success/failure for each AI

## Features

### Smart AI Detection
- The feature automatically detects which AI platforms are currently loaded in webviews
- Only shows checkboxes for AIs that are actually open

### Visual Feedback
- The selected AI count is displayed in a purple badge
- The broadcast button is disabled until you have both a prompt and at least one AI selected
- Success/failure notifications in the console

### Platform-Specific Injection
Each AI platform has different DOM structures, and the broadcast feature handles them all:

- **ChatGPT**: Uses `#prompt-textarea` and finds the send button by test ID
- **Claude**: Uses contenteditable div and finds send button by aria-label
- **Gemini**: Uses rich-textarea component with specific aria-label
- **Perplexity**: Uses textarea with placeholder detection

### Auto-Submit with Delay
- The feature adds a 500ms delay between sending to different AIs
- This prevents overwhelming the browser and ensures stable injection

## UI Design

### Glassmorphic Theme
- The broadcast bar matches the app's purple theme
- Semi-transparent background with backdrop blur
- Purple gradient accents on buttons and borders

### Light Theme Support
- All elements have light theme overrides
- Maintains readability in both dark and light modes

### Responsive Layout
- The broadcast bar is horizontally flexible
- Text area takes available space
- Controls are grouped logically on the right

## Technical Details

### Architecture
```
BroadcastManager Class
├── init() - Initialize DOM elements
├── setupEventListeners() - Wire up all interactions
├── populateAICheckboxes() - Detect and list available AIs
├── sendBroadcast() - Main broadcast logic
├── injectPrompt() - Platform-specific injection
└── show/hide/toggle() - Visibility control
```

### AI Platform Configuration
```javascript
{
  'chatgpt': {
    name: 'ChatGPT',
    icon: '🤖',
    selector: '#prompt-textarea',
    submitSelector: 'button[data-testid="send-button"]',
    urlPattern: 'chatgpt.com'
  },
  // ... similar for Claude, Gemini, Perplexity
}
```

### JavaScript Injection
Uses Electron's `webview.executeJavaScript()` to:
1. Find the input element using platform-specific selector
2. Set the prompt value
3. Dispatch input/change events
4. Find and click the submit button after a delay

### Error Handling
- Graceful failure if input field not found
- Console logging for debugging
- Separate success/failure counts
- User notifications for broadcast results

## Files Modified

### 1. `src/renderer/index.html`
- Added broadcast bar HTML structure after header
- Added broadcast toggle button to floating toolbar

### 2. `src/styles/glassmorphic.css`
- Added ~250 lines of broadcast-specific CSS
- Includes dark and light theme variants
- Glassmorphic styling with purple accents

### 3. `src/renderer/js/app_new.js`
- Added `BroadcastManager` class (~300 lines)
- Initialized broadcast manager in DOMContentLoaded
- Added event listener for toggle button

## Keyboard Shortcuts
Currently, the broadcast feature uses click interactions. Future enhancements could include:
- `Ctrl+B` - Toggle broadcast bar
- `Ctrl+Enter` - Send broadcast (when focused in textarea)
- `Ctrl+A` - Select all AIs (when dropdown is open)

## Future Enhancements

### Possible Improvements
1. **Broadcast Templates**: Save common prompts for quick reuse
2. **Sequential Mode**: Option to send one at a time instead of simultaneously
3. **Response Comparison**: Split-screen view to compare AI responses
4. **History**: Keep track of broadcast prompts sent
5. **Custom Delays**: Adjustable delay between AI submissions
6. **Broadcast to Tabs**: Send different prompts to different tabs within same AI
7. **Smart Retry**: Auto-retry failed broadcasts
8. **Voice Input**: Dictate prompts instead of typing

### Known Limitations
1. Depends on AI platforms maintaining their current DOM structure
2. Requires webviews to be fully loaded before broadcast
3. May fail if AI platforms implement anti-automation measures
4. Submit button detection might fail if button is disabled/loading

## Testing Checklist

- [ ] Toggle broadcast bar visibility
- [ ] Type prompt in textarea
- [ ] Open AI selector dropdown
- [ ] Select/deselect individual AIs
- [ ] Use "Select All" button
- [ ] Broadcast button disabled when no prompt
- [ ] Broadcast button disabled when no AIs selected
- [ ] Send to single AI successfully
- [ ] Send to multiple AIs simultaneously
- [ ] View console logs for success/failure
- [ ] Test with each AI platform (ChatGPT, Claude, Gemini, Perplexity)
- [ ] Test in light theme
- [ ] Test broadcast bar auto-populate based on open webviews

## Console Output Example
```
Broadcasting to AIs: ['chatgpt', 'claude', 'gemini']
✓ Successfully sent to ChatGPT
✓ Successfully sent to Claude
✓ Successfully sent to Gemini
[Broadcast] SUCCESS: Broadcast sent to 3 AIs
```

## Purple Theme Integration
All broadcast UI elements use the app's signature purple color scheme:
- Primary: `#8B5CF6`
- Secondary: `#7C3AED`
- Dark: `#6D28D9`

Buttons, borders, and highlights all use these colors with varying opacity for the glassmorphic effect.
