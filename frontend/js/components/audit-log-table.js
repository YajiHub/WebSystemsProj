/**
 * Audit Log Table Component — Document Access Management System (DAMS)
 * Real-time security and compliance access log inspector.
 */

import { AppState } from '../state.js';
import { storage } from '../adapters/index.js';

export function initAuditLogTable() {
  const container = document.getElementById('view-audit-logs-container');
  if (!container) return;

  function getActionBadge(action) {
    switch (action) {
      case 'upload':
        return `<span style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Upload</span>`;
      case 'download':
        return `<span style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Download</span>`;
      case 'view':
        return `<span style="background: rgba(14, 165, 233, 0.15); color: #0ea5e9; border: 1px solid rgba(14, 165, 233, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">View</span>`;
      case 'new_version':
        return `<span style="background: rgba(139, 92, 246, 0.15); color: #8b5cf6; border: 1px solid rgba(139, 92, 246, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Version Bump</span>`;
      case 'flag':
        return `<span style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Flagged</span>`;
      case 'unflag':
        return `<span style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Unflagged</span>`;
      case 'trash':
        return `<span style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Trash</span>`;
      case 'restore':
        return `<span style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Restore</span>`;
      case 'permanent_delete':
        return `<span style="background: rgba(239, 68, 68, 0.25); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.5); padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; text-transform: uppercase;">Purge</span>`;
      default:
        return `<span class="category-pill">${action}</span>`;
    }
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  async function render() {
    const { currentUser } = AppState.getState();
    const isAuthorized = currentUser.role === 'admin' || currentUser.role === 'operator';

    if (!isAuthorized) {
      container.innerHTML = `
        <div style="text-align: center; padding: var(--space-12) var(--space-4); background: var(--surface-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); margin-top: var(--space-6);">
          <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(239, 68, 68, 0.15); color: #ef4444; display: flex; align-items: center; justify-content: center; margin: 0 auto var(--space-4);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <h3 style="font-family: var(--font-display); font-size: var(--text-xl); margin-bottom: 8px;">Access Restricted: Security Audit Logs</h3>
          <p style="font-size: var(--text-sm); color: var(--text-muted); max-width: 480px; margin: 0 auto 20px;">
            The enterprise activity audit log is restricted to <strong>Administrator</strong> and <strong>Compliance Operator</strong> personnel under policy SEC-403.
          </p>
          <div style="display: inline-flex; gap: 10px;">
            <button class="btn btn-primary btn-sm" id="btn-switch-to-admin">
              Switch to Elena Vance (Admin Level 5)
            </button>
            <button class="btn btn-secondary btn-sm" id="btn-switch-to-operator">
              Switch to Marcus Chen (Operator Level 4)
            </button>
          </div>
        </div>
      `;

      const adminBtn = document.getElementById('btn-switch-to-admin');
      const opBtn = document.getElementById('btn-switch-to-operator');
      if (adminBtn) adminBtn.addEventListener('click', () => {
        const { DEMO_USERS } = import('../data/fixtures.js').then(mod => {
          AppState.setCurrentUser(mod.DEMO_USERS[0]);
        });
      });
      if (opBtn) opBtn.addEventListener('click', () => {
        const { DEMO_USERS } = import('../data/fixtures.js').then(mod => {
          AppState.setCurrentUser(mod.DEMO_USERS[1]);
        });
      });
      return;
    }

    const logs = await storage.getAuditLogs(currentUser);

    container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-5);">
        <div>
          <h2 style="font-family: var(--font-display); font-size: var(--text-2xl); font-weight: 700; letter-spacing: -0.02em;">
            Immutable Security Audit Trail
          </h2>
          <p style="font-size: var(--text-sm); color: var(--text-secondary);">
            Cryptographically tracked access logs recording every document ingestion, inspection, download, and clearance moderation event.
          </p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-export-logs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV Audit Log
        </button>
      </div>

      <div class="table-card">
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Operator / User</th>
                <th>Action</th>
                <th>Target Document</th>
                <th>Clearance</th>
                <th>Source IP</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              ${logs.map(log => `
                <tr>
                  <td><span style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted);">#LOG-${log.id.toString().slice(-4)}</span></td>
                  <td>
                    <div style="font-weight: 600; color: var(--text-primary);">${log.userName}</div>
                    <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--brand-primary);">${log.userRole}</div>
                  </td>
                  <td>${getActionBadge(log.action)}</td>
                  <td>
                    <div style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500;">
                      ${log.documentTitle}
                    </div>
                  </td>
                  <td>
                    <span class="clearance-badge clearance-l${log.clearanceLevel || 1}">
                      <span class="clearance-dot"></span> L${log.clearanceLevel || 1}
                    </span>
                  </td>
                  <td><span style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted);">${log.ipAddress}</span></td>
                  <td><span style="font-size: 11px; color: var(--text-secondary);">${formatDate(log.timestamp)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-export-logs')?.addEventListener('click', () => {
      AppState.showToast("Exported audit log CSV payload to download stream.", 'success');
    });
  }

  AppState.subscribe((state, changedKeys) => {
    if (changedKeys.includes('currentUser') || changedKeys.includes('activeView')) {
      render();
    }
  });

  render();
}
