<?php

namespace App\Http\Controllers;

use App\Models\Store;
use App\Models\StoreQR;
use App\Traits\ApiResponseTrait;
use Endroid\QrCode\ErrorCorrectionLevel;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class StoreQRController extends Controller
{
    use ApiResponseTrait, AuthorizesRequests;

    public function index(Request $request, ?Store $store = null): InertiaResponse
    {
        $this->authorize('viewAny', StoreQR::class);
        if ($store?->exists) {
            $this->authorize('viewStoreCodes', [StoreQR::class, $store]);
        }

        $qrs = StoreQR::query()
            ->select(['id', 'store_id', 'status', 'created_at'])
            ->with('store:id,name')
            ->when($store?->exists, fn ($query) => $query->whereBelongsTo($store))
            ->when(! $request->user()->hasRole('super-admin'), fn ($query) => $query->whereHas(
                'store', fn ($stores) => $stores->where('company_id', $request->user()->company_id),
            ))
            ->latest()->orderByDesc('id')->paginate(10)->withQueryString();

        return Inertia::render('stores/qrcodes/index', ['qrs' => $qrs]);
    }

    public function storeQRCodes(Store $store): JsonResponse
    {
        $this->authorize('viewStoreCodes', [StoreQR::class, $store]);

        return $this->success($store->qrCodes()->latest()->orderByDesc('id')->get());
    }

    public function generate(Request $request, Store $store): JsonResponse
    {
        $qr = DB::transaction(function () use ($request, $store): StoreQR {
            $store = Store::query()->lockForUpdate()->findOrFail($store->id);
            $this->authorize('generate', [StoreQR::class, $store]);
            $code = Str::random(32);

            return $store->qrCodes()->create([
                'qr_code' => $code,
                'scan_url' => route('store-qrcodes.open', ['code' => $code]),
                'generated_by' => $request->user()->id,
                'status' => 'active',
            ]);
        });

        return $this->created($qr, 'QR Code generated successfully');
    }

    public function show(StoreQR $qr): JsonResponse
    {
        $this->authorize('view', $qr);

        return $this->success($qr);
    }

    public function download(StoreQR $qr): Response
    {
        $this->authorize('view', $qr);

        $url = route('store-qrcodes.open', ['code' => $qr->qr_code]);
        $image = (new PngWriter)->write(new QrCode($url, errorCorrectionLevel: ErrorCorrectionLevel::High));

        return response($image->getString(), 200, [
            'Content-Type' => $image->getMimeType(),
            'Content-Disposition' => 'attachment; filename="store-qr-'.$qr->id.'.png"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function toggleStatus(Request $request, StoreQR $qr): JsonResponse
    {
        $data = $request->validate(['status' => 'sometimes|required|in:active,inactive']);
        $qr = DB::transaction(function () use ($qr, $data): StoreQR {
            $qr = StoreQR::query()->lockForUpdate()->findOrFail($qr->id);
            $this->authorize('view', $qr);
            $qr->update(['status' => $data['status'] ?? ($qr->status === 'active' ? 'inactive' : 'active')]);

            return $qr;
        });

        return $this->success($qr);
    }

    public function open(string $code): RedirectResponse
    {
        $qr = StoreQR::with('store')->where('qr_code', $code)->where('status', 'active')->firstOrFail();
        $this->authorize('scan', $qr);

        return redirect()->route('stores.show', $qr->store);
    }
}
