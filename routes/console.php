<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
|
| This file is where you may define all of your Closure based console
| commands. Each Closure is bound to a command instance allowing a
| simple approach to interacting with each command's IO methods.
|
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
| Label printer. Run inside the container, e.g.:
|   docker compose exec app gosu www-data php artisan printer:calibrate
|   docker compose exec app gosu www-data php artisan printer:test
| Add --dry-run to only show the commands that would be sent.
*/
$sendToPrinter = function ($command, string $payload, string $done) {
    if ($command->option('dry-run')) {
        $command->line($payload);

        return 0;
    }

    $config = config('services.printer');
    $command->info("Sending to {$config['host']}:{$config['port']} ...");

    try {
        \App\Printing\LabelPrinter::fromConfig()->send($payload);
    } catch (\App\Printing\PrinterException $exception) {
        $command->error($exception->getMessage());

        return 1;
    }

    $command->info($done);

    return 0;
};

Artisan::command('printer:calibrate {--dry-run : Show the commands instead of sending them} {--measure : Let the printer measure the label instead of using the .env size}', function () use ($sendToPrinter) {
    $printer = \App\Printing\LabelPrinter::fromConfig();

    if ($printer->language() !== 'tspl') {
        $this->error('Calibration is only available with PRINTER_LANGUAGE=tspl.');

        return 1;
    }

    return $sendToPrinter($this, $printer->calibrationTspl((bool) $this->option('measure')),
        'Settings stored and calibration sent. The printer feeds a few labels; that is expected.');
})->purpose('Store the label settings in the printer and calibrate it (after any PRINTER_* change)');

Artisan::command('printer:test {--dry-run : Show the commands instead of sending them}', function () use ($sendToPrinter) {
    $printer = \App\Printing\LabelPrinter::fromConfig();
    $sample = ['log' => 'L123', 'subLog' => 'A', 'number' => 7, 'length' => 250,
        'width' => 33, 'sheets' => 24, 'squareMeter' => 19.8];
    $payload = $printer->language() === 'zpl' ? $printer->woodLabelZpl($sample) : $printer->woodLabelTspl($sample);

    return $sendToPrinter($this, $payload, 'Test label sent.');
})->purpose('Print one sample wood label');

Artisan::command('printer:status', function () {
    $config = config('services.printer');

    try {
        $status = \App\Printing\LabelPrinter::fromConfig()->status();
    } catch (\App\Printing\PrinterException $exception) {
        $this->error($exception->getMessage());

        return 1;
    }

    if ($status === []) {
        $this->info("Printer at {$config['host']} is ready.");
    } else {
        $this->warn("Printer at {$config['host']}: ".implode(', ', $status));
    }

    return 0;
})->purpose('Show what the label printer reports (ready, paper jam, out of paper, ...)');
