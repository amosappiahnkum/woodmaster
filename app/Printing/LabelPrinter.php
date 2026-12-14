<?php

namespace App\Printing;

/**
 * Prints wood labels on the networked label printer (TSC TTP-2410M Pro).
 *
 * Labels are sent in TSPL, the printer's native language. The label size, gap and
 * position are stored in the printer by calibrationTspl() (php artisan
 * printer:calibrate); print jobs then carry only the label content. Re-sending the
 * size and gap with every job made this printer lose the gap and report a paper jam
 * on the next label (tested on the TTP-2410M Pro, December 2026).
 *
 * All settings come from config('services.printer'), i.e. the PRINTER_* values in
 * .env. After changing any of them, run printer:calibrate again.
 */
class LabelPrinter
{
    /** Layout below is designed at 203 dpi (8 dots per mm). */
    private const DESIGN_DPI = 203;

    public function __construct(private readonly array $config)
    {
    }

    public static function fromConfig(): self
    {
        return new self(config('services.printer'));
    }

    /**
     * @param array{log: string, subLog: string, number: int|string, length: int|string,
     *              width: int|string, sheets: int|string, squareMeter: float|string} $data
     *
     * @throws PrinterException
     */
    public function printWoodLabel(array $data): void
    {
        $payload = $this->language() === 'zpl'
            ? $this->woodLabelZpl($data)
            : $this->woodLabelTspl($data);

        $this->send($payload);
    }

    /**
     * One wood label in TSPL.
     */
    public function woodLabelTspl(array $data): string
    {
        $width = $this->mmToDots($this->config['label_width']);
        $margin = $this->dots(24);
        $dx = (int) $this->config['shift_x']; // left/right adjustment, in dots
        $font = '4';                // built-in 24 x 32 dot font
        $module = max(1, $this->dots(2));
        $barcode = "{$data['log']}/{$data['subLog']}-{$data['squareMeter']}";

        // Code 128 is at most 11 modules per character + 35 for start/check/stop.
        $barcodeWidth = (11 * strlen($barcode) + 35) * $module;
        $barcodeX = max($margin, intdiv($width - $barcodeWidth, 2)) + $dx;

        $lines = [
            'CLS',
            $this->tsplText($margin + $dx, $this->dots(16), $font, "{$data['log']}/{$data['subLog']}"),
            $this->tsplText($width - $margin - $this->dots(96) + $dx, $this->dots(16), $font, (string) $data['number']),
            sprintf('BARCODE %d,%d,"128",%d,0,0,%d,%d,"%s"',
                $barcodeX, $this->dots(60), $this->dots(100), $module, $module, $this->escape($barcode)),
            $this->tsplText($margin + $dx, $this->dots(184), $font, "{$data['length']}x{$data['width']}"),
            $this->tsplText($this->dots(260) + $dx, $this->dots(184), $font, (string) $data['sheets']),
            $this->tsplText($this->dots(440) + $dx, $this->dots(184), $font, (string) $data['squareMeter']),
            'PRINT 1,1',
        ];

        return implode("\r\n", $lines)."\r\n";
    }

    /**
     * Store the label size, gap, position and print quality in the printer, then
     * calibrate the gap sensor (the printer feeds a few labels). Run after installing
     * the printer, changing the roll type or changing any PRINTER_* setting.
     *
     * By default the printer is told the label length and gap from .env, which is
     * reliable on this roll; $measure lets the printer measure them itself instead.
     */
    public function calibrationTspl(bool $measure = false): string
    {
        $command = $this->usesBlackMark() ? 'BLINEDETECT' : 'GAPDETECT';
        $detect = ! $measure
            // Label length WITHOUT the gap: the printer stores the first value as the label
            // length (passing label + gap made it expect 2 mm too much per label, so it
            // drifted and reported a jam / no paper after a few labels).
            ? sprintf('%s %d,%d', $command,
                $this->mmToDots($this->config['label_height']),
                $this->mmToDots($this->config['label_gap']))
            : $command;

        return implode("\r\n", [...$this->tsplSetup(), $detect])."\r\n";
    }

    /** Status bits returned by <ESC>!? (TSPL real-time status query). */
    public const STATUS_BITS = [
        0x01 => 'Print head open',
        0x02 => 'Paper jam',
        0x04 => 'Out of paper (labels)',
        0x08 => 'Out of ribbon',
        0x10 => 'Paused',
        0x20 => 'Printing',
        0x40 => 'Cover open',
        0x80 => 'Other error',
    ];

    /**
     * Ask the printer for its current status.
     *
     * @return list<string> the active conditions; empty means ready
     *
     * @throws PrinterException
     */
    public function status(): array
    {
        $byte = $this->request("\x1B!?", 1);

        return array_values(array_filter(self::STATUS_BITS,
            fn (int $bit) => (ord($byte) & $bit) !== 0, ARRAY_FILTER_USE_KEY));
    }

    /**
     * The previous ZPL label, kept as a fallback (PRINTER_LANGUAGE=zpl).
     */
    public function woodLabelZpl(array $data): string
    {
        return '^XA'
            ."^CF0,40^FO40,20^FD{$data['log']}/{$data['subLog']}                         {$data['number']}^FS"
            .'^BY3,3,80'
            ."^FO70,60^BC,80,N,N^FD{$data['log']}/{$data['subLog']}-{$data['squareMeter']}^FS"
            ."^CF0,40^FO40,160^FD{$data['length']}x{$data['width']}       {$data['sheets']}          {$data['squareMeter']}^FS"
            .'^XZ';
    }

    /**
     * Send a command and read a reply of $length bytes.
     *
     * @throws PrinterException
     */
    public function request(string $payload, int $length): string
    {
        $reply = '';
        $this->send($payload, function ($socket) use ($length, &$reply) {
            while (strlen($reply) < $length && ! feof($socket)) {
                $chunk = fread($socket, $length - strlen($reply));
                if ($chunk === false || ($chunk === '' && stream_get_meta_data($socket)['timed_out'])) {
                    break;
                }
                $reply .= $chunk;
            }
        });

        if (strlen($reply) < $length) {
            throw new PrinterException('The printer did not answer the status request.');
        }

        return $reply;
    }

    /**
     * @param (callable(resource): void)|null $afterWrite reads a reply before the connection closes
     *
     * @throws PrinterException
     */
    public function send(string $payload, ?callable $afterWrite = null): void
    {
        $host = $this->config['host'] ?? null;
        $port = (int) ($this->config['port'] ?? 9100);
        $timeout = (float) ($this->config['timeout'] ?? 5);

        if (empty($host)) {
            throw new PrinterException('No printer configured (PRINTER_HOST is empty).');
        }

        $socket = @stream_socket_client("tcp://{$host}:{$port}", $errno, $error, $timeout);

        if ($socket === false) {
            throw new PrinterException("Cannot reach the printer at {$host}:{$port} ({$error}).");
        }

        stream_set_timeout($socket, (int) ceil($timeout));

        try {
            for ($written = 0; $written < strlen($payload); $written += $bytes) {
                $bytes = @fwrite($socket, substr($payload, $written));

                if ($bytes === false || $bytes === 0) {
                    throw new PrinterException("The printer at {$host}:{$port} stopped accepting data.");
                }
            }

            if ($afterWrite !== null) {
                $afterWrite($socket);
            }
        } finally {
            fclose($socket);
        }
    }

    /**
     * Gap sensor (see-through gap between labels) or black-mark sensor (black line
     * printed on the back of the liner), from PRINTER_SENSOR.
     */
    public function usesBlackMark(): bool
    {
        return strtolower($this->config['sensor'] ?? 'gap') === 'black_mark';
    }

    public function language(): string
    {
        return strtolower($this->config['language'] ?? 'tspl') === 'zpl' ? 'zpl' : 'tspl';
    }

    /**
     * Label size, gap, position and print quality, stored in the printer by calibration.
     */
    private function tsplSetup(): array
    {
        return [
            sprintf('SIZE %s mm,%s mm', $this->config['label_width'], $this->config['label_height']),
            sprintf('%s %s mm,0 mm', $this->usesBlackMark() ? 'BLINE' : 'GAP', $this->config['label_gap']),
            sprintf('DIRECTION %d,0', $this->config['direction']),
            // SHIFT moves the print relative to the detected gap: negative = up.
            sprintf('SHIFT %d', $this->config['shift_y']),
            sprintf('OFFSET %s mm', $this->config['offset']),
            sprintf('SPEED %d', $this->config['speed']),
            sprintf('DENSITY %d', $this->config['density']),
            'SET TEAR ON', // printed label stops at the tear bar
            'CODEPAGE 1252',
        ];
    }

    private function tsplText(int $x, int $y, string $font, string $text): string
    {
        return sprintf('TEXT %d,%d,"%s",0,1,1,"%s"', $x, $y, $font, $this->escape($text));
    }

    /** TSPL strings: no line breaks, and double quotes written as \["]. */
    private function escape(string $text): string
    {
        return str_replace('"', '\\["]', preg_replace('/[\r\n\t]+/', ' ', $text));
    }

    /** Scale a position designed at 203 dpi to the configured dpi. */
    private function dots(int $designDots): int
    {
        return (int) round($designDots * $this->dpi() / self::DESIGN_DPI);
    }

    private function mmToDots(float $mm): int
    {
        return (int) round($mm * $this->dpi() / 25.4);
    }

    private function dpi(): int
    {
        return (int) ($this->config['dpi'] ?? self::DESIGN_DPI);
    }
}
