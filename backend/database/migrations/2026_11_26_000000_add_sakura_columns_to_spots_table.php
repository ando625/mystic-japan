<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spots', function (Blueprint $table): void {
            // 桜モードの時に、通常のimagesの代わりに表示する画像パスの配列です。
            $table->json('sakura_images')->nullable()->after('images');
            // trueなら桜モードの時だけ一覧・地図・御朱印帳に出るボーナススポットです。
            $table->boolean('is_sakura_only')->default(false)->after('is_initially_unlocked');
        });
    }

    public function down(): void
    {
        Schema::table('spots', function (Blueprint $table): void {
            $table->dropColumn(['sakura_images', 'is_sakura_only']);
        });
    }
};
