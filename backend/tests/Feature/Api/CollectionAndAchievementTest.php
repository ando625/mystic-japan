<?php

namespace Tests\Feature\Api;

use App\Models\Spot;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CollectionAndAchievementTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_user_starts_with_no_unlocked_spots(): void
    {
        $this->seed();

        $token = $this->postJson('/api/register', [
            'name' => '旅人',
            'email' => 'new-traveler@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated()->json('token');

        $this->withToken($token)->getJson('/api/collections')
            ->assertOk()
            ->assertJsonPath('summary.unlocked_count', 0)
            ->assertJsonPath('summary.completion_rate', 0)
            ->assertJsonCount(0, 'data');

        // 未解放の青い池も、クイズに3問正解すれば解放されます。
        $spot = Spot::query()->where('name', '青い池')->firstOrFail();
        foreach ($spot->quizzes()->take(3)->get() as $quiz) {
            $this->withToken($token)->postJson("/api/quizzes/{$quiz->id}/answer", [
                'selected_option' => $quiz->correct_option,
            ])->assertSuccessful();
        }

        $this->withToken($token)->getJson('/api/collections')
            ->assertJsonPath('summary.unlocked_count', 1)
            ->assertJsonPath('data.0.name', '青い池');
    }

    public function test_collection_summary_returns_unlocked_spots(): void
    {
        $this->seed();

        $user = User::factory()->create();
        $spot = Spot::query()->firstOrFail();
        Sanctum::actingAs($user);

        app(ProgressService::class)->unlockSpot($user, $spot);

        $response = $this->getJson('/api/collections');

        $response->assertOk()
            ->assertJsonPath('summary.unlocked_count', 1)
            ->assertJsonPath('summary.total_spots', 14)
            ->assertJsonCount(1, 'data');
    }

    public function test_achievement_list_returns_progress(): void
    {
        $this->seed();

        Sanctum::actingAs(User::factory()->create());

        $response = $this->getJson('/api/achievements');

        $response->assertOk()
            ->assertJsonCount(4, 'data')
            ->assertJsonStructure([
                'data' => [
                    [
                        'title',
                        'is_earned',
                        'progress' => ['current', 'target'],
                    ],
                ],
            ]);
    }
}
