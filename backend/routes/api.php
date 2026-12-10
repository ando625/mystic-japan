<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\AiGuideController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CollectionController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\SpotController;
use App\Http\Controllers\Api\StampController;
use Illuminate\Support\Facades\Route;

// 認証なしで使えるAPIです。
// 新規登録・ログインは、まだトークンを持っていないユーザーが呼ぶ入口です。
// パスワードの総当たりを防ぐため、回数制限（throttle:auth）を付けています。
Route::middleware('throttle:auth')->group(function (): void {
    // 登録は、大量のアカウント作成を防ぐため、接続元ごとの回数制限（throttle:register）も付けます。
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/login', [AuthController::class, 'login']);
});

// 公開データ取得APIです。
// 未ログインでもスポット・クイズ・御朱印の一覧は見られますが、個人の進行状態は保存されません。
Route::get('/spots', [SpotController::class, 'index']);
Route::get('/spots/{spot}', [SpotController::class, 'show'])->name('spots.show');
Route::get('/spots/{spot}/quizzes', [QuizController::class, 'index']);
Route::get('/stamps', [StampController::class, 'index']);

// ここから下はSanctumのBearerトークンが必要なAPIです。
// ユーザーごとの解放状態、クイズ回答、御朱印、称号などDBに保存する処理をまとめています。
Route::middleware('auth:sanctum')->group(function (): void {
    // ログアウトと、自分自身のユーザー情報・進行サマリー取得です。
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // 図鑑・称号・御朱印帳で使う、ログインユーザー専用の進行データ取得APIです。
    Route::get('/collections', [CollectionController::class, 'index']);
    Route::get('/achievements', [AchievementController::class, 'index']);
    Route::get('/me/stamps', [StampController::class, 'mine']);

    // クイズ回答APIです。正解数が条件を満たすと、御朱印獲得とスポット解放まで行います。
    Route::post('/quizzes/{quiz}/answer', [QuizController::class, 'answer']);
    Route::post('/spots/{spot}/quizzes/retry', [QuizController::class, 'retry']);

    // AI旅ガイドAPIです。Next.jsから直接Geminiへ送らず、Laravelでスポット情報を付けて送信します。
    // 無料枠を使い切られないよう、回数を制限します（AppServiceProvider の ai-guide）。
    Route::post('/ai/guide', AiGuideController::class)->middleware('throttle:ai-guide');
});
