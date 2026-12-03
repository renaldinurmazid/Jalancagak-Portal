<?php

namespace App\Cms;

use JsonSerializable;

/**
 * Definisi satu isian formulir. Dirender oleh komponen React yang sama
 * untuk semua modul.
 */
final class Field implements JsonSerializable
{
    /** Jenis yang hanya menampilkan informasi, tanpa nilai. */
    private const DISPLAY_ONLY = ['note', 'metrics', 'action'];

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function __construct(private array $attributes) {}

    private static function make(string $type, string $name, string $label): self
    {
        return new self(['type' => $type, 'name' => $name, 'label' => $label]);
    }

    public static function hidden(string $name): self
    {
        return self::make('hidden', $name, '');
    }

    public static function readonly(string $name, string $label): self
    {
        return self::make('readonly', $name, $label);
    }

    public static function text(string $name, string $label): self
    {
        return self::make('text', $name, $label);
    }

    public static function textarea(string $name, string $label): self
    {
        return self::make('textarea', $name, $label);
    }

    public static function email(string $name, string $label): self
    {
        return self::make('email', $name, $label);
    }

    public static function url(string $name, string $label): self
    {
        return self::make('url', $name, $label);
    }

    /** Alamat YouTube dengan pratinjau. */
    public static function youtube(string $name, string $label): self
    {
        return self::make('youtube', $name, $label);
    }

    public static function password(string $name, string $label): self
    {
        return self::make('password', $name, $label);
    }

    public static function number(string $name, string $label): self
    {
        return self::make('number', $name, $label);
    }

    public static function datetime(string $name, string $label): self
    {
        return self::make('datetime', $name, $label);
    }

    /** Sakelar ya/tidak. */
    public static function checkbox(string $name, string $label): self
    {
        return self::make('checkbox', $name, $label);
    }

    public static function richtext(string $name, string $label): self
    {
        return self::make('richtext', $name, $label);
    }

    public static function media(string $name, string $label): self
    {
        return self::make('media', $name, $label);
    }

    public static function gallery(string $name, string $label): self
    {
        return self::make('gallery', $name, $label);
    }

    public static function tags(string $name, string $label): self
    {
        return self::make('tags', $name, $label);
    }

    /**
     * @param  array<int|string, string>  $options  nilai => label
     */
    public static function select(string $name, string $label, array $options, ?string $emptyLabel = null): self
    {
        $list = $emptyLabel === null ? [] : [['value' => '', 'label' => $emptyLabel]];

        foreach ($options as $value => $text) {
            $list[] = ['value' => (string) $value, 'label' => $text];
        }

        return self::make('select', $name, $label)->with('options', $list);
    }

    /**
     * Pilihan berjajar.
     *
     * @param  array<string, string>  $options
     */
    public static function segmented(string $name, string $label, array $options): self
    {
        return self::select($name, $label, $options)->with('type', 'segmented');
    }

    /**
     * Pilihan berbentuk kartu dengan keterangan.
     *
     * @param  list<array{value: string, label: string, description: string}>  $options
     */
    public static function radioCards(string $name, string $label, array $options): self
    {
        return self::make('radio_cards', $name, $label)->with('options', $options);
    }

    /**
     * @param  list<string>  $colors
     */
    public static function swatches(string $name, string $label, array $colors): self
    {
        return self::make('swatches', $name, $label)->with('colors', $colors);
    }

    /**
     * Daftar baris yang bisa ditambah dan dihapus.
     *
     * @param  list<Field>  $fields
     */
    public static function repeater(string $name, string $label, array $fields): self
    {
        return self::make('repeater', $name, $label)->with('fields', $fields);
    }

    /** Kotak keterangan: info, warning, atau neutral. */
    public static function note(string $name, string $text, string $tone = 'info'): self
    {
        return self::make('note', $name, $text)->with('tone', $tone);
    }

    /**
     * @param  list<array{label: string, value: string}>  $items
     */
    public static function metrics(string $name, array $items): self
    {
        return self::make('metrics', $name, '')->with('items', $items);
    }

    /** Tombol yang mengirim permintaan POST terpisah dari formulir. */
    public static function action(string $name, string $label, string $button, string $url): self
    {
        return self::make('action', $name, $label)->with('button', $button)->with('url', $url);
    }

    private function with(string $key, mixed $value): self
    {
        return new self([...$this->attributes, $key => $value]);
    }

    public function required(bool $required = true): self
    {
        return $this->with('required', $required);
    }

    public function help(string $help): self
    {
        return $this->with('help', $help);
    }

    public function placeholder(string $placeholder): self
    {
        return $this->with('placeholder', $placeholder);
    }

    /** Teks tetap di depan isian, mis. "/berita/". */
    public function prefix(string $prefix): self
    {
        return $this->with('prefix', $prefix);
    }

    /** Tempatkan di kolom samping. */
    public function side(): self
    {
        return $this->with('side', true);
    }

    /** Kelompokkan ke dalam kartu berjudul. */
    public function card(string $title): self
    {
        return $this->with('card', $title);
    }

    /** Setengah lebar, berpasangan dengan isian berikutnya. */
    public function half(): self
    {
        return $this->with('half', true);
    }

    public function rows(int $rows): self
    {
        return $this->with('rows', $rows);
    }

    public function maxLength(int $length): self
    {
        return $this->with('maxLength', $length);
    }

    /** Tampilan pemilih media: "dropzone" atau "avatar". */
    public function variant(string $variant): self
    {
        return $this->with('variant', $variant);
    }

    /** Gambar yang tampil selama belum ada media pengganti. */
    public function fallback(string $url, bool $dark = false): self
    {
        return $this->with('fallback', ['url' => $url, 'dark' => $dark]);
    }

    public function default(mixed $value): self
    {
        return $this->with('default', $value);
    }

    /**
     * @param  list<string>  $suggestions
     */
    public function suggestions(array $suggestions): self
    {
        return $this->with('suggestions', $suggestions);
    }

    /**
     * @param  list<array<string, mixed>>  $previews
     */
    public function previews(array $previews): self
    {
        return $this->with('previews', $previews);
    }

    public function name(): string
    {
        $name = $this->attributes['name'];

        return is_string($name) ? $name : '';
    }

    public function type(): string
    {
        $type = $this->attributes['type'];

        return is_string($type) ? $type : '';
    }

    public function label(): string
    {
        $label = $this->attributes['label'];

        return is_string($label) ? $label : '';
    }

    public function holdsValue(): bool
    {
        return ! in_array($this->type(), self::DISPLAY_ONLY, true);
    }

    /** Nilai awal formulir kosong. */
    public function emptyValue(): mixed
    {
        return $this->attributes['default'] ?? match ($this->type()) {
            'checkbox' => false,
            'media' => null,
            'tags', 'gallery', 'repeater' => [],
            default => '',
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function jsonSerialize(): array
    {
        return $this->attributes;
    }
}
