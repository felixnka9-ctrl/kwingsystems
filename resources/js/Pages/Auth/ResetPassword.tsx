import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ResetPassword({
    token,
    email,
}: {
    token: string;
    email: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Reset Password" />

            <div className="mb-7">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#8A6C45]">Secure account setup</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">Choose a password</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Set a strong password to finish setting up your account.</p>
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1.5 block w-full rounded-xl bg-slate-50 px-4 py-3 text-sm shadow-none"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1.5 block w-full rounded-xl bg-slate-50 px-4 py-3 text-sm shadow-none"
                        autoComplete="new-password"
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                    />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1.5 block w-full rounded-xl bg-slate-50 px-4 py-3 text-sm shadow-none"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="mt-5 space-y-4">
                    <PrimaryButton className="w-full justify-center !rounded-xl !bg-[#121A2D] !px-5 !py-3 !text-sm !normal-case !tracking-normal shadow-lg hover:!bg-slate-700" disabled={processing}>
                        {processing ? 'Saving password…' : 'Set password'}
                    </PrimaryButton>
                    <Link href={route('login')} className="block text-center text-sm font-medium text-[#80613D] transition hover:text-slate-900 hover:underline">Back to sign in</Link>
                </div>
            </form>
        </GuestLayout>
    );
}
