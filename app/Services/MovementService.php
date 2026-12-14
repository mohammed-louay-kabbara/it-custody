<?php

namespace App\Services;

use App\Models\Asset;
use App\Models\Movement;
use App\Models\Voucher;
use App\Support\Labels;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * The single place where an asset changes state.
 * Every change = one Voucher (printable document) + one Movement row per asset.
 * Movements are never edited or deleted: mistakes are corrected with a new movement.
 */
class MovementService
{
    public function run(string $type, array $assetIds, array $data, ?int $userId): Voucher
    {
        return DB::transaction(function () use ($type, $assetIds, $data, $userId) {
            $assets = Asset::whereIn('id', $assetIds)->lockForUpdate()->get();
            if ($assets->isEmpty()) {
                throw ValidationException::withMessages(['asset_ids' => 'لم يتم اختيار أي جهاز.']);
            }

            $date = $data['moved_at'];
            $employeeId = $data['employee_id'] ?? null;
            $notes = $data['notes'] ?? null;

            $holders = $assets->pluck('holder_id')->filter()->unique();
            $voucherEmployee = match (true) {
                $type === 'issue' => $employeeId,
                $type === 'return' && $holders->count() === 1 => $holders->first(),
                default => null,
            };

            $voucher = Voucher::create([
                'number'       => Voucher::nextNumber($type, $date),
                'type'         => $type,
                'employee_id'  => $voucherEmployee,
                'voucher_date' => $date,
                'notes'        => $notes,
                'created_by'   => $userId,
            ]);

            foreach ($assets as $a) {
                $from = $a->holder_id;
                $movementType = $type;
                $to = null;

                switch ($type) {
                    case 'receive':
                        break;
                    case 'issue':
                        $this->need($a, ['in_stock', 'assigned']);
                        if ($a->status === 'assigned') {
                            if ((int) $a->holder_id === (int) $employeeId) {
                                throw ValidationException::withMessages(['asset_ids' => "الجهاز {$a->tag} موجود أصلاً بعهدة هذا الموظف."]);
                            }
                            $movementType = 'transfer';
                        }
                        $a->status = 'assigned';
                        $a->holder_id = $employeeId;
                        $to = $employeeId;
                        break;
                    case 'return':
                        $this->need($a, ['assigned']);
                        $a->status = 'in_stock';
                        $a->holder_id = null;
                        break;
                    case 'maintenance_out':
                        $this->need($a, ['in_stock', 'assigned']);
                        $a->status = 'maintenance';
                        $a->holder_id = null;
                        break;
                    case 'maintenance_in':
                        $this->need($a, ['maintenance']);
                        $a->status = 'in_stock';
                        break;
                    case 'write_off':
                        $this->need($a, ['in_stock', 'assigned', 'maintenance']);
                        $a->status = 'written_off';
                        $a->holder_id = null;
                        break;
                    default:
                        throw ValidationException::withMessages(['type' => 'نوع عملية غير معروف.']);
                }

                if (!empty($data['condition'])) {
                    $a->condition = $data['condition'];
                }
                $a->save();

                Movement::create([
                    'asset_id'         => $a->id,
                    'voucher_id'       => $voucher->id,
                    'type'             => $movementType,
                    'employee_id'      => $to,
                    'from_employee_id' => $type === 'receive' ? null : $from,
                    'moved_at'         => $date,
                    'condition'        => $a->condition,
                    'notes'            => $notes,
                    'created_by'       => $userId,
                ]);
            }

            return $voucher;
        });
    }

    private function need(Asset $a, array $allowed): void
    {
        if (!in_array($a->status, $allowed, true)) {
            $s = Labels::STATUS[$a->status] ?? $a->status;
            throw ValidationException::withMessages([
                'asset_ids' => "لا يمكن تنفيذ هذه العملية على الجهاز {$a->tag} (حالته الحالية: {$s}).",
            ]);
        }
    }
}
