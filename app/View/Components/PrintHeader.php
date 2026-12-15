<?php

namespace App\View\Components;

use App\Models\Pallet;
use Closure;
use Illuminate\Contracts\View\View;
use Illuminate\View\Component;

class PrintHeader extends Component
{
    /**
     * The pallet comes loaded with its species and quality (no queries here).
     */
    public function __construct(public Pallet $pallet)
    {
    }
    /**
     * Get the view / contents that represent the component.
     *
     * @return View|Closure|string
     */
    public function render(): View|string|Closure
    {
        return view('components.print-header', ['pallet' => $this->pallet]);
    }
}
