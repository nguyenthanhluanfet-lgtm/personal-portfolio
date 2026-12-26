import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import {
  Project,
  SiteContent,
  Category,
  Tag,
  CustomFieldDef,
  PageSection,
  MediaReference,
  ShowcaseFolder,
  ShowcaseItem,
  ContentTypeDef,
} from '../types/portfolio';
import { DEFAULT_PROJECTS, DEFAULT_SITE_CONTENT } from '../data/defaultData';
import {
  BUILT_IN_CONTENT_TYPES,
  DEFAULT_SHOWCASE_FOLDERS,
  buildVirtualShowcaseFromLegacy,
  isItemPubliclyVisible,
  legacyProjectToShowcaseItem,
  planSafeMigration,
  resolveLegacyProjectFolderId,
  sortByOrderAndName,
  wouldCreateFolderCycle,
} from '../utils/showcaseTree';

import {
  buildSectionPatchPayload,
  mergeSiteContentWithDefaults,
  stripUndefinedDeep,
  WebsitePageSectionKey,
} from '../utils/siteContentUtils';

const SITE_CONTENT_PATH = 'siteContent';
const MAIN_DOC_ID = 'main';
const PROJECTS_PATH = 'projects';
const CATEGORIES_PATH = 'categories';
const TAGS_PATH = 'tags';
const CUSTOM_FIELDS_PATH = 'customFields';
const PAGE_SECTIONS_PATH = 'pageSections';
const MEDIA_REFS_PATH = 'mediaReferences';
const SHOWCASE_FOLDERS_PATH = 'showcaseFolders';
const SHOWCASE_ITEMS_PATH = 'showcaseItems';
const CONTENT_TYPES_PATH = 'contentTypes';

// ============================================================================
// SITE CONTENT
// ============================================================================
export async function getSiteContent(): Promise<SiteContent> {
  const { content } = await getSiteContentPublic();
  return content;
}

export async function getSiteContentPublic(): Promise<{
  content: SiteContent;
  hasConnectionError: boolean;
}> {
  try {
    const docRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const data = snap.data() as Partial<SiteContent>;
      return {
        content: mergeSiteContentWithDefaults(data),
        hasConnectionError: false,
      };
    }

    return {
      content: mergeSiteContentWithDefaults(DEFAULT_SITE_CONTENT),
      hasConnectionError: false,
    };
  } catch (error) {
    console.warn('Could not read siteContent from Firestore, using default fallback:', error);
    return {
      content: mergeSiteContentWithDefaults(DEFAULT_SITE_CONTENT),
      hasConnectionError: true,
    };
  }
}

export async function getSiteContentWithStatus(): Promise<{
  content: SiteContent;
  existsInFirestore: boolean;
}> {
  try {
    const docRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      return {
        content: mergeSiteContentWithDefaults(snap.data() as Partial<SiteContent>),
        existsInFirestore: true,
      };
    }

    return {
      content: mergeSiteContentWithDefaults(DEFAULT_SITE_CONTENT),
      existsInFirestore: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${SITE_CONTENT_PATH}/${MAIN_DOC_ID}`);
  }
}

export async function updateSiteContent(content: SiteContent): Promise<void> {
  const docRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
  try {
    const payload = stripUndefinedDeep({
      hero: content.hero,
      about: content.about,
      education: content.education,
      skills: content.skills,
      contacts: content.contacts,
      socialLinks: content.socialLinks,
      footer: content.footer,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${SITE_CONTENT_PATH}/${MAIN_DOC_ID}`);
  }
}

export async function updateSiteContentSection(
  section: WebsitePageSectionKey,
  draft: SiteContent
): Promise<void> {
  const docRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
  try {
    const patchPayload = buildSectionPatchPayload(section, draft);
    await setDoc(docRef, patchPayload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${SITE_CONTENT_PATH}/${MAIN_DOC_ID}`);
  }
}

// ============================================================================
// DYNAMIC CATEGORIES
// ============================================================================
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-engineering',
    name: 'Engineering',
    slug: 'engineering',
    description: 'Hệ thống kỹ thuật, điện tử nhúng và tự động hóa',
    parentId: null,
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-embedded',
    name: 'Embedded Systems',
    slug: 'embedded-systems',
    description: 'Vi điều khiển Arduino, ESP32, vi xử lý và phần cứng',
    parentId: 'cat-engineering',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-iot',
    name: 'Internet of Things',
    slug: 'iot-smart-home',
    description: 'Hệ thống giám sát và điều khiển thiết bị qua mạng',
    parentId: 'cat-engineering',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-stem',
    name: 'STEM Education',
    slug: 'stem-education',
    description: 'Thiết kế bài học, mô hình chế tạo và phương pháp giáo dục',
    parentId: null,
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-software',
    name: 'Software',
    slug: 'software',
    description: 'Lập trình ứng dụng, web và công cụ phân tích',
    parentId: null,
    displayOrder: 3,
    isActive: true,
  },
];

export async function getCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, CATEGORIES_PATH), limit(250));
    const snap = await getDocs(q);

    if (!snap.empty) {
      return sortByOrderAndName(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Category[]
      );
    }

    return DEFAULT_CATEGORIES;
  } catch (error) {
    console.warn('Error fetching categories from Firestore, using defaults:', error);
    return DEFAULT_CATEGORIES;
  }
}

export async function saveCategory(
  categoryData: Omit<Category, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!categoryData.id;
  const catRef = isUpdate
    ? doc(db, CATEGORIES_PATH, categoryData.id!)
    : doc(collection(db, CATEGORIES_PATH));

  // Check unique slug
  try {
    const qSlug = query(collection(db, CATEGORIES_PATH), where('slug', '==', categoryData.slug));
    const slugSnap = await getDocs(qSlug);
    if (!slugSnap.empty) {
      const match = slugSnap.docs.find((d) => d.id !== catRef.id);
      if (match) {
        throw new Error(`Slug danh mục "${categoryData.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
      }
    }
  } catch (err: any) {
    if (err.message && err.message.includes('Slug danh mục')) throw err;
  }

  const payload: Record<string, any> = {
    name: categoryData.name,
    slug: categoryData.slug,
    description: categoryData.description || '',
    parentId: categoryData.parentId || null,
    coverImage: categoryData.coverImage || '',
    displayOrder: Number(categoryData.displayOrder) || 1,
    isActive: categoryData.isActive !== false,
    updatedAt: serverTimestamp(),
  };

  if (!isUpdate) {
    payload.createdAt = serverTimestamp();
  }

  try {
    await setDoc(catRef, stripUndefinedDeep(payload), { merge: true });
    return catRef.id;
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${CATEGORIES_PATH}/${catRef.id}`
    );
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  // Check if any project is assigned to this category
  try {
    const q1 = query(collection(db, PROJECTS_PATH), where('categoryId', '==', categoryId));
    const snap1 = await getDocs(q1);
    if (!snap1.empty) {
      throw new Error(
        `Không thể xóa: Có ${snap1.size} dự án đang thuộc danh mục này. Vui lòng chuyển các dự án sang danh mục khác trước khi xóa.`
      );
    }

    // Check if any subcategory has this as parentId
    const q2 = query(collection(db, CATEGORIES_PATH), where('parentId', '==', categoryId));
    const snap2 = await getDocs(q2);
    if (!snap2.empty) {
      throw new Error(
        `Không thể xóa: Danh mục này đang chứa ${snap2.size} danh mục con. Vui lòng xóa hoặc di chuyển các danh mục con trước.`
      );
    }

    const catRef = doc(db, CATEGORIES_PATH, categoryId);
    await deleteDoc(catRef);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Không thể xóa:')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.DELETE, `${CATEGORIES_PATH}/${categoryId}`);
  }
}

// ============================================================================
// DYNAMIC TAGS
// ============================================================================
export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-arduino', name: 'Arduino', slug: 'arduino' },
  { id: 'tag-esp32', name: 'ESP32', slug: 'esp32' },
  { id: 'tag-cpp', name: 'C / C++', slug: 'c-plus-plus' },
  { id: 'tag-iot', name: 'IoT', slug: 'iot' },
  { id: 'tag-stem', name: 'STEM', slug: 'stem' },
  { id: 'tag-python', name: 'Python', slug: 'python' },
  { id: 'tag-sensors', name: 'Sensor', slug: 'sensor' },
  { id: 'tag-relay', name: 'Relay', slug: 'relay' },
  { id: 'tag-pbl', name: 'Project-based learning', slug: 'pbl' },
];

export async function getTags(): Promise<Tag[]> {
  try {
    const snap = await getDocs(collection(db, TAGS_PATH));
    if (!snap.empty) {
      return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Tag[];
    }
    return DEFAULT_TAGS;
  } catch (error) {
    console.warn('Error fetching tags from Firestore:', error);
    return DEFAULT_TAGS;
  }
}

export async function saveTag(tagData: Omit<Tag, 'id'> & { id?: string }): Promise<string> {
  const isUpdate = !!tagData.id;
  const tagRef = isUpdate ? doc(db, TAGS_PATH, tagData.id!) : doc(collection(db, TAGS_PATH));

  const payload: Record<string, any> = {
    name: tagData.name,
    slug: tagData.slug,
  };

  try {
    await setDoc(tagRef, payload, { merge: true });
    return tagRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${TAGS_PATH}/${tagRef.id}`);
  }
}

export async function deleteTag(tagId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, TAGS_PATH, tagId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${TAGS_PATH}/${tagId}`);
  }
}

// ============================================================================
// CUSTOM FIELD DEFINITIONS
// ============================================================================
export const DEFAULT_CUSTOM_FIELDS: CustomFieldDef[] = [
  {
    id: 'cf-hardware',
    label: 'Phần cứng chính (Microcontroller)',
    key: 'microcontroller',
    type: 'text',
    defaultValue: 'Arduino / ESP32',
    required: false,
    displayOnPublic: true,
    displayOrder: 1,
  },
  {
    id: 'cf-protocol',
    label: 'Giao thức truyền thông (Protocol)',
    key: 'communicationProtocol',
    type: 'text',
    defaultValue: 'I2C / Wi-Fi',
    required: false,
    displayOnPublic: true,
    displayOrder: 2,
  },
  {
    id: 'cf-dev-time',
    label: 'Thời gian phát triển (Duration)',
    key: 'developmentTime',
    type: 'text',
    defaultValue: '2 tuần',
    required: false,
    displayOnPublic: true,
    displayOrder: 3,
  },
  {
    id: 'cf-difficulty',
    label: 'Độ phức tạp (Difficulty)',
    key: 'difficulty',
    type: 'select',
    options: ['Cơ bản', 'Trung bình', 'Nâng cao', 'Chuyên sâu'],
    defaultValue: 'Trung bình',
    required: false,
    displayOnPublic: true,
    displayOrder: 4,
  },
];

export async function getCustomFieldDefs(): Promise<CustomFieldDef[]> {
  try {
    const q = query(collection(db, CUSTOM_FIELDS_PATH), limit(200));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as CustomFieldDef[];
      return [...list].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    }
    return DEFAULT_CUSTOM_FIELDS;
  } catch (error) {
    console.warn('Error fetching custom fields, using defaults:', error);
    return DEFAULT_CUSTOM_FIELDS;
  }
}

export async function saveCustomFieldDef(
  fieldData: Omit<CustomFieldDef, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!fieldData.id;
  const fieldRef = isUpdate
    ? doc(db, CUSTOM_FIELDS_PATH, fieldData.id!)
    : doc(collection(db, CUSTOM_FIELDS_PATH));

  const payload: Record<string, any> = {
    label: fieldData.label,
    key: fieldData.key,
    type: fieldData.type,
    defaultValue: fieldData.defaultValue || '',
    options: fieldData.options || [],
    required: Boolean(fieldData.required),
    displayOnPublic: fieldData.displayOnPublic !== false,
    displayOrder: Number(fieldData.displayOrder) || 1,
  };

  try {
    await setDoc(fieldRef, stripUndefinedDeep(payload), { merge: true });
    return fieldRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${CUSTOM_FIELDS_PATH}/${fieldRef.id}`);
  }
}

export async function deleteCustomFieldDef(fieldId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, CUSTOM_FIELDS_PATH, fieldId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${CUSTOM_FIELDS_PATH}/${fieldId}`);
  }
}

// ============================================================================
// PAGE BUILDER SECTIONS
// ============================================================================
export const DEFAULT_PAGE_SECTIONS: PageSection[] = [
  { id: 'sec-hero', type: 'hero', isVisible: true, order: 1 },
  { id: 'sec-ticker', type: 'ticker', isVisible: true, order: 2 },
  { id: 'sec-projects', type: 'projects', title: 'Một vài dự án.', subtitle: 'Những sản phẩm nhỏ từ quá trình học tập, thực hành và thử nghiệm với phần cứng.', isVisible: true, order: 3 },
  { id: 'sec-about', type: 'about', title: 'Không chỉ học cách dùng công nghệ.', isVisible: true, order: 4 },
  { id: 'sec-skills', type: 'skills', title: 'Công cụ & kỹ năng.', isVisible: true, order: 5 },
  { id: 'sec-contact', type: 'contact', title: 'Cùng làm điều gì đó thú vị.', isVisible: true, order: 6 },
];

export async function getPageSections(): Promise<PageSection[]> {
  try {
    const q = query(collection(db, PAGE_SECTIONS_PATH), limit(100));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as PageSection[];
      return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return DEFAULT_PAGE_SECTIONS;
  } catch (error) {
    console.warn('Error fetching page sections:', error);
    return DEFAULT_PAGE_SECTIONS;
  }
}

export async function savePageSections(sections: PageSection[]): Promise<void> {
  try {
    const existingSnap = await getDocs(query(collection(db, PAGE_SECTIONS_PATH), limit(100)));
    const nextIds = new Set(sections.map((s, idx) => s.id || `sec-${idx + 1}`));
    const batch = writeBatch(db);

    existingSnap.docs.forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });

    sections.forEach((sec, idx) => {
      const secId = sec.id || `sec-${idx + 1}`;
      const secRef = doc(db, PAGE_SECTIONS_PATH, secId);
      batch.set(
        secRef,
        stripUndefinedDeep({
          ...sec,
          id: secId,
          order: idx + 1,
        })
      );
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PAGE_SECTIONS_PATH);
  }
}

// ============================================================================
// MEDIA REFERENCES CATALOG
// ============================================================================
export async function getMediaReferences(): Promise<MediaReference[]> {
  try {
    const snap = await getDocs(collection(db, MEDIA_REFS_PATH));
    if (!snap.empty) {
      return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as MediaReference[];
    }
    return [];
  } catch (error) {
    console.warn('Error fetching media references:', error);
    return [];
  }
}

export async function saveMediaReference(
  mediaData: Omit<MediaReference, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!mediaData.id;
  const ref = isUpdate
    ? doc(db, MEDIA_REFS_PATH, mediaData.id!)
    : doc(collection(db, MEDIA_REFS_PATH));

  const payload: Record<string, any> = {
    title: mediaData.title,
    originalUrl: mediaData.originalUrl,
    parsedUrl: mediaData.parsedUrl,
    previewUrl: mediaData.previewUrl || mediaData.parsedUrl,
    type: mediaData.type,
    fileId: mediaData.fileId || '',
    aspectRatio: mediaData.aspectRatio || '',
    mimeType: mediaData.mimeType || '',
    createdAt: mediaData.createdAt || new Date().toISOString(),
  };

  try {
    await setDoc(ref, stripUndefinedDeep(payload), { merge: true });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${MEDIA_REFS_PATH}/${ref.id}`);
  }
}

export async function deleteMediaReference(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, MEDIA_REFS_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${MEDIA_REFS_PATH}/${id}`);
  }
}

// ============================================================================
// PROJECTS CRUD
// ============================================================================
export async function getPublishedProjects(): Promise<Project[]> {
  try {
    const q = query(
      collection(db, PROJECTS_PATH),
      where('status', '==', 'published'),
      limit(250)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return sortByOrderAndName(
        snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Project[]
      );
    }

    return DEFAULT_PROJECTS.filter((p) => p.status === 'published');
  } catch (error) {
    console.warn('Error fetching published projects, fallback to defaults:', error);
    return DEFAULT_PROJECTS.filter((p) => p.status === 'published');
  }
}

export async function getAllProjectsAdmin(): Promise<Project[]> {
  try {
    const q = query(collection(db, PROJECTS_PATH), limit(250));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return sortByOrderAndName(
        snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Project[]
      );
    }

    return DEFAULT_PROJECTS;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PROJECTS_PATH);
  }
}

export async function getProjectBySlug(
  slug: string,
  isAdmin: boolean = false
): Promise<Project | null> {
  try {
    const q = isAdmin
      ? query(collection(db, PROJECTS_PATH), where('slug', '==', slug))
      : query(
          collection(db, PROJECTS_PATH),
          where('status', '==', 'published'),
          where('slug', '==', slug)
        );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const docSnap = snapshot.docs[0];
      const project = {
        id: docSnap.id,
        ...docSnap.data(),
      } as Project;

      if (project.status !== 'published' && !isAdmin) {
        return null;
      }

      return project;
    }

    const defaultFound = DEFAULT_PROJECTS.find((p) => p.slug === slug);
    if (defaultFound) {
      if (defaultFound.status !== 'published' && !isAdmin) {
        return null;
      }
      return defaultFound;
    }

    return null;
  } catch (error) {
    console.warn('Error fetching project by slug:', error);
    const defaultFound = DEFAULT_PROJECTS.find((p) => p.slug === slug);
    return defaultFound || null;
  }
}

export async function saveProject(
  projectData: Omit<Project, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!projectData.id;
  const projectRef = isUpdate
    ? doc(db, PROJECTS_PATH, projectData.id!)
    : doc(collection(db, PROJECTS_PATH));

  // Build clean payload without undefined
  const cleanData: Record<string, any> = {
    title: projectData.title,
    slug: projectData.slug,
    category: projectData.category || 'Engineering',
    year: String(projectData.year || new Date().getFullYear()),
    summary: projectData.summary || '',
    technologies: projectData.technologies || [],
    featured: Boolean(projectData.featured),
    status: projectData.status || 'draft',
    displayOrder: Number(projectData.displayOrder) || 1,
    updatedAt: serverTimestamp(),
  };

  if (projectData.categoryId) cleanData.categoryId = projectData.categoryId;
  if (projectData.subcategoryId) cleanData.subcategoryId = projectData.subcategoryId;
  if (projectData.tags) cleanData.tags = projectData.tags;
  if (projectData.contentType) cleanData.contentType = projectData.contentType;
  if (projectData.coverImageUrl) cleanData.coverImageUrl = projectData.coverImageUrl;
  if (projectData.coverImageOriginalUrl) cleanData.coverImageOriginalUrl = projectData.coverImageOriginalUrl;
  if (projectData.galleryUrls && projectData.galleryUrls.length > 0) {
    cleanData.galleryUrls = projectData.galleryUrls;
  }
  if (projectData.content) cleanData.content = projectData.content;
  if (projectData.blocks && projectData.blocks.length > 0) {
    cleanData.blocks = stripUndefinedDeep(projectData.blocks);
  }
  if (projectData.customFields) {
    const cleanedCustom = stripUndefinedDeep(projectData.customFields);
    if (Object.keys(cleanedCustom).length > 0) cleanData.customFields = cleanedCustom;
  }
  if (projectData.seo) {
    const cleanedSeo = stripUndefinedDeep(projectData.seo);
    if (Object.keys(cleanedSeo).length > 0) cleanData.seo = cleanedSeo;
  }
  if (projectData.githubUrl) cleanData.githubUrl = projectData.githubUrl;
  if (projectData.videoUrl) cleanData.videoUrl = projectData.videoUrl;
  if (projectData.artType) cleanData.artType = projectData.artType;

  if (!isUpdate) {
    cleanData.createdAt = serverTimestamp();
  }

  try {
    await setDoc(projectRef, stripUndefinedDeep(cleanData), { merge: true });
    return projectRef.id;
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${PROJECTS_PATH}/${projectRef.id}`
    );
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  try {
    const projectRef = doc(db, PROJECTS_PATH, projectId);
    await deleteDoc(projectRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PROJECTS_PATH}/${projectId}`);
  }
}

// ============================================================================
// GENERAL COMPETENCY SHOWCASE: FOLDERS, ITEMS & CONTENT TYPES
// ============================================================================

function serializeShowcaseFolderPayload(
  folderData: Omit<ShowcaseFolder, 'id'> & { id?: string },
  isUpdate: boolean
): Record<string, any> {
  const orderNum = Number(folderData.displayOrder);
  const payload: Record<string, any> = {
    name: folderData.name.trim(),
    slug: folderData.slug.trim(),
    description: (folderData.description || '').trim(),
    icon: folderData.icon || 'folder',
    parentId: folderData.parentId ? folderData.parentId : null,
    displayOrder: Number.isFinite(orderNum) && orderNum > 0 ? orderNum : 1,
    isPublic: folderData.isPublic !== false,
    updatedAt: serverTimestamp(),
  };
  if (!isUpdate) {
    payload.createdAt = serverTimestamp();
  }
  return stripUndefinedDeep(payload);
}

function serializeShowcaseItemPayload(
  item: Omit<ShowcaseItem, 'id'> & { id?: string },
  isUpdate: boolean
): Record<string, any> {
  const orderNum = Number(item.displayOrder);
  const payload: Record<string, any> = {
    folderId: item.folderId,
    type: item.type || 'project',
    title: item.title.trim(),
    slug: item.slug.trim(),
    summary: (item.summary || '').trim(),
    status: item.status || 'draft',
    isVisible: item.isVisible !== false,
    displayOrder: Number.isFinite(orderNum) && orderNum > 0 ? orderNum : 1,
    updatedAt: serverTimestamp(),
  };

  if (item.coverImageUrl) payload.coverImageUrl = item.coverImageUrl;
  if (item.coverImageOriginalUrl) payload.coverImageOriginalUrl = item.coverImageOriginalUrl;
  if (item.galleryUrls && item.galleryUrls.length > 0) payload.galleryUrls = item.galleryUrls;
  if (item.documentUrl) payload.documentUrl = item.documentUrl;
  if (item.documentOriginalUrl) payload.documentOriginalUrl = item.documentOriginalUrl;
  if (item.year) payload.year = String(item.year);
  if (item.timePeriod) payload.timePeriod = item.timePeriod;
  if (item.role) payload.role = item.role;
  if (item.technologies && item.technologies.length > 0) payload.technologies = item.technologies;
  if (item.tags && item.tags.length > 0) payload.tags = item.tags;
  if (item.githubUrl) payload.githubUrl = item.githubUrl;
  if (item.demoUrl) payload.demoUrl = item.demoUrl;
  if (item.videoUrl) payload.videoUrl = item.videoUrl;
  if (item.featured !== undefined) payload.featured = Boolean(item.featured);
  if (item.artType) payload.artType = item.artType;
  if (item.issuer) payload.issuer = item.issuer;
  if (item.issueDate) payload.issueDate = item.issueDate;
  if (item.credentialId) payload.credentialId = item.credentialId;
  if (item.verifyUrl) payload.verifyUrl = item.verifyUrl;
  if (item.organization) payload.organization = item.organization;
  if (item.result) payload.result = item.result;
  if (item.externalUrl) payload.externalUrl = item.externalUrl;
  if (item.customData && item.customData.length > 0) {
    payload.customData = stripUndefinedDeep(item.customData);
  }
  if (item.customFields) {
    const cleanedCustom = stripUndefinedDeep(item.customFields);
    if (Object.keys(cleanedCustom).length > 0) {
      payload.customFields = cleanedCustom;
    }
  }
  if (item.content) payload.content = item.content;
  if (item.blocks && item.blocks.length > 0) {
    payload.blocks = stripUndefinedDeep(item.blocks);
  }
  if (item.seo) {
    const cleanedSeo = stripUndefinedDeep(item.seo);
    if (Object.keys(cleanedSeo).length > 0) {
      payload.seo = cleanedSeo;
    }
  }
  if (item.legacyProjectId) payload.legacyProjectId = item.legacyProjectId;

  if (!isUpdate) {
    payload.createdAt = serverTimestamp();
  }
  return stripUndefinedDeep(payload);
}

export async function getContentTypes(isAdmin: boolean = false): Promise<ContentTypeDef[]> {
  try {
    const q = isAdmin
      ? query(collection(db, CONTENT_TYPES_PATH), limit(100))
      : query(collection(db, CONTENT_TYPES_PATH), where('isActive', '==', true), limit(100));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const fromDb = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as ContentTypeDef[];
      return sortByOrderAndName(fromDb);
    }
    return BUILT_IN_CONTENT_TYPES;
  } catch (error) {
    console.warn('Could not read contentTypes from Firestore, using built-in defaults:', error);
    return BUILT_IN_CONTENT_TYPES;
  }
}

export async function saveContentType(
  ctData: Omit<ContentTypeDef, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!ctData.id;
  const ctRef = isUpdate
    ? doc(db, CONTENT_TYPES_PATH, ctData.id!)
    : doc(collection(db, CONTENT_TYPES_PATH));

  const payload: Record<string, any> = {
    key: ctData.key.trim(),
    name: ctData.name.trim(),
    singularLabel: ctData.singularLabel.trim(),
    description: (ctData.description || '').trim(),
    icon: ctData.icon || 'layers',
    isBuiltIn: Boolean(ctData.isBuiltIn),
    isActive: ctData.isActive !== false,
    displayOrder: Number(ctData.displayOrder) || 10,
    fieldsSchema: ctData.fieldsSchema || [],
    updatedAt: serverTimestamp(),
  };
  if (!isUpdate) {
    payload.createdAt = serverTimestamp();
  }

  try {
    await setDoc(ctRef, stripUndefinedDeep(payload), { merge: true });
    return ctRef.id;
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${CONTENT_TYPES_PATH}/${ctRef.id}`
    );
  }
}

export async function deleteContentType(typeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, CONTENT_TYPES_PATH, typeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${CONTENT_TYPES_PATH}/${typeId}`);
  }
}

export async function getPublicShowcaseData(): Promise<{
  folders: ShowcaseFolder[];
  items: ShowcaseItem[];
  isVirtualLegacyFallback: boolean;
}> {
  try {
    const folderSnap = await getDocs(
      query(collection(db, SHOWCASE_FOLDERS_PATH), where('isPublic', '==', true), limit(200))
    );

    if (!folderSnap.empty) {
      const folders = sortByOrderAndName(
        folderSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseFolder[]
      );

      // Query showcaseItems per public folder so every list query satisfies
      // Firestore Rules' parent folder visibility check (`folderId == folder.id`).
      const itemResults = await Promise.allSettled(
        folders.map((folder) =>
          getDocs(
            query(
              collection(db, SHOWCASE_ITEMS_PATH),
              where('folderId', '==', folder.id),
              where('status', '==', 'published'),
              where('isVisible', '==', true),
              limit(200)
            )
          )
        )
      );

      const seenIds = new Set<string>();
      const rawItems: ShowcaseItem[] = [];
      for (const res of itemResults) {
        if (res.status === 'fulfilled') {
          for (const d of res.value.docs) {
            if (!seenIds.has(d.id)) {
              seenIds.add(d.id);
              rawItems.push({ id: d.id, ...d.data() } as ShowcaseItem);
            }
          }
        }
      }

      const items = sortByOrderAndName(rawItems);
      return { folders, items, isVirtualLegacyFallback: false };
    }

    // Non-destructive transition: fallback to legacy projects + categories if showcase is not yet populated
    const [legacyProjects, legacyCategories] = await Promise.all([
      getPublishedProjects(),
      getCategories(),
    ]);
    const virtual = buildVirtualShowcaseFromLegacy(legacyProjects, legacyCategories);
    return {
      folders: sortByOrderAndName(virtual.folders),
      items: sortByOrderAndName(virtual.items),
      isVirtualLegacyFallback: true,
    };
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('Error loading public showcase data, using virtual fallback:', error);
    }
    const [legacyProjects, legacyCategories] = await Promise.all([
      getPublishedProjects(),
      getCategories(),
    ]);
    const virtual = buildVirtualShowcaseFromLegacy(legacyProjects, legacyCategories);
    return {
      folders: sortByOrderAndName(virtual.folders),
      items: sortByOrderAndName(virtual.items),
      isVirtualLegacyFallback: true,
    };
  }
}

export async function getAllShowcaseDataAdmin(): Promise<{
  folders: ShowcaseFolder[];
  items: ShowcaseItem[];
  legacyProjects: Project[];
  legacyCategories: Category[];
  unmigratedCount: number;
  hasFirestoreShowcase: boolean;
}> {
  try {
    const [folderSnap, itemSnap, projSnap, catSnap] = await Promise.all([
      getDocs(query(collection(db, SHOWCASE_FOLDERS_PATH), limit(250))),
      getDocs(query(collection(db, SHOWCASE_ITEMS_PATH), limit(250))),
      getDocs(query(collection(db, PROJECTS_PATH), limit(250))),
      getDocs(query(collection(db, CATEGORIES_PATH), limit(250))),
    ]);

    const folders = sortByOrderAndName(
      folderSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseFolder[]
    );
    const items = sortByOrderAndName(
      itemSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseItem[]
    );

    const legacyProjects = !projSnap.empty
      ? sortByOrderAndName(projSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Project[])
      : DEFAULT_PROJECTS;
    const legacyCategories = !catSnap.empty
      ? sortByOrderAndName(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[])
      : DEFAULT_CATEGORIES;

    const plan = planSafeMigration({
      existingFolders: folders,
      existingItems: items,
      legacyProjects,
      legacyCategories,
    });

    const hasFirestoreShowcase = !folderSnap.empty || !itemSnap.empty;

    return {
      folders,
      items,
      legacyProjects,
      legacyCategories,
      unmigratedCount: plan.itemsToCreate.length,
      hasFirestoreShowcase,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, SHOWCASE_FOLDERS_PATH);
  }
}

export async function saveShowcaseFolder(
  folderData: Omit<ShowcaseFolder, 'id'> & { id?: string },
  allFolders?: ShowcaseFolder[]
): Promise<string> {
  const isUpdate = !!folderData.id;
  const folderRef = isUpdate
    ? doc(db, SHOWCASE_FOLDERS_PATH, folderData.id!)
    : doc(collection(db, SHOWCASE_FOLDERS_PATH));

  if (isUpdate && allFolders && wouldCreateFolderCycle(folderRef.id, folderData.parentId, allFolders)) {
    throw new Error('Không thể di chuyển thư mục vào chính nó hoặc thư mục con của nó.');
  }

  // Unique slug check
  try {
    const qSlug = query(collection(db, SHOWCASE_FOLDERS_PATH), where('slug', '==', folderData.slug.trim()));
    const slugSnap = await getDocs(qSlug);
    if (!slugSnap.empty) {
      const clash = slugSnap.docs.find((d) => d.id !== folderRef.id);
      if (clash) {
        throw new Error(`Slug thư mục "${folderData.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
      }
    }
  } catch (err: any) {
    if (err.message && err.message.includes('Slug thư mục')) throw err;
  }

  const payload = serializeShowcaseFolderPayload(folderData, isUpdate);

  try {
    await setDoc(folderRef, payload, { merge: true });
    return folderRef.id;
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${SHOWCASE_FOLDERS_PATH}/${folderRef.id}`
    );
  }
}

export async function batchReorderShowcaseFolders(
  updates: Array<{ id: string; displayOrder: number; parentId?: string | null }>
): Promise<void> {
  if (updates.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const u of updates) {
      const ref = doc(db, SHOWCASE_FOLDERS_PATH, u.id);
      const patch: Record<string, any> = {
        displayOrder: u.displayOrder,
        updatedAt: serverTimestamp(),
      };
      if (u.parentId !== undefined) {
        patch.parentId = u.parentId;
      }
      batch.set(ref, patch, { merge: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SHOWCASE_FOLDERS_PATH);
  }
}

export async function deleteShowcaseFolder(
  folderId: string,
  moveTargetFolderId?: string
): Promise<void> {
  try {
    const [childSnap, itemSnap] = await Promise.all([
      getDocs(query(collection(db, SHOWCASE_FOLDERS_PATH), where('parentId', '==', folderId))),
      getDocs(query(collection(db, SHOWCASE_ITEMS_PATH), where('folderId', '==', folderId))),
    ]);

    if (!childSnap.empty) {
      throw new Error(
        `Không thể xóa: Thư mục này đang chứa ${childSnap.size} thư mục con. Vui lòng di chuyển hoặc xóa thư mục con trước.`
      );
    }

    if (!itemSnap.empty) {
      if (!moveTargetFolderId || moveTargetFolderId === folderId) {
        throw new Error(
          `Không thể xóa: Thư mục này đang chứa ${itemSnap.size} mục nội dung. Vui lòng chọn thư mục đích để di chuyển.`
        );
      }
      const batch = writeBatch(db);
      itemSnap.docs.forEach((itemDoc) => {
        batch.set(
          doc(db, SHOWCASE_ITEMS_PATH, itemDoc.id),
          { folderId: moveTargetFolderId, updatedAt: serverTimestamp() },
          { merge: true }
        );
      });
      batch.delete(doc(db, SHOWCASE_FOLDERS_PATH, folderId));
      await batch.commit();
      return;
    }

    await deleteDoc(doc(db, SHOWCASE_FOLDERS_PATH, folderId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Không thể xóa:')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.DELETE, `${SHOWCASE_FOLDERS_PATH}/${folderId}`);
  }
}

export async function saveShowcaseItem(
  itemData: Omit<ShowcaseItem, 'id'> & { id?: string }
): Promise<string> {
  const isUpdate = !!itemData.id;
  const itemRef = isUpdate
    ? doc(db, SHOWCASE_ITEMS_PATH, itemData.id!)
    : doc(collection(db, SHOWCASE_ITEMS_PATH));

  // Unique slug check
  try {
    const qSlug = query(collection(db, SHOWCASE_ITEMS_PATH), where('slug', '==', itemData.slug.trim()));
    const slugSnap = await getDocs(qSlug);
    if (!slugSnap.empty) {
      const clash = slugSnap.docs.find((d) => d.id !== itemRef.id);
      if (clash) {
        throw new Error(`Slug nội dung "${itemData.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
      }
    }
  } catch (err: any) {
    if (err.message && err.message.includes('Slug nội dung')) throw err;
  }

  const payload = serializeShowcaseItemPayload(itemData, isUpdate);

  try {
    await setDoc(itemRef, payload, { merge: true });
    return itemRef.id;
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `${SHOWCASE_ITEMS_PATH}/${itemRef.id}`
    );
  }
}

export async function duplicateShowcaseItem(
  source: ShowcaseItem,
  existingItems: ShowcaseItem[]
): Promise<string> {
  const baseSlug = `${source.slug}-copy`;
  let candidateSlug = baseSlug;
  let suffix = 2;
  const slugs = new Set(existingItems.map((i) => i.slug));
  while (slugs.has(candidateSlug)) {
    candidateSlug = `${baseSlug}-${suffix++}`;
  }

  const siblingOrders = existingItems
    .filter((i) => i.folderId === source.folderId)
    .map((i) => i.displayOrder || 0);
  const nextOrder = (siblingOrders.length > 0 ? Math.max(...siblingOrders) : 0) + 1;

  const { id: _ignoredId, legacyProjectId: _ignoredLegacy, createdAt: _c, updatedAt: _u, ...rest } = source;
  return saveShowcaseItem({
    ...rest,
    title: `${source.title} (Bản sao)`,
    slug: candidateSlug,
    status: 'draft',
    isVisible: false,
    displayOrder: nextOrder,
  });
}

export async function batchReorderShowcaseItems(
  updates: Array<{ id: string; displayOrder: number; folderId?: string }>
): Promise<void> {
  if (updates.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const u of updates) {
      const ref = doc(db, SHOWCASE_ITEMS_PATH, u.id);
      const patch: Record<string, any> = {
        displayOrder: u.displayOrder,
        updatedAt: serverTimestamp(),
      };
      if (u.folderId) {
        patch.folderId = u.folderId;
      }
      batch.set(ref, patch, { merge: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SHOWCASE_ITEMS_PATH);
  }
}

export async function deleteShowcaseItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, SHOWCASE_ITEMS_PATH, itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${SHOWCASE_ITEMS_PATH}/${itemId}`);
  }
}

export async function getShowcaseItemBySlug(
  slug: string,
  isAdmin: boolean = false
): Promise<{ item: ShowcaseItem; folders: ShowcaseFolder[] } | null> {
  try {
    const publicShowcase = isAdmin
      ? await getDocs(query(collection(db, SHOWCASE_FOLDERS_PATH), limit(250))).then((s) =>
          sortByOrderAndName(s.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseFolder[])
        )
      : await getDocs(
          query(collection(db, SHOWCASE_FOLDERS_PATH), where('isPublic', '==', true), limit(250))
        ).then((s) =>
          sortByOrderAndName(s.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseFolder[])
        );

    if (isAdmin) {
      const itemSnap = await getDocs(
        query(collection(db, SHOWCASE_ITEMS_PATH), where('slug', '==', slug), limit(5))
      );
      if (!itemSnap.empty) {
        const docSnap = itemSnap.docs[0];
        const item = { id: docSnap.id, ...docSnap.data() } as ShowcaseItem;
        return { item, folders: publicShowcase };
      }
    } else if (publicShowcase.length > 0) {
      // Query per public folder so list query satisfies parent folder visibility rule
      const results = await Promise.allSettled(
        publicShowcase.map((folder) =>
          getDocs(
            query(
              collection(db, SHOWCASE_ITEMS_PATH),
              where('folderId', '==', folder.id),
              where('slug', '==', slug),
              where('status', '==', 'published'),
              where('isVisible', '==', true),
              limit(1)
            )
          )
        )
      );

      for (const res of results) {
        if (res.status === 'fulfilled' && !res.value.empty) {
          const docSnap = res.value.docs[0];
          const item = { id: docSnap.id, ...docSnap.data() } as ShowcaseItem;
          if (isItemPubliclyVisible(item, publicShowcase)) {
            return { item, folders: publicShowcase };
          }
          return null;
        }
      }
    }

    // Legacy fallback if item is still only in `projects` collection
    const legacyProj = await getProjectBySlug(slug, isAdmin);
    if (legacyProj) {
      const legacyCats = await getCategories().catch(() => DEFAULT_CATEGORIES);
      const foldersToUse = publicShowcase.length > 0 ? publicShowcase : DEFAULT_SHOWCASE_FOLDERS;
      const folderId = resolveLegacyProjectFolderId(legacyProj, foldersToUse, legacyCats);
      const converted = legacyProjectToShowcaseItem(legacyProj, folderId);
      return { item: converted, folders: foldersToUse };
    }

    return null;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('Error loading showcase item by slug, trying legacy fallback:', error);
    }
    const legacyProj = await getProjectBySlug(slug, isAdmin);
    if (!legacyProj) return null;
    const legacyCats = await getCategories().catch(() => DEFAULT_CATEGORIES);
    const folderId = resolveLegacyProjectFolderId(legacyProj, DEFAULT_SHOWCASE_FOLDERS, legacyCats);
    return {
      item: legacyProjectToShowcaseItem(legacyProj, folderId),
      folders: DEFAULT_SHOWCASE_FOLDERS,
    };
  }
}

/**
 * Non-destructive, idempotent migration from legacy `projects` & `categories`
 * into `showcaseFolders`, `showcaseItems`, and `contentTypes`.
 * NEVER deletes or overwrites `projects`, `categories`, or `siteContent`.
 */
export async function migrateLegacyToShowcase(): Promise<{
  foldersCreated: number;
  itemsCreated: number;
  alreadyMigrated: number;
}> {
  try {
    const [folderSnap, itemSnap, projSnap, catSnap, ctSnap] = await Promise.all([
      getDocs(query(collection(db, SHOWCASE_FOLDERS_PATH), limit(250))),
      getDocs(query(collection(db, SHOWCASE_ITEMS_PATH), limit(250))),
      getDocs(query(collection(db, PROJECTS_PATH), limit(250))),
      getDocs(query(collection(db, CATEGORIES_PATH), limit(250))),
      getDocs(query(collection(db, CONTENT_TYPES_PATH), limit(100))),
    ]);

    const existingFolders = folderSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseFolder[];
    const existingItems = itemSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ShowcaseItem[];
    const legacyProjects = !projSnap.empty
      ? (projSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Project[])
      : DEFAULT_PROJECTS;
    const legacyCategories = !catSnap.empty
      ? (catSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[])
      : DEFAULT_CATEGORIES;

    const plan = planSafeMigration({
      existingFolders,
      existingItems,
      legacyProjects,
      legacyCategories,
    });

    const ops: Array<{ ref: any; data: Record<string, any> }> = [];

    for (const folder of plan.foldersToCreate) {
      ops.push({
        ref: doc(db, SHOWCASE_FOLDERS_PATH, folder.id),
        data: serializeShowcaseFolderPayload(folder, false),
      });
    }

    for (const item of plan.itemsToCreate) {
      ops.push({
        ref: doc(db, SHOWCASE_ITEMS_PATH, item.id),
        data: serializeShowcaseItemPayload(item, false),
      });
    }

    if (ctSnap.empty) {
      for (const ct of BUILT_IN_CONTENT_TYPES) {
        ops.push({
          ref: doc(db, CONTENT_TYPES_PATH, ct.id),
          data: {
            key: ct.key,
            name: ct.name,
            singularLabel: ct.singularLabel,
            description: ct.description || '',
            icon: ct.icon || 'layers',
            isBuiltIn: ct.isBuiltIn,
            isActive: ct.isActive,
            displayOrder: ct.displayOrder,
            fieldsSchema: ct.fieldsSchema || [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
    }

    // Commit in safe chunks of 400
    for (let i = 0; i < ops.length; i += 400) {
      const batch = writeBatch(db);
      for (const op of ops.slice(i, i + 400)) {
        batch.set(op.ref, op.data, { merge: true });
      }
      await batch.commit();
    }

    return {
      foldersCreated: plan.foldersToCreate.length,
      itemsCreated: plan.itemsToCreate.length,
      alreadyMigrated: plan.alreadyMigratedCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SHOWCASE_FOLDERS_PATH);
  }
}

// ============================================================================
// EXPORT & IMPORT BACKUP (ADMIN ONLY)
// ============================================================================
export interface PortfolioBackupData {
  version: string;
  exportedAt: string;
  siteContent: SiteContent | null;
  projects: Project[];
  categories: Category[];
  tags: Tag[];
  customFields: CustomFieldDef[];
  pageSections: PageSection[];
  mediaReferences: MediaReference[];
  showcaseFolders?: ShowcaseFolder[];
  showcaseItems?: ShowcaseItem[];
  contentTypes?: ContentTypeDef[];
}

export async function exportPortfolioJson(): Promise<string> {
  const [
    siteContent,
    projects,
    categories,
    tags,
    customFields,
    pageSections,
    mediaReferences,
    showcaseData,
    contentTypes,
  ] = await Promise.all([
    getSiteContent(),
    getAllProjectsAdmin(),
    getCategories(),
    getTags(),
    getCustomFieldDefs(),
    getPageSections(),
    getMediaReferences(),
    getAllShowcaseDataAdmin(),
    getContentTypes(true),
  ]);

  const backup: PortfolioBackupData = {
    version: '3.0',
    exportedAt: new Date().toISOString(),
    siteContent,
    projects: projects || [],
    categories: categories || [],
    tags: tags || [],
    customFields: customFields || [],
    pageSections: pageSections || [],
    mediaReferences: mediaReferences || [],
    showcaseFolders: showcaseData.folders || [],
    showcaseItems: showcaseData.items || [],
    contentTypes: contentTypes || [],
  };

  return JSON.stringify(backup, null, 2);
}

export async function importPortfolioJson(jsonStr: string): Promise<{ success: boolean; message: string }> {
  try {
    const data: PortfolioBackupData = JSON.parse(jsonStr);

    if (!data.projects && !data.siteContent && !data.showcaseItems && !data.showcaseFolders) {
      throw new Error('Định dạng file sao lưu không hợp lệ.');
    }

    const batch = writeBatch(db);

    if (data.siteContent) {
      const siteRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
      batch.set(siteRef, {
        ...data.siteContent,
        updatedAt: new Date().toISOString(),
      });
    }

    if (data.categories && Array.isArray(data.categories)) {
      for (const cat of data.categories) {
        const catRef = doc(db, CATEGORIES_PATH, cat.id || `cat-${cat.slug}`);
        batch.set(catRef, {
          name: cat.name,
          slug: cat.slug,
          description: cat.description || '',
          parentId: cat.parentId || null,
          coverImage: cat.coverImage || '',
          displayOrder: Number(cat.displayOrder) || 1,
          isActive: cat.isActive !== false,
          updatedAt: serverTimestamp(),
        });
      }
    }

    if (data.tags && Array.isArray(data.tags)) {
      for (const t of data.tags) {
        const tRef = doc(db, TAGS_PATH, t.id || `tag-${t.slug}`);
        batch.set(tRef, {
          name: t.name,
          slug: t.slug,
        });
      }
    }

    if (data.customFields && Array.isArray(data.customFields)) {
      for (const cf of data.customFields) {
        const cfRef = doc(db, CUSTOM_FIELDS_PATH, cf.id || `cf-${cf.key}`);
        batch.set(cfRef, {
          label: cf.label,
          key: cf.key,
          type: cf.type,
          defaultValue: cf.defaultValue || '',
          options: cf.options || [],
          required: Boolean(cf.required),
          displayOnPublic: cf.displayOnPublic !== false,
          displayOrder: Number(cf.displayOrder) || 1,
        });
      }
    }

    if (data.projects && Array.isArray(data.projects)) {
      for (const proj of data.projects) {
        const projRef = doc(db, PROJECTS_PATH, proj.id || `proj-${proj.slug}`);
        const pData: Record<string, any> = {
          title: proj.title,
          slug: proj.slug,
          category: proj.category || 'Engineering',
          year: String(proj.year || new Date().getFullYear()),
          summary: proj.summary || '',
          technologies: proj.technologies || [],
          status: proj.status || 'draft',
          featured: Boolean(proj.featured),
          displayOrder: Number(proj.displayOrder) || 1,
          updatedAt: serverTimestamp(),
        };
        if (proj.categoryId) pData.categoryId = proj.categoryId;
        if (proj.subcategoryId) pData.subcategoryId = proj.subcategoryId;
        if (proj.tags) pData.tags = proj.tags;
        if (proj.coverImageUrl) pData.coverImageUrl = proj.coverImageUrl;
        if (proj.galleryUrls) pData.galleryUrls = proj.galleryUrls;
        if (proj.content) pData.content = proj.content;
        if (proj.blocks) pData.blocks = proj.blocks;
        if (proj.customFields) pData.customFields = proj.customFields;
        if (proj.seo) pData.seo = proj.seo;
        if (proj.githubUrl) pData.githubUrl = proj.githubUrl;
        if (proj.videoUrl) pData.videoUrl = proj.videoUrl;
        if (proj.artType) pData.artType = proj.artType;

        batch.set(projRef, stripUndefinedDeep(pData), { merge: true });
      }
    }

    if (data.showcaseFolders && Array.isArray(data.showcaseFolders)) {
      for (const fld of data.showcaseFolders) {
        const fldRef = doc(db, SHOWCASE_FOLDERS_PATH, fld.id || `fld-${fld.slug}`);
        batch.set(fldRef, serializeShowcaseFolderPayload(fld, false), { merge: true });
      }
    }

    if (data.showcaseItems && Array.isArray(data.showcaseItems)) {
      for (const item of data.showcaseItems) {
        const itemRef = doc(db, SHOWCASE_ITEMS_PATH, item.id || `item-${item.slug}`);
        batch.set(itemRef, serializeShowcaseItemPayload(item, false), { merge: true });
      }
    }

    if (data.contentTypes && Array.isArray(data.contentTypes)) {
      for (const ct of data.contentTypes) {
        const ctRef = doc(db, CONTENT_TYPES_PATH, ct.id || `ct-${ct.key}`);
        batch.set(
          ctRef,
          {
            key: ct.key,
            name: ct.name,
            singularLabel: ct.singularLabel,
            description: ct.description || '',
            icon: ct.icon || 'layers',
            isBuiltIn: Boolean(ct.isBuiltIn),
            isActive: ct.isActive !== false,
            displayOrder: Number(ct.displayOrder) || 1,
            fieldsSchema: ct.fieldsSchema || [],
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    }

    await batch.commit();
    return {
      success: true,
      message: `Khôi phục thành công: ${data.showcaseFolders?.length || 0} thư mục, ${data.showcaseItems?.length || 0} mục trưng bày, ${data.projects?.length || 0} dự án gốc.`,
    };
  } catch (error: any) {
    if (import.meta.env.DEV) {
      console.error('Import backup failed:', error);
    }
    const rawMsg = error instanceof Error ? error.message : '';
    const safeMsg =
      rawMsg === 'Định dạng file sao lưu không hợp lệ.'
        ? rawMsg
        : 'Không thể nhập dữ liệu JSON. Vui lòng kiểm tra định dạng file và quyền quản trị.';
    return {
      success: false,
      message: safeMsg,
    };
  }
}

// Initial seed (non-destructive starter setup for empty databases)
export async function seedInitialFirestoreData(): Promise<void> {
  try {
    const batch = writeBatch(db);

    const siteContentRef = doc(db, SITE_CONTENT_PATH, MAIN_DOC_ID);
    batch.set(siteContentRef, {
      ...DEFAULT_SITE_CONTENT,
      updatedAt: new Date().toISOString(),
    });

    for (const cat of DEFAULT_CATEGORIES) {
      const catRef = doc(db, CATEGORIES_PATH, cat.id);
      batch.set(catRef, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        parentId: cat.parentId || null,
        displayOrder: cat.displayOrder,
        isActive: cat.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const tag of DEFAULT_TAGS) {
      const tagRef = doc(db, TAGS_PATH, tag.id);
      batch.set(tagRef, {
        name: tag.name,
        slug: tag.slug,
      });
    }

    for (const cf of DEFAULT_CUSTOM_FIELDS) {
      const cfRef = doc(db, CUSTOM_FIELDS_PATH, cf.id);
      batch.set(cfRef, {
        label: cf.label,
        key: cf.key,
        type: cf.type,
        defaultValue: cf.defaultValue || '',
        options: cf.options || [],
        required: cf.required,
        displayOnPublic: cf.displayOnPublic,
        displayOrder: cf.displayOrder,
      });
    }

    for (const sec of DEFAULT_PAGE_SECTIONS) {
      const secRef = doc(db, PAGE_SECTIONS_PATH, sec.id);
      batch.set(secRef, sec);
    }

    for (const proj of DEFAULT_PROJECTS) {
      const projRef = doc(db, PROJECTS_PATH, proj.id);
      batch.set(projRef, {
        title: proj.title,
        slug: proj.slug,
        category: proj.category,
        categoryId:
          proj.id === 'project-001'
            ? 'cat-embedded'
            : proj.id === 'project-002'
            ? 'cat-iot'
            : 'cat-stem',
        year: proj.year,
        summary: proj.summary,
        technologies: proj.technologies,
        tags: proj.technologies.map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, '-')),
        status: proj.status,
        featured: proj.featured || false,
        displayOrder: proj.displayOrder,
        artType: proj.artType || 'image',
        content: proj.content || '',
        githubUrl: proj.githubUrl || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    await migrateLegacyToShowcase();
  } catch (error) {
    console.warn('Note: Initial seed requires Admin permissions, skipping automatic seed:', error);
  }
}

