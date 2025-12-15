<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Mail\BookingRejectionEmail;
use App\Models\SessionScore;
use App\Models\SessionStatus;
use App\Models\Feedback;
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'status',
        'score',
        'role',
        'email',
        'password'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function sendRejectionEmail()
    {
        Mail::to($this->email)->send(new BookingRejectionEmail($this));
    }

    public function session_status(){
        return $this->hasMany(SessionStatus::class);
    }
    
    public function sessionScores()
    {
        return $this->hasMany(SessionScore::class);
    }

    public function feedback(){
        return $this->hasMany(feedback::class);
    }
}
