<?php

namespace App\Http\Controllers;

use App\Models\MnaVote;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MnaVotingController extends Controller
{
    public function landing(Request $request, string $basePath = '/MNA')
    {
        $mlUser = session('ml_user');
        $isMlAuthenticated = !empty($mlUser);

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

        $categories = collect(config('mna_voting.categories', []))->map(function ($cat) {
            return [
                'key' => $cat['key'],
                'path_segment' => $cat['path_segment'],
                'title' => $cat['title'],
                'subtitle' => $cat['subtitle'],
                'badge' => $cat['badge'],
                'description' => $cat['description'],
                'banner_image' => $cat['banner_image'],
                'nominee_count' => count($cat['nominees']),
            ];
        })->values()->all();

        return Inertia::render('Awards/MnaLanding', [
            'basePath' => $basePath,
            'isMlAuthenticated' => $isMlAuthenticated,
            'mlUser' => $isMlAuthenticated ? [
                'ml_id' => $mlUser->ml_id,
                'server_id' => $mlUser->server_id ?? null,
                'ign' => $mlUser->ign ?? null,
            ] : null,
            'categories' => $categories,
            'userVotes' => $userVotes,
        ]);
    }

    public function ballot(Request $request, string $categoryKey, string $basePath = '/MNA')
    {
        $category = config("mna_voting.categories.{$categoryKey}");
        abort_unless($category, 404);

        $mlUser = session('ml_user');
        $isMlAuthenticated = !empty($mlUser);

        $existingVote = null;
        if ($isMlAuthenticated) {
            $vote = MnaVote::where('ml_id', $mlUser->ml_id)
                ->where('category', $categoryKey)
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
            'category' => $category,
            'isMlAuthenticated' => $isMlAuthenticated,
            'mlUser' => $isMlAuthenticated ? [
                'ml_id' => $mlUser->ml_id,
                'server_id' => $mlUser->server_id ?? null,
                'ign' => $mlUser->ign ?? null,
            ] : null,
            'existingVote' => $existingVote,
        ]);
    }

    public function store(Request $request)
    {
        if (!session()->has('ml_user')) {
            return response()->json([
                'success' => false,
                'message' => 'Please verify your MLBB account first before voting.',
                'needs_verification' => true,
            ], 401);
        }

        $mlUser = session('ml_user');

        $validated = $request->validate([
            'category' => 'required|string|in:org,student',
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

            // Non-blocking append to Google Sheets (DB save still succeeds even if Sheets API hiccups)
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
