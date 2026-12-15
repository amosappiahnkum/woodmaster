<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PalletResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  Request  $request
     * @return array
     */
    public function toArray($request): array
    {
        $date = $this->custom_created_date ?? $this->created_at;
        return [
            'id' => $this->id,
            'pallet_number' => $this->pallet_number,
            'wood_count' => (int) $this->aggregate('woods_count', fn () => $this->woods()->count()),
            'total_sheets' => (int) $this->aggregate('woods_sum_sheets', fn () => $this->woods()->sum('sheets')),
            'square_meter' => round((float) $this->aggregate('woods_sum_square_meter', fn () => $this->woods()->sum('square_meter')), 2),
            'logs_count' => $this->logs->count(),
            'thickness' => $this->thickness,
            'species' => $this->species->name,
            'quality' => $this->quality->name,
            'quality_id' => $this->quality_id,
            'pallet_logs' => $this->logs,
            'custom_created_date' => Carbon::parse($date)->format('Y-m-d'),
            'species_id' => $this->species_id
        ];
    }

    /**
     * A total the query already worked out (Pallet::withTotals()), or else asked from
     * the database. Never loads every wood record just to count them.
     */
    private function aggregate(string $attribute, callable $query): mixed
    {
        return array_key_exists($attribute, $this->resource->getAttributes())
            ? $this->resource->getAttribute($attribute)
            : $query();
    }
}
