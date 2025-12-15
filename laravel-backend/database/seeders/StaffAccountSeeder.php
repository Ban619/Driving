<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class StaffAccountSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'staff@example.com'],
            [
                'name' => 'L&S Staff',
                'email' => 'staff@example.com',
                'password' => Hash::make('staffpassword123'), 
                'role' => 'staff',
            ]
        );
        
        $this->command->info('✅ Staff account created: staff@example.com / staffpassword123');
    }
}