<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Log;

class Barcode
{
    /**
     * @param array $data
     * @return void
     */
    public static function printBarcode(array $data): void
    {
  /*     $printContent = "^XA
                        ^CF0,40
                        ^FO80,10^FD".$data['log']."/".$data['subLog']."                ".$data['number']."^FS
                        ^CF0,30
                        ^FX Third section with bar code.
                        ^BY2,2,40
                        ^FO300,50^BC,60,N,N
                        ^FD".$data['log']."/".$data['subLog']."-".$data['squareMeter']."^FS
                        ^CF0,40
                        ^FO90,120^FD".$data['length']."x".$data['width']."         ".$data['sheets']."            ".$data['squareMeter']."^FS
                        ^XZ";
*/
	
	
// working version
$printContent = "^XA
                        ^CF0,40
                        ^FO40,20^FD".$data['log']."/".$data['subLog']."                         ".$data['number']."^FS
                        ^CF0,30
                        ^FX Third section with bar code.
                        ^BY3,3,80
                        ^FO70,60^BC,80,N,N
                        ^FD".$data['log']."/".$data['subLog']."-".$data['squareMeter']."^FS
                        ^CF0,40
                        ^FO40,160^FD".$data['length']."x".$data['width']."       ".$data['sheets']."          ".$data['squareMeter']."^FS
                        ^XZ";

	/*$printContent = "^XA
                        ^CF0,20
                        ^FO300,90^FD".$data['log']."/".$data['subLog']."         ".$data['number']."^FS
                        ^CF0,30
                        ^FX Third section with bar code.
                        ^BY1,1,80
                        ^FO470,70^BC,90,N,N
                        ^FD".$data['log']."/".$data['subLog']."-".$data['squareMeter']."^FS
                        ^CF0,20
                        ^FO300,170^FD".$data['length']."x".$data['width']."     ".$data['sheets']."   ".$data['squareMeter']."^FS
                        ^XZ";*/

/*$printContent = "^XA
                        ^CF0,40
                        ^FO40,20^FD".$data['log']."/".$data['subLog']."                         ".$data['number']."^FS
                        ^CF0,10
                        ^FX Third section with bar code.
                        ^BY3,3,80
                        ^FO70,58^BC,80,N,N
                        ^FD".$data['log']."/".$data['subLog']."-".$data['squareMeter']."^FS
                        ^CF0,40
                        ^FO40,150^FD".$data['length']."x".$data['width']."       ".$data['sheets']."          ".$data['squareMeter']."^FS
                        ^XZ";
*/
  $printContent = trim($printContent);

        $printerHost = config('services.printer.host');

        if (!empty($printerHost) && !empty($printContent)) {
            ZplPrinter::printer($printerHost, config('services.printer.port'))->send($printContent);
        } else {
            Log::warning('Barcode not printed: printer host or content missing.', ['printer_host' => $printerHost]);
        }
    }
}
