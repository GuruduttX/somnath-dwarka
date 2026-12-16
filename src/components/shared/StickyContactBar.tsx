import { FaWhatsapp, FaPhone } from "react-icons/fa6";
import { waLink, telLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";

/**
 * Sticky Call + WhatsApp bar on all pages/viewports (SOP §6, §13).
 * Icon-only (Call left, WhatsApp right) with real <a> deep links (tel: + wa.me)
 * — works with JS disabled. aria-labels keep it accessible (SOP §10).
 */
export default function StickyContactBar({ whatsappText }: { whatsappText: string }) {
  const contact = useContact();
  return (
    <nav className="sticky-contact-bar" aria-label="Contact us">
      <a className="scb-call" href={telLink(contact)} aria-label={`Call ${contact.phoneDisplay}`}>
        <FaPhone size={24} aria-hidden="true" />
      </a>
      <a
        className="scb-wa"
        href={waLink(contact, whatsappText)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${contact.phoneDisplay}`}
      >
        <FaWhatsapp size={28} aria-hidden="true" />
      </a>
    </nav>
  );
}
