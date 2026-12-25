import RemoteProcessScrollStepper from '../Components/RemoteProcessScrollStepper';
import PublicLayout from '../Layouts/PublicLayout';
import ServiceHeader from '../Components/ServiceHeader';

export default function Process() {
    return (
        <PublicLayout>
            <ServiceHeader eyebrow="How we work" title="Our Process" />
            <RemoteProcessScrollStepper />
        </PublicLayout>
    );
}
