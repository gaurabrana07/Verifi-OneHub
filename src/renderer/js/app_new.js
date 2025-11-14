// Verifi OneHub - Main Application Logic
class VerifiOneHub {
    constructor() {
        this.workspaces = [];
        this.currentWorkspace = null;
        this.openSites = new Map();
        this.settings = {
            theme: 'light', // Default to light theme for Comet design
            layout: 'dual',
            autoSave: true
        };
        
        // Enhanced features
        this.notesPanel = null;
        this.notesVisible = false;
        this.notesAutoSaveTimer = null;
        this.currentNotes = '';
        this.notesHistory = new Map();
        
        // Performance optimization properties
        this.webviewPool = new Map();
        this.loadedWebviews = new Set();
        this.webviewLoadQueue = [];
        this.maxConcurrentLoads = 2;
        this.currentLoads = 0;
        this.observerOptions = {
            root: null,
            rootMargin: '50px',
            threshold: 0.1
        };
        this.intersectionObserver = null;
        
        // Predefined AI platforms
        this.aiPlatforms = {
            chatgpt: {
                name: 'ChatGPT',
                url: 'https://chat.openai.com',
                icon: '🤖',
                color: '#10a37f',
                description: 'Advanced AI conversation'
            },
            claude: {
                name: 'Claude',
                url: 'https://claude.ai',
                icon: '🎭',
                color: '#cc785c',
                description: 'Anthropic\'s AI assistant'
            },
            gemini: {
                name: 'Gemini',
                url: 'https://gemini.google.com',
                icon: '💎',
                color: '#4285f4',
                description: 'Google\'s AI platform'
            },
            copilot: {
                name: 'GitHub Copilot',
                url: 'https://github.com/features/copilot',
                icon: '🚀',
                color: '#238636',
                description: 'AI coding assistant'
            }
        };

        // Workspace templates for quick setup
        this.workspaceTemplates = {
            research: {
                name: 'AI Research',
                description: 'Perfect for research and comparison',
                icon: '🔬',
                sites: ['chatgpt', 'claude', 'gemini'],
                layout: 'triple'
            },
            development: {
                name: 'Development',
                description: 'Coding and development workflow',
                icon: '💻',
                sites: ['chatgpt', 'copilot'],
                layout: 'dual'
            },
            content: {
                name: 'Content Creation',
                description: 'Writing and content creation',
                icon: '✍️',
                sites: ['chatgpt', 'claude'],
                layout: 'dual'
            },
            analysis: {
                name: 'AI Analysis',
                description: 'Compare AI responses side by side',
                icon: '📊',
                sites: ['chatgpt', 'claude', 'gemini'],
                layout: 'triple'
            }
        };
        
        this.init();
    }

    init() {
        console.log('🚀 Initializing Verifi OneHub...');
        this.loadSettings();
        this.setupTheme();
        this.setupEventListeners();
        this.loadWorkspaces();
        this.showWelcomeScreen();
    }

    setupEventListeners() {
        // Theme toggle
        this.setupThemeToggle();
        
        // Zoom controls - Ctrl+Plus and Ctrl+Minus
        document.addEventListener('keydown', (e) => {
            // Check if Ctrl (or Cmd on Mac) is pressed
            if (e.ctrlKey || e.metaKey) {
                if (e.key === '=' || e.key === '+') {
                    e.preventDefault();
                    this.zoomIn();
                } else if (e.key === '-' || e.key === '_') {
                    e.preventDefault();
                    this.zoomOut();
                } else if (e.key === '0') {
                    e.preventDefault();
                    this.resetZoom();
                }
            }
        });
        
        // Navigation menu
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(item.dataset.section);
            });
        });

        // Primary action buttons
        document.getElementById('startBtn')?.addEventListener('click', () => {
            this.showAddSiteModal();
        });

        document.getElementById('newWorkspaceBtn')?.addEventListener('click', () => {
            this.showTemplateModal();
        });

        document.getElementById('importBtn')?.addEventListener('click', () => {
            this.showImportModal();
        });

        // Platform quick-start buttons
        document.querySelectorAll('.platform-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const platformId = btn.dataset.site;
                this.addAIPlatform(platformId);
            });
        });

        // Floating toolbar
        document.getElementById('addSiteBtn')?.addEventListener('click', () => {
            this.showAddSiteModal();
        });

        document.getElementById('refreshAllBtn')?.addEventListener('click', () => {
            this.refreshAllSites();
        });

        document.getElementById('screenshotBtn')?.addEventListener('click', () => {
            this.takeScreenshot();
        });

        document.getElementById('notesBtn')?.addEventListener('click', () => {
            this.openNotesPanel();
        });

        // Enhanced toolbar handlers
        document.getElementById('workspaceQuickBtn')?.addEventListener('click', () => {
            this.showWorkspaceQuickSwitcher();
        });

        document.getElementById('notesToggleBtn')?.addEventListener('click', () => {
            this.toggleNotesPanel();
        });

        document.getElementById('layoutCycleBtn')?.addEventListener('click', () => {
            this.cycleLayout();
        });

        // Broadcast toggle button
        document.getElementById('broadcastToggleBtn')?.addEventListener('click', () => {
            console.log('Broadcast button clicked!');
            if (window.broadcastManager) {
                console.log('Toggling broadcast manager...');
                window.broadcastManager.toggle();
            } else {
                console.error('Broadcast manager not initialized!');
            }
        });

        document.getElementById('settingsQuickBtn')?.addEventListener('click', () => {
            this.handleNavigation('settings');
        });

        // AI platform quick access
        document.querySelectorAll('.ai-quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platformId = e.currentTarget.dataset.platform;
                this.addAIPlatform(platformId);
            });
        });

        // Notes panel handlers
        this.initializeNotesPanel();

        // Keyboard shortcuts
        this.initializeKeyboardShortcuts();

        // Performance optimizations
        this.initializePerformanceOptimizations();

        // Error handling and crash recovery
        this.initializeErrorHandling();

        // Header actions
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });

        document.getElementById('layoutToggle')?.addEventListener('click', () => {
            this.cycleLayout();
        });

        // Modal close on background click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal();
            }
        });
    }

    handleNavigation(section) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Handle section-specific logic
        switch(section) {
            case 'home':
                this.showWorkspaceView();
                break;
            case 'workspaces':
                this.showWorkspacesManager();
                break;
            case 'sites':
                this.showAddSiteModal();
                break;
            case 'settings':
                this.showSettingsPanel();
                break;
        }
    }

    showWelcomeScreen() {
        const contentGrid = document.getElementById('contentGrid');
        
        if (this.openSites.size === 0) {
            contentGrid.innerHTML = `
                <div class="welcome-screen">
                    <svg class="welcome-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                    
                    <h2 class="welcome-title">Welcome to Verifi OneHub</h2>
                    <p class="welcome-subtitle">
                        Create a unified workspace with multiple AI platforms. Access ChatGPT, Gemini, Claude, and other AI tools side by side for enhanced productivity.
                    </p>
                    
                    <div class="welcome-actions">
                        <button class="primary-btn" id="startBtn">Get Started</button>
                        <button class="secondary-btn" id="learnMoreBtn">Learn More</button>
                    </div>
                </div>
            `;

            // Re-attach event listeners for dynamically created buttons
            document.getElementById('startBtn')?.addEventListener('click', () => {
                this.showAddSiteModal();
            });

            document.getElementById('learnMoreBtn')?.addEventListener('click', () => {
                this.showAboutModal();
            });
        }
    }

    // Theme Management - Comet Design
    setupTheme() {
        // Load saved theme or default to light
        const savedTheme = localStorage.getItem('verifi-theme') || 'light';
        this.settings.theme = savedTheme;
        this.applyTheme(savedTheme);
    }

    setupThemeToggle() {
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (!themeToggleBtn) return;

        // Update button appearance based on current theme
        this.updateThemeToggleButton();

        // Add click listener for single button toggle
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = this.settings.theme;
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            this.switchTheme(newTheme);
        });
    }

    updateThemeToggleButton() {
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        const themeIcon = themeToggleBtn?.querySelector('.theme-icon');
        const themeText = themeToggleBtn?.querySelector('.theme-text');
        
        if (!themeToggleBtn || !themeIcon || !themeText) return;

        if (this.settings.theme === 'light') {
            themeIcon.textContent = '☀️';
            themeText.textContent = 'Light';
            themeToggleBtn.title = 'Switch to Dark Theme';
        } else {
            themeIcon.textContent = '🌙';
            themeText.textContent = 'Dark';
            themeToggleBtn.title = 'Switch to Light Theme';
        }
    }

    switchTheme(theme) {
        this.settings.theme = theme;
        this.applyTheme(theme);
        this.saveSettings();
        
        // Update toggle button appearance
        this.updateThemeToggleButton();

        // Show theme change notification
        this.showNotification(`Switched to ${theme} theme`, 'success');
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('verifi-theme', theme);
        
        // Add smooth transition for theme change
        document.body.style.transition = 'all 0.4s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 400);
    }

    showAddSiteModal() {
        const modalHTML = `
            <h3 class="text-xl font-semibold text-white mb-4">Add AI Website</h3>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-white mb-2">AI Platform</label>
                    <select id="siteSelect" class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white">
                        <option value="">Select a platform...</option>
                        <option value="https://chat.openai.com">ChatGPT</option>
                        <option value="https://gemini.google.com">Google Gemini</option>
                        <option value="https://claude.ai">Anthropic Claude</option>
                        <option value="https://www.perplexity.ai">Perplexity AI</option>
                        <option value="https://poe.com">Poe</option>
                        <option value="custom">Custom URL...</option>
                    </select>
                </div>
                
                <div id="customUrlField" class="hidden">
                    <label class="block text-sm font-medium text-white mb-2">Custom URL</label>
                    <input type="url" id="customUrl" placeholder="https://example.com" 
                           class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white placeholder-gray-400">
                </div>
                
                <div>
                    <label class="block text-sm font-medium text-white mb-2">Display Name</label>
                    <input type="text" id="siteName" placeholder="e.g., ChatGPT" 
                           class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white placeholder-gray-400">
                </div>
            </div>
            
            <div class="flex justify-end space-x-3 mt-6">
                <button class="secondary-btn" onclick="app.closeModal()">Cancel</button>
                <button class="primary-btn" onclick="app.addNewSite()">Add Site</button>
            </div>
        `;

        this.showModal(modalHTML);

        // Handle platform selection
        document.getElementById('siteSelect').addEventListener('change', (e) => {
            const customField = document.getElementById('customUrlField');
            const nameField = document.getElementById('siteName');
            
            if (e.target.value === 'custom') {
                customField.classList.remove('hidden');
                nameField.value = '';
            } else {
                customField.classList.add('hidden');
                // Auto-fill name based on selection
                const platformNames = {
                    'https://chat.openai.com': 'ChatGPT',
                    'https://gemini.google.com': 'Google Gemini',
                    'https://claude.ai': 'Claude',
                    'https://www.perplexity.ai': 'Perplexity',
                    'https://poe.com': 'Poe'
                };
                nameField.value = platformNames[e.target.value] || '';
            }
        });
    }

    addNewSite() {
        const siteSelect = document.getElementById('siteSelect');
        const customUrl = document.getElementById('customUrl');
        const siteName = document.getElementById('siteName');
        
        let url = siteSelect.value;
        if (url === 'custom') {
            url = customUrl.value;
        }
        
        if (!url || url === '' || !siteName.value || siteName.value.trim() === '') {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        const siteData = {
            id: Date.now(),
            name: siteName.value.trim(),
            url: url,
            createdAt: new Date()
        };

        this.openSites.set(siteData.id, siteData);
        this.createWebview(siteData);
        this.updateTabNavigation();
        this.closeModal();
        this.showNotification(`Added ${siteData.name} successfully!`, 'success');
    }

    createWebview(siteData) {
        const contentGrid = document.getElementById('contentGrid');
        
        // Clear welcome screen if it exists
        if (this.openSites.size === 1) {
            contentGrid.innerHTML = '';
        }

        // Update grid layout based on number of sites
        this.updateGridLayout();

        const webviewContainer = document.createElement('div');
        webviewContainer.className = 'webview-container fade-in';
        webviewContainer.dataset.siteId = siteData.id;
        
        webviewContainer.innerHTML = `
            <div class="webview-header">
                <div class="webview-title">${siteData.name}</div>
                <div class="webview-controls">
                    <button class="control-btn refresh-btn" data-site-id="${siteData.id}" title="Refresh">
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                        </svg>
                    </button>
                    <button class="control-btn close-site-btn" data-site-id="${siteData.id}" title="Close">
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="webview-content">
                <div class="loading-placeholder">
                    <div class="loading-spinner"></div>
                    <p>Loading ${siteData.name}...</p>
                </div>
                <webview id="webview-${siteData.id}" src="${siteData.url}"></webview>
            </div>
        `;

        contentGrid.appendChild(webviewContainer);
        this.addTabForSite(siteData);

        // Add event listeners for control buttons
        const refreshBtn = webviewContainer.querySelector('.refresh-btn');
        const closeBtn = webviewContainer.querySelector('.close-site-btn');
        
        if (refreshBtn) {
            refreshBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Refresh button clicked for site:', siteData.id);
                this.refreshSite(siteData.id);
            });
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Close button clicked for site:', siteData.id);
                this.closeSite(siteData.id);
            });
        }

        // Handle webview loading
        const webview = document.getElementById(`webview-${siteData.id}`);
        const loadingPlaceholder = webviewContainer.querySelector('.loading-placeholder');
        
        webview.addEventListener('dom-ready', () => {
            loadingPlaceholder.style.display = 'none';
            
            // Set initial zoom level
            webview.setZoomLevel(0);
        });

        webview.addEventListener('did-fail-load', () => {
            loadingPlaceholder.innerHTML = `
                <div class="error-placeholder">
                    <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <p>Failed to load ${siteData.name}</p>
                    <button class="primary-btn" onclick="app.refreshSite(${siteData.id})">Retry</button>
                </div>
            `;
        });
    }

    updateGridLayout() {
        const contentGrid = document.getElementById('contentGrid');
        const siteCount = this.openSites.size;
        
        // Smart grid system with max 2 columns
        if (siteCount === 0) {
            contentGrid.className = 'content-grid';
        } else if (siteCount === 1) {
            contentGrid.className = 'content-grid grid-1-col';
        } else {
            // 2 or more sites - always use 2 columns
            contentGrid.className = 'content-grid grid-2-col';
        }
    }

    addTabForSite(siteData) {
        const tabNavigation = document.getElementById('tabNavigation');
        
        // Show tab navigation if first tab
        if (this.openSites.size === 1) {
            tabNavigation.style.display = 'flex';
        }

        const tab = document.createElement('div');
        tab.className = 'tab-item active';
        tab.dataset.siteId = siteData.id;
        tab.innerHTML = `
            <span>${siteData.name}</span>
            <svg class="tab-close" onclick="app.closeSite(${siteData.id})" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
        `;

        // Remove active class from other tabs
        document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
        
        tabNavigation.appendChild(tab);
    }

    updateTabNavigation() {
        const tabNavigation = document.getElementById('tabNavigation');
        if (this.openSites.size === 0) {
            tabNavigation.style.display = 'none';
        }
    }

    closeSite(siteId) {
        this.openSites.delete(siteId);
        
        // Remove webview container
        const container = document.querySelector(`[data-site-id="${siteId}"]`);
        if (container) {
            container.remove();
        }
        
        // Remove tab
        const tab = document.querySelector(`.tab-item[data-site-id="${siteId}"]`);
        if (tab) {
            tab.remove();
        }

        this.updateGridLayout();
        this.updateTabNavigation();
        
        // Show welcome screen if no sites are open
        if (this.openSites.size === 0) {
            this.showWelcomeScreen();
        }
        
        this.showNotification('Site closed', 'info');
    }

    refreshSite(siteId) {
        const webview = document.getElementById(`webview-${siteId}`);
        if (webview) {
            webview.reload();
            this.showNotification('Site refreshed', 'success');
        }
    }

    refreshAllSites() {
        this.openSites.forEach((site, id) => {
            this.refreshSite(id);
        });
        this.showNotification('All sites refreshed', 'success');
    }

    // Zoom functionality
    zoomIn() {
        this.openSites.forEach((site, id) => {
            const webview = document.getElementById(`webview-${id}`);
            if (webview) {
                const currentZoom = webview.getZoomLevel();
                webview.setZoomLevel(currentZoom + 0.5);
            }
        });
        this.showNotification('Zoomed In', 'info');
    }

    zoomOut() {
        this.openSites.forEach((site, id) => {
            const webview = document.getElementById(`webview-${id}`);
            if (webview) {
                const currentZoom = webview.getZoomLevel();
                webview.setZoomLevel(currentZoom - 0.5);
            }
        });
        this.showNotification('Zoomed Out', 'info');
    }

    resetZoom() {
        this.openSites.forEach((site, id) => {
            const webview = document.getElementById(`webview-${id}`);
            if (webview) {
                webview.setZoomLevel(0);
            }
        });
        this.showNotification('Zoom Reset to 100%', 'info');
    }

    async takeScreenshot() {
        try {
            // Show screenshot options modal
            this.showScreenshotModal();
        } catch (error) {
            console.error('Screenshot failed:', error);
            this.showNotification('Screenshot failed', 'error');
        }
    }

    showScreenshotModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'screenshotModal';
        
        modal.innerHTML = `
            <div class="modal-content screenshot-modal">
                <div class="modal-header">
                    <h3>📸 Screenshot Options</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="screenshot-options">
                        <div class="screenshot-option" data-type="current-view">
                            <div class="option-icon">🖥️</div>
                            <div class="option-info">
                                <h4>Current View</h4>
                                <p>Capture the visible workspace area</p>
                            </div>
                        </div>
                        
                        <div class="screenshot-option" data-type="active-webview">
                            <div class="option-icon">🌐</div>
                            <div class="option-info">
                                <h4>Active Webview</h4>
                                <p>Capture the focused AI platform</p>
                            </div>
                        </div>
                        
                        <div class="screenshot-option" data-type="all-webviews">
                            <div class="option-icon">🔄</div>
                            <div class="option-info">
                                <h4>All Webviews</h4>
                                <p>Capture each AI platform separately</p>
                            </div>
                        </div>
                        
                        <div class="screenshot-option" data-type="full-workspace">
                            <div class="option-icon">📱</div>
                            <div class="option-info">
                                <h4>Full Workspace</h4>
                                <p>Capture entire application window</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Event handlers
        modal.querySelector('.close-btn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        modal.querySelectorAll('.screenshot-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.executeScreenshot(type);
                modal.remove();
            });
        });

        document.body.appendChild(modal);
        modal.classList.add('active');
    }

    async executeScreenshot(type) {
        try {
            this.showNotification('Taking screenshot...', 'info');
            
            if (window.electronAPI?.screenshot) {
                // Use Electron's screenshot functionality
                const result = await window.electronAPI.screenshot.capture(type);
                if (result.success) {
                    this.showNotification(`Screenshot saved: ${result.path}`, 'success');
                } else {
                    throw new Error(result.error);
                }
            } else {
                // Browser fallback using canvas
                await this.browserScreenshot(type);
            }
        } catch (error) {
            console.error('Screenshot failed:', error);
            this.showNotification('Screenshot failed', 'error');
        }
    }

    async browserScreenshot(type) {
        try {
            // Use html2canvas for browser screenshot
            if (typeof html2canvas !== 'undefined') {
                let targetElement;
                
                switch (type) {
                    case 'current-view':
                        targetElement = document.querySelector('.content-grid');
                        break;
                    case 'full-workspace':
                        targetElement = document.body;
                        break;
                    default:
                        targetElement = document.querySelector('.content-grid');
                }

                const canvas = await html2canvas(targetElement);
                const dataURL = canvas.toDataURL('image/png');
                
                // Create download link
                const link = document.createElement('a');
                link.download = `verifi-screenshot-${Date.now()}.png`;
                link.href = dataURL;
                link.click();
                
                this.showNotification('Screenshot downloaded', 'success');
            } else {
                this.showNotification('Screenshot feature requires Electron environment', 'warning');
            }
        } catch (error) {
            throw error;
        }
    }

    openNotesPanel() {
        this.showNotesPanel();
    }

    loadNotes() {
        const notes = localStorage.getItem('verifi-notes') || '';
        const textarea = document.getElementById('notesTextarea');
        if (textarea) {
            textarea.value = notes;
        }
    }

    saveNotes() {
        const textarea = document.getElementById('notesTextarea');
        if (textarea) {
            localStorage.setItem('verifi-notes', textarea.value);
            this.showNotification('Notes saved successfully!', 'success');
            this.closeModal();
        }
    }

    toggleTheme() {
        this.settings.theme = this.settings.theme === 'dark' ? 'light' : 'dark';
        this.showNotification(`Switched to ${this.settings.theme} theme`, 'info');
        this.saveSettings();
    }

    cycleLayout() {
        const layouts = ['single', 'dual', 'triple'];
        const currentIndex = layouts.indexOf(this.settings.layout);
        this.settings.layout = layouts[(currentIndex + 1) % layouts.length];
        this.updateGridLayout();
        this.showNotification(`Layout: ${this.settings.layout}`, 'info');
        this.saveSettings();
    }

    createNewWorkspace() {
        const workspaceModalHTML = `
            <h3 class="text-xl font-semibold text-white mb-4">Create New Workspace</h3>
            
            <!-- Workspace Templates -->
            <div class="mb-6">
                <label class="block text-sm font-medium text-white mb-3">Choose a Template</label>
                <div class="grid grid-cols-2 gap-3 mb-4">
                    ${Object.entries(this.workspaceTemplates).map(([key, template]) => `
                        <div class="workspace-template" data-template="${key}">
                            <div class="template-icon">${template.icon}</div>
                            <h4>${template.name}</h4>
                            <p>${template.description}</p>
                        </div>
                    `).join('')}
                    <div class="workspace-template" data-template="custom">
                        <div class="template-icon">🎯</div>
                        <h4>Custom</h4>
                        <p>Start with an empty workspace</p>
                    </div>
                </div>
            </div>
            
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-white mb-2">Workspace Name</label>
                    <input type="text" id="workspaceName" placeholder="e.g., AI Research Workspace" 
                           class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white placeholder-gray-400">
                </div>
                <div>
                    <label class="block text-sm font-medium text-white mb-2">Description (Optional)</label>
                    <textarea id="workspaceDescription" rows="3" placeholder="Describe your workspace..." 
                              class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white placeholder-gray-400 resize-none"></textarea>
                </div>
            </div>
            
            <div class="flex justify-end space-x-3 mt-6">
                <button class="secondary-btn" onclick="app.closeModal()">Cancel</button>
                <button class="primary-btn" onclick="app.saveNewWorkspace()">Create Workspace</button>
            </div>
        `;
        
        this.showModal(workspaceModalHTML);
        
        // Add template selection handlers
        setTimeout(() => {
            document.querySelectorAll('.workspace-template').forEach(template => {
                template.addEventListener('click', () => {
                    // Remove active class from all templates
                    document.querySelectorAll('.workspace-template').forEach(t => 
                        t.classList.remove('active'));
                    
                    // Add active class to selected template
                    template.classList.add('active');
                    
                    // Auto-fill name if template is selected
                    const templateKey = template.dataset.template;
                    if (templateKey !== 'custom') {
                        const templateData = this.workspaceTemplates[templateKey];
                        document.getElementById('workspaceName').value = templateData.name + ' Workspace';
                        document.getElementById('workspaceDescription').value = templateData.description;
                    }
                });
            });
            
            // Select custom template by default
            document.querySelector('[data-template="custom"]').classList.add('active');
        }, 100);
    }

    saveNewWorkspace() {
        const nameInput = document.getElementById('workspaceName');
        const descInput = document.getElementById('workspaceDescription');
        const selectedTemplate = document.querySelector('.workspace-template.active');
        
        if (!nameInput.value.trim()) {
            this.showNotification('Please enter a workspace name', 'error');
            return;
        }

        const templateKey = selectedTemplate ? selectedTemplate.dataset.template : 'custom';
        
        const workspace = {
            id: Date.now(),
            name: nameInput.value.trim(),
            description: descInput.value.trim(),
            sites: [], // Will be populated based on template
            layout: this.settings.layout,
            createdAt: new Date(),
            template: templateKey
        };

        // Apply template if selected
        if (templateKey !== 'custom' && this.workspaceTemplates[templateKey]) {
            const template = this.workspaceTemplates[templateKey];
            workspace.layout = template.layout;
            
            // Clear current sites and add template sites
            this.openSites.clear();
            
            // Add sites from template
            template.sites.forEach((platformId, index) => {
                if (this.aiPlatforms[platformId]) {
                    const platform = this.aiPlatforms[platformId];
                    const site = {
                        id: `${platformId}-${Date.now()}-${index}`,
                        name: platform.name,
                        url: platform.url,
                        icon: platform.icon,
                        color: platform.color
                    };
                    workspace.sites.push(site);
                    this.openSites.set(site.id, site);
                }
            });
            
            // Update layout setting
            this.settings.layout = template.layout;
            this.saveSettings();
        } else {
            // For custom workspace, save current sites
            workspace.sites = Array.from(this.openSites.values());
        }
        
        this.workspaces.push(workspace);
        this.currentWorkspace = workspace;
        this.saveWorkspaces();
        this.closeModal();
        
        // Render the workspace
        if (workspace.sites.length > 0) {
            this.renderWebviews();
            this.updateTabNavigation();
        } else {
            this.showWelcomeScreen();
        }
        
        this.showNotification(`Workspace "${workspace.name}" created successfully!`, 'success');
    }

    showWorkspacesManager() {
        const header = document.querySelector('.workspace-title');
        header.textContent = 'My Workspaces';
        
        const contentGrid = document.getElementById('contentGrid');
        contentGrid.innerHTML = `
            <div class="workspaces-manager">
                <div class="workspaces-header">
                    <div>
                        <h2>My Workspaces</h2>
                        <p>Manage your saved workspace configurations</p>
                    </div>
                    <div class="workspace-header-actions">
                        <button class="secondary-btn" onclick="app.showImportWorkspace()">
                            📥 Import Workspace
                        </button>
                        <button class="primary-btn" onclick="app.createNewWorkspace()">
                            ➕ New Workspace
                        </button>
                    </div>
                </div>
                
                <div class="workspaces-grid">
                    ${this.workspaces.length === 0 ? `
                        <div class="empty-workspaces">
                            <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                            </svg>
                            <h3>No workspaces yet</h3>
                            <p>Create your first workspace to get started</p>
                            <button class="primary-btn" onclick="app.createNewWorkspace()">Create Workspace</button>
                        </div>
                    ` : this.workspaces.map(workspace => `
                        <div class="workspace-card ${this.currentWorkspace?.id === workspace.id ? 'active' : ''}" data-workspace-id="${workspace.id}">
                            <div class="workspace-header">
                                <div class="workspace-badge">
                                    ${workspace.template && workspace.template !== 'custom' 
                                        ? this.workspaceTemplates[workspace.template]?.icon || '🎯'
                                        : '🎯'}
                                </div>
                                <div class="workspace-status">
                                    ${this.currentWorkspace?.id === workspace.id ? '<span class="active-badge">Active</span>' : ''}
                                    ${workspace.imported ? '<span class="imported-badge">Imported</span>' : ''}
                                </div>
                            </div>
                            <div class="workspace-info">
                                <h3>${workspace.name}</h3>
                                <p>${workspace.description || 'No description'}</p>
                                <div class="workspace-meta">
                                    <span>${workspace.sites?.length || 0} sites</span>
                                    <span>•</span>
                                    <span>${workspace.layout || 'dual'} layout</span>
                                    <span>•</span>
                                    <span>Created ${new Date(workspace.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div class="workspace-actions">
                                <button class="primary-btn" onclick="app.switchWorkspace(${workspace.id})">
                                    ${this.currentWorkspace?.id === workspace.id ? 'Reload' : 'Switch'}
                                </button>
                                <div class="workspace-menu">
                                    <button class="action-btn" onclick="app.toggleWorkspaceMenu(${workspace.id})" title="More options">
                                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                                        </svg>
                                    </button>
                                    <div class="workspace-dropdown" id="workspace-menu-${workspace.id}" style="display: none;">
                                        <button onclick="app.duplicateWorkspace(${workspace.id})">
                                            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                            </svg>
                                            Duplicate
                                        </button>
                                        <button onclick="app.exportWorkspace(${workspace.id})">
                                            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                            </svg>
                                            Export
                                        </button>
                                        <button onclick="app.deleteWorkspace(${workspace.id})" class="delete-action">
                                            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H8a1 1 0 00-1 1v3M4 7h16"></path>
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    loadWorkspace(workspaceId) {
        const workspace = this.workspaces.find(w => w.id === workspaceId);
        if (!workspace) return;

        // Clear current sites
        this.openSites.clear();
        const contentGrid = document.getElementById('contentGrid');
        contentGrid.innerHTML = '';
        
        // Load workspace sites
        if (workspace.sites && workspace.sites.length > 0) {
            workspace.sites.forEach(site => {
                this.openSites.set(site.id, site);
                this.createWebview(site);
            });
            this.updateTabNavigation();
        } else {
            this.showWelcomeScreen();
        }

        this.currentWorkspace = workspace;
        this.settings.layout = workspace.layout || 'dual';
        this.showNotification(`Loaded workspace: ${workspace.name}`, 'success');
    }

    deleteWorkspace(workspaceId) {
        if (confirm('Are you sure you want to delete this workspace?')) {
            this.workspaces = this.workspaces.filter(w => w.id !== workspaceId);
            this.saveWorkspaces();
            this.showWorkspacesManager(); // Refresh the view
            this.showNotification('Workspace deleted', 'info');
        }
    }

    showSettingsPanel() {
        const header = document.querySelector('.workspace-title');
        header.textContent = 'Settings';
        
        const contentGrid = document.getElementById('contentGrid');
        contentGrid.innerHTML = `
            <div class="settings-panel">
                <div class="settings-header">
                    <h2>Settings</h2>
                    <p>Configure your Verifi OneHub preferences</p>
                </div>
                
                <div class="settings-sections">
                    <div class="settings-section">
                        <h3>General</h3>
                        <div class="setting-item">
                            <label>
                                <input type="checkbox" ${this.settings.autoSave ? 'checked' : ''} 
                                       onchange="app.updateSetting('autoSave', this.checked)">
                                Auto-save workspaces
                            </label>
                            <p>Automatically save workspace changes</p>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3>Appearance</h3>
                        <div class="setting-item">
                            <label>Theme:</label>
                            <select onchange="app.updateSetting('theme', this.value)">
                                <option value="dark" ${this.settings.theme === 'dark' ? 'selected' : ''}>Dark (Glassmorphic)</option>
                                <option value="light" ${this.settings.theme === 'light' ? 'selected' : ''}>Light</option>
                            </select>
                        </div>
                        
                        <div class="setting-item">
                            <label>Default Layout:</label>
                            <select onchange="app.updateSetting('layout', this.value)">
                                <option value="single" ${this.settings.layout === 'single' ? 'selected' : ''}>Single View</option>
                                <option value="dual" ${this.settings.layout === 'dual' ? 'selected' : ''}>Dual View</option>
                                <option value="triple" ${this.settings.layout === 'triple' ? 'selected' : ''}>Triple View</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3>Data</h3>
                        <div class="setting-item">
                            <button class="secondary-btn" onclick="app.exportData()">Export Data</button>
                            <button class="secondary-btn" onclick="app.importData()">Import Data</button>
                            <button class="action-btn" onclick="app.clearAllData()">Clear All Data</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.showNotification(`Updated ${key} setting`, 'success');
    }

    exportData() {
        const data = {
            workspaces: this.workspaces,
            settings: this.settings,
            notes: localStorage.getItem('verifi-notes') || '',
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `verifi-onehub-backup-${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully', 'success');
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        this.workspaces = data.workspaces || [];
                        this.settings = { ...this.settings, ...data.settings };
                        if (data.notes) {
                            localStorage.setItem('verifi-notes', data.notes);
                        }
                        this.saveWorkspaces();
                        this.saveSettings();
                        this.showNotification('Data imported successfully', 'success');
                    } catch (error) {
                        this.showNotification('Failed to import data', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            this.workspaces = [];
            this.openSites.clear();
            this.currentWorkspace = null;
            localStorage.removeItem('verifi-workspaces');
            localStorage.removeItem('verifi-settings');
            localStorage.removeItem('verifi-notes');
            this.showWelcomeScreen();
            this.showNotification('All data cleared', 'info');
        }
    }

    showModal(content) {
        // Create modal if it doesn't exist
        let modalOverlay = document.getElementById('modalOverlay');
        if (!modalOverlay) {
            modalOverlay = document.createElement('div');
            modalOverlay.id = 'modalOverlay';
            modalOverlay.className = 'modal-overlay';
            
            const modalContent = document.createElement('div');
            modalContent.id = 'modalContent';
            modalContent.className = 'modal-content';
            
            // Create modal header with close button
            const modalHeader = document.createElement('div');
            modalHeader.className = 'modal-header';
            modalHeader.innerHTML = '<button class="close-btn" onclick="app.closeModal()">&times;</button>';
            
            // Create modal body
            const modalBody = document.createElement('div');
            modalBody.className = 'modal-body';
            
            modalContent.appendChild(modalHeader);
            modalContent.appendChild(modalBody);
            modalOverlay.appendChild(modalContent);
            document.body.appendChild(modalOverlay);
            
            // Close modal when clicking outside
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.closeModal();
                }
            });
        }
        
        const modalBody = document.querySelector('#modalContent .modal-body');
        modalBody.innerHTML = content;
        
        // Use CSS classes instead of inline styles
        modalOverlay.classList.add('active');
        
        // Force reflow to ensure animation plays
        modalOverlay.offsetHeight;
    }

    closeModal() {
        const modalOverlay = document.getElementById('modalOverlay');
        if (modalOverlay) {
            modalOverlay.classList.remove('active');
        }
    }

    showAboutModal() {
        const aboutHTML = `
            <div class="text-center">
                <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                </div>
                <h3 class="text-xl font-semibold text-white mb-4">About Verifi OneHub</h3>
                <p class="text-white text-opacity-70 mb-4">
                    A unified desktop application for accessing multiple AI platforms in a single workspace with a beautiful glassmorphic design.
                </p>
                <p class="text-white text-opacity-50 text-sm mb-6">
                    Version 1.0.0 | Built with Electron & Modern Web Technologies
                </p>
                <button class="primary-btn" onclick="app.closeModal()">Close</button>
            </div>
        `;
        
        this.showModal(aboutHTML);
    }

    showNotification(message, type = 'info') {
        // Log to console instead of showing popup
        const prefix = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        
        console.log(`${prefix[type] || prefix.info} ${message}`);
        
        // Optional: Keep the notification but make it much less intrusive
        // Uncomment below if you want minimal notifications
        /*
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            background: var(--glass-bg);
            backdrop-filter: var(--backdrop-filter);
            border: 1px solid var(--glass-border);
            border-radius: 10px;
            padding: 1rem 1.5rem;
            color: var(--text-primary);
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: var(--shadow-glass);
            max-width: 300px;
        `;
        
        const colors = {
            success: 'border-green-400',
            error: 'border-red-400', 
            info: 'border-blue-400'
        };
        
        notification.style.borderColor = colors[type] || colors.info;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
        */
    }

    loadSettings() {
        const savedSettings = localStorage.getItem('verifi-settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
    }

    saveSettings() {
        localStorage.setItem('verifi-settings', JSON.stringify(this.settings));
    }

    loadWorkspaces() {
        const savedWorkspaces = localStorage.getItem('verifi-workspaces');
        if (savedWorkspaces) {
            this.workspaces = JSON.parse(savedWorkspaces);
        }
    }

    saveWorkspaces() {
        localStorage.setItem('verifi-workspaces', JSON.stringify(this.workspaces));
    }

    showWorkspaceView() {
        const header = document.querySelector('.workspace-title');
        header.textContent = this.currentWorkspace?.name || 'Welcome to Verifi OneHub';
        
        if (this.openSites.size === 0) {
            this.showWelcomeScreen();
        }
    }

    // AI Platform Integration Methods
    addAIPlatform(platformId) {
        const platform = this.aiPlatforms[platformId];
        if (!platform) {
            console.error('Unknown platform:', platformId);
            return;
        }

        this.addSite({
            id: `${platformId}-${Date.now()}`,
            name: platform.name,
            url: platform.url,
            icon: platform.icon,
            color: platform.color
        });

        this.showNotification(`Added ${platform.name}`, 'success');
    }

    addSite(siteConfig) {
        const site = {
            id: siteConfig.id || `site-${Date.now()}`,
            name: siteConfig.name || 'Unknown Site',
            url: siteConfig.url,
            icon: siteConfig.icon || '🌐',
            color: siteConfig.color || '#6366f1'
        };

        this.openSites.set(site.id, site);
        this.renderWebviews();
        this.updateTabNavigation();
        
        // Hide welcome screen
        const welcomeScreen = document.getElementById('welcomeScreen');
        if (welcomeScreen) {
            welcomeScreen.style.display = 'none';
        }
    }

    renderWebviews() {
        const contentGrid = document.getElementById('contentGrid');
        const sites = Array.from(this.openSites.values());
        
        if (sites.length === 0) {
            this.showWelcomeScreen();
            return;
        }

        // Determine grid layout
        let gridClass = 'single';
        if (sites.length === 2) gridClass = 'dual';
        else if (sites.length === 3) gridClass = 'triple';
        else if (sites.length >= 4) gridClass = 'quad';

        contentGrid.innerHTML = `
            <div class="webview-grid ${gridClass}">
                ${sites.map(site => this.createWebviewContainer(site)).join('')}
            </div>
        `;

        // Initialize webviews after DOM update
        setTimeout(() => {
            this.initializeWebviews();
        }, 100);
    }

    createWebviewContainer(site) {
        return `
            <div class="webview-container" data-site-id="${site.id}">
                <div class="webview-header">
                    <div class="webview-title">
                        ${site.icon} ${site.name}
                    </div>
                    <div class="webview-controls">
                        <button class="control-btn" onclick="app.refreshSite('${site.id}')" title="Refresh">
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                            </svg>
                        </button>
                        <button class="control-btn" onclick="app.closeSite('${site.id}')" title="Close">
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="webview-content">
                    <div class="webview-loading" id="loading-${site.id}">
                        <div class="loading-spinner"></div>
                        <p>Loading ${site.name}...</p>
                    </div>
                    <webview 
                        id="webview-${site.id}"
                        src="${site.url}"
                        partition="persist:main"
                        allowpopups
                        websecurity="yes"
                        style="display: none;">
                    </webview>
                    <div class="webview-error" id="error-${site.id}" style="display: none;">
                        <h3>Failed to Load</h3>
                        <p>Unable to connect to ${site.name}</p>
                        <button class="secondary-btn" onclick="app.refreshSite('${site.id}')">
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    initializeWebviews() {
        const webviews = document.querySelectorAll('webview');
        
        webviews.forEach(webview => {
            const siteId = webview.id.replace('webview-', '');
            
            webview.addEventListener('dom-ready', () => {
                this.hideLoading(siteId);
                webview.style.display = 'block';
                console.log(`✅ Loaded: ${this.openSites.get(siteId)?.name}`);
            });

            webview.addEventListener('did-fail-load', (e) => {
                console.error(`❌ Failed to load: ${this.openSites.get(siteId)?.name}`, e);
                this.showError(siteId);
            });

            webview.addEventListener('new-window', (e) => {
                // Handle popup windows
                if (window.electronAPI) {
                    window.electronAPI.openExternal(e.url);
                }
            });

            // Inject custom CSS for better integration (optional)
            webview.addEventListener('dom-ready', () => {
                try {
                    webview.insertCSS(`
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
                        }
                        
                        /* Hide site headers if needed for better integration */
                        .site-header, .main-nav {
                            display: none !important;
                        }
                    `);
                } catch (error) {
                    // CSS injection might fail for security reasons, that's okay
                    console.log('CSS injection skipped for security reasons');
                }
            });
        });
    }

    hideLoading(siteId) {
        const loading = document.getElementById(`loading-${siteId}`);
        if (loading) loading.style.display = 'none';
    }

    showError(siteId) {
        const loading = document.getElementById(`loading-${siteId}`);
        const error = document.getElementById(`error-${siteId}`);
        
        if (loading) loading.style.display = 'none';
        if (error) error.style.display = 'block';
    }

    refreshSite(siteId) {
        const webview = document.getElementById(`webview-${siteId}`);
        if (webview) {
            const loading = document.getElementById(`loading-${siteId}`);
            const error = document.getElementById(`error-${siteId}`);
            
            if (loading) loading.style.display = 'flex';
            if (error) error.style.display = 'none';
            webview.style.display = 'none';
            
            webview.reload();
        }
    }

    closeSite(siteId) {
        this.openSites.delete(siteId);
        this.renderWebviews();
        this.updateTabNavigation();
        
        if (this.openSites.size === 0) {
            this.showWelcomeScreen();
        }

        this.showNotification('Site closed', 'info');
    }

    refreshAllSites() {
        const webviews = document.querySelectorAll('webview');
        webviews.forEach(webview => {
            const siteId = webview.id.replace('webview-', '');
            this.refreshSite(siteId);
        });
        
        this.showNotification('All sites refreshed', 'success');
    }

    updateTabNavigation() {
        const tabNavigation = document.getElementById('tabNavigation');
        const sites = Array.from(this.openSites.values());
        
        if (sites.length === 0) {
            tabNavigation.style.display = 'none';
            return;
        }

        tabNavigation.style.display = 'flex';
        tabNavigation.innerHTML = sites.map(site => `
            <div class="tab-item" data-site-id="${site.id}">
                <span>${site.icon} ${site.name}</span>
                <svg class="tab-close" onclick="app.closeSite('${site.id}')" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </div>
        `).join('');
    }

    showPopularPlatforms() {
        this.handleNavigation('sites');
    }

    // Enhanced Workspace Management Methods
    saveCurrentWorkspace() {
        if (!this.currentWorkspace) {
            this.showNotification('No active workspace to save', 'warning');
            return;
        }

        // Update current workspace with current state
        this.currentWorkspace.sites = Array.from(this.openSites.values());
        this.currentWorkspace.layout = this.settings.layout;
        this.currentWorkspace.lastModified = new Date();

        this.saveWorkspaces();
        this.showNotification(`Workspace "${this.currentWorkspace.name}" saved`, 'success');
    }

    async switchWorkspace(workspaceId) {
        // Save current workspace state first
        if (this.currentWorkspace && this.settings.autoSave) {
            this.saveCurrentWorkspace();
        }

        const workspace = this.workspaces.find(w => w.id === workspaceId);
        if (!workspace) {
            this.showNotification('Workspace not found', 'error');
            return;
        }

        // Clear current sites
        this.openSites.clear();
        
        // Load workspace sites
        if (workspace.sites && workspace.sites.length > 0) {
            workspace.sites.forEach(site => {
                this.openSites.set(site.id, site);
            });
            
            // Update layout
            this.settings.layout = workspace.layout || 'dual';
            this.saveSettings();
            
            // Render the workspace
            this.renderWebviews();
            this.updateTabNavigation();
            
            // Hide welcome screen
            const welcomeScreen = document.getElementById('welcomeScreen');
            if (welcomeScreen) {
                welcomeScreen.style.display = 'none';
            }
        } else {
            this.showWelcomeScreen();
        }

        this.currentWorkspace = workspace;
        this.updateWorkspaceHeader();
        this.showNotification(`Switched to "${workspace.name}"`, 'success');
    }

    updateWorkspaceHeader() {
        const header = document.querySelector('.workspace-title');
        if (this.currentWorkspace) {
            header.textContent = this.currentWorkspace.name;
        } else {
            header.textContent = 'Welcome to Verifi OneHub';
        }
    }

    duplicateWorkspace(workspaceId) {
        const workspace = this.workspaces.find(w => w.id === workspaceId);
        if (!workspace) return;

        const duplicatedWorkspace = {
            ...workspace,
            id: Date.now(),
            name: workspace.name + ' (Copy)',
            createdAt: new Date(),
            lastModified: new Date()
        };

        this.workspaces.push(duplicatedWorkspace);
        this.saveWorkspaces();
        this.showWorkspacesManager(); // Refresh the view
        this.showNotification(`Workspace duplicated: "${duplicatedWorkspace.name}"`, 'success');
    }

    exportWorkspace(workspaceId) {
        const workspace = this.workspaces.find(w => w.id === workspaceId);
        if (!workspace) return;

        const exportData = {
            name: workspace.name,
            description: workspace.description,
            sites: workspace.sites,
            layout: workspace.layout,
            template: workspace.template,
            exportedAt: new Date(),
            version: '1.0'
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `${workspace.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_workspace.json`;
        link.click();
        
        this.showNotification(`Workspace "${workspace.name}" exported`, 'success');
    }

    showImportWorkspace() {
        const importModalHTML = `
            <h3 class="text-xl font-semibold text-white mb-4">Import Workspace</h3>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-white mb-2">Select Workspace File</label>
                    <input type="file" id="workspaceFile" accept=".json" 
                           class="w-full p-3 bg-glass border border-glass-border rounded-lg text-white">
                </div>
                <div class="text-sm text-gray-400">
                    <p>Import a previously exported workspace configuration file.</p>
                </div>
            </div>
            
            <div class="flex justify-end space-x-3 mt-6">
                <button class="secondary-btn" onclick="app.closeModal()">Cancel</button>
                <button class="primary-btn" onclick="app.importWorkspaceFile()">Import</button>
            </div>
        `;
        
        this.showModal(importModalHTML);
    }

    async importWorkspaceFile() {
        const fileInput = document.getElementById('workspaceFile');
        if (!fileInput.files[0]) {
            this.showNotification('Please select a workspace file', 'error');
            return;
        }

        try {
            const file = fileInput.files[0];
            const text = await file.text();
            const workspaceData = JSON.parse(text);

            // Validate workspace data
            if (!workspaceData.name || !workspaceData.sites) {
                throw new Error('Invalid workspace file format');
            }

            const workspace = {
                id: Date.now(),
                name: workspaceData.name,
                description: workspaceData.description || '',
                sites: workspaceData.sites || [],
                layout: workspaceData.layout || 'dual',
                template: workspaceData.template || 'custom',
                createdAt: new Date(),
                imported: true
            };

            this.workspaces.push(workspace);
            this.saveWorkspaces();
            this.closeModal();
            this.showWorkspacesManager();
            this.showNotification(`Workspace "${workspace.name}" imported successfully`, 'success');

        } catch (error) {
            console.error('Import failed:', error);
            this.showNotification('Failed to import workspace file', 'error');
        }
    }

    toggleWorkspaceMenu(workspaceId) {
        // Close all other dropdowns first
        document.querySelectorAll('.workspace-dropdown').forEach(dropdown => {
            if (dropdown.id !== `workspace-menu-${workspaceId}`) {
                dropdown.style.display = 'none';
            }
        });

        // Toggle the clicked dropdown
        const dropdown = document.getElementById(`workspace-menu-${workspaceId}`);
        if (dropdown) {
            dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
        }

        // Close dropdown when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeDropdown(e) {
                if (!e.target.closest('.workspace-menu')) {
                    document.querySelectorAll('.workspace-dropdown').forEach(dropdown => {
                        dropdown.style.display = 'none';
                    });
                    document.removeEventListener('click', closeDropdown);
                }
            });
        }, 100);
    }

    async takeScreenshot() {
        try {
            if (window.electronAPI) {
                // Use Electron's native screenshot capability
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const filename = `verifi-screenshot-${timestamp}.png`;
                
                // Capture the current view
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // This would need to be implemented with proper Electron APIs
                this.showNotification('Screenshot feature coming soon!', 'info');
            } else {
                // Browser fallback
                this.showNotification('Screenshots not available in browser mode', 'warning');
            }
        } catch (error) {
            console.error('Screenshot failed:', error);
            this.showNotification('Screenshot failed', 'error');
        }
    }

    // Modal Management Methods
    showTemplateModal() {
        const modal = document.getElementById('templateModal');
        if (modal) {
            modal.classList.add('active');
            this.initializeTemplateModalHandlers();
        }
    }

    hideTemplateModal() {
        const modal = document.getElementById('templateModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    showImportModal() {
        const modal = document.getElementById('workspaceImportModal');
        if (modal) {
            modal.classList.add('active');
            this.initializeImportModalHandlers();
        }
    }

    hideImportModal() {
        const modal = document.getElementById('workspaceImportModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    showWorkspaceModal() {
        const modal = document.getElementById('workspaceModal');
        if (modal) {
            modal.classList.add('active');
            this.loadWorkspaceManager();
        }
    }

    hideWorkspaceModal() {
        const modal = document.getElementById('workspaceModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    initializeTemplateModalHandlers() {
        const templateModal = document.getElementById('templateModal');
        const closeBtn = document.getElementById('closeTemplateModal');
        const customBtn = document.getElementById('createCustomWorkspace');
        
        // Close modal
        closeBtn?.addEventListener('click', () => this.hideTemplateModal());
        templateModal?.addEventListener('click', (e) => {
            if (e.target === templateModal) this.hideTemplateModal();
        });
        
        // Template selection
        document.querySelectorAll('.workspace-template').forEach(template => {
            template.addEventListener('click', (e) => {
                const templateType = e.currentTarget.dataset.template;
                this.createWorkspaceFromTemplate(templateType);
                this.hideTemplateModal();
            });
        });
        
        // Custom workspace
        customBtn?.addEventListener('click', () => {
            this.hideTemplateModal();
            this.showAddSiteModal();
        });
    }

    initializeImportModalHandlers() {
        const importModal = document.getElementById('workspaceImportModal');
        const closeBtn = document.getElementById('closeImportModal');
        const fileInput = document.getElementById('workspaceFileInput');
        const selectBtn = document.getElementById('selectWorkspaceFile');
        const uploadZone = document.getElementById('workspaceUploadZone');
        
        // Close modal
        closeBtn?.addEventListener('click', () => this.hideImportModal());
        importModal?.addEventListener('click', (e) => {
            if (e.target === importModal) this.hideImportModal();
        });
        
        // File selection
        selectBtn?.addEventListener('click', () => fileInput.click());
        fileInput?.addEventListener('change', (e) => this.handleWorkspaceImport(e.target.files[0]));
        
        // Drag and drop
        uploadZone?.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        
        uploadZone?.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        
        uploadZone?.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleWorkspaceImport(files[0]);
            }
        });
    }

    createWorkspaceFromTemplate(templateType) {
        const template = this.workspaceTemplates[templateType];
        if (!template) return;

        // Clear current content
        this.clearAllContent();

        // Add template sites
        template.sites.forEach(siteKey => {
            const platform = this.aiPlatforms[siteKey];
            if (platform) {
                this.addAIPlatform(siteKey);
            }
        });

        // Set layout
        this.currentLayout = template.layout;
        this.updateContentLayout();

        // Save as new workspace
        const workspaceName = `${template.name} Workspace`;
        this.saveNewWorkspace(workspaceName, template.description);

        this.showNotification(`Created ${template.name} workspace`, 'success');
        console.log(`Created workspace from ${template.name} template`);
    }

    async handleWorkspaceImport(file) {
        if (!file || !file.name.endsWith('.json')) {
            this.showNotification('Please select a valid JSON workspace file', 'error');
            return;
        }

        try {
            const text = await file.text();
            const workspaceData = JSON.parse(text);
            
            if (!workspaceData.sites || !Array.isArray(workspaceData.sites)) {
                throw new Error('Invalid workspace format');
            }

            // Import the workspace
            await this.importWorkspace(workspaceData);
            this.hideImportModal();
            this.showNotification(`Workspace "${workspaceData.name}" imported successfully`, 'success');
            
        } catch (error) {
            console.error('Error importing workspace:', error);
            this.showNotification('Failed to import workspace. Please check the file format.', 'error');
        }
    }

    // Enhanced Notes System
    initializeNotesPanel() {
        this.notesPanel = document.getElementById('notesPanel');
        const textarea = document.getElementById('notesTextarea');
        const saveBtn = document.getElementById('notesSaveBtn');
        const minimizeBtn = document.getElementById('notesMinimizeBtn');
        const closeBtn = document.getElementById('notesCloseBtn');

        // Notes controls
        saveBtn?.addEventListener('click', () => this.saveNotes());
        minimizeBtn?.addEventListener('click', () => this.minimizeNotesPanel());
        closeBtn?.addEventListener('click', () => this.hideNotesPanel());

        // Auto-save functionality
        textarea?.addEventListener('input', (e) => {
            this.currentNotes = e.target.value;
            this.updateNotesCount();
            this.scheduleAutoSave();
        });

        // Load notes for current workspace
        this.loadNotesForWorkspace();
    }

    toggleNotesPanel() {
        if (this.notesVisible) {
            this.hideNotesPanel();
        } else {
            this.showNotesPanel();
        }
    }

    showNotesPanel() {
        if (this.notesPanel) {
            this.notesPanel.classList.add('active');
            this.notesPanel.classList.remove('minimized');
            this.notesVisible = true;
            this.loadNotesForWorkspace();
            this.updateWorkspaceName();
        }
    }

    hideNotesPanel() {
        if (this.notesPanel) {
            this.notesPanel.classList.remove('active');
            this.notesVisible = false;
            this.saveNotes(); // Save before hiding
        }
    }

    minimizeNotesPanel() {
        if (this.notesPanel) {
            this.notesPanel.classList.toggle('minimized');
        }
    }

    updateWorkspaceName() {
        const nameElement = document.getElementById('notesWorkspaceName');
        if (nameElement) {
            const workspaceName = this.currentWorkspace?.name || 'Default Workspace';
            nameElement.textContent = workspaceName;
        }
    }

    updateNotesCount() {
        const countElement = document.getElementById('notesCount');
        if (countElement) {
            const count = this.currentNotes.length;
            countElement.textContent = `${count} characters`;
        }
    }

    scheduleAutoSave() {
        // Clear existing timer
        if (this.notesAutoSaveTimer) {
            clearTimeout(this.notesAutoSaveTimer);
        }

        // Set new timer for 3 seconds
        this.notesAutoSaveTimer = setTimeout(() => {
            this.autoSaveNotes();
        }, 3000);
    }

    async autoSaveNotes() {
        if (this.currentNotes.trim()) {
            await this.saveNotes(true);
        }
    }

    async saveNotes(isAutoSave = false) {
        const statusElement = document.getElementById('notesStatus');
        
        try {
            if (statusElement) {
                statusElement.textContent = isAutoSave ? 'Auto-saving...' : 'Saving...';
                statusElement.className = 'notes-status saving';
            }

            const workspaceId = this.currentWorkspace?.id || 'default';
            const notesData = {
                content: this.currentNotes,
                lastModified: new Date().toISOString(),
                workspaceId: workspaceId
            };

            // Store notes in workspace-specific storage
            this.notesHistory.set(workspaceId, notesData);
            
            // Persist to storage
            if (window.electronAPI?.store) {
                await window.electronAPI.store.set(`notes_${workspaceId}`, notesData);
            } else {
                localStorage.setItem(`verifi_notes_${workspaceId}`, JSON.stringify(notesData));
            }

            if (statusElement) {
                statusElement.textContent = 'Saved';
                statusElement.className = 'notes-status';
            }

            if (!isAutoSave) {
                this.showNotification('Notes saved successfully', 'success');
            }

        } catch (error) {
            console.error('Error saving notes:', error);
            if (statusElement) {
                statusElement.textContent = 'Error saving';
                statusElement.className = 'notes-status error';
            }
            this.showNotification('Failed to save notes', 'error');
        }
    }

    async loadNotesForWorkspace() {
        const workspaceId = this.currentWorkspace?.id || 'default';
        const textarea = document.getElementById('notesTextarea');
        
        try {
            let notesData = this.notesHistory.get(workspaceId);
            
            if (!notesData) {
                // Load from storage
                if (window.electronAPI?.store) {
                    notesData = await window.electronAPI.store.get(`notes_${workspaceId}`);
                } else {
                    const stored = localStorage.getItem(`verifi_notes_${workspaceId}`);
                    notesData = stored ? JSON.parse(stored) : null;
                }
            }

            if (notesData && textarea) {
                this.currentNotes = notesData.content || '';
                textarea.value = this.currentNotes;
                this.notesHistory.set(workspaceId, notesData);
            } else if (textarea) {
                this.currentNotes = '';
                textarea.value = '';
            }

            this.updateNotesCount();
            
        } catch (error) {
            console.error('Error loading notes:', error);
            this.currentNotes = '';
            if (textarea) textarea.value = '';
        }
    }

    // Quick workspace switcher
    showWorkspaceQuickSwitcher() {
        const workspaces = this.getAllWorkspaces();
        if (workspaces.length === 0) {
            this.showNotification('No workspaces available. Create one first!', 'info');
            return;
        }

        // Create quick switcher modal
        const modal = this.createQuickSwitcherModal(workspaces);
        document.body.appendChild(modal);
        modal.classList.add('active');
    }

    createQuickSwitcherModal(workspaces) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'quickSwitcherModal';
        
        modal.innerHTML = `
            <div class="modal-content quick-switcher">
                <div class="modal-header">
                    <h3>Quick Workspace Switch</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="workspace-quick-list">
                        ${workspaces.map(workspace => `
                            <div class="workspace-quick-item ${workspace.id === this.currentWorkspace?.id ? 'active' : ''}" 
                                 data-workspace-id="${workspace.id}">
                                <div class="workspace-info">
                                    <div class="workspace-name">${workspace.name}</div>
                                    <div class="workspace-sites">${workspace.sites?.length || 0} sites</div>
                                </div>
                                <div class="workspace-actions">
                                    ${workspace.id === this.currentWorkspace?.id ? 
                                        '<span class="current-badge">Current</span>' : 
                                        '<button class="switch-btn">Switch</button>'
                                    }
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        // Event handlers
        modal.querySelector('.close-btn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        modal.querySelectorAll('.workspace-quick-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const workspaceId = e.currentTarget.dataset.workspaceId;
                if (workspaceId !== this.currentWorkspace?.id) {
                    this.switchWorkspace(workspaceId);
                    modal.remove();
                }
            });
        });

        return modal;
    }

    // Keyboard Shortcuts System
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only handle shortcuts when not typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            const { ctrlKey, altKey, shiftKey, key } = e;

            // Ctrl + N: New Workspace
            if (ctrlKey && key === 'n') {
                e.preventDefault();
                this.showTemplateModal();
                return;
            }

            // Ctrl + S: Save Current Workspace
            if (ctrlKey && key === 's') {
                e.preventDefault();
                this.saveCurrentWorkspace();
                return;
            }

            // Ctrl + Shift + N: Quick Notes
            if (ctrlKey && shiftKey && key === 'N') {
                e.preventDefault();
                this.toggleNotesPanel();
                return;
            }

            // Ctrl + Shift + S: Screenshot
            if (ctrlKey && shiftKey && key === 'S') {
                e.preventDefault();
                this.takeScreenshot();
                return;
            }

            // Ctrl + Shift + W: Quick Workspace Switch
            if (ctrlKey && shiftKey && key === 'W') {
                e.preventDefault();
                this.showWorkspaceQuickSwitcher();
                return;
            }

            // Alt + Number: Quick AI Platform Access
            if (altKey && !isNaN(key) && key >= '1' && key <= '4') {
                e.preventDefault();
                const platforms = ['chatgpt', 'claude', 'gemini', 'copilot'];
                const platformIndex = parseInt(key) - 1;
                if (platforms[platformIndex]) {
                    this.addAIPlatform(platforms[platformIndex]);
                }
                return;
            }

            // Ctrl + R: Refresh All Webviews
            if (ctrlKey && key === 'r') {
                e.preventDefault();
                this.refreshAllWebviews();
                return;
            }

            // Ctrl + L: Cycle Layout
            if (ctrlKey && key === 'l') {
                e.preventDefault();
                this.cycleLayout();
                return;
            }

            // Escape: Close modals/panels
            if (key === 'Escape') {
                // Close any open modals
                const activeModals = document.querySelectorAll('.modal-overlay.active');
                if (activeModals.length > 0) {
                    activeModals.forEach(modal => modal.classList.remove('active'));
                    return;
                }
                
                // Close notes panel if open
                if (this.notesVisible) {
                    this.hideNotesPanel();
                    return;
                }
            }

            // F1: Show keyboard shortcuts help
            if (key === 'F1') {
                e.preventDefault();
                this.showKeyboardShortcutsHelp();
                return;
            }
        });

        // Show shortcuts hint on first load
        this.showKeyboardShortcutsHint();
    }

    showKeyboardShortcutsHelp() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'shortcutsModal';
        
        modal.innerHTML = `
            <div class="modal-content shortcuts-modal">
                <div class="modal-header">
                    <h3>⌨️ Keyboard Shortcuts</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="shortcuts-grid">
                        <div class="shortcut-category">
                            <h4>Workspace Management</h4>
                            <div class="shortcut-list">
                                <div class="shortcut-item">
                                    <kbd>Ctrl + N</kbd>
                                    <span>New Workspace</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Ctrl + S</kbd>
                                    <span>Save Current Workspace</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Ctrl + Shift + W</kbd>
                                    <span>Quick Workspace Switch</span>
                                </div>
                            </div>
                        </div>

                        <div class="shortcut-category">
                            <h4>Productivity Tools</h4>
                            <div class="shortcut-list">
                                <div class="shortcut-item">
                                    <kbd>Ctrl + Shift + N</kbd>
                                    <span>Toggle Notes Panel</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Ctrl + Shift + S</kbd>
                                    <span>Take Screenshot</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Ctrl + R</kbd>
                                    <span>Refresh All Webviews</span>
                                </div>
                            </div>
                        </div>

                        <div class="shortcut-category">
                            <h4>AI Platform Access</h4>
                            <div class="shortcut-list">
                                <div class="shortcut-item">
                                    <kbd>Alt + 1</kbd>
                                    <span>Add ChatGPT</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Alt + 2</kbd>
                                    <span>Add Claude</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Alt + 3</kbd>
                                    <span>Add Gemini</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Alt + 4</kbd>
                                    <span>Add Copilot</span>
                                </div>
                            </div>
                        </div>

                        <div class="shortcut-category">
                            <h4>General</h4>
                            <div class="shortcut-list">
                                <div class="shortcut-item">
                                    <kbd>Ctrl + L</kbd>
                                    <span>Cycle Layout</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>Escape</kbd>
                                    <span>Close Modals/Panels</span>
                                </div>
                                <div class="shortcut-item">
                                    <kbd>F1</kbd>
                                    <span>Show This Help</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Event handlers
        modal.querySelector('.close-btn').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        document.body.appendChild(modal);
        modal.classList.add('active');
    }

    showKeyboardShortcutsHint() {
        // Show hint only once per session
        if (sessionStorage.getItem('shortcutsHintShown')) return;
        
        setTimeout(() => {
            this.showNotification('💡 Press F1 to see keyboard shortcuts', 'info');
            sessionStorage.setItem('shortcutsHintShown', 'true');
        }, 5000);
    }

    // Performance Optimization Methods
    initializePerformanceOptimizations() {
        // Initialize intersection observer for lazy loading
        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const webviewContainer = entry.target;
                    const webviewId = webviewContainer.dataset.webviewId;
                    if (webviewId && !this.loadedWebviews.has(webviewId)) {
                        this.loadWebviewLazy(webviewId);
                    }
                }
            });
        }, this.observerOptions);

        // Set up memory management
        this.setupMemoryManagement();
    }

    // Error Handling & Crash Recovery System
    initializeErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            console.error('Global error caught:', event.error);
            this.handleGlobalError(event.error, 'JavaScript Error');
        });

        // Promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.handleGlobalError(event.reason, 'Promise Rejection');
            event.preventDefault();
        });

        // Setup automatic state recovery
        this.setupStateRecovery();
    }

    handleGlobalError(error, type) {
        const errorInfo = {
            type: type,
            message: error.message || error.toString(),
            stack: error.stack,
            timestamp: new Date().toISOString()
        };

        // Save error for debugging
        this.saveErrorLog(errorInfo);

        // Show user-friendly notification
        this.showNotification('An error occurred, but your work has been saved', 'warning');

        // Attempt recovery
        this.attemptStateRecovery();
    }

    setupStateRecovery() {
        // Save state every 30 seconds
        setInterval(() => {
            this.saveApplicationState();
        }, 30000);

        // Save before unload
        window.addEventListener('beforeunload', () => {
            this.saveApplicationState();
        });
    }

    saveApplicationState() {
        try {
            const state = {
                currentWorkspace: this.currentWorkspace,
                settings: this.settings,
                timestamp: new Date().toISOString()
            };

            localStorage.setItem('verifi_app_state_backup', JSON.stringify(state));
        } catch (error) {
            console.warn('Failed to save application state:', error);
        }
    }

    saveErrorLog(errorInfo) {
        try {
            const errorLogs = JSON.parse(localStorage.getItem('verifi_error_logs') || '[]');
            errorLogs.push(errorInfo);
            
            // Keep only last 20 errors
            if (errorLogs.length > 20) {
                errorLogs.splice(0, errorLogs.length - 20);
            }

            localStorage.setItem('verifi_error_logs', JSON.stringify(errorLogs));
        } catch (error) {
            console.warn('Failed to save error log:', error);
        }
    }

    attemptStateRecovery() {
        try {
            // Ensure critical UI elements exist
            if (!document.querySelector('.content-grid')) {
                const mainContent = document.querySelector('.main-content');
                if (mainContent) {
                    const contentGrid = document.createElement('div');
                    contentGrid.className = 'content-grid';
                    contentGrid.id = 'contentGrid';
                    mainContent.appendChild(contentGrid);
                }
            }

            // Refresh workspace display
            setTimeout(() => this.updateWorkspaceDisplay(), 1000);
        } catch (error) {
            console.error('State recovery failed:', error);
        }
    }

    setupMemoryManagement() {
        // Clean up unused webviews every 5 minutes
        setInterval(() => {
            this.cleanupUnusedWebviews();
        }, 5 * 60 * 1000);

        // Monitor memory usage
        if (window.electronAPI?.system) {
            setInterval(() => {
                this.monitorMemoryUsage();
            }, 30 * 1000);
        }
    }

    async loadWebviewLazy(webviewId) {
        if (this.currentLoads >= this.maxConcurrentLoads) {
            this.webviewLoadQueue.push(webviewId);
            return;
        }

        this.currentLoads++;
        this.loadedWebviews.add(webviewId);

        try {
            const webviewContainer = document.querySelector(`[data-webview-id="${webviewId}"]`);
            if (!webviewContainer) return;

            // Show loading state
            this.showWebviewLoading(webviewContainer);

            // Create optimized webview
            const webview = await this.createOptimizedWebview(webviewId);
            
            // Replace placeholder with actual webview
            const placeholder = webviewContainer.querySelector('.webview-placeholder');
            if (placeholder) {
                placeholder.replaceWith(webview);
            }

            // Set up webview event handlers
            this.setupWebviewEventHandlers(webview, webviewId);

        } catch (error) {
            console.error(`Failed to load webview ${webviewId}:`, error);
            this.showWebviewError(webviewContainer, error.message);
        } finally {
            this.currentLoads--;
            
            // Process queue
            if (this.webviewLoadQueue.length > 0) {
                const nextWebviewId = this.webviewLoadQueue.shift();
                setTimeout(() => this.loadWebviewLazy(nextWebviewId), 100);
            }
        }
    }

    async createOptimizedWebview(webviewId) {
        const webview = document.createElement('webview');
        const siteData = this.webviewPool.get(webviewId);
        
        if (!siteData) throw new Error(`No site data found for ${webviewId}`);

        // Set optimized webview attributes
        webview.src = siteData.url;
        webview.style.width = '100%';
        webview.style.height = '100%';
        webview.setAttribute('nodeintegration', 'false');
        webview.setAttribute('contextIsolation', 'true');
        webview.setAttribute('webSecurity', 'true');
        webview.setAttribute('allowpopups', 'false');
        webview.setAttribute('disablewebsecurity', 'false');
        webview.setAttribute('partition', `persist:webview-${webviewId}`);
        
        // Performance optimizations
        webview.setAttribute('preload', '');
        webview.setAttribute('useragent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
        
        return webview;
    }

    setupWebviewEventHandlers(webview, webviewId) {
        // Loading events
        webview.addEventListener('did-start-loading', () => {
            this.updateWebviewStatus(webviewId, 'loading');
        });

        webview.addEventListener('did-finish-load', () => {
            this.updateWebviewStatus(webviewId, 'loaded');
            this.hideWebviewLoading(webviewId);
        });

        webview.addEventListener('did-fail-load', (e) => {
            console.error(`Webview ${webviewId} failed to load:`, e);
            this.updateWebviewStatus(webviewId, 'error');
            this.showWebviewError(webviewId, 'Failed to load content');
        });

        // Memory optimization
        webview.addEventListener('dom-ready', () => {
            // Inject performance optimizations
            this.injectPerformanceOptimizations(webview);
        });

        // Navigation tracking
        webview.addEventListener('did-navigate', (e) => {
            console.log(`Webview ${webviewId} navigated to:`, e.url);
        });
    }

    injectPerformanceOptimizations(webview) {
        const optimizationScript = `
            // Disable auto-playing media
            document.querySelectorAll('video, audio').forEach(media => {
                media.autoplay = false;
            });
            
            // Lazy load images
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            if (img.dataset.src) {
                                img.src = img.dataset.src;
                                img.removeAttribute('data-src');
                                imageObserver.unobserve(img);
                            }
                        }
                    });
                });
                
                document.querySelectorAll('img[data-src]').forEach(img => {
                    imageObserver.observe(img);
                });
            }
            
            // Reduce animation frame rates for background tabs
            if (document.hidden) {
                document.addEventListener('requestAnimationFrame', function(e) {
                    if (Math.random() > 0.1) e.preventDefault();
                });
            }
        `;

        try {
            webview.executeJavaScript(optimizationScript);
        } catch (error) {
            console.warn('Failed to inject performance optimizations:', error);
        }
    }

    showWebviewLoading(container) {
        const existingPlaceholder = container.querySelector('.webview-placeholder');
        if (existingPlaceholder) {
            existingPlaceholder.innerHTML = `
                <div class="loading-placeholder">
                    <div class="loading-spinner"></div>
                    <div class="loading-text">Loading AI Platform...</div>
                    <div class="loading-progress">
                        <div class="progress-bar"></div>
                    </div>
                </div>
            `;
        }
    }

    hideWebviewLoading(webviewId) {
        const container = document.querySelector(`[data-webview-id="${webviewId}"]`);
        if (container) {
            const loading = container.querySelector('.loading-placeholder');
            if (loading) {
                loading.style.opacity = '0';
                setTimeout(() => loading.remove(), 300);
            }
        }
    }

    showWebviewError(container, message) {
        const placeholder = container.querySelector('.webview-placeholder');
        if (placeholder) {
            placeholder.innerHTML = `
                <div class="error-placeholder">
                    <div class="error-icon">⚠️</div>
                    <div class="error-message">${message}</div>
                    <button class="retry-btn" onclick="app.retryWebviewLoad('${container.dataset.webviewId}')">
                        Retry Loading
                    </button>
                </div>
            `;
        }
    }

    retryWebviewLoad(webviewId) {
        this.loadedWebviews.delete(webviewId);
        this.loadWebviewLazy(webviewId);
    }

    updateWebviewStatus(webviewId, status) {
        const container = document.querySelector(`[data-webview-id="${webviewId}"]`);
        if (container) {
            container.dataset.status = status;
            
            // Update header status indicator
            const header = container.querySelector('.webview-header');
            if (header) {
                const statusIndicator = header.querySelector('.status-indicator') || 
                    this.createStatusIndicator();
                
                statusIndicator.className = `status-indicator status-${status}`;
                statusIndicator.title = status.charAt(0).toUpperCase() + status.slice(1);
                
                if (!header.querySelector('.status-indicator')) {
                    header.appendChild(statusIndicator);
                }
            }
        }
    }

    createStatusIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'status-indicator';
        indicator.style.cssText = `
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-left: 8px;
        `;
        return indicator;
    }

    cleanupUnusedWebviews() {
        const visibleWebviews = document.querySelectorAll('.webview-container:not([style*="display: none"])');
        const activeWebviewIds = new Set();
        
        visibleWebviews.forEach(container => {
            if (container.dataset.webviewId) {
                activeWebviewIds.add(container.dataset.webviewId);
            }
        });

        // Remove webviews that are no longer visible
        this.loadedWebviews.forEach(webviewId => {
            if (!activeWebviewIds.has(webviewId)) {
                this.unloadWebview(webviewId);
            }
        });
    }

    unloadWebview(webviewId) {
        const container = document.querySelector(`[data-webview-id="${webviewId}"]`);
        if (container) {
            const webview = container.querySelector('webview');
            if (webview) {
                // Create placeholder to replace webview
                const placeholder = document.createElement('div');
                placeholder.className = 'webview-placeholder';
                placeholder.innerHTML = `
                    <div class="unloaded-placeholder">
                        <div class="placeholder-icon">💤</div>
                        <div class="placeholder-text">Webview unloaded to save memory</div>
                        <button class="reload-btn" onclick="app.loadWebviewLazy('${webviewId}')">
                            Reload
                        </button>
                    </div>
                `;
                
                webview.replaceWith(placeholder);
                this.loadedWebviews.delete(webviewId);
                
                console.log(`Unloaded webview ${webviewId} for memory optimization`);
            }
        }
    }

    async monitorMemoryUsage() {
        try {
            if (window.electronAPI?.system?.getMemoryUsage) {
                const memoryInfo = await window.electronAPI.system.getMemoryUsage();
                
                // If memory usage is high, trigger cleanup
                if (memoryInfo.percentUsed > 80) {
                    console.warn('High memory usage detected, triggering cleanup');
                    this.aggressiveCleanup();
                }
            }
        } catch (error) {
            console.warn('Failed to monitor memory usage:', error);
        }
    }

    aggressiveCleanup() {
        // Force garbage collection if available
        if (window.gc) {
            window.gc();
        }

        // Unload non-visible webviews immediately
        this.cleanupUnusedWebviews();

        // Clear caches
        this.clearPerformanceCaches();
        
        this.showNotification('Memory optimization performed', 'info');
    }

    clearPerformanceCaches() {
        // Clear notes history cache for old workspaces
        const currentWorkspaceId = this.currentWorkspace?.id;
        this.notesHistory.forEach((value, key) => {
            if (key !== currentWorkspaceId) {
                this.notesHistory.delete(key);
            }
        });

        // Clear webview pool for unused entries
        const activeWebviews = document.querySelectorAll('.webview-container');
        const activeIds = new Set();
        activeWebviews.forEach(container => {
            if (container.dataset.webviewId) {
                activeIds.add(container.dataset.webviewId);
            }
        });

        this.webviewPool.forEach((value, key) => {
            if (!activeIds.has(key)) {
                this.webviewPool.delete(key);
            }
        });
    }

    optimizeExistingWebviews() {
        // Add intersection observer to existing webview containers
        document.querySelectorAll('.webview-container').forEach(container => {
            if (container.dataset.webviewId && this.intersectionObserver) {
                this.intersectionObserver.observe(container);
            }
        });
    }
}

// ========================================
// BROADCAST FUNCTIONALITY
// ========================================

class BroadcastManager {
    constructor() {
        this.selectedAIs = new Set();
        this.aiPlatforms = {
            'chatgpt': {
                name: 'ChatGPT',
                icon: '🤖',
                selector: '#prompt-textarea',
                submitSelector: 'button[data-testid="send-button"]',
                urlPattern: 'chatgpt.com'
            },
            'claude': {
                name: 'Claude',
                icon: '🎭',
                selector: 'div[contenteditable="true"]',
                submitSelector: 'button[aria-label="Send Message"]',
                urlPattern: 'claude.ai'
            },
            'gemini': {
                name: 'Gemini',
                icon: '💎',
                selector: 'rich-textarea[aria-label="Enter a prompt here"]',
                submitSelector: 'button[aria-label="Send message"]',
                urlPattern: 'gemini.google.com'
            },
            'perplexity': {
                name: 'Perplexity',
                icon: '🔮',
                selector: 'textarea[placeholder*="Ask anything"]',
                submitSelector: 'button[aria-label="Submit"]',
                urlPattern: 'perplexity.ai'
            }
        };
        
        this.init();
    }
    
    init() {
        this.broadcastBar = document.getElementById('broadcastBar');
        this.broadcastPrompt = document.getElementById('broadcastPrompt');
        this.aiSelectorBtn = document.getElementById('aiSelectorBtn');
        this.aiSelectorDropdown = document.getElementById('aiSelectorDropdown');
        this.aiCheckboxes = document.getElementById('aiCheckboxes');
        this.selectedAIsCount = document.getElementById('selectedAIsCount');
        this.selectAllBtn = document.getElementById('selectAllAIs');
        this.broadcastSendBtn = document.getElementById('broadcastSendBtn');
        
        this.setupEventListeners();
        this.updateBroadcastButton();
    }
    
    setupEventListeners() {
        // Toggle AI selector dropdown
        this.aiSelectorBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.aiSelectorDropdown.classList.toggle('active');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.aiSelectorBtn?.contains(e.target) && !this.aiSelectorDropdown?.contains(e.target)) {
                this.aiSelectorDropdown?.classList.remove('active');
            }
        });
        
        // Select all AIs
        this.selectAllBtn?.addEventListener('click', () => {
            const checkboxes = this.aiCheckboxes.querySelectorAll('input[type="checkbox"]');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            
            checkboxes.forEach(cb => {
                cb.checked = !allChecked;
                if (!allChecked) {
                    this.selectedAIs.add(cb.value);
                } else {
                    this.selectedAIs.clear();
                }
            });
            
            this.updateSelectedCount();
            this.updateBroadcastButton();
            this.selectAllBtn.textContent = allChecked ? 'Select All' : 'Deselect All';
        });
        
        // Broadcast send button
        this.broadcastSendBtn?.addEventListener('click', () => {
            this.sendBroadcast();
        });
        
        // Enable/disable broadcast button based on prompt
        this.broadcastPrompt?.addEventListener('input', () => {
            this.updateBroadcastButton();
        });
    }
    
    populateAICheckboxes() {
        if (!this.aiCheckboxes) return;
        
        this.aiCheckboxes.innerHTML = '';
        const webviews = document.querySelectorAll('.webview-container webview');
        const availableAIs = new Set();
        
        // Find which AIs are currently loaded
        webviews.forEach(webview => {
            const url = webview.src || webview.getAttribute('src');
            if (!url) return;
            
            Object.entries(this.aiPlatforms).forEach(([key, platform]) => {
                if (url.includes(platform.urlPattern)) {
                    availableAIs.add(key);
                }
            });
        });
        
        // Create checkboxes for available AIs
        availableAIs.forEach(aiKey => {
            const platform = this.aiPlatforms[aiKey];
            const item = document.createElement('div');
            item.className = 'ai-checkbox-item';
            item.innerHTML = `
                <input type="checkbox" id="ai-${aiKey}" value="${aiKey}" ${this.selectedAIs.has(aiKey) ? 'checked' : ''}>
                <label class="ai-checkbox-label" for="ai-${aiKey}">
                    <span class="ai-icon">${platform.icon}</span>
                    <span class="ai-name">${platform.name}</span>
                </label>
            `;
            
            const checkbox = item.querySelector('input');
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.selectedAIs.add(aiKey);
                } else {
                    this.selectedAIs.delete(aiKey);
                }
                this.updateSelectedCount();
                this.updateBroadcastButton();
            });
            
            this.aiCheckboxes.appendChild(item);
        });
        
        this.updateSelectedCount();
    }
    
    updateSelectedCount() {
        if (this.selectedAIsCount) {
            this.selectedAIsCount.textContent = this.selectedAIs.size;
        }
    }
    
    updateBroadcastButton() {
        const hasPrompt = this.broadcastPrompt?.value.trim().length > 0;
        const hasSelection = this.selectedAIs.size > 0;
        
        if (this.broadcastSendBtn) {
            this.broadcastSendBtn.disabled = !hasPrompt || !hasSelection;
        }
    }
    
    async sendBroadcast() {
        const prompt = this.broadcastPrompt?.value.trim();
        if (!prompt || this.selectedAIs.size === 0) {
            console.log('[Broadcast] No prompt or no AIs selected');
            return;
        }
        
        console.log('[Broadcast] Starting broadcast...');
        console.log('[Broadcast] Prompt:', prompt);
        console.log('[Broadcast] Selected AIs:', Array.from(this.selectedAIs));
        
        const webviews = document.querySelectorAll('.webview-container webview');
        console.log('[Broadcast] Found', webviews.length, 'webviews');
        
        let successCount = 0;
        let failCount = 0;
        
        for (const webview of webviews) {
            const url = webview.src || webview.getAttribute('src');
            console.log('[Broadcast] Checking webview with URL:', url);
            
            if (!url) {
                console.log('[Broadcast] Skipping - no URL');
                continue;
            }
            
            // Find which AI platform this webview belongs to
            let platformKey = null;
            for (const [key, platform] of Object.entries(this.aiPlatforms)) {
                if (url.includes(platform.urlPattern) && this.selectedAIs.has(key)) {
                    platformKey = key;
                    console.log('[Broadcast] Matched platform:', platform.name);
                    break;
                }
            }
            
            if (!platformKey) {
                console.log('[Broadcast] No matching platform for this webview');
                continue;
            }
            
            const platform = this.aiPlatforms[platformKey];
            
            try {
                console.log(`[Broadcast] Injecting prompt into ${platform.name}...`);
                // Inject the prompt into the AI platform
                await this.injectPrompt(webview, platform, prompt);
                successCount++;
                console.log(`[Broadcast] ✓ Successfully sent to ${platform.name}`);
            } catch (error) {
                failCount++;
                console.error(`[Broadcast] ✗ Failed to send to ${platform.name}:`, error);
            }
            
            // Add delay between sends
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        console.log(`[Broadcast] Complete: ${successCount} successful, ${failCount} failed`);
        
        // Show result notification
        if (successCount > 0) {
            this.showNotification(`Broadcast sent to ${successCount} AI${successCount > 1 ? 's' : ''}`, 'success');
        }
        if (failCount > 0) {
            this.showNotification(`Failed to send to ${failCount} AI${failCount > 1 ? 's' : ''}`, 'error');
        }
        
        // Clear prompt after successful broadcast
        if (successCount > 0 && this.broadcastPrompt) {
            this.broadcastPrompt.value = '';
            this.updateBroadcastButton();
        }
    }
    
    async injectPrompt(webview, platform, prompt) {
        console.log(`[Broadcast] Injecting into ${platform.name} with selector: ${platform.selector}`);
        
        return new Promise((resolve, reject) => {
            // Escape the prompt for safe injection
            const escapedPrompt = prompt.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$').replace(/'/g, "\\'").replace(/"/g, '\\"');
            
            const script = `
                (function() {
                    console.log('[Injection] Starting injection for ${platform.name}');
                    
                    return new Promise((resolve, reject) => {
                        try {
                            // Find input element
                            console.log('[Injection] Looking for input:', '${platform.selector}');
                            const input = document.querySelector('${platform.selector}');
                            
                            if (!input) {
                                console.error('[Injection] Input field not found');
                                reject('Input field not found');
                                return;
                            }
                            
                            console.log('[Injection] Found input:', input.tagName, input.type || 'contenteditable');
                            
                            // Set the prompt value
                            if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
                                input.value = '${escapedPrompt}';
                                input.focus();
                                input.dispatchEvent(new Event('input', { bubbles: true }));
                                input.dispatchEvent(new Event('change', { bubbles: true }));
                                console.log('[Injection] Set textarea/input value');
                            } else if (input.hasAttribute('contenteditable')) {
                                input.textContent = '${escapedPrompt}';
                                input.focus();
                                input.dispatchEvent(new Event('input', { bubbles: true }));
                                console.log('[Injection] Set contenteditable value');
                            } else {
                                // Try to set value anyway
                                input.value = '${escapedPrompt}';
                                input.focus();
                                input.dispatchEvent(new Event('input', { bubbles: true }));
                                console.log('[Injection] Set generic value');
                            }
                            
                            // Wait a bit for UI to update, then find and click submit button
                            setTimeout(() => {
                                console.log('[Injection] Looking for submit button:', '${platform.submitSelector}');
                                const submitBtn = document.querySelector('${platform.submitSelector}');
                                
                                if (!submitBtn) {
                                    console.warn('[Injection] Submit button not found');
                                    resolve('prompt_set_no_button');
                                    return;
                                }
                                
                                console.log('[Injection] Found submit button, disabled:', submitBtn.disabled);
                                
                                if (!submitBtn.disabled) {
                                    submitBtn.click();
                                    console.log('[Injection] Clicked submit button');
                                    resolve('success');
                                } else {
                                    console.warn('[Injection] Submit button is disabled');
                                    resolve('prompt_set_button_disabled');
                                }
                            }, 500);
                            
                        } catch (error) {
                            console.error('[Injection] Error:', error);
                            reject(error.message);
                        }
                    });
                })();
            `;
            
            try {
                console.log(`[Broadcast] Executing script in ${platform.name} webview...`);
                webview.executeJavaScript(script)
                    .then(result => {
                        console.log(`[Broadcast] Script result for ${platform.name}:`, result);
                        resolve(result);
                    })
                    .catch(error => {
                        console.error(`[Broadcast] Script error for ${platform.name}:`, error);
                        reject(error);
                    });
            } catch (error) {
                console.error(`[Broadcast] executeJavaScript error for ${platform.name}:`, error);
                reject(error);
            }
        });
    }
    
    showNotification(message, type = 'info') {
        console.log(`[Broadcast] ${type.toUpperCase()}: ${message}`);
        // You can enhance this to show visual notifications
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        }
    }
    
    show() {
        if (this.broadcastBar) {
            this.broadcastBar.style.display = 'block';
            this.populateAICheckboxes();
        }
    }
    
    hide() {
        if (this.broadcastBar) {
            this.broadcastBar.style.display = 'none';
        }
    }
    
    toggle() {
        if (this.broadcastBar) {
            if (this.broadcastBar.style.display === 'none') {
                this.show();
            } else {
                this.hide();
            }
        }
    }
}

// Initialize the application
let app;
let broadcastManager;
document.addEventListener('DOMContentLoaded', () => {
    app = new VerifiOneHub();
    broadcastManager = new BroadcastManager();
    
    // Make app and broadcast manager globally available
    window.app = app;
    window.broadcastManager = broadcastManager;
});

// Add custom CSS for additional styling
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .loading-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: var(--text-secondary);
    }
    
    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-top: 3px solid var(--accent-purple);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    .error-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: var(--text-secondary);
        text-align: center;
    }
    
    .error-placeholder svg {
        color: #ef4444;
        margin-bottom: 1rem;
    }
    
    .workspaces-manager, .settings-panel {
        padding: 2rem;
        height: 100%;
        overflow-y: auto;
    }
    
    .workspaces-header, .settings-header {
        margin-bottom: 2rem;
    }
    
    .workspaces-header h2, .settings-header h2 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 0.5rem;
    }
    
    .workspaces-header p, .settings-header p {
        color: var(--text-secondary);
    }
    
    .workspaces-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1.5rem;
    }
    
    .empty-workspaces {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        color: var(--text-secondary);
    }
    
    .empty-workspaces svg {
        margin: 0 auto 1rem;
        opacity: 0.6;
    }
    
    .workspace-card {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 15px;
        padding: 1.5rem;
        transition: all 0.3s ease;
    }
    
    .workspace-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-glass);
    }
    
    .workspace-info h3 {
        color: var(--text-primary);
        font-weight: 600;
        margin-bottom: 0.5rem;
    }
    
    .workspace-info p {
        color: var(--text-secondary);
        font-size: 0.9rem;
        margin-bottom: 1rem;
    }
    
    .workspace-meta {
        font-size: 0.8rem;
        color: var(--text-secondary);
        margin-bottom: 1rem;
    }
    
    .workspace-actions {
        display: flex;
        gap: 0.5rem;
        align-items: center;
    }
    
    .settings-sections {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    
    .settings-section {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 15px;
        padding: 1.5rem;
    }
    
    .settings-section h3 {
        color: var(--text-primary);
        font-weight: 600;
        margin-bottom: 1rem;
    }
    
    .setting-item {
        margin-bottom: 1rem;
    }
    
    .setting-item:last-child {
        margin-bottom: 0;
    }
    
    .setting-item label {
        color: var(--text-primary);
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .setting-item p {
        color: var(--text-secondary);
        font-size: 0.85rem;
        margin-top: 0.25rem;
    }
    
    .setting-item select {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 8px;
        padding: 0.5rem;
        color: var(--text-primary);
        margin-left: 0.5rem;
    }
    
    .setting-item input[type="checkbox"] {
        margin-right: 0.5rem;
    }
`;
document.head.appendChild(additionalStyles);