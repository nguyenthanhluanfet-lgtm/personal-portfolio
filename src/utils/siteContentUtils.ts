import { DEFAULT_SITE_CONTENT } from '../data/defaultData';
import {
  AboutContent,
  SiteContent,
  SkillCategory,
  SkillItem,
} from '../types/portfolio';

export type WebsitePageSectionKey = 'home' | 'about' | 'skills' | 'contact' | 'footer';

export function normalizeSkillCategory(cat: SkillCategory, catIndex: number): SkillCategory {
  const normalizedItems: SkillItem[] =
    cat.skillItems && cat.skillItems.length > 0
      ? [...cat.skillItems]
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
          .map((item, idx) => ({
            id: item.id || `sk-${catIndex}-${idx}`,
            name: item.name,
            description: item.description || '',
            icon: item.icon || '',
            displayOrder: item.displayOrder ?? idx + 1,
          }))
      : (cat.skills || []).map((skillName, idx) => ({
          id: `sk-${catIndex}-${idx}`,
          name: skillName,
          description: '',
          icon: '',
          displayOrder: idx + 1,
        }));

  return {
    id: cat.id || `skill-cat-${catIndex + 1}`,
    title: cat.title || 'Nhóm kỹ năng',
    description: cat.description || '',
    displayOrder: cat.displayOrder ?? catIndex + 1,
    skills: normalizedItems.map((item) => item.name).filter(Boolean),
    skillItems: normalizedItems,
  };
}

export function normalizeAboutContent(
  rawAbout?: Partial<AboutContent> | null,
  fallbackEducation?: string
): AboutContent {
  const merged = { ...DEFAULT_SITE_CONTENT.about, ...(rawAbout || {}) };
  const paragraphs =
    merged.paragraphs && merged.paragraphs.length > 0
      ? merged.paragraphs
      : merged.copy
      ? merged.copy
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [DEFAULT_SITE_CONTENT.about.copy];

  return {
    ...merged,
    education: merged.education || fallbackEducation || DEFAULT_SITE_CONTENT.about.education,
    paragraphs,
    copy: paragraphs.join('\n\n'),
    timeline: merged.timeline || [],
    customDetails: merged.customDetails || [],
  };
}

export function mergeSiteContentWithDefaults(raw?: Partial<SiteContent> | null): SiteContent {
  const data = raw || {};
  const hero = {
    ...DEFAULT_SITE_CONTENT.hero,
    ...(data.hero || {}),
    displayName: data.hero?.displayName ?? 'NGUYỄN THÀNH LUÂN',
    primaryLinkHref: data.hero?.primaryLinkHref || '#work',
    secondaryLinkHref: data.hero?.secondaryLinkHref || '#about',
    relatedLinks: data.hero?.relatedLinks || [],
    pinnedItemIds: data.hero?.pinnedItemIds || [],
    tickerItems:
      data.hero?.tickerItems && data.hero.tickerItems.length > 0
        ? data.hero.tickerItems
        : DEFAULT_SITE_CONTENT.hero.tickerItems,
  };

  const about = normalizeAboutContent(data.about, data.education);

  const rawCategories =
    data.skills?.categories && data.skills.categories.length > 0
      ? data.skills.categories
      : DEFAULT_SITE_CONTENT.skills.categories;

  const categories = [...rawCategories]
    .map((c, idx) => normalizeSkillCategory(c, idx))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const contacts = {
    ...DEFAULT_SITE_CONTENT.contacts,
    ...(data.contacts || {}),
    showEmail: data.contacts?.showEmail !== false,
    showSocialLinks: data.contacts?.showSocialLinks !== false,
    showAvailability: data.contacts?.showAvailability !== false,
    showLocation: data.contacts?.showLocation !== false,
  };

  const socialLinks = {
    ...DEFAULT_SITE_CONTENT.socialLinks,
    ...(data.socialLinks || {}),
    customLinks: data.socialLinks?.customLinks || [],
  };

  const footer = {
    ...DEFAULT_SITE_CONTENT.footer,
    ...(data.footer || {}),
    brandName: data.footer?.brandName ?? (hero.displayName || 'NGUYỄN THÀNH LUÂN'),
    footerLinks: data.footer?.footerLinks || [],
    showBrand: data.footer?.showBrand !== false,
    showTagline: data.footer?.showTagline !== false,
    showLinks: data.footer?.showLinks !== false,
    showSocialLinks: data.footer?.showSocialLinks !== false,
    showBackToTop: data.footer?.showBackToTop !== false,
  };

  return {
    hero,
    about,
    education: about.education || data.education || DEFAULT_SITE_CONTENT.education,
    skills: {
      sectionTitle: data.skills?.sectionTitle || 'Công cụ & kỹ năng.',
      sectionDescription:
        data.skills?.sectionDescription ||
        'Một số công nghệ và phương pháp mình thường sử dụng trong quá trình học, làm dự án.',
      categories,
    },
    contacts,
    socialLinks,
    footer,
    updatedAt: data.updatedAt,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Strips `undefined` values recursively because Firestore rejects `undefined` field values.
 * Preserves non-plain objects (such as Firestore FieldValue/serverTimestamp, Timestamp, Date).
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Builds an isolated Firestore patch object containing ONLY the edited page's fields.
 * Guarantees saving one page never clobbers unrelated pages.
 */
export function buildSectionPatchPayload(
  section: WebsitePageSectionKey,
  draft: SiteContent
): Record<string, unknown> {
  const timestamp = new Date().toISOString();

  switch (section) {
    case 'home':
      return stripUndefinedDeep({
        hero: {
          ...draft.hero,
          tickerItems: (draft.hero.tickerItems || []).map((s) => s.trim()).filter(Boolean),
          relatedLinks: (draft.hero.relatedLinks || []).filter((l) => l.label.trim() && l.url.trim()),
          pinnedItemIds: draft.hero.pinnedItemIds || [],
        },
        updatedAt: timestamp,
      });

    case 'about': {
      const normalizedParagraphs = (draft.about.paragraphs || [])
        .map((p) => p.trim())
        .filter(Boolean);
      const copyText =
        normalizedParagraphs.length > 0
          ? normalizedParagraphs.join('\n\n')
          : draft.about.copy || '';
      return stripUndefinedDeep({
        about: {
          ...draft.about,
          paragraphs: normalizedParagraphs.length > 0 ? normalizedParagraphs : [copyText],
          copy: copyText,
          timeline: (draft.about.timeline || []).filter((t) => t.title.trim() || t.period.trim()),
          customDetails: (draft.about.customDetails || []).filter(
            (d) => d.label.trim() && d.value.trim()
          ),
        },
        education: draft.about.education || draft.education,
        updatedAt: timestamp,
      });
    }

    case 'skills': {
      const cleanedCategories = (draft.skills.categories || []).map((cat, idx) => {
        const items = (cat.skillItems || [])
          .filter((item) => item.name.trim())
          .map((item, sIdx) => ({
            ...item,
            name: item.name.trim(),
            description: (item.description || '').trim(),
            displayOrder: sIdx + 1,
          }));
        return {
          id: cat.id || `skill-cat-${idx + 1}`,
          title: cat.title.trim() || `Nhóm kỹ năng ${idx + 1}`,
          description: (cat.description || '').trim(),
          displayOrder: idx + 1,
          skillItems: items,
          skills: items.map((i) => i.name),
        };
      });
      return stripUndefinedDeep({
        skills: {
          sectionTitle: draft.skills.sectionTitle || 'Công cụ & kỹ năng.',
          sectionDescription:
            draft.skills.sectionDescription ||
            'Một số công nghệ và phương pháp mình thường sử dụng trong quá trình học, làm dự án.',
          categories: cleanedCategories,
        },
        updatedAt: timestamp,
      });
    }

    case 'contact':
      return stripUndefinedDeep({
        contacts: {
          ...draft.contacts,
        },
        socialLinks: {
          ...draft.socialLinks,
          customLinks: (draft.socialLinks.customLinks || []).filter(
            (l) => l.label.trim() && l.url.trim()
          ),
        },
        updatedAt: timestamp,
      });

    case 'footer':
      return stripUndefinedDeep({
        footer: {
          ...draft.footer,
          footerLinks: (draft.footer.footerLinks || []).filter(
            (l) => l.label.trim() && l.url.trim()
          ),
          navigationGroups: (draft.footer.navigationGroups || []).map((grp, idx) => ({
            ...grp,
            title: grp.title.trim() || `Nhóm ${idx + 1}`,
            links: (grp.links || []).filter((l) => l.label.trim() && l.url.trim()),
          })).filter((grp) => grp.title.trim()),
          socialLinksOverride: (draft.footer.socialLinksOverride || []).filter(
            (s) => s.label.trim() && s.url.trim()
          ),
        },
        updatedAt: timestamp,
      });
  }
}

export function getSectionSliceForCompare(
  section: WebsitePageSectionKey,
  content: SiteContent | null
): unknown {
  if (!content) return null;
  switch (section) {
    case 'home':
      return content.hero;
    case 'about':
      return content.about;
    case 'skills':
      return content.skills;
    case 'contact':
      return { contacts: content.contacts, socialLinks: content.socialLinks };
    case 'footer':
      return content.footer;
  }
}

export function hasSiteSectionChanges(
  section: WebsitePageSectionKey,
  saved: SiteContent | null,
  draft: SiteContent | null
): boolean {
  if (!saved || !draft) return false;
  return (
    JSON.stringify(getSectionSliceForCompare(section, saved)) !==
    JSON.stringify(getSectionSliceForCompare(section, draft))
  );
}
