<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

#[Fillable(['disk', 'path', 'file_name', 'mime_type', 'size', 'width', 'height', 'alt', 'credit', 'caption'])]
class Media extends Model
{
    protected $table = 'media';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
        ];
    }

    /**
     * Alamat relatif agar tetap benar di domain atau port mana pun.
     */
    public function url(): string
    {
        return $this->disk === 'public' ? '/storage/'.$this->path : Storage::disk($this->disk)->url($this->path);
    }

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /** @return HasMany<AlbumPhoto, $this> */
    public function albumPhotos(): HasMany
    {
        return $this->hasMany(AlbumPhoto::class);
    }
}
