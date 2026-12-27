export default function WhatsAppButton() {
    const message = encodeURIComponent('Hello Kwing Systems, I would like to enquire about your design and construction services.');
    const whatsappUrl = `https://wa.me/254727116659?text=${message}`;

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition-transform duration-300 hover:scale-110"
            aria-label="Chat on WhatsApp"
        >
            <svg aria-hidden="true" className="size-[30px] transition-transform group-hover:rotate-6" viewBox="0 0 24 24" fill="none">
                <path
                    fill="white"
                    d="M12.04 2C6.58 2 2.14 6.43 2.14 11.89c0 1.75.46 3.45 1.33 4.95L2.1 22l5.3-1.39a9.9 9.9 0 0 0 4.63 1.18h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2z"
                />
                <path
                    fill="#25D366"
                    d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.009-.371-.011-.57-.011-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479s1.064 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"
                />
            </svg>
        </a>
    );
}
