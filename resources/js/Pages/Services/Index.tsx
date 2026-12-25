import PublicLayout from '../../Layouts/PublicLayout';
import BackButton from '../../Components/BackButton';
import CTABand from '../../Components/CTABand';
import ServiceHeader from '../../Components/ServiceHeader';
import ServiceItem from '../../Components/ServiceItem';
import { Service } from '../../types/models';
import ContentSkeleton from '../../Components/ContentSkeleton';

export default function Services({ services = [], servicesAvailable = true }: { services?: Service[]; servicesAvailable?: boolean }) {
    return (
        <PublicLayout>
            <ServiceHeader>
                <BackButton href="/" label="Back to Home" variant="white" />
                <span className="mt-3 mb-1 block font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:mt-4 sm:mb-2 sm:text-xs">
                    What We Do
                </span>
                <h1 className="font-display text-2xl font-semibold leading-tight text-warm-white sm:text-[clamp(38px,4.5vw,62px)]">
                    Services
                </h1>
                <p className="mt-2 max-w-2xl font-body text-sm leading-snug text-pale-sand sm:mt-5 sm:text-lg sm:leading-relaxed">
                    From initial concepts to final handover, Kwing Systems brings together design, planning and construction to deliver spaces shaped around your needs.
                </p>
            </ServiceHeader>

            <section className="bg-warm-white px-6 py-12 lg:px-12">
                <div className="mx-auto max-w-[1440px] space-y-0">
                    {!servicesAvailable ? <ContentSkeleton count={6} className="text-deep-navy" /> : services.map((service, index) => (
                        <ServiceItem key={service.id} service={service} index={index} />
                    ))}
                </div>
            </section>

            <CTABand
                headline="Not Sure What You Need?"
                subline="Book a free 30-minute consultation."
                primaryCta={{ label: 'Book Consultation', href: '/contact' }}
                secondaryCta={{ label: 'Call Us', href: 'tel:+254712345678' }}
            />
        </PublicLayout>
    );
}
