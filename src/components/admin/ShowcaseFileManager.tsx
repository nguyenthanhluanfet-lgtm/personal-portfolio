import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  FolderInput,
  FolderPlus,
  GripVertical,
  LayoutGrid,
  List as ListIcon,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ContentTypeDef,
  ShowcaseFolder,
  ShowcaseItem,
  ShowcaseItemType,
} from '../../types/portfolio';
import {
  ShowcaseFolderNode,
  buildAdminFolderTree,
  flattenFolderTree,
  getDescendantFolderIds,
  getFolderBreadcrumb,
  getItemTypeLabel,
  sortByOrderAndName,
} from '../../utils/showcaseTree';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import { ShowcaseIcon } from './ShowcaseIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface ShowcaseFileManagerProps {
  folders: ShowcaseFolder[];
  items: ShowcaseItem[];
  contentTypes: ContentTypeDef[];
  unmigratedCount: number;
  hasFirestoreShowcase: boolean;
  migrating: boolean;
  onMigrateLegacy: () => Promise<void>;
  onOpenCreateFolder: (parentId: string | null) => void;
  onOpenEditFolder: (folder: ShowcaseFolder) => void;
  onDeleteFolder: (folderId: string, moveTargetFolderId?: string) => Promise<void>;
  onReorderFolders: (updates: Array<{ id: string; displayOrder: number }>) => Promise<void>;
  onToggleFolderVisibility: (folder: ShowcaseFolder) => Promise<void>;
  onOpenCreateItem: (folderId: string, type: ShowcaseItemType) => void;
  onOpenEditItem: (item: ShowcaseItem) => void;
  onDuplicateItem: (item: ShowcaseItem) => Promise<void>;
  onMoveItem: (item: ShowcaseItem, targetFolderId: string) => Promise<void>;
  onToggleItemVisibility: (item: ShowcaseItem) => Promise<void>;
  onReorderItems: (updates: Array<{ id: string; displayOrder: number }>) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onPreviewItem: (slug: string) => void;
}

export const ShowcaseFileManager: React.FC<ShowcaseFileManagerProps> = ({
  folders,
  items,
  contentTypes,
  unmigratedCount,
  hasFirestoreShowcase,
  migrating,
  onMigrateLegacy,
  onOpenCreateFolder,
  onOpenEditFolder,
  onDeleteFolder,
  onReorderFolders,
  onToggleFolderVisibility,
  onOpenCreateItem,
  onOpenEditItem,
  onDuplicateItem,
  onMoveItem,
  onToggleItemVisibility,
  onReorderItems,
  onDeleteItem,
  onPreviewItem,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [expandedFolderIds, setExpandedFolderIds] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [includeSubfolders, setIncludeSubfolders] = useState<boolean>(true);
  const [createTypeMenuOpen, setCreateTypeMenuOpen] = useState(false);

  // Drag & Drop state
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // Move Item Modal state
  const [movingItem, setMovingItem] = useState<ShowcaseItem | null>(null);
  const [moveTargetId, setMoveTargetId] = useState<string>('');

  // Delete Folder Modal state
  const [deletingFolder, setDeletingFolder] = useState<ShowcaseFolder | null>(null);
  const [deleteFolderMoveId, setDeleteFolderMoveId] = useState<string>('');
  const [deleteFolderError, setDeleteFolderError] = useState<string | null>(null);

  // Delete Item Confirm
  const [deletingItem, setDeletingItem] = useState<ShowcaseItem | null>(null);

  const folderTree = useMemo(() => buildAdminFolderTree(folders, items), [folders, items]);
  const flatFolders = useMemo(() => flattenFolderTree(folderTree), [folderTree]);

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === selectedFolderId) || null,
    [folders, selectedFolderId]
  );

  const breadcrumb = useMemo(
    () => getFolderBreadcrumb(selectedFolderId, folders),
    [selectedFolderId, folders]
  );

  const directSubfolders = useMemo(
    () =>
      sortByOrderAndName(
        folders.filter((f) => (f.parentId || null) === (selectedFolderId || null))
      ),
    [folders, selectedFolderId]
  );

  const displayedItems = useMemo(() => {
    let scoped = items;
    if (selectedFolderId) {
      const allowedFolderIds = includeSubfolders
        ? new Set(getDescendantFolderIds(selectedFolderId, folders))
        : new Set([selectedFolderId]);
      scoped = scoped.filter((i) => allowedFolderIds.has(i.folderId));
    }

    if (typeFilter !== 'all') {
      scoped = scoped.filter((i) => i.type === typeFilter);
    }

    if (statusFilter !== 'all') {
      scoped = scoped.filter((i) => i.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      scoped = scoped.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.summary && i.summary.toLowerCase().includes(q)) ||
          (i.issuer && i.issuer.toLowerCase().includes(q)) ||
          (i.organization && i.organization.toLowerCase().includes(q)) ||
          (i.technologies && i.technologies.some((t) => t.toLowerCase().includes(q)))
      );
    }

    return sortByOrderAndName(scoped);
  }, [items, selectedFolderId, includeSubfolders, folders, typeFilter, statusFilter, searchQuery]);

  const toggleExpand = (folderId: string) => {
    setExpandedFolderIds((prev) => ({
      ...prev,
      [folderId]: prev[folderId] === undefined ? false : !prev[folderId],
    }));
  };

  const isExpanded = (folderId: string) =>
    expandedFolderIds[folderId] === undefined ? true : expandedFolderIds[folderId];

  const handleMoveFolderOrder = async (folder: ShowcaseFolder, direction: -1 | 1) => {
    const siblings = sortByOrderAndName(
      folders.filter((f) => (f.parentId || null) === (folder.parentId || null))
    );
    const idx = siblings.findIndex((f) => f.id === folder.id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= siblings.length) return;

    const swapped = [...siblings];
    const [removed] = swapped.splice(idx, 1);
    swapped.splice(targetIdx, 0, removed);

    await onReorderFolders(
      swapped.map((f, i) => ({ id: f.id, displayOrder: i + 1 }))
    );
  };

  const handleMoveItemOrder = async (item: ShowcaseItem, direction: -1 | 1) => {
    const idx = displayedItems.findIndex((i) => i.id === item.id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= displayedItems.length) return;

    const reordered = [...displayedItems];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    await onReorderItems(
      reordered.map((it, i) => ({ id: it.id, displayOrder: i + 1 }))
    );
  };

  const handleDropOnItem = async (targetItemId: string) => {
    if (!draggedItemId || draggedItemId === targetItemId) {
      setDraggedItemId(null);
      return;
    }
    const fromIdx = displayedItems.findIndex((i) => i.id === draggedItemId);
    const toIdx = displayedItems.findIndex((i) => i.id === targetItemId);
    setDraggedItemId(null);

    if (fromIdx < 0 || toIdx < 0) return;
    const reordered = [...displayedItems];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    await onReorderItems(
      reordered.map((it, i) => ({ id: it.id, displayOrder: i + 1 }))
    );
  };

  const getFolderName = (folderId: string) =>
    folders.find((f) => f.id === folderId)?.name || 'Chưa phân loại';

  const openFolderDeleteDialog = (folder: ShowcaseFolder) => {
    setDeletingFolder(folder);
    setDeleteFolderError(null);
    const fallback = folders.find((f) => f.id !== folder.id);
    setDeleteFolderMoveId(fallback?.id || '');
  };

  const confirmFolderDelete = async () => {
    if (!deletingFolder) return;
    try {
      await onDeleteFolder(deletingFolder.id, deleteFolderMoveId || undefined);
      if (selectedFolderId === deletingFolder.id) {
        setSelectedFolderId(deletingFolder.parentId || null);
      }
      setDeletingFolder(null);
    } catch (err: any) {
      setDeleteFolderError(err.message || 'Không thể xóa thư mục.');
    }
  };

  const renderTreeNodes = (nodes: ShowcaseFolderNode[]) =>
    nodes.map((node) => {
      const hasKids = node.children.length > 0;
      const expanded = isExpanded(node.folder.id);
      const selected = selectedFolderId === node.folder.id;

      return (
        <div key={node.folder.id}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: `7px 8px 7px ${8 + node.depth * 14}px`,
              background: selected ? 'var(--ink)' : 'transparent',
              color: selected ? 'var(--white)' : 'var(--ink)',
              borderBottom: '1px solid rgba(216, 214, 206, 0.4)',
              cursor: 'pointer',
              fontSize: '12px',
            }}
            onClick={() => setSelectedFolderId(node.folder.id)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (hasKids) toggleExpand(node.folder.id);
              }}
              style={{
                width: '16px',
                height: '16px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'inherit',
                cursor: hasKids ? 'pointer' : 'default',
                opacity: hasKids ? 0.8 : 0,
              }}
              aria-label="Mở rộng thư mục"
            >
              {hasKids && (expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />)}
            </button>

            <ShowcaseIcon icon={node.folder.icon} size={14} />

            <span
              style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontWeight: selected || node.depth === 0 ? 600 : 400,
              }}
              title={node.folder.name}
            >
              {node.folder.name}
            </span>

            {node.folder.isPublic === false && (
              <span title="Thư mục đang ẩn" style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                <EyeOff size={12} style={{ opacity: 0.65 }} />
              </span>
            )}

            <span
              className="mono"
              style={{
                fontSize: '10px',
                opacity: selected ? 0.85 : 0.65,
                flexShrink: 0,
              }}
            >
              {node.totalItemCount}
            </span>
          </div>

          {hasKids && expanded && renderTreeNodes(node.children)}
        </div>
      );
    });

  const directDeletingItemsCount = deletingFolder
    ? items.filter((i) => i.folderId === deletingFolder.id).length
    : 0;
  const deletingChildrenCount = deletingFolder
    ? folders.filter((f) => f.parentId === deletingFolder.id).length
    : 0;

  return (
    <div>
      {/* Non-Destructive Migration / Initialization Callout */}
      {(!hasFirestoreShowcase || unmigratedCount > 0) && (
        <div
          style={{
            background: '#fcfaf4',
            border: '1px solid var(--accent)',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: '700px' }}>
            <div className="mono" style={{ fontSize: '10px', color: 'var(--accent)', fontWeight: 700, marginBottom: '4px' }}>
              CHUYỂN ĐỔI DỮ LIỆU AN TOÀN (NON-DESTRUCTIVE MIGRATION)
            </div>
            <div style={{ fontSize: '13px', color: 'var(--ink)', lineHeight: 1.5 }}>
              {!hasFirestoreShowcase
                ? 'Khởi tạo cấu trúc thư mục Hồ sơ năng lực ban đầu và sao chép an toàn các dự án hiện có vào hệ thống mới. Dữ liệu gốc trong collection projects/categories và thông tin cá nhân vẫn được giữ nguyên 100%.'
                : `Phát hiện ${unmigratedCount} dự án cũ chưa có trong Showcase mới. Nhấn để đồng bộ an toàn mà không làm mất hay ghi đè dữ liệu.`}
            </div>
          </div>
          <button
            type="button"
            onClick={onMigrateLegacy}
            disabled={migrating}
            className="admin-button"
            style={{ background: 'var(--accent)', borderColor: 'var(--accent)', whiteSpace: 'nowrap' }}
          >
            {migrating ? 'Đang chuyển đổi...' : 'Khởi tạo & Di trú dữ liệu ↗'}
          </button>
        </div>
      )}

      {/* Main Split File Manager Layout */}
      <div className="showcase-fm-grid">
        {/* LEFT PANE: FOLDER TREE */}
        <aside className="showcase-fm-tree">
          <div
            style={{
              padding: '12px 14px',
              borderBottom: '1px solid var(--line)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#f0eee6',
            }}
          >
            <span className="mono" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--ink)' }}>
              CÂY THƯ MỤC ({folders.length})
            </span>
            <button
              type="button"
              onClick={() => onOpenCreateFolder(null)}
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '10px',
                padding: '4px 8px',
                border: '1px solid var(--ink)',
                background: 'var(--white)',
                color: 'var(--ink)',
                cursor: 'pointer',
              }}
            >
              <FolderPlus size={12} /> Thư mục mẹ
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 12px',
              borderBottom: '1px solid var(--line)',
              background: selectedFolderId === null ? 'var(--ink)' : 'var(--white)',
              color: selectedFolderId === null ? 'var(--white)' : 'var(--ink)',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
            onClick={() => setSelectedFolderId(null)}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShowcaseIcon icon="layers" size={14} />
              Tất cả hồ sơ trưng bày
            </span>
            <span className="mono" style={{ fontSize: '10px', opacity: 0.8 }}>
              {items.length}
            </span>
          </div>

          <div style={{ maxHeight: '580px', overflowY: 'auto' }}>
            {folders.length === 0 ? (
              <div style={{ padding: '18px', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5 }}>
                Chưa có thư mục nào trên Firestore. Nhấn "Khởi tạo & Di trú dữ liệu" hoặc "+ Thư mục mẹ".
              </div>
            ) : (
              renderTreeNodes(folderTree)
            )}
          </div>
        </aside>

        {/* RIGHT PANE: FILE MANAGER WORKSPACE */}
        <div className="showcase-fm-main">
          {/* Breadcrumb + Primary Actions */}
          <div
            style={{
              background: 'var(--white)',
              border: '1px solid var(--line)',
              padding: '18px 20px',
              marginBottom: '16px',
            }}
          >
            {/* Breadcrumb trail */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setSelectedFolderId(null)}
                className="mono"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: '11px',
                  color: selectedFolderId === null ? 'var(--accent)' : 'var(--muted)',
                  fontWeight: selectedFolderId === null ? 700 : 500,
                }}
              >
                HỒ SƠ NĂNG LỰC
              </button>
              {breadcrumb.map((b, idx) => (
                <React.Fragment key={b.id}>
                  <span className="mono" style={{ color: 'var(--line)' }}>/</span>
                  <button
                    type="button"
                    onClick={() => setSelectedFolderId(b.id)}
                    className="mono"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      fontSize: '11px',
                      color: idx === breadcrumb.length - 1 ? 'var(--accent)' : 'var(--muted)',
                      fontWeight: idx === breadcrumb.length - 1 ? 700 : 500,
                    }}
                  >
                    {b.name}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Active Folder Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <ShowcaseIcon icon={activeFolder?.icon || 'layers'} size={20} />
                  <h2 style={{ fontSize: '24px', letterSpacing: '-0.04em', margin: 0 }}>
                    {activeFolder ? activeFolder.name : 'Tất cả nội dung trưng bày'}
                  </h2>
                  {activeFolder && (
                    <button
                      type="button"
                      onClick={() => onToggleFolderVisibility(activeFolder)}
                      className={`admin-badge ${activeFolder.isPublic ? 'published' : 'draft'}`}
                      style={{ cursor: 'pointer' }}
                      title="Bật / Tắt hiển thị công khai thư mục"
                    >
                      {activeFolder.isPublic ? 'CÔNG KHAI' : 'ĐANG ẨN'}
                    </button>
                  )}
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '6px 0 0' }}>
                  {activeFolder?.description ||
                    'Quản lý dự án, chứng chỉ, giải thưởng, hoạt động và các mục năng lực theo cấu trúc thư mục.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => onOpenCreateFolder(selectedFolderId)}
                  className="admin-button admin-button-secondary"
                  style={{ padding: '8px 12px', fontSize: '12px' }}
                >
                  <FolderPlus size={14} /> {selectedFolderId ? 'Thư mục con' : 'Thư mục mới'}
                </button>

                {activeFolder && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenEditFolder(activeFolder)}
                      className="admin-button admin-button-secondary"
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                    >
                      <Edit3 size={14} /> Sửa thư mục
                    </button>
                    <button
                      type="button"
                      onClick={() => openFolderDeleteDialog(activeFolder)}
                      className="admin-button admin-button-secondary"
                      style={{ padding: '8px 12px', fontSize: '12px', color: 'var(--accent)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}

                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setCreateTypeMenuOpen((o) => !o)}
                    className="admin-button"
                    style={{ padding: '8px 14px', fontSize: '12px', background: 'var(--accent)', borderColor: 'var(--accent)' }}
                  >
                    <Plus size={14} /> Thêm nội dung
                  </button>

                  {createTypeMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 6px)',
                        width: '230px',
                        background: 'var(--white)',
                        border: '1px solid var(--ink)',
                        boxShadow: '8px 8px 0 rgba(32, 34, 31, 0.12)',
                        zIndex: 50,
                      }}
                    >
                      <div className="mono" style={{ padding: '8px 12px', fontSize: '10px', color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
                        CHỌN LOẠI NỘI DUNG:
                      </div>
                      {contentTypes
                        .filter((ct) => ct.isActive !== false)
                        .map((ct) => (
                          <button
                            key={ct.key}
                            type="button"
                            onClick={() => {
                              setCreateTypeMenuOpen(false);
                              onOpenCreateItem(
                                selectedFolderId || folders[0]?.id || '',
                                ct.key
                              );
                            }}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '10px 12px',
                              border: 'none',
                              borderBottom: '1px solid var(--line)',
                              background: 'transparent',
                              textAlign: 'left',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            <ShowcaseIcon icon={ct.icon} size={15} />
                            <span>{ct.singularLabel}</span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Subfolders Grid inside current folder */}
          {directSubfolders.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '8px' }}>
                THƯ MỤC TRỰC THUỘC ({directSubfolders.length})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px' }}>
                {directSubfolders.map((sub, idx) => {
                  const subItemCount = items.filter((it) =>
                    getDescendantFolderIds(sub.id, folders).includes(it.folderId)
                  ).length;
                  return (
                    <div
                      key={sub.id}
                      style={{
                        background: 'var(--white)',
                        border: '1px solid var(--line)',
                        padding: '12px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedFolderId(sub.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          textAlign: 'left',
                          flex: 1,
                          minWidth: 0,
                          color: 'var(--ink)',
                        }}
                      >
                        <ShowcaseIcon icon={sub.icon} size={16} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {sub.name}
                          </div>
                          <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                            {subItemCount} mục {!sub.isPublic ? '· Ẩn' : ''}
                          </div>
                        </div>
                      </button>

                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => handleMoveFolderOrder(sub, -1)}
                          disabled={idx === 0}
                          title="Lên trước"
                          style={{ background: 'none', border: '1px solid var(--line)', padding: '3px', cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.35 : 1 }}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveFolderOrder(sub, 1)}
                          disabled={idx === directSubfolders.length - 1}
                          title="Xuống sau"
                          style={{ background: 'none', border: '1px solid var(--line)', padding: '3px', cursor: idx === directSubfolders.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === directSubfolders.length - 1 ? 0.35 : 1 }}
                        >
                          <ArrowDown size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filter, Search & View Mode Toolbar */}
          <div
            style={{
              background: 'var(--white)',
              border: '1px solid var(--line)',
              padding: '12px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
              <div style={{ position: 'relative', minWidth: '220px', flex: '1 1 220px', maxWidth: '300px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Tìm kiếm tiêu đề, đơn vị, công nghệ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ padding: '7px 10px 7px 32px', fontSize: '12px' }}
                />
              </div>

              <select
                className="admin-input"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{ width: 'auto', padding: '7px 10px', fontSize: '12px' }}
              >
                <option value="all">Tất cả loại nội dung</option>
                {contentTypes.map((ct) => (
                  <option key={ct.key} value={ct.key}>
                    {ct.singularLabel}
                  </option>
                ))}
              </select>

              <select
                className="admin-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: 'auto', padding: '7px 10px', fontSize: '12px' }}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="published">Đã xuất bản</option>
                <option value="draft">Bản nháp</option>
                <option value="archived">Lưu trữ</option>
              </select>

              {selectedFolderId && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer', color: 'var(--muted)' }}>
                  <input
                    type="checkbox"
                    checked={includeSubfolders}
                    onChange={(e) => setIncludeSubfolders(e.target.checked)}
                  />
                  Gồm thư mục con
                </label>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)', marginRight: '6px' }}>
                {displayedItems.length} MỤC
              </span>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '6px 9px',
                  border: '1px solid var(--line)',
                  background: viewMode === 'grid' ? 'var(--ink)' : 'var(--paper)',
                  color: viewMode === 'grid' ? 'var(--white)' : 'var(--ink)',
                  cursor: 'pointer',
                }}
                aria-label="Hiển thị dạng lưới"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                style={{
                  padding: '6px 9px',
                  border: '1px solid var(--line)',
                  background: viewMode === 'list' ? 'var(--ink)' : 'var(--paper)',
                  color: viewMode === 'list' ? 'var(--white)' : 'var(--ink)',
                  cursor: 'pointer',
                }}
                aria-label="Hiển thị dạng danh sách"
              >
                <ListIcon size={14} />
              </button>
            </div>
          </div>

          {/* EMPTY STATE */}
          {displayedItems.length === 0 ? (
            <div
              style={{
                background: 'var(--white)',
                border: '1px solid var(--line)',
                padding: '48px 24px',
                textAlign: 'center',
              }}
            >
              <div className="mono" style={{ color: 'var(--muted)', marginBottom: '8px' }}>
                THƯ MỤC HIỆN CHƯA CÓ MỤC NÀO
              </div>
              <p style={{ fontSize: '13px', color: 'var(--muted)', maxWidth: '420px', margin: '0 auto 18px' }}>
                Thư mục trống sẽ tự động ẩn trên website công khai. Hãy thêm Dự án, Chứng chỉ, Giải thưởng hoặc Hoạt động vào thư mục này.
              </p>
              <button
                type="button"
                onClick={() => onOpenCreateItem(selectedFolderId || folders[0]?.id || '', 'project')}
                className="admin-button"
                style={{ fontSize: '12px', padding: '9px 16px' }}
              >
                + Thêm nội dung đầu tiên
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* GRID VIEW WITH DRAG-AND-DROP */
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {displayedItems.map((item, idx) => {
                const isPub = item.status === 'published' && item.isVisible !== false;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDraggedItemId(item.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnItem(item.id)}
                    style={{
                      background: 'var(--white)',
                      border: `1px solid ${draggedItemId === item.id ? 'var(--accent)' : 'var(--line)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      {/* Card top bar */}
                      <div
                        style={{
                          padding: '9px 12px',
                          borderBottom: '1px solid var(--line)',
                          background: '#f7f6f1',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ cursor: 'grab', color: 'var(--muted)', display: 'inline-flex' }} title="Kéo thả để sắp xếp thứ tự">
                            <GripVertical size={14} />
                          </span>
                          <span className="mono" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent)' }}>
                            {getItemTypeLabel(item.type, contentTypes)}
                          </span>
                        </div>
                        <span className={`admin-badge ${isPub ? 'published' : 'draft'}`}>
                          {isPub ? 'CÔNG KHAI' : item.status === 'published' ? 'ĐANG ẨN' : item.status.toUpperCase()}
                        </span>
                      </div>

                      {/* Cover preview if exists */}
                      {item.coverImageUrl && (
                        <div style={{ height: '140px', overflow: 'hidden', borderBottom: '1px solid var(--line)', background: '#e8e6de', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {sanitizeUrl(item.coverImageUrl) ? (
                            <img
                              src={sanitizeUrl(item.coverImageUrl)}
                              alt={item.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)', padding: '12px', textAlign: 'center' }}>
                              Ảnh không hợp lệ
                            </span>
                          )}
                        </div>
                      )}

                      <div style={{ padding: '14px 16px' }}>
                        <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>
                          {getFolderName(item.folderId)} {item.timePeriod || item.year ? `· ${item.timePeriod || item.year}` : ''}
                        </div>
                        <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 6px', letterSpacing: '-0.02em' }}>
                          {item.title}
                        </h3>
                        {(item.issuer || item.organization) && (
                          <div style={{ fontSize: '12px', color: 'var(--ink)', fontWeight: 500, marginBottom: '4px' }}>
                            {item.issuer || item.organization}
                          </div>
                        )}
                        <p style={{ fontSize: '12px', color: 'var(--muted)', margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {item.summary || 'Chưa có mô tả ngắn'}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div
                      style={{
                        padding: '10px 14px',
                        borderTop: '1px solid var(--line)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#faf9f5',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button type="button" onClick={() => onOpenEditItem(item)} title="Sửa" style={iconBtnStyle}>
                          <Edit3 size={13} />
                        </button>
                        <button type="button" onClick={() => onDuplicateItem(item)} title="Nhân bản" style={iconBtnStyle}>
                          <Copy size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMovingItem(item);
                            setMoveTargetId(item.folderId);
                          }}
                          title="Di chuyển thư mục"
                          style={iconBtnStyle}
                        >
                          <FolderInput size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleItemVisibility(item)}
                          title={isPub ? 'Ẩn khỏi trang công khai' : 'Hiển thị công khai'}
                          style={iconBtnStyle}
                        >
                          {isPub ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>
                        <button type="button" onClick={() => setDeletingItem(item)} title="Xóa" style={{ ...iconBtnStyle, color: 'var(--accent)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => handleMoveItemOrder(item, -1)}
                          disabled={idx === 0}
                          title="Đưa lên"
                          style={{ ...iconBtnStyle, opacity: idx === 0 ? 0.3 : 1 }}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItemOrder(item, 1)}
                          disabled={idx === displayedItems.length - 1}
                          title="Đưa xuống"
                          style={{ ...iconBtnStyle, opacity: idx === displayedItems.length - 1 ? 0.3 : 1 }}
                        >
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewItem(item.slug)}
                          className="text-link mono"
                          style={{ background: 'none', border: 'none', fontSize: '10px', cursor: 'pointer', marginLeft: '4px' }}
                        >
                          Xem ↗
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* LIST VIEW WITH DRAG-AND-DROP */
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: '48px' }}>#</th>
                    <th>Tiêu đề</th>
                    <th>Loại</th>
                    <th>Thư mục</th>
                    <th>Thời gian / Đơn vị</th>
                    <th>Hiển thị</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedItems.map((item, idx) => {
                    const isPub = item.status === 'published' && item.isVisible !== false;
                    return (
                      <tr
                        key={item.id}
                        draggable
                        onDragStart={() => setDraggedItemId(item.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropOnItem(item.id)}
                        style={{ background: draggedItemId === item.id ? 'var(--accent-soft)' : undefined }}
                      >
                        <td className="mono">
                          <span style={{ cursor: 'grab', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <GripVertical size={13} /> {idx + 1}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{item.title}</div>
                          <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                            /{item.slug}
                          </div>
                        </td>
                        <td>
                          <span className="mono" style={{ fontSize: '10px', background: '#eae8e0', padding: '2px 7px' }}>
                            {getItemTypeLabel(item.type, contentTypes)}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px' }}>{getFolderName(item.folderId)}</td>
                        <td style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {[item.timePeriod || item.year, item.issuer || item.organization].filter(Boolean).join(' · ') || '—'}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => onToggleItemVisibility(item)}
                            className={`admin-badge ${isPub ? 'published' : 'draft'}`}
                            style={{ cursor: 'pointer' }}
                          >
                            {isPub ? 'CÔNG KHAI' : 'ĐANG ẨN'}
                          </button>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button type="button" onClick={() => onPreviewItem(item.slug)} style={textBtnStyle}>Xem</button>
                          <button type="button" onClick={() => onOpenEditItem(item)} style={textBtnStyle}>Sửa</button>
                          <button type="button" onClick={() => onDuplicateItem(item)} style={textBtnStyle}>Nhân bản</button>
                          <button
                            type="button"
                            onClick={() => {
                              setMovingItem(item);
                              setMoveTargetId(item.folderId);
                            }}
                            style={textBtnStyle}
                          >
                            Chuyển
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            style={{ ...textBtnStyle, color: 'var(--accent)', marginRight: 0 }}
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Move Item Folder Modal */}
      {movingItem && (
        <div className="admin-modal-backdrop" onClick={() => setMovingItem(null)}>
          <div className="admin-modal-card" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="eyebrow mono" style={{ marginBottom: '6px' }}>DI CHUYỂN NỘI DUNG</div>
            <h3 style={{ fontSize: '20px', margin: '0 0 14px' }}>{movingItem.title}</h3>
            <div className="admin-input-group">
              <label>Chọn thư mục đích:</label>
              <select
                className="admin-input"
                value={moveTargetId}
                onChange={(e) => setMoveTargetId(e.target.value)}
              >
                {flatFolders.map(({ folder, depth }) => (
                  <option key={folder.id} value={folder.id}>
                    {'— '.repeat(depth)}
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" className="admin-button admin-button-secondary" onClick={() => setMovingItem(null)}>
                Hủy
              </button>
              <button
                type="button"
                className="admin-button"
                onClick={async () => {
                  if (moveTargetId && moveTargetId !== movingItem.folderId) {
                    await onMoveItem(movingItem, moveTargetId);
                  }
                  setMovingItem(null);
                }}
              >
                Di chuyển
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Folder Modal */}
      {deletingFolder && (
        <div className="admin-modal-backdrop" onClick={() => setDeletingFolder(null)}>
          <div className="admin-modal-card" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="eyebrow mono" style={{ color: 'var(--accent)', marginBottom: '6px' }}>
              XÓA THƯ MỤC
            </div>
            <h3 style={{ fontSize: '20px', margin: '0 0 12px' }}>
              Xóa thư mục "{deletingFolder.name}"?
            </h3>

            {deleteFolderError && (
              <div style={{ background: '#f8e9e4', border: '1px solid #e58a6c', color: '#8b2b13', padding: '10px 12px', fontSize: '12px', marginBottom: '12px' }}>
                {deleteFolderError}
              </div>
            )}

            {deletingChildrenCount > 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.5 }}>
                Thư mục này đang chứa <strong>{deletingChildrenCount}</strong> thư mục con. Vui lòng di chuyển hoặc xóa các thư mục con trước khi xóa thư mục này.
              </p>
            ) : directDeletingItemsCount > 0 ? (
              <div>
                <p style={{ fontSize: '13px', color: 'var(--ink)', lineHeight: 1.5, marginBottom: '12px' }}>
                  Thư mục này đang chứa <strong>{directDeletingItemsCount}</strong> mục nội dung. Chọn thư mục mới để bảo toàn toàn bộ các mục này trước khi xóa:
                </p>
                <div className="admin-input-group">
                  <label>Chuyển sang thư mục:</label>
                  <select
                    className="admin-input"
                    value={deleteFolderMoveId}
                    onChange={(e) => setDeleteFolderMoveId(e.target.value)}
                  >
                    {flatFolders
                      .filter(({ folder }) => folder.id !== deletingFolder.id)
                      .map(({ folder, depth }) => (
                        <option key={folder.id} value={folder.id}>
                          {'— '.repeat(depth)}
                          {folder.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.5 }}>
                Thư mục này đang trống. Bạn có chắc muốn xóa vĩnh viễn không?
              </p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" className="admin-button admin-button-secondary" onClick={() => setDeletingFolder(null)}>
                Hủy
              </button>
              {deletingChildrenCount === 0 && (
                <button type="button" className="admin-button admin-button-danger" onClick={confirmFolderDelete}>
                  {directDeletingItemsCount > 0 ? 'Di chuyển & Xóa' : 'Xác nhận xóa'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Item Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        title="Xác nhận xóa mục nội dung?"
        message={`Mục "${deletingItem?.title || ''}" sẽ bị xóa khỏi hệ thống trưng bày. (Dữ liệu gốc legacy nếu có vẫn được giữ nguyên).`}
        confirmLabel="Xóa"
        onConfirm={async () => {
          if (deletingItem) {
            await onDeleteItem(deletingItem.id);
            setDeletingItem(null);
          }
        }}
        onCancel={() => setDeletingItem(null)}
      />
    </div>
  );
};

const iconBtnStyle: React.CSSProperties = {
  background: 'var(--white)',
  border: '1px solid var(--line)',
  padding: '5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--ink)',
};

const textBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'var(--mono)',
  fontSize: '11px',
  marginRight: '10px',
  textDecoration: 'underline',
  color: 'var(--ink)',
};
