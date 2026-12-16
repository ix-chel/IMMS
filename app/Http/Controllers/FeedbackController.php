<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFeedbackRequest;
use App\Http\Requests\UpdateFeedbackRequest;
use App\Models\Feedback;
use App\Models\Store;
use App\Services\FeedbackService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class FeedbackController extends Controller
{
    use AuthorizesRequests;

    private const FEEDBACK_TYPES = [
        ['value' => 'suggestion', 'label' => 'Suggestion'],
        ['value' => 'complaint',  'label' => 'Complaint'],
        ['value' => 'praise',     'label' => 'Compliment'],
    ];

    private const FEEDBACK_STATUSES = [
        ['value' => 'pending',     'label' => 'Pending'],
        ['value' => 'in_progress', 'label' => 'In Progress'],
        ['value' => 'resolved',    'label' => 'Resolved'],
        ['value' => 'closed',      'label' => 'Closed'],
    ];

    public function __construct(private readonly FeedbackService $feedbackService) {}

    public function index(Request $request): InertiaResponse
    {
        $this->authorize('viewAny', Feedback::class);

        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'type' => 'nullable|string|in:'.implode(',', Feedback::TYPES),
            'status' => 'nullable|string|in:'.implode(',', Feedback::STATUSES),
        ]);
        $feedbacks = $this->feedbackService->index($request->user(), $filters);

        return Inertia::render('feedback/index', [
            'feedbackItems' => $feedbacks,
            'filters' => (object) $filters,
            'feedbackTypes' => self::FEEDBACK_TYPES,
            'feedbackStatuses' => self::FEEDBACK_STATUSES,
            'canCreate' => $request->user()->can('create', Feedback::class),
            'canModerate' => $request->user()->hasAnyRole(['super-admin', 'admin']),
        ]);
    }

    public function create(Request $request): InertiaResponse
    {
        $this->authorize('create', Feedback::class);

        $user = $request->user();

        return Inertia::render('feedback/create', [
            'stores' => Store::query()
                ->when(! $user->hasRole('super-admin'), fn ($stores) => $stores->where('company_id', $user->company_id))
                ->orderBy('name')->get(['id', 'name']),
            'feedbackTypes' => self::FEEDBACK_TYPES,
        ]);
    }

    public function store(StoreFeedbackRequest $request): RedirectResponse
    {
        $this->feedbackService->store($request->validated(), $request->user()->id);

        return Redirect::route('dashboard')
            ->with('success', 'Thank you for your feedback!');
    }

    public function show(Feedback $feedback): InertiaResponse
    {
        $this->authorize('view', $feedback);

        return Inertia::render('feedback/show', [
            'feedback' => $this->feedbackDetails($feedback),
        ]);
    }

    public function edit(Feedback $feedback): InertiaResponse
    {
        $this->authorize('moderate', $feedback);

        return Inertia::render('feedback/edit', [
            'feedback' => $this->feedbackDetails($feedback),
            'feedbackStatuses' => self::FEEDBACK_STATUSES,
        ]);
    }

    public function update(UpdateFeedbackRequest $request, Feedback $feedback): RedirectResponse
    {
        $this->feedbackService->update($feedback, $request->validated(), $request->user()->id);

        return Redirect::route('feedback.index')
            ->with('success', 'Feedback updated successfully.');
    }

    public function destroy(Feedback $feedback): RedirectResponse
    {
        $this->authorize('delete', $feedback);
        $this->feedbackService->destroy($feedback);

        return Redirect::route('feedback.index')
            ->with('success', 'Feedback deleted successfully.');
    }

    private function feedbackDetails(Feedback $feedback): array
    {
        $feedback->load(['user:id,name', 'store:id,name']);

        return $feedback->only(['id', 'title', 'type', 'status', 'admin_response', 'created_at', 'user', 'store'])
            + ['comment' => $feedback->message];
    }
}
