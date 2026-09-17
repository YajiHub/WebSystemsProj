<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'category_id',
        'user_id',
        'clearance_level',
        'file_type',
        'is_flagged',
        'flag_reason',
        'flagged_by',
        'is_deleted',
        'deleted_at',
        'current_version',
    ];

    protected function casts(): array
    {
        return [
            'clearance_level' => 'integer',
            'is_flagged' => 'boolean',
            'is_deleted' => 'boolean',
            'deleted_at' => 'datetime',
            'current_version' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function flaggedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'flagged_by');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(DocumentVersion::class)->orderBy('version_number', 'desc');
    }

    public function currentVersionRecord(): HasOne
    {
        return $this->hasOne(DocumentVersion::class)->latestOfMany('version_number');
    }

    public function accessLogs(): HasMany
    {
        return $this->hasMany(DocumentAccessLog::class);
    }

    public function scopeAccessibleBy(Builder $query, User $user): Builder
    {
        if ($user->isAdmin()) {
            return $query;
        }

        return $query->where(function ($q) use ($user) {
            $q->where('clearance_level', '<=', $user->clearance_level)
              ->orWhere('user_id', $user->id);
        });
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_deleted', false);
    }

    public function scopeInTrash(Builder $query): Builder
    {
        return $query->where('is_deleted', true);
    }

    public function scopeFlagged(Builder $query): Builder
    {
        return $query->where('is_flagged', true)->where('is_deleted', false);
    }
}
