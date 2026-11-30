// Keep editorial drafts outside this file. Only explicitly published,
// reviewed records that pass the checks below reach the generated website.
export const submissions = [];

export const topics = ['quran', 'hadith', 'seerah', 'dua', 'fiqh', 'articles'];

const hasText = value => typeof value === 'string' && value.trim().length > 0;
const isSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const isSource = source => {
  if (!hasText(source?.label)) return false;
  try {
    const url = new URL(source.url);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

export function isPublished(record) {
  return record?.status === 'published'
    && Number.isInteger(record.revision)
    && record.revision > 0
    && record.review?.status === 'approved'
    && record.review.revision === record.revision
    && hasText(record.review.name)
    && hasText(record.review.qualification)
    && isDate(record.review.date);
}

export function isEvidence(record) {
  if (!isPublished(record) || !isSlug(record.id) || !hasText(record.arabic)
      || !hasText(record.bangla) || !hasText(record.translator)
      || !hasText(record.translationRights) || !isSource(record.source)) return false;

  if (record.kind === 'verse') {
    return Number.isInteger(record.surah) && record.surah >= 1 && record.surah <= 114
      && Number.isInteger(record.ayah) && record.ayah >= 1;
  }

  return record.kind === 'hadith'
    && ['collection', 'chapter', 'number', 'edition', 'grade', 'grader']
      .every(field => hasText(record[field]));
}

export function getPublicContent(records = submissions) {
  const counts = new Map();
  for (const record of records) {
    counts.set(record?.id, (counts.get(record?.id) ?? 0) + 1);
  }
  const evidence = new Map(records
    .filter(record => isEvidence(record) && counts.get(record.id) === 1)
    .map(record => [record.id, record]));
  const articles = records.filter(record => isPublished(record)
    && record.kind === 'article'
    && isSlug(record.id)
    && counts.get(record.id) === 1
    && topics.includes(record.topic)
    && ['title', 'summary', 'intro', 'practice', 'author'].every(field => hasText(record[field]))
    && isDate(record.date)
    && record.date >= record.review.date
    && Array.isArray(record.sources) && record.sources.length > 0 && record.sources.every(isSource)
    && Array.isArray(record.evidenceIds) && record.evidenceIds.every(id => evidence.has(id))
    && (!record.duaId || (evidence.has(record.duaId) && evidence.get(record.duaId).isDua === true)));

  return { evidence, articles: articles.sort((first, second) => second.date.localeCompare(first.date)) };
}

export function getDailyEvidence(evidence, kind, date) {
  return [...evidence.values()]
    .filter(record => record.kind === kind && isDate(record.dailyDate)
      && record.dailyDate === date && record.dailyDate >= record.review.date)
    .sort((first, second) => first.id.localeCompare(second.id))[0];
}
