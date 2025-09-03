<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Banking;
use Illuminate\Http\Request;

class BankingController extends Controller
{
 
    public function index()
    {

        return view('site.banking.index');

    }

    
}
