/**
 * Mock Storage Adapter — Document Access Management System (DAMS)
 * Implements client-side database emulation via localStorage for GitHub Pages.
 */

import { DEMO_DOCUMENTS, DEMO_LOGS, DEMO_CATEGORIES } from '../data/fixtures.js';

const STORAGE_DOCS_KEY = 'dams_mock_documents_v1';
const STORAGE_LOGS_KEY = 'dams_mock_logs_v1';
const STORAGE_CATEGORIES_KEY = 'dams_mock_categories_v1';

class MockStorageAdapter {
  constructor() {
    this._initStorage();
  }

  _initStorage() {
    if (!localStorage.getItem(STORAGE_DOCS_KEY)) {
      localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(DEMO_DOCUMENTS));
    }
    if (!localStorage.getItem(STORAGE_LOGS_KEY)) {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(DEMO_LOGS));
    }
    if (!localStorage.getItem(STORAGE_CATEGORIES_KEY)) {
      localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(DEMO_CATEGORIES));
    }
  }

  _getDocs() {
    return JSON.parse(localStorage.getItem(STORAGE_DOCS_KEY) || '[]');
  }

  _saveDocs(docs) {
    localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(docs));
  }

  _getLogs() {
    return JSON.parse(localStorage.getItem(STORAGE_LOGS_KEY) || '[]');
  }

  _saveLogs(logs) {
    localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs));
  }

  _logAction(user, action, docTitle, docId, clearanceLevel) {
    const logs = this._getLogs();
    const newLog = {
      id: Date.now(),
      userName: user.name,
      userRole: user.role,
      action: action,
      documentTitle: docTitle,
      documentId: docId,
      clearanceLevel: clearanceLevel,
      ipAddress: "127.0.0.1 (Client Demo)",
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog);
    this._saveLogs(logs.slice(0, 100)); // retain last 100
  }

  // Simulated latency
  async _delay(ms = 120) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getCategories() {
    await this._delay(50);
    return JSON.parse(localStorage.getItem(STORAGE_CATEGORIES_KEY) || '[]');
  }

  async getDocuments(user, filters = {}) {
    await this._delay();
    const allDocs = this._getDocs();

    return allDocs.filter(doc => {
      // 1. View / Status Filter
      if (filters.view === 'trash') {
        if (!doc.isDeleted) return false;
      } else if (filters.view === 'flagged') {
        if (!doc.isFlagged || doc.isDeleted) return false;
      } else {
        if (doc.isDeleted) return false;
      }

      // 2. Clearance Gate & RBAC
      // Admin sees all. Others see if doc.clearanceLevel <= user.clearanceLevel OR user owns it
      const hasClearance = (user.role === 'admin') || 
                           (doc.clearanceLevel <= user.clearanceLevel) || 
                           (doc.userId === user.id);
      if (!hasClearance) return false;

      // 3. Search query filter
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const matchTitle = doc.title.toLowerCase().includes(q);
        const matchDesc = (doc.description || '').toLowerCase().includes(q);
        const matchAuthor = (doc.authorName || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchAuthor) return false;
      }

      // 4. Category filter
      if (filters.category && filters.category !== 'all') {
        if (doc.categoryId !== parseInt(filters.category, 10)) return false;
      }

      // 5. Clearance level filter
      if (filters.clearance && filters.clearance !== 'all') {
        if (doc.clearanceLevel !== parseInt(filters.clearance, 10)) return false;
      }

      // 6. File type filter
      if (filters.type && filters.type !== 'all') {
        if (doc.fileType !== filters.type) return false;
      }

      return true;
    });
  }

  async getDocumentById(id, user) {
    await this._delay(80);
    const doc = this._getDocs().find(d => d.id === parseInt(id, 10));
    if (!doc) throw new Error("Document not found.");

    const hasClearance = (user.role === 'admin') || 
                         (doc.clearanceLevel <= user.clearanceLevel) || 
                         (doc.userId === user.id);
    if (!hasClearance) throw new Error("Access Denied: Clearance level insufficient.");

    this._logAction(user, 'view', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async uploadDocument(data, user) {
    await this._delay(250);
    const docs = this._getDocs();
    const docId = Date.now();

    const newVersion = {
      versionNumber: 1,
      fileName: data.fileName || "Uploaded_Document.pdf",
      fileSize: data.fileSize || 1048576,
      mimeType: data.mimeType || "application/pdf",
      sha256: Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
      changelog: data.changelog || "Initial upload version.",
      uploadedBy: user.name,
      createdAt: new Date().toISOString(),
      previewUrl: data.previewUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    };

    const newDoc = {
      id: docId,
      title: data.title,
      description: data.description || "",
      categoryId: parseInt(data.categoryId, 10) || 1,
      userId: user.id,
      authorName: user.name,
      clearanceLevel: parseInt(data.clearanceLevel, 10) || 1,
      fileType: (data.fileName || '').split('.').pop().toLowerCase() || 'pdf',
      isFlagged: false,
      flagReason: null,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      currentVersion: 1,
      versions: [newVersion]
    };

    docs.unshift(newDoc);
    this._saveDocs(docs);
    this._logAction(user, 'upload', newDoc.title, newDoc.id, newDoc.clearanceLevel);
    return newDoc;
  }

  async createVersion(docId, versionData, user) {
    await this._delay(200);
    const docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    if (!doc) throw new Error("Document not found.");

    const nextVerNum = doc.versions.length + 1;
    const newVersion = {
      versionNumber: nextVerNum,
      fileName: versionData.fileName || doc.versions[0].fileName,
      fileSize: versionData.fileSize || doc.versions[0].fileSize,
      mimeType: versionData.mimeType || doc.versions[0].mimeType,
      sha256: Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
      changelog: versionData.changelog || `Version ${nextVerNum} update.`,
      uploadedBy: user.name,
      createdAt: new Date().toISOString(),
      previewUrl: versionData.previewUrl || doc.versions[0].previewUrl
    };

    doc.versions.unshift(newVersion);
    doc.currentVersion = nextVerNum;
    this._saveDocs(docs);
    this._logAction(user, 'new_version', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async flagDocument(docId, reason, user) {
    await this._delay(100);
    const docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    if (!doc) throw new Error("Document not found.");

    doc.isFlagged = true;
    doc.flagReason = reason || "Flagged for compliance review.";
    this._saveDocs(docs);
    this._logAction(user, 'flag', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async unflagDocument(docId, user) {
    await this._delay(100);
    const docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    if (!doc) throw new Error("Document not found.");

    doc.isFlagged = false;
    doc.flagReason = null;
    this._saveDocs(docs);
    this._logAction(user, 'unflag', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async trashDocument(docId, user) {
    await this._delay(100);
    const docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    if (!doc) throw new Error("Document not found.");

    doc.isDeleted = true;
    this._saveDocs(docs);
    this._logAction(user, 'trash', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async restoreDocument(docId, user) {
    await this._delay(100);
    const docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    if (!doc) throw new Error("Document not found.");

    doc.isDeleted = false;
    this._saveDocs(docs);
    this._logAction(user, 'restore', doc.title, doc.id, doc.clearanceLevel);
    return doc;
  }

  async purgeDocument(docId, user) {
    await this._delay(150);
    if (user.role !== 'admin') throw new Error("Only an Administrator can permanently purge documents.");
    let docs = this._getDocs();
    const doc = docs.find(d => d.id === parseInt(docId, 10));
    docs = docs.filter(d => d.id !== parseInt(docId, 10));
    this._saveDocs(docs);
    if (doc) {
      this._logAction(user, 'permanent_delete', doc.title, doc.id, doc.clearanceLevel);
    }
    return true;
  }

  async getAuditLogs() {
    await this._delay(80);
    return this._getLogs();
  }

  async getStats(user) {
    await this._delay(100);
    const docs = this._getDocs();
    const accessibleDocs = docs.filter(d => !d.isDeleted && ((user.role === 'admin') || (d.clearanceLevel <= user.clearanceLevel) || (d.userId === user.id)));
    const totalBytes = accessibleDocs.reduce((acc, d) => acc + (d.versions[0]?.fileSize || 0), 0);
    const flaggedCount = docs.filter(d => d.isFlagged && !d.isDeleted).length;

    return {
      totalDocuments: accessibleDocs.length,
      storageUsed: totalBytes,
      flaggedCount: flaggedCount,
      activeUsers: 3
    };
  }

  resetToDefaults() {
    localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(DEMO_DOCUMENTS));
    localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(DEMO_LOGS));
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(DEMO_CATEGORIES));
  }
}

export const mockAdapter = new MockStorageAdapter();
