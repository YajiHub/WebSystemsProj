/**
 * Document Explorer Component — Document Access Management System (DAMS)
 * Handles document grid/table presentation, search filtering, and CRUD action gates.
 */

import { AppState } from '../state.js';
import { storage } from '../adapters/index.js';

export function initDocumentExplorer() {
  const container = document.getElementById('view-documents-container');
  if (!container) return;

  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  async function render() {
    const state = AppState.getState();
    const { currentUser, activeView, viewMode, searchQuery, filterCategory, filterClearance, filterType } = state;

    container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-5);">
        <div>
          <h2 style="font-family: var(--font-display); font-size: var(--text-2xl); font-weight: 700; letter-spacing: -0.02em;">
            ${activeView === 'trash' ? 'Disposal & Trash Archive' : activeView === 'flagged' ? 'Compliance Review Queue' : 'Secure Document Repository'}
          </h2>
          <p style="font-size: var(--text-sm); color: var(--text-secondary);">
            ${activeView === 'trash' 
              ? 'Soft-deleted documents eligible for restoration or administrator purge.' 
              : activeView === 'flagged' 
              ? 'Documents flagged by compliance audit for regulatory inspection.' 
              : `Enforcing clearance-gated access for ${currentUser.name} (Clearance Level ${currentUser.clearanceLevel}).`}
          </p>
        </div>
        ${activeView !== 'trash' ? `
          <button class="btn btn-primary" id="open-upload-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Upload Document
          </button>
        ` : ''}
      </div>

      <!-- Stats Overview -->
      <div class="stats-grid" id="stats-grid-container">
        <div class="stat-card skeleton" style="height: 100px;"></div>
        <div class="stat-card skeleton" style="height: 100px;"></div>
        <div class="stat-card skeleton" style="height: 100px;"></div>
        <div class="stat-card skeleton" style="height: 100px;"></div>
      </div>

      <!-- Toolbar -->
      <div class="toolbar-wrap">
        <div class="toolbar-filters">
          <select class="filter-select" id="filter-category-select">
            <option value="all">All Categories</option>
            <option value="1">Governance & Policies</option>
            <option value="2">Financial & Audit</option>
            <option value="3">Cybersecurity & Architecture</option>
            <option value="4">Legal Contracts</option>
            <option value="5">Engineering Blueprints</option>
          </select>

          <select class="filter-select" id="filter-clearance-select">
            <option value="all">All Clearance Levels</option>
            <option value="1">Level 1 - Public</option>
            <option value="2">Level 2 - Internal</option>
            <option value="3">Level 3 - Confidential</option>
            <option value="4">Level 4 - Restricted</option>
            <option value="5">Level 5 - Top Secret</option>
          </select>

          <select class="filter-select" id="filter-type-select">
            <option value="all">All Formats</option>
            <option value="pdf">PDF Documents</option>
            <option value="png">PNG Images</option>
            <option value="jpg">JPG Images</option>
          </select>
        </div>

        <div class="view-toggle-wrap">
          <button class="view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}" id="btn-toggle-grid" title="Grid View">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          </button>
          <button class="view-toggle-btn ${viewMode === 'table' ? 'active' : ''}" id="btn-toggle-table" title="Table View">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </button>
        </div>
      </div>

      <!-- Document List Container -->
      <div id="docs-content-area">
        <div class="documents-grid">
          <div class="doc-card skeleton" style="height: 220px;"></div>
          <div class="doc-card skeleton" style="height: 220px;"></div>
          <div class="doc-card skeleton" style="height: 220px;"></div>
        </div>
      </div>
    `;

    // Bind Upload Button
    const uploadBtn = document.getElementById('open-upload-btn');
    if (uploadBtn) {
      uploadBtn.addEventListener('click', () => {
        AppState.setState({ isUploadModalOpen: true });
      });
    }

    // Bind Filter Selects
    const catSelect = document.getElementById('filter-category-select');
    const clrSelect = document.getElementById('filter-clearance-select');
    const typeSelect = document.getElementById('filter-type-select');

    catSelect.value = filterCategory;
    clrSelect.value = filterClearance;
    typeSelect.value = filterType;

    catSelect.addEventListener('change', (e) => AppState.setFilters({ filterCategory: e.target.value }));
    clrSelect.addEventListener('change', (e) => AppState.setFilters({ filterClearance: e.target.value }));
    typeSelect.addEventListener('change', (e) => AppState.setFilters({ filterType: e.target.value }));

    // Bind View Mode Buttons
    document.getElementById('btn-toggle-grid').addEventListener('click', () => AppState.setViewMode('grid'));
    document.getElementById('btn-toggle-table').addEventListener('click', () => AppState.setViewMode('table'));

    // Fetch Stats asynchronously
    storage.getStats(currentUser).then(stats => {
      const statsContainer = document.getElementById('stats-grid-container');
      if (!statsContainer) return;
      statsContainer.innerHTML = `
        <div class="stat-card">
          <div class="stat-content">
            <h3>Accessible Documents</h3>
            <div class="stat-number">${stats.totalDocuments}</div>
            <div class="stat-desc">Filtered by Level ${currentUser.clearanceLevel} clearance</div>
          </div>
          <div class="stat-icon-wrap stat-blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3>Storage Footprint</h3>
            <div class="stat-number">${formatBytes(stats.storageUsed)}</div>
            <div class="stat-desc">Encrypted private disk volume</div>
          </div>
          <div class="stat-icon-wrap stat-green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3>Compliance Queue</h3>
            <div class="stat-number">${stats.flaggedCount}</div>
            <div class="stat-desc">Flagged for policy review</div>
          </div>
          <div class="stat-icon-wrap stat-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3>Security Clearance</h3>
            <div class="stat-number">Level ${currentUser.clearanceLevel}</div>
            <div class="stat-desc">${currentUser.title}</div>
          </div>
          <div class="stat-icon-wrap stat-purple">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>
      `;
    });

    // Fetch Documents asynchronously
    const docs = await storage.getDocuments(currentUser, {
      view: activeView,
      query: searchQuery,
      category: filterCategory,
      clearance: filterClearance,
      type: filterType
    });

    const docsArea = document.getElementById('docs-content-area');
    if (!docsArea) return;

    if (docs.length === 0) {
      docsArea.innerHTML = `
        <div style="text-align: center; padding: var(--space-12) var(--space-4); background: var(--surface-card); border: 1px dashed var(--border-strong); border-radius: var(--radius-xl);">
          <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--bg-subtle); display: flex; align-items: center; justify-content: center; margin: 0 auto var(--space-4); color: var(--text-muted);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <h3 style="font-family: var(--font-display); font-size: var(--text-lg); margin-bottom: var(--space-2);">No documents match your clearance or filters</h3>
          <p style="font-size: var(--text-sm); color: var(--text-muted); max-width: 440px; margin: 0 auto var(--space-5);">
            Try clearing active filters, switching to an Administrator persona (Level 5) in the top right, or uploading a new document.
          </p>
        </div>
      `;
      return;
    }

    if (viewMode === 'grid') {
      docsArea.innerHTML = `
        <div class="documents-grid">
          ${docs.map(doc => `
            <div class="doc-card animate-fade-in" data-doc-id="${doc.id}">
              <div class="doc-card-top">
                <div class="clearance-badge clearance-l${doc.clearanceLevel}">
                  <span class="clearance-dot pulse-dot"></span>
                  L${doc.clearanceLevel} Clearance
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span class="format-tag format-${doc.fileType}">${doc.fileType}</span>
                  <span class="doc-version-badge">v${doc.currentVersion}</span>
                </div>
              </div>

              <h3 class="doc-title">${doc.title}</h3>
              <p class="doc-desc">${doc.description || 'No description provided.'}</p>

              ${doc.isFlagged ? `
                <div style="background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: var(--radius-sm); padding: 6px 10px; font-size: 11px; color: #f59e0b; margin-bottom: var(--space-3); line-height: 1.3;">
                  ⚠️ <strong>Flagged:</strong> ${doc.flagReason}
                </div>
              ` : ''}

              <div class="doc-card-meta">
                <span>By ${doc.authorName}</span>
                <span>${formatDate(doc.createdAt)}</span>
              </div>

              <div class="doc-card-actions">
                <button class="btn btn-secondary btn-sm btn-doc-preview" data-id="${doc.id}" style="flex: 1;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  Inspect
                </button>
                <button class="btn btn-primary btn-sm btn-doc-download" data-id="${doc.id}" title="Download with original filename">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </button>
                ${activeView === 'trash' ? `
                  <button class="btn btn-secondary btn-sm btn-doc-restore" data-id="${doc.id}" title="Restore Document">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
                  </button>
                  ${currentUser.role === 'admin' ? `
                    <button class="btn btn-danger btn-sm btn-doc-purge" data-id="${doc.id}" title="Permanent Purge">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  ` : ''}
                ` : `
                  <button class="btn btn-ghost btn-sm btn-doc-trash" data-id="${doc.id}" title="Move to Trash">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      docsArea.innerHTML = `
        <div class="table-card">
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Clearance</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Version</th>
                  <th>Author</th>
                  <th>Date</th>
                  <th style="text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${docs.map(doc => `
                  <tr data-doc-id="${doc.id}">
                    <td>
                      <span class="clearance-badge clearance-l${doc.clearanceLevel}">
                        <span class="clearance-dot"></span> L${doc.clearanceLevel}
                      </span>
                    </td>
                    <td>
                      <div style="font-weight: 600; color: var(--text-primary);">${doc.title}</div>
                      <div style="font-size: 11px; color: var(--text-muted);">${formatBytes(doc.versions[0]?.fileSize || 0)} • ${doc.fileType.toUpperCase()}</div>
                    </td>
                    <td><span class="category-pill">${doc.categoryId === 1 ? 'Governance' : doc.categoryId === 2 ? 'Financial' : doc.categoryId === 3 ? 'Security' : doc.categoryId === 4 ? 'Legal' : 'Engineering'}</span></td>
                    <td><span class="doc-version-badge">v${doc.currentVersion}</span></td>
                    <td>${doc.authorName}</td>
                    <td>${formatDate(doc.createdAt)}</td>
                    <td style="text-align: right;">
                      <div style="display: inline-flex; gap: 6px;">
                        <button class="btn btn-secondary btn-sm btn-doc-preview" data-id="${doc.id}">Inspect</button>
                        <button class="btn btn-primary btn-sm btn-doc-download" data-id="${doc.id}">Download</button>
                        ${activeView === 'trash' ? `
                          <button class="btn btn-secondary btn-sm btn-doc-restore" data-id="${doc.id}">Restore</button>
                          ${currentUser.role === 'admin' ? `<button class="btn btn-danger btn-sm btn-doc-purge" data-id="${doc.id}">Purge</button>` : ''}
                        ` : `
                          <button class="btn btn-ghost btn-sm btn-doc-trash" data-id="${doc.id}">Trash</button>
                        `}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // Attach Event Listeners to Action Buttons
    docsArea.querySelectorAll('.btn-doc-preview').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        try {
          const doc = await storage.getDocumentById(id, currentUser);
          AppState.setState({ activePreviewDoc: doc });
        } catch (err) {
          AppState.showToast(err.message, 'error');
        }
      });
    });

    docsArea.querySelectorAll('.btn-doc-download').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        try {
          const doc = await storage.getDocumentById(id, currentUser);
          const activeVer = doc.versions[0];
          AppState.showToast(`Downloading secure file: ${activeVer.fileName} (${formatBytes(activeVer.fileSize)})`, 'success');
        } catch (err) {
          AppState.showToast(err.message, 'error');
        }
      });
    });

    docsArea.querySelectorAll('.btn-doc-trash').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm("Move this document to the disposal trash archive?")) {
          await storage.trashDocument(id, currentUser);
          AppState.showToast("Document moved to trash archive.", 'info');
          render();
        }
      });
    });

    docsArea.querySelectorAll('.btn-doc-restore').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        await storage.restoreDocument(id, currentUser);
        AppState.showToast("Document successfully restored.", 'success');
        render();
      });
    });

    docsArea.querySelectorAll('.btn-doc-purge').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm("Permanently purge document? This action is irreversible.")) {
          try {
            await storage.purgeDocument(id, currentUser);
            AppState.showToast("Document permanently purged from disk.", 'success');
            render();
          } catch (err) {
            AppState.showToast(err.message, 'error');
          }
        }
      });
    });
  }

  // Subscribe to state changes
  AppState.subscribe((state, changedKeys) => {
    const relevant = ['currentUser', 'activeView', 'viewMode', 'searchQuery', 'filterCategory', 'filterClearance', 'filterType'];
    if (changedKeys.some(k => relevant.includes(k))) {
      render();
    }
  });

  render();
}
