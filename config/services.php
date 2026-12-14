<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
    ],

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('APP_URL') . '/auth/google/callback',
    ],

    // Label printer (TSC TTP-2410M Pro) reached over raw TCP. See DEPLOYMENT.md.
    'printer' => [
        'host' => env('PRINTER_HOST'),
        'port' => (int) env('PRINTER_PORT', 9100),
        'timeout' => (float) env('PRINTER_TIMEOUT', 5),
        'language' => env('PRINTER_LANGUAGE', 'tspl'), // tspl (native) or zpl (old)
        'dpi' => (int) env('PRINTER_DPI', 203),
        'label_width' => (float) env('PRINTER_LABEL_WIDTH', 80),   // mm
        'label_height' => (float) env('PRINTER_LABEL_HEIGHT', 30), // mm
        'label_gap' => (float) env('PRINTER_LABEL_GAP', 3),        // mm (gap, or black mark height)
        'sensor' => env('PRINTER_SENSOR', 'gap'),                  // gap or black_mark
        'direction' => (int) env('PRINTER_DIRECTION', 1),          // 0 or 1 (flips 180°)
        'shift_x' => (int) env('PRINTER_SHIFT_X', 0),              // dots (8 = 1 mm)
        'shift_y' => (int) env('PRINTER_SHIFT_Y', 0),              // dots (8 = 1 mm)
        'offset' => (float) env('PRINTER_OFFSET', 0),              // mm, where the label stops
        'speed' => (int) env('PRINTER_SPEED', 4),                  // inches/second (2-6); 6 lost the gap in tests
        'density' => (int) env('PRINTER_DENSITY', 6),              // darkness (0-15)
    ],
];
