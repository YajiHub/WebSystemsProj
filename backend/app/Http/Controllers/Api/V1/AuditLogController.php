<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\DocumentAccessLog;
use App\Models\DocumentVersion;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->isAdmin() && ! $user->isOperator()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden: Security audit trails are restricted to Administrator and Operator clearance.',
            ], 403);
        }

        $logs = DocumentAccessLog::with('user:id,name,role')
            ->orderBy('id', 'desc')
            ->paginate(30);

        return response()->json([
            'status' => 'success',
            'data' => $logs,
        ]);
    }

    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();

        $accessibleDocs = Document::active()->accessibleBy($user);
        $totalDocsCount = $accessibleDocs->count();
        $flaggedCount = Document::flagged()->count();
        $totalStorageBytes = DocumentVersion::sum('file_size');
        $activeUsers = User::count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_documents' => $totalDocsCount,
                'storage_used_bytes' => $totalStorageBytes,
                'flagged_count' => $flaggedCount,
                'active_users' => $activeUsers,
                'user_clearance' => $user->clearance_level,
            ],
        ]);
    }
}
