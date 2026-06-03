<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
class CategorySeeder extends Seeder
{
    public function run()
    {
        $categories = [
            ['name' => 'Technology', 'description' => 'Tech related articles'],
            ['name' => 'Business', 'description' => 'Business insights'],
            ['name' => 'Lifestyle', 'description' => 'Lifestyle tips'],
            ['name' => 'Education', 'description' => 'Educational content'],
            ['name' => 'Marketing', 'description' => 'Marketing strategies'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
