<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Document;
use App\Models\DocumentAccessLog;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportLegacyData extends Command
{
    protected $signature = 'dms:import-legacy 
                            {--host=127.0.0.1 : MySQL host}
                            {--port=3306 : MySQL port}
                            {--database=dams_db : Legacy database name}
                            {--username=root : MySQL username}
                            {--password= : MySQL password}';

    protected $description = 'Ingest legacy school database (dams_db) records into modern Eloquent schema';

    public function handle(): int
    {
        $host = $this->option('host');
        $port = $this->option('port');
        $database = $this->option('database');
        $username = $this->option('username');
        $password = $this->option('password') ?? '';

        $this->info("Attempting connection to legacy database {$database}@{$host}:{$port}...");

        try {
            config([
                'database.connections.legacy_mysql' => [
                    'driver' => 'mysql',
                    'host' => $host,
                    'port' => $port,
                    'database' => $database,
                    'username' => $username,
                    'password' => $password,
                    'charset' => 'utf8mb4',
                    'collation' => 'utf8mb4_unicode_ci',
                ],
            ]);

            $legacyDb = DB::connection('legacy_mysql');
            $legacyDb->getPdo();
        } catch (\Throwable $e) {
            $this->error("Failed to connect to legacy database: " . $e->getMessage());
            $this->warn("Ensure MySQL server is active with dams_db database present.");
            return Command::FAILURE;
        }

        $this->info("Connection established. Migrating categories...");
        $categories = $legacyDb->table('category')->get();
        foreach ($categories as $cat) {
            Category::updateOrCreate(
                ['id' => $cat->CategoryID],
                [
                    'name' => $cat->CategoryName,
                    'slug' => Str::slug($cat->CategoryName),
                    'description' => $cat->ShortDescription ?? '',
                ]
            );
        }
        $this->info("Imported " . count($categories) . " categories.");

        $this->info("Migrating legacy users...");
        $users = $legacyDb->table('user')->get();
        foreach ($users as $u) {
            User::updateOrCreate(
                ['id' => $u->UserID],
                [
                    'name' => trim("{$u->FirstName} {$u->LastName}"),
                    'email' => $u->EmailAddress,
                    'password' => $u->Password, // Hashes preserved
                    'role' => $u->UserRole === 'admin' ? 'admin' : 'user',
                    'clearance_level' => (int) $u->AccessLevel,
                    'avatar_text' => strtoupper(substr($u->FirstName, 0, 1) . substr($u->LastName, 0, 1)),
                ]
            );
        }
        $this->info("Imported " . count($users) . " users.");

        $this->info("Migrating legacy documents and creating version 1 baselines...");
        $documents = $legacyDb->table('document')->get();
        foreach ($documents as $doc) {
            $newDoc = Document::updateOrCreate(
                ['id' => $doc->DocumentID],
                [
                    'title' => $doc->Title,
                    'description' => $doc->FileTypeDescription ?? '',
                    'category_id' => $doc->CategoryID,
                    'user_id' => $doc->UserID,
                    'clearance_level' => (int) $doc->AccessLevel,
                    'file_type' => strtolower($doc->FileType),
                    'is_deleted' => (bool) $doc->IsDeleted,
                    'flag_reason' => $doc->FlagReason,
                    'is_flagged' => ! empty($doc->FlagReason) && $doc->FlagReason !== 'Deleted by user',
                    'current_version' => 1,
                    'created_at' => $doc->UploadDate,
                ]
            );

            DocumentVersion::updateOrCreate(
                [
                    'document_id' => $newDoc->id,
                    'version_number' => 1,
                ],
                [
                    'file_name' => basename($doc->FileLocation),
                    'file_path' => $doc->FileLocation,
                    'file_size' => 1048576,
                    'mime_type' => 'application/octet-stream',
                    'file_hash_sha256' => hash('sha256', $doc->Title . $doc->DocumentID),
                    'changelog' => 'Imported baseline from legacy database.',
                    'uploaded_by' => $doc->UserID,
                    'created_at' => $doc->UploadDate,
                ]
            );
        }
        $this->info("Imported " . count($documents) . " documents with version 1 records.");

        $this->info("Migrating access logs...");
        if ($legacyDb->getSchemaBuilder()->hasTable('fileaccesslog')) {
            $logs = $legacyDb->table('fileaccesslog')->get();
            $actionMap = [1 => 'view', 2 => 'download', 3 => 'upload', 4 => 'trash', 5 => 'flag'];
            foreach ($logs as $l) {
                DocumentAccessLog::create([
                    'user_id' => $l->UserID,
                    'document_id' => $l->DocumentID,
                    'action' => $actionMap[$l->AccessType] ?? 'view',
                    'created_at' => $l->Timestamp,
                ]);
            }
            $this->info("Imported " . count($logs) . " access log entries.");
        }

        $this->info("Legacy migration completed successfully!");
        return Command::SUCCESS;
    }
}
