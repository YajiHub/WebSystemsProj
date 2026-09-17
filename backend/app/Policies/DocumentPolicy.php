<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;

class DocumentPolicy
{
    public function view(User $user, Document $document): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($document->is_deleted) {
            return $user->isOperator() || $document->user_id === $user->id;
        }

        if ($document->user_id === $user->id) {
            return true;
        }

        return $user->clearance_level >= $document->clearance_level;
    }

    public function download(User $user, Document $document): bool
    {
        return $this->view($user, $document);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Document $document): bool
    {
        if ($user->isAdmin() || $user->isOperator()) {
            return true;
        }

        return $document->user_id === $user->id;
    }

    public function createVersion(User $user, Document $document): bool
    {
        return $this->update($user, $document);
    }

    public function flag(User $user, Document $document): bool
    {
        return $user->isAdmin() || $user->isOperator();
    }

    public function unflag(User $user, Document $document): bool
    {
        return $user->isAdmin() || $user->isOperator();
    }

    public function trash(User $user, Document $document): bool
    {
        if ($user->isAdmin() || $user->isOperator()) {
            return true;
        }

        return $document->user_id === $user->id;
    }

    public function restore(User $user, Document $document): bool
    {
        if ($user->isAdmin() || $user->isOperator()) {
            return true;
        }

        return $document->user_id === $user->id;
    }

    public function purge(User $user, Document $document): bool
    {
        return $user->isAdmin();
    }
}
