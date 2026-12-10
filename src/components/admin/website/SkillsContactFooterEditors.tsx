import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { SiteContent, SocialLinkEntry, FooterNavigationGroup, SkillCategory, SkillItem, ContactContent } from '../../../types/portfolio';
import { WebsitePageEditorShell } from './HomeAndAboutEditors';
import { ContactFooter } from '../../public/ContactFooter';
import { Toolkit } from '../../public/Toolkit';
import { ShowcaseIcon } from '../ShowcaseIcon';

const PLATFORM_PRESETS = [
  { platform: 'github', label: 'GitHub', icon: 'github' },
  { platform: 'facebook', label: 'Facebook', icon: 'facebook' },
  { platform: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { platform: 'youtube', label: 'YouTube', icon: 'youtube' },
  { platform: 'instagram', label: 'Instagram', icon: 'instagram' },
  { platform: 'tiktok', label: 'TikTok', icon: 'tiktok' },
  { platform: 'twitter', label: 'X (Twitter)', icon: 'twitter' },
  { platform: 'email', label: 'Email', icon: 'mail' },
  { platform: 'website', label: 'Website cá nhân', icon: 'globe' },
  { platform: 'custom', label: 'Tùy chỉnh khác', icon: 'external-link' },
];

const AVAILABLE_ICONS = [
  'github', 'facebook', 'linkedin', 'youtube', 'instagram', 'tiktok', 'twitter', 'mail', 'globe',
  'external-link', 'cpu', 'code', 'bot', 'eye', 'book', 'layers', 'flask', 'compass', 'award', 'certificate'
];

/* ============================================================================
 * 1. SKILLS CONTENT EDITOR (TOOLKIT)
 * ============================================================================ */
interface SkillsContentEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  onSave: () => void;
  onDiscard: () => void;
}

export const SkillsContentEditor: React.FC<SkillsContentEditorProps> = ({
  draft,
  onChange,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  onSave,
  onDiscard,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const skillsData = draft.skills || { categories: [] };

  const updateSkills = (patch: Partial<SiteContent['skills']>) => {
    onChange({
      ...draft,
      skills: { ...skillsData, ...patch },
    });
  };

  const categories = skillsData.categories || [];

  const updateCategories = (nextCats: SkillCategory[]) => {
    updateSkills({ categories: nextCats });
  };

  const addCategory = () => {
    updateCategories([
      ...categories,
      {
        id: `cat-${Date.now()}`,
        title: 'Nhóm kỹ năng mới',
        description: '',
        displayOrder: categories.length + 1,
        skillItems: [{ id: `si-${Date.now()}`, name: 'Kỹ năng VD', description: '', icon: 'cpu', displayOrder: 1 }],
        skills: [],
      },
    ]);
  };

  const updateCatItem = (idx: number, patch: Partial<SkillCategory>) => {
    const next = [...categories];
    next[idx] = { ...next[idx], ...patch };
    updateCategories(next);
  };

  const removeCategory = (idx: number) => {
    updateCategories(categories.filter((_, i) => i !== idx));
  };

  const addSkillItemToCat = (cIdx: number) => {
    const next = [...categories];
    const cat = { ...next[cIdx] };
    const items = cat.skillItems || [];
    cat.skillItems = [
      ...items,
      { id: `si-${Date.now()}`, name: '', description: '', icon: 'code', displayOrder: items.length + 1 },
    ];
    next[cIdx] = cat;
    updateCategories(next);
  };

  const updateSkillItemInCat = (cIdx: number, sIdx: number, patch: Partial<SkillItem>) => {
    const next = [...categories];
    const cat = { ...next[cIdx] };
    const items = [...(cat.skillItems || [])];
    items[sIdx] = { ...items[sIdx], ...patch };
    cat.skillItems = items;
    next[cIdx] = cat;
    updateCategories(next);
  };

  const removeSkillItemFromCat = (cIdx: number, sIdx: number) => {
    const next = [...categories];
    const cat = { ...next[cIdx] };
    cat.skillItems = (cat.skillItems || []).filter((_, i) => i !== sIdx);
    next[cIdx] = cat;
    updateCategories(next);
  };

  return (
    <WebsitePageEditorShell
      eyebrow="QUẢN LÝ TRANG WEBSITE · KỸ NĂNG & TOOLKIT"
      title="Chỉnh sửa Kỹ năng & Công cụ (Toolkit Manager)"
      subtitle="Quản lý các nhóm kỹ năng, danh mục công nghệ, icon minh họa và mô tả chi tiết."
      isDirty={isDirty}
      isSaving={isSaving}
      existsInFirestore={existsInFirestore}
      saveStatus={saveStatus}
      showPreview={showPreview}
      onTogglePreview={() => setShowPreview((p) => !p)}
      onSave={onSave}
      onDiscard={onDiscard}
      previewNode={
        <Toolkit
          categories={categories}
          sectionTitle={skillsData.sectionTitle}
          sectionDescription={skillsData.sectionDescription}
        />
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            1. TIÊU ĐỀ & MÔ TẢ CHUNG SECTION
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="admin-input-group">
              <label>Tiêu đề Section</label>
              <input
                type="text"
                className="admin-input"
                value={skillsData.sectionTitle || ''}
                placeholder="VD: Công cụ & kỹ năng."
                onChange={(e) => updateSkills({ sectionTitle: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Mô tả ngắn</label>
              <input
                type="text"
                className="admin-input"
                value={skillsData.sectionDescription || ''}
                placeholder="VD: Một số công nghệ và phương pháp..."
                onChange={(e) => updateSkills({ sectionDescription: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <div className="eyebrow mono" style={{ margin: '0 0 2px' }}>
                2. NHÓM KỸ NĂNG & TOOLKIT ({categories.length})
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                Quản lý các cột nhóm kỹ năng (Hardware, Software, Embedded, v.v.).
              </div>
            </div>
            <button
              type="button"
              className="admin-button"
              style={{ padding: '7px 12px', fontSize: '11px', background: 'var(--accent)', borderColor: 'var(--accent)' }}
              onClick={addCategory}
            >
              <Plus size={13} /> Thêm nhóm kỹ năng
            </button>
          </div>

          {categories.length === 0 ? (
            <div className="mono" style={{ fontSize: '12px', color: 'var(--muted)', padding: '20px 0', textAlign: 'center' }}>
              Chưa có nhóm kỹ năng nào. Nhấn "+ Thêm nhóm kỹ năng" để bắt đầu.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {categories.map((cat, cIdx) => (
                <div key={cat.id || cIdx} style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '10px', alignItems: 'center', marginBottom: '12px' }}>
                    <input
                      type="text"
                      className="admin-input"
                      style={{ background: 'var(--white)', fontWeight: 600, fontSize: '13px' }}
                      placeholder="Tên nhóm (VD: Hardware & IoT)"
                      value={cat.title}
                      onChange={(e) => updateCatItem(cIdx, { title: e.target.value })}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      style={{ background: 'var(--white)', fontSize: '12px' }}
                      placeholder="Mô tả phụ (Tùy chọn)"
                      value={cat.description || ''}
                      onChange={(e) => updateCatItem(cIdx, { description: e.target.value })}
                    />
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      style={{ padding: '8px', color: 'var(--accent)' }}
                      onClick={() => removeCategory(cIdx)}
                      title="Xóa nhóm này"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                        DANH SÁCH KỸ NĂNG TRONG NHÓM ({(cat.skillItems || []).length})
                      </span>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                        onClick={() => addSkillItemToCat(cIdx)}
                      >
                        + Thêm kỹ năng
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(cat.skillItems || []).map((si, sIdx) => (
                        <div key={si.id || sIdx} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr 120px auto', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="text"
                            className="admin-input"
                            style={{ background: 'var(--white)', fontSize: '12px', padding: '6px' }}
                            placeholder="Tên kỹ năng (VD: STM32 / C++)"
                            value={si.name}
                            onChange={(e) => updateSkillItemInCat(cIdx, sIdx, { name: e.target.value })}
                          />
                          <input
                            type="text"
                            className="admin-input"
                            style={{ background: 'var(--white)', fontSize: '12px', padding: '6px' }}
                            placeholder="Mô tả / Chi tiết (Tùy chọn)"
                            value={si.description || ''}
                            onChange={(e) => updateSkillItemInCat(cIdx, sIdx, { description: e.target.value })}
                          />
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {si.icon && <ShowcaseIcon icon={si.icon} size={13} />}
                            <select
                              className="admin-input"
                              style={{ background: 'var(--white)', fontSize: '11px', padding: '6px' }}
                              value={si.icon || 'code'}
                              onChange={(e) => updateSkillItemInCat(cIdx, sIdx, { icon: e.target.value })}
                            >
                              {AVAILABLE_ICONS.map((ic) => (
                                <option key={ic} value={ic}>
                                  {ic}
                                </option>
                              ))}
                            </select>
                          </div>
                          <button
                            type="button"
                            className="admin-button admin-button-secondary"
                            style={{ padding: '6px 8px', color: 'var(--accent)' }}
                            onClick={() => removeSkillItemFromCat(cIdx, sIdx)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WebsitePageEditorShell>
  );
};


/* ============================================================================
 * 2. CONTACT CONTENT EDITOR
 * ============================================================================ */
interface ContactContentEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  onSave: () => void;
  onDiscard: () => void;
}

export const ContactContentEditor: React.FC<ContactContentEditorProps> = ({
  draft,
  onChange,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  onSave,
  onDiscard,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const contact = draft.contacts || {
    sectionTitle: 'Cùng làm điều gì đó thú vị.',
    email: '',
    availabilityText: '',
    locationText: '',
  };

  const updateContact = (patch: Partial<ContactContent>) => {
    onChange({
      ...draft,
      contacts: { ...contact, ...patch },
    });
  };

  return (
    <WebsitePageEditorShell
      eyebrow="QUẢN LÝ TRANG WEBSITE · LIÊN HỆ & FOOTER"
      title="Chỉnh sửa Liên hệ (Contact Section)"
      subtitle="Quản lý thông điệp liên hệ, email, trạng thái sẵn sàng, địa điểm và hiển thị liên kết."
      isDirty={isDirty}
      isSaving={isSaving}
      existsInFirestore={existsInFirestore}
      saveStatus={saveStatus}
      showPreview={showPreview}
      onTogglePreview={() => setShowPreview((p) => !p)}
      onSave={onSave}
      onDiscard={onDiscard}
      previewNode={
        <ContactFooter
          contact={contact}
          socialLinks={draft.socialLinks}
          footer={draft.footer}
        />
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            THÔNG TIN LIÊN HỆ CHÍNH
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
              <label>Tiêu đề Section</label>
              <input
                type="text"
                className="admin-input"
                value={contact.sectionTitle}
                onChange={(e) => updateContact({ sectionTitle: e.target.value })}
              />
            </div>

            <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
              <label>Lời nhắn / Lời mời gọi hợp tác (Contact Message)</label>
              <textarea
                className="admin-input admin-textarea"
                value={contact.contactMessage || ''}
                placeholder="VD: Mình luôn sẵn sàng trao đổi về các dự án nhúng, IoT hoặc cơ hội cộng tác mới."
                onChange={(e) => updateContact({ contactMessage: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Email liên hệ</label>
              <input
                type="email"
                className="admin-input"
                value={contact.email}
                placeholder="name@example.com"
                onChange={(e) => updateContact({ email: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Trạng thái sẵn sàng (Availability Text)</label>
              <input
                type="text"
                className="admin-input"
                value={contact.availabilityText || ''}
                placeholder="VD: Sẵn sàng cho dự án mới / Available for hire"
                onChange={(e) => updateContact({ availabilityText: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Địa điểm (Location)</label>
              <input
                type="text"
                className="admin-input"
                value={contact.locationText || ''}
                placeholder="VD: TP. Hồ Chí Minh, Việt Nam"
                onChange={(e) => updateContact({ locationText: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Số điện thoại (Tùy chọn)</label>
              <input
                type="text"
                className="admin-input"
                value={contact.phoneOptional || ''}
                placeholder="+84 ..."
                onChange={(e) => updateContact({ phoneOptional: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', marginTop: '16px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={contact.showEmail !== false}
                onChange={(e) => updateContact({ showEmail: e.target.checked })}
              />
              Hiển thị Email CTA
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={contact.showAvailability !== false}
                onChange={(e) => updateContact({ showAvailability: e.target.checked })}
              />
              Hiển thị Trạng thái sẵn sàng
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={contact.showLocation !== false}
                onChange={(e) => updateContact({ showLocation: e.target.checked })}
              />
              Hiển thị Địa điểm
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={contact.showSocialLinks !== false}
                onChange={(e) => updateContact({ showSocialLinks: e.target.checked })}
              />
              Hiển thị Mạng xã hội ở phần Liên hệ
            </label>
          </div>
        </div>
      </div>
    </WebsitePageEditorShell>
  );
};


/* ============================================================================
 * 3. FOOTER CONTENT EDITOR (FOOTER BUILDER)
 * ============================================================================ */
interface FooterContentEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  onSave: () => void;
  onDiscard: () => void;
}

export const FooterContentEditor: React.FC<FooterContentEditorProps> = ({
  draft,
  onChange,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  onSave,
  onDiscard,
}) => {
  const [showPreview, setShowPreview] = useState(false);

  const footer = draft.footer;

  const updateFooter = (patch: Partial<SiteContent['footer']>) => {
    onChange({
      ...draft,
      footer: { ...footer, ...patch },
    });
  };

  // Ensure socialLinksOverride is populated (initialize from legacy if empty)
  const getSocialList = (): SocialLinkEntry[] => {
    if (footer.socialLinksOverride && footer.socialLinksOverride.length > 0) {
      return footer.socialLinksOverride;
    }
    const starter: SocialLinkEntry[] = [];
    if (draft.socialLinks?.githubUrl) {
      starter.push({ id: 'soc-gh', platform: 'github', label: 'GitHub', url: draft.socialLinks.githubUrl, icon: 'github', isVisible: true });
    }
    if (draft.socialLinks?.linkedinUrl) {
      starter.push({ id: 'soc-li', platform: 'linkedin', label: 'LinkedIn', url: draft.socialLinks.linkedinUrl, icon: 'linkedin', isVisible: true });
    }
    if (draft.socialLinks?.facebookUrl) {
      starter.push({ id: 'soc-fb', platform: 'facebook', label: 'Facebook', url: draft.socialLinks.facebookUrl, icon: 'facebook', isVisible: true });
    }
    if (draft.socialLinks?.youtubeUrl) {
      starter.push({ id: 'soc-yt', platform: 'youtube', label: 'YouTube', url: draft.socialLinks.youtubeUrl, icon: 'youtube', isVisible: true });
    }
    return starter;
  };

  const socialList = getSocialList();

  const updateSocialList = (newList: SocialLinkEntry[]) => {
    updateFooter({ socialLinksOverride: newList });
  };

  const addSocialLink = () => {
    const next = [
      ...socialList,
      {
        id: `soc-${Date.now()}`,
        platform: 'custom',
        label: 'Mạng xã hội mới',
        url: '',
        icon: 'external-link',
        isVisible: true,
      },
    ];
    updateSocialList(next);
  };

  const updateSocialItem = (idx: number, patch: Partial<SocialLinkEntry>) => {
    const next = [...socialList];
    const curr = { ...next[idx], ...patch };
    if (patch.platform && patch.platform !== 'custom') {
      const preset = PLATFORM_PRESETS.find((p) => p.platform === patch.platform);
      if (preset) {
        curr.label = preset.label;
        curr.icon = preset.icon;
      }
    }
    next[idx] = curr;
    updateSocialList(next);
  };

  const moveSocialItem = (idx: number, dir: -1 | 1) => {
    const next = [...socialList];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateSocialList(next);
  };

  const removeSocialItem = (idx: number) => {
    updateSocialList(socialList.filter((_, i) => i !== idx));
  };

  // Navigation Groups handlers
  const navGroups = footer.navigationGroups || [];

  const updateNavGroups = (nextGroups: FooterNavigationGroup[]) => {
    updateFooter({ navigationGroups: nextGroups });
  };

  const addNavGroup = () => {
    updateNavGroups([
      ...navGroups,
      {
        id: `grp-${Date.now()}`,
        title: 'Nhóm điều hướng mới',
        isVisible: true,
        links: [{ id: `lnk-${Date.now()}`, label: 'Hồ sơ', url: '#work', isVisible: true }],
      },
    ]);
  };

  const updateGroupTitle = (gIdx: number, title: string) => {
    const next = [...navGroups];
    next[gIdx] = { ...next[gIdx], title };
    updateNavGroups(next);
  };

  const toggleGroupVisibility = (gIdx: number) => {
    const next = [...navGroups];
    next[gIdx] = { ...next[gIdx], isVisible: next[gIdx].isVisible === false ? true : false };
    updateNavGroups(next);
  };

  const removeNavGroup = (gIdx: number) => {
    updateNavGroups(navGroups.filter((_, i) => i !== gIdx));
  };

  const addLinkToGroup = (gIdx: number) => {
    const next = [...navGroups];
    const group = { ...next[gIdx] };
    group.links = [
      ...(group.links || []),
      { id: `lnk-${Date.now()}`, label: '', url: '', isVisible: true },
    ];
    next[gIdx] = group;
    updateNavGroups(next);
  };

  const updateLinkInGroup = (gIdx: number, lIdx: number, patch: Partial<FooterNavigationGroup['links'][0]>) => {
    const next = [...navGroups];
    const group = { ...next[gIdx] };
    const links = [...group.links];
    links[lIdx] = { ...links[lIdx], ...patch };
    group.links = links;
    next[gIdx] = group;
    updateNavGroups(next);
  };

  const removeLinkFromGroup = (gIdx: number, lIdx: number) => {
    const next = [...navGroups];
    const group = { ...next[gIdx] };
    group.links = group.links.filter((_, i) => i !== lIdx);
    next[gIdx] = group;
    updateNavGroups(next);
  };

  return (
    <WebsitePageEditorShell
      eyebrow="QUẢN LÝ TRANG WEBSITE · FOOTER BUILDER"
      title="Footer Builder & Trình quản lý Chân trang"
      subtitle="Tùy chỉnh toàn diện thông tin thương hiệu, quản lý linh hoạt mạng xã hội kèm icon độc lập, nhóm điều hướng và bản quyền."
      isDirty={isDirty}
      isSaving={isSaving}
      existsInFirestore={existsInFirestore}
      saveStatus={saveStatus}
      showPreview={showPreview}
      onTogglePreview={() => setShowPreview((p) => !p)}
      onSave={onSave}
      onDiscard={onDiscard}
      previewNode={
        <ContactFooter
          contact={draft.contacts}
          socialLinks={draft.socialLinks}
          footer={footer}
        />
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {/* 1. Brand & Bottom Bar Info */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            1. THÔNG TIN THƯƠNG HIỆU & BẢN QUYỀN
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <div className="admin-input-group">
              <label>Tên / Thương hiệu cá nhân</label>
              <input
                type="text"
                className="admin-input"
                value={footer.brandName || ''}
                placeholder="VD: NGUYỄN THÀNH LUÂN"
                onChange={(e) => updateFooter({ brandName: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Nội dung Copyright</label>
              <input
                type="text"
                className="admin-input"
                value={footer.copyright}
                placeholder="VD: © 2026 Nguyễn Thành Luân"
                onChange={(e) => updateFooter({ copyright: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Đoạn mô tả ngắn / Tagline</label>
              <input
                type="text"
                className="admin-input"
                value={footer.tagline}
                placeholder="VD: Designed with curiosity."
                onChange={(e) => updateFooter({ tagline: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Nhãn nút Về đầu trang</label>
              <input
                type="text"
                className="admin-input"
                value={footer.backToTopText}
                placeholder="VD: Back to top ↑"
                onChange={(e) => updateFooter({ backToTopText: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', marginTop: '12px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={footer.showBrand !== false}
                onChange={(e) => updateFooter({ showBrand: e.target.checked })}
              />
              Hiển thị Tên thương hiệu
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={footer.showTagline !== false}
                onChange={(e) => updateFooter({ showTagline: e.target.checked })}
              />
              Hiển thị Tagline
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={footer.showLinks !== false}
                onChange={(e) => updateFooter({ showLinks: e.target.checked })}
              />
              Hiển thị Danh sách điều hướng
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={footer.showSocialLinks !== false}
                onChange={(e) => updateFooter({ showSocialLinks: e.target.checked })}
              />
              Hiển thị Mạng xã hội ở Footer
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={footer.showBackToTop !== false}
                onChange={(e) => updateFooter({ showBackToTop: e.target.checked })}
              />
              Hiển thị nút Back to top
            </label>
          </div>
        </div>

        {/* 2. Dynamic Social Links Manager */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <div className="eyebrow mono" style={{ margin: '0 0 2px' }}>
                2. QUẢN LÝ LIÊN KẾT MẠNG XÃ HỘI ({socialList.length})
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                Thêm, sửa, đổi icon, bật/tắt hoặc sắp xếp thứ tự các kênh kết nối cá nhân.
              </div>
            </div>
            <button
              type="button"
              className="admin-button"
              style={{ padding: '7px 12px', fontSize: '11px', background: 'var(--accent)', borderColor: 'var(--accent)' }}
              onClick={addSocialLink}
            >
              <Plus size={13} /> Thêm liên kết mạng xã hội
            </button>
          </div>

          {socialList.length === 0 ? (
            <div className="mono" style={{ fontSize: '12px', color: 'var(--muted)', padding: '20px 0', textAlign: 'center' }}>
              Chưa có liên kết mạng xã hội nào. Nhấn "+ Thêm liên kết mạng xã hội" để bắt đầu.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {socialList.map((soc, idx) => (
                <div
                  key={soc.id}
                  style={{
                    background: soc.isVisible === false ? '#f7f6f1' : 'var(--paper)',
                    border: '1px solid var(--line)',
                    padding: '12px 14px',
                    display: 'grid',
                    gridTemplateColumns: '150px 1.2fr 1.6fr 130px auto',
                    gap: '10px',
                    alignItems: 'center',
                    opacity: soc.isVisible === false ? 0.65 : 1,
                  }}
                >
                  <select
                    className="admin-input"
                    style={{ background: 'var(--white)', fontSize: '12px', padding: '7px' }}
                    value={soc.platform || 'custom'}
                    onChange={(e) => updateSocialItem(idx, { platform: e.target.value })}
                  >
                    {PLATFORM_PRESETS.map((p) => (
                      <option key={p.platform} value={p.platform}>
                        {p.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    className="admin-input"
                    style={{ background: 'var(--white)', fontSize: '12px', padding: '7px' }}
                    placeholder="Tên hiển thị (VD: GitHub)"
                    value={soc.label}
                    onChange={(e) => updateSocialItem(idx, { label: e.target.value })}
                  />

                  <input
                    type="url"
                    className="admin-input"
                    style={{ background: 'var(--white)', fontSize: '12px', padding: '7px' }}
                    placeholder="https://..."
                    value={soc.url}
                    onChange={(e) => updateSocialItem(idx, { url: e.target.value })}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {soc.icon ? <ShowcaseIcon icon={soc.icon} size={14} /> : null}
                    <select
                      className="admin-input"
                      style={{ background: 'var(--white)', fontSize: '11px', padding: '7px' }}
                      value={soc.icon || 'external-link'}
                      onChange={(e) => updateSocialItem(idx, { icon: e.target.value })}
                    >
                      {AVAILABLE_ICONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      style={{ padding: '6px' }}
                      title={soc.isVisible === false ? 'Đang ẩn' : 'Đang hiện'}
                      onClick={() => updateSocialItem(idx, { isVisible: soc.isVisible === false ? true : false })}
                    >
                      {soc.isVisible === false ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      style={{ padding: '6px' }}
                      disabled={idx === 0}
                      onClick={() => moveSocialItem(idx, -1)}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      style={{ padding: '6px' }}
                      disabled={idx === socialList.length - 1}
                      onClick={() => moveSocialItem(idx, 1)}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="admin-button admin-button-secondary"
                      style={{ padding: '6px', color: 'var(--accent)' }}
                      onClick={() => removeSocialItem(idx)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Navigation Groups Builder */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <div className="eyebrow mono" style={{ margin: '0 0 2px' }}>
                3. NHÓM ĐIỀU HƯỚNG CHÂN TRANG ({navGroups.length})
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                Tạo các cột nhóm liên kết trỏ đến section nội bộ (#work, #about, #contact) hoặc trang ngoài.
              </div>
            </div>
            <button
              type="button"
              className="admin-button admin-button-secondary"
              style={{ padding: '7px 12px', fontSize: '11px' }}
              onClick={addNavGroup}
            >
              <Plus size={13} /> Thêm nhóm điều hướng
            </button>
          </div>

          {navGroups.length === 0 ? (
            <div className="mono" style={{ fontSize: '12px', color: 'var(--muted)', padding: '16px 0', textAlign: 'center' }}>
              Chưa có nhóm điều hướng nào. Nhấn "+ Thêm nhóm điều hướng" để tạo cột liên kết ở Footer.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {navGroups.map((group, gIdx) => (
                <div
                  key={group.id}
                  style={{
                    background: group.isVisible === false ? '#f7f6f1' : 'var(--paper)',
                    border: '1px solid var(--line)',
                    padding: '16px',
                    opacity: group.isVisible === false ? 0.65 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flex: 1 }}>
                      <span className="mono" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent)' }}>
                        NHÓM #{gIdx + 1}
                      </span>
                      <input
                        type="text"
                        className="admin-input"
                        style={{ background: 'var(--white)', fontWeight: 600, fontSize: '13px', padding: '6px 10px' }}
                        value={group.title}
                        placeholder="Tiêu đề nhóm (VD: Khám phá / Tài nguyên)"
                        onChange={(e) => updateGroupTitle(gIdx, e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '6px 10px', fontSize: '11px' }}
                        onClick={() => toggleGroupVisibility(gIdx)}
                      >
                        {group.isVisible === false ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{group.isVisible === false ? 'Đang ẩn' : 'Hiển thị'}</span>
                      </button>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '6px 8px', color: 'var(--accent)' }}
                        onClick={() => removeNavGroup(gIdx)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                        LIÊN KẾT TRONG NHÓM ({group.links.length})
                      </span>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                        onClick={() => addLinkToGroup(gIdx)}
                      >
                        + Thêm liên kết
                      </button>
                    </div>

                    {group.links.length === 0 ? (
                      <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        Nhóm này chưa có liên kết.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {group.links.map((link, lIdx) => (
                          <div
                            key={link.id}
                            style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.6fr auto', gap: '8px', alignItems: 'center' }}
                          >
                            <input
                              type="text"
                              className="admin-input"
                              style={{ background: 'var(--white)', fontSize: '12px', padding: '6px 8px' }}
                              placeholder="Tên hiển thị (VD: Dự án nổi bật)"
                              value={link.label}
                              onChange={(e) => updateLinkInGroup(gIdx, lIdx, { label: e.target.value })}
                            />
                            <input
                              type="text"
                              className="admin-input"
                              style={{ background: 'var(--white)', fontSize: '12px', padding: '6px 8px' }}
                              placeholder="Đường dẫn (#work hoặc https://...)"
                              value={link.url}
                              onChange={(e) => updateLinkInGroup(gIdx, lIdx, { url: e.target.value })}
                            />
                            <button
                              type="button"
                              className="admin-button admin-button-secondary"
                              style={{ padding: '6px 8px', color: 'var(--accent)' }}
                              onClick={() => removeLinkFromGroup(gIdx, lIdx)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WebsitePageEditorShell>
  );
};
