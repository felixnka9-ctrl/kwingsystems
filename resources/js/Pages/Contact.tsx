import { ArrowUpRight, MapPin, MessageCircle } from 'lucide-react';
import ContactForm from '../Components/ContactForm';
import ScrollReveal from '../Components/ScrollReveal';
import ServiceHeader from '../Components/ServiceHeader';
import PublicLayout from '../Layouts/PublicLayout';

const whatsappUrl = 'https://wa.me/254727116659?text=Hello%20Kwing%20Systems%2C%20I%20would%20like%20to%20discuss%20a%20project.';

export default function Contact() {
    return (
        <PublicLayout>
            <ServiceHeader
                eyebrow="Start a conversation"
                title="Tell us what you’re building."
                description="Share a little about your project and we’ll get back to you with a clear next step."
                backgroundImage="/assets/images/contact_bg_image.jpg"
            />

            <main className="bg-warm-white px-4 py-10 sm:px-6 sm:py-14 lg:px-12 lg:py-20">
                <div className="mx-auto grid max-w-[1440px] items-start gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
                    <ScrollReveal className="flex flex-col justify-between lg:sticky lg:top-28 lg:min-h-[560px]">
                        <div className="max-w-xl">
                            <p className="mb-5 font-body text-xs font-semibold uppercase tracking-[0.18em] text-deep-navy">
                                Your project starts here
                            </p>
                            <h2 className="font-display text-3xl font-semibold leading-tight text-deep-navy sm:text-4xl lg:text-5xl">
                                Good projects begin with a good conversation.
                            </h2>
                            <p className="mt-6 max-w-lg font-body text-base leading-relaxed text-charcoal sm:text-lg">
                                Whether you are planning a home, commercial space, or a complex delivery, our team is ready to listen.
                            </p>
                        </div>

                        <div className="mt-8 overflow-hidden rounded-2xl bg-deep-navy p-6 text-warm-white shadow-lg sm:p-7">
                            <div className="flex items-center gap-3">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-deep-navy">
                                    <MapPin className="size-5" strokeWidth={1.8} />
                                </span>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sand">Based in</p>
                                    <p className="mt-1 font-display text-xl font-semibold">Mombasa, Kenya</p>
                                </div>
                            </div>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-flex items-center gap-2 border-t border-white/15 pt-5 text-sm font-semibold transition-colors hover:text-sand"
                            >
                                <MessageCircle className="size-4 text-sand" />
                                Message us on WhatsApp
                                <ArrowUpRight className="size-4" />
                            </a>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal delayMs={100}>
                        <ContactForm />
                    </ScrollReveal>
                </div>
            </main>
        </PublicLayout>
    );
}
