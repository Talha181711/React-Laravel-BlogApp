<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Mail;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/test-mail', function () {
    Mail::raw('Test email from Laravel', function ($message) {
        $message->to('inoxentawan7@gmail.com')
                ->subject('Laravel Test Mail');
    });

    return "Mail sent!";
});