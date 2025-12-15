<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class StudentAccountSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'name' => 'Test Student',
            'email' => 'student@example.com',
            'status' => 'active',
            'password' => Hash::make('studentpassword123'), 
            'role' => 'student',
        ]);
    }
}
