import type { InputHTMLAttributes } from 'react';

export function FieldError({ message }: { message?: string }) {
    return message ? (
        <span role="alert" className="mt-1.5 block text-xs text-red-500">
            {message}
        </span>
    ) : null;
}

/** Isian jebakan: tersembunyi dari pembaca, biasanya diisi robot. */
export function Honeypot(props: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
                Biarkan kosong
                <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    {...props}
                />
            </label>
        </div>
    );
}
