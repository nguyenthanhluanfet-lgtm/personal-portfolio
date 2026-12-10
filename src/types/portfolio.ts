export interface RelatedLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface HeroContent {
  displayName?: string;
  roleTitle?: string;
  eyebrow: string;
  headlineFirst: string;
  headlineSecond: string;
  description: string;
  primaryLinkText: string;
  primaryLinkHref?: string;
  secondaryLinkText: string;
  secondaryLinkHref?: string;
  monogram: string;
  portraitImageUrl?: string;
  portraitImageOriginalUrl?: string;
  portraitLabel: string;
  heroBackgroundUrl?: string;
  heroBackgroundOriginalUrl?: string;
  githubUrl?: string;
  cvUrl?: string;
  relatedLinks?: RelatedLinkItem[];
  pinnedItemIds?: string[];
  sideNoteLeft: string;
  sideNoteRight: string;
  tickerItems: string[];
}

export interface AboutTimelineItem {
  id: string;
  period: string;
  title: string;
  organization?: string;
  description?: string;
}

export interface AboutDetailItem {
  id: string;
  label: string;
  value: string;
}

export interface AboutContent {
  sectionTitle: string;
  lead: string;
  copy: string;
  paragraphs?: string[];
  aboutImageUrl?: string;
  aboutImageOriginalUrl?: string;
  aboutImageCaption?: string;
  careerDirection?: string;
  timeline?: AboutTimelineItem[];
  customDetails?: AboutDetailItem[];
  education: string;
  focus: string;
  approach: string;
}

export interface SkillItem {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  displayOrder: number;
}

export interface SkillCategory {
  id?: string;
  title: string;
  description?: string;
  displayOrder?: number;
  skills: string[];
  skillItems?: SkillItem[];
}

export interface ContactContent {
  sectionTitle: string;
  contactMessage?: string;
  email: string;
  availabilityText?: string;
  locationText?: string;
  phoneOptional?: string;
  showEmail?: boolean;
  showSocialLinks?: boolean;
  showAvailability?: boolean;
  showLocation?: boolean;
}

export interface SocialLinkEntry {
  id: string;
  platform?: string;
  label: string;
  url: string;
  icon?: string;
  isVisible?: boolean;
  order?: number;
}

export interface SocialLinks {
  githubUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  customLinks?: SocialLinkEntry[];
}

export interface FooterNavigationLink {
  id: string;
  label: string;
  url: string;
  isVisible?: boolean;
}

export interface FooterNavigationGroup {
  id: string;
  title: string;
  isVisible?: boolean;
  order?: number;
  links: FooterNavigationLink[];
}

export interface FooterContent {
  brandName?: string;
  copyright: string;
  tagline: string;
  backToTopText: string;
  footerLinks?: RelatedLinkItem[];
  navigationGroups?: FooterNavigationGroup[];
  socialLinksOverride?: SocialLinkEntry[];
  showBrand?: boolean;
  showTagline?: boolean;
  showLinks?: boolean;
  showSocialLinks?: boolean;
  showBackToTop?: boolean;
  layoutColumns?: '1' | '2' | '3';
}

export interface SiteContent {
  hero: HeroContent;
  about: AboutContent;
  education: string;
  skills: {
    sectionTitle?: string;
    sectionDescription?: string;
    categories: SkillCategory[];
  };
  contacts: ContactContent;
  socialLinks: SocialLinks;
  footer: FooterContent;
  updatedAt?: string;
}

// ============================================================================
// DYNAMIC CATEGORIES & TAGS
// ============================================================================
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
  coverImage?: string;
  displayOrder: number;
  isActive: boolean;
  projectCount?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  projectCount?: number;
  createdAt?: any;
}

// ============================================================================
// CONTENT BLOCK BUILDER (17 BLOCK TYPES)
// ============================================================================
export interface BaseContentBlock {
  id: string;
  type: string;
}

export interface HeadingBlock extends BaseContentBlock {
  type: 'heading';
  level: 'h2' | 'h3';
  text: string;
}

export interface RichTextBlock extends BaseContentBlock {
  type: 'rich-text';
  text: string;
}

export interface MarkdownBlock extends BaseContentBlock {
  type: 'markdown';
  content: string;
}

export interface SingleImageBlock extends BaseContentBlock {
  type: 'image';
  url: string;
  originalUrl?: string;
  alt?: string;
  caption?: string;
  alignment?: 'left' | 'center' | 'right' | 'full';
  width?: 'small' | 'medium' | 'large' | 'full';
  aspectRatio?: string;
  isGoogleDrive?: boolean;
}

export interface GalleryImageItem {
  url: string;
  originalUrl?: string;
  caption?: string;
  alt?: string;
}

export interface ImageGalleryBlock extends BaseContentBlock {
  type: 'gallery';
  images: GalleryImageItem[];
  layout?: 'grid' | 'strip' | 'masonry';
  columns?: 2 | 3 | 4;
}

export interface TwoColumnBlock extends BaseContentBlock {
  type: 'two-column';
  leftTitle?: string;
  leftContent: string;
  rightTitle?: string;
  rightContent: string;
}

export interface ImageTextBlock extends BaseContentBlock {
  type: 'image-text';
  imageUrl: string;
  originalUrl?: string;
  imagePosition: 'left' | 'right';
  title?: string;
  text: string;
  caption?: string;
}

export interface VideoBlock extends BaseContentBlock {
  type: 'video';
  url: string;
  originalUrl?: string;
  provider: 'youtube' | 'vimeo' | 'drive' | 'custom';
  caption?: string;
}

export interface CodeBlock extends BaseContentBlock {
  type: 'code';
  language: string;
  code: string;
  caption?: string;
  enableCopy?: boolean;
}

export interface SpecItem {
  label: string;
  value: string;
}

export interface TechnicalSpecsBlock extends BaseContentBlock {
  type: 'specs';
  title?: string;
  items: SpecItem[];
}

export interface DataTableBlock extends BaseContentBlock {
  type: 'table';
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface TimelineStepItem {
  stepNumber?: string;
  title: string;
  description: string;
  timeBadge?: string;
}

export interface TimelineBlock extends BaseContentBlock {
  type: 'timeline';
  title?: string;
  steps: TimelineStepItem[];
}

export interface QuoteBlock extends BaseContentBlock {
  type: 'quote';
  quote: string;
  author?: string;
  source?: string;
}

export interface CalloutBlock extends BaseContentBlock {
  type: 'callout';
  calloutType: 'info' | 'tip' | 'warning' | 'note';
  title?: string;
  text: string;
}

export interface DocumentBlock extends BaseContentBlock {
  type: 'document';
  title: string;
  description?: string;
  fileUrl: string;
  fileType?: string;
  fileSize?: string;
}

export interface LinkItem {
  label: string;
  url: string;
  isExternal?: boolean;
  isPrimary?: boolean;
}

export interface ExternalLinksBlock extends BaseContentBlock {
  type: 'links';
  title?: string;
  links: LinkItem[];
}

export interface CustomFieldBlock extends BaseContentBlock {
  type: 'custom-field';
  fieldKey: string;
  label: string;
  value: any;
}

export type ContentBlock =
  | HeadingBlock
  | RichTextBlock
  | MarkdownBlock
  | SingleImageBlock
  | ImageGalleryBlock
  | TwoColumnBlock
  | ImageTextBlock
  | VideoBlock
  | CodeBlock
  | TechnicalSpecsBlock
  | DataTableBlock
  | TimelineBlock
  | QuoteBlock
  | CalloutBlock
  | DocumentBlock
  | ExternalLinksBlock
  | CustomFieldBlock;

// ============================================================================
// CUSTOM FIELD DEFINITIONS
// ============================================================================
export type CustomFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'url'
  | 'date'
  | 'boolean'
  | 'select'
  | 'multi-select';

export interface CustomFieldDef {
  id: string;
  label: string;
  key: string;
  type: CustomFieldType;
  defaultValue?: any;
  options?: string[]; // for select and multi-select
  required: boolean;
  displayOnPublic: boolean;
  displayOrder: number;
}

// ============================================================================
// PAGE BUILDER SECTIONS
// ============================================================================
export type PageSectionType =
  | 'hero'
  | 'ticker'
  | 'about'
  | 'projects'
  | 'category-showcase'
  | 'skills'
  | 'gallery'
  | 'custom-text'
  | 'timeline'
  | 'education'
  | 'contact';

export interface PageSection {
  id: string;
  type: PageSectionType;
  title?: string;
  subtitle?: string;
  content?: string;
  customData?: any;
  isVisible: boolean;
  order: number;
}

// ============================================================================
// MEDIA MANAGER REFERENCES
// ============================================================================
export type MediaSourceType =
  | 'direct'
  | 'google-drive'
  | 'github'
  | 'external'
  | 'video'
  | 'document';

export interface MediaReference {
  id: string;
  title: string;
  originalUrl: string;
  parsedUrl: string;
  previewUrl?: string;
  type: MediaSourceType;
  fileId?: string;
  aspectRatio?: string;
  mimeType?: string;
  createdAt: string;
}

// ============================================================================
// PROJECT
// ============================================================================
export type ProjectContentType =
  | 'standard'
  | 'tutorial'
  | 'documentation'
  | 'research'
  | 'stem';

export type ProjectStatus = 'draft' | 'published' | 'archived';

export interface ProjectSEO {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string; // legacy category string or primary category name
  categoryId?: string; // dynamic category link
  subcategoryId?: string;
  year: string;
  summary: string;
  coverImageUrl?: string;
  coverImageOriginalUrl?: string;
  galleryUrls?: string[];
  content?: string; // legacy markdown string (always preserved!)
  blocks?: ContentBlock[]; // modern block builder array
  technologies: string[]; // tags
  tags?: string[]; // dynamic tag slugs
  contentType?: ProjectContentType;
  githubUrl?: string;
  videoUrl?: string;
  featured?: boolean;
  status: ProjectStatus;
  displayOrder: number;
  customFields?: Record<string, any>;
  seo?: ProjectSEO;
  artType?: 'control-panel' | 'circuit' | 'learning-board' | 'image';
  createdAt?: any;
  updatedAt?: any;
}

export interface AdminUser {
  uid: string;
  email: string;
  role: string;
  createdAt: string;
}

// ============================================================================
// GENERAL COMPETENCY SHOWCASE SYSTEM (FOLDERS + MULTI-TYPE ITEMS)
// ============================================================================
export type ShowcaseFolderIcon =
  | 'folder'
  | 'layers'
  | 'cpu'
  | 'bot'
  | 'eye'
  | 'book'
  | 'code'
  | 'award'
  | 'certificate'
  | 'trophy'
  | 'flask'
  | 'compass'
  | 'star';

export interface ShowcaseFolder {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: ShowcaseFolderIcon;
  parentId: string | null;
  displayOrder: number;
  isPublic: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export type ShowcaseItemType =
  | 'project'
  | 'certificate'
  | 'achievement'
  | 'activity'
  | 'custom'
  | (string & {});

export interface CustomKeyValueField {
  label: string;
  value: string;
}

export interface ShowcaseItem {
  id: string;
  folderId: string;
  type: ShowcaseItemType;
  title: string;
  slug: string;
  summary: string;
  status: ProjectStatus; // 'draft' | 'published' | 'archived'
  isVisible: boolean;
  displayOrder: number;

  // Media & Documents
  coverImageUrl?: string;
  coverImageOriginalUrl?: string;
  galleryUrls?: string[];
  documentUrl?: string;
  documentOriginalUrl?: string;

  // Common timeline / attribution
  year?: string;
  timePeriod?: string;
  role?: string;

  // Project specific
  technologies?: string[];
  tags?: string[];
  githubUrl?: string;
  demoUrl?: string;
  videoUrl?: string;
  featured?: boolean;
  artType?: 'control-panel' | 'circuit' | 'learning-board' | 'image';

  // Certificate specific
  issuer?: string;
  issueDate?: string;
  credentialId?: string;
  verifyUrl?: string;

  // Achievement & Activity specific
  organization?: string;
  result?: string;

  // Custom / Extensible links & fields
  externalUrl?: string;
  customData?: CustomKeyValueField[];
  customFields?: Record<string, any>;

  // Rich content & SEO
  content?: string;
  blocks?: ContentBlock[];
  seo?: ProjectSEO;

  // Migration tracking (backwards compatibility)
  legacyProjectId?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface ContentTypeFieldSchema {
  key: string;
  label: string;
  inputType: 'text' | 'textarea' | 'url' | 'date' | 'tags';
  placeholder?: string;
  required?: boolean;
}

export interface ContentTypeDef {
  id: string;
  key: ShowcaseItemType;
  name: string;
  singularLabel: string;
  description?: string;
  icon?: ShowcaseFolderIcon;
  isBuiltIn: boolean;
  isActive: boolean;
  displayOrder: number;
  fieldsSchema?: ContentTypeFieldSchema[];
  createdAt?: any;
  updatedAt?: any;
}

