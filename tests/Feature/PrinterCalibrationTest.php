<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class PrinterCalibrationTest extends TestCase
{
    public function test_guests_cannot_calibrate(): void
    {
        $this->postJson('/api/printer/calibrate')->assertUnauthorized();
    }

    public function test_reports_an_unreachable_printer(): void
    {
        // A port nobody listens on, so the printer cannot be reached.
        $server = stream_socket_server('tcp://127.0.0.1:0');
        $port = (int) substr(strrchr(stream_socket_get_name($server, false), ':'), 1);
        fclose($server);
        config(['services.printer.host' => '127.0.0.1', 'services.printer.port' => $port, 'services.printer.language' => 'tspl']);

        $this->actingAs(new User(['name' => 'Tester']), 'sanctum')
            ->postJson('/api/printer/calibrate')
            ->assertStatus(503)
            ->assertJsonPath('message', fn ($message) => str_contains($message, 'Cannot reach the printer'));
    }

    public function test_calibrates_a_ready_printer(): void
    {
        $server = stream_socket_server('tcp://127.0.0.1:0');
        $port = (int) substr(strrchr(stream_socket_get_name($server, false), ':'), 1);
        $pid = pcntl_fork();
        if ($pid === 0) { // fake printer: answer "ready", then accept the calibration job
            $status = stream_socket_accept($server, 5);
            fread($status, 3);
            fwrite($status, "\x00");
            fclose($status);
            $job = stream_socket_accept($server, 5);
            file_put_contents(sys_get_temp_dir().'/printer-job-'.$port, stream_get_contents($job));
            exit(0);
        }
        fclose($server);
        config(['services.printer.host' => '127.0.0.1', 'services.printer.port' => $port, 'services.printer.language' => 'tspl']);

        $this->actingAs(new User(['name' => 'Tester']), 'sanctum')
            ->postJson('/api/printer/calibrate')
            ->assertOk();

        pcntl_waitpid($pid, $exitStatus);
        $job = file_get_contents(sys_get_temp_dir().'/printer-job-'.$port);
        unlink(sys_get_temp_dir().'/printer-job-'.$port);
        $this->assertStringContainsString('GAPDETECT', $job);
    }
}
