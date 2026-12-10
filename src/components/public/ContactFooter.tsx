import React from 'react';
import { ContactContent, FooterContent, SocialLinks, SocialLinkEntry } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import { ShowcaseIcon } from '../admin/ShowcaseIcon';

interface ContactFooterProps {
  contact: ContactContent;
  socialLinks?: SocialLinks;
  footer: FooterContent;
  sectionTitleOverride?: string;
}

export const ContactFooter: React.FC<ContactFooterProps> = ({
  contact,
  socialLinks,
  footer,
  sectionTitleOverride,
}) => {
  const safeMailto = sanitizeUrl(`mailto:${contact.email}`, { allowMailto: true });

  // Compile legacy social links + modern socialLinksOverride into unified active entries
  const compiledSocials: SocialLinkEntry[] = [];
  const rawOverride = footer.socialLinksOverride;

  if (rawOverride && rawOverride.length > 0) {
    // If admin has configured the new granular builder list, use it
    for (const s of rawOverride) {
      if (s.isVisible !== false && s.label?.trim() && s.url?.trim()) {
        const safe = sanitizeUrl(s.url, { allowMailto: true });
        if (safe) {
          compiledSocials.push({ ...s, url: safe });
        }
      }
    }
  } else {
    // Fallback to legacy socialLinks bag
    const legacyEntries: Array<{ id: string; label: string; url?: string; platform?: string; icon?: string }> = [
      { id: 'github', label: 'GitHub', url: socialLinks?.githubUrl, platform: 'github', icon: 'github' },
      { id: 'linkedin', label: 'LinkedIn', url: socialLinks?.linkedinUrl, platform: 'linkedin', icon: 'linkedin' },
      { id: 'facebook', label: 'Facebook', url: socialLinks?.facebookUrl, platform: 'facebook', icon: 'facebook' },
      { id: 'youtube', label: 'YouTube', url: socialLinks?.youtubeUrl, platform: 'youtube', icon: 'youtube' },
    ];

    for (const item of legacyEntries) {
      const safe = sanitizeUrl(item.url);
      if (safe) {
        compiledSocials.push({
          id: item.id,
          platform: item.platform,
          label: item.label,
          url: safe,
          icon: item.icon,
          isVisible: true,
        });
      }
    }

    if (socialLinks?.customLinks) {
      for (const cl of socialLinks.customLinks) {
        const safe = sanitizeUrl(cl.url, { allowMailto: true });
        if (safe && cl.label.trim()) {
          compiledSocials.push({
            id: cl.id || `custom-${Math.random()}`,
            platform: 'custom',
            label: cl.label,
            url: safe,
            icon: 'external-link',
            isVisible: true,
          });
        }
      }
    }
  }

  const resolvedFooterLinks = (footer.footerLinks || [])
    .map((l) => ({ ...l, url: sanitizeUrl(l.url, { allowMailto: true }) }))
    .filter((l) => l.label.trim() && l.url);

  const activeNavGroups = (footer.navigationGroups || [])
    .filter((g) => g.isVisible !== false && g.title?.trim())
    .map((g) => ({
      ...g,
      links: (g.links || [])
        .filter((l) => l.isVisible !== false && l.label?.trim() && l.url?.trim())
        .map((l) => ({ ...l, url: sanitizeUrl(l.url, { allowMailto: true }) }))
        .filter((l) => l.url),
    }))
    .filter((g) => g.links.length > 0);

  const showEmail = contact.showEmail !== false && Boolean(contact.email?.trim());
  const showAvailability =
    contact.showAvailability !== false && Boolean(contact.availabilityText?.trim());
  const showLocation =
    contact.showLocation !== false && Boolean(contact.locationText?.trim());
  const showContactSocials =
    contact.showSocialLinks !== false && compiledSocials.length > 0;

  const showBrand = footer.showBrand !== false;
  const showTagline = footer.showTagline !== false && Boolean(footer.tagline?.trim());
  const showFooterLinks = footer.showLinks !== false && (resolvedFooterLinks.length > 0 || activeNavGroups.length > 0);
  const showFooterSocials = footer.showSocialLinks !== false && compiledSocials.length > 0;
  const showBackToTop = footer.showBackToTop !== false;

  const copyrightText = footer.copyright || '© 2026 Nguyễn Thành Luân';
  const normalizedBrand = (footer.brandName !== undefined ? footer.brandName : contact.email?.split('@')[0])?.trim() || '';
  const shouldRenderDistinctBrand =
    showBrand &&
    Boolean(normalizedBrand) &&
    !copyrightText.toLowerCase().includes(normalizedBrand.toLowerCase());

  const isExternal = (href: string) =>
    href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:');

  return (
    <footer className="contact-section" id="contact">
      <div className="page-shell">
        <div className="contact-top">
          <div>
            <div className="section-index mono">04 / Contact</div>
            <h2>
              {sectionTitleOverride ||
                contact.sectionTitle ||
                'Cùng làm điều gì đó thú vị.'}
            </h2>
            {contact.contactMessage?.trim() && (
              <p className="contact-message">{contact.contactMessage}</p>
            )}
            {(showAvailability || showLocation || contact.phoneOptional?.trim()) && (
              <div className="contact-meta-row mono">
                {showAvailability && <span>{contact.availabilityText}</span>}
                {showLocation && <span>{contact.locationText}</span>}
                {contact.phoneOptional?.trim() && <span>{contact.phoneOptional}</span>}
              </div>
            )}
          </div>

          {showEmail && (
            <a
              className="contact-link"
              href={safeMailto || '#contact'}
              aria-label={`Gửi email tới ${contact.email}`}
            >
              {contact.email} <span>↗</span>
            </a>
          )}
        </div>

        {showContactSocials && (
          <div className="contact-socials-row mono" aria-label="Liên kết mạng xã hội">
            {compiledSocials.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target={isExternal(soc.url) && !soc.url.startsWith('mailto:') ? '_blank' : undefined}
                rel={isExternal(soc.url) && !soc.url.startsWith('mailto:') ? 'noopener noreferrer' : undefined}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {soc.icon ? <ShowcaseIcon icon={soc.icon} size={13} /> : null}
                <span>{soc.label}</span>
                {isExternal(soc.url) && !soc.url.startsWith('mailto:') && <span>↗</span>}
              </a>
            ))}
          </div>
        )}

        {(showFooterLinks || showFooterSocials || activeNavGroups.length > 0) && (
          <div className="footer-links-row mono">
            {activeNavGroups.map((group) => (
              <div key={group.id} className="footer-links-group">
                <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '6px', fontWeight: 600 }}>
                  {group.title}
                </div>
                {group.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={isExternal(link.url) && !link.url.startsWith('mailto:') ? '_blank' : undefined}
                    rel={isExternal(link.url) && !link.url.startsWith('mailto:') ? 'noopener noreferrer' : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ))}

            {showFooterLinks && resolvedFooterLinks.length > 0 && (
              <div className="footer-links-group">
                {resolvedFooterLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={isExternal(link.url) && !link.url.startsWith('mailto:') ? '_blank' : undefined}
                    rel={isExternal(link.url) && !link.url.startsWith('mailto:') ? 'noopener noreferrer' : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            {showFooterSocials && activeNavGroups.length === 0 && resolvedFooterLinks.length === 0 && (
              <div className="footer-links-group">
                {compiledSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target={isExternal(soc.url) && !soc.url.startsWith('mailto:') ? '_blank' : undefined}
                    rel={isExternal(soc.url) && !soc.url.startsWith('mailto:') ? 'noopener noreferrer' : undefined}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    {soc.icon ? <ShowcaseIcon icon={soc.icon} size={12} /> : null}
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="footer mono">
          <span>
            {shouldRenderDistinctBrand ? `${normalizedBrand} · ` : ''}
            {showBrand ? copyrightText : copyrightText.replace(normalizedBrand, '').trim() || '© 2026'}
          </span>
          {showTagline ? <span>{footer.tagline}</span> : <span />}
          {showBackToTop ? (
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {footer.backToTopText || 'Back to top ↑'}
            </a>
          ) : (
            <span />
          )}
        </div>
      </div>
    </footer>
  );
};
