<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class MinisteriesController extends Controller
{
  
    public function index()
    {
        return view('site.ministeries.index');
    }

   
}
