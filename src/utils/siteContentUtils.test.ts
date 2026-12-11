import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSectionPatchPayload,
  hasSiteSectionChanges,
  mergeSiteContentWithDefaults,
  stripUndefinedDeep,
} from './siteContentUtils.ts';

test('mergeSiteContentWithDefaults preserves legacy string skills and paragraphs seamlessly', () => {
  const merged = mergeSiteContentWithDefaults({
    hero: {
      eyebrow: 'Custom Eyebrow',
      headlineFirst: 'A',
      headlineSecond: 'B',
      description: 'Desc',
      primaryLinkText: 'Go',
      secondaryLinkText: 'About',
      monogram: 'L.',
      portraitLabel: 'Photo',
      sideNoteLeft: 'VN',
      sideNoteRight: 'Eng',
      tickerItems: ['01 Test'],
    },
    about: {
      sectionTitle: 'About',
      lead: 'Lead',
      copy: 'Paragraph one.\n\nParagraph two.',
      education: 'HUST',
      focus: 'IoT',
      approach: 'Build',
    },
    skills: {
      categories: [{ title: 'Embedded', skills: ['Arduino', 'ESP32'] }],
    },
  });

  assert.equal(merged.hero.displayName, 'NGUYỄN THÀNH LUÂN');
  assert.deepEqual(merged.about.paragraphs, ['Paragraph one.', 'Paragraph two.']);
  assert.equal(merged.skills.categories[0].skillItems?.length, 2);
  assert.equal(merged.skills.categories[0].skillItems?.[0].name, 'Arduino');
  assert.equal(merged.contacts.showEmail, true);
  assert.equal(merged.footer.showBackToTop, true);
});

test('buildSectionPatchPayload isolates updated fields per section without overwriting other pages', () => {
  const base = mergeSiteContentWithDefaults();
  base.hero.headlineFirst = 'Updated Headline';
  base.about.lead = 'Should NOT appear in home patch';
  base.skills.categories[0].title = 'Should NOT appear in home patch';

  const homePatch = buildSectionPatchPayload('home', base);
  assert.ok('hero' in homePatch);
  assert.ok('updatedAt' in homePatch);
  assert.equal('about' in homePatch, false);
  assert.equal('skills' in homePatch, false);
  assert.equal('contacts' in homePatch, false);
  assert.equal('footer' in homePatch, false);

  const footerPatch = buildSectionPatchPayload('footer', base);
  assert.ok('footer' in footerPatch);
  assert.equal('hero' in footerPatch, false);
  assert.equal('contacts' in footerPatch, false);
});

test('hasSiteSectionChanges detects edits accurately per section', () => {
  const saved = mergeSiteContentWithDefaults();
  const draft = mergeSiteContentWithDefaults();

  assert.equal(hasSiteSectionChanges('home', saved, draft), false);
  draft.hero.description = 'New description';
  assert.equal(hasSiteSectionChanges('home', saved, draft), true);
  assert.equal(hasSiteSectionChanges('about', saved, draft), false);
  assert.equal(hasSiteSectionChanges('footer', saved, draft), false);
});

test('stripUndefinedDeep removes nested undefined values and preserves non-plain class instances', () => {
  class MockServerTimestamp {
    readonly _methodName = 'serverTimestamp';
  }
  const sentinel = new MockServerTimestamp();
  const payload = {
    title: 'Test Post',
    seo: {
      metaTitle: undefined,
      metaDescription: undefined,
      ogImage: undefined,
    },
    blocks: [
      { id: 'b1', type: 'image', url: 'https://example.com/a.png', caption: undefined },
      undefined,
    ],
    updatedAt: sentinel,
  };

  const cleaned = stripUndefinedDeep(payload);
  assert.equal(cleaned.title, 'Test Post');
  assert.deepEqual(cleaned.seo, {});
  assert.equal(cleaned.blocks.length, 1);
  assert.equal('caption' in (cleaned.blocks[0] as Record<string, unknown>), false);
  assert.equal(cleaned.updatedAt, sentinel);
  assert.ok(cleaned.updatedAt instanceof MockServerTimestamp);
});
