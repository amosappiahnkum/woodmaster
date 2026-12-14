<?php

namespace Tests\Feature;

use App\Models\PalletLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class WoodEntryTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private PalletLog $log;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::forceCreate(['name' => 'Tester', 'username' => 'tester',
            'email' => 'tester@test.local', 'password' => bcrypt('secret')]);
        $now = now();
        $species = DB::table('species')->insertGetId(['name' => 'Oak', 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $quality = DB::table('qualities')->insertGetId(['name' => 'A', 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $pallet = DB::table('pallets')->insertGetId(['pallet_number' => 'P-1', 'thickness' => '0.6', 'quality_id' => $quality,
            'species_id' => $species, 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $this->log = PalletLog::create(['pallet_id' => $pallet, 'log_number' => 'L1', 'user_id' => $this->user->id]);
    }

    private function save(array $overrides = [])
    {
        return $this->actingAs($this->user, 'sanctum')->postJson('/api/wood', $overrides + [
            'pallet_log_id' => $this->log->id, 'sub_log' => 'A',
            'length' => 250, 'width' => 30, 'sheets' => 24, 'print_barcode' => 'false',
        ]);
    }

    public function test_records_are_numbered_per_sub_log(): void
    {
        $this->save()->assertCreated()->assertJsonPath('number', 1);
        $this->save()->assertCreated()->assertJsonPath('number', 2);
        $this->save(['sub_log' => 'B'])->assertCreated()->assertJsonPath('number', 1);
        $this->assertSame(18.0, (float) $this->save()->json('square_meter')); // 250 x 30 x 24 / 10000
    }

    public function test_saved_record_is_returned_unwrapped_with_print_result(): void
    {
        // The screens read the record's fields at the top level (not inside "data").
        $this->save()->assertCreated()
            ->assertJsonPath('log', 'L1')
            ->assertJsonPath('sub_log', 'A')
            ->assertJsonPath('print_error', null)
            ->assertJsonMissingPath('data');
    }

    public function test_label_problem_does_not_fail_the_save(): void
    {
        config(['services.printer.host' => null]);

        $this->save(['print_barcode' => 'true'])->assertCreated()
            ->assertJsonPath('number', 1)
            ->assertJsonPath('print_error', fn ($error) => str_contains($error, 'No printer configured'));
        $this->assertDatabaseCount('wood', 1);
    }

    public function test_sub_log_is_required(): void
    {
        foreach (['', 'null', 'undefined'] as $subLog) {
            $this->save(['sub_log' => $subLog])->assertUnprocessable()->assertJsonPath('message', 'Sub log is required');
        }
        $this->assertDatabaseCount('wood', 0);
    }

    public function test_measurements_must_be_numbers(): void
    {
        $this->save(['length' => '25o'])->assertUnprocessable()->assertJsonValidationErrors('length');
        $this->save(['sheets' => 0])->assertUnprocessable()->assertJsonValidationErrors('sheets');
        $this->assertDatabaseCount('wood', 0);
    }

    public function test_a_deleted_log_is_refused(): void
    {
        $this->log->delete();

        $this->save()->assertUnprocessable()->assertJsonValidationErrors('pallet_log_id');
        $this->save(['pallet_log_id' => 999])->assertUnprocessable();
        $this->assertDatabaseCount('wood', 0);
    }
}
