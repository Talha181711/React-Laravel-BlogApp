<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use App\Models\Comment;

class BlogController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
        {
            $blogs = Blog::with(['category', 'tags'])
                ->withCount('comments')
                ->where(function ($query) {

                    // Show all published blogs
                    $query->where('status', 'published');

                    // Also show logged-in user's own blogs
                    if (\Auth::check()) {
                        $query->orWhere('user_id', \Auth::id());
                    }
                })
                ->latest('publish_date')
                ->paginate(4);

            return response()->json([
                'success' => true,

                // Actual blogs array
                'blogs' => $blogs->items(),

                // Pagination info
                'pagination' => [
                    'current_page' => $blogs->currentPage(),
                    'last_page' => $blogs->lastPage(),
                    'per_page' => $blogs->perPage(),
                    'total' => $blogs->total(),
                    'next_page_url' => $blogs->nextPageUrl(),
                    'prev_page_url' => $blogs->previousPageUrl(),
                ]
            ]);
        }
        public function myBlogs()
            {
                $blogs = Blog::with(['category', 'tags'])
                    ->withCount('comments')
                    ->where('user_id', auth()->id())
                    ->latest()
                    ->get();

                return response()->json([
                    'success' => true,
                    'blogs' => $blogs
                ]);
            }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        $categories = Category::all();

        return response()->json([
            'success' => true,
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        try {
            // Comprehensive validation
            $validated = $request->validate([
                'title' => [
                    'required',
                    'string',
                    'min:5',
                    'max:200',
                    Rule::unique('blogs', 'title')->ignore(null),
                ],
                'slug' => [
                    'required',
                    'string',
                    'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                    'max:200',
                    Rule::unique('blogs', 'slug')->ignore(null),
                ],
                'excerpt' => [
                    'required',
                    'string',
                    'min:10',
                    'max:500',
                ],
                'content' => [
                    'required',
                    'string',
                    'min:50',
                    'max:50000',
                ],
                'category_id' => [
                    'required',
                    'exists:categories,id',
                ],
                'tags' => [
                    'nullable',
                    'string',
                    'max:500',
                ],
                'status' => [
                    'required',
                    'in:draft,published',
                ],
                'publish_date' => [
                    'nullable',
                    'date',
                    'date_format:Y-m-d',
                    'after_or_equal:today',
                ],
                'featured_image' => [
                    'nullable',
                    'image',
                    'mimes:jpeg,png,webp,gif',
                    'max:2048', // 2MB in kilobytes
                ],
            ], [
                'title.required' => 'Blog title is required.',
                'title.min' => 'Title must be at least 5 characters long.',
                'title.max' => 'Title cannot exceed 200 characters.',
                'title.unique' => 'A blog with this title already exists.',
                'slug.required' => 'Blog slug is required.',
                'slug.regex' => 'Slug can only contain lowercase letters, numbers, and hyphens.',
                'slug.unique' => 'This slug is already taken.',
                'excerpt.required' => 'Short excerpt is required.',
                'excerpt.min' => 'Excerpt must be at least 10 characters long.',
                'excerpt.max' => 'Excerpt cannot exceed 500 characters.',
                'content.required' => 'Blog content is required.',
                'content.min' => 'Content must be at least 50 characters long.',
                'content.max' => 'Content cannot exceed 50,000 characters.',
                'category_id.required' => 'Please select a category.',
                'category_id.exists' => 'The selected category does not exist.',
                'status.required' => 'Please select a publish status.',
                'status.in' => 'Invalid publish status.',
                'publish_date.date' => 'Invalid date format.',
                'publish_date.after_or_equal' => 'Cannot publish to a past date.',
                'featured_image.image' => 'The featured image must be a valid image file.',
                'featured_image.mimes' => 'Featured image must be JPEG, PNG, WebP, or GIF.',
                'featured_image.max' => 'Featured image cannot exceed 5MB.',
                'featured_image.dimensions' => 'Featured image must be at least 800x600 pixels.',
            ]);

            // Handle featured image upload
            $imagePath = null;
            if ($request->hasFile('featured_image')) {
                // Store image in public disk under 'blogs' directory
                $imagePath = $request->file('featured_image')->store(
                    'blogs',
                    'public'
                );
            }

            // Create the blog post
            $blog = Blog::create([
                'user_id' => auth()->id(),
                'title' => $validated['title'],
                'slug' => $validated['slug'],
                'excerpt' => $validated['excerpt'],
                'content' => $validated['content'],
                'category_id' => $validated['category_id'],
                'featured_image' => $imagePath,
                'status' => $validated['status'],
                'publish_date' => $validated['publish_date'] ?? now(),
                'views_count' => 0,
                'meta_description' => substr($validated['excerpt'], 0, 160),
            ]);

            // Handle tags (if provided)
            if (!empty($validated['tags'])) {
                $tagsArray = array_filter(
                    array_map('trim', explode(',', $validated['tags']))
                );

                // Limit to 10 tags
                $tagsArray = array_slice($tagsArray, 0, 10);

                // Create or attach tags
                foreach ($tagsArray as $tagName) {
                    if (strlen($tagName) > 0 && strlen($tagName) <= 50) {
                        $tag = \App\Models\Tag::firstOrCreate(
                            ['name' => $tagName],
                            ['slug' => Str::slug($tagName)]
                        );
                        $blog->tags()->attach($tag->id);
                    }
                }
            }

            // Log activity
            activity()
                ->performedOn($blog)
                ->withProperties(['ip' => request()->ip()])
                ->log('created');

            return response()->json([
                'success' => true,
                'message' => 'Blog post created successfully!',
                'data' => [
                    'id' => $blog->id,
                    'slug' => $blog->slug,
                    'title' => $blog->title,
                    'status' => $blog->status,
                ],
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            // Clean up uploaded file if error occurs
            if (isset($imagePath)) {
                Storage::disk('public')->delete($imagePath);
            }

            \Log::error('Blog creation error: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
                'request_data' => $request->except(['featured_image']),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while creating the blog post. Please try again.',
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     *
     * @param  \App\Models\Blog  $blog
     * @return \Illuminate\Http\Response
     */
    public function show(Blog $blog)
    {
        // Increment view count
        $blog->increment('views_count');

        $blog->load('category', 'tags', 'user');

        // Get related posts
        $relatedPosts = Blog::where('category_id', $blog->category_id)
            ->where('id', '!=', $blog->id)
            ->where('status', 'published')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $blog,
            'related_posts' => $relatedPosts,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  \App\Models\Blog  $blog
     * @return \Illuminate\Http\Response
     */
    public function edit(Blog $blog)
    {
        // Check authorization
        if (auth()->id() !== $blog->user_id && !auth()->user()->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $categories = Category::all();
        $blog->load('tags');

        return response()->json([
            'success' => true,
            'blog' => $blog,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Blog  $blog
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, Blog $blog)
    {
        try {
            // Check authorization
            if (auth()->id() !== $blog->user_id && !auth()->user()->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized',
                ], 403);
            }

            // Validation
            $validated = $request->validate([
                'title' => [
                    'required',
                    'string',
                    'min:5',
                    'max:200',
                    Rule::unique('blogs', 'title')->ignore($blog->id),
                ],
                'slug' => [
                    'required',
                    'string',
                    'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                    'max:200',
                    Rule::unique('blogs', 'slug')->ignore($blog->id),
                ],
                'excerpt' => [
                    'required',
                    'string',
                    'min:10',
                    'max:500',
                ],
                'content' => [
                    'required',
                    'string',
                    'min:50',
                    'max:50000',
                ],
                'category_id' => [
                    'required',
                    'exists:categories,id',
                ],
                'tags' => [
                    'nullable',
                    'string',
                    'max:500',
                ],
                'status' => [
                    'required',
                    'in:draft,published',
                ],
                'publish_date' => [
                    'nullable',
                    'date',
                    'date_format:Y-m-d',
                ],
                'featured_image' => [
                    'nullable',
                    'image',
                    'mimes:jpeg,png,webp,gif',
                    'max:20480', // 2MB in kilobytes
                ],
            ]);

            // Handle featured image update
            if ($request->hasFile('featured_image')) {
                // Delete old image
                if ($blog->featured_image) {
                    Storage::disk('public')->delete($blog->featured_image);
                }

                $imagePath = $request->file('featured_image')->store(
                    'blogs',
                    'public'
                );
                $validated['featured_image'] = $imagePath;
            }

            // Update blog
            $blog->update([
                'title' => $validated['title'],
                'slug' => $validated['slug'],
                'excerpt' => $validated['excerpt'],
                'content' => $validated['content'],
                'category_id' => $validated['category_id'],
                'status' => $validated['status'],
                'publish_date' => $validated['publish_date'] ?? $blog->publish_date,
                'meta_description' => substr($validated['excerpt'], 0, 160),
                ...(isset($validated['featured_image']) ? ['featured_image' => $validated['featured_image']] : []),
            ]);

            // Update tags
            if (isset($validated['tags'])) {
                $blog->tags()->detach();

                $tagsArray = array_filter(
                    array_map('trim', explode(',', $validated['tags']))
                );
                $tagsArray = array_slice($tagsArray, 0, 10);

                foreach ($tagsArray as $tagName) {
                    if (strlen($tagName) > 0 && strlen($tagName) <= 50) {
                        $tag = \App\Models\Tag::firstOrCreate(
                            ['name' => $tagName],
                            ['slug' => Str::slug($tagName)]
                        );
                        $blog->tags()->attach($tag->id);
                    }
                }
            }

            activity()
                ->performedOn($blog)
                ->withProperties(['ip' => request()->ip()])
                ->log('updated');

            return response()->json([
                'success' => true,
                'message' => 'Blog post updated successfully!',
                'data' => $blog,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Blog update error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while updating the blog post.',
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  \App\Models\Blog  $blog
     * @return \Illuminate\Http\Response
     */
    public function destroy(Blog $blog)
    {
        try {
            // Check authorization
            if (auth()->id() !== $blog->user_id && !auth()->user()->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized',
                ], 403);
            }

            // Delete featured image
            if ($blog->featured_image) {
                Storage::disk('public')->delete($blog->featured_image);
            }

            // Detach tags
            $blog->tags()->detach();

            // Delete blog
            $blog->delete();

            return response()->json([
                'success' => true,
                'message' => 'Blog post deleted successfully!',
            ]);

        } catch (\Exception $e) {
            \Log::error('Blog deletion error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting the blog post.',
            ], 500);
        }
    }
     public function toggleLike($id)
    {
       try
       {
         $blog = Blog::findOrFail($id);
        $userId = Auth::id();

        $existing = $blog->likes()->where('user_id', $userId)->first();

        if ($existing) {
            $existing->delete();
            $liked = false;
        } else {
            $blog->likes()->create(['user_id' => $userId]);
            $liked = true;
        }

        return response()->json([
            'liked'       => $liked,
            'likes_count' => $blog->likes()->count(),
        ]);
       } catch (\Exception $e) {

        return response()->json([
            'message' => $e->getMessage(),
            'line' => $e->getLine(),
            'file' => $e->getFile(),
        ], 500);
    }
    }
    //record share
      public function recordShare(Request $request, $id)
    {
        $blog = Blog::findOrFail($id);

        $request->validate([
            'platform' => 'nullable|string|in:twitter,facebook,linkedin,copy_link,native',
        ]);

        $blog->shares()->create([
            'user_id'  => Auth::id(), // null if unauthenticated
            'platform' => $request->platform ?? 'copy_link',
        ]);

        return response()->json([
            'shares_count' => $blog->shares()->count(),
        ]);
    }
    //get comments
    public function getComments($id)
{
    $blog = Blog::findOrFail($id);

    $comments = $blog->comments()
        ->with('user')
        ->latest()
        ->get()
        ->map(fn($c) => [
            'id'         => $c->id,
            'comment'    => $c->comment, // ✅ FIXED HERE
            'created_at' => $c->created_at,
            'user'       => [
                'id'   => $c->user->id,
                'name' => $c->user->name,
            ],
        ]);

    return response()->json([
        'data'  => $comments,
        'total' => $comments->count(),
    ]);
}
    //add comment
     public function addComment(Request $request, $id)
{
    $blog = Blog::findOrFail($id);

    $request->validate([
        'comment' => 'required|string|max:2000',
    ]);

    $comment = $blog->comments()->create([
        'user_id' => Auth::id(),
        'comment' => $request->comment,
    ]);

    $comment->load('user');

    return response()->json([
        'data' => [
            'id'         => $comment->id,
            'comment'    => $comment->comment,
            'created_at' => $comment->created_at,
            'user'       => [
                'id'   => $comment->user->id,
                'name' => $comment->user->name,
            ],
        ],
    ], 201);
}
    //delete comment
public function deleteComment($id)
{
    $comment = Comment::findOrFail($id);

    if ($comment->user_id !== Auth::id()) {
        return response()->json([
            'message' => 'Unauthorized'
        ], 403);
    }

    $comment->delete();

    return response()->json([
        'message' => 'Comment deleted successfully'
    ]);
}
}
