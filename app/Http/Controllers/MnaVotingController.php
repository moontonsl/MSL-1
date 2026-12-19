<?php

namespace App\Http\Controllers;

use App\Models\MnaVote;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class MnaVotingController extends Controller
{
    private function getMlUserPayload(): array
    {
        $mlUser = session('ml_user');
        $isMlAuthenticated = !empty($mlUser);

        return [
            $isMlAuthenticated,
            $mlUser,
            $isMlAuthenticated ? [
                'ml_id' => (string) $mlUser->ml_id,
                'server_id' => isset($mlUser->server_id) ? (string) $mlUser->server_id : null,
                'ign' => $mlUser->ign ?? null,
            ] : null,
        ];
    }

    public function landing(Request $request, string $basePath = '/MNA')
    {
        [$isMlAuthenticated, $mlUser, $mlUserPayload] = $this->getMlUserPayload();

        $votedCount = $isMlAuthenticated
            ? MnaVote::where('ml_id', $mlUser->ml_id)->count()
            : 0;

        return Inertia::render('Awards/MnaLanding', [
            'basePath' => $basePath,
            'isMlAuthenticated' => $isMlAuthenticated,
            'mlUser' => $mlUserPayload,
            'votedCount' => $votedCount,
            'totalCategories' => count(config('mna_voting.categories', [])),
            'votingClosed' => (bool) config('mna_voting.voting_closed', false),
        ]);
    }

    public function group(Request $request, string $groupKey, string $basePath = '/MNA')
    {
        $group = config("mna_voting.groups.{$groupKey}");
        abort_unless($group, 404);

        [$isMlAuthenticated, $mlUser, $mlUserPayload] = $this->getMlUserPayload();

        $userVotes = [];
        if ($isMlAuthenticated) {
            $votes = MnaVote::where('ml_id', $mlUser->ml_id)->get();
            foreach ($votes as $vote) {
                $userVotes[$vote->category] = [
                    'nominee_id' => $vote->nominee_id,
                    'nominee_name' => $vote->nominee_name,
                    'voted_at' => $vote->created_at?->toIso8601String(),
                ];
            }
        }

        $categories = collect(config('mna_voting.categories', []))
            ->filter(fn ($cat) => ($cat['group'] ?? null) === $groupKey)
            ->map(fn ($cat) => [
                'key' => $cat['key'],
                'title' => $cat['title'],
                'card_image' => $cat['card_image'],
                'nominee_count' => count($cat['nominees'] ?? []),
            ])
            ->values()
            ->all();

        return Inertia::render('Awards/MnaCategoryHub', [
            'basePath' => $basePath,
            'group' => $group,
            'categories' => $categories,
            'isMlAuthenticated' => $isMlAuthenticated,
            'mlUser' => $mlUserPayload,
            'userVotes' => $userVotes,
            'votingClosed' => (bool) config('mna_voting.voting_closed', false),
        ]);
    }

    public function ballot(Request $request, string $groupKey, string $awardId, string $basePath = '/MNA')
    {
        $group = config("mna_voting.groups.{$groupKey}");
        $category = config("mna_voting.categories.{$awardId}");
        abort_unless($group && $category && ($category['group'] ?? null) === $groupKey, 404);

        [$isMlAuthenticated, $mlUser, $mlUserPayload] = $this->getMlUserPayload();

        $existingVote = null;
        if ($isMlAuthenticated) {
            $vote = MnaVote::where('ml_id', $mlUser->ml_id)
                ->where('category', $awardId)
                ->first();

            if ($vote) {
                $existingVote = [
                    'nominee_id' => $vote->nominee_id,
                    'nominee_name' => $vote->nominee_name,
                    'school' => $vote->school,
                    'voted_at' => $vote->created_at?->toIso8601String(),
                ];
            }
        }

        return Inertia::render('Awards/MnaBallot', [
            'basePath' => $basePath,
            'group' => $group,
            'category' => $category,
            'isMlAuthenticated' => $isMlAuthenticated,
            'mlUser' => $mlUserPayload,
            'existingVote' => $existingVote,
            'votingClosed' => (bool) config('mna_voting.voting_closed', false),
        ]);
    }

    public function store(Request $request)
    {
        if (config('mna_voting.voting_closed', false)) {
            return response()->json([
                'success' => false,
                'voting_closed' => true,
                'message' => 'Voting is now closed. Thank you for participating!',
            ], 403);
        }

        if (!session()->has('ml_user')) {
            return response()->json([
                'success' => false,
                'message' => 'Please verify your MLBB account first before voting.',
                'needs_verification' => true,
            ], 401);
        }

        $mlUser = session('ml_user');
        $validCategories = array_keys(config('mna_voting.categories', []));

        $validated = $request->validate([
            'category' => ['required', 'string', Rule::in($validCategories)],
            'nominee_id' => 'required|string',
        ]);

        $categoryKey = $validated['category'];
        $category = config("mna_voting.categories.{$categoryKey}");
        $nominee = collect($category['nominees'] ?? [])->firstWhere('id', $validated['nominee_id']);

        if (!$nominee) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid nominee selected for this category.',
            ], 422);
        }

        $existing = MnaVote::where('ml_id', $mlUser->ml_id)
            ->where('category', $categoryKey)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'already_voted' => true,
                'message' => 'You have already cast your vote for ' . $category['title'] . '.',
                'existing_vote' => [
                    'nominee_id' => $existing->nominee_id,
                    'nominee_name' => $existing->nominee_name,
                    'school' => $existing->school,
                    'voted_at' => $existing->created_at?->toIso8601String(),
                ],
            ], 409);
        }

        try {
            $vote = MnaVote::create([
                'ml_id' => (string) $mlUser->ml_id,
                'server_id' => isset($mlUser->server_id) ? (string) $mlUser->server_id : null,
                'ign' => $mlUser->ign ?? null,
                'category' => $categoryKey,
                'nominee_id' => $nominee['id'],
                'nominee_name' => $nominee['name'],
                'school' => $nominee['school'] ?? null,
                'ip_address' => $request->ip(),
            ]);

            // Non-blocking append to Google Sheets
            try {
                app(GoogleSheetMnaVotesController::class)->appendVote($vote);
            } catch (\Throwable $sheetException) {
                \Log::error('Failed to append MNA vote to Google Sheets: ' . $sheetException->getMessage(), [
                    'vote_id' => $vote->id,
                    'ml_id' => $vote->ml_id,
                    'category' => $vote->category,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Your vote for ' . $nominee['name'] . ' has been recorded!',
                'vote' => [
                    'nominee_id' => $vote->nominee_id,
                    'nominee_name' => $vote->nominee_name,
                    'school' => $vote->school,
                    'voted_at' => $vote->created_at?->toIso8601String(),
                ],
            ]);
        } catch (\Throwable $e) {
            if ((string) $e->getCode() === '23000') {
                $existing = MnaVote::where('ml_id', $mlUser->ml_id)
                    ->where('category', $categoryKey)
                    ->first();

                return response()->json([
                    'success' => false,
                    'already_voted' => true,
                    'message' => 'You have already cast your vote for ' . $category['title'] . '.',
                    'existing_vote' => $existing ? [
                        'nominee_id' => $existing->nominee_id,
                        'nominee_name' => $existing->nominee_name,
                        'school' => $existing->school,
                        'voted_at' => $existing->created_at?->toIso8601String(),
                    ] : null,
                ], 409);
            }

            \Log::error('MNA vote submission failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while recording your vote. Please try again.',
            ], 500);
        }
    }
}
