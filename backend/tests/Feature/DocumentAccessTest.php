<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Document;
use App\Models\DocumentAccessLog;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentAccessTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $operator;
    protected User $user;
    protected Category $category;
    protected Document $topSecretDoc;
    protected Document $publicDoc;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');

        $this->admin = User::factory()->create([
            'name' => 'Elena Vance',
            'email' => 'elena.vance@apex.corp',
            'role' => 'admin',
            'clearance_level' => 5,
        ]);

        $this->operator = User::factory()->create([
            'name' => 'Marcus Chen',
            'email' => 'marcus.chen@apex.corp',
            'role' => 'operator',
            'clearance_level' => 4,
        ]);

        $this->user = User::factory()->create([
            'name' => 'Sophia Reyes',
            'email' => 'sophia.reyes@apex.corp',
            'role' => 'user',
            'clearance_level' => 2,
        ]);

        $this->category = Category::create([
            'name' => 'Cybersecurity',
            'slug' => 'cybersecurity',
            'description' => 'Security documents',
        ]);

        $this->topSecretDoc = Document::create([
            'title' => 'Prometheus Master Key Protocol',
            'description' => 'Executive level 5 eyes only',
            'category_id' => $this->category->id,
            'user_id' => $this->admin->id,
            'clearance_level' => 5,
            'file_type' => 'pdf',
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $this->topSecretDoc->id,
            'version_number' => 1,
            'file_name' => 'Prometheus_L5.pdf',
            'file_path' => 'documents/dummy_l5.pdf',
            'file_size' => 1048576,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => hash('sha256', 'dummy_l5'),
            'changelog' => 'Initial spec.',
            'uploaded_by' => $this->admin->id,
        ]);

        $this->publicDoc = Document::create([
            'title' => 'General Employee Handbook',
            'description' => 'Public clearance handbook',
            'category_id' => $this->category->id,
            'user_id' => $this->user->id,
            'clearance_level' => 1,
            'file_type' => 'pdf',
            'current_version' => 1,
        ]);

        DocumentVersion::create([
            'document_id' => $this->publicDoc->id,
            'version_number' => 1,
            'file_name' => 'Handbook.pdf',
            'file_path' => 'documents/dummy_handbook.pdf',
            'file_size' => 512000,
            'mime_type' => 'application/pdf',
            'file_hash_sha256' => hash('sha256', 'handbook'),
            'changelog' => 'Initial release.',
            'uploaded_by' => $this->user->id,
        ]);
    }

    public function test_auth_login_issues_sanctum_token(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'elena.vance@apex.corp',
            'password' => 'password',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status',
                'token',
                'user' => ['id', 'name', 'email', 'role', 'clearance_level'],
            ]);
    }

    public function test_admin_can_access_top_secret_document(): void
    {
        $response = $this->actingAs($this->admin)->getJson("/api/v1/documents/{$this->topSecretDoc->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.title', 'Prometheus Master Key Protocol');

        $this->assertDatabaseHas('document_access_logs', [
            'user_id' => $this->admin->id,
            'document_id' => $this->topSecretDoc->id,
            'action' => 'view',
        ]);
    }

    public function test_standard_user_is_forbidden_from_higher_clearance_document(): void
    {
        // Sophia Reyes has Level 2, document requires Level 5
        $response = $this->actingAs($this->user)->getJson("/api/v1/documents/{$this->topSecretDoc->id}");

        $response->assertStatus(403);
    }

    public function test_standard_user_can_access_authorized_clearance_document(): void
    {
        // Sophia Reyes has Level 2, document is Level 1
        $response = $this->actingAs($this->user)->getJson("/api/v1/documents/{$this->publicDoc->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.title', 'General Employee Handbook');
    }

    public function test_document_ingestion_with_file_upload(): void
    {
        $file = UploadedFile::fake()->create('Security_Notice.pdf', 100, 'application/pdf');

        $response = $this->actingAs($this->user)->postJson('/api/v1/documents', [
            'title' => 'Field Safety Guidance',
            'description' => 'Guidelines for field logistics',
            'category_id' => $this->category->id,
            'clearance_level' => 2,
            'file' => $file,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'Field Safety Guidance');

        $this->assertDatabaseHas('documents', [
            'title' => 'Field Safety Guidance',
            'clearance_level' => 2,
        ]);

        $this->assertDatabaseHas('document_versions', [
            'version_number' => 1,
            'file_name' => 'Security_Notice.pdf',
        ]);
    }

    public function test_user_cannot_upload_document_above_own_clearance(): void
    {
        $file = UploadedFile::fake()->create('Secret.pdf', 100, 'application/pdf');

        // Sophia has level 2, tries to create level 4
        $response = $this->actingAs($this->user)->postJson('/api/v1/documents', [
            'title' => 'Unauthorized Document',
            'category_id' => $this->category->id,
            'clearance_level' => 4,
            'file' => $file,
        ]);

        $response->assertStatus(403);
    }

    public function test_document_versioning_increments_and_creates_history(): void
    {
        $newFile = UploadedFile::fake()->create('Handbook_v2.pdf', 200, 'application/pdf');

        $response = $this->actingAs($this->user)->postJson("/api/v1/documents/{$this->publicDoc->id}/versions", [
            'file' => $newFile,
            'changelog' => 'Updated travel reimbursement policy.',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.current_version', 2);

        $this->assertDatabaseHas('document_versions', [
            'document_id' => $this->publicDoc->id,
            'version_number' => 2,
            'file_name' => 'Handbook_v2.pdf',
            'changelog' => 'Updated travel reimbursement policy.',
        ]);
    }

    public function test_operator_can_flag_and_unflag_document(): void
    {
        $response = $this->actingAs($this->operator)->postJson("/api/v1/documents/{$this->publicDoc->id}/flag", [
            'reason' => 'Requires compliance re-certification.',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('documents', [
            'id' => $this->publicDoc->id,
            'is_flagged' => true,
            'flag_reason' => 'Requires compliance re-certification.',
        ]);

        $unflagResponse = $this->actingAs($this->operator)->postJson("/api/v1/documents/{$this->publicDoc->id}/unflag");
        $unflagResponse->assertStatus(200);

        $this->assertDatabaseHas('documents', [
            'id' => $this->publicDoc->id,
            'is_flagged' => false,
            'flag_reason' => null,
        ]);
    }
}
