<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SovereignBodiesController extends Controller
{

    public function index()
    {
        return view('site.sovereignBodies.index');
    }
    
}
