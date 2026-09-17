/**
 * Recruiter Drawer Component — Document Access Management System (DAMS)
 * Slide-out panel providing architectural walkthrough and security audit comparison.
 */

import { AppState } from '../state.js';

export function initRecruiterDrawer() {
  const backdrop = document.getElementById('recruiter-drawer-backdrop');
  if (!backdrop) return;

  function render() {
    const { isDrawerOpen, activeDrawerTab } = AppState.getState();

    if (!isDrawerOpen) {
      backdrop.classList.remove('open');
      return;
    }

    backdrop.innerHTML = `
      <div class="recruiter-drawer">
        <div class="drawer-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">🛡️</span>
            <div>
              <h3 style="font-family: var(--font-display); font-size: var(--text-md); font-weight: 700;">
                Architecture & Security Tour
              </h3>
              <div style="font-size: 11px; color: var(--text-muted);">
                Portfolio Modernization Breakdown
              </div>
            </div>
          </div>
          <button class="btn-icon-header" id="btn-close-drawer" style="border: none; background: none; cursor: pointer;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="drawer-body">
          <div class="drawer-tab-nav">
            <button class="drawer-tab-btn ${activeDrawerTab === 'overview' ? 'active' : ''}" data-tab="overview">
              System Architecture
            </button>
            <button class="drawer-tab-btn ${activeDrawerTab === 'legacy' ? 'active' : ''}" data-tab="legacy">
              Legacy vs Modern
            </button>
            <button class="drawer-tab-btn ${activeDrawerTab === 'security' ? 'active' : ''}" data-tab="security">
              Security Checklist
            </button>
          </div>

          <div id="drawer-tab-content">
            ${activeDrawerTab === 'overview' ? `
              <div style="display: flex; flex-direction: column; gap: 16px;">
                <div style="background: var(--brand-primary-light); border: 1px solid rgba(79, 70, 229, 0.25); border-radius: var(--radius-md); padding: 14px;">
                  <h4 style="font-size: 13px; font-weight: 700; color: var(--brand-primary); margin-bottom: 6px;">Dual-Adapter Architecture</h4>
                  <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                    Built to allow instant zero-friction demonstration directly on GitHub Pages via a local storage mock engine, while providing a drop-in adapter for a hardened Laravel 11 REST API backend.
                  </p>
                </div>

                <div>
                  <h5 style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">Core Engineering Badges</h5>
                  <div>
                    <span class="tech-tag-badge">Laravel 11</span>
                    <span class="tech-tag-badge">Eloquent ORM</span>
                    <span class="tech-tag-badge">Sanctum Token Auth</span>
                    <span class="tech-tag-badge">3-Tier RBAC</span>
                    <span class="tech-tag-badge">5-Level Clearance</span>
                    <span class="tech-tag-badge">Document Versioning</span>
                    <span class="tech-tag-badge">MIME & SHA-256</span>
                    <span class="tech-tag-badge">Vanilla CSS Tokens</span>
                    <span class="tech-tag-badge">ES Modules (No Bundler)</span>
                  </div>
                </div>

                <div>
                  <h5 style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">Quick Role Testing Guide</h5>
                  <ul style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; padding-left: 18px; display: flex; flex-direction: column; gap: 6px;">
                    <li><strong>Elena Vance (Admin L5):</strong> Can view all documents up to Level 5 Top Secret, access audit logs, and permanently purge trash.</li>
                    <li><strong>Marcus Chen (Operator L4):</strong> Can flag/unflag documents for regulatory review, manage categories, and inspect audit logs.</li>
                    <li><strong>Sophia Reyes (User L2):</strong> Clearance limited to Level 2. Documents above Level 2 are hidden. Can upload and manage personal documents.</li>
                  </ul>
                </div>
              </div>
            ` : activeDrawerTab === 'legacy' ? `
              <div style="display: flex; flex-direction: column; gap: 14px;">
                <div style="border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 12px; background: var(--bg-subtle);">
                  <div style="font-size: 12px; font-weight: 700; color: #ef4444; margin-bottom: 4px;">Legacy School Project Code:</div>
                  <pre style="font-family: var(--font-mono); font-size: 10px; background: var(--surface-card); padding: 8px; border-radius: 4px; overflow-x: auto; color: var(--text-muted);">
$sql = "SELECT * FROM document 
        WHERE UserID = $userId 
        AND AccessLevel <= $level";
$result = mysqli_query($conn, $sql);</pre>
                  <div style="font-size: 12px; font-weight: 700; color: #10b981; margin: 8px 0 4px;">Modernized Architecture:</div>
                  <pre style="font-family: var(--font-mono); font-size: 10px; background: var(--surface-card); padding: 8px; border-radius: 4px; overflow-x: auto; color: #10b981;">
return Document::query()
  ->where('is_deleted', false)
  ->where(function ($query) use ($user) {
      $query->where('clearance_level', '<=', $user->clearance_level)
            ->orWhere('user_id', $user->id);
  })->with(['currentVersion', 'category'])->paginate(15);</pre>
                </div>

                <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                  Notice how legacy procedural string interpolation is replaced by fully parameterized Eloquent ORM queries, eliminating SQL injection while adding eager version loading.
                </div>
              </div>
            ` : `
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-md); background: var(--bg-subtle);">
                  <span style="color: #10b981; font-weight: bold;">[x]</span>
                  <div style="font-size: 12px;"><strong>SQL Injection Immunization:</strong> 100% prepared PDO statements via Eloquent.</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-md); background: var(--bg-subtle);">
                  <span style="color: #10b981; font-weight: bold;">[x]</span>
                  <div style="font-size: 12px;"><strong>RCE Upload Defense:</strong> Ingested files stored outside web root with stripped execution headers.</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-md); background: var(--bg-subtle);">
                  <span style="color: #10b981; font-weight: bold;">[x]</span>
                  <div style="font-size: 12px;"><strong>MIME Verification:</strong> Server-side magic-byte inspection replaces client extension trusting.</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-md); background: var(--bg-subtle);">
                  <span style="color: #10b981; font-weight: bold;">[x]</span>
                  <div style="font-size: 12px;"><strong>Integrity Checksums:</strong> SHA-256 fingerprint computed for every document version.</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-md); background: var(--bg-subtle);">
                  <span style="color: #10b981; font-weight: bold;">[x]</span>
                  <div style="font-size: 12px;"><strong>Audit Trail:</strong> Immutable logging of View, Download, Version Bump, Flag, and Trash actions.</div>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add('open');

    // Close logic
    const close = () => AppState.setState({ isDrawerOpen: false });
    document.getElementById('btn-close-drawer')?.addEventListener('click', close);

    // Tab buttons
    backdrop.querySelectorAll('.drawer-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        AppState.setState({ activeDrawerTab: tab });
      });
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      AppState.setState({ isDrawerOpen: false });
    }
  });

  AppState.subscribe((state, changedKeys) => {
    if (changedKeys.includes('isDrawerOpen') || changedKeys.includes('activeDrawerTab')) {
      render();
    }
  });
}
