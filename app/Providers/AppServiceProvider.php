<?php

namespace App\Providers;

use App\Models\Configuration;
use App\Models\Election;
use App\Models\Key;
use App\Models\Event;
use App\Models\News;
use App\Models\Gallery;
use App\Models\Video;
use App\Models\PublicityBanner;

use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {

        

        Paginator::useBootstrap();
        $response['configuration'] = Configuration::first();
        view()->share($response);
    }
}
