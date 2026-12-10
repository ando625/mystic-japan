<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // ログイン・新規登録の回数制限です（routes/api.php の throttle:auth）。
        // 同じメールアドレスとIPの組み合わせごとに、1分に5回まで受け付けます。超えたら429を返します。
        RateLimiter::for('auth', function (Request $request) {
            $email = mb_strtolower((string) $request->input('email'));

            return Limit::perMinute(5)->by($email.'|'.$request->ip())->response(fn () => response()->json([
                'message' => 'ログインの試行回数が多すぎます。1分ほど待ってからお試しください。',
            ], 429));
        });

        // AI旅ガイドの回数制限です（routes/api.php の throttle:ai-guide）。
        // 1人あたり（1分・1日）と、全員あわせた1日の回数を数え、どれかを超えたら429を返します。
        RateLimiter::for('ai-guide', function (Request $request) {
            $userKey = 'user:'.$request->user()?->getAuthIdentifier();
            $tooMany = fn () => response()->json([
                'message' => 'AI旅ガイドへの質問が多すぎます。少し時間をおいてからお試しください。',
            ], 429);

            return [
                Limit::perMinute(config('services.gemini.guide_per_minute'))->by('minute:'.$userKey)->response($tooMany),
                Limit::perDay(config('services.gemini.guide_per_user_per_day'))->by('day:'.$userKey)->response($tooMany),
                Limit::perDay(config('services.gemini.guide_total_per_day'))->by('day:all')->response($tooMany),
            ];
        });
    }
}
