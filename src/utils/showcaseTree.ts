import {
  Category,
  ContentTypeDef,
  Project,
  ShowcaseFolder,
  ShowcaseItem,
  ShowcaseItemType,
} from '../types/portfolio';
import { slugify } from './slugify';

export interface ShowcaseFolderNode {
  folder: ShowcaseFolder;
  depth: number;
  children: ShowcaseFolderNode[];
  directItems: ShowcaseItem[];
  totalItemCount: number;
}

export const BUILT_IN_CONTENT_TYPES: ContentTypeDef[] = [
  {
    id: 'ct-project',
    key: 'project',
    name: 'Dự án (Project)',
    singularLabel: 'Project',
    description: 'Dự án kỹ thuật, phần cứng, IoT, Robotics, AI hoặc phần mềm',
    icon: 'cpu',
    isBuiltIn: true,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: 'ct-certificate',
    key: 'certificate',
    name: 'Chứng chỉ (Certificate)',
    singularLabel: 'Certificate',
    description: 'Chứng chỉ chuyên môn, khóa học, chứng nhận năng lực',
    icon: 'certificate',
    isBuiltIn: true,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: 'ct-achievement',
    key: 'achievement',
    name: 'Thành tích & Giải thưởng (Achievement)',
    singularLabel: 'Achievement',
    description: 'Giải thưởng cuộc thi, giấy khen, thành tích nghiên cứu',
    icon: 'trophy',
    isBuiltIn: true,
    isActive: true,
    displayOrder: 3,
  },
  {
    id: 'ct-activity',
    key: 'activity',
    name: 'Hoạt động & Trải nghiệm (Activity)',
    singularLabel: 'Activity',
    description: 'Giảng dạy STEM, hội thảo học thuật, câu lạc bộ và hoạt động ngoại khóa',
    icon: 'compass',
    isBuiltIn: true,
    isActive: true,
    displayOrder: 4,
  },
  {
    id: 'ct-custom',
    key: 'custom',
    name: 'Nội dung tùy biến (Custom)',
    singularLabel: 'Custom',
    description: 'Dạng mục linh hoạt với các trường thông tin tự định nghĩa',
    icon: 'layers',
    isBuiltIn: true,
    isActive: true,
    displayOrder: 5,
    fieldsSchema: [
      { key: 'subtitle', label: 'Nhãn phụ / Phân loại', inputType: 'text', placeholder: 'VD: Ấn phẩm / Dấu mốc...' },
      { key: 'timePeriod', label: 'Thời gian', inputType: 'text', placeholder: 'VD: 2025' },
    ],
  },
];

export const DEFAULT_SHOWCASE_FOLDERS: ShowcaseFolder[] = [
  // Root 1: Dự án cá nhân
  {
    id: 'fld-projects',
    name: 'Dự án cá nhân',
    slug: 'du-an-ca-nhan',
    description: 'Các hệ thống kỹ thuật, thiết bị nhúng, AI và sản phẩm phần mềm đã xây dựng.',
    icon: 'layers',
    parentId: null,
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'fld-embedded-iot',
    name: 'Embedded & IoT',
    slug: 'embedded-iot',
    description: 'Hệ thống vi điều khiển, cảm biến, điều khiển relay và giám sát IoT.',
    icon: 'cpu',
    parentId: 'fld-projects',
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'fld-robotics',
    name: 'Robotics & Automation',
    slug: 'robotics-automation',
    description: 'Thiết kế cơ khí, điều khiển động cơ, robot tự hành và tự động hóa.',
    icon: 'bot',
    parentId: 'fld-projects',
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'fld-ai-cv',
    name: 'AI & Computer Vision',
    slug: 'ai-computer-vision',
    description: 'Thị giác máy tính, nhận diện ảnh và ứng dụng trí tuệ nhân tạo.',
    icon: 'eye',
    parentId: 'fld-projects',
    displayOrder: 3,
    isPublic: true,
  },
  {
    id: 'fld-stem-edu',
    name: 'STEM & Education',
    slug: 'stem-education',
    description: 'Giáo trình thực hành, bộ học cụ và mô hình giảng dạy STEM.',
    icon: 'book',
    parentId: 'fld-projects',
    displayOrder: 4,
    isPublic: true,
  },
  {
    id: 'fld-software-web',
    name: 'Software & Web',
    slug: 'software-web',
    description: 'Ứng dụng web, bảng điều khiển dữ liệu và công cụ phần mềm.',
    icon: 'code',
    parentId: 'fld-projects',
    displayOrder: 5,
    isPublic: true,
  },

  // Root 2: Thành tích & chứng nhận
  {
    id: 'fld-achievements',
    name: 'Thành tích & chứng nhận',
    slug: 'thanh-tich-chung-nhan',
    description: 'Tổng hợp chứng chỉ chuyên môn, giải thưởng, giấy khen và nghiên cứu khoa học.',
    icon: 'award',
    parentId: null,
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'fld-certificates',
    name: 'Chứng chỉ',
    slug: 'chung-chi',
    description: 'Chứng chỉ đào tạo và xác nhận năng lực chuyên môn.',
    icon: 'certificate',
    parentId: 'fld-achievements',
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'fld-commendations',
    name: 'Giấy khen',
    slug: 'giay-khen',
    description: 'Giấy khen học tập, rèn luyện và đóng góp chuyên môn.',
    icon: 'star',
    parentId: 'fld-achievements',
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'fld-awards',
    name: 'Giải thưởng',
    slug: 'giai-thuong',
    description: 'Các giải thưởng cá nhân và đồng đội.',
    icon: 'trophy',
    parentId: 'fld-achievements',
    displayOrder: 3,
    isPublic: true,
  },
  {
    id: 'fld-competitions',
    name: 'Cuộc thi',
    slug: 'cuoc-thi',
    description: 'Các cuộc thi sáng tạo kỹ thuật, robotics và học thuật.',
    icon: 'trophy',
    parentId: 'fld-achievements',
    displayOrder: 4,
    isPublic: true,
  },
  {
    id: 'fld-research',
    name: 'Nghiên cứu khoa học',
    slug: 'nghien-cuu-khoa-hoc',
    description: 'Đề tài nghiên cứu khoa học và báo cáo học thuật.',
    icon: 'flask',
    parentId: 'fld-achievements',
    displayOrder: 5,
    isPublic: true,
  },

  // Root 3: Hoạt động & trải nghiệm
  {
    id: 'fld-activities',
    name: 'Hoạt động & trải nghiệm',
    slug: 'hoat-dong-trai-nghiem',
    description: 'Quá trình giảng dạy, cố vấn học thuật và các hoạt động ngoại khóa.',
    icon: 'compass',
    parentId: null,
    displayOrder: 3,
    isPublic: true,
  },
  {
    id: 'fld-teaching',
    name: 'Giảng dạy',
    slug: 'giang-day',
    description: 'Hoạt động hướng dẫn thực hành, giảng dạy STEM và đào tạo kỹ năng.',
    icon: 'book',
    parentId: 'fld-activities',
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'fld-academic',
    name: 'Hoạt động học thuật',
    slug: 'hoat-dong-hoc-thuat',
    description: 'Hội thảo chuyên đề, câu lạc bộ nghiên cứu và chia sẻ kiến thức.',
    icon: 'flask',
    parentId: 'fld-activities',
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'fld-extracurricular',
    name: 'Hoạt động ngoại khóa',
    slug: 'hoat-dong-ngoai-khoa',
    description: 'Các dự án cộng đồng, tình nguyện và sự kiện sinh viên.',
    icon: 'compass',
    parentId: 'fld-activities',
    displayOrder: 3,
    isPublic: true,
  },
];

export function sortByOrderAndName<T extends { displayOrder?: number; name?: string; title?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    const labelA = a.name || a.title || '';
    const labelB = b.name || b.title || '';
    return labelA.localeCompare(labelB, 'vi');
  });
}

/**
 * Checks whether assigning `candidateParentId` to `folderId` would introduce a cycle.
 */
export function wouldCreateFolderCycle(
  folderId: string,
  candidateParentId: string | null | undefined,
  folders: ShowcaseFolder[]
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === folderId) return true;

  const parentMap = new Map<string, string | null>();
  for (const f of folders) {
    parentMap.set(f.id, f.parentId ?? null);
  }

  const visited = new Set<string>([folderId]);
  let cursor: string | null = candidateParentId;
  while (cursor) {
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = parentMap.get(cursor) ?? null;
  }
  return false;
}

/**
 * Returns breadcrumb trail from root folder down to `folderId`.
 */
export function getFolderBreadcrumb(
  folderId: string | null | undefined,
  folders: ShowcaseFolder[]
): ShowcaseFolder[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chain: ShowcaseFolder[] = [];
  const visited = new Set<string>();
  let current = byId.get(folderId);

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    chain.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return chain;
}

/**
 * Checks if a folder AND all its ancestors have isPublic === true.
 */
export function isFolderEffectivelyPublic(
  folderId: string,
  folders: ShowcaseFolder[]
): boolean {
  const trail = getFolderBreadcrumb(folderId, folders);
  if (trail.length === 0) return false;
  return trail.every((f) => f.isPublic !== false);
}

/**
 * Returns the folder ID plus all descendant folder IDs safely.
 */
export function getDescendantFolderIds(
  rootFolderId: string,
  folders: ShowcaseFolder[]
): string[] {
  const childrenMap = new Map<string | null, ShowcaseFolder[]>();
  for (const f of folders) {
    const key = f.parentId || null;
    const list = childrenMap.get(key) || [];
    list.push(f);
    childrenMap.set(key, list);
  }

  const result: string[] = [];
  const visited = new Set<string>();
  const stack: string[] = [rootFolderId];

  while (stack.length > 0) {
    const id = stack.pop()!;
    if (visited.has(id)) continue;
    visited.add(id);
    result.push(id);
    const kids = childrenMap.get(id) || [];
    for (const kid of kids) {
      stack.push(kid.id);
    }
  }
  return result;
}

/**
 * Returns true if a showcase item is eligible for public display.
 */
export function isItemPubliclyVisible(
  item: ShowcaseItem,
  folders: ShowcaseFolder[]
): boolean {
  if (item.status !== 'published') return false;
  if (item.isVisible === false) return false;
  if (!item.folderId) return false;
  return isFolderEffectivelyPublic(item.folderId, folders);
}

/**
 * Builds the full folder tree (used in Admin File Manager).
 */
export function buildAdminFolderTree(
  folders: ShowcaseFolder[],
  items: ShowcaseItem[]
): ShowcaseFolderNode[] {
  const sortedFolders = sortByOrderAndName(folders);
  const itemsByFolder = new Map<string, ShowcaseItem[]>();
  for (const item of sortByOrderAndName(items)) {
    const list = itemsByFolder.get(item.folderId) || [];
    list.push(item);
    itemsByFolder.set(item.folderId, list);
  }

  const folderIds = new Set(sortedFolders.map((f) => f.id));

  const buildNode = (folder: ShowcaseFolder, depth: number, pathIds: Set<string>): ShowcaseFolderNode => {
    const directItems = itemsByFolder.get(folder.id) || [];
    const childFolders = sortedFolders.filter(
      (f) => f.parentId === folder.id && !pathIds.has(f.id)
    );
    const nextPath = new Set(pathIds);
    nextPath.add(folder.id);

    const children = childFolders.map((cf) => buildNode(cf, depth + 1, nextPath));
    const totalItemCount =
      directItems.length + children.reduce((acc, child) => acc + child.totalItemCount, 0);

    return {
      folder,
      depth,
      children,
      directItems,
      totalItemCount,
    };
  };

  // Top-level folders: parentId == null OR orphan parentId missing from folder list
  const roots = sortedFolders.filter((f) => !f.parentId || !folderIds.has(f.parentId));
  return roots.map((r) => buildNode(r, 0, new Set([r.id])));
}

/**
 * Builds the public showcase tree.
 * STRICT RULE:
 * - Only folders with isPublic === true (and public ancestors)
 * - Only items with status === 'published' && isVisible !== false
 * - Empty folders (0 published visible items directly and in descendants) are OMITTED completely.
 */
export function buildPublicShowcaseTree(
  folders: ShowcaseFolder[],
  items: ShowcaseItem[]
): ShowcaseFolderNode[] {
  const sortedFolders = sortByOrderAndName(folders);
  const publishedItemsByFolder = new Map<string, ShowcaseItem[]>();

  for (const item of sortByOrderAndName(items)) {
    if (item.status === 'published' && item.isVisible !== false) {
      const list = publishedItemsByFolder.get(item.folderId) || [];
      list.push(item);
      publishedItemsByFolder.set(item.folderId, list);
    }
  }

  const folderIds = new Set(sortedFolders.map((f) => f.id));

  const buildPublicNode = (
    folder: ShowcaseFolder,
    depth: number,
    pathIds: Set<string>
  ): ShowcaseFolderNode | null => {
    if (folder.isPublic === false) return null;

    const directItems = publishedItemsByFolder.get(folder.id) || [];
    const childFolders = sortedFolders.filter(
      (f) => f.parentId === folder.id && !pathIds.has(f.id)
    );
    const nextPath = new Set(pathIds);
    nextPath.add(folder.id);

    const children = childFolders
      .map((cf) => buildPublicNode(cf, depth + 1, nextPath))
      .filter((n): n is ShowcaseFolderNode => n !== null);

    const totalItemCount =
      directItems.length + children.reduce((acc, child) => acc + child.totalItemCount, 0);

    // Hide empty folders on public portfolio
    if (totalItemCount === 0) return null;

    return {
      folder,
      depth,
      children,
      directItems,
      totalItemCount,
    };
  };

  const roots = sortedFolders.filter((f) => !f.parentId || !folderIds.has(f.parentId));
  return roots
    .map((r) => buildPublicNode(r, 0, new Set([r.id])))
    .filter((n): n is ShowcaseFolderNode => n !== null);
}

/**
 * Collects all public items under a ShowcaseFolderNode recursively.
 */
export function collectNodeItems(node: ShowcaseFolderNode): ShowcaseItem[] {
  const result: ShowcaseItem[] = [...node.directItems];
  for (const child of node.children) {
    result.push(...collectNodeItems(child));
  }
  return sortByOrderAndName(result);
}

/**
 * Flattens a ShowcaseFolderNode tree into an indented list for dropdown selectors.
 */
export function flattenFolderTree(
  nodes: ShowcaseFolderNode[]
): Array<{ folder: ShowcaseFolder; depth: number; totalItemCount: number }> {
  const flat: Array<{ folder: ShowcaseFolder; depth: number; totalItemCount: number }> = [];
  const walk = (node: ShowcaseFolderNode) => {
    flat.push({ folder: node.folder, depth: node.depth, totalItemCount: node.totalItemCount });
    node.children.forEach(walk);
  };
  nodes.forEach(walk);
  return flat;
}

/**
 * Resolves which folderId a legacy Project should map to during transition/migration.
 */
export function resolveLegacyProjectFolderId(
  proj: Project,
  folders: ShowcaseFolder[],
  legacyCategories: Category[]
): string {
  const folderIds = new Set(folders.map((f) => f.id));

  // 1. Direct ID match (e.g., migrated category id -> folder id)
  if (proj.subcategoryId && folderIds.has(proj.subcategoryId)) return proj.subcategoryId;
  if (proj.categoryId && folderIds.has(proj.categoryId)) return proj.categoryId;

  // 2. Match via legacy category slug or name
  const matchedCat = legacyCategories.find(
    (c) => c.id === proj.subcategoryId || c.id === proj.categoryId
  );
  if (matchedCat) {
    const bySlug = folders.find((f) => f.slug === matchedCat.slug);
    if (bySlug) return bySlug.id;
  }

  const catSlug = slugify(proj.category || '');
  const byCatText = folders.find((f) => {
    if (f.slug === catSlug) return true;
    if (catSlug === 'embedded-systems' && f.slug === 'embedded-iot') return true;
    if (catSlug === 'iot-smart-home' && f.slug === 'embedded-iot') return true;
    if (catSlug === 'engineering' && f.slug === 'embedded-iot') return true;
    return false;
  });
  if (byCatText) return byCatText.id;

  // 3. Fallback to first projects root or first available folder
  const projectsRoot = folders.find((f) => f.slug === 'du-an-ca-nhan') || folders[0];
  return projectsRoot ? projectsRoot.id : 'fld-projects';
}

/**
 * Converts a legacy Project record into a ShowcaseItem without losing any fields.
 */
export function legacyProjectToShowcaseItem(
  proj: Project,
  folderId: string
): ShowcaseItem {
  return {
    id: `legacy-${proj.id}`,
    folderId,
    type: 'project',
    title: proj.title,
    slug: proj.slug,
    summary: proj.summary || '',
    status: proj.status || 'draft',
    isVisible: proj.status === 'published',
    displayOrder: proj.displayOrder ?? 1,
    coverImageUrl: proj.coverImageUrl,
    coverImageOriginalUrl: proj.coverImageOriginalUrl,
    galleryUrls: proj.galleryUrls,
    year: proj.year,
    timePeriod: proj.year,
    technologies: proj.technologies || [],
    tags: proj.tags || proj.technologies || [],
    githubUrl: proj.githubUrl,
    videoUrl: proj.videoUrl,
    featured: proj.featured,
    artType: proj.artType,
    content: proj.content,
    blocks: proj.blocks,
    customFields: proj.customFields,
    seo: proj.seo,
    legacyProjectId: proj.id,
    createdAt: proj.createdAt,
    updatedAt: proj.updatedAt,
  };
}

/**
 * Builds a non-destructive virtual showcase state from legacy collections
 * when `showcaseFolders` / `showcaseItems` have not been populated yet.
 */
export function buildVirtualShowcaseFromLegacy(
  legacyProjects: Project[],
  legacyCategories: Category[]
): { folders: ShowcaseFolder[]; items: ShowcaseItem[] } {
  const folders: ShowcaseFolder[] = [...DEFAULT_SHOWCASE_FOLDERS];
  const existingSlugs = new Set(folders.map((f) => f.slug));

  // Include any custom legacy categories not already represented
  for (const cat of legacyCategories) {
    if (!existingSlugs.has(cat.slug) && !folders.some((f) => f.id === cat.id)) {
      folders.push({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        icon: 'folder',
        parentId: cat.parentId && folders.some((f) => f.id === cat.parentId) ? cat.parentId : 'fld-projects',
        displayOrder: cat.displayOrder || 10,
        isPublic: cat.isActive !== false,
      });
      existingSlugs.add(cat.slug);
    }
  }

  const items: ShowcaseItem[] = legacyProjects.map((proj) => {
    const folderId = resolveLegacyProjectFolderId(proj, folders, legacyCategories);
    return legacyProjectToShowcaseItem(proj, folderId);
  });

  return { folders, items };
}

export interface MigrationPlan {
  foldersToCreate: ShowcaseFolder[];
  itemsToCreate: ShowcaseItem[];
  alreadyMigratedCount: number;
}

/**
 * Computes an idempotent, non-destructive migration plan from legacy `projects` and `categories`
 * into `showcaseFolders` and `showcaseItems`.
 */
export function planSafeMigration(params: {
  existingFolders: ShowcaseFolder[];
  existingItems: ShowcaseItem[];
  legacyProjects: Project[];
  legacyCategories: Category[];
}): MigrationPlan {
  const { existingFolders, existingItems, legacyProjects, legacyCategories } = params;

  const combinedFolders = [...existingFolders];
  const foldersToCreate: ShowcaseFolder[] = [];

  const hasFolderIdOrSlug = (id: string, slug: string) =>
    combinedFolders.some((f) => f.id === id || f.slug === slug);

  // 1. Ensure default starter hierarchy exists if missing
  for (const defFolder of DEFAULT_SHOWCASE_FOLDERS) {
    if (!hasFolderIdOrSlug(defFolder.id, defFolder.slug)) {
      combinedFolders.push(defFolder);
      foldersToCreate.push(defFolder);
    }
  }

  // 2. Preserve any custom legacy categories into `fld-projects` (or matching parent)
  const projectsRoot =
    combinedFolders.find((f) => f.slug === 'du-an-ca-nhan') || combinedFolders[0];
  for (const cat of legacyCategories) {
    if (!hasFolderIdOrSlug(cat.id, cat.slug)) {
      const parentMatch = cat.parentId
        ? combinedFolders.find((f) => f.id === cat.parentId)
        : undefined;
      const newFolder: ShowcaseFolder = {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        icon: 'folder',
        parentId: parentMatch ? parentMatch.id : projectsRoot?.id || null,
        displayOrder: cat.displayOrder || 10,
        isPublic: cat.isActive !== false,
      };
      combinedFolders.push(newFolder);
      foldersToCreate.push(newFolder);
    }
  }

  // 3. Plan non-duplicate legacy project migrations
  const migratedLegacyIds = new Set(
    existingItems.map((i) => i.legacyProjectId).filter(Boolean) as string[]
  );
  const existingItemSlugs = new Set(existingItems.map((i) => i.slug));
  const existingItemIds = new Set(existingItems.map((i) => i.id));

  const itemsToCreate: ShowcaseItem[] = [];
  let alreadyMigratedCount = 0;

  for (const proj of legacyProjects) {
    if (
      migratedLegacyIds.has(proj.id) ||
      existingItemIds.has(`legacy-${proj.id}`) ||
      existingItemSlugs.has(proj.slug)
    ) {
      alreadyMigratedCount++;
      continue;
    }

    const folderId = resolveLegacyProjectFolderId(proj, combinedFolders, legacyCategories);
    itemsToCreate.push(legacyProjectToShowcaseItem(proj, folderId));
  }

  return {
    foldersToCreate,
    itemsToCreate,
    alreadyMigratedCount,
  };
}

export function getItemTypeLabel(
  type: ShowcaseItemType,
  contentTypes: ContentTypeDef[] = BUILT_IN_CONTENT_TYPES
): string {
  const found = contentTypes.find((ct) => ct.key === type);
  if (found) return found.singularLabel;
  return String(type).toUpperCase();
}
