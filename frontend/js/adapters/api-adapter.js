/**
 * Live API Adapter — Document Access Management System (DAMS)
 * Communicates with the Laravel 11 REST API via Bearer Token.
 */

class LiveApiAdapter {
  constructor() {
    const defaultOrigin = (typeof window !== 'undefined' && window.location.origin) 
      ? `${window.location.origin}/api/v1` 
      : 'http://localhost:8000/api/v1';
    this.baseUrl = localStorage.getItem('dams_api_url') || defaultOrigin;
    this.token = localStorage.getItem('dams_api_token') || null;
  }

  setBaseUrl(url) {
    this.baseUrl = url;
    localStorage.setItem('dams_api_url', url);
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('dams_api_token', token);
    } else {
      localStorage.removeItem('dams_api_token');
    }
  }

  async _request(endpoint, options = {}) {
    const headers = {
      'Accept': 'application/json',
      ...(options.headers || {})
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }

    return data;
  }

  async login(email, password) {
    const res = await this._request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    this.setToken(res.token);
    return res.user;
  }

  async getCategories() {
    const res = await this._request('/categories');
    return res.data;
  }

  async getDocuments(user, filters = {}) {
    const params = new URLSearchParams();
    if (filters.view) params.append('view', filters.view);
    if (filters.query) params.append('search', filters.query);
    if (filters.category && filters.category !== 'all') params.append('category_id', filters.category);
    if (filters.clearance && filters.clearance !== 'all') params.append('clearance_level', filters.clearance);
    if (filters.type && filters.type !== 'all') params.append('file_type', filters.type);

    const res = await this._request(`/documents?${params.toString()}`);
    // Map Laravel pagination items to array
    return res.data.data.map(doc => ({
      ...doc,
      authorName: doc.user ? doc.user.name : 'Unknown',
      currentVersion: doc.current_version,
      versions: doc.versions || (doc.current_version_record ? [doc.current_version_record] : [])
    }));
  }

  async getDocumentById(id, user) {
    const res = await this._request(`/documents/${id}`);
    const doc = res.data;
    return {
      ...doc,
      authorName: doc.user ? doc.user.name : 'Unknown',
      currentVersion: doc.current_version,
      versions: (doc.versions || []).map(v => ({
        ...v,
        versionNumber: v.version_number,
        fileName: v.file_name,
        fileSize: v.file_size,
        mimeType: v.mime_type,
        sha256: v.file_hash_sha256,
        uploadedBy: v.uploader ? v.uploader.name : 'System',
        createdAt: v.created_at,
        previewUrl: `${this.baseUrl}/documents/${id}/download?version=${v.version_number}`
      }))
    };
  }

  async uploadDocument(formDataPayload, user) {
    const formData = new FormData();
    formData.append('title', formDataPayload.title);
    formData.append('description', formDataPayload.description || '');
    formData.append('category_id', formDataPayload.categoryId);
    formData.append('clearance_level', formDataPayload.clearanceLevel);
    if (formDataPayload.file) {
      formData.append('file', formDataPayload.file);
    }

    const res = await this._request('/documents', {
      method: 'POST',
      body: formData
    });
    return res.data;
  }

  async createVersion(docId, versionPayload, user) {
    const formData = new FormData();
    formData.append('changelog', versionPayload.changelog);
    if (versionPayload.file) {
      formData.append('file', versionPayload.file);
    }

    const res = await this._request(`/documents/${docId}/versions`, {
      method: 'POST',
      body: formData
    });
    return res.data;
  }

  async flagDocument(docId, reason, user) {
    const res = await this._request(`/documents/${docId}/flag`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    return res.data;
  }

  async unflagDocument(docId, user) {
    const res = await this._request(`/documents/${docId}/unflag`, {
      method: 'POST'
    });
    return res.data;
  }

  async trashDocument(docId, user) {
    await this._request(`/documents/${docId}`, { method: 'DELETE' });
    return true;
  }

  async restoreDocument(docId, user) {
    await this._request(`/documents/${docId}/restore`, { method: 'POST' });
    return true;
  }

  async purgeDocument(docId, user) {
    await this._request(`/documents/${docId}/purge`, { method: 'DELETE' });
    return true;
  }

  async getAuditLogs() {
    const res = await this._request('/admin/audit-logs');
    return res.data.data.map(l => ({
      id: l.id,
      userName: l.user ? l.user.name : 'Unknown',
      userRole: l.user ? l.user.role : 'user',
      action: l.action,
      documentTitle: l.document_title || 'Document Record',
      clearanceLevel: l.clearance_level,
      ipAddress: l.ip_address || '127.0.0.1',
      timestamp: l.created_at
    }));
  }

  async getStats(user) {
    const res = await this._request('/admin/stats');
    return {
      totalDocuments: res.data.total_documents,
      storageUsed: res.data.storage_used_bytes,
      flaggedCount: res.data.flagged_count,
      activeUsers: res.data.active_users
    };
  }
}

export const apiAdapter = new LiveApiAdapter();
