<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ContactController extends Controller
{
    public const SUBJECTS = ['Informasi liputan', 'Hak jawab atau koreksi', 'Pemasangan iklan', 'Kerja sama'];

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+()\s.-]+$/'],
            'subject' => ['required', Rule::in(self::SUBJECTS)],
            'message' => ['required', 'string', 'max:5000'],
            'consent' => ['accepted'],
        ], ['phone.regex' => 'Nomor telepon hanya boleh berisi angka.'], [
            'name' => 'nama lengkap', 'phone' => 'nomor telepon', 'subject' => 'subjek',
            'message' => 'pesan', 'consent' => 'persetujuan',
        ]);

        if (! $request->filled('website')) {
            ContactMessage::query()->create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'subject' => $data['subject'],
                'message' => $data['message'],
                'consented_at' => now(),
                'status' => 'new',
                'ip_address' => $request->ip(),
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pesan terkirim ke redaksi. Terima kasih.']);

        return back();
    }
}
