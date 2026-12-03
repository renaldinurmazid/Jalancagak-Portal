import { Head, setLayoutProps } from '@inertiajs/react';
import RecordForm from '@/components/cms/record-form';
import { dashboard } from '@/routes';
import type { FormDefinition } from '@/types/cms';

type Props = {
    group: string;
    indexUrl: string;
    form: FormDefinition;
};

export default function ResourceForm({ group, indexUrl, form }: Props) {
    setLayoutProps({
        breadcrumbs: [
            { title: group || 'Dashboard', href: indexUrl || dashboard() },
            { title: form.title, href: form.submit.url },
        ],
    });

    return (
        <>
            <Head title={form.title} />
            {/* Formulir diisi ulang bila data dari server berubah. */}
            <RecordForm
                key={form.submit.url + JSON.stringify(form.values)}
                form={form}
                variant="page"
                indexUrl={indexUrl}
            />
        </>
    );
}
