<?php

namespace App\Policies;

use App\Models\Dossier;
use App\Models\User;

/**
 * Authorizes access to generated dining dossiers strictly to their owning host user.
 */
class DossierPolicy
{
    /**
     * Determine whether the user can view the dossier.
     */
    public function view(User $user, Dossier $dossier): bool
    {
        return $dossier->user_id === $user->id;
    }
}
