import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { controlClass } from '@/lib/cms';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Masuk" />

            {status && (
                <div className="mb-4 rounded-md tone-success px-4 py-3 text-sm">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-[13px]">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="nama@jalancagak.com"
                                className={controlClass}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-[13px]">
                                Kata Sandi
                            </label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Kata sandi"
                                className="h-[42px]"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center justify-between gap-3 text-[13px]">
                            <label className="flex items-center gap-2.5">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                Ingat saya
                            </label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="no-underline hover:underline"
                                    tabIndex={5}
                                >
                                    Lupa kata sandi?
                                </TextLink>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="mt-2 h-10 w-full"
                            tabIndex={4}
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            Masuk
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Masuk ke Dashboard',
    description: 'Gunakan akun redaksi Anda untuk melanjutkan.',
};
