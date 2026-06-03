<?php
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\CategoryController;
use App\Models\User;

Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {

    $request->fulfill();

    return redirect('http://localhost:5173/email-verified');

})->middleware(['signed'])->name('verification.verify');


Route::middleware('auth:sanctum')->post('/email/send-verification', function (Request $request) {

    $user = $request->user();

    if (!$user) {
        return response()->json([
            'status' => false,
            'message' => 'Unauthorized user.'
        ], 401);
    }

    if ($user->hasVerifiedEmail()) {
        return response()->json([
            'status' => true,
            'message' => 'Email already verified.'
        ]);
    }

    $user->sendEmailVerificationNotification();

    return response()->json([
        'status' => true,
        'message' => 'Verification email sent successfully to Mailtrap.'
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
});
// Blog routes
Route::get('blogs', [BlogController::class, 'index']);
Route::get('blogs/{blog}', [BlogController::class, 'show']);
Route::get('/blogs/{id}/comments', [BlogController::class, 'getComments']);
// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/my-blogs', [BlogController::class, 'myBlogs']);
    Route::post('blogs', [BlogController::class, 'store']);
    Route::put('blogs/{blog}', [BlogController::class, 'update']);
    Route::delete('blogs/{blog}', [BlogController::class, 'destroy']);
    Route::get('blogs/{blog}/edit', [BlogController::class, 'edit']);
        // Likes
    Route::post('/blogs/{id}/like',    [BlogController::class, 'toggleLike']);
      // Shares
    Route::post('/blogs/{id}/share',   [BlogController::class, 'recordShare']);
     // Comments
    Route::post('/blogs/{id}/comments',    [BlogController::class, 'addComment']);
    Route::delete('/comments/{id}',        [BlogController::class, 'deleteComment']);
});
Route::get('/categories', [CategoryController::class, 'index']);