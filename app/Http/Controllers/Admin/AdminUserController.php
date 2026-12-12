<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\AdminAccountInvitation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminUserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'users' => User::query()->latest()->paginate(20),
            'roles' => array_column(UserRole::cases(), 'value'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
        ]);

        $user = User::query()->create([
            ...$data,
            'password' => Hash::make(Str::random(64)),
        ]);

        if ($this->sendSetupEmail($user)) {
            return back()->with('success', 'User created. An account setup email was sent.');
        }

        return back()->with('warning', 'User created, but the setup email could not be sent. Use “Resend setup email” to try again.');
    }

    public function resendInvitation(User $user): RedirectResponse
    {
        if ($this->sendSetupEmail($user)) {
            return back()->with('success', "A password setup email was sent to {$user->email}.");
        }

        return back()->with('warning', 'The setup email could not be sent. Check the SMTP mail settings and try again.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return back()->with('success', 'User updated.');
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_if(auth()->id() === $user->id, 422, 'You cannot delete your own account.');
        $user->delete();

        return back()->with('success', 'User deleted.');
    }

    private function sendSetupEmail(User $user): bool
    {
        try {
            $token = Password::broker()->createToken($user);
            $setupUrl = route('password.reset', ['token' => $token, 'email' => $user->email]);
            $user->notify(new AdminAccountInvitation($setupUrl));

            return true;
        } catch (Throwable $exception) {
            report($exception);

            return false;
        }
    }
}
