<?php

namespace App\Traits;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\HeaderUtils;

trait HasPrint
{
    /** A view drawn as an A4 PDF, as bytes. */
    public function pdfBytes($view, $data, $orientation = 'portrait'): string
    {
        return Pdf::loadView($view, compact('data'))->setPaper('a4', $orientation)->output();
    }

    /** A file download, with the same headers the PDF and Excel libraries send. */
    public function file(string $bytes, string $type, string $filename): Response
    {
        return new Response($bytes, 200, [
            'Content-Type' => $type,
            'Content-Disposition' => HeaderUtils::makeDisposition('attachment', $filename, Str::ascii($filename)),
        ]);
    }
}
