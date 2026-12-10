<?php

namespace Tests\Feature\Api;

use App\Models\Spot;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SakuraSeasonTest extends TestCase
{
    use RefreshDatabase;

    public function test_normal_season_hides_sakura_only_spots(): void
    {
        $this->seed();

        $this->getJson('/api/spots?season=normal')
            ->assertOk()
            ->assertJsonCount(14, 'data')
            ->assertJsonMissing(['name' => '弘前城']);
    }

    public function test_sakura_season_includes_sakura_only_spots_and_images(): void
    {
        $this->seed();

        $response = $this->getJson('/api/spots?season=sakura')->assertOk()->assertJsonCount(18, 'data');

        $spots = collect($response->json('data'))->keyBy('name');
        $this->assertTrue($spots['弘前城']['is_sakura_only']);
        $this->assertFalse($spots['伏見稲荷大社']['is_sakura_only']);
        $this->assertCount(4, $spots['伏見稲荷大社']['sakura_images']);
        $this->assertSame([], $spots['青い池']['sakura_images']);
    }

    public function test_invalid_season_is_rejected(): void
    {
        $this->getJson('/api/spots?season=winter')->assertUnprocessable();
    }

    public function test_stamps_follow_season(): void
    {
        $this->seed();

        $this->getJson('/api/stamps?season=normal')->assertOk()->assertJsonCount(14, 'data');
        $this->getJson('/api/stamps?season=sakura')->assertOk()->assertJsonCount(18, 'data');
    }

    public function test_sakura_spot_has_four_quizzes(): void
    {
        $this->seed();

        $spot = Spot::query()->where('name', '吉野山')->firstOrFail();

        $this->assertSame(4, $spot->quizzes()->count());
        $this->assertNotNull($spot->stamp);
    }

    public function test_sakura_spot_is_bonus_and_not_counted_in_completion(): void
    {
        $this->seed();

        $user = User::factory()->create();
        $sakuraSpot = Spot::query()->where('is_sakura_only', true)->firstOrFail();
        Sanctum::actingAs($user);

        app(ProgressService::class)->unlockSpot($user, $sakuraSpot);

        // 初期解放2件だけが達成率に数えられ、桜限定スポットは母数・解放数のどちらにも入りません。
        $this->getJson('/api/collections')
            ->assertOk()
            ->assertJsonPath('summary.unlocked_count', 2)
            ->assertJsonPath('summary.total_spots', 14);
        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('summary.unlocked_count', 2)
            ->assertJsonPath('summary.total_spots', 14);
    }
}
