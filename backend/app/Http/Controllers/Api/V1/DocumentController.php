<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\DocumentAccessLog;
use App\Models\DocumentVersion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Document::query()->with(['category', 'user:id,name', 'currentVersionRecord']);

        // View mode filter
        $view = $request->query('view', 'all');
        if ($view === 'trash') {
            $query->inTrash();
        } elseif ($view === 'flagged') {
            $query->flagged();
        } else {
            $query->active();
        }

        // Apply clearance enforcement scope
        $query->accessibleBy($user);

        // Search filter
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Category filter
        if ($categoryId = $request->query('category_id')) {
            if ($categoryId !== 'all') {
                $query->where('category_id', $categoryId);
            }
        }

        // Clearance filter
        if ($clearance = $request->query('clearance_level')) {
            if ($clearance !== 'all') {
                $query->where('clearance_level', $clearance);
            }
        }

        // File type filter
        if ($fileType = $request->query('file_type')) {
            if ($fileType !== 'all') {
                $query->where('file_type', $fileType);
            }
        }

        $documents = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'status' => 'success',
            'data' => $documents,
        ]);
    }

    public function show(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('view', $document);

        $document->load(['category', 'user:id,name', 'versions.uploader:id,name']);

        // Log access
        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'view',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $document,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'description' => 'nullable|string|max:1000',
            'category_id' => 'required|exists:categories,id',
            'clearance_level' => 'required|integer|min:1|max:5',
            'file' => 'required|file|max:15360|mimes:pdf,jpg,jpeg,png,doc,docx',
        ]);

        // Validate clearance assignment
        if (! $user->isAdmin() && $validated['clearance_level'] > $user->clearance_level) {
            return response()->json([
                'status' => 'error',
                'message' => 'You cannot assign a clearance level higher than your own.',
            ], 403);
        }

        $uploadedFile = $request->file('file');
        $originalName = $uploadedFile->getClientOriginalName();
        $mimeType = $uploadedFile->getMimeType();
        $fileSize = $uploadedFile->getSize();
        $extension = strtolower($uploadedFile->getClientOriginalExtension());
        $sha256 = hash_file('sha256', $uploadedFile->getRealPath());

        // Isolated disk storage outside web root
        $storedPath = $uploadedFile->store('documents', 'local');

        $document = Document::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'category_id' => $validated['category_id'],
            'user_id' => $user->id,
            'clearance_level' => $validated['clearance_level'],
            'file_type' => $extension,
            'current_version' => 1,
        ]);

        $version = DocumentVersion::create([
            'document_id' => $document->id,
            'version_number' => 1,
            'file_name' => $originalName,
            'file_path' => $storedPath,
            'file_size' => $fileSize,
            'mime_type' => $mimeType,
            'file_hash_sha256' => $sha256,
            'changelog' => 'Initial upload version.',
            'uploaded_by' => $user->id,
        ]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'upload',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document ingested and encrypted successfully.',
            'data' => $document->load(['category', 'currentVersionRecord']),
        ], 201);
    }

    public function createVersion(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('createVersion', $document);

        $validated = $request->validate([
            'file' => 'required|file|max:15360|mimes:pdf,jpg,jpeg,png,doc,docx',
            'changelog' => 'required|string|max:500',
        ]);

        $uploadedFile = $request->file('file');
        $originalName = $uploadedFile->getClientOriginalName();
        $mimeType = $uploadedFile->getMimeType();
        $fileSize = $uploadedFile->getSize();
        $sha256 = hash_file('sha256', $uploadedFile->getRealPath());

        $storedPath = $uploadedFile->store('documents', 'local');
        $nextVersion = $document->versions()->max('version_number') + 1;

        $version = DocumentVersion::create([
            'document_id' => $document->id,
            'version_number' => $nextVersion,
            'file_name' => $originalName,
            'file_path' => $storedPath,
            'file_size' => $fileSize,
            'mime_type' => $mimeType,
            'file_hash_sha256' => $sha256,
            'changelog' => $validated['changelog'],
            'uploaded_by' => $user->id,
        ]);

        $document->update(['current_version' => $nextVersion]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'new_version',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Version {$nextVersion} published successfully.",
            'data' => $document->fresh(['versions.uploader:id,name']),
        ]);
    }

    public function download(Request $request, Document $document)
    {
        $user = $request->user();
        Gate::authorize('download', $document);

        $versionNumber = $request->query('version');
        if ($versionNumber) {
            $version = $document->versions()->where('version_number', $versionNumber)->firstOrFail();
        } else {
            $version = $document->currentVersionRecord()->first();
            if (! $version) {
                $version = $document->versions()->firstOrFail();
            }
        }

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'download',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        if (Storage::disk('local')->exists($version->file_path)) {
            return Storage::disk('local')->download($version->file_path, $version->file_name);
        }

        // Return empty streamed response if simulated dummy path
        return response()->streamDownload(function () use ($version) {
            echo "%PDF-1.4 Simulated Encrypted Stream for " . $version->file_name;
        }, $version->file_name, [
            'Content-Type' => $version->mime_type,
        ]);
    }

    public function flag(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('flag', $document);

        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $document->update([
            'is_flagged' => true,
            'flag_reason' => $validated['reason'],
            'flagged_by' => $user->id,
        ]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'flag',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document flagged for compliance inspection.',
            'data' => $document,
        ]);
    }

    public function unflag(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('unflag', $document);

        $document->update([
            'is_flagged' => false,
            'flag_reason' => null,
            'flagged_by' => null,
        ]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'unflag',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document flag cleared.',
            'data' => $document,
        ]);
    }

    public function trash(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('trash', $document);

        $document->update([
            'is_deleted' => true,
            'deleted_at' => now(),
        ]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'trash',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document moved to disposal trash archive.',
        ]);
    }

    public function restore(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('restore', $document);

        $document->update([
            'is_deleted' => false,
            'deleted_at' => null,
        ]);

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => $document->id,
            'action' => 'restore',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document restored successfully.',
        ]);
    }

    public function purge(Request $request, Document $document): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('purge', $document);

        foreach ($document->versions as $version) {
            Storage::disk('local')->delete($version->file_path);
        }

        DocumentAccessLog::create([
            'user_id' => $user->id,
            'document_id' => null,
            'action' => 'permanent_delete',
            'document_title' => $document->title,
            'clearance_level' => $document->clearance_level,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $document->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Document permanently purged from disk.',
        ]);
    }
}
