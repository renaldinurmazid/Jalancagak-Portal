<?php

namespace App\Support\Import;

use RuntimeException;

/**
 * Membaca baris INSERT dari berkas dump MySQL/MariaDB (ekspor phpMyAdmin).
 * Berkasnya hanya dibaca sebagai teks; tidak ada perintah SQL yang dijalankan.
 */
class SqlDump
{
    private const TOKEN = '~\G(?:
        (?<skip>\s+|--(?=\s)[^\n]*|\#[^\n]*|/\*.*?\*/)
        |(?<string>\'(?>[^\'\\\\]+|\\\\.|\'\')*+\')
        |(?<name>`(?>[^`]+|``)*+`)
        |(?<mark>[(),;=])
        |(?<word>[^\s\'`(),;=]+)
    )~xs';

    private int $offset = 0;

    private function __construct(private readonly string $sql) {}

    /**
     * @return list<array<string, string|null>> baris tabel yang diminta, berurutan
     */
    public static function rows(string $sql, string $table): array
    {
        $dump = new self($sql);
        $rows = [];

        while (($token = $dump->next()) !== null) {
            if (strcasecmp($token[1], 'INSERT') !== 0) {
                continue;
            }

            $dump->expect('INTO');

            if (trim($dump->take()[1], '`') !== $table) {
                continue;
            }

            $dump->expect('(');
            $columns = [];

            do {
                $columns[] = trim($dump->take()[1], '`');
            } while ($dump->take()[1] === ',');

            $dump->expect('VALUES');

            do {
                $dump->expect('(');
                $values = [];

                do {
                    $values[] = $dump->value($dump->take());
                } while ($dump->take()[1] === ',');

                if (count($values) !== count($columns)) {
                    throw new RuntimeException('Jumlah kolom dan nilai tidak sama pada baris ke-'.(count($rows) + 1).'.');
                }

                $rows[] = array_combine($columns, $values);
            } while ($dump->take()[1] === ',');
        }

        return $rows;
    }

    /** @return array{0: string, 1: string}|null [jenis, teks] */
    private function next(): ?array
    {
        while ($this->offset < strlen($this->sql)) {
            if (preg_match(self::TOKEN, $this->sql, $matches, 0, $this->offset) !== 1) {
                throw new RuntimeException("Berkas SQL tidak terbaca pada posisi {$this->offset}.");
            }

            $this->offset += strlen($matches[0]);

            foreach (['string', 'name', 'mark', 'word'] as $kind) {
                if (($matches[$kind] ?? '') !== '') {
                    return [$kind, $matches[$kind]];
                }
            }
        }

        return null;
    }

    /** @return array{0: string, 1: string} */
    private function take(): array
    {
        return $this->next() ?? throw new RuntimeException('Berkas SQL terpotong.');
    }

    private function expect(string $text): void
    {
        $found = $this->take()[1];

        if (strcasecmp($found, $text) !== 0) {
            throw new RuntimeException("Berkas SQL tidak sesuai: diharapkan {$text}, ditemukan ".substr($found, 0, 40).'.');
        }
    }

    /** @param  array{0: string, 1: string}  $token */
    private function value(array $token): ?string
    {
        [$kind, $text] = $token;

        if ($kind === 'word') {
            return strcasecmp($text, 'NULL') === 0 ? null : $text;
        }

        if ($kind !== 'string') {
            throw new RuntimeException('Nilai tidak dikenali: '.substr($text, 0, 40));
        }

        return (string) preg_replace_callback(
            "~\\\\(.)|''~s",
            fn (array $match): string => ! isset($match[1]) ? "'" : match ($match[1]) {
                '0' => "\0",
                'b' => "\x08",
                'n' => "\n",
                'r' => "\r",
                't' => "\t",
                'Z' => "\x1A",
                '%', '_' => $match[0],
                default => $match[1],
            },
            substr($text, 1, -1),
        );
    }
}
