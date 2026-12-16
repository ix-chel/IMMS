<?php

namespace App\Http\Controllers;

use App\Http\Requests\ScanQRRequest;
use App\Models\StoreQR;
use App\Services\QRScanService;
use App\Traits\ApiResponseTrait;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class QRScanController extends Controller
{
    use ApiResponseTrait, AuthorizesRequests;

    public function __construct(private readonly QRScanService $qrScanService) {}

    public function scan(ScanQRRequest $request): JsonResponse
    {
        try {
            $result = $this->qrScanService->scan(
                $request->validated('qr_code'),
                $request->user(),
                $request->validated('notes')
            );
        } catch (ModelNotFoundException) {
            return $this->notFound('QR code not found or inactive');
        }

        return $this->success([
            'store' => $result['store'],
            'scan' => $result['scan'],
        ], 'QR Code scanned successfully');
    }

    /**
     * Get scan history for a given StoreQR.
     */
    public function history(Request $request, StoreQR $qr): JsonResponse
    {
        $this->authorize('view', $qr);
        $data = $request->validate(['per_page' => 'sometimes|required|integer|min:1|max:100']);

        $history = $this->qrScanService->history($qr, (int) ($data['per_page'] ?? 10));

        return $this->success($history);
    }
}
