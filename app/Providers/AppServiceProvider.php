<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Em produção o site roda em HTTPS. O servidor da nuvem recebe o HTTPS e repassa
        // para o Laravel em HTTP; sem isso, os links e os assets do Vite sairiam com http://
        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }
    }
}
