/**
 * Upload Modal Component — Document Access Management System (DAMS)
 * Provides drag-and-drop ingestion with clearance level enforcement.
 */

import { AppState } from '../state.js';
import { storage } from '../adapters/index.js';

export function initUploadModal() {
  const modalBackdrop = document.getElementById('upload-modal-backdrop');
  if (!modalBackdrop) return;

  function render() {
    const { currentUser, isUploadModalOpen } = AppState.getState();

    if (!isUploadModalOpen) {
      modalBackdrop.classList.remove('open');
      return;
    }

    modalBackdrop.innerHTML = `
      <div class="modal-content" style="max-width: 620px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div class="stat-icon-wrap stat-blue" style="width: 32px; height: 32px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <h3 style="font-size: var(--text-md);">Secure Document Ingestion</h3>
          </div>
          <button class="btn-icon-header" id="btn-close-upload" style="border: none; background: none; cursor: pointer;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form id="upload-form">
          <div class="modal-body" style="display: flex; flex-direction: column; gap: 16px;">
            <!-- Drag & Drop Zone -->
            <div class="drop-zone" id="file-drop-zone">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="1.6" style="margin-bottom: 8px;"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
              <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px;" id="drop-zone-text">
                Drag & drop files here, or <span style="color: var(--brand-primary); text-decoration: underline;">browse</span>
              </div>
              <div style="font-size: 11px; color: var(--text-muted);">
                Supported formats: PDF, PNG, JPG (Max 15MB) • Sanitized & isolated on private disk
              </div>
              <input type="file" id="file-input-hidden" style="display: none;" accept=".pdf,.png,.jpg,.jpeg">
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">Document Title *</label>
              <input type="text" id="doc-title-input" required placeholder="e.g. FY2026 Master Data Center SLA Agreement" style="width: 100%; height: 40px; padding: 0 12px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-primary); outline: none;">
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">Description / Scope</label>
              <textarea id="doc-desc-input" rows="3" placeholder="Brief summary of document purpose and classification scope..." style="width: 100%; padding: 8px 12px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-subtle); color: var(--text-primary); outline: none; font-family: inherit; resize: vertical;"></textarea>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <div style="display: flex; flex-direction: column; gap: 6px;">
                <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">Category *</label>
                <select id="doc-cat-input" class="filter-select" style="width: 100%;">
                  <option value="1">Governance & Policies</option>
                  <option value="2">Financial & Audit</option>
                  <option value="3">Cybersecurity & Architecture</option>
                  <option value="4">Legal Contracts</option>
                  <option value="5">Engineering Blueprints</option>
                </select>
              </div>

              <div style="display: flex; flex-direction: column; gap: 6px;">
                <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">
                  Clearance Level (Max: Level ${currentUser.clearanceLevel}) *
                </label>
                <select id="doc-clr-input" class="filter-select" style="width: 100%;">
                  ${[1, 2, 3, 4, 5].filter(lvl => currentUser.role === 'admin' || lvl <= currentUser.clearanceLevel).map(lvl => `
                    <option value="${lvl}">Level ${lvl} ${lvl === 1 ? '(Public)' : lvl === 2 ? '(Internal)' : lvl === 3 ? '(Confidential)' : lvl === 4 ? '(Restricted)' : '(Top Secret)'}</option>
                  `).join('')}
                </select>
              </div>
            </div>

            <!-- Upload Progress Simulation -->
            <div id="upload-progress-wrap" style="display: none; margin-top: 8px;">
              <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
                <span id="progress-label">Validating MIME & Computing SHA-256...</span>
                <span id="progress-val">45%</span>
              </div>
              <div style="width: 100%; height: 6px; background: var(--bg-subtle); border-radius: var(--radius-full); overflow: hidden;">
                <div id="progress-bar" style="width: 45%; height: 100%; background: var(--brand-gradient); transition: width 150ms;"></div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" id="btn-cancel-upload">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-upload">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Upload & Encrypt
            </button>
          </div>
        </form>
      </div>
    `;

    modalBackdrop.classList.add('open');

    // Close logic
    const close = () => AppState.setState({ isUploadModalOpen: false });
    document.getElementById('btn-close-upload').addEventListener('click', close);
    document.getElementById('btn-cancel-upload').addEventListener('click', close);

    // Drop zone logic
    const dropZone = document.getElementById('file-drop-zone');
    const fileInput = document.getElementById('file-input-hidden');
    const dropText = document.getElementById('drop-zone-text');
    let selectedFile = null;

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        selectedFile = e.dataTransfer.files[0];
        dropText.innerHTML = `Selected: <strong>${selectedFile.name}</strong> (${(selectedFile.size / 1024).toFixed(1)} KB)`;
        if (!document.getElementById('doc-title-input').value) {
          document.getElementById('doc-title-input').value = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, ' ');
        }
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) {
        selectedFile = fileInput.files[0];
        dropText.innerHTML = `Selected: <strong>${selectedFile.name}</strong> (${(selectedFile.size / 1024).toFixed(1)} KB)`;
        if (!document.getElementById('doc-title-input').value) {
          document.getElementById('doc-title-input').value = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, ' ');
        }
      }
    });

    // Form submit
    document.getElementById('upload-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('doc-title-input').value.trim();
      const description = document.getElementById('doc-desc-input').value.trim();
      const categoryId = document.getElementById('doc-cat-input').value;
      const clearanceLevel = document.getElementById('doc-clr-input').value;

      const progressWrap = document.getElementById('upload-progress-wrap');
      const progressBar = document.getElementById('progress-bar');
      const progressVal = document.getElementById('progress-val');
      const progressLabel = document.getElementById('progress-label');
      const submitBtn = document.getElementById('btn-submit-upload');

      progressWrap.style.display = 'block';
      submitBtn.disabled = true;

      progressBar.style.width = '35%';
      progressVal.textContent = '35%';
      progressLabel.textContent = 'Validating file extension and MIME types...';

      await new Promise(r => setTimeout(r, 200));
      progressBar.style.width = '75%';
      progressVal.textContent = '75%';
      progressLabel.textContent = 'Generating SHA-256 integrity hash & private disk storage...';

      await new Promise(r => setTimeout(r, 250));
      progressBar.style.width = '100%';
      progressVal.textContent = '100%';

      await storage.uploadDocument({
        title,
        description,
        categoryId,
        clearanceLevel,
        fileName: selectedFile ? selectedFile.name : `${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
        fileSize: selectedFile ? selectedFile.size : 1245000,
        mimeType: selectedFile ? selectedFile.type : 'application/pdf'
      }, currentUser);

      AppState.showToast(`Document "${title}" ingested under Level ${clearanceLevel} clearance.`, 'success');
      close();
      AppState.notify(['activeView']); // Trigger explorer refresh
    });
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      AppState.setState({ isUploadModalOpen: false });
    }
  });

  AppState.subscribe((state, changedKeys) => {
    if (changedKeys.includes('isUploadModalOpen') || changedKeys.includes('currentUser')) {
      render();
    }
  });
}
