<?php

use App\Http\Controllers\Admin\HomeController;
use App\Http\Controllers\Admin\MenuCategoryController;
use App\Http\Controllers\Admin\MenuController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\TableController;
use App\Http\Controllers\Dapur\KitchenController;
use App\Http\Controllers\Kasir\PosController;
use App\Http\Controllers\MidtransWebhookController;
use App\Http\Controllers\QrOrder\QrOrderController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('login'));

Route::get('/dashboard', fn (Request $request) => redirect()->route($request->user()->homeRoute()))
    ->middleware('auth')
    ->name('dashboard');

// Webhook Midtrans: tanpa login, dikecualikan dari CSRF, divalidasi lewat tanda tangan.
Route::post('/midtrans/webhook', MidtransWebhookController::class)->name('midtrans.webhook');

// Pelanggan memesan lewat kode QR meja (tanpa login).
Route::prefix('order')->name('qr-order.')->group(function () {
    Route::get('/{token}', [QrOrderController::class, 'menu'])->name('menu');
    Route::post('/{token}', [QrOrderController::class, 'store'])->name('store')->middleware('throttle:qr-order');
    Route::get('/{token}/status/{order}', [QrOrderController::class, 'status'])->name('status');
});

Route::middleware('auth')->group(function () {

    // Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    // Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    // Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::middleware('role:kasir,admin')->prefix('kasir')->name('kasir.')->group(function () {
        Route::get('/', [PosController::class, 'index'])->name('index');
        Route::get('/order/create', [PosController::class, 'createOrder'])->name('order.create');
        Route::patch('/order/{order}/status', [PosController::class, 'updateStatus'])->name('order.status');
        Route::post('/order', [PosController::class, 'storeOrder'])->name('order.store');
        Route::post('/order/{order}/pay-cash', [PosController::class, 'payCash'])->name('order.pay-cash');
        Route::post('/order/{order}/pay-midtrans', [PosController::class, 'payMidtrans'])->name('order.pay-midtrans');
        Route::post('/order/{order}/check-midtrans', [PosController::class, 'checkMidtransStatus'])->name('order.check-midtrans');
    });

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/', HomeController::class)->name('home');
        Route::resource('tables', TableController::class)->except('show');
        Route::resource('menu-categories', MenuCategoryController::class)->only(['index', 'store', 'destroy']);
        Route::resource('menus', MenuController::class)->except('show');
        Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    });

    Route::middleware('role:dapur,admin')->prefix('dapur')->name('dapur.')->group(function () {
        Route::get('/', [KitchenController::class, 'index'])->name('index');
        Route::patch('/order/{order}/status', [KitchenController::class, 'updateStatus'])->name('order.status');
    });

});

require __DIR__.'/auth.php';
