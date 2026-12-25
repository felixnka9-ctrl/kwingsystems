import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import InputLabel from '@/Components/InputLabel';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot Password" />

            <div className="mb-7">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#8A6C45]">Account recovery</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">Reset your password</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Enter your account email and we’ll send you a secure password reset link.</p>
            </div>

            {status && (
                <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <InputLabel htmlFor="email" value="Email address" />
                <TextInput
                    id="email"
                    type="email"
                    name="email"
                    value={data.email}
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 px-4 py-3 text-sm shadow-none"
                    isFocused={true}
                    onChange={(e) => setData('email', e.target.value)}
                />

                <InputError message={errors.email} className="mt-2" />

                <div className="mt-5 space-y-4">
                    <PrimaryButton className="w-full justify-center !rounded-xl !bg-[#121A2D] !px-5 !py-3 !text-sm !normal-case !tracking-normal shadow-lg hover:!bg-slate-700" disabled={processing}>
                        {processing ? 'Sending link…' : 'Email password reset link'}
                    </PrimaryButton>
                    <Link href={route('login')} className="block text-center text-sm font-medium text-[#80613D] transition hover:text-slate-900 hover:underline">Back to sign in</Link>
                </div>
            </form>
        </GuestLayout>
    );
}
