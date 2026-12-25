import { FormEvent } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { Mail, ShieldCheck, UserPlus, UsersRound } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

type UserRow = { id: string; name: string; email: string; role: string | { value: string }; created_at?: string };

export default function Index({ users, roles }: { users: any; roles: string[] }) {
    const { flash } = usePage<any>().props;
    const create = useForm({ name: '', email: '', role: 'ADMIN' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        create.post('/admin/users', { onSuccess: () => create.reset() });
    };

    return <AdminLayout>
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:p-8">
            <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#8A6C45]">Workspace / Access</p>
                <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900">Users &amp; roles</h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Create admin accounts, assign a role, and send each person a secure link to set their own password.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-600"><UsersRound className="h-4 w-4 text-[#8A6C45]" />{users?.total ?? 0} accounts</span>
        </div>

        {(flash?.success || flash?.warning) && <div role="status" className={`mt-5 rounded-xl border p-4 text-sm ${flash.success ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{flash.success || flash.warning}</div>}

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="overflow-hidden rounded-2xl bg-white" aria-labelledby="account-list-title">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div><h2 id="account-list-title" className="text-base font-semibold text-slate-900">Admin accounts</h2><p className="mt-1 text-xs text-slate-500">Accounts with access to the portal.</p></div>
                </div>
                <div className="divide-y divide-slate-100">
                    {(users?.data || []).map((user: UserRow) => {
                        const role = typeof user.role === 'string' ? user.role : user.role?.value;
                        return <div key={user.id} className="flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-6">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F3ED] text-sm font-semibold text-[#80613D]">{user.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
                                <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{user.name}</p><p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p></div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-slate-600"><ShieldCheck className="h-3.5 w-3.5 text-[#8A6C45]" />{role}</span>
                                <button type="button" onClick={() => router.post(`/admin/users/${user.id}/invite`)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#D2B896] hover:bg-[#FBF8F2]"><Mail className="h-3.5 w-3.5 text-[#8A6C45]" />Send password setup link</button>
                            </div>
                        </div>;
                    })}
                    {!(users?.data || []).length && <div className="px-6 py-14 text-center text-sm text-slate-500">No users have been added yet.</div>}
                </div>
                {users?.links?.length > 3 && <nav aria-label="User pages" className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-4 sm:px-6">{users.links.map((link: any, index: number) => <button key={index} type="button" disabled={!link.url} onClick={() => link.url && router.visit(link.url)} className={`rounded-lg px-3 py-2 text-xs font-medium ${link.active ? 'bg-[#121A2D] text-white' : 'bg-slate-50 text-slate-600'} disabled:opacity-40`} dangerouslySetInnerHTML={{ __html: link.label }} />)}</nav>}
            </section>

            <form onSubmit={submit} className="rounded-2xl bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F3ED] text-[#8A6C45]"><UserPlus className="h-5 w-5" /></span><div><h2 className="text-base font-semibold text-slate-900">Create a user</h2><p className="mt-0.5 text-xs text-slate-500">An account setup email is sent automatically.</p></div></div>
                <div className="mt-5 space-y-4">
                    <label className="block text-xs font-semibold text-slate-600">Full name<input value={create.data.name} onChange={event => create.setData('name', event.target.value)} autoComplete="name" placeholder="e.g. Alex Kimani" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" required />{create.errors.name && <span className="mt-1 block text-xs text-rose-600">{create.errors.name}</span>}</label>
                    <label className="block text-xs font-semibold text-slate-600">Work email<input value={create.data.email} onChange={event => create.setData('email', event.target.value)} type="email" autoComplete="email" placeholder="name@company.com" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" required />{create.errors.email && <span className="mt-1 block text-xs text-rose-600">{create.errors.email}</span>}</label>
                    <label className="block text-xs font-semibold text-slate-600">Role<select value={create.data.role} onChange={event => create.setData('role', event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm">{roles.map(role => <option key={role} value={role}>{role}</option>)}</select>{create.errors.role && <span className="mt-1 block text-xs text-rose-600">{create.errors.role}</span>}</label>
                </div>
                <div className="mt-5 rounded-xl border border-[#EEE8DF] bg-[#FBF8F2] p-3.5 text-xs leading-5 text-slate-600"><ShieldCheck className="mr-1.5 inline h-4 w-4 align-[-3px] text-[#8A6C45]" />They’ll receive their login email and a secure, expiring link to choose a password.</div>
                <button type="submit" disabled={create.processing} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#121A2D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">{create.processing ? 'Creating account…' : 'Create user and send setup link'}</button>
            </form>
        </div>
    </AdminLayout>;
}
