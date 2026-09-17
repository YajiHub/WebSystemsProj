/**
 * Serverless Database Client & Repository — Document Access Management System (DAMS)
 * Seamlessly switches between Cloud PostgreSQL (Neon / Supabase) and In-Memory Store.
 */

import pg from 'pg';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const { Pool } = pg;
const JWT_SECRET = process.env.JWT_SECRET || 'dams_enterprise_jwt_secret_2026_portfolio';

// Initial in-memory state fixtures
const SEED_USERS = [
  { id: 1, name: "Elena Vance", email: "elena.vance@apex.corp", password_hash: bcrypt.hashSync("password123", 10), role: "admin", clearance_level: 5, title: "Chief Information Security Officer", department: "Executive & Cyber Defense", avatar_text: "EV" },
  { id: 2, name: "Marcus Chen", email: "marcus.chen@apex.corp", password_hash: bcrypt.hashSync("password123", 10), role: "operator", clearance_level: 4, title: "Senior Compliance Auditor", department: "Legal & Risk Governance", avatar_text: "MC" },
  { id: 3, name: "Sophia Reyes", email: "sophia.reyes@apex.corp", password_hash: bcrypt.hashSync("password123", 10), role: "user", clearance_level: 2, title: "Operations Project Manager", department: "Global Operations", avatar_text: "SR" }
];

const SEED_CATEGORIES = [
  { id: 1, name: "Governance & Policies", slug: "governance", description: "Corporate rules and employee handbooks", badge_color: "blue" },
  { id: 2, name: "Financial & Audit", slug: "financial", description: "Fiscal reports, tax declarations, and quarterly audits", badge_color: "emerald" },
  { id: 3, name: "Cybersecurity & Architecture", slug: "security", description: "Infrastructure topology and cryptographic specs", badge_color: "indigo" },
  { id: 4, name: "Legal Contracts", slug: "legal", description: "Master services agreements and vendor NDAs", badge_color: "amber" },
  { id: 5, name: "Engineering Blueprints", slug: "engineering", description: "Product schematics and API integration guides", badge_color: "cyan" }
];

const SEED_DOCUMENTS = [
  {
    id: 101,
    title: "Global Information Security Policy (2026-v2)",
    description: "Company-wide data protection, workstation encryption standards, and remote zero-trust access guidelines.",
    category_id: 3,
    user_id: 1,
    clearance_level: 3,
    file_type: "pdf",
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 2,
    created_at: "2026-02-14T09:30:00Z"
  },
  {
    id: 102,
    title: "Q4 Fiscal Performance & Balance Sheet",
    description: "Consolidated revenue streams, EBITDA calculations, and operational expense audit results.",
    category_id: 2,
    user_id: 1,
    clearance_level: 4,
    file_type: "pdf",
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 1,
    created_at: "2026-01-20T11:00:00Z"
  },
  {
    id: 103,
    title: "Project Prometheus — Master Infrastructure Top Secret Spec",
    description: "Core datacenter failover topologies, air-gapped cold storage protocol, and HSM master key distribution.",
    category_id: 3,
    user_id: 1,
    clearance_level: 5,
    file_type: "pdf",
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 1,
    created_at: "2026-03-01T16:45:00Z"
  },
  {
    id: 104,
    title: "Employee Code of Conduct & Remote Workplace Handbook",
    description: "General employment guidelines, ethics reporting channels, and anti-harassment statutes.",
    category_id: 1,
    user_id: 3,
    clearance_level: 1,
    file_type: "pdf",
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 1,
    created_at: "2026-01-05T08:00:00Z"
  },
  {
    id: 105,
    title: "Regional Warehouse Operations Standard Operating Procedure",
    description: "Logistics routing, inventory scanning procedures, and safety compliance checklists for field staff.",
    category_id: 1,
    user_id: 3,
    clearance_level: 2,
    file_type: "png",
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 2,
    created_at: "2026-02-18T13:20:00Z"
  },
  {
    id: 106,
    title: "Supplier Master Agreement — CloudScale Data Centers",
    description: "Tier-3 colocation SLA, utility pricing guarantees, and data sovereignty compliance covenants.",
    category_id: 4,
    user_id: 2,
    clearance_level: 3,
    file_type: "pdf",
    is_flagged: true,
    flag_reason: "Pending legal clarification on EU GDPR section 4.2 cross-border data transfer.",
    is_deleted: false,
    current_version: 1,
    created_at: "2026-02-28T15:10:00Z"
  }
];

const SEED_VERSIONS = [
  { id: 1, document_id: 101, version_number: 2, file_name: "Global_Security_Policy_v2.pdf", file_size: 2458120, mime_type: "application/pdf", sha256: "8e92a4f6d1b73e5c9a03429184cf4e8156db74032d8479e3fae83017a4c9e812", changelog: "Added quantum-safe TLS encryption rules and mandate for hardware MFA keys.", uploaded_by: 1, created_at: "2026-02-14T09:30:00Z" },
  { id: 2, document_id: 101, version_number: 1, file_name: "Global_Security_Policy_v1.pdf", file_size: 2104500, mime_type: "application/pdf", sha256: "1a4b5c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef0123", changelog: "Initial corporate release under 2025 security framework.", uploaded_by: 1, created_at: "2025-08-10T14:15:00Z" },
  { id: 3, document_id: 102, version_number: 1, file_name: "Apex_Q4_Fiscal_Audit.pdf", file_size: 4194304, mime_type: "application/pdf", sha256: "f4a7c9381240e5b7218490aefd3451bc72019485abcedf3482019485abcdef12", changelog: "Finalized audit report approved by internal accounting oversight.", uploaded_by: 1, created_at: "2026-01-20T11:00:00Z" },
  { id: 4, document_id: 103, version_number: 1, file_name: "Prometheus_TopSecret_Spec_L5.pdf", file_size: 6815744, mime_type: "application/pdf", sha256: "3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e", changelog: "Executive board sign-off copy. Confidential Level 5 eyes-only.", uploaded_by: 1, created_at: "2026-03-01T16:45:00Z" },
  { id: 5, document_id: 104, version_number: 1, file_name: "Employee_Handbook_2026.pdf", file_size: 1843200, mime_type: "application/pdf", sha256: "9876543210fedcba0123456789abcdef9876543210fedcba0123456789abcdef", changelog: "Annual company-wide revision.", uploaded_by: 3, created_at: "2026-01-05T08:00:00Z" },
  { id: 6, document_id: 105, version_number: 2, file_name: "Warehouse_Flow_Diagram_v2.png", file_size: 945200, mime_type: "image/png", sha256: "c1d2e3f4a5b6c7d8e9f01234567890abcdef1234567890abcdef1234567890ab", changelog: "Updated barcode scanner sync workflow.", uploaded_by: 3, created_at: "2026-02-18T13:20:00Z" },
  { id: 7, document_id: 106, version_number: 1, file_name: "CloudScale_SLA_Contract.pdf", file_size: 3145728, mime_type: "application/pdf", sha256: "b3c4d5e6f7a8b9c0123456789abcdef0123456789abcdef0123456789abcdef1", changelog: "Executed vendor draft received from procurement.", uploaded_by: 2, created_at: "2026-02-28T15:10:00Z" }
];

const SEED_LOGS = [
  { id: 1, user_id: 1, user_name: "Elena Vance", user_role: "admin", action: "upload", document_title: "Project Prometheus — Master Infrastructure Top Secret Spec", document_id: 103, clearance_level: 5, ip_address: "192.168.10.4", created_at: "2026-03-01T16:45:00Z" },
  { id: 2, user_id: 2, user_name: "Marcus Chen", user_role: "operator", action: "flag", document_title: "Supplier Master Agreement — CloudScale Data Centers", document_id: 106, clearance_level: 3, ip_address: "192.168.10.22", created_at: "2026-03-01T10:14:00Z" },
  { id: 3, user_id: 3, user_name: "Sophia Reyes", user_role: "user", action: "download", document_title: "Employee Code of Conduct & Remote Workplace Handbook", document_id: 104, clearance_level: 1, ip_address: "192.168.10.68", created_at: "2026-01-06T14:30:00Z" }
];

let inMemoryStore = {
  users: JSON.parse(JSON.stringify(SEED_USERS)),
  categories: JSON.parse(JSON.stringify(SEED_CATEGORIES)),
  documents: JSON.parse(JSON.stringify(SEED_DOCUMENTS)),
  document_versions: JSON.parse(JSON.stringify(SEED_VERSIONS)),
  audit_logs: JSON.parse(JSON.stringify(SEED_LOGS))
};

let pool = null;
if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  initPostgresSchema().catch(console.error);
}

async function initPostgresSchema() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'user',
      clearance_level INT DEFAULT 1,
      title VARCHAR(100),
      department VARCHAR(100),
      avatar_text VARCHAR(10)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL,
      slug VARCHAR(120) UNIQUE NOT NULL,
      description TEXT,
      badge_color VARCHAR(30) DEFAULT 'blue'
    );

    CREATE TABLE IF NOT EXISTS documents (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      category_id INT REFERENCES categories(id) ON DELETE SET NULL,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      clearance_level INT DEFAULT 1,
      file_type VARCHAR(15) DEFAULT 'pdf',
      is_flagged BOOLEAN DEFAULT FALSE,
      flag_reason TEXT,
      is_deleted BOOLEAN DEFAULT FALSE,
      current_version INT DEFAULT 1,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS document_versions (
      id SERIAL PRIMARY KEY,
      document_id INT REFERENCES documents(id) ON DELETE CASCADE,
      version_number INT DEFAULT 1,
      file_name VARCHAR(255) NOT NULL,
      file_path VARCHAR(500),
      file_size BIGINT,
      mime_type VARCHAR(100),
      sha256 CHAR(64),
      changelog TEXT,
      uploaded_by INT REFERENCES users(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS document_access_logs (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      user_name VARCHAR(100),
      user_role VARCHAR(20),
      document_id INT REFERENCES documents(id) ON DELETE SET NULL,
      action VARCHAR(30) NOT NULL,
      document_title VARCHAR(200),
      clearance_level INT DEFAULT 1,
      ip_address VARCHAR(45),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const userCountRes = await pool.query('SELECT COUNT(*) FROM users');
  if (parseInt(userCountRes.rows[0].count, 10) === 0) {
    for (const u of SEED_USERS) {
      await pool.query(
        'INSERT INTO users (id, name, email, password_hash, role, clearance_level, title, department, avatar_text) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [u.id, u.name, u.email, u.password_hash, u.role, u.clearance_level, u.title, u.department, u.avatar_text]
      );
    }
    for (const c of SEED_CATEGORIES) {
      await pool.query(
        'INSERT INTO categories (id, name, slug, description, badge_color) VALUES ($1, $2, $3, $4, $5)',
        [c.id, c.name, c.slug, c.description, c.badge_color]
      );
    }
    for (const d of SEED_DOCUMENTS) {
      await pool.query(
        'INSERT INTO documents (id, title, description, category_id, user_id, clearance_level, file_type, is_flagged, flag_reason, is_deleted, current_version, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
        [d.id, d.title, d.description, d.category_id, d.user_id, d.clearance_level, d.file_type, d.is_flagged, d.flag_reason, d.is_deleted, d.current_version, d.created_at]
      );
    }
    for (const v of SEED_VERSIONS) {
      await pool.query(
        'INSERT INTO document_versions (id, document_id, version_number, file_name, file_size, mime_type, sha256, changelog, uploaded_by, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
        [v.id, v.document_id, v.version_number, v.file_name, v.file_size, v.mime_type, v.sha256, v.changelog, v.uploaded_by, v.created_at]
      );
    }
    for (const l of SEED_LOGS) {
      await pool.query(
        'INSERT INTO document_access_logs (id, user_id, user_name, user_role, document_id, action, document_title, clearance_level, ip_address, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
        [l.id, l.user_id, l.user_name, l.user_role, l.document_id, l.action, l.document_title, l.clearance_level, l.ip_address, l.created_at]
      );
    }
  }
}

// -------------------------------------------------------------
// Authentication Helpers
// -------------------------------------------------------------

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role, clearance_level: user.clearance_level },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function authenticate(req) {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '');
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// Business & Data Access Methods
// -------------------------------------------------------------

export async function findUserByEmail(email) {
  if (pool) {
    const res = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    return res.rows[0] || null;
  }
  return inMemoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function findUserById(id) {
  if (pool) {
    const res = await pool.query('SELECT id, name, email, role, clearance_level, title, department, avatar_text FROM users WHERE id = $1', [id]);
    return res.rows[0] || null;
  }
  const u = inMemoryStore.users.find(u => u.id === Number(id));
  if (!u) return null;
  const { password_hash, ...safeUser } = u;
  return safeUser;
}

export async function getCategories() {
  if (pool) {
    const res = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    return res.rows;
  }
  return inMemoryStore.categories;
}

export async function listDocuments(user, filters = {}) {
  const { view = 'documents', search, category_id, clearance_level, file_type } = filters;

  if (pool) {
    let whereClauses = [];
    let params = [];

    // RBAC Clearance gate
    if (user.role !== 'admin') {
      params.push(user.clearance_level);
      whereClauses.push(`d.clearance_level <= $${params.length}`);
    }

    // View state filtering
    if (view === 'trash') {
      whereClauses.push('d.is_deleted = TRUE');
    } else {
      whereClauses.push('d.is_deleted = FALSE');
      if (view === 'flagged') {
        whereClauses.push('d.is_flagged = TRUE');
      }
    }

    // Category
    if (category_id && category_id !== 'all') {
      params.push(Number(category_id));
      whereClauses.push(`d.category_id = $${params.length}`);
    }

    // Clearance level
    if (clearance_level && clearance_level !== 'all') {
      params.push(Number(clearance_level));
      whereClauses.push(`d.clearance_level = $${params.length}`);
    }

    // File type
    if (file_type && file_type !== 'all') {
      params.push(file_type.toLowerCase());
      whereClauses.push(`LOWER(d.file_type) = $${params.length}`);
    }

    // Search query
    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`(LOWER(d.title) LIKE $${params.length} OR LOWER(d.description) LIKE $${params.length})`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const query = `
      SELECT d.*, 
             u.name as author_name, u.email as author_email,
             c.name as category_name, c.badge_color,
             v.file_name, v.file_size, v.mime_type, v.sha256 as file_hash_sha256, v.changelog
      FROM documents d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN categories c ON d.category_id = c.id
      LEFT JOIN document_versions v ON d.id = v.document_id AND d.current_version = v.version_number
      ${whereSql}
      ORDER BY d.created_at DESC
    `;
    const res = await pool.query(query, params);
    return res.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category_id: row.category_id,
      clearance_level: row.clearance_level,
      file_type: row.file_type,
      is_flagged: row.is_flagged,
      flag_reason: row.flag_reason,
      is_deleted: row.is_deleted,
      current_version: row.current_version,
      created_at: row.created_at,
      user: { name: row.author_name, email: row.author_email },
      category: { id: row.category_id, name: row.category_name, badge_color: row.badge_color },
      current_version_record: {
        version_number: row.current_version,
        file_name: row.file_name,
        file_size: Number(row.file_size || 0),
        mime_type: row.mime_type,
        file_hash_sha256: row.file_hash_sha256,
        changelog: row.changelog
      }
    }));
  }

  // In-memory filter
  let docs = inMemoryStore.documents.filter(d => {
    // RBAC
    if (user.role !== 'admin' && d.clearance_level > user.clearance_level) return false;

    // View
    if (view === 'trash') {
      if (!d.is_deleted) return false;
    } else {
      if (d.is_deleted) return false;
      if (view === 'flagged' && !d.is_flagged) return false;
    }

    // Category
    if (category_id && category_id !== 'all' && d.category_id !== Number(category_id)) return false;

    // Clearance
    if (clearance_level && clearance_level !== 'all' && d.clearance_level !== Number(clearance_level)) return false;

    // File type
    if (file_type && file_type !== 'all' && d.file_type.toLowerCase() !== file_type.toLowerCase()) return false;

    // Search
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const matchTitle = d.title.toLowerCase().includes(q);
      const matchDesc = (d.description || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    return true;
  });

  return docs.map(d => {
    const author = inMemoryStore.users.find(u => u.id === d.user_id) || { name: 'Unknown' };
    const category = inMemoryStore.categories.find(c => c.id === d.category_id) || { name: 'General', badge_color: 'blue' };
    const version = inMemoryStore.document_versions.find(v => v.document_id === d.id && v.version_number === d.current_version);

    return {
      ...d,
      user: author,
      category,
      current_version_record: version ? {
        version_number: version.version_number,
        file_name: version.file_name,
        file_size: version.file_size,
        mime_type: version.mime_type,
        file_hash_sha256: version.sha256,
        changelog: version.changelog
      } : null
    };
  });
}

export async function getDocumentById(id, user) {
  const docId = Number(id);
  if (pool) {
    const docRes = await pool.query(`
      SELECT d.*, u.name as author_name, c.name as category_name, c.badge_color
      FROM documents d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.id = $1
    `, [docId]);

    if (docRes.rows.length === 0) return null;
    const doc = docRes.rows[0];

    // RBAC gate
    if (user.role !== 'admin' && doc.clearance_level > user.clearance_level) {
      const err = new Error('Access Denied: Clearance level insufficient.');
      err.status = 403;
      throw err;
    }

    const versionsRes = await pool.query(`
      SELECT v.*, u.name as uploader_name
      FROM document_versions v
      LEFT JOIN users u ON v.uploaded_by = u.id
      WHERE v.document_id = $1
      ORDER BY v.version_number DESC
    `, [docId]);

    return {
      ...doc,
      user: { name: doc.author_name },
      category: { id: doc.category_id, name: doc.category_name, badge_color: doc.badge_color },
      versions: versionsRes.rows.map(v => ({
        version_number: v.version_number,
        file_name: v.file_name,
        file_size: Number(v.file_size || 0),
        mime_type: v.mime_type,
        file_hash_sha256: v.sha256,
        changelog: v.changelog,
        created_at: v.created_at,
        uploader: { name: v.uploader_name }
      }))
    };
  }

  const doc = inMemoryStore.documents.find(d => d.id === docId);
  if (!doc) return null;

  if (user.role !== 'admin' && doc.clearance_level > user.clearance_level) {
    const err = new Error('Access Denied: Clearance level insufficient.');
    err.status = 403;
    throw err;
  }

  const author = inMemoryStore.users.find(u => u.id === doc.user_id) || { name: 'Unknown' };
  const category = inMemoryStore.categories.find(c => c.id === doc.category_id) || { name: 'General', badge_color: 'blue' };
  const versions = inMemoryStore.document_versions
    .filter(v => v.document_id === docId)
    .sort((a, b) => b.version_number - a.version_number)
    .map(v => {
      const uploader = inMemoryStore.users.find(u => u.id === v.uploaded_by) || { name: 'System' };
      return {
        version_number: v.version_number,
        file_name: v.file_name,
        file_size: v.file_size,
        mime_type: v.mime_type,
        file_hash_sha256: v.sha256,
        changelog: v.changelog,
        created_at: v.created_at,
        uploader
      };
    });

  return {
    ...doc,
    user: author,
    category,
    versions
  };
}

export async function createDocument(data, user) {
  const newId = Date.now();
  const createdAt = new Date().toISOString();
  const fileType = (data.file_name || '').split('.').pop().toLowerCase() || 'pdf';

  if (pool) {
    const insertDoc = await pool.query(`
      INSERT INTO documents (title, description, category_id, user_id, clearance_level, file_type, current_version, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, 1, $7)
      RETURNING id
    `, [data.title, data.description || '', Number(data.category_id), user.id, Number(data.clearance_level), fileType, createdAt]);

    const docId = insertDoc.rows[0].id;
    await pool.query(`
      INSERT INTO document_versions (document_id, version_number, file_name, file_size, mime_type, sha256, changelog, uploaded_by, created_at)
      VALUES ($1, 1, $2, $3, $4, $5, 'Initial upload release.', $6, $7)
    `, [docId, data.file_name || 'document.pdf', Number(data.file_size || 1024), data.mime_type || 'application/pdf', data.sha256 || 'defaultsha256placeholder', user.id, createdAt]);

    await logAudit({
      user_id: user.id,
      user_name: user.name,
      user_role: user.role,
      document_id: docId,
      action: 'upload',
      document_title: data.title,
      clearance_level: Number(data.clearance_level),
      ip_address: '127.0.0.1'
    });

    return getDocumentById(docId, user);
  }

  const docRecord = {
    id: newId,
    title: data.title,
    description: data.description || '',
    category_id: Number(data.category_id),
    user_id: user.id,
    clearance_level: Number(data.clearance_level),
    file_type: fileType,
    is_flagged: false,
    flag_reason: null,
    is_deleted: false,
    current_version: 1,
    created_at: createdAt
  };

  const versionRecord = {
    id: inMemoryStore.document_versions.length + 1,
    document_id: newId,
    version_number: 1,
    file_name: data.file_name || 'document.pdf',
    file_size: Number(data.file_size || 1024),
    mime_type: data.mime_type || 'application/pdf',
    sha256: data.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    changelog: 'Initial upload release.',
    uploaded_by: user.id,
    created_at: createdAt
  };

  inMemoryStore.documents.unshift(docRecord);
  inMemoryStore.document_versions.unshift(versionRecord);

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: newId,
    action: 'upload',
    document_title: data.title,
    clearance_level: Number(data.clearance_level),
    ip_address: '127.0.0.1'
  });

  return getDocumentById(newId, user);
}

export async function createDocumentVersion(docId, data, user) {
  const doc = await getDocumentById(docId, user);
  if (!doc) throw new Error('Document not found');
  const nextVer = doc.current_version + 1;
  const createdAt = new Date().toISOString();

  if (pool) {
    await pool.query(`
      INSERT INTO document_versions (document_id, version_number, file_name, file_size, mime_type, sha256, changelog, uploaded_by, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [docId, nextVer, data.file_name || 'revised_file.pdf', Number(data.file_size || 2048), data.mime_type || 'application/pdf', data.sha256 || 'verhashplaceholder', data.changelog || 'Revision update.', user.id, createdAt]);

    await pool.query(`UPDATE documents SET current_version = $1 WHERE id = $2`, [nextVer, docId]);

    await logAudit({
      user_id: user.id,
      user_name: user.name,
      user_role: user.role,
      document_id: docId,
      action: 'version_upload',
      document_title: doc.title,
      clearance_level: doc.clearance_level,
      ip_address: '127.0.0.1'
    });

    return getDocumentById(docId, user);
  }

  const versionRecord = {
    id: inMemoryStore.document_versions.length + 1,
    document_id: Number(docId),
    version_number: nextVer,
    file_name: data.file_name || 'revised_file.pdf',
    file_size: Number(data.file_size || 2048),
    mime_type: data.mime_type || 'application/pdf',
    sha256: data.sha256 || 'verhashplaceholder',
    changelog: data.changelog || 'Revision update.',
    uploaded_by: user.id,
    created_at: createdAt
  };

  inMemoryStore.document_versions.unshift(versionRecord);
  const memDoc = inMemoryStore.documents.find(d => d.id === Number(docId));
  if (memDoc) memDoc.current_version = nextVer;

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'version_upload',
    document_title: doc.title,
    clearance_level: doc.clearance_level,
    ip_address: '127.0.0.1'
  });

  return getDocumentById(docId, user);
}

export async function flagDocument(docId, reason, user) {
  if (user.role !== 'admin' && user.role !== 'operator') {
    const err = new Error('Unauthorized: Compliance auditor or admin role required to flag.');
    err.status = 403;
    throw err;
  }
  const doc = await getDocumentById(docId, user);
  if (!doc) throw new Error('Document not found');

  if (pool) {
    await pool.query(`UPDATE documents SET is_flagged = TRUE, flag_reason = $1 WHERE id = $2`, [reason, docId]);
  } else {
    const memDoc = inMemoryStore.documents.find(d => d.id === Number(docId));
    if (memDoc) {
      memDoc.is_flagged = true;
      memDoc.flag_reason = reason;
    }
  }

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'flag',
    document_title: doc.title,
    clearance_level: doc.clearance_level,
    ip_address: '127.0.0.1'
  });

  return getDocumentById(docId, user);
}

export async function unflagDocument(docId, user) {
  if (user.role !== 'admin' && user.role !== 'operator') {
    const err = new Error('Unauthorized: Compliance auditor or admin role required to resolve flags.');
    err.status = 403;
    throw err;
  }
  const doc = await getDocumentById(docId, user);
  if (!doc) throw new Error('Document not found');

  if (pool) {
    await pool.query(`UPDATE documents SET is_flagged = FALSE, flag_reason = NULL WHERE id = $1`, [docId]);
  } else {
    const memDoc = inMemoryStore.documents.find(d => d.id === Number(docId));
    if (memDoc) {
      memDoc.is_flagged = false;
      memDoc.flag_reason = null;
    }
  }

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'unflag',
    document_title: doc.title,
    clearance_level: doc.clearance_level,
    ip_address: '127.0.0.1'
  });

  return getDocumentById(docId, user);
}

export async function trashDocument(docId, user) {
  const doc = await getDocumentById(docId, user);
  if (!doc) throw new Error('Document not found');

  if (pool) {
    await pool.query(`UPDATE documents SET is_deleted = TRUE WHERE id = $1`, [docId]);
  } else {
    const memDoc = inMemoryStore.documents.find(d => d.id === Number(docId));
    if (memDoc) memDoc.is_deleted = true;
  }

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'delete',
    document_title: doc.title,
    clearance_level: doc.clearance_level,
    ip_address: '127.0.0.1'
  });

  return true;
}

export async function restoreDocument(docId, user) {
  if (pool) {
    await pool.query(`UPDATE documents SET is_deleted = FALSE WHERE id = $1`, [docId]);
  } else {
    const memDoc = inMemoryStore.documents.find(d => d.id === Number(docId));
    if (memDoc) memDoc.is_deleted = false;
  }

  const doc = await getDocumentById(docId, user);
  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'restore',
    document_title: doc ? doc.title : 'Restored Document',
    clearance_level: doc ? doc.clearance_level : 1,
    ip_address: '127.0.0.1'
  });

  return true;
}

export async function purgeDocument(docId, user) {
  if (user.role !== 'admin') {
    const err = new Error('Unauthorized: Administrator clearance required to permanently purge documents.');
    err.status = 403;
    throw err;
  }

  if (pool) {
    await pool.query(`DELETE FROM documents WHERE id = $1`, [docId]);
  } else {
    inMemoryStore.documents = inMemoryStore.documents.filter(d => d.id !== Number(docId));
    inMemoryStore.document_versions = inMemoryStore.document_versions.filter(v => v.document_id !== Number(docId));
  }

  await logAudit({
    user_id: user.id,
    user_name: user.name,
    user_role: user.role,
    document_id: docId,
    action: 'purge',
    document_title: `Purged Document #${docId}`,
    clearance_level: 5,
    ip_address: '127.0.0.1'
  });

  return true;
}

export async function getAuditLogs(user) {
  if (user.role !== 'admin' && user.role !== 'operator') {
    const err = new Error('Unauthorized: Compliance auditor or administrator role required to inspect audit trail.');
    err.status = 403;
    throw err;
  }

  if (pool) {
    const res = await pool.query(`SELECT * FROM document_access_logs ORDER BY created_at DESC LIMIT 50`);
    return res.rows.map(row => ({
      id: row.id,
      action: row.action,
      document_title: row.document_title,
      clearance_level: row.clearance_level,
      ip_address: row.ip_address,
      created_at: row.created_at,
      user: { name: row.user_name, role: row.user_role }
    }));
  }

  return inMemoryStore.audit_logs.map(l => ({
    id: l.id,
    action: l.action,
    document_title: l.document_title,
    clearance_level: l.clearance_level,
    ip_address: l.ip_address,
    created_at: l.created_at,
    user: { name: l.user_name, role: l.user_role }
  }));
}

export async function getStats(user) {
  const docs = await listDocuments(user, { view: 'documents' });
  const flaggedDocs = await listDocuments(user, { view: 'flagged' });

  let storage = 0;
  if (pool) {
    const sumRes = await pool.query('SELECT COALESCE(SUM(file_size), 0) as total_size FROM document_versions');
    storage = Number(sumRes.rows[0].total_size);
  } else {
    storage = inMemoryStore.document_versions.reduce((acc, v) => acc + (v.file_size || 0), 0);
  }

  return {
    total_documents: docs.length,
    storage_used_bytes: storage,
    flagged_count: flaggedDocs.length,
    active_users: pool ? 3 : inMemoryStore.users.length
  };
}

export async function logAudit(entry) {
  const createdAt = new Date().toISOString();
  if (pool) {
    await pool.query(`
      INSERT INTO document_access_logs (user_id, user_name, user_role, document_id, action, document_title, clearance_level, ip_address, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [entry.user_id, entry.user_name, entry.user_role, entry.document_id, entry.action, entry.document_title, entry.clearance_level || 1, entry.ip_address || '127.0.0.1', createdAt]);
  } else {
    inMemoryStore.audit_logs.unshift({
      id: inMemoryStore.audit_logs.length + 1,
      user_id: entry.user_id,
      user_name: entry.user_name,
      user_role: entry.user_role,
      document_id: entry.document_id,
      action: entry.action,
      document_title: entry.document_title,
      clearance_level: entry.clearance_level || 1,
      ip_address: entry.ip_address || '127.0.0.1',
      created_at: createdAt
    });
  }
}

export { pool, inMemoryStore };
