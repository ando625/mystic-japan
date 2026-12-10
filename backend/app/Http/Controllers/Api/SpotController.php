<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SpotResource;
use App\Models\Spot;
use App\Services\ProgressService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

// スポット一覧・詳細・解放状態・訪問記録を扱うControllerです。
class SpotController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        // 一覧画面のタブやフィルタから渡される条件だけを受け付けます。
        $validated = $request->validate([
            'category' => ['nullable', 'string', 'max:100'],
            'region' => ['nullable', 'string', 'max:255'],
            'unlocked' => ['nullable', 'boolean'],
            'season' => ['nullable', 'string', Rule::in(Spot::SEASONS)],
        ]);

        // spotsテーブルを起点に、御朱印情報も一緒に取得します。
        // 桜モード以外では、桜限定スポットを一覧から外します。
        $query = Spot::query()
            ->with('stamp')
            ->visibleInSeason($validated['season'] ?? null)
            ->orderBy('id');

        if (! empty($validated['category'])) {
            $query->where('category', $validated['category']);
        }

        if (! empty($validated['region'])) {
            $query->where('region', $validated['region']);
        }

        // tokenがあればログインユーザー、なければnullになります。
        $user = $this->optionalUser($request);

        if ($user && array_key_exists('unlocked', $validated)) {
            // 認証済みの場合だけ、ユーザーごとの解放状態で絞り込みます。
            $spotIds = $user->spotProgress()->where('is_unlocked', true)->pluck('spot_id');
            $validated['unlocked']
                ? $query->whereIn('id', $spotIds)
                : $query->whereNotIn('id', $spotIds);
        }

        // 最後に、各Spotモデルへis_unlockedやstamp.is_obtainedなどの表示用属性を付けます。
        $spots = $query->get();
        $this->markUnlocked($spots, $user);

        return SpotResource::collection($spots);
    }

    public function show(Request $request, Spot $spot): SpotResource
    {
        // 詳細画面では御朱印とクイズ概要も一緒に返し、画面側の追加取得を減らします。
        $spot->load(['stamp', 'quizzes']);

        // 詳細画面でも、ログインユーザーの進行状態を同じ形で注入します。
        $this->markUnlocked(collect([$spot]), $this->optionalUser($request));

        return new SpotResource($spot);
    }

    private function markUnlocked($spots, $user): void
    {
        if (! $user) {
            // 未ログイン時は個人進行を持たないため、すべて未解放扱いで返します。
            $spots->each->setAttribute('is_unlocked', false);

            return;
        }

        // 初期解放スポットを保証してから、ユーザーごとの進行状態をスポットへ注入します。
        app(ProgressService::class)->ensureInitialSpots($user);

        $progress = $user->spotProgress()
            ->whereIn('spot_id', $spots->pluck('id'))
            ->get()
            ->keyBy('spot_id');

        $obtainedStamps = $user->stamps()->pluck('user_stamps.obtained_at', 'stamps.id');
        $answeredQuizIds = $user->quizAnswers()
            ->whereHas('quiz', fn ($query) => $query->whereIn('spot_id', $spots->pluck('id')))
            ->pluck('quiz_id')
            ->values();
        $totalPoints = app(ProgressService::class)->totalPoints($user);

        $spots->each(function (Spot $spot) use ($progress, $obtainedStamps, $answeredQuizIds, $totalPoints): void {
            // Resourceで同じ形に整形できるよう、Modelの一時属性として進行状態を持たせます。
            $spotProgress = $progress->get($spot->id);
            $spot->setAttribute('is_unlocked', (bool) $spotProgress?->is_unlocked);
            $spot->setAttribute('unlocked_at', $spotProgress?->unlocked_at);
            $spot->setAttribute('visited_at', $spotProgress?->visited_at);
            $spot->setAttribute('total_points', $totalPoints);
            $spot->setAttribute('answered_quiz_ids', $answeredQuizIds);

            if ($spot->stamp) {
                $spot->stamp->setAttribute('is_obtained', $obtainedStamps->has($spot->stamp->id));
                $spot->stamp->setAttribute('obtained_at', $obtainedStamps[$spot->stamp->id] ?? null);
            }
        });
    }

    private function optionalUser(Request $request)
    {
        // 通常は$request->user()で取れますが、公開APIでもBearerトークンがあれば拾えるようにしています。
        return $request->user() ?? Auth::guard('sanctum')->user();
    }
}
