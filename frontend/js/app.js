/**
 * Application Entry & Router — Document Access Management System (DAMS)
 * Initializes reactive components and manages top-level layout interactions.
 */

import { AppState } from './state.js';
import { initRoleSwitcher } from './components/role-switcher.js';
import { initDocumentExplorer } from './components/document-explorer.js';
import { initPreviewModal } from './components/preview-modal.js';
import { initUploadModal } from './components/upload-modal.js';
import { initAuditLogTable } from './components/audit-log-table.js';
import { initRecruiterDrawer } from './components/recruiter-drawer.js';
import { storage } from './adapters/index.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Subcomponents
  initRoleSwitcher();
  initDocumentExplorer();
  initPreviewModal();
  initUploadModal();
  initAuditLogTable();
  initRecruiterDrawer();

  // 2. Bind Sidebar Navigation
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      if (view) {
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        AppState.setActiveView(view);

        // Switch main view containers
        const docContainer = document.getElementById('view-documents-container');
        const logContainer = document.getElementById('view-audit-logs-container');
        if (view === 'audit-logs') {
          docContainer.style.display = 'none';
          logContainer.style.display = 'block';
        } else {
          docContainer.style.display = 'block';
          logContainer.style.display = 'none';
        }

        // Close mobile sidebar if open
        document.querySelector('.app-sidebar')?.classList.remove('open');
      }
    });
  });

  // 3. Bind Global Search with Debounce
  const searchInput = document.getElementById('global-search-input');
  let debounceTimeout;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        AppState.setFilters({ searchQuery: e.target.value.trim() });
      }, 150);
    });
  }

  // 4. Bind Theme Toggle
  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      AppState.toggleTheme();
    });
  }

  // 5. Bind Recruiter Tour Button
  const tourBtn = document.getElementById('btn-architecture-tour');
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      AppState.setState({ isDrawerOpen: true, activeDrawerTab: 'overview' });
    });
  }

  // 6. Bind Connection Mode Badge
  const connBadge = document.getElementById('connection-mode-badge');
  if (connBadge) {
    connBadge.addEventListener('click', () => {
      const { connectionMode, apiUrl } = AppState.getState();
      const nextMode = connectionMode === 'mock' ? 'live' : 'mock';
      const promptUrl = nextMode === 'live' 
        ? prompt("Enter your Laravel REST API base URL:", apiUrl) 
        : null;

      if (nextMode === 'live' && !promptUrl) return; // cancelled
      AppState.setConnectionMode(nextMode, promptUrl);
    });
  }

  // 7. Bind Reset Demo Data Button
  const resetBtn = document.getElementById('btn-reset-demo-data');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm("Reset all documents, versions, and audit logs to original demo fixtures?")) {
        storage.resetToDefaults();
        AppState.showToast("Demo fixtures restored to clean state.", 'info');
        AppState.notify(['activeView', 'currentUser']);
      }
    });
  }

  // 8. Mobile Sidebar Toggle
  const mobileToggle = document.getElementById('mobile-sidebar-toggle');
  const sidebar = document.querySelector('.app-sidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  // Initial welcome toast
  setTimeout(() => {
    AppState.showToast("DAMS Portfolio Showcase initialized in Mock Demo Mode. Use top-right switcher to test roles.", 'info');
  }, 400);
});
