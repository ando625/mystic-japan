<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\HttpFoundation\Response;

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

        // 新規登録の回数制限です（routes/api.php の throttle:register）。
        // メールアドレスを変えながら大量に登録されないよう、同じ接続元からの登録を1時間に3件までにします。
        // 入力ミスで登録できなかった分は数えません。
        RateLimiter::for('register', function (Request $request) {
            // 本番では $request->ip() が Render の中継サーバーになり、全員が同じ接続元に見えてしまいます。
            // 手前の Cloudflare が付ける CF-Connecting-IP で見分けます（X-Forwarded-For は利用者が偽の値を混ぜられます）。
            $clientIp = $request->header('CF-Connecting-IP') ?? $request->ip();

            return Limit::perHour(3)
                ->by($clientIp)
                ->after(fn (Response $response) => $response->getStatusCode() === 201)
                ->response(fn () => response()->json([
                    'message' => '新規登録の回数が多すぎます。1時間ほど待ってからお試しください。',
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
