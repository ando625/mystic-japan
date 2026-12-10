<?php

namespace Tests\Feature\Api;

use App\Models\Spot;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UnlockSpotTest extends TestCase
{
    use RefreshDatabase;

    public function test_spot_is_unlocked_once_by_progress_service(): void
    {
        $this->seed();

        $user = User::factory()->create();
        $spot = Spot::query()->where('name', '青い池')->firstOrFail();
        $progress = app(ProgressService::class);

        $first = $progress->unlockSpot($user, $spot);
        $second = $progress->unlockSpot($user, $spot);

        $this->assertSame(100, $first['gained_points']);
        $this->assertFalse($first['already_unlocked']);
        $this->assertSame(0, $second['gained_points']);
        $this->assertTrue($second['already_unlocked']);
        $this->assertDatabaseCount('collections', 1);
    }

    public function test_unlocking_spots_can_grant_achievements(): void
    {
        $this->seed();

        $user = User::factory()->create();
        $progress = app(ProgressService::class);

        Spot::query()
            ->where('category', Spot::CATEGORY_SHRINE_TEMPLE)
            ->limit(3)
            ->get()
            ->each(fn (Spot $spot) => $progress->unlockSpot($user, $spot));

        $this->assertDatabaseHas('user_achievements', [
            'user_id' => $user->id,
        ]);
    }

    public function test_unconditional_unlock_and_visit_endpoints_are_removed(): void
    {
        $this->seed();

        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $spot = Spot::query()->where('is_initially_unlocked', false)->firstOrFail();

        // 条件なしで解放・ポイント獲得できる入口は削除したので、404 になることを確かめます。
        $this->postJson("/api/spots/{$spot->id}/unlock")->assertNotFound();
        $this->postJson("/api/spots/{$spot->id}/visit")->assertNotFound();
        $this->assertDatabaseMissing('collections', ['user_id' => $user->id, 'spot_id' => $spot->id]);
    }
}
