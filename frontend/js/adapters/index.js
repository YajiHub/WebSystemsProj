/**
 * Storage Facade & Dispatcher — Document Access Management System (DAMS)
 * Routes requests to Live Serverless/Laravel API or local mock adapter with automatic fallback.
 */

import { mockAdapter } from './mock-adapter.js';
import { apiAdapter } from './api-adapter.js';
import { AppState } from '../state.js';

export const storage = {
  getAdapter() {
    const state = (AppState && typeof AppState.getState === 'function') ? AppState.getState() : null;
    const mode = state?.connectionMode || localStorage.getItem('dams_conn_mode') || 'mock';
    return mode === 'live' ? apiAdapter : mockAdapter;
  },

  async getCategories() {
    try {
      return await this.getAdapter().getCategories();
    } catch (err) {
      console.warn("Storage getCategories fallback:", err);
      return await mockAdapter.getCategories();
    }
  },

  async getDocuments(user, filters) {
    try {
      return await this.getAdapter().getDocuments(user, filters);
    } catch (err) {
      console.warn("Storage getDocuments fallback:", err);
      return await mockAdapter.getDocuments(user, filters);
    }
  },

  async getDocumentById(id, user) {
    try {
      return await this.getAdapter().getDocumentById(id, user);
    } catch (err) {
      console.warn("Storage getDocumentById fallback:", err);
      return await mockAdapter.getDocumentById(id, user);
    }
  },

  async uploadDocument(payload, user) {
    try {
      return await this.getAdapter().uploadDocument(payload, user);
    } catch (err) {
      console.warn("Storage uploadDocument fallback:", err);
      return await mockAdapter.uploadDocument(payload, user);
    }
  },

  async createVersion(docId, payload, user) {
    try {
      return await this.getAdapter().createVersion(docId, payload, user);
    } catch (err) {
      console.warn("Storage createVersion fallback:", err);
      return await mockAdapter.createVersion(docId, payload, user);
    }
  },

  async flagDocument(docId, reason, user) {
    try {
      return await this.getAdapter().flagDocument(docId, reason, user);
    } catch (err) {
      console.warn("Storage flagDocument fallback:", err);
      return await mockAdapter.flagDocument(docId, reason, user);
    }
  },

  async unflagDocument(docId, user) {
    try {
      return await this.getAdapter().unflagDocument(docId, user);
    } catch (err) {
      console.warn("Storage unflagDocument fallback:", err);
      return await mockAdapter.unflagDocument(docId, user);
    }
  },

  async trashDocument(docId, user) {
    try {
      return await this.getAdapter().trashDocument(docId, user);
    } catch (err) {
      console.warn("Storage trashDocument fallback:", err);
      return await mockAdapter.trashDocument(docId, user);
    }
  },

  async restoreDocument(docId, user) {
    try {
      return await this.getAdapter().restoreDocument(docId, user);
    } catch (err) {
      console.warn("Storage restoreDocument fallback:", err);
      return await mockAdapter.restoreDocument(docId, user);
    }
  },

  async purgeDocument(docId, user) {
    try {
      return await this.getAdapter().purgeDocument(docId, user);
    } catch (err) {
      console.warn("Storage purgeDocument fallback:", err);
      return await mockAdapter.purgeDocument(docId, user);
    }
  },

  async getAuditLogs(user) {
    try {
      return await this.getAdapter().getAuditLogs(user);
    } catch (err) {
      console.warn("Storage getAuditLogs fallback:", err);
      return await mockAdapter.getAuditLogs();
    }
  },

  async getStats(user) {
    try {
      return await this.getAdapter().getStats(user);
    } catch (err) {
      console.warn("Storage getStats fallback:", err);
      return await mockAdapter.getStats(user);
    }
  },

  resetToDefaults() {
    mockAdapter.resetToDefaults();
  }
};
