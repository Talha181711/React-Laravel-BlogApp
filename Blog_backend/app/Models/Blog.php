<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;

class Blog extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'category_id',
        'title',
        'slug',
        'excerpt',
        'content',
        'featured_image',
        'status',
        'publish_date',
        'views_count',
        'meta_description',
    ];

    protected $casts = [
        'publish_date' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    protected $appends = [
        'featured_image_url',
        'is_published',
        'formatted_publish_date',
        'likes_count',
        'shares_count',
        'is_liked',
    ];
    /**
     * Get the user that owns the blog post.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the category that the blog post belongs to.
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the tags for the blog post.
     */
    public function tags()
    {
        return $this->belongsToMany(Tag::class, 'blog_tag');
    }
    /** Polymorphic likes */
    public function likes()
    {
        return $this->morphMany(Like::class, 'likeable');
    }

    // ── Accessors (appended to API responses) ───────────────────
    public function getLikesCountAttribute(): int
    {
        return $this->likes()->count();
    }
    /**
     * Returns true if the currently authenticated user has liked this blog.
     */
    public function getIsLikedAttribute(): bool
    {
        if (!Auth::check()) return false;
        return $this->likes()->where('user_id', Auth::id())->exists();
    }
    public function getSharesCountAttribute(): int
    {
        return $this->shares()->count();
    }
    public function shares()
    {
        return $this->hasMany(Share::class);
    }
    /**
     * Get the comments for the blog post.
     */
    public function comments()
{
    return $this->hasMany(Comment::class, 'post_id');
}

    // public function getCommentsCountAttribute(): int
    // {
    //     return $this->comments()->count();
    // }
    /**
     * Scope a query to only include published posts.
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'published')
            ->where('publish_date', '<=', now());
    }

    /**
     * Scope a query to only include draft posts.
     */
    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    /**
     * Scope a query to only include posts by a specific user.
     */
    public function scopeByUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Scope a query to only include posts in a specific category.
     */
    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }

    /**
     * Scope a query to only include posts with a specific tag.
     */
    public function scopeByTag($query, $tagId)
    {
        return $query->whereHas('tags', function ($query) use ($tagId) {
            $query->where('tags.id', $tagId);
        });
    }

    /**
     * Scope a query to search posts by title or content.
     */
    public function scopeSearch($query, $searchTerm)
    {
        return $query->where('title', 'like', "%{$searchTerm}%")
            ->orWhere('excerpt', 'like', "%{$searchTerm}%")
            ->orWhere('content', 'like', "%{$searchTerm}%");
    }

    /**
     * Scope a query to order by most viewed first.
     */
    public function scopeMostViewed($query)
    {
        return $query->orderBy('views_count', 'desc');
    }

    /**
     * Get the featured image URL attribute.
     */
    public function getFeaturedImageUrlAttribute()
    {
        return $this->featured_image
            ? asset('storage/' . $this->featured_image)
            : asset('images/default-blog-image.png');
    }

    /**
     * Get whether the post is published attribute.
     */
    public function getIsPublishedAttribute()
    {
        return $this->status === 'published' && $this->publish_date <= now();
    }

    /**
     * Get the formatted publish date attribute.
     */
    public function getFormattedPublishDateAttribute()
    {
        return $this->publish_date->format('M d, Y');
    }

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName()
    {
        return 'slug';
    }

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-generate slug from title if not provided
        static::creating(function ($model) {
            if (empty($model->slug)) {
                $model->slug = \Illuminate\Support\Str::slug($model->title);
            }
        });

        // Update meta description from excerpt if not provided
        static::creating(function ($model) {
            if (empty($model->meta_description)) {
                $model->meta_description = substr($model->excerpt, 0, 160);
            }
        });

        // Set default publish date if not provided
        static::creating(function ($model) {
            if (empty($model->publish_date)) {
                $model->publish_date = now();
            }
        });
    }
}
