<?php

namespace Tests\Feature\Admin;

use App\Cms\ResourceRegistry;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AccessTest extends TestCase
{
    use RefreshDatabase;

    private const ADMIN_ONLY = ['pelanggan', 'iklan', 'pengguna'];

    private const REPORTER = ['berita', 'video', 'album'];

    private const CONTRIBUTOR = ['berita'];

    public function test_guests_are_sent_to_login(): void
    {
        $this->get('/admin/berita')->assertRedirect(route('login'));
        $this->get('/admin/media')->assertRedirect(route('login'));
    }

    public function test_account_without_role_sees_no_cms_data(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('overview', null)->where('cms', null));

        $this->actingAs($user)->get('/admin/berita')->assertForbidden();
        $this->actingAs($user)->get('/admin/media')->assertForbidden();
        $this->actingAs($user)->get('/admin/pengaturan')->assertForbidden();
    }

    public function test_deactivated_account_loses_access(): void
    {
        $user = $this->user(UserRole::Admin);
        $user->forceFill(['is_active' => false])->save();

        $this->actingAs($user)->get('/admin/berita')->assertForbidden();
    }

    /**
     * @return array<string, array{UserRole}>
     */
    public static function roles(): array
    {
        return [
            'admin' => [UserRole::Admin],
            'redaktur' => [UserRole::Editor],
            'reporter' => [UserRole::Reporter],
            'kontributor' => [UserRole::Contributor],
        ];
    }

    #[DataProvider('roles')]
    public function test_each_role_only_reaches_its_modules(UserRole $role): void
    {
        $this->seed();
        $user = $this->user($role);

        foreach (ResourceRegistry::keys() as $key) {
            $allowed = match ($role) {
                UserRole::Admin => true,
                UserRole::Editor => ! in_array($key, self::ADMIN_ONLY, true),
                UserRole::Reporter => in_array($key, self::REPORTER, true),
                UserRole::Contributor => in_array($key, self::CONTRIBUTOR, true),
            };

            $this->actingAs($user)->get("/admin/{$key}")->assertStatus($allowed ? 200 : 403);

            if (! $allowed) {
                $this->actingAs($user)->get("/admin/{$key}/tambah")->assertForbidden();
            }
        }

        $this->actingAs($user)->get('/admin/pengaturan')->assertStatus($role === UserRole::Admin ? 200 : 403);
        $this->actingAs($user)->get('/admin/media')->assertOk();
        $this->actingAs($user)->get('/dashboard')->assertOk();
    }

    public function test_role_cannot_be_changed_from_profile_settings(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->patch(route('profile.update'), [
            'name' => 'Nama Baru',
            'email' => $user->email,
            'role' => 'admin',
        ]);

        $this->assertNull($user->refresh()->role);
    }

    private function user(UserRole $role): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => $role])->save();

        return $user;
    }
}
