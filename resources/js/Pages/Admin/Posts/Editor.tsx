import AdminLayout from '../../../Layouts/AdminLayout';
import InsightsCreateForm from '../../../Components/InsightsCreateForm';

export default function Editor({ post }: { post?: any }) {
    return (
        <AdminLayout>
            <InsightsCreateForm initialData={post} />
        </AdminLayout>
    );
}
