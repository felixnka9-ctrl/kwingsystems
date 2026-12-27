import { FormEvent, useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Layers, Mail, Save, ShieldCheck, Sliders, XCircle } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import BackButton from '../../../Components/BackButton';

type SettingsData = {
    notificationEmail: string;
    enableCareersPortal: boolean;
    enableDiasporaPortal: boolean;
};

export default function Index({ initialSettings }: { initialSettings: SettingsData }) {
    const { props } = usePage<any>();
    const [activeTab, setActiveTab] = useState<'general' | 'features'>('general');
    const form = useForm<SettingsData>({
        notificationEmail: initialSettings?.notificationEmail || '',
        enableCareersPortal: Boolean(initialSettings?.enableCareersPortal),
        enableDiasporaPortal: initialSettings?.enableDiasporaPortal !== false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put('/admin/settings', { preserveScroll: true });
    };

    const formError = (form.errors as any).form || (form.errors as any).notificationEmail || (form.errors as any).enableCareersPortal || (form.errors as any).enableDiasporaPortal;
    const successMessage = props.flash?.success;

    return (
        <AdminLayout>
            <div className="max-w-4xl space-y-8 pb-16 font-body">
                <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-gray-800 bg-[#121A2D] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-8">
                    <div>
                        <BackButton href="/admin/dashboard" variant="white" label="Back to Dashboard" />
                        <h1 className="mt-3 flex items-center gap-2 font-display text-2xl font-bold text-white sm:text-3xl"><Sliders className="h-6 w-6 text-[#D2B896]" />System Settings &amp; Controls</h1>
                        <p className="mt-1 text-xs text-gray-400">Global notification routing and feature module controls.</p>
                    </div>
                </div>

                {(successMessage || formError) && (
                    <div className={`flex items-center gap-2 rounded-xl border p-4 text-xs ${successMessage ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
                        {successMessage ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
                        <span>{successMessage || formError}</span>
                    </div>
                )}

                <div className="flex border-b border-gray-200">
                    <button type="button" onClick={() => setActiveTab('general')} className={`px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'general' ? 'border-b-2 border-[#121A2D] text-[#121A2D]' : 'text-gray-500 hover:text-gray-700'}`}>General Settings</button>
                    <button type="button" onClick={() => setActiveTab('features')} className={`px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'features' ? 'border-b-2 border-[#121A2D] text-[#121A2D]' : 'text-gray-500 hover:text-gray-700'}`}>Feature Modules</button>
                </div>

                <form onSubmit={submit} className="space-y-8">
                    {activeTab === 'general' && (
                        <>
                            <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D2B896]/15"><Mail className="h-5 w-5 text-[#8A6C45]" /></div>
                                    <div><h2 className="font-display text-lg font-bold text-[#121A2D]">Email Notification Delivery</h2><p className="mt-0.5 text-xs text-gray-500">Forward website enquiries and career notifications to one or more saved addresses.</p></div>
                                </div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-gray-700">Notification recipient emails
                                    <textarea required rows={3} value={form.data.notificationEmail} onChange={(event) => form.setData('notificationEmail', event.target.value)} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-normal normal-case outline-none transition-colors focus:border-[#D2B896]" placeholder="info@example.com, projects@example.com" />
                                    <span className="mt-2 block text-xs font-normal normal-case text-gray-500">Separate multiple addresses with commas, semicolons, or spaces. Each gets the same enquiry email privately.</span>
                                    {form.errors.notificationEmail && <span className="mt-2 block text-xs font-medium normal-case text-red-600">{form.errors.notificationEmail}</span>}
                                </label>
                            </div>

                            <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50"><ShieldCheck className="h-5 w-5 text-purple-600" /></div><div><h2 className="font-display text-lg font-bold text-[#121A2D]">Admin Access &amp; Security</h2><p className="mt-0.5 text-xs text-gray-500">Manage administrators and permissions from the users page.</p></div></div>
                                <div className="grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-gray-200 bg-gray-50 p-4"><span className="block font-mono text-[10px] font-bold uppercase text-gray-400">Current account</span><span className="mt-1 block text-xs font-bold text-[#121A2D]">Manage staff and permissions securely</span></div><div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"><div><span className="block font-mono text-[10px] font-bold uppercase text-gray-400">User access</span><span className="mt-1 block text-xs font-bold text-gray-700">Roles and admin accounts</span></div><Link href="/admin/users" className="shrink-0 rounded-lg bg-[#121A2D] px-3 py-1.5 text-xs font-bold text-[#D2B896]">Users →</Link></div></div>
                            </div>
                        </>
                    )}

                    {activeTab === 'features' && (
                        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center gap-3 border-b border-gray-100 pb-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50"><Layers className="h-5 w-5 text-blue-600" /></div><div><h2 className="font-display text-lg font-bold text-[#121A2D]">Feature Modules &amp; Flags</h2><p className="mt-0.5 text-xs text-gray-500">Enable or disable modules that should be visible to visitors and administrators.</p></div></div>
                            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center">
                                <div><div className="flex items-center gap-2"><span className="text-sm font-semibold text-[#121A2D]">Careers &amp; Job Application Portal</span><span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${form.data.enableCareersPortal ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>{form.data.enableCareersPortal ? 'Enabled' : 'Disabled'}</span></div><p className="mt-1 max-w-xl text-xs text-gray-500">Show Careers in the public navigation, publish vacancies, and accept job applications. Disabling it hides the public module and blocks career admin routes.</p></div>
                                <button type="button" role="switch" aria-checked={form.data.enableCareersPortal} aria-label="Enable Careers and Job Application Portal" onClick={() => form.setData('enableCareersPortal', !form.data.enableCareersPortal)} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${form.data.enableCareersPortal ? 'bg-emerald-600' : 'bg-gray-200'}`}><span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${form.data.enableCareersPortal ? 'translate-x-5' : 'translate-x-0.5'}`} /></button>
                            </div>
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div><div className="flex items-center gap-2"><span className="text-sm font-semibold text-[#121A2D]">Diaspora Client Portal</span><span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${form.data.enableDiasporaPortal ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>{form.data.enableDiasporaPortal ? 'Enabled' : 'Disabled'}</span></div><p className="mt-1 max-w-xl text-xs text-gray-500">Show the public diaspora page and project access, and allow admins to manage diaspora client projects. Disabling it hides the public entry points and blocks related admin routes.</p></div>
                                <button type="button" role="switch" aria-checked={form.data.enableDiasporaPortal} aria-label="Enable Diaspora Client Portal" onClick={() => form.setData('enableDiasporaPortal', !form.data.enableDiasporaPortal)} className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${form.data.enableDiasporaPortal ? 'bg-emerald-600' : 'bg-gray-200'}`}><span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${form.data.enableDiasporaPortal ? 'translate-x-5' : 'translate-x-0.5'}`} /></button>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-2"><button type="submit" disabled={form.processing} className="flex items-center gap-2 rounded-xl bg-[#121A2D] px-6 py-3 text-xs font-bold text-[#D2B896] shadow-md transition-colors hover:bg-[#1F2C3D] disabled:opacity-50"><Save className="h-4 w-4" />{form.processing ? 'Saving Changes…' : 'Save Settings & Toggles'}</button></div>
                </form>
            </div>
        </AdminLayout>
    );
}
