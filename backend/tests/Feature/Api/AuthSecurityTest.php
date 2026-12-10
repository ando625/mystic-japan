<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_is_rate_limited_after_five_attempts_per_minute(): void
    {
        User::factory()->create(['email' => 'traveler@example.com']);

        // 5回までは通常どおり「メールアドレスまたはパスワードが違う」（422）を返します。
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'email' => 'traveler@example.com',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        // 6回目は回数制限（429）で止まります。
        $this->postJson('/api/login', [
            'email' => 'traveler@example.com',
            'password' => 'wrong-password',
        ])->assertTooManyRequests();
    }

    public function test_rate_limit_is_counted_per_email(): void
    {
        User::factory()->create(['email' => 'first@example.com']);
        User::factory()->create(['email' => 'second@example.com']);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['email' => 'first@example.com', 'password' => 'wrong-password']);
        }

        // 別のメールアドレスは、まだ制限されません。
        $this->postJson('/api/login', [
            'email' => 'second@example.com',
            'password' => 'wrong-password',
        ])->assertUnprocessable();
    }

    public function test_token_expires_after_seven_days(): void
    {
        $user = User::factory()->create(['password' => 'password123']);

        $token = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/me')->assertOk();

        // 7日を過ぎると、同じ通行証ではもう使えません。
        $this->travel(7)->days();
        $this->travel(1)->minutes();
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }
}
