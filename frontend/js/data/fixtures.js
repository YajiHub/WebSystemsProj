/**
 * Enterprise Demo Fixtures — Document Access Management System (DAMS)
 * Used by MockStorageAdapter for standalone zero-backend demonstration.
 */

export const DEMO_USERS = [
  {
    id: 1,
    name: "Elena Vance",
    email: "elena.vance@apex.corp",
    role: "admin",
    clearanceLevel: 5,
    title: "Chief Information Security Officer",
    department: "Executive & Cyber Defense",
    avatarText: "EV"
  },
  {
    id: 2,
    name: "Marcus Chen",
    email: "marcus.chen@apex.corp",
    role: "operator",
    clearanceLevel: 4,
    title: "Senior Compliance Auditor",
    department: "Legal & Risk Governance",
    avatarText: "MC"
  },
  {
    id: 3,
    name: "Sophia Reyes",
    email: "sophia.reyes@apex.corp",
    role: "user",
    clearanceLevel: 2,
    title: "Operations Project Manager",
    department: "Global Operations",
    avatarText: "SR"
  }
];

export const DEMO_CATEGORIES = [
  { id: 1, name: "Governance & Policies", slug: "governance", description: "Corporate rules and employee handbooks", badgeColor: "blue" },
  { id: 2, name: "Financial & Audit", slug: "financial", description: "Fiscal reports, tax declarations, and quarterly audits", badgeColor: "emerald" },
  { id: 3, name: "Cybersecurity & Architecture", slug: "security", description: "Infrastructure topology and cryptographic specs", badgeColor: "indigo" },
  { id: 4, name: "Legal Contracts", slug: "legal", description: "Master services agreements and vendor NDAs", badgeColor: "amber" },
  { id: 5, name: "Engineering Blueprints", slug: "engineering", description: "Product schematics and API integration guides", badgeColor: "cyan" }
];

export const DEMO_DOCUMENTS = [
  {
    id: 101,
    title: "Global Information Security Policy (2026-v2)",
    description: "Company-wide data protection, workstation encryption standards, and remote zero-trust access guidelines.",
    categoryId: 3,
    userId: 1, // Elena Vance
    authorName: "Elena Vance",
    clearanceLevel: 3,
    fileType: "pdf",
    isFlagged: false,
    flagReason: null,
    isDeleted: false,
    createdAt: "2026-02-14T09:30:00Z",
    currentVersion: 2,
    versions: [
      {
        versionNumber: 2,
        fileName: "Global_Security_Policy_v2.pdf",
        fileSize: 2458120, // ~2.4 MB
        mimeType: "application/pdf",
        sha256: "8e92a4f6d1b73e5c9a03429184cf4e8156db74032d8479e3fae83017a4c9e812",
        changelog: "Added quantum-safe TLS encryption rules and mandate for hardware MFA keys.",
        uploadedBy: "Elena Vance",
        createdAt: "2026-02-14T09:30:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      },
      {
        versionNumber: 1,
        fileName: "Global_Security_Policy_v1.pdf",
        fileSize: 2104500,
        mimeType: "application/pdf",
        sha256: "1a4b5c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef0123",
        changelog: "Initial corporate release under 2025 security framework.",
        uploadedBy: "Elena Vance",
        createdAt: "2025-08-10T14:15:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  },
  {
    id: 102,
    title: "Q4 Fiscal Performance & Balance Sheet",
    description: "Consolidated revenue streams, EBITDA calculations, and operational expense audit results.",
    categoryId: 2,
    userId: 1, // Elena Vance
    authorName: "Elena Vance",
    clearanceLevel: 4,
    fileType: "pdf",
    isFlagged: false,
    flagReason: null,
    isDeleted: false,
    createdAt: "2026-01-20T11:00:00Z",
    currentVersion: 1,
    versions: [
      {
        versionNumber: 1,
        fileName: "Apex_Q4_Fiscal_Audit.pdf",
        fileSize: 4194304,
        mimeType: "application/pdf",
        sha256: "f4a7c9381240e5b7218490aefd3451bc72019485abcedf3482019485abcdef12",
        changelog: "Finalized audit report approved by internal accounting oversight.",
        uploadedBy: "Elena Vance",
        createdAt: "2026-01-20T11:00:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  },
  {
    id: 103,
    title: "Project Prometheus — Master Infrastructure Top Secret Spec",
    description: "Core datacenter failover topologies, air-gapped cold storage protocol, and HSM master key distribution.",
    categoryId: 3,
    userId: 1,
    authorName: "Elena Vance",
    clearanceLevel: 5,
    fileType: "pdf",
    isFlagged: false,
    flagReason: null,
    isDeleted: false,
    createdAt: "2026-03-01T16:45:00Z",
    currentVersion: 1,
    versions: [
      {
        versionNumber: 1,
        fileName: "Prometheus_TopSecret_Spec_L5.pdf",
        fileSize: 6815744,
        mimeType: "application/pdf",
        sha256: "3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e",
        changelog: "Executive board sign-off copy. Confidential Level 5 eyes-only.",
        uploadedBy: "Elena Vance",
        createdAt: "2026-03-01T16:45:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  },
  {
    id: 104,
    title: "Employee Code of Conduct & Remote Workplace Handbook",
    description: "General employment guidelines, ethics reporting channels, and anti-harassment statutes.",
    categoryId: 1,
    userId: 3, // Sophia Reyes
    authorName: "Sophia Reyes",
    clearanceLevel: 1,
    fileType: "pdf",
    isFlagged: false,
    flagReason: null,
    isDeleted: false,
    createdAt: "2026-01-05T08:00:00Z",
    currentVersion: 1,
    versions: [
      {
        versionNumber: 1,
        fileName: "Employee_Handbook_2026.pdf",
        fileSize: 1843200,
        mimeType: "application/pdf",
        sha256: "9876543210fedcba0123456789abcdef9876543210fedcba0123456789abcdef",
        changelog: "Annual company-wide revision.",
        uploadedBy: "Sophia Reyes",
        createdAt: "2026-01-05T08:00:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  },
  {
    id: 105,
    title: "Regional Warehouse Operations Standard Operating Procedure",
    description: "Logistics routing, inventory scanning procedures, and safety compliance checklists for field staff.",
    categoryId: 1,
    userId: 3, // Sophia Reyes
    authorName: "Sophia Reyes",
    clearanceLevel: 2,
    fileType: "png",
    isFlagged: false,
    flagReason: null,
    isDeleted: false,
    createdAt: "2026-02-18T13:20:00Z",
    currentVersion: 2,
    versions: [
      {
        versionNumber: 2,
        fileName: "Warehouse_Flow_Diagram_v2.png",
        fileSize: 945200,
        mimeType: "image/png",
        sha256: "c1d2e3f4a5b6c7d8e9f01234567890abcdef1234567890abcdef1234567890ab",
        changelog: "Updated barcode scanner sync workflow.",
        uploadedBy: "Sophia Reyes",
        createdAt: "2026-02-18T13:20:00Z",
        previewUrl: "https://picsum.photos/800/600"
      },
      {
        versionNumber: 1,
        fileName: "Warehouse_Flow_Diagram_v1.png",
        fileSize: 810000,
        mimeType: "image/png",
        sha256: "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
        changelog: "Initial process layout.",
        uploadedBy: "Sophia Reyes",
        createdAt: "2026-01-12T10:00:00Z",
        previewUrl: "https://picsum.photos/800/600"
      }
    ]
  },
  {
    id: 106,
    title: "Supplier Master Agreement — CloudScale Data Centers",
    description: "Tier-3 colocation SLA, utility pricing guarantees, and data sovereignty compliance covenants.",
    categoryId: 4,
    userId: 2, // Marcus Chen
    authorName: "Marcus Chen",
    clearanceLevel: 3,
    fileType: "pdf",
    isFlagged: true,
    flagReason: "Pending legal clarification on EU GDPR section 4.2 cross-border data transfer.",
    isDeleted: false,
    createdAt: "2026-02-28T15:10:00Z",
    currentVersion: 1,
    versions: [
      {
        versionNumber: 1,
        fileName: "CloudScale_SLA_Contract.pdf",
        fileSize: 3145728,
        mimeType: "application/pdf",
        sha256: "b3c4d5e6f7a8b9c0123456789abcdef0123456789abcdef0123456789abcdef1",
        changelog: "Executed vendor draft received from procurement.",
        uploadedBy: "Marcus Chen",
        createdAt: "2026-02-28T15:10:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  },
  {
    id: 107,
    title: "Deprecated Legacy FTP Ingestion Guide (Archived)",
    description: "Old batch script documentation superseded by S3 direct streaming. Marked for disposal.",
    categoryId: 5,
    userId: 3,
    authorName: "Sophia Reyes",
    clearanceLevel: 2,
    fileType: "pdf",
    isFlagged: false,
    flagReason: "Deleted by user",
    isDeleted: true,
    createdAt: "2025-11-10T09:00:00Z",
    currentVersion: 1,
    versions: [
      {
        versionNumber: 1,
        fileName: "Legacy_FTP_Sync.pdf",
        fileSize: 642000,
        mimeType: "application/pdf",
        sha256: "e5f6a7b8c9d0123456789abcdef0123456789abcdef0123456789abcdef01234",
        changelog: "Archive baseline.",
        uploadedBy: "Sophia Reyes",
        createdAt: "2025-11-10T09:00:00Z",
        previewUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      }
    ]
  }
];

export const DEMO_LOGS = [
  {
    id: 1,
    userName: "Elena Vance",
    userRole: "admin",
    action: "upload",
    documentTitle: "Project Prometheus — Master Infrastructure Top Secret Spec",
    documentId: 103,
    clearanceLevel: 5,
    ipAddress: "192.168.10.4",
    timestamp: "2026-03-01T16:45:00Z"
  },
  {
    id: 2,
    userName: "Marcus Chen",
    userRole: "operator",
    action: "flag",
    documentTitle: "Supplier Master Agreement — CloudScale Data Centers",
    documentId: 106,
    clearanceLevel: 3,
    ipAddress: "192.168.10.22",
    timestamp: "2026-03-01T10:14:00Z"
  },
  {
    id: 3,
    userName: "Sophia Reyes",
    userRole: "user",
    action: "new_version",
    documentTitle: "Regional Warehouse Operations Standard Operating Procedure",
    documentId: 105,
    clearanceLevel: 2,
    ipAddress: "192.168.10.68",
    timestamp: "2026-02-18T13:20:00Z"
  },
  {
    id: 4,
    userName: "Marcus Chen",
    userRole: "operator",
    action: "view",
    documentTitle: "Global Information Security Policy (2026-v2)",
    documentId: 101,
    clearanceLevel: 3,
    ipAddress: "192.168.10.22",
    timestamp: "2026-02-15T11:05:00Z"
  },
  {
    id: 5,
    userName: "Sophia Reyes",
    userRole: "user",
    action: "download",
    documentTitle: "Employee Code of Conduct & Remote Workplace Handbook",
    documentId: 104,
    clearanceLevel: 1,
    ipAddress: "192.168.10.68",
    timestamp: "2026-01-06T14:30:00Z"
  }
];
