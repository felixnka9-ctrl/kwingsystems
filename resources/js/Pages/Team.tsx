import PublicLayout from '../Layouts/PublicLayout';
import ServiceHeader from '../Components/ServiceHeader';
import ContentSkeleton from '../Components/ContentSkeleton';
import { TeamMember } from '../types/models';

export default function Team({ team = [], teamAvailable = true }: { team: TeamMember[]; teamAvailable?: boolean }) {
    return <PublicLayout>
        <ServiceHeader eyebrow="The team" title="People who care about the details." description="A multidisciplinary group bringing design thinking and construction knowledge to every project." />
        <section className="px-6 py-20 lg:px-12">
            <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {!teamAvailable ? <ContentSkeleton count={4} className="text-deep-navy sm:col-span-2 lg:col-span-4" /> : team.map(member => <article key={member.id} className="overflow-hidden rounded-2xl bg-white">
                    <div className="aspect-[4/5] bg-pale-sand">{member.image && <img src={member.image} alt={member.name} className="h-full w-full object-cover" />}</div>
                    <div className="p-5"><h2 className="font-display text-2xl text-deep-navy">{member.name}</h2><p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-sand">{member.role}</p></div>
                </article>)}
            </div>
        </section>
    </PublicLayout>;
}
