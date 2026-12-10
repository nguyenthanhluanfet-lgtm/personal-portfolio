import React, { useMemo, useState } from 'react';
import {
  ContentTypeDef,
  Project,
  ShowcaseFolder,
  ShowcaseItem,
  Tag,
} from '../../types/portfolio';
import {
  buildPublicShowcaseTree,
  collectNodeItems,
  getFolderBreadcrumb,
  getItemTypeLabel,
  ShowcaseFolderNode,
} from '../../utils/showcaseTree';
import { ProjectArtwork } from './ProjectArtwork';
import { ShowcaseIcon } from '../admin/ShowcaseIcon';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import { slugify } from '../../utils/slugify';

interface ShowcaseSectionProps {
  folders: ShowcaseFolder[];
  items: ShowcaseItem[];
  contentTypes?: ContentTypeDef[];
  tags?: Tag[];
  pinnedItemIds?: string[];
  sectionTitleOverride?: string;
  sectionSubtitleOverride?: string;
  onSelectItem: (slug: string, type?: string) => void;
  isLoading?: boolean;
}

function findNodeById(nodes: ShowcaseFolderNode[], folderId: string): ShowcaseFolderNode | null {
  for (const n of nodes) {
    if (n.folder.id === folderId) return n;
    const found = findNodeById(n.children, folderId);
    if (found) return found;
  }
  return null;
}

function getTypeCode(item: ShowcaseItem, contentTypes: ContentTypeDef[]): string {
  const matched = contentTypes.find((c) => c.key === item.type);
  if (matched?.singularLabel) return matched.singularLabel.toUpperCase();
  return item.type.toUpperCase();
}

export const ShowcaseSection: React.FC<ShowcaseSectionProps> = ({
  folders,
  items,
  contentTypes = [],
  tags = [],
  pinnedItemIds = [],
  sectionTitleOverride,
  sectionSubtitleOverride,
  onSelectItem,
  isLoading,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [selectedTagSlug, setSelectedTagSlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Build strict public tree: omits private folders, draft/hidden items, and empty folders
  const publicTree = useMemo(
    () => buildPublicShowcaseTree(folders, items),
    [folders, items]
  );

  // All visible items collected from publicTree
  const allPublicItems = useMemo(() => {
    const map = new Map<string, ShowcaseItem>();
    for (const root of publicTree) {
      for (const it of collectNodeItems(root)) {
        map.set(it.id, it);
      }
    }
    return Array.from(map.values());
  }, [publicTree]);

  // Ensure selectedFolderId remains valid if data updates
  const activeFolderNode = useMemo(() => {
    if (selectedFolderId === 'all') return null;
    return findNodeById(publicTree, selectedFolderId);
  }, [publicTree, selectedFolderId]);

  const activeBreadcrumb = useMemo(() => {
    if (!activeFolderNode) return [];
    return getFolderBreadcrumb(activeFolderNode.folder.id, folders);
  }, [activeFolderNode, folders]);

  const activeRootNode = useMemo(() => {
    if (activeBreadcrumb.length === 0) return null;
    return publicTree.find((n) => n.folder.id === activeBreadcrumb[0].id) || null;
  }, [publicTree, activeBreadcrumb]);

  // Visible tags actually used in published showcase items
  const availableTags = useMemo(() => {
    const usedSlugs = new Set<string>();
    for (const it of allPublicItems) {
      it.tags?.forEach((t) => usedSlugs.add(slugify(t)));
      it.technologies?.forEach((t) => usedSlugs.add(slugify(t)));
    }
    return tags.filter((t) => usedSlugs.has(t.slug));
  }, [allPublicItems, tags]);

  // Filtered items based on folder, tag, and search; float pinned items first in pinned order
  const displayedItems = useMemo(() => {
    const baseList = activeFolderNode ? collectNodeItems(activeFolderNode) : allPublicItems;

    const filtered = baseList.filter((item) => {
      let matchTag = true;
      if (selectedTagSlug !== 'all') {
        matchTag =
          Boolean(item.tags?.some((t) => slugify(t) === selectedTagSlug || t === selectedTagSlug)) ||
          Boolean(item.technologies?.some((t) => slugify(t) === selectedTagSlug));
      }

      let matchSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        matchSearch =
          item.title.toLowerCase().includes(q) ||
          (item.summary && item.summary.toLowerCase().includes(q)) ||
          Boolean(item.issuer && item.issuer.toLowerCase().includes(q)) ||
          Boolean(item.organization && item.organization.toLowerCase().includes(q)) ||
          Boolean(item.technologies?.some((t) => t.toLowerCase().includes(q)));
      }

      return matchTag && matchSearch;
    });

    if (!pinnedItemIds || pinnedItemIds.length === 0) return filtered;
    const pinnedIndex = new Map<string, number>();
    pinnedItemIds.forEach((id, idx) => pinnedIndex.set(id, idx));

    return [...filtered].sort((a, b) => {
      const aPin = pinnedIndex.get(a.id);
      const bPin = pinnedIndex.get(b.id);
      if (aPin !== undefined && bPin !== undefined) return aPin - bPin;
      if (aPin !== undefined) return -1;
      if (bPin !== undefined) return 1;
      return 0;
    });
  }, [activeFolderNode, allPublicItems, selectedTagSlug, searchQuery, pinnedItemIds]);

  const folderNameById = useMemo(() => {
    const map = new Map<string, string>();
    folders.forEach((f) => map.set(f.id, f.name));
    return map;
  }, [folders]);

  const sectionTitle = activeFolderNode
    ? activeFolderNode.folder.name
    : sectionTitleOverride?.trim()
    ? sectionTitleOverride
    : publicTree.length > 1
    ? 'Hồ sơ & Dự án.'
    : 'Một vài dự án.';

  const sectionDescription = activeFolderNode?.folder.description
    ? activeFolderNode.folder.description
    : sectionSubtitleOverride?.trim()
    ? sectionSubtitleOverride
    : publicTree.length > 1
    ? 'Tổng hợp dự án kỹ thuật, chứng chỉ chuyên môn, thành tích và các dấu mốc hoạt động nổi bật.'
    : 'Những sản phẩm nhỏ từ quá trình học tập, thực hành và thử nghiệm với phần cứng.';

  // Subfolders to display under active root / current node
  const subFoldersToShow = useMemo(() => {
    if (activeFolderNode && activeFolderNode.children.length > 0) {
      return activeFolderNode.children;
    }
    if (activeRootNode && activeRootNode.children.length > 0) {
      return activeRootNode.children;
    }
    return [];
  }, [activeFolderNode, activeRootNode]);

  const renderItemVisual = (item: ShowcaseItem, index: number) => {
    const typeCode = getTypeCode(item, contentTypes);
    const serial = `${typeCode} — ${String(index + 1).padStart(3, '0')}`;
    const safeCover = sanitizeUrl(item.coverImageUrl);

    if (item.type === 'project') {
      const legacyAdapter: Project = {
        id: item.id,
        title: item.title,
        slug: item.slug,
        category: folderNameById.get(item.folderId) || 'Engineering',
        year: item.year || item.timePeriod || '',
        summary: item.summary,
        technologies: item.technologies || [],
        status: item.status,
        featured: item.featured,
        artType: item.artType,
        coverImageUrl: safeCover,
        displayOrder: item.displayOrder,
      };
      return <ProjectArtwork project={legacyAdapter} index={index} />;
    }

    if (safeCover) {
      return (
        <div className="project-art image-fill">
          <span className="art-number mono">{serial}</span>
          <img
            src={safeCover}
            alt={item.title}
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>
      );
    }

    // Crisp Swiss Editorial typographic plate for non-image Certificate / Achievement / Activity / Custom items
    const plateClass = `showcase-plate is-${
      ['certificate', 'achievement', 'activity', 'custom'].includes(item.type) ? item.type : 'custom'
    }`;

    return (
      <div className={plateClass}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <span className="mono" style={{ fontSize: '10px', letterSpacing: '0.1em', opacity: 0.72 }}>
            {serial}
          </span>
          <span className="mono" style={{ fontSize: '10px', opacity: 0.72 }}>
            {item.issueDate || item.timePeriod || item.year || ''}
          </span>
        </div>

        <div style={{ margin: 'auto 0' }}>
          <div className="showcase-plate-rule" />
          <h4 className="showcase-plate-title">{item.title}</h4>
          {(item.issuer || item.organization) && (
            <div className="mono" style={{ fontSize: '11px', marginTop: '10px', opacity: 0.8 }}>
              {item.issuer || item.organization}
            </div>
          )}
        </div>

        <div className="showcase-plate-meta mono">
          <span style={{ opacity: 0.75 }}>
            {item.result ||
              (item.credentialId ? `ID: ${item.credentialId}` : item.role) ||
              getItemTypeLabel(item.type, contentTypes)}
          </span>
          <span style={{ color: item.type === 'achievement' ? '#e58a6c' : 'var(--accent)' }}>
            Xem chi tiết ↗
          </span>
        </div>
      </div>
    );
  };

  return (
    <section className="page-shell work-section" id="work">
      <div className="section-head">
        <div>
          <div className="section-index mono">
            {activeBreadcrumb.length > 0
              ? `01 / ${activeBreadcrumb.map((b) => b.name).join(' / ')}`
              : '01 / Selected work & portfolio'}
          </div>
          <h2>{sectionTitle}</h2>
        </div>
        <p className="section-description">{sectionDescription}</p>
      </div>

      {/* Dynamic Folder Navigation (only non-empty public folders are rendered) */}
      {publicTree.length > 0 && (
        <div style={{ marginBottom: '26px' }}>
          <div className="showcase-folder-tabs" role="tablist" aria-label="Thư mục hồ sơ năng lực">
            <button
              type="button"
              role="tab"
              aria-selected={selectedFolderId === 'all'}
              onClick={() => setSelectedFolderId('all')}
              className={`showcase-folder-tab ${selectedFolderId === 'all' ? 'active' : ''}`}
            >
              <span>TẤT CẢ</span>
              <span style={{ opacity: 0.7 }}>({allPublicItems.length})</span>
            </button>

            {publicTree.map((rootNode) => {
              const isSelected =
                selectedFolderId === rootNode.folder.id ||
                activeBreadcrumb[0]?.id === rootNode.folder.id;
              return (
                <button
                  key={rootNode.folder.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFolderId(rootNode.folder.id)}
                  className={`showcase-folder-tab ${isSelected ? 'active' : ''}`}
                >
                  <ShowcaseIcon icon={rootNode.folder.icon} size={13} />
                  <span>{rootNode.folder.name.toUpperCase()}</span>
                  <span style={{ opacity: 0.7 }}>({rootNode.totalItemCount})</span>
                </button>
              );
            })}
          </div>

          {/* Subfolder Drill-Down Strip when active folder branch has non-empty children */}
          {subFoldersToShow.length > 0 && activeRootNode && (
            <div className="showcase-subfolder-strip" aria-label="Thư mục con">
              {activeBreadcrumb.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const parentId = activeBreadcrumb[activeBreadcrumb.length - 2]?.id;
                    setSelectedFolderId(parentId || activeRootNode.folder.id);
                  }}
                  className="showcase-subfolder-btn"
                >
                  ← {activeBreadcrumb[activeBreadcrumb.length - 2]?.name}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedFolderId(activeRootNode.folder.id)}
                className={`showcase-subfolder-btn ${
                  selectedFolderId === activeRootNode.folder.id ? 'active' : ''
                }`}
              >
                Tất cả {activeRootNode.folder.name} ({activeRootNode.totalItemCount})
              </button>

              {subFoldersToShow.map((childNode) => {
                const isChildSelected = selectedFolderId === childNode.folder.id;
                return (
                  <button
                    key={childNode.folder.id}
                    type="button"
                    onClick={() => setSelectedFolderId(childNode.folder.id)}
                    className={`showcase-subfolder-btn ${isChildSelected ? 'active' : ''}`}
                  >
                    <ShowcaseIcon icon={childNode.folder.icon} size={12} />
                    <span>{childNode.folder.name}</span>
                    <span style={{ opacity: 0.7 }}>({childNode.totalItemCount})</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Optional Search & Tag Filter */}
          {(availableTags.length > 0 || allPublicItems.length > 3) && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '14px',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              {availableTags.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                    LỌC TAG:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTagSlug('all')}
                    className="mono"
                    style={{
                      fontSize: '11px',
                      padding: '3px 8px',
                      border: '1px solid var(--line)',
                      background: selectedTagSlug === 'all' ? 'var(--accent)' : 'transparent',
                      color: selectedTagSlug === 'all' ? 'white' : 'var(--muted)',
                      cursor: 'pointer',
                    }}
                  >
                    Tất cả
                  </button>
                  {availableTags.slice(0, 6).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setSelectedTagSlug(selectedTagSlug === t.slug ? 'all' : t.slug)
                      }
                      className="mono"
                      style={{
                        fontSize: '11px',
                        padding: '3px 8px',
                        border: '1px solid var(--line)',
                        background: selectedTagSlug === t.slug ? 'var(--accent)' : 'var(--white)',
                        color: selectedTagSlug === t.slug ? 'white' : '#555850',
                        cursor: 'pointer',
                      }}
                    >
                      #{t.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div style={{ minWidth: '210px' }}>
                <input
                  type="text"
                  placeholder="Tìm kiếm mục hồ sơ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-input mono"
                  style={{
                    padding: '6px 12px',
                    fontSize: '11px',
                    background: 'var(--white)',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Showcase Grid */}
      {isLoading ? (
        <div className="mono" style={{ padding: '40px 0', color: 'var(--muted)' }}>
          Đang tải hồ sơ năng lực...
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="mono" style={{ padding: '40px 0', color: 'var(--muted)' }}>
          Chưa có mục nội dung nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="project-grid">
          {displayedItems.map((item, index) => {
            const isFullSpan = item.featured || (displayedItems.length >= 3 && index % 3 === 2);
            const folderLabel = folderNameById.get(item.folderId);
            const typeLabel = getItemTypeLabel(item.type, contentTypes);
            const dateBadge = item.timePeriod || item.issueDate || item.year || '';

            const normalizeForCompare = (txt: string) =>
              txt.toLowerCase().replace(/[^a-z0-9\u00c0-\u1ef9]+/g, ' ').trim();

            const rawSecondarySpecLine =
              item.type === 'project' && item.technologies && item.technologies.length > 0
                ? item.technologies.slice(0, 4).join(' · ')
                : item.type === 'certificate'
                ? [item.issuer, item.credentialId ? `ID: ${item.credentialId}` : '']
                    .filter(Boolean)
                    .join(' · ')
                : item.type === 'achievement'
                ? [item.result, item.organization].filter(Boolean).join(' · ')
                : item.type === 'activity'
                ? [item.role, item.organization].filter(Boolean).join(' · ')
                : item.customData && item.customData.length > 0
                ? `${item.customData[0].label}: ${item.customData[0].value}`
                : '';

            const secondarySpecLine =
              rawSecondarySpecLine &&
              normalizeForCompare(rawSecondarySpecLine) !== normalizeForCompare(item.summary || '')
                ? rawSecondarySpecLine
                : '';

            return (
              <article
                key={item.id || item.slug}
                className={`project-card ${isFullSpan ? 'featured-span' : ''}`}
                onClick={() => onSelectItem(item.slug, item.type)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectItem(item.slug, item.type);
                  }
                }}
                aria-label={`Xem chi tiết ${item.title}`}
              >
                {renderItemVisual(item, index)}

                <div className="project-info">
                  <div>
                    <div className="showcase-item-type-line">
                      {typeLabel}
                      {folderLabel ? ` · ${folderLabel}` : ''}
                    </div>
                    <h3 className="project-title">{item.title}</h3>
                    {item.summary && <p className="project-type">{item.summary}</p>}
                    {secondarySpecLine && (
                      <div className="showcase-item-submeta">{secondarySpecLine}</div>
                    )}
                  </div>
                  {dateBadge && <span className="project-year mono">{dateBadge}</span>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
