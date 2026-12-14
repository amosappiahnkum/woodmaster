<?php

namespace App\Http\Controllers;

use App\Printing\LabelPrinter;
use App\Printing\PrinterException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class PrinterController extends Controller
{
    /**
     * Store the label settings in the printer and calibrate its gap sensor, the same as
     * `php artisan printer:calibrate`. Needed after loading a roll, clearing a jam or
     * pulling the label strip by hand.
     */
    public function calibrate(): JsonResponse
    {
        $printer = LabelPrinter::fromConfig();

        if ($printer->language() !== 'tspl') {
            return response()->json([
                'message' => 'Calibration is only available with PRINTER_LANGUAGE=tspl.',
            ], 422);
        }

        try {
            $status = $printer->status();

            if ($status !== []) {
                return response()->json([
                    'message' => 'Printer not ready: '.implode(', ', $status).'. Fix it on the printer and try again.',
                ], 409);
            }

            $printer->send($printer->calibrationTspl());
        } catch (PrinterException $exception) {
            Log::warning('Printer calibration: '.$exception->getMessage());

            return response()->json(['message' => $exception->getMessage()], 503);
        }

        return response()->json([
            'message' => 'Calibration sent. The printer feeds a few blank labels; that is expected.',
        ]);
    }
}
