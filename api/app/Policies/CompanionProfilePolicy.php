<?php

namespace App\Policies;

use App\Models\CompanionProfile;
use App\Models\User;

/**
 * Authorizes access and mutations on companion profiles strictly to their owning host.
 */
class CompanionProfilePolicy
{
    /**
     * Determine whether the user can view the companion profile.
     */
    public function view(User $user, CompanionProfile $companion): bool
    {
        return $companion->user_id === $user->id;
    }

    /**
     * Determine whether the user can update the companion profile.
     */
    public function update(User $user, CompanionProfile $companion): bool
    {
        return $companion->user_id === $user->id;
    }

    /**
     * Determine whether the user can delete the companion profile.
     */
    public function delete(User $user, CompanionProfile $companion): bool
    {
        return $companion->user_id === $user->id;
    }
}
