<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pallet extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * @var string[]
     */
    protected $fillable = [
        'pallet_number',
        'thickness',
        'quality_id',
        'species_id',
        'user_id',
        'custom_created_date'
    ];

    protected $casts = [
      'custom_created_date' => 'date'
    ];

    /**
     * What PalletResource shows, loaded for the whole list in a few queries (instead of
     * several per pallet, and every wood record of every pallet).
     */
    public function scopeWithTotals(Builder $query): Builder
    {
        return $query->with(['logs', 'species', 'quality'])
            ->withCount('woods')
            ->withSum('woods', 'sheets')
            ->withSum('woods', 'square_meter');
    }

    /**
     * @return BelongsTo
     */
    public function species(): BelongsTo
    {
        return $this->belongsTo(Species::class);
    }

    /**
     * @return BelongsTo
     */
    public function quality(): BelongsTo
    {
        return $this->belongsTo(Quality::class);
    }

    /**
     * @return HasManyThrough
     */
    public function woods(): HasManyThrough
    {
        return $this->hasManyThrough(Wood::class, PalletLog::class);
    }

    /**
     * @return HasMany
     */
    public function logs(): HasMany
    {
        return $this->hasMany(PalletLog::class);
    }
}
