<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Document;
use App\Models\DocumentAccessLog;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Personas / Users
        $elena = User::create([
            'name' => 'Elena Vance',
            'email' => 'elena.vance@apex.corp',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'clearance_level' => 5,
            'title' => 'Chief Information Security Officer',
            'department' => 'Executive & Cyber Defense',
            'avatar_text' => 'EV',
        ]);

        $marcus = User::create([
            'name' => 'Marcus Chen',
            'email' => 'marcus.chen@apex.corp',
            'password' => Hash::make('password123'),
            'role' => 'operator',
            'clearance_level' => 4,
            'title' => 'Senior Compliance Auditor',
            'department' => 'Legal & Risk Governance',
            'avatar_text' => 'MC',
        ]);

        $sophia = User::create([
            'name' => 'Sophia Reyes',
            'email' => 'sophia.reyes@apex.corp',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'clearance_level' => 2,
            'title' => 'Operations Project Manager',
            'department' => 'Global Operations',
            'avatar_text' => 'SR',
        ]);

        // 2. Seed Categories
        $gov = Category::create([
            'name' => 'Governance & Policies',
            'slug' => 'governance',
            'description' => 'Corporate rules and employee handbooks',
            'badge_color' => 'blue',
        ]);

        $fin = Category::create([
            'name' => 'Financial & Audit',
            'slug' => 'financial',
            'description' => 'Fiscal reports, tax declarations, and quarterly audits',
            'badge_color' => 'emerald',
        ]);

        $sec = Category::create([
            'name' => 'Cybersecurity & Architecture',
            'slug' => 'security',
            'description' => 'Infrastructure topology and cryptographic specs',
            'badge_color' => 'indigo',
        ]);

        $leg = Category::create([
            'name' => 'Legal Contracts',
            'slug' => 'legal',
            'description' => 'Master services agreements and vendor NDAs',
            'badge_color' => 'amber',
        ]);

        $eng = Category::create([
            'name' => 'Engineering Blueprints',
            'slug' => 'engineering',
            'description' => 'Product schematics and API integration guides',
            'badge_color' => 'cyan',
        ]);

        // 3. Seed Documents & Versions
        // Doc 1: Global Information Security Policy (Level 3)
        $doc1 = Document::create([
            'title' => 'Global Information Security Policy (2026-v2)',
            'description' => 'Company-wide data protection, workstation encryption standards, and remote zero-trust access guidelines.',
            'category_id' => $sec->id,
            'user_id' => $elena->id,
            'clearance_level' => 3,
            'file_type' => 'pdf',
            'is_flagged' => false,
            'is_deleted' => false,
            'current_version' => 2,
        ]);

        DocumentVersion::create([
            'document_id' => $doc1->id,
            'version_number' => 2,
            'file_name' => 'Global_Security_Policy_v2.pdf',
            'file_path' => 'documents/1/v2_dummy.pdf',
            'file_size' => 2458120,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => '8e92a4f6d1b73e5c9a03429184cf4e8156db74032d8479e3fae83017a4c9e812',
            'changelog' => 'Added quantum-safe TLS encryption rules and mandate for hardware MFA keys.',
            'uploaded_by' => $elena->id,
        ]);

        DocumentVersion::create([
            'document_id' => $doc1->id,
            'version_number' => 1,
            'file_name' => 'Global_Security_Policy_v1.pdf',
            'file_path' => 'documents/1/v1_dummy.pdf',
            'file_size' => 2104500,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => '1a4b5c7d8e9f0123456789abcdef0123456789abcdef0123456789abcdef0123',
            'changelog' => 'Initial corporate release under 2025 security framework.',
            'uploaded_by' => $elena->id,
        ]);

        // Doc 2: Q4 Fiscal Performance (Level 4)
        $doc2 = Document::create([
            'title' => 'Q4 Fiscal Performance & Balance Sheet',
            'description' => 'Consolidated revenue streams, EBITDA calculations, and operational expense audit results.',
            'category_id' => $fin->id,
            'user_id' => $elena->id,
            'clearance_level' => 4,
            'file_type' => 'pdf',
            'is_flagged' => false,
            'is_deleted' => false,
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $doc2->id,
            'version_number' => 1,
            'file_name' => 'Apex_Q4_Fiscal_Audit.pdf',
            'file_path' => 'documents/2/v1_dummy.pdf',
            'file_size' => 4194304,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => 'f4a7c9381240e5b7218490aefd3451bc72019485abcedf3482019485abcdef12',
            'changelog' => 'Finalized audit report approved by internal accounting oversight.',
            'uploaded_by' => $elena->id,
        ]);

        // Doc 3: Project Prometheus Top Secret (Level 5)
        $doc3 = Document::create([
            'title' => 'Project Prometheus — Master Infrastructure Top Secret Spec',
            'description' => 'Core datacenter failover topologies, air-gapped cold storage protocol, and HSM master key distribution.',
            'category_id' => $sec->id,
            'user_id' => $elena->id,
            'clearance_level' => 5,
            'file_type' => 'pdf',
            'is_flagged' => false,
            'is_deleted' => false,
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $doc3->id,
            'version_number' => 1,
            'file_name' => 'Prometheus_TopSecret_Spec_L5.pdf',
            'file_path' => 'documents/3/v1_dummy.pdf',
            'file_size' => 6815744,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => '3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e',
            'changelog' => 'Executive board sign-off copy. Confidential Level 5 eyes-only.',
            'uploaded_by' => $elena->id,
        ]);

        // Doc 4: Employee Code of Conduct (Level 1)
        $doc4 = Document::create([
            'title' => 'Employee Code of Conduct & Remote Workplace Handbook',
            'description' => 'General employment guidelines, ethics reporting channels, and anti-harassment statutes.',
            'category_id' => $gov->id,
            'user_id' => $sophia->id,
            'clearance_level' => 1,
            'file_type' => 'pdf',
            'is_flagged' => false,
            'is_deleted' => false,
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $doc4->id,
            'version_number' => 1,
            'file_name' => 'Employee_Handbook_2026.pdf',
            'file_path' => 'documents/4/v1_dummy.pdf',
            'file_size' => 1843200,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => '9876543210fedcba0123456789abcdef9876543210fedcba0123456789abcdef',
            'changelog' => 'Annual company-wide revision.',
            'uploaded_by' => $sophia->id,
        ]);

        // Doc 5: Regional Warehouse Operations (Level 2)
        $doc5 = Document::create([
            'title' => 'Regional Warehouse Operations Standard Operating Procedure',
            'description' => 'Logistics routing, inventory scanning procedures, and safety compliance checklists for field staff.',
            'category_id' => $gov->id,
            'user_id' => $sophia->id,
            'clearance_level' => 2,
            'file_type' => 'png',
            'is_flagged' => false,
            'is_deleted' => false,
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $doc5->id,
            'version_number' => 1,
            'file_name' => 'Warehouse_Flow_Diagram_v1.png',
            'file_path' => 'documents/5/v1_dummy.png',
            'file_size' => 945200,
            'mime_type' => 'image/png',
            'file_hash_sha256' => 'c1d2e3f4a5b6c7d8e9f01234567890abcdef1234567890abcdef1234567890ab',
            'changelog' => 'Initial process layout.',
            'uploaded_by' => $sophia->id,
        ]);

        // Doc 6: CloudScale Agreement (Level 3, Flagged)
        $doc6 = Document::create([
            'title' => 'Supplier Master Agreement — CloudScale Data Centers',
            'description' => 'Tier-3 colocation SLA, utility pricing guarantees, and data sovereignty compliance covenants.',
            'category_id' => $leg->id,
            'user_id' => $marcus->id,
            'clearance_level' => 3,
            'file_type' => 'pdf',
            'is_flagged' => true,
            'flag_reason' => 'Pending legal clarification on EU GDPR section 4.2 cross-border data transfer.',
            'flagged_by' => $marcus->id,
            'is_deleted' => false,
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $doc6->id,
            'version_number' => 1,
            'file_name' => 'CloudScale_SLA_Contract.pdf',
            'file_path' => 'documents/6/v1_dummy.pdf',
            'file_size' => 3145728,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => 'b3c4d5e6f7a8b9c0123456789abcdef0123456789abcdef0123456789abcdef1',
            'changelog' => 'Executed vendor draft received from procurement.',
            'uploaded_by' => $marcus->id,
        ]);

        // 4. Seed Audit Logs
        DocumentAccessLog::create([
            'user_id' => $elena->id,
            'document_id' => $doc3->id,
            'action' => 'upload',
            'document_title' => $doc3->title,
            'clearance_level' => 5,
            'ip_address' => '192.168.10.4',
        ]);

        DocumentAccessLog::create([
            'user_id' => $marcus->id,
            'document_id' => $doc6->id,
            'action' => 'flag',
            'document_title' => $doc6->title,
            'clearance_level' => 3,
            'ip_address' => '192.168.10.22',
        ]);

        DocumentAccessLog::create([
            'user_id' => $sophia->id,
            'document_id' => $doc4->id,
            'action' => 'download',
            'document_title' => $doc4->title,
            'clearance_level' => 1,
            'ip_address' => '192.168.10.68',
        ]);
    }
}
