/**
 * Document Preview & Version Inspector Modal — Document Access Management System (DAMS)
 * Displays in-browser document preview, cryptographic hashes, and version timelines.
 */

import { AppState } from '../state.js';
import { storage } from '../adapters/index.js';

export function initPreviewModal() {
  const modalBackdrop = document.getElementById('preview-modal-backdrop');
  if (!modalBackdrop) return;

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function render(doc) {
    if (!doc) {
      modalBackdrop.classList.remove('open');
      return;
    }

    const { currentUser } = AppState.getState();
    const activeVersion = doc.versions[0];
    const canModerate = currentUser.role === 'admin' || currentUser.role === 'operator';

    modalBackdrop.innerHTML = `
      <div class="modal-content" style="max-width: 1040px; height: 85vh;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span class="clearance-badge clearance-l${doc.clearanceLevel}">
              <span class="clearance-dot"></span> L${doc.clearanceLevel} Clearance
            </span>
            <h3 style="font-size: var(--text-md);">${doc.title}</h3>
          </div>
          <button class="btn-icon-header" id="btn-close-preview" style="border: none; background: none; cursor: pointer;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="modal-body" style="padding: 0; display: flex; flex-direction: row; height: calc(100% - 130px); overflow: hidden;">
          <!-- Left: Preview Canvas -->
          <div style="flex: 1.2; background: var(--bg-app); border-right: 1px solid var(--border-subtle); display: flex; flex-direction: column; overflow: hidden;">
            <div style="padding: 10px 16px; background: var(--surface-card); border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text-muted);">
              <span>Viewing Version ${activeVersion.versionNumber} (${activeVersion.fileName})</span>
              <span class="format-tag format-${doc.fileType}">${doc.fileType.toUpperCase()}</span>
            </div>
            <div style="flex: 1; padding: 20px; overflow-y: auto; display: flex; align-items: center; justify-content: center;">
              ${doc.fileType === 'pdf' ? `
                <div style="width: 100%; height: 100%; min-height: 400px; background: var(--surface-card); border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 30px; text-align: center;">
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="1.5" style="margin-bottom: 16px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                  <h4 style="font-family: var(--font-display); font-size: 16px; margin-bottom: 8px;">PDF Document Security Sandbox</h4>
                  <p style="font-size: 12px; color: var(--text-muted); max-width: 360px; margin-bottom: 20px;">
                    Simulated sandboxed preview for <strong>${activeVersion.fileName}</strong> (${formatBytes(activeVersion.fileSize)}). File stream verified against zero-trust policy.
                  </p>
                  <a href="${activeVersion.previewUrl}" target="_blank" class="btn btn-secondary btn-sm">Open Native Reader Preview</a>
                </div>
              ` : `
                <div style="text-align: center;">
                  <img src="${activeVersion.previewUrl}" alt="${doc.title}" style="max-width: 100%; max-height: 380px; border-radius: var(--radius-md); box-shadow: var(--shadow-md); border: 1px solid var(--border-subtle); object-fit: cover;">
                  <div style="font-size: 11px; color: var(--text-muted); margin-top: 8px;">Rendered sample image asset</div>
                </div>
              `}
            </div>
          </div>

          <!-- Right: Metadata & Version History Timeline -->
          <div style="flex: 1; display: flex; flex-direction: column; background: var(--surface-card); overflow-y: auto;">
            <!-- Document Details Card -->
            <div style="padding: 20px; border-bottom: 1px solid var(--border-subtle);">
              <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 6px;">
                Document Metadata
              </div>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.4; margin-bottom: 16px;">
                ${doc.description || 'No description provided.'}
              </p>

              ${doc.isFlagged ? `
                <div style="background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); border-radius: var(--radius-md); padding: 12px; margin-bottom: 16px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 11px; font-weight: 700; color: #f59e0b; text-transform: uppercase;">Compliance Flag Active</span>
                    ${canModerate ? `<button class="btn btn-ghost btn-sm" id="btn-unflag-doc" style="font-size: 10px; padding: 2px 6px;">Clear Flag</button>` : ''}
                  </div>
                  <div style="font-size: 12px; color: var(--text-primary);">${doc.flagReason}</div>
                </div>
              ` : canModerate ? `
                <div style="margin-bottom: 16px;">
                  <button class="btn btn-secondary btn-sm" id="btn-flag-prompt" style="font-size: 11px;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                    Flag For Regulatory Review
                  </button>
                </div>
              ` : ''}

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 11px; color: var(--text-muted);">
                <div><strong>Category:</strong> ID #${doc.categoryId}</div>
                <div><strong>Clearance:</strong> Level ${doc.clearanceLevel}</div>
                <div><strong>Author:</strong> ${doc.authorName}</div>
                <div><strong>Created:</strong> ${formatDate(doc.createdAt)}</div>
              </div>
            </div>

            <!-- Version Timeline -->
            <div style="padding: 20px; flex: 1;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em;">
                  Version History (${doc.versions.length})
                </div>
                <button class="btn btn-primary btn-sm" id="btn-upload-new-version" style="font-size: 11px; padding: 4px 8px;">
                  + Bump Version
                </button>
              </div>

              <div style="display: flex; flex-direction: column; gap: 14px; position: relative; padding-left: 20px; border-left: 2px solid var(--border-subtle);">
                ${doc.versions.map((ver, idx) => `
                  <div style="position: relative;">
                    <div style="position: absolute; left: -27px; top: 2px; width: 12px; height: 12px; border-radius: 50%; background: ${idx === 0 ? 'var(--brand-primary)' : 'var(--border-strong)'}; border: 2px solid var(--surface-card);"></div>
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px;">
                      <span style="font-size: 12px; font-weight: 700; color: var(--text-primary);">
                        v${ver.versionNumber} — ${ver.fileName}
                        ${idx === 0 ? '<span style="font-size: 10px; padding: 1px 6px; background: var(--brand-primary-light); color: var(--brand-primary); border-radius: 4px; margin-left: 6px;">CURRENT</span>' : ''}
                      </span>
                      <span style="font-size: 11px; color: var(--text-muted);">${formatBytes(ver.fileSize)}</span>
                    </div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 4px;">
                      "${ver.changelog}"
                    </div>
                    <div style="font-size: 10px; color: var(--text-muted); font-family: var(--font-mono); margin-bottom: 4px; word-break: break-all;">
                      SHA256: ${ver.sha256}
                    </div>
                    <div style="font-size: 10px; color: var(--text-muted);">
                      By ${ver.uploadedBy} • ${formatDate(ver.createdAt)}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" id="btn-footer-close">Close</button>
          <button class="btn btn-primary" id="btn-modal-download">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download Clean Copy (${activeVersion.fileName})
          </button>
        </div>
      </div>
    `;

    modalBackdrop.classList.add('open');

    // Bind Close
    const close = () => AppState.setState({ activePreviewDoc: null });
    document.getElementById('btn-close-preview').addEventListener('click', close);
    document.getElementById('btn-footer-close').addEventListener('click', close);

    // Bind Download
    document.getElementById('btn-modal-download').addEventListener('click', () => {
      AppState.showToast(`Streaming secure download: ${activeVersion.fileName}`, 'success');
    });

    // Bind Flag / Unflag
    const unflagBtn = document.getElementById('btn-unflag-doc');
    if (unflagBtn) {
      unflagBtn.addEventListener('click', async () => {
        const updated = await storage.unflagDocument(doc.id, currentUser);
        AppState.showToast("Compliance flag cleared.", 'success');
        AppState.setState({ activePreviewDoc: updated });
      });
    }

    const flagBtn = document.getElementById('btn-flag-prompt');
    if (flagBtn) {
      flagBtn.addEventListener('click', async () => {
        const reason = prompt("Enter regulatory or audit reason for flagging this document:", "Suspicious version diff / pending review.");
        if (reason) {
          const updated = await storage.flagDocument(doc.id, reason, currentUser);
          AppState.showToast("Document flagged for compliance inspection.", 'warning');
          AppState.setState({ activePreviewDoc: updated });
        }
      });
    }

    // Bind Bump Version
    document.getElementById('btn-upload-new-version').addEventListener('click', async () => {
      const changelog = prompt(`Enter changelog notes for Version ${doc.versions.length + 1}:`, "Updated compliance clauses and amended signatures.");
      if (changelog) {
        const nextVer = doc.versions.length + 1;
        const updated = await storage.createVersion(doc.id, {
          fileName: `${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}_v${nextVer}.${doc.fileType}`,
          fileSize: activeVersion.fileSize + Math.floor(Math.random() * 50000),
          mimeType: activeVersion.mimeType,
          changelog: changelog
        }, currentUser);
        AppState.showToast(`Version ${nextVer} successfully published!`, 'success');
        AppState.setState({ activePreviewDoc: updated });
      }
    });
  }

  // Close when clicking outside modal-content
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      AppState.setState({ activePreviewDoc: null });
    }
  });

  AppState.subscribe((state, changedKeys) => {
    if (changedKeys.includes('activePreviewDoc')) {
      render(state.activePreviewDoc);
    }
  });
}
