<?php

namespace Tests\Feature;

use App\Models\PalletLog;
use App\Models\User;
use App\Models\Wood;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PalletReportTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private PalletLog $log;

    private string $storage;

    protected function setUp(): void
    {
        parent::setUp();

        // Kept reports go to a folder of this test's own.
        $this->storage = sys_get_temp_dir() . '/wm-report-test-' . uniqid();
        (new Filesystem)->copyDirectory(storage_path('framework'), $this->storage . '/framework');
        $this->app->useStoragePath($this->storage);

        $this->user = User::forceCreate(['name' => 'Tester', 'username' => 'tester',
            'email' => 'tester@test.local', 'password' => bcrypt('secret')]);
        $now = now();
        $species = DB::table('species')->insertGetId(['name' => 'Oak', 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $quality = DB::table('qualities')->insertGetId(['name' => 'A', 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $pallet = DB::table('pallets')->insertGetId(['pallet_number' => 'P-1', 'thickness' => '0.6', 'quality_id' => $quality,
            'species_id' => $species, 'user_id' => $this->user->id, 'created_at' => $now, 'updated_at' => $now]);
        $this->log = PalletLog::create(['pallet_id' => $pallet, 'log_number' => 'L1', 'user_id' => $this->user->id]);

        foreach ([[250, 30, 24], [260, 31, 24]] as $i => [$length, $width, $sheets]) {
            Wood::forceCreate(['pallet_log_id' => $this->log->id, 'sub_log' => 'A', 'number' => $i + 1, 'length' => $length,
                'width' => $width, 'sheets' => $sheets, 'square_meter' => round($length * $width * $sheets / 10000, 2),
                'user_id' => $this->user->id]);
        }
    }

    protected function tearDown(): void
    {
        (new Filesystem)->deleteDirectory($this->storage);

        parent::tearDown();
    }

    private function report(bool $excel = false)
    {
        return $this->actingAs($this->user, 'sanctum')
            ->get('/api/pallet/' . $this->log->pallet_id . '/report?export=' . ($excel ? 'true' : 'false'));
    }

    private function kept(string $type): array
    {
        return glob($this->storage . '/app/reports/pallet-' . $this->log->pallet_id . '/' . $type . '-*.' . $type) ?: [];
    }

    public function test_pdf_is_made_on_the_server_and_kept(): void
    {
        $first = $this->report()->assertOk()
            ->assertHeader('Content-Type', 'application/pdf')
            ->assertHeader('Content-Disposition', 'attachment; filename=Pallet-P-1.pdf');
        $this->assertStringStartsWith('%PDF', $first->getContent());
        $this->assertCount(1, $this->kept('pdf'));

        // An unchanged pallet is given the same file again.
        $this->assertSame($first->getContent(), $this->report()->getContent());
        $this->assertCount(1, $this->kept('pdf'));
    }

    public function test_a_changed_record_gives_a_new_report(): void
    {
        $this->report()->assertOk();
        $before = $this->kept('pdf');

        Wood::query()->first()->update(['length' => 199]);

        $this->report()->assertOk();
        $after = $this->kept('pdf');
        $this->assertCount(1, $after); // the older file is removed
        $this->assertNotSame($before, $after);
    }

    public function test_excel_report_is_kept_too(): void
    {
        $first = $this->report(true)->assertOk()
            ->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            ->assertHeader('Content-Disposition', 'attachment; filename=Pallet-wood-report.xlsx');
        $this->assertStringStartsWith('PK', $first->getContent());
        $this->assertCount(1, $this->kept('xlsx'));
        $this->assertSame($first->getContent(), $this->report(true)->getContent());
    }

    public function test_unknown_pallet_is_not_found(): void
    {
        $this->actingAs($this->user, 'sanctum')->getJson('/api/pallet/9999/report')->assertNotFound();
    }
}
