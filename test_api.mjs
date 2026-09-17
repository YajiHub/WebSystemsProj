import handler from './api/index.js';

async function runApiTests() {
  console.log('--- Starting Apex DAMS Serverless API Suite ---');
  let failures = 0;

  async function call(method, url, body = null, token = null) {
    return new Promise((resolve) => {
      const headers = { host: 'localhost' };
      if (token) headers['authorization'] = `Bearer ${token}`;
      let statusCode = 200;
      let responseHeaders = {};
      let responseData = null;

      const req = {
        method,
        url,
        headers,
        body
      };

      const res = {
        status: (s) => {
          statusCode = s;
          return {
            json: (d) => {
              responseData = d;
              resolve({ status: statusCode, data: responseData });
            },
            end: () => resolve({ status: statusCode, data: null })
          };
        },
        setHeader: (k, v) => { responseHeaders[k] = v; },
        writeHead: (s, h) => {
          statusCode = s;
          responseHeaders = h || {};
        },
        end: (payload) => {
          try {
            responseData = payload ? JSON.parse(payload) : null;
          } catch {
            responseData = payload;
          }
          resolve({ status: statusCode, data: responseData });
        }
      };

      handler(req, res).catch(err => {
        resolve({ status: 500, data: { error: err.message } });
      });
    });
  }

  // 1. Health check
  const health = await call('GET', '/api/v1/health');
  if (health.status === 200 && health.data.status === 'healthy') {
    console.log('✓ Health check passed');
  } else {
    console.error('✗ Health check failed:', health);
    failures++;
  }

  // 2. Login as Elena Vance (Admin L5)
  const loginAdmin = await call('POST', '/api/v1/auth/login', {
    email: 'elena.vance@apex.corp',
    password: 'password123'
  });
  if (loginAdmin.status === 200 && loginAdmin.data.token) {
    console.log('✓ Admin login passed');
  } else {
    console.error('✗ Admin login failed:', loginAdmin);
    failures++;
  }
  const adminToken = loginAdmin.data?.token;

  // 3. Login as Sophia Reyes (User L2)
  const loginUser = await call('POST', '/api/v1/auth/login', {
    email: 'sophia.reyes@apex.corp',
    password: 'password123'
  });
  if (loginUser.status === 200 && loginUser.data.user.role === 'user') {
    console.log('✓ User login passed');
  } else {
    console.error('✗ User login failed:', loginUser);
    failures++;
  }
  const userToken = loginUser.data?.token;

  // 4. Invalid credentials
  const badLogin = await call('POST', '/api/v1/auth/login', {
    email: 'elena.vance@apex.corp',
    password: 'wrongpassword'
  });
  if (badLogin.status === 401) {
    console.log('✓ Invalid login rejected (401)');
  } else {
    console.error('✗ Invalid login check failed:', badLogin);
    failures++;
  }

  // 5. Categories
  const categories = await call('GET', '/api/v1/categories', null, adminToken);
  if (categories.status === 200 && categories.data.data.length === 5) {
    console.log('✓ Categories list passed (5 items)');
  } else {
    console.error('✗ Categories list failed:', categories);
    failures++;
  }

  // 6. RBAC Clearance Gating: Document 103 is Level 5
  // User L2 should be forbidden
  const forbiddenDoc = await call('GET', '/api/v1/documents/103', null, userToken);
  if (forbiddenDoc.status === 403) {
    console.log('✓ RBAC clearance gate enforced (User L2 -> Doc L5 = 403 Forbidden)');
  } else {
    console.error('✗ RBAC clearance gate failed:', forbiddenDoc);
    failures++;
  }

  // Admin L5 should be allowed
  const allowedDoc = await call('GET', '/api/v1/documents/103', null, adminToken);
  if (allowedDoc.status === 200 && allowedDoc.data.data.title.includes('Prometheus')) {
    console.log('✓ RBAC clearance gate allowed (Admin L5 -> Doc L5 = 200 OK)');
  } else {
    console.error('✗ RBAC clearance gate for admin failed:', allowedDoc);
    failures++;
  }

  // 7. Upload new document
  const uploadRes = await call('POST', '/api/v1/documents', {
    title: 'Test Deployment Protocol v1',
    description: 'Automated verification test payload',
    category_id: 3,
    clearance_level: 2,
    file_name: 'test_protocol.pdf',
    file_size: 45000,
    mime_type: 'application/pdf',
    sha256: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2'
  }, adminToken);
  if (uploadRes.status === 201 && uploadRes.data.data.title === 'Test Deployment Protocol v1') {
    console.log('✓ Document upload passed (201 Created)');
  } else {
    console.error('✗ Document upload failed:', uploadRes);
    failures++;
  }
  const createdDocId = uploadRes.data?.data?.id;

  // 8. Create version 2
  const verRes = await call('POST', `/api/v1/documents/${createdDocId}/versions`, {
    file_name: 'test_protocol_v2.pdf',
    file_size: 48000,
    mime_type: 'application/pdf',
    sha256: 'b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3',
    changelog: 'Added automated sanity checks.'
  }, adminToken);
  if (verRes.status === 201 && verRes.data.data.current_version === 2) {
    console.log('✓ Document version bumped to v2 (201 Created)');
  } else {
    console.error('✗ Version bump failed:', verRes);
    failures++;
  }

  // 9. Flag document
  const flagRes = await call('POST', `/api/v1/documents/${createdDocId}/flag`, {
    reason: 'Routine compliance audit required.'
  }, adminToken);
  if (flagRes.status === 200 && flagRes.data.data.is_flagged === true) {
    console.log('✓ Document flagged passed');
  } else {
    console.error('✗ Document flag failed:', flagRes);
    failures++;
  }

  // 10. Unflag document
  const unflagRes = await call('POST', `/api/v1/documents/${createdDocId}/unflag`, {}, adminToken);
  if (unflagRes.status === 200 && unflagRes.data.data.is_flagged === false) {
    console.log('✓ Document unflagged passed');
  } else {
    console.error('✗ Document unflag failed:', unflagRes);
    failures++;
  }

  // 11. Trash document
  const trashRes = await call('DELETE', `/api/v1/documents/${createdDocId}`, null, adminToken);
  if (trashRes.status === 200) {
    console.log('✓ Document soft deleted to trash');
  } else {
    console.error('✗ Document trash failed:', trashRes);
    failures++;
  }

  // 12. Purge document
  const purgeRes = await call('DELETE', `/api/v1/documents/${createdDocId}/purge`, null, adminToken);
  if (purgeRes.status === 200) {
    console.log('✓ Document permanently purged from database');
  } else {
    console.error('✗ Document purge failed:', purgeRes);
    failures++;
  }

  // 13. Audit logs
  const logsRes = await call('GET', '/api/v1/admin/audit-logs', null, adminToken);
  if (logsRes.status === 200 && logsRes.data.data.data.length > 0) {
    console.log(`✓ Audit logs retrieved (${logsRes.data.data.data.length} records)`);
  } else {
    console.error('✗ Audit logs failed:', logsRes);
    failures++;
  }

  // 14. Admin stats
  const statsRes = await call('GET', '/api/v1/admin/stats', null, adminToken);
  if (statsRes.status === 200 && typeof statsRes.data.data.total_documents === 'number') {
    console.log(`✓ Admin stats retrieved (Total documents: ${statsRes.data.data.total_documents})`);
  } else {
    console.error('✗ Admin stats failed:', statsRes);
    failures++;
  }

  console.log(`\n--- Test Suite Summary: ${failures === 0 ? 'ALL 14 TESTS PASSED (100% SUCCESS)' : failures + ' FAILED'} ---`);
  if (failures > 0) process.exit(1);
}

runApiTests();
