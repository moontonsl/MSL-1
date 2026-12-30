<?php

namespace App\Http\Controllers;

use App\Models\MnaVote;
use Google_Client;
use Google_Service_Sheets;
use Illuminate\Support\Facades\DB;

class GoogleSheetMnaVotesController extends Controller
{
    private function getSheetsService(): Google_Service_Sheets
    {
        $client = new Google_Client();
        $client->setApplicationName('Laravel Google Sheets Export - MNA Votes');
        $client->setScopes([
            Google_Service_Sheets::SPREADSHEETS,
            Google_Service_Sheets::DRIVE,
        ]);
        $client->setAuthConfig(storage_path('app/google/credentials.json'));
        $client->setAccessType('offline');

        return new Google_Service_Sheets($client);
    }

    private function ensureSheetExists(Google_Service_Sheets $service, string $spreadsheetId, string $sheetTitle): void
    {
        $spreadsheet = $service->spreadsheets->get($spreadsheetId, [
            'fields' => 'sheets.properties.title',
        ]);

        foreach ($spreadsheet->getSheets() as $sheet) {
            if ($sheet->getProperties()->getTitle() === $sheetTitle) {
                return;
            }
        }

        $batchRequest = new \Google_Service_Sheets_BatchUpdateSpreadsheetRequest([
            'requests' => [
                [
                    'addSheet' => [
                        'properties' => [
                            'title' => $sheetTitle,
                        ],
                    ],
                ],
            ],
        ]);

        $service->spreadsheets->batchUpdate($spreadsheetId, $batchRequest);
    }

    private function formatSheetRange(string $sheetTitle, string $cellRange = ''): string
    {
        $escaped = str_replace("'", "''", $sheetTitle);
        return $cellRange !== '' ? "'{$escaped}'!{$cellRange}" : "'{$escaped}'";
    }

    /**
     * Append a single newly-cast vote to the MNA Votes tab without clearing existing rows.
     */
    public function appendVote(MnaVote $vote): void
    {
        $spreadsheetId = config('mna_voting.spreadsheet_id');
        $votesSheet = config('mna_voting.votes_sheet_name', 'MNA Votes');

        $service = $this->getSheetsService();
        $this->ensureSheetExists($service, $spreadsheetId, $votesSheet);

        // Ensure header row exists if sheet is empty
        $headerCheck = $service->spreadsheets_values->get(
            $spreadsheetId,
            $this->formatSheetRange($votesSheet, 'A1:H1')
        );

        $rowsToAppend = [];
        if (empty($headerCheck->getValues())) {
            $rowsToAppend[] = [
                'Vote ID',
                'ML ID',
                'Server ID',
                'IGN',
                'Award Category',
                'Nominee Name',
                'School / Chapter',
                'Voted At',
            ];
        }

        $categoryConfig = config("mna_voting.categories.{$vote->category}");
        $categoryTitle = $categoryConfig['title'] ?? $vote->category;

        $rowsToAppend[] = [
            $vote->id,
            $vote->ml_id,
            $vote->server_id ?? '',
            $vote->ign ?? '',
            $categoryTitle,
            $vote->nominee_name,
            $vote->school ?? '',
            $vote->created_at ? $vote->created_at->toDateTimeString() : now()->toDateTimeString(),
        ];

        $body = new \Google_Service_Sheets_ValueRange([
            'values' => $rowsToAppend,
        ]);

        $service->spreadsheets_values->append(
            $spreadsheetId,
            $this->formatSheetRange($votesSheet, 'A:H'),
            $body,
            [
                'valueInputOption' => 'RAW',
                'insertDataOption' => 'INSERT_ROWS',
            ]
        );
    }

    /**
     * Full clean re-sync of both raw votes (MNA Votes) and aggregated tally (MNA Tally).
     */
    public function exportToGoogleSheet()
    {
        $spreadsheetId = config('mna_voting.spreadsheet_id');
        $votesSheet = config('mna_voting.votes_sheet_name', 'MNA Votes');
        $tallySheet = config('mna_voting.tally_sheet_name', 'MNA Tally');

        $service = $this->getSheetsService();
        $this->ensureSheetExists($service, $spreadsheetId, $votesSheet);
        $this->ensureSheetExists($service, $spreadsheetId, $tallySheet);

        $categories = config('mna_voting.categories', []);

        // 1. Sync raw votes tab
        $votes = DB::table('mna_votes')
            ->select('id', 'ml_id', 'server_id', 'ign', 'category', 'nominee_id', 'nominee_name', 'school', 'created_at')
            ->orderBy('id')
            ->get();

        $voteValues = [[
            'Vote ID',
            'ML ID',
            'Server ID',
            'IGN',
            'Award Category',
            'Nominee Name',
            'School / Chapter',
            'Voted At',
        ]];

        foreach ($votes as $row) {
            $categoryTitle = $categories[$row->category]['title'] ?? $row->category;
            $voteValues[] = [
                $row->id,
                $row->ml_id,
                $row->server_id ?? '',
                $row->ign ?? '',
                $categoryTitle,
                $row->nominee_name,
                $row->school ?? '',
                $row->created_at,
            ];
        }

        $votesRange = $this->formatSheetRange($votesSheet);
        $service->spreadsheets_values->clear($spreadsheetId, $votesRange, new \Google_Service_Sheets_ClearValuesRequest());
        $service->spreadsheets_values->update(
            $spreadsheetId,
            $votesRange,
            new \Google_Service_Sheets_ValueRange(['values' => $voteValues]),
            ['valueInputOption' => 'RAW']
        );

        // 2. Sync aggregated tally tab
        $counts = DB::table('mna_votes')
            ->select('category', 'nominee_id', DB::raw('COUNT(*) as total_votes'))
            ->groupBy('category', 'nominee_id')
            ->get()
            ->keyBy(fn ($r) => $r->category . ':' . $r->nominee_id);

        $tallyValues = [[
            'Award Category',
            'Rank',
            'Nominee Name',
            'School / Chapter',
            'Total Votes',
            'Last Synced',
        ]];

        $syncedAt = now()->toDateTimeString();

        foreach ($categories as $catKey => $cat) {
            $ranked = collect($cat['nominees'])->map(function ($nominee) use ($catKey, $counts) {
                $key = $catKey . ':' . $nominee['id'];
                return [
                    'name' => $nominee['name'],
                    'school' => $nominee['school'] ?? '',
                    'votes' => (int) ($counts[$key]->total_votes ?? 0),
                ];
            })->sortByDesc('votes')->values();

            foreach ($ranked as $idx => $item) {
                $tallyValues[] = [
                    $cat['title'],
                    $idx + 1,
                    $item['name'],
                    $item['school'],
                    $item['votes'],
                    $syncedAt,
                ];
            }
        }

        $tallyRange = $this->formatSheetRange($tallySheet);
        $service->spreadsheets_values->clear($spreadsheetId, $tallyRange, new \Google_Service_Sheets_ClearValuesRequest());
        $service->spreadsheets_values->update(
            $spreadsheetId,
            $tallyRange,
            new \Google_Service_Sheets_ValueRange(['values' => $tallyValues]),
            ['valueInputOption' => 'RAW']
        );

        return response()->json([
            'success' => true,
            'message' => 'MNA Votes and Tally exported to Google Sheets.',
            'total_votes' => $votes->count(),
            'sheets' => [$votesSheet, $tallySheet],
        ]);
    }
}
