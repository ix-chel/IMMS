<?php

namespace App\Services;

use App\Models\QRScanHistory;
use App\Models\StoreQR;
use App\Models\User;
use App\Traits\LogsActivity;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class QRScanService
{
    use LogsActivity;

    /**
     * Process a QR code scan atomically.
     *
     * Lock the code so a status change and a scan cannot race.
     *
     * @throws ModelNotFoundException when QR not found or inactive
     */
    public function scan(string $qrCode, User $user, ?string $notes = null): array
    {
        return DB::transaction(function () use ($qrCode, $user, $notes) {
            $qr = StoreQR::with('store:id,name,company_id')->where('qr_code', $qrCode)
                ->where('status', 'active')
                ->lockForUpdate()
                ->firstOrFail();

            Gate::forUser($user)->authorize('scan', $qr);

            $scan = QRScanHistory::create([
                'store_qr_id' => $qr->id,
                'user_id' => $user->id,
                'scanned_at' => now(),
                'notes' => $notes,
            ]);

            $this->logActivity('qr.scanned', [
                'store_qr_id' => $qr->id,
                'scan_id' => $scan->id,
            ]);

            return [
                'store' => $qr->store,
                'scan' => $scan,
            ];
        });
    }

    public function history(StoreQR $qr, int $perPage = 10)
    {
        return $qr->scanHistories()
            ->with('scanner:id,name')
            ->latest('scanned_at')
            ->orderByDesc('id')
            ->paginate($perPage)->withQueryString();
    }
}
