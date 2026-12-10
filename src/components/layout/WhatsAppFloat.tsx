import { whatsappHref } from "@/lib/site";
import { WhatsAppIcon } from "./Footer";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappHref("Merhaba, turlarınız hakkında bilgi almak istiyorum.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp ile yazın"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl shadow-[#25d366]/30 transition hover:scale-110"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366]/40 [animation-duration:2.4s]" />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  );
}
