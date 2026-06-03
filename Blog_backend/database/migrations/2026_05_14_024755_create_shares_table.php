<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shares', function (Blueprint $table) {
            $table->id();
            // Optional: track which user shared (null = anonymous/unauthenticated)
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('blog_id')->constrained()->onDelete('cascade');
            // Platform: 'twitter', 'facebook', 'linkedin', 'copy_link', 'native'
            $table->string('platform')->default('copy_link');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shares');
    }
};
