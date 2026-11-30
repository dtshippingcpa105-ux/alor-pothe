import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getDailyEvidence, getPublicContent, isEvidence } from './reviewed-content.mjs';

const source = { label: 'Synthetic test source', url: 'https://example.com/reference' };
const review = { status: 'approved', revision: 1, name: 'Test editor', qualification: 'Fixture', date: '2026-11-28' };
const record = { id: 'example-verse', kind: 'verse', status: 'published', revision: 1, review,
  arabic: 'fixture', bangla: 'fixture', translator: 'Test translator', translationRights: 'Fixture',
  source, surah: 1, ayah: 1, dailyDate: '2026-12-01'
};
const article = { id: 'example-article', kind: 'article', status: 'published', revision: 1, review,
  topic: 'quran', title: 'Fixture', summary: 'Fixture', intro: 'Fixture', practice: 'Fixture',
  author: 'Test author', date: '2026-11-30', sources: [source], evidenceIds: [record.id]
};

test('drafts, pending reviews and reviews for a different revision never qualify', () => {
  assert.equal(isEvidence({ ...record, status: 'draft' }), false);
  assert.equal(isEvidence({ ...record, status: 'approved' }), false);
  assert.equal(isEvidence({ ...record, review: { ...review, status: 'pending' } }), false);
  assert.equal(isEvidence({ ...record, revision: 2 }), false);
  assert.equal(isEvidence({ ...record, review: { ...review, date: '2026-02-31' } }), false);
  assert.equal(isEvidence(record), true);
});

test('evidence requires attribution and a source link', () => {
  assert.equal(isEvidence({ ...record, translationRights: '' }), false);
  assert.equal(isEvidence({ ...record, source: { ...source, url: 'javascript:void(0)' } }), false);
  const hadith = { ...record, kind: 'hadith', collection: 'Fixture', chapter: 'Fixture',
    number: '1', edition: 'Fixture', grade: 'Fixture', grader: 'Fixture' };
  assert.equal(isEvidence(hadith), true);
  assert.equal(isEvidence({ ...hadith, edition: '' }), false);
});

test('articles require published evidence and duplicate IDs fail closed', () => {
  assert.equal(getPublicContent([article]).articles.length, 0);
  assert.equal(getPublicContent([article, { ...record, status: 'draft' }]).articles.length, 0);
  assert.equal(getPublicContent([article, record, { ...record, status: 'draft' }]).articles.length, 0);
  assert.equal(getPublicContent([article, record]).articles.length, 1);
});

test('the daily card takes only a reviewed entry for its exact scheduled date', () => {
  const { evidence } = getPublicContent([record, { ...record, id: 'other', dailyDate: '2026-11-27' }]);
  assert.equal(getDailyEvidence(evidence, 'verse', '2026-12-01'), record);
  assert.equal(getDailyEvidence(evidence, 'hadith', '2026-12-01'), undefined);
  assert.equal(getDailyEvidence(evidence, 'verse', '2026-11-27'), undefined);
});
