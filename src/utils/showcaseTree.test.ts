import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminFolderTree,
  buildPublicShowcaseTree,
  buildVirtualShowcaseFromLegacy,
  getDescendantFolderIds,
  getFolderBreadcrumb,
  isItemPubliclyVisible,
  planSafeMigration,
  wouldCreateFolderCycle,
} from './showcaseTree';
import { Category, Project, ShowcaseFolder, ShowcaseItem } from '../types/portfolio';

const sampleFolders: ShowcaseFolder[] = [
  {
    id: 'root-proj',
    name: 'Dự án cá nhân',
    slug: 'du-an-ca-nhan',
    parentId: null,
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'sub-iot',
    name: 'Embedded & IoT',
    slug: 'embedded-iot',
    parentId: 'root-proj',
    displayOrder: 1,
    isPublic: true,
  },
  {
    id: 'sub-empty',
    name: 'Empty Folder',
    slug: 'empty-folder',
    parentId: 'root-proj',
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'root-certs',
    name: 'Thành tích & chứng nhận',
    slug: 'thanh-tich',
    parentId: null,
    displayOrder: 2,
    isPublic: true,
  },
  {
    id: 'sub-private',
    name: 'Private Certs',
    slug: 'private-certs',
    parentId: 'root-certs',
    displayOrder: 1,
    isPublic: false,
  },
];

const sampleItems: ShowcaseItem[] = [
  {
    id: 'item-1',
    folderId: 'sub-iot',
    type: 'project',
    title: 'ESP32 Controller',
    slug: 'esp32-controller',
    summary: 'IoT controller',
    status: 'published',
    isVisible: true,
    displayOrder: 1,
  },
  {
    id: 'item-2',
    folderId: 'sub-iot',
    type: 'project',
    title: 'Draft Project',
    slug: 'draft-project',
    summary: 'Hidden draft',
    status: 'draft',
    isVisible: true,
    displayOrder: 2,
  },
  {
    id: 'item-3',
    folderId: 'sub-private',
    type: 'certificate',
    title: 'Hidden Cert',
    slug: 'hidden-cert',
    summary: 'Inside private folder',
    status: 'published',
    isVisible: true,
    displayOrder: 1,
  },
];

test('wouldCreateFolderCycle detects self and descendant loops', () => {
  assert.equal(wouldCreateFolderCycle('root-proj', 'root-proj', sampleFolders), true);
  assert.equal(wouldCreateFolderCycle('root-proj', 'sub-iot', sampleFolders), true);
  assert.equal(wouldCreateFolderCycle('sub-iot', 'root-certs', sampleFolders), false);
  assert.equal(wouldCreateFolderCycle('sub-iot', null, sampleFolders), false);
});

test('getFolderBreadcrumb builds ordered trail from root to leaf', () => {
  const crumb = getFolderBreadcrumb('sub-iot', sampleFolders);
  assert.deepEqual(
    crumb.map((f) => f.id),
    ['root-proj', 'sub-iot']
  );
});

test('getDescendantFolderIds gathers folder and all children', () => {
  const ids = getDescendantFolderIds('root-proj', sampleFolders);
  assert.equal(ids.includes('root-proj'), true);
  assert.equal(ids.includes('sub-iot'), true);
  assert.equal(ids.includes('sub-empty'), true);
  assert.equal(ids.includes('root-certs'), false);
});

test('buildPublicShowcaseTree hides empty folders, private folders, and draft/hidden items', () => {
  const publicTree = buildPublicShowcaseTree(sampleFolders, sampleItems);

  // Only root-proj has a visible published item; root-certs only has a private subfolder
  assert.equal(publicTree.length, 1);
  assert.equal(publicTree[0].folder.id, 'root-proj');
  assert.equal(publicTree[0].totalItemCount, 1);

  // sub-empty should be omitted; sub-iot should only have item-1
  assert.equal(publicTree[0].children.length, 1);
  assert.equal(publicTree[0].children[0].folder.id, 'sub-iot');
  assert.deepEqual(
    publicTree[0].children[0].directItems.map((i) => i.id),
    ['item-1']
  );

  assert.equal(isItemPubliclyVisible(sampleItems[0], sampleFolders), true);
  assert.equal(isItemPubliclyVisible(sampleItems[1], sampleFolders), false);
  assert.equal(isItemPubliclyVisible(sampleItems[2], sampleFolders), false);
});

test('buildAdminFolderTree retains all folders including empty & private ones', () => {
  const adminTree = buildAdminFolderTree(sampleFolders, sampleItems);
  assert.equal(adminTree.length, 2);
  assert.equal(adminTree[0].totalItemCount, 2);
  assert.equal(adminTree[0].children.length, 2);
});

test('planSafeMigration is non-destructive and idempotent', () => {
  const legacyCategories: Category[] = [
    {
      id: 'cat-custom',
      name: 'Custom Electronics',
      slug: 'custom-electronics',
      parentId: null,
      displayOrder: 1,
      isActive: true,
    },
  ];
  const legacyProjects: Project[] = [
    {
      id: 'project-001',
      title: 'Temp Monitor',
      slug: 'temp-monitor',
      category: 'Embedded Systems',
      categoryId: 'cat-custom',
      year: '2026',
      summary: 'Arduino DHT11',
      technologies: ['Arduino', 'C++'],
      status: 'published',
      displayOrder: 1,
      githubUrl: 'https://github.com/example/repo',
    },
  ];

  // Virtual preview maps legacy project cleanly
  const virtual = buildVirtualShowcaseFromLegacy(legacyProjects, legacyCategories);
  assert.equal(virtual.items.length, 1);
  assert.equal(virtual.items[0].folderId, 'cat-custom');
  assert.equal(virtual.items[0].githubUrl, 'https://github.com/example/repo');

  // First migration run plans starter folders + custom category + 1 item
  const plan1 = planSafeMigration({
    existingFolders: [],
    existingItems: [],
    legacyProjects,
    legacyCategories,
  });
  assert.equal(plan1.itemsToCreate.length, 1);
  assert.equal(plan1.itemsToCreate[0].legacyProjectId, 'project-001');
  assert.equal(plan1.foldersToCreate.some((f) => f.id === 'cat-custom'), true);

  // Second migration run after commit sees 0 items to create (idempotent)
  const plan2 = planSafeMigration({
    existingFolders: plan1.foldersToCreate,
    existingItems: plan1.itemsToCreate,
    legacyProjects,
    legacyCategories,
  });
  assert.equal(plan2.itemsToCreate.length, 0);
  assert.equal(plan2.foldersToCreate.length, 0);
  assert.equal(plan2.alreadyMigratedCount, 1);
});
