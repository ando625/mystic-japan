<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\StampResource;
use App\Models\Spot;
use App\Models\Stamp;
use App\Services\ProgressService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

// 御朱印帳に表示する御朱印一覧と、ユーザーの獲得状態を扱うControllerです。
class StampController extends Controller
{
    // 未ログインなら未獲得状態、ログイン済みならuser_stampsを見て獲得状態を付けて返します。
    public function index(Request $request, ProgressService $progress): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'season' => ['nullable', 'string', Rule::in(Spot::SEASONS)],
        ]);

        $user = $request->user() ?? Auth::guard('sanctum')->user();

        if ($user) {
            // ログイン済みなら初期進行を補完してから御朱印状態を作ります。
            $progress->ensureInitialSpots($user);
        }

        // user_stampsから「stamp_id => obtained_at」の形で取得します。
        $obtained = $user
            ? $user->stamps()->pluck('user_stamps.obtained_at', 'stamps.id')
            : collect();

        // 御朱印帳では未獲得も表示するため、stampsテーブルは全件取得します。
        // 桜モード以外では、桜限定スポットの御朱印を御朱印帳に出しません。
        $stamps = Stamp::query()
            ->with('spot')
            ->whereHas('spot', fn ($query) => $query->visibleInSeason($validated['season'] ?? null))
            ->orderBy('id')
            ->get();

        $stamps->each(function (Stamp $stamp) use ($obtained): void {
            // Resourceでis_obtained/obtained_atを返せるよう、表示用属性を追加します。
            $stamp->setAttribute('is_obtained', $obtained->has($stamp->id));
            $stamp->setAttribute('obtained_at', $obtained[$stamp->id] ?? null);
        });

        return StampResource::collection($stamps);
    }

    // 認証ユーザー用の御朱印一覧です。内部的にはindexと同じ整形を使います。
    public function mine(Request $request, ProgressService $progress): AnonymousResourceCollection
    {
        $progress->ensureInitialSpots($request->user());

        return $this->index($request, $progress);
    }
}
