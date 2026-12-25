<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\PostComment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PostComment>
 */
class PostCommentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'post_id' => fn () => Post::query()->inRandomOrder()->value('id'),
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'content' => fake()->sentence(),
        ];
    }
}
