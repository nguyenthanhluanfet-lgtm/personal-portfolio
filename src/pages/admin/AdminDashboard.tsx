import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Database,
  FileCode2,
  FolderTree,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Mail,
  Menu,
  PanelBottom,
  RefreshCw,
  Sliders,
  Tags,
  X,
} from 'lucide-react';
import { formatSafeErrorMessage } from '../../firebase/errors';
import {
  Category,
  ContentTypeDef,
  CustomFieldDef,
  MediaReference,
  PageSection,
  Project,
  ShowcaseFolder,
  ShowcaseItem,
  ShowcaseItemType,
  SiteContent,
  Tag,
} from '../../types/portfolio';
import {
  batchReorderShowcaseFolders,
  batchReorderShowcaseItems,
  DEFAULT_PAGE_SECTIONS,
  deleteContentType,
  deleteCustomFieldDef,
  deleteMediaReference,
  deleteShowcaseFolder,
  deleteShowcaseItem,
  deleteTag,
  duplicateShowcaseItem,
  getAllShowcaseDataAdmin,
  getContentTypes,
  getCustomFieldDefs,
  getMediaReferences,
  getPageSections,
  getSiteContentWithStatus,
  getTags,
  migrateLegacyToShowcase,
  saveContentType,
  saveCustomFieldDef,
  saveMediaReference,
  savePageSections,
  saveShowcaseFolder,
  saveShowcaseItem,
  saveTag,
  updateSiteContentSection,
} from '../../services/siteService';
import { DEFAULT_SITE_CONTENT } from '../../data/defaultData';
import { useAuth } from '../../context/AuthContext';
import { ShowcaseFileManager } from '../../components/admin/ShowcaseFileManager';
import { FolderFormModal } from '../../components/admin/FolderFormModal';
import { ShowcaseItemModal } from '../../components/admin/ShowcaseItemModal';
import { ContentTypeManager } from '../../components/admin/ContentTypeManager';
import { TagManager } from '../../components/admin/TagManager';
import { MediaManager } from '../../components/admin/MediaManager';
import { PageBuilder } from '../../components/admin/PageBuilder';
import { CustomFieldManager } from '../../components/admin/CustomFieldManager';
import { DataBackupModal } from '../../components/admin/DataBackupModal';
import { Toast, ToastMessage } from '../../components/admin/Toast';
import { BUILT_IN_CONTENT_TYPES } from '../../utils/showcaseTree';
import {
  hasSiteSectionChanges,
  mergeSiteContentWithDefaults,
  WebsitePageSectionKey,
} from '../../utils/siteContentUtils';
import {
  AboutContentEditor,
  HomeContentEditor,
} from '../../components/admin/website/HomeAndAboutEditors';
import {
  ContactContentEditor,
  FooterContentEditor,
  SkillsContentEditor,
} from '../../components/admin/website/SkillsContactFooterEditors';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onPreviewProject: (slug: string) => void;
}

type AdminSection =
  | 'showcase'
  | 'overview'
  | 'site-home'
  | 'site-about'
  | 'site-skills'
  | 'site-contact'
  | 'site-footer'
  | 'page-builder'
  | 'content-types'
  | 'tags'
  | 'custom-fields'
  | 'media'
  | 'migration';

function sectionToPageKey(sec: AdminSection): WebsitePageSectionKey | null {
  switch (sec) {
    case 'site-home':
      return 'home';
    case 'site-about':
      return 'about';
    case 'site-skills':
      return 'skills';
    case 'site-contact':
      return 'contact';
    case 'site-footer':
      return 'footer';
    default:
      return null;
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBackToSite,
  onPreviewProject,
}) => {
  const { currentUser, logout } = useAuth();

  // Active section & sidebar state
  const [activeSection, setActiveSection] = useState<AdminSection>('showcase');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = sessionStorage.getItem('admin_sidebar_groups');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { showcase: true, website: true, structure: true };
  });

  // Always initialize defaults so Website Content Editors are never blank
  const initialDefaultContent = useMemo(
    () => mergeSiteContentWithDefaults(DEFAULT_SITE_CONTENT),
    []
  );

  // Loaded data
  const [folders, setFolders] = useState<ShowcaseFolder[]>([]);
  const [items, setItems] = useState<ShowcaseItem[]>([]);
  const [legacyProjects, setLegacyProjects] = useState<Project[]>([]);
  const [legacyCategories, setLegacyCategories] = useState<Category[]>([]);
  const [unmigratedCount, setUnmigratedCount] = useState(0);
  const [hasFirestoreShowcase, setHasFirestoreShowcase] = useState(true);
  const [contentTypes, setContentTypes] = useState<ContentTypeDef[]>(BUILT_IN_CONTENT_TYPES);
  const [tags, setTags] = useState<Tag[]>([]);
  const [customFields, setCustomFields] = useState<CustomFieldDef[]>([]);
  const [pageSections, setPageSections] = useState<PageSection[]>(DEFAULT_PAGE_SECTIONS);
  const [pageSectionsDraft, setPageSectionsDraft] = useState<PageSection[]>(DEFAULT_PAGE_SECTIONS);
  const [mediaList, setMediaList] = useState<MediaReference[]>([]);

  const [siteContent, setSiteContent] = useState<SiteContent>(initialDefaultContent);
  const [settingsDraft, setSettingsDraft] = useState<SiteContent>(initialDefaultContent);
  const [siteContentInFirestore, setSiteContentInFirestore] = useState<boolean>(false);

  const [loading, setLoading] = useState(true);
  const [loadWarnings, setLoadWarnings] = useState<string[]>([]);

  // Modals & action states
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<ShowcaseFolder | null>(null);
  const [initialFolderParentId, setInitialFolderParentId] = useState<string | null>(null);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ShowcaseItem | null>(null);
  const [defaultItemFolderId, setDefaultItemFolderId] = useState<string>('');
  const [defaultItemType, setDefaultItemType] = useState<ShowcaseItemType>('project');

  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [pendingNavAction, setPendingNavAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: String(Date.now()), type, text });
  };

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        sessionStorage.setItem('admin_sidebar_groups', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const loadAllData = async () => {
    setLoading(true);
    const warnings: string[] = [];

    const [
      showcaseSettled,
      ctSettled,
      tagSettled,
      cfSettled,
      secSettled,
      medSettled,
      contentSettled,
    ] = await Promise.allSettled([
      getAllShowcaseDataAdmin(),
      getContentTypes(true),
      getTags(),
      getCustomFieldDefs(),
      getPageSections(),
      getMediaReferences(),
      getSiteContentWithStatus(),
    ]);

    if (showcaseSettled.status === 'fulfilled') {
      const res = showcaseSettled.value;
      setFolders(res.folders);
      setItems(res.items);
      setLegacyProjects(res.legacyProjects);
      setLegacyCategories(res.legacyCategories);
      setUnmigratedCount(res.unmigratedCount);
      setHasFirestoreShowcase(res.hasFirestoreShowcase);
    } else {
      warnings.push(
        formatSafeErrorMessage(
          showcaseSettled.reason,
          'Đã xảy ra lỗi khi tải dữ liệu hồ sơ trưng bày. Vui lòng thử lại.'
        )
      );
    }

    if (ctSettled.status === 'fulfilled') {
      setContentTypes(ctSettled.value);
    }

    if (tagSettled.status === 'fulfilled') {
      setTags(tagSettled.value || []);
    }

    if (cfSettled.status === 'fulfilled') {
      setCustomFields(cfSettled.value || []);
    }

    if (secSettled.status === 'fulfilled') {
      const loadedSecs = secSettled.value || DEFAULT_PAGE_SECTIONS;
      setPageSections(loadedSecs);
      setPageSectionsDraft(JSON.parse(JSON.stringify(loadedSecs)));
    }

    if (medSettled.status === 'fulfilled') {
      setMediaList(medSettled.value || []);
    }

    if (contentSettled.status === 'fulfilled') {
      const { content, existsInFirestore } = contentSettled.value;
      setSiteContent(content);
      setSettingsDraft(JSON.parse(JSON.stringify(content)));
      setSiteContentInFirestore(existsInFirestore);
    } else {
      warnings.push(
        formatSafeErrorMessage(
          contentSettled.reason,
          'Đã xảy ra lỗi khi tải nội dung website. Đang hiển thị giá trị mặc định.'
        )
      );
    }

    setLoadWarnings(warnings);
    if (warnings.length > 0) {
      showToast('Không thể tải đầy đủ dữ liệu quản trị. Vui lòng kiểm tra thông báo phía trên.', 'error');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Dirty-state checks for Website Content pages
  const currentPageKey = sectionToPageKey(activeSection);
  const sectionsDirty = useMemo(
    () => JSON.stringify(pageSections) !== JSON.stringify(pageSectionsDraft),
    [pageSections, pageSectionsDraft]
  );

  const isCurrentPageDirty = useMemo(() => {
    if (!currentPageKey) return false;
    const contentDirty = hasSiteSectionChanges(currentPageKey, siteContent, settingsDraft);
    if (currentPageKey === 'home') {
      return contentDirty || sectionsDirty;
    }
    return contentDirty;
  }, [currentPageKey, siteContent, settingsDraft, sectionsDirty]);

  // Browser tab close / refresh protection when unsaved edits exist
  useEffect(() => {
    if (!isCurrentPageDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isCurrentPageDirty]);

  const handleSaveWebsitePage = async (pageKey: WebsitePageSectionKey): Promise<boolean> => {
    setIsSavingSettings(true);
    setSaveStatus(null);
    try {
      await updateSiteContentSection(pageKey, settingsDraft);

      // On Homepage, also persist Section toggle/ordering if modified
      if (pageKey === 'home' && sectionsDirty) {
        await savePageSections(pageSectionsDraft);
        setPageSections(JSON.parse(JSON.stringify(pageSectionsDraft)));
      }

      // Sync ONLY saved slice back to saved baseline
      const nextSaved = JSON.parse(JSON.stringify(siteContent)) as SiteContent;
      if (pageKey === 'home') {
        nextSaved.hero = JSON.parse(JSON.stringify(settingsDraft.hero));
      } else if (pageKey === 'about') {
        nextSaved.about = JSON.parse(JSON.stringify(settingsDraft.about));
        nextSaved.education = settingsDraft.about.education || settingsDraft.education;
      } else if (pageKey === 'skills') {
        nextSaved.skills = JSON.parse(JSON.stringify(settingsDraft.skills));
      } else if (pageKey === 'contact') {
        nextSaved.contacts = JSON.parse(JSON.stringify(settingsDraft.contacts));
        nextSaved.socialLinks = JSON.parse(JSON.stringify(settingsDraft.socialLinks));
      } else if (pageKey === 'footer') {
        nextSaved.footer = JSON.parse(JSON.stringify(settingsDraft.footer));
      }

      setSiteContent(nextSaved);
      setSiteContentInFirestore(true);

      const timeStr = new Date().toLocaleTimeString('vi-VN');
      setSaveStatus({
        type: 'success',
        text: `Đã lưu thay đổi lên Cloud Firestore thành công lúc ${timeStr}. Website công khai đã được đồng bộ.`,
      });
      showToast('Đã lưu thay đổi nội dung Website lên Firestore');
      return true;
    } catch (err: any) {
      const msg = formatSafeErrorMessage(
        err,
        'Không thể lưu dữ liệu. Vui lòng kiểm tra kết nối mạng và quyền quản trị.'
      );
      setSaveStatus({
        type: 'error',
        text: `Lưu thất bại: ${msg}`,
      });
      showToast(`Lưu thất bại: ${msg}`, 'error');
      return false;
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleDiscardWebsitePage = (pageKey: WebsitePageSectionKey) => {
    const reverted = JSON.parse(JSON.stringify(settingsDraft)) as SiteContent;
    if (pageKey === 'home') {
      reverted.hero = JSON.parse(JSON.stringify(siteContent.hero));
      setPageSectionsDraft(JSON.parse(JSON.stringify(pageSections)));
    } else if (pageKey === 'about') {
      reverted.about = JSON.parse(JSON.stringify(siteContent.about));
      reverted.education = siteContent.education;
    } else if (pageKey === 'skills') {
      reverted.skills = JSON.parse(JSON.stringify(siteContent.skills));
    } else if (pageKey === 'contact') {
      reverted.contacts = JSON.parse(JSON.stringify(siteContent.contacts));
      reverted.socialLinks = JSON.parse(JSON.stringify(siteContent.socialLinks));
    } else if (pageKey === 'footer') {
      reverted.footer = JSON.parse(JSON.stringify(siteContent.footer));
    }
    setSettingsDraft(reverted);
    setSaveStatus(null);
    showToast('Đã hủy các thay đổi chưa lưu');
  };

  // Safe migration handler
  const handleMigrateLegacy = async () => {
    setIsMigrating(true);
    try {
      const res = await migrateLegacyToShowcase();
      showToast(
        `Chuyển đổi an toàn hoàn tất: +${res.foldersCreated} thư mục, +${res.itemsCreated} mục (đã bỏ qua ${res.alreadyMigrated} mục trùng).`
      );
      await loadAllData();
    } catch (err: any) {
      showToast(formatSafeErrorMessage(err, 'Lỗi trong quá trình di trú dữ liệu'), 'error');
    } finally {
      setIsMigrating(false);
    }
  };

  // Folder handlers
  const handleSaveFolder = async (data: Omit<ShowcaseFolder, 'id'> & { id?: string }) => {
    await saveShowcaseFolder(data, folders);
    showToast(data.id ? `Đã cập nhật thư mục "${data.name}"` : `Đã tạo thư mục "${data.name}"`);
    await loadAllData();
  };

  const handleDeleteFolder = async (folderId: string, moveTargetFolderId?: string) => {
    await deleteShowcaseFolder(folderId, moveTargetFolderId);
    showToast('Đã xóa thư mục thành công');
    await loadAllData();
  };

  const handleReorderFolders = async (updates: Array<{ id: string; displayOrder: number }>) => {
    await batchReorderShowcaseFolders(updates);
    showToast('Đã cập nhật thứ tự thư mục');
    await loadAllData();
  };

  const handleToggleFolderVisibility = async (folder: ShowcaseFolder) => {
    await saveShowcaseFolder({ ...folder, isPublic: !folder.isPublic }, folders);
    showToast(
      !folder.isPublic
        ? `Đã bật hiển thị công khai thư mục "${folder.name}"`
        : `Đã ẩn thư mục "${folder.name}" khỏi website`
    );
    await loadAllData();
  };

  // Item handlers
  const handleSaveItem = async (data: Omit<ShowcaseItem, 'id'> & { id?: string }) => {
    await saveShowcaseItem(data);
    showToast(data.id ? `Đã cập nhật "${data.title}"` : `Đã tạo mới "${data.title}"`);
    await loadAllData();
  };

  const handleDuplicateItem = async (item: ShowcaseItem) => {
    try {
      await duplicateShowcaseItem(item, items);
      showToast(`Đã nhân bản "${item.title}" ở trạng thái bản nháp`);
      await loadAllData();
    } catch (err: any) {
      showToast(formatSafeErrorMessage(err, 'Lỗi khi nhân bản mục'), 'error');
    }
  };

  const handleMoveItem = async (item: ShowcaseItem, targetFolderId: string) => {
    try {
      await saveShowcaseItem({ ...item, folderId: targetFolderId });
      showToast(`Đã chuyển "${item.title}" sang thư mục mới`);
      await loadAllData();
    } catch (err: any) {
      showToast(formatSafeErrorMessage(err, 'Lỗi khi di chuyển mục'), 'error');
    }
  };

  const handleToggleItemVisibility = async (item: ShowcaseItem) => {
    const currentlyPublic = item.status === 'published' && item.isVisible !== false;
    await saveShowcaseItem({
      ...item,
      status: currentlyPublic ? item.status : 'published',
      isVisible: !currentlyPublic,
    });
    showToast(
      currentlyPublic
        ? `Đã ẩn "${item.title}" khỏi website công khai`
        : `Đã bật hiển thị "${item.title}"`
    );
    await loadAllData();
  };

  const handleReorderItems = async (updates: Array<{ id: string; displayOrder: number }>) => {
    await batchReorderShowcaseItems(updates);
    showToast('Đã lưu thứ tự sắp xếp mới');
    await loadAllData();
  };

  const handleDeleteItem = async (itemId: string) => {
    await deleteShowcaseItem(itemId);
    showToast('Đã xóa mục nội dung');
    await loadAllData();
  };

  // ContentType handlers
  const handleSaveContentType = async (ct: Omit<ContentTypeDef, 'id'> & { id?: string }) => {
    await saveContentType(ct);
    showToast(`Đã lưu loại nội dung "${ct.singularLabel}"`);
    await loadAllData();
  };

  const handleDeleteContentType = async (id: string) => {
    await deleteContentType(id);
    showToast('Đã xóa loại nội dung');
    await loadAllData();
  };

  // Other CMS handlers
  const handleSaveTag = async (t: Omit<Tag, 'id'> & { id?: string }) => {
    await saveTag(t);
    showToast(`Đã lưu tag #${t.name}`);
    await loadAllData();
  };

  const handleDeleteTag = async (id: string) => {
    await deleteTag(id);
    showToast('Đã xóa tag');
    await loadAllData();
  };

  const handleSaveCustomField = async (cf: Omit<CustomFieldDef, 'id'> & { id?: string }) => {
    await saveCustomFieldDef(cf);
    showToast(`Đã lưu trường "${cf.label}"`);
    await loadAllData();
  };

  const handleDeleteCustomField = async (id: string) => {
    await deleteCustomFieldDef(id);
    showToast('Đã xóa trường tùy chỉnh');
    await loadAllData();
  };

  const handleSaveMedia = async (m: Omit<MediaReference, 'id'> & { id?: string }) => {
    await saveMediaReference(m);
    showToast(`Đã lưu media "${m.title}"`);
    await loadAllData();
  };

  const handleDeleteMedia = async (id: string) => {
    await deleteMediaReference(id);
    showToast('Đã xóa tham chiếu media');
    await loadAllData();
  };

  const handleSavePageSections = async (secs: PageSection[]) => {
    await savePageSections(secs);
    setPageSections(secs);
    setPageSectionsDraft(JSON.parse(JSON.stringify(secs)));
    showToast('Đã lưu bố cục trang chủ');
  };

  // Counts
  const itemCountsByType = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const it of items) {
      counts[it.type] = (counts[it.type] || 0) + 1;
    }
    return counts;
  }, [items]);

  // Compatibility bridge for TagManager expecting Project[] shape
  const itemsAsLegacyShape = useMemo<Project[]>(
    () =>
      items.map((it) => ({
        id: it.id,
        title: it.title,
        slug: it.slug,
        category: it.folderId,
        year: it.year || it.timePeriod || '',
        summary: it.summary,
        technologies: it.technologies || [],
        tags: it.tags || [],
        status: it.status,
        displayOrder: it.displayOrder,
      })),
    [items]
  );

  // Navigation guard helper
  const attemptActionWithUnsavedCheck = (action: () => void) => {
    if (isCurrentPageDirty) {
      setPendingNavAction(() => action);
      return;
    }
    setSaveStatus(null);
    action();
  };

  const selectNav = (id: AdminSection) => {
    if (id === activeSection) {
      setMobileMenuOpen(false);
      return;
    }
    attemptActionWithUnsavedCheck(() => {
      setActiveSection(id);
      setMobileMenuOpen(false);
    });
  };

  const navGroups = [
    {
      id: 'showcase',
      label: 'Hồ sơ trưng bày',
      items: [
        { id: 'showcase' as AdminSection, label: 'Trình quản lý thư mục', icon: <FolderTree size={15} /> },
        { id: 'overview' as AdminSection, label: 'Tổng quan số liệu', icon: <LayoutDashboard size={15} /> },
      ],
    },
    {
      id: 'website',
      label: 'Quản lý trang website',
      items: [
        { id: 'site-home' as AdminSection, label: 'Trang chủ', icon: <Globe size={15} /> },
        { id: 'site-about' as AdminSection, label: 'Giới thiệu', icon: <FileCode2 size={15} /> },
        { id: 'site-skills' as AdminSection, label: 'Kỹ năng', icon: <Sliders size={15} /> },
        { id: 'site-contact' as AdminSection, label: 'Liên hệ', icon: <Mail size={15} /> },
        { id: 'site-footer' as AdminSection, label: 'Chân trang', icon: <PanelBottom size={15} /> },
        { id: 'page-builder' as AdminSection, label: 'Bố cục Section', icon: <Layers size={15} /> },
      ],
    },
    {
      id: 'structure',
      label: 'Cấu trúc & Tài nguyên',
      items: [
        { id: 'content-types' as AdminSection, label: 'Loại nội dung', icon: <Layers size={15} /> },
        { id: 'media' as AdminSection, label: 'Thư viện Media', icon: <ImageIcon size={15} /> },
        { id: 'tags' as AdminSection, label: 'Thẻ (Tags)', icon: <Tags size={15} /> },
        { id: 'custom-fields' as AdminSection, label: 'Trường bổ sung', icon: <Sliders size={15} /> },
        { id: 'migration' as AdminSection, label: 'Di trú & Sao lưu', icon: <Database size={15} /> },
      ],
    },
  ];

  return (
    <div className="admin-shell">
      {/* Top Bar */}
      <header className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            className="admin-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Mở menu điều hướng"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="wordmark-mark" style={{ width: '30px', height: '30px', fontSize: '17px' }}>
            L.
          </div>
          <div>
            <div className="mono" style={{ fontSize: '10px', color: 'var(--accent)' }}>
              COMPETENCY PORTFOLIO CMS
            </div>
            <div style={{ fontWeight: 700, fontSize: '14px', letterSpacing: '-0.02em' }}>
              SHOWCASE WORKSPACE
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span className="mono admin-hide-sm" style={{ fontSize: '11px', color: 'var(--muted)' }}>
            {currentUser?.email || 'Admin'}
          </span>
          <button
            type="button"
            onClick={() => setIsBackupModalOpen(true)}
            className="admin-button admin-button-secondary"
            style={{ padding: '7px 12px', fontSize: '11px' }}
          >
            Backup JSON
          </button>
          <button
            type="button"
            onClick={() => attemptActionWithUnsavedCheck(onBackToSite)}
            className="admin-button admin-button-secondary"
            style={{ padding: '7px 12px', fontSize: '11px' }}
          >
            Xem Website ↗
          </button>
          <button
            type="button"
            onClick={() => attemptActionWithUnsavedCheck(() => logout())}
            className="admin-button admin-button-secondary"
            style={{ padding: '7px 12px', fontSize: '11px' }}
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* 2-Zone Admin Layout: Sidebar + Main Content */}
      <div className="admin-layout">
        <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          {navGroups.map((group) => {
            const isOpen = openGroups[group.id] !== false;
            return (
              <div key={group.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: '#f0eee6',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span className="mono" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--muted)' }}>
                    {group.label}
                  </span>
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </button>

                {isOpen && (
                  <div style={{ padding: '4px 0' }}>
                    {group.items.map((nav) => {
                      const active = activeSection === nav.id;
                      const navPageKey = sectionToPageKey(nav.id);
                      const navHasUnsaved =
                        navPageKey &&
                        (hasSiteSectionChanges(navPageKey, siteContent, settingsDraft) ||
                          (navPageKey === 'home' && sectionsDirty));
                      return (
                        <button
                          key={nav.id}
                          type="button"
                          onClick={() => selectNav(nav.id)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '10px 16px',
                            border: 'none',
                            borderLeft: active ? '3px solid var(--accent)' : '3px solid transparent',
                            background: active ? 'var(--accent-soft)' : 'transparent',
                            color: active ? 'var(--ink)' : '#555850',
                            fontWeight: active ? 600 : 500,
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {nav.icon}
                            <span>{nav.label}</span>
                          </span>
                          {navHasUnsaved && (
                            <span
                              title="Có thay đổi chưa lưu"
                              style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                background: 'var(--accent)',
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        <main className="admin-main-content">
          {/* Diagnostic Warnings if data loading had issues */}
          {loadWarnings.length > 0 && !loading && (
            <div
              style={{
                background: '#fcf6ec',
                border: '1px solid var(--accent)',
                padding: '14px 18px',
                marginBottom: '20px',
                fontSize: '13px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div className="mono" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', fontWeight: 700, fontSize: '11px', marginBottom: '4px' }}>
                    <AlertTriangle size={14} /> CẢNH BÁO TẢI DỮ LIỆU
                  </div>
                  {loadWarnings.map((w, i) => (
                    <div key={i} style={{ color: '#6b3320', lineHeight: 1.5 }}>
                      • {w}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={loadAllData}
                  className="admin-button admin-button-secondary"
                  style={{ padding: '7px 12px', fontSize: '11px' }}
                >
                  <RefreshCw size={13} /> Tải lại dữ liệu
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="mono" style={{ padding: '40px 0', color: 'var(--muted)' }}>
              Đang tải dữ liệu quản trị từ Cloud Firestore...
            </div>
          ) : (
            <>
              {/* 1. SHOWCASE FILE MANAGER */}
              {activeSection === 'showcase' && (
                <ShowcaseFileManager
                  folders={folders}
                  items={items}
                  contentTypes={contentTypes}
                  unmigratedCount={unmigratedCount}
                  hasFirestoreShowcase={hasFirestoreShowcase}
                  migrating={isMigrating}
                  onMigrateLegacy={handleMigrateLegacy}
                  onOpenCreateFolder={(parentId) => {
                    setEditingFolder(null);
                    setInitialFolderParentId(parentId);
                    setFolderModalOpen(true);
                  }}
                  onOpenEditFolder={(folder) => {
                    setEditingFolder(folder);
                    setInitialFolderParentId(folder.parentId);
                    setFolderModalOpen(true);
                  }}
                  onDeleteFolder={handleDeleteFolder}
                  onReorderFolders={handleReorderFolders}
                  onToggleFolderVisibility={handleToggleFolderVisibility}
                  onOpenCreateItem={(folderId, type) => {
                    setEditingItem(null);
                    setDefaultItemFolderId(folderId);
                    setDefaultItemType(type);
                    setItemModalOpen(true);
                  }}
                  onOpenEditItem={(item) => {
                    setEditingItem(item);
                    setDefaultItemFolderId(item.folderId);
                    setDefaultItemType(item.type);
                    setItemModalOpen(true);
                  }}
                  onDuplicateItem={handleDuplicateItem}
                  onMoveItem={handleMoveItem}
                  onToggleItemVisibility={handleToggleItemVisibility}
                  onReorderItems={handleReorderItems}
                  onDeleteItem={handleDeleteItem}
                  onPreviewItem={onPreviewProject}
                />
              )}

              {/* 2. OVERVIEW */}
              {activeSection === 'overview' && (
                <div>
                  <h2 style={{ fontSize: '28px', letterSpacing: '-0.04em', margin: '0 0 20px' }}>
                    Tổng quan Hồ sơ năng lực
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                    <StatBox label="THƯ MỤC" value={folders.length} note={`${folders.filter((f) => f.isPublic).length} công khai`} />
                    <StatBox label="TỔNG MỤC TRƯNG BÀY" value={items.length} note={`${items.filter((i) => i.status === 'published' && i.isVisible !== false).length} đang hiển thị`} accent />
                    <StatBox label="DỰ ÁN (PROJECT)" value={itemCountsByType.project || 0} note="Sản phẩm kỹ thuật & phần mềm" />
                    <StatBox label="CHỨNG CHỈ & GIẢI THƯỞNG" value={(itemCountsByType.certificate || 0) + (itemCountsByType.achievement || 0)} note="Chứng nhận & thành tích" />
                    <StatBox label="HOẠT ĐỘNG & TÙY BIẾN" value={(itemCountsByType.activity || 0) + (itemCountsByType.custom || 0)} note="Giảng dạy, ngoại khóa, khác" />
                  </div>

                  <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>Quản trị theo cây thư mục & nội dung trang</div>
                      <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                        Chỉnh sửa trực quan 5 trang website (Trang chủ, Giới thiệu, Kỹ năng, Liên hệ, Chân trang) hoặc quản lý thư mục Showcase.
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => selectNav('site-home')} className="admin-button admin-button-secondary">
                        Quản lý Trang chủ
                      </button>
                      <button type="button" onClick={() => selectNav('showcase')} className="admin-button">
                        Mở Showcase Manager ↗
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. WEBSITE CONTENT EDITORS (5 DEDICATED PAGES) */}
              {activeSection === 'site-home' && (
                <HomeContentEditor
                  draft={settingsDraft}
                  onChange={setSettingsDraft}
                  sections={pageSectionsDraft}
                  onChangeSections={setPageSectionsDraft}
                  sectionsDirty={sectionsDirty}
                  availableItems={items}
                  isDirty={hasSiteSectionChanges('home', siteContent, settingsDraft)}
                  isSaving={isSavingSettings}
                  existsInFirestore={siteContentInFirestore}
                  saveStatus={saveStatus}
                  onSave={() => handleSaveWebsitePage('home')}
                  onDiscard={() => handleDiscardWebsitePage('home')}
                />
              )}

              {activeSection === 'site-about' && (
                <AboutContentEditor
                  draft={settingsDraft}
                  onChange={setSettingsDraft}
                  isDirty={hasSiteSectionChanges('about', siteContent, settingsDraft)}
                  isSaving={isSavingSettings}
                  existsInFirestore={siteContentInFirestore}
                  saveStatus={saveStatus}
                  onSave={() => handleSaveWebsitePage('about')}
                  onDiscard={() => handleDiscardWebsitePage('about')}
                />
              )}

              {activeSection === 'site-skills' && (
                <SkillsContentEditor
                  draft={settingsDraft}
                  onChange={setSettingsDraft}
                  isDirty={hasSiteSectionChanges('skills', siteContent, settingsDraft)}
                  isSaving={isSavingSettings}
                  existsInFirestore={siteContentInFirestore}
                  saveStatus={saveStatus}
                  onSave={() => handleSaveWebsitePage('skills')}
                  onDiscard={() => handleDiscardWebsitePage('skills')}
                />
              )}

              {activeSection === 'site-contact' && (
                <ContactContentEditor
                  draft={settingsDraft}
                  onChange={setSettingsDraft}
                  isDirty={hasSiteSectionChanges('contact', siteContent, settingsDraft)}
                  isSaving={isSavingSettings}
                  existsInFirestore={siteContentInFirestore}
                  saveStatus={saveStatus}
                  onSave={() => handleSaveWebsitePage('contact')}
                  onDiscard={() => handleDiscardWebsitePage('contact')}
                />
              )}

              {activeSection === 'site-footer' && (
                <FooterContentEditor
                  draft={settingsDraft}
                  onChange={setSettingsDraft}
                  isDirty={hasSiteSectionChanges('footer', siteContent, settingsDraft)}
                  isSaving={isSavingSettings}
                  existsInFirestore={siteContentInFirestore}
                  saveStatus={saveStatus}
                  onSave={() => handleSaveWebsitePage('footer')}
                  onDiscard={() => handleDiscardWebsitePage('footer')}
                />
              )}

              {activeSection === 'page-builder' && (
                <PageBuilder sections={pageSections} onSaveSections={handleSavePageSections} />
              )}

              {activeSection === 'content-types' && (
                <ContentTypeManager
                  contentTypes={contentTypes}
                  itemCountsByType={itemCountsByType}
                  onSaveContentType={handleSaveContentType}
                  onDeleteContentType={handleDeleteContentType}
                />
              )}

              {activeSection === 'media' && (
                <MediaManager
                  mediaList={mediaList}
                  onSaveMedia={handleSaveMedia}
                  onDeleteMedia={handleDeleteMedia}
                />
              )}

              {activeSection === 'tags' && (
                <TagManager
                  tags={tags}
                  projects={itemsAsLegacyShape}
                  onSaveTag={handleSaveTag}
                  onDeleteTag={handleDeleteTag}
                />
              )}

              {activeSection === 'custom-fields' && (
                <CustomFieldManager
                  fields={customFields}
                  onSaveField={handleSaveCustomField}
                  onDeleteField={handleDeleteCustomField}
                />
              )}

              {activeSection === 'migration' && (
                <div>
                  <h2 style={{ fontSize: '28px', letterSpacing: '-0.04em', margin: '0 0 18px' }}>
                    Di trú dữ liệu an toàn & Sao lưu
                  </h2>
                  <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px', marginBottom: '18px' }}>
                    <div className="eyebrow mono" style={{ marginBottom: '10px' }}>
                      KIẾN TRÚC BẢO TOÀN DỮ LIỆU
                    </div>
                    <p style={{ fontSize: '14px', lineHeight: 1.65, margin: '0 0 14px', color: 'var(--ink)' }}>
                      Hệ thống lưu trữ dữ liệu tại <code>showcaseFolders</code>, <code>showcaseItems</code>, <code>contentTypes</code> và <code>siteContent</code>.
                      Các collection cũ (<code>projects</code> ({legacyProjects.length} bản ghi), <code>categories</code> ({legacyCategories.length} bản ghi)) được giữ nguyên tuyệt đối, không bị xóa hay ghi đè.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={handleMigrateLegacy}
                        disabled={isMigrating}
                        className="admin-button"
                        style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                      >
                        {isMigrating
                          ? 'Đang đồng bộ...'
                          : `Chạy đồng bộ an toàn (${unmigratedCount} mục chưa chuyển)`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsBackupModalOpen(true)}
                        className="admin-button admin-button-secondary"
                      >
                        Mở Backup / Restore JSON v3.0
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Unsaved Changes Warning Modal */}
      {pendingNavAction && (
        <div className="admin-modal-backdrop" onClick={() => setPendingNavAction(null)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '470px', padding: '28px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="eyebrow mono" style={{ color: 'var(--accent)', marginBottom: '8px' }}>
              CẢNH BÁO CHƯA LƯU THAY ĐỔI
            </div>
            <h3 style={{ fontSize: '20px', margin: '0 0 10px', letterSpacing: '-0.03em' }}>
              Bạn có thay đổi chưa được lưu
            </h3>
            <p style={{ color: '#5e6159', fontSize: '13px', lineHeight: 1.6, margin: '0 0 22px' }}>
              Nếu rời khỏi trang chỉnh sửa hiện tại bây giờ, các nội dung bạn vừa sửa sẽ chưa được lưu lên Firestore. Bạn muốn làm gì?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => setPendingNavAction(null)}
              >
                Ở lại chỉnh sửa
              </button>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}
                onClick={() => {
                  const act = pendingNavAction;
                  if (currentPageKey) handleDiscardWebsitePage(currentPageKey);
                  setPendingNavAction(null);
                  act();
                }}
              >
                Bỏ thay đổi & Rời đi
              </button>
              {currentPageKey && (
                <button
                  type="button"
                  className="admin-button"
                  style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  disabled={isSavingSettings}
                  onClick={async () => {
                    const act = pendingNavAction;
                    const ok = await handleSaveWebsitePage(currentPageKey);
                    if (ok) {
                      setPendingNavAction(null);
                      act();
                    }
                  }}
                >
                  {isSavingSettings ? 'Đang lưu...' : 'Lưu & Tiếp tục ↗'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Folder Form Modal */}
      <FolderFormModal
        isOpen={folderModalOpen}
        folder={editingFolder}
        initialParentId={initialFolderParentId}
        allFolders={folders}
        onClose={() => setFolderModalOpen(false)}
        onSave={handleSaveFolder}
      />

      {/* Multi-Type Item Modal */}
      <ShowcaseItemModal
        isOpen={itemModalOpen}
        item={editingItem}
        defaultFolderId={defaultItemFolderId}
        defaultType={defaultItemType}
        folders={folders}
        contentTypes={contentTypes}
        tags={tags}
        customFields={customFields}
        onClose={() => setItemModalOpen(false)}
        onSave={handleSaveItem}
      />

      {/* JSON Backup Modal */}
      <DataBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onRefreshData={loadAllData}
      />

      {/* Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: number; note: string; accent?: boolean }> = ({
  label,
  value,
  note,
  accent,
}) => (
  <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '20px' }}>
    <div className="mono" style={{ fontSize: '10px', color: accent ? 'var(--accent)' : 'var(--muted)', marginBottom: '6px' }}>
      {label}
    </div>
    <div style={{ fontSize: '34px', fontWeight: 600, letterSpacing: '-0.05em', color: accent ? 'var(--accent)' : 'var(--ink)' }}>
      {value}
    </div>
    <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{note}</div>
  </div>
);
