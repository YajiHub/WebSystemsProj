<?php

use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\DocumentController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public Authentication
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Protected Routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Categories
        Route::get('/categories', [CategoryController::class, 'index']);
        Route::post('/categories', [CategoryController::class, 'store']);

        // Documents Core Lifecycle
        Route::get('/documents', [DocumentController::class, 'index']);
        Route::post('/documents', [DocumentController::class, 'store']);
        Route::get('/documents/{document}', [DocumentController::class, 'show']);
        Route::post('/documents/{document}/versions', [DocumentController::class, 'createVersion']);
        Route::get('/documents/{document}/download', [DocumentController::class, 'download']);
        Route::post('/documents/{document}/flag', [DocumentController::class, 'flag']);
        Route::post('/documents/{document}/unflag', [DocumentController::class, 'unflag']);
        Route::delete('/documents/{document}', [DocumentController::class, 'trash']);
        Route::post('/documents/{document}/restore', [DocumentController::class, 'restore']);
        Route::delete('/documents/{document}/purge', [DocumentController::class, 'purge']);

        // Governance & Compliance Audit
        Route::get('/admin/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/admin/stats', [AuditLogController::class, 'stats']);
    });
});
