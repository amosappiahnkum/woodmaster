<?php

namespace App\Services;

use App\Models\Pallet;
use Closure;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * Keeps each pallet's built report (PDF or Excel) on the server, so it is only built again
 * when what it shows has changed. Building a report for a large pallet takes seconds, while
 * reading its records takes milliseconds: the file's name is a hash of everything the report
 * shows, so a changed record, log, species or quality (or a new report template) gives a new
 * file, and an unchanged pallet is served straight from disk.
 *
 * A lock per pallet and report type means two people asking for the same report at once do
 * not both build it: the second waits for the first and is given its file.
 *
 * Files live in storage/app/reports, at most one per pallet and report type.
 */
class PalletReportFiles
{
    /** The files whose change changes the reports. */
    private const TEMPLATES = [
        'resources/views/print/pallet/report.blade.php',
        'resources/views/print-layout/print.blade.php',
        'resources/views/components/print-header.blade.php',
        'app/View/Components/PrintHeader.php',
        'app/Exports/PalletWoodsExport.php',
    ];

    /**
     * The report's bytes, built with $build only when there is no file for this content yet.
     *
     * @param  Collection  $woods  the pallet's records, grouped by log number and sub log
     * @param  string  $type  'pdf' or 'xlsx'
     * @param  Closure(): string  $build
     */
    public function get(Pallet $pallet, Collection $woods, string $type, Closure $build): string
    {
        $dir = storage_path('app/reports/pallet-' . $pallet->id);
        $file = $dir . '/' . $type . '-' . $this->fingerprint($pallet, $woods) . '.' . $type;

        if (is_file($file)) {
            return file_get_contents($file);
        }

        try {
            return Cache::lock('pallet-report:' . $pallet->id . ':' . $type, 120)
                ->block(90, fn () => is_file($file) ? file_get_contents($file) : $this->store($dir, $file, $type, $build()));
        } catch (LockTimeoutException) {
            // Another build is taking too long: build this one without waiting longer.
            return $this->store($dir, $file, $type, $build());
        }
    }

    /** A hash of everything the report shows, and of the templates that draw it. */
    private function fingerprint(Pallet $pallet, Collection $woods): string
    {
        $records = [];
        foreach ($woods as $log => $subLogs) {
            foreach ($subLogs as $subLog => $items) {
                foreach ($items as $wood) {
                    $records[] = [$log, $subLog, $wood->id, $wood->number, $wood->sheets, $wood->length,
                        $wood->width, $wood->square_meter];
                }
            }
        }

        $templates = array_map(fn ($path) => @filemtime(base_path($path)), self::TEMPLATES);

        return sha1(serialize([
            $pallet->pallet_number, $pallet->thickness, $pallet->species?->name, $pallet->quality?->name,
            (string) $pallet->created_at, (string) $pallet->custom_created_date, $records, $templates,
        ]));
    }

    /** Writes the file (complete or not at all) and removes this pallet's older one. */
    private function store(string $dir, string $file, string $type, string $bytes): string
    {
        if (! is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        $tmp = $file . '.' . getmypid() . '.tmp';
        if (@file_put_contents($tmp, $bytes) !== false && @rename($tmp, $file)) {
            foreach (glob($dir . '/' . $type . '-*.' . $type) ?: [] as $old) {
                if ($old !== $file) {
                    @unlink($old);
                }
            }
        } else {
            // The report is still given to the user; it is only not kept.
            @unlink($tmp);
            report(new \RuntimeException('Could not keep the pallet report in ' . $dir));
        }

        return $bytes;
    }
}
