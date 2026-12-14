<?php

namespace App\Helpers;

use App\Printing\LabelPrinter;
use App\Printing\PrinterException;

class Barcode
{
    /**
     * Print one wood label.
     *
     * @throws PrinterException when the printer is not configured or cannot be reached
     */
    public static function printBarcode(array $data): void
    {
        LabelPrinter::fromConfig()->printWoodLabel($data);
    }
}
