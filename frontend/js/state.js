/**
 * Central Reactive State Store — Document Access Management System (DAMS)
 */

import { DEMO_USERS } from './data/fixtures.js';

class StateStore {
  constructor() {
    this.listeners = new Set();
    
    // Load persisted preferences or fallback to defaults
    const savedTheme = localStorage.getItem('dams_theme') || 'dark';
    const savedUserId = parseInt(localStorage.getItem('dams_user_id') || '1', 10);
    const initialUser = DEMO_USERS.find(u => u.id === savedUserId) || DEMO_USERS[0];
    const savedConnectionMode = localStorage.getItem('dams_conn_mode') || 'mock';
    const savedApiUrl = localStorage.getItem('dams_api_url') || 'http://localhost:8000/api/v1';

    this.state = {
      currentUser: initialUser,
      activeView: 'documents', // 'dashboard' | 'documents' | 'flagged' | 'trash' | 'audit-logs'
      viewMode: 'grid', // 'grid' | 'table'
      theme: savedTheme,
      connectionMode: savedConnectionMode,
      apiUrl: savedApiUrl,
      searchQuery: '',
      filterCategory: 'all',
      filterClearance: 'all',
      filterType: 'all',
      activePreviewDoc: null,
      isUploadModalOpen: false,
      isSettingsModalOpen: false,
      isDrawerOpen: false,
      activeDrawerTab: 'overview'
    };

    // Apply initial theme
    document.documentElement.setAttribute('data-theme', this.state.theme);
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(changedKeys = []) {
    this.listeners.forEach(listener => {
      try {
        listener(this.state, changedKeys);
      } catch (err) {
        console.error("State listener error:", err);
      }
    });
  }

  setState(partialState) {
    const changedKeys = Object.keys(partialState);
    this.state = { ...this.state, ...partialState };
    this.notify(changedKeys);
  }

  setCurrentUser(user) {
    localStorage.setItem('dams_user_id', user.id);
    this.setState({ currentUser: user });
    this.showToast(`Switched persona to ${user.name} (${user.role.toUpperCase()} - Level ${user.clearanceLevel})`, 'info');
  }

  setTheme(theme) {
    localStorage.setItem('dams_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    this.setState({ theme });
  }

  toggleTheme() {
    const nextTheme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  setActiveView(view) {
    this.setState({ activeView: view });
  }

  setViewMode(mode) {
    this.setState({ viewMode: mode });
  }

  setFilters(filters) {
    this.setState(filters);
  }

  setConnectionMode(mode, url = null) {
    localStorage.setItem('dams_conn_mode', mode);
    if (url) localStorage.setItem('dams_api_url', url);
    this.setState({
      connectionMode: mode,
      apiUrl: url || this.state.apiUrl
    });
    this.showToast(`Mode updated: ${mode === 'live' ? 'Live Laravel API' : 'Mock Offline Demo'}`, 'info');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} animate-fade-in`;
    toast.innerHTML = `
      <div style="flex: 1;">${message}</div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 200ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3500);
  }
}

export const AppState = new StateStore();
