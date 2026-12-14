<?php

namespace Tests\Unit;

use App\Printing\LabelPrinter;
use App\Printing\PrinterException;
use PHPUnit\Framework\TestCase;

class LabelPrinterTest extends TestCase
{
    private const LABEL = [
        'log' => 'L123', 'subLog' => 'A', 'number' => 7, 'length' => 250,
        'width' => 33, 'sheets' => 24, 'squareMeter' => 19.8,
    ];

    private function printer(array $overrides = []): LabelPrinter
    {
        return new LabelPrinter($overrides + [
            'host' => '127.0.0.1', 'port' => 9100, 'timeout' => 2, 'language' => 'tspl', 'dpi' => 203,
            'label_width' => 80.0, 'label_height' => 30.0, 'label_gap' => 3.0, 'direction' => 1,
            'shift_x' => 0, 'shift_y' => 0, 'offset' => 0.0, 'speed' => 4, 'density' => 8,
        ]);
    }

    public function test_print_jobs_carry_only_the_label_content(): void
    {
        $tspl = $this->printer()->woodLabelTspl(self::LABEL);

        // Settings in every job made the printer lose the gap (paper jam).
        $this->assertStringStartsWith("CLS\r\n", $tspl);
        $this->assertStringNotContainsString('SIZE', $tspl);
        $this->assertStringNotContainsString('GAP', $tspl);
        $this->assertStringContainsString('"L123/A-19.8"', $tspl);
        $this->assertStringEndsWith("PRINT 1,1\r\n", $tspl);
    }

    public function test_calibration_stores_settings_then_detects_the_gap_from_env_size(): void
    {
        $this->assertSame(implode("\r\n", [
            'SIZE 80 mm,30 mm', 'GAP 3 mm,0 mm', 'DIRECTION 1,0', 'SHIFT 0', 'OFFSET 0 mm',
            'SPEED 4', 'DENSITY 8', 'SET TEAR ON', 'CODEPAGE 1252', 'GAPDETECT 240,24',
        ])."\r\n", $this->printer()->calibrationTspl());
    }

    public function test_calibration_can_let_the_printer_measure(): void
    {
        $this->assertStringEndsWith("\r\nGAPDETECT\r\n", $this->printer()->calibrationTspl(measure: true));
    }

    public function test_position_adjustments_come_from_config(): void
    {
        $printer = $this->printer(['shift_x' => -8, 'shift_y' => 16, 'offset' => 1.5, 'direction' => 0]);

        $this->assertStringContainsString('TEXT 16,16,"4"', $printer->woodLabelTspl(self::LABEL)); // margin 24 - 8
        $calibration = $printer->calibrationTspl();
        $this->assertStringContainsString("\r\nSHIFT 16\r\n", $calibration);
        $this->assertStringContainsString("\r\nOFFSET 1.5 mm\r\n", $calibration);
        $this->assertStringContainsString("\r\nDIRECTION 0,0\r\n", $calibration);
    }

    public function test_black_mark_rolls_use_the_black_mark_sensor(): void
    {
        $calibration = $this->printer(['sensor' => 'black_mark'])->calibrationTspl();

        $this->assertStringContainsString("\r\nBLINE 3 mm,0 mm\r\n", $calibration);
        $this->assertStringEndsWith("\r\nBLINEDETECT 240,24\r\n", $calibration);
    }

    public function test_reads_the_printer_status(): void
    {
        foreach (["\x00" => [], "\x06" => ['Paper jam', 'Out of paper (labels)']] as $reply => $expected) {
            $server = stream_socket_server('tcp://127.0.0.1:0', $errno, $error);
            $port = (int) substr(strrchr(stream_socket_get_name($server, false), ':'), 1);
            $pid = pcntl_fork();
            if ($pid === 0) { // fake printer: answer the status query
                $connection = stream_socket_accept($server, 2);
                fread($connection, 3) === "\x1B!?" && fwrite($connection, $reply);
                fclose($connection);
                exit(0);
            }
            fclose($server);

            $this->assertSame($expected, $this->printer(['port' => $port])->status());
            pcntl_waitpid($pid, $exitStatus);
        }
    }

    public function test_quotes_and_line_breaks_cannot_break_the_command(): void
    {
        $tspl = $this->printer()->woodLabelTspl(['log' => "A\"B\nC"] + self::LABEL);

        $this->assertStringContainsString('"A\\["]B C/A"', $tspl);
    }

    public function test_zpl_fallback_is_still_available(): void
    {
        $printer = $this->printer(['language' => 'zpl']);

        $this->assertSame('zpl', $printer->language());
        $this->assertStringStartsWith('^XA', $printer->woodLabelZpl(self::LABEL));
    }

    public function test_sends_the_label_to_the_printer_over_tcp(): void
    {
        $server = stream_socket_server('tcp://127.0.0.1:0', $errno, $error);
        $port = (int) substr(strrchr(stream_socket_get_name($server, false), ':'), 1);
        $printer = $this->printer(['port' => $port]);

        $printer->printWoodLabel(self::LABEL);

        $connection = stream_socket_accept($server, 2);
        $received = stream_get_contents($connection);
        fclose($connection);
        fclose($server);

        $this->assertSame($printer->woodLabelTspl(self::LABEL), $received);
    }

    public function test_unreachable_printer_raises_an_error(): void
    {
        $server = stream_socket_server('tcp://127.0.0.1:0', $errno, $error);
        $port = (int) substr(strrchr(stream_socket_get_name($server, false), ':'), 1);
        fclose($server); // nothing listens on this port any more

        $this->expectException(PrinterException::class);
        $this->printer(['port' => $port])->printWoodLabel(self::LABEL);
    }

    public function test_missing_printer_host_raises_an_error(): void
    {
        $this->expectException(PrinterException::class);
        $this->printer(['host' => null])->printWoodLabel(self::LABEL);
    }
}
