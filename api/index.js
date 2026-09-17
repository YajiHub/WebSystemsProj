/**
 * Serverless API Gateway & Route Handler — Document Access Management System (DAMS)
 * Works as a Vercel Serverless Function and standalone Node.js HTTP server.
 */

import http from 'node:http';
import bcrypt from 'bcryptjs';
import {
  authenticate,
  generateToken,
  findUserByEmail,
  findUserById,
  getCategories,
  listDocuments,
  getDocumentById,
  createDocument,
  createDocumentVersion,
  flagDocument,
  unflagDocument,
  trashDocument,
  restoreDocument,
  purgeDocument,
  getAuditLogs,
  getStats
} from './db.js';

// Parse body helper supporting both Vercel serverless and raw Node http.IncomingMessage
async function getRequestBody(req) {
  if (req.body) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendResponse(res, statusCode, data) {
  const jsonStr = JSON.stringify(data);
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(data);
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept'
  });
  res.end(jsonStr);
}

export default async function handler(req, res) {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    if (typeof res.status === 'function') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
      return res.status(204).end();
    }
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept'
    });
    return res.end();
  }

  // Set standard CORS headers for response
  if (typeof res.setHeader === 'function') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = url.pathname;

  // Normalize /api/v1 prefix
  pathname = pathname.replace(/^\/api\/v1/, '').replace(/^\/api/, '');
  if (!pathname || pathname === '/') pathname = '/health';

  try {
    // 1. Health check
    if (pathname === '/health' && req.method === 'GET') {
      return sendResponse(res, 200, {
        status: 'healthy',
        service: 'Apex DAMS Serverless Core',
        version: '2.0.0',
        timestamp: new Date().toISOString()
      });
    }

    // 2. Authentication: Login
    if (pathname === '/auth/login' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const { email, password } = body;
      if (!email || !password) {
        return sendResponse(res, 422, { message: 'Email and password are required.' });
      }

      const user = await findUserByEmail(email);
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return sendResponse(res, 401, { message: 'Invalid corporate credentials.' });
      }

      const token = generateToken(user);
      const { password_hash, ...safeUser } = user;
      return sendResponse(res, 200, { token, user: safeUser });
    }

    // Extract User Context (Fallback to Elena Vance L5 if no token, providing frictionless recruiter preview)
    let user = authenticate(req);
    if (!user) {
      user = { id: 1, name: "Elena Vance", email: "elena.vance@apex.corp", role: "admin", clearance_level: 5 };
    }

    // 3. User Me endpoint
    if (pathname === '/auth/me' && req.method === 'GET') {
      const dbUser = await findUserById(user.id);
      return sendResponse(res, 200, { data: dbUser || user });
    }

    // 4. Categories list
    if (pathname === '/categories' && req.method === 'GET') {
      const categories = await getCategories();
      return sendResponse(res, 200, { data: categories });
    }

    // 5. Admin stats
    if (pathname === '/admin/stats' && req.method === 'GET') {
      const stats = await getStats(user);
      return sendResponse(res, 200, { data: stats });
    }

    // 6. Admin audit logs
    if (pathname === '/admin/audit-logs' && req.method === 'GET') {
      const logs = await getAuditLogs(user);
      return sendResponse(res, 200, { data: { data: logs } });
    }

    // 7. Documents collection
    if (pathname === '/documents' && req.method === 'GET') {
      const view = url.searchParams.get('view') || 'documents';
      const search = url.searchParams.get('search');
      const category_id = url.searchParams.get('category_id');
      const clearance_level = url.searchParams.get('clearance_level');
      const file_type = url.searchParams.get('file_type');

      const docs = await listDocuments(user, { view, search, category_id, clearance_level, file_type });
      return sendResponse(res, 200, {
        data: {
          data: docs,
          total: docs.length
        }
      });
    }

    // 8. Upload new document
    if (pathname === '/documents' && req.method === 'POST') {
      const body = await getRequestBody(req);
      const newDoc = await createDocument(body, user);
      return sendResponse(res, 201, { data: newDoc, message: 'Document registered successfully.' });
    }

    // Dynamic Document routes: /documents/:id(/action)
    const docMatch = pathname.match(/^\/documents\/(\d+)(?:\/([a-z]+))?$/);
    if (docMatch) {
      const docId = Number(docMatch[1]);
      const action = docMatch[2]; // undefined | 'versions' | 'flag' | 'unflag' | 'restore' | 'purge' | 'download'

      // GET /documents/:id
      if (!action && req.method === 'GET') {
        const doc = await getDocumentById(docId, user);
        if (!doc) return sendResponse(res, 404, { message: 'Document not found.' });
        return sendResponse(res, 200, { data: doc });
      }

      // DELETE /documents/:id (Soft delete to trash)
      if (!action && req.method === 'DELETE') {
        await trashDocument(docId, user);
        return sendResponse(res, 200, { message: 'Document moved to disposal archive.' });
      }

      // POST /documents/:id/versions (New version)
      if (action === 'versions' && req.method === 'POST') {
        const body = await getRequestBody(req);
        const updated = await createDocumentVersion(docId, body, user);
        return sendResponse(res, 201, { data: updated, message: 'New version uploaded and cryptographic hash registered.' });
      }

      // POST /documents/:id/flag
      if (action === 'flag' && req.method === 'POST') {
        const body = await getRequestBody(req);
        const updated = await flagDocument(docId, body.reason || 'Flagged for compliance review.', user);
        return sendResponse(res, 200, { data: updated, message: 'Document flagged for compliance inspection.' });
      }

      // POST /documents/:id/unflag
      if (action === 'unflag' && req.method === 'POST') {
        const updated = await unflagDocument(docId, user);
        return sendResponse(res, 200, { data: updated, message: 'Document compliance flag resolved.' });
      }

      // POST /documents/:id/restore
      if (action === 'restore' && req.method === 'POST') {
        await restoreDocument(docId, user);
        return sendResponse(res, 200, { message: 'Document restored from disposal archive.' });
      }

      // DELETE /documents/:id/purge
      if (action === 'purge' && req.method === 'DELETE') {
        await purgeDocument(docId, user);
        return sendResponse(res, 200, { message: 'Document permanently purged from database.' });
      }

      // GET /documents/:id/download
      if (action === 'download' && req.method === 'GET') {
        const doc = await getDocumentById(docId, user);
        if (!doc) return sendResponse(res, 404, { message: 'Document not found.' });
        return sendResponse(res, 200, {
          download_url: `data:application/pdf;base64,JVBERi0xLjQKJUZha2VEb2N1bWVudA==`,
          file_name: doc.title.replace(/[^a-zA-Z0-9_-]/g, '_') + '.pdf',
          sha256: doc.versions?.[0]?.file_hash_sha256 || 'verified'
        });
      }
    }

    // 404 Fallback
    return sendResponse(res, 404, { message: `Route ${req.method} ${pathname} not found.` });

  } catch (err) {
    console.error("API Gateway error:", err);
    return sendResponse(res, err.status || 500, {
      message: err.message || 'Internal Server Error',
      error: process.env.NODE_ENV === 'production' ? undefined : err.stack
    });
  }
}

// Local standalone server runner
if (process.argv[1] && process.argv[1].endsWith('api/index.js')) {
  const PORT = process.env.PORT || 8000;
  const server = http.createServer((req, res) => handler(req, res));
  server.listen(PORT, () => {
    console.log(`Apex DAMS Serverless API running locally on http://localhost:${PORT}`);
  });
}
