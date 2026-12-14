<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run(): void
    {
        User::updateOrcreate(['username' => 'israelnkum'], [
            'name' => 'Amos Nkum',
            'username' => 'israelnkum',
            'email' => 'admin@admin',
            'password' => Hash::make('p@ssw0rd'),
            'phone_number' => '0249051415'
        ]);
    }
}
