import { Head } from '@inertiajs/react';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { Member } from '@/types/portal';

type Props = {
    leaders: Member[];
    editors: Member[];
    staff: Member[];
};

const TONES = [
    'bg-brand',
    'bg-brand-light',
    'bg-gray-700',
    'bg-brand-dark',
] as const;

function MemberCard({ member, tone }: { member: Member; tone: string }) {
    return (
        <article className="flex flex-col items-center rounded-md border border-gray-200 bg-white px-4 py-7 text-center">
            <span
                className={cn(
                    'flex size-24 items-center justify-center rounded-full font-heading text-[28px] font-bold text-white',
                    tone,
                )}
            >
                {member.initials}
            </span>
            <h3 className="mt-4 font-heading text-lg font-bold">
                {member.name}
            </h3>
            <p className="mt-1.5 text-xs font-medium text-flame uppercase">
                {member.role}
            </p>
            <p className="mt-2 text-[13px] break-all text-gray-500">
                {member.email}
            </p>
        </article>
    );
}

export default function Editorial({ leaders, editors, staff }: Props) {
    const leaderTones = ['bg-brand', 'bg-flame', 'bg-flame-dark'];
    const staffTones = [
        ...TONES,
        'bg-gray-700',
        'bg-brand-dark',
        'bg-flame',
        'bg-brand',
    ];

    return (
        <>
            <Head title="Redaksi" />
            <PageHero
                title="Redaksi"
                description="Susunan dan struktur organisasi tim redaksi jalancagak.com."
            />

            <div className={cn(container, 'py-10')}>
                <SectionHeading>Struktur Organisasi</SectionHeading>
                <ol className="mt-6 flex flex-col items-center">
                    {leaders.map((member, index) => (
                        <li
                            key={member.role}
                            className="flex w-full max-w-[282px] flex-col items-center"
                        >
                            <div className="w-full">
                                <MemberCard
                                    member={member}
                                    tone={leaderTones[index % 3]}
                                />
                            </div>
                            <span className="h-7 w-0.5 bg-gray-200" />
                        </li>
                    ))}
                </ol>
                {/* Garis cabang menuju para redaktur. */}
                <div className="mx-[calc((100%-72px)/8)] hidden h-0.5 bg-gray-200 lg:block" />
                <ul className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0">
                    {editors.map((member, index) => (
                        <li
                            key={member.role}
                            className="flex flex-col items-center"
                        >
                            <span className="hidden h-7 w-0.5 bg-gray-200 lg:block" />
                            <div className="w-full">
                                <MemberCard
                                    member={member}
                                    tone={TONES[index % TONES.length]}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="bg-surface py-10">
                <div className={container}>
                    <SectionHeading>Reporter & Tim Pendukung</SectionHeading>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {staff.map((member, index) => (
                            <MemberCard
                                key={member.role}
                                member={member}
                                tone={staffTones[index % staffTones.length]}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className={cn(container, 'py-10')}>
                <div className="flex flex-col justify-between gap-6 rounded-md border border-gray-200 p-8 text-sm md:flex-row">
                    <div>
                        <h2 className="font-heading text-lg font-bold">
                            Alamat Redaksi
                        </h2>
                        <p className="mt-1">Jalancagak, Subang, Jawa Barat</p>
                    </div>
                    <div>
                        <h2 className="font-heading text-lg font-bold">
                            Kontak
                        </h2>
                        <p className="mt-1">
                            redaksi@jalancagak.com · (0260) 0000 1234
                        </p>
                    </div>
                    <div>
                        <h2 className="font-heading text-lg font-bold">
                            Penerbit
                        </h2>
                        <p className="mt-1">[Nama badan hukum penerbit]</p>
                    </div>
                </div>
                <p className="mt-5 text-center text-[13px] text-gray-500">
                    Wartawan jalancagak.com dibekali kartu pers dan tidak
                    diperkenankan meminta imbalan dalam bentuk apa pun dari
                    narasumber.
                </p>
            </div>
        </>
    );
}
