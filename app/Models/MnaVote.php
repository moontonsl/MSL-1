<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MnaVote extends Model
{
    use HasFactory;

    protected $table = 'mna_votes';

    protected $fillable = [
        'ml_id',
        'server_id',
        'ign',
        'category',
        'nominee_id',
        'nominee_name',
        'school',
        'ip_address',
    ];
}
