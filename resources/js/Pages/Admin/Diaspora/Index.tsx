import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import DiasporaProjectsTable from './DiasporaProjectsTable';
import { Plus } from 'lucide-react';

export default function Index({ projects = [] }: { projects?: any[] }) {
    return (
        <AdminLayout>
            <div className="space-y-8 font-body">
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-800 bg-[#121A2D] p-6 text-white shadow-md sm:flex-row sm:items-center">
                    <div>
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#D2B896]">
                            Diaspora Client Management Portal
                        </span>
                        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                            Running Diaspora Projects
                        </h1>
                        <p className="mt-1 font-body text-xs text-gray-400">
                            Manage remote client construction projects, 5-digit access codes, weekly engineering reports &amp; client comments.
                        </p>
                    </div>

                    <Link
                        href="/admin/diaspora-projects/create"
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#D2B896] px-5 py-3 text-sm font-bold text-[#121A2D] shadow-md transition-colors hover:bg-[#e4cbaa]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New Diaspora Project</span>
                    </Link>
                </div>

                <DiasporaProjectsTable initialProjects={projects} />
            </div>
        </AdminLayout>
    );
}
