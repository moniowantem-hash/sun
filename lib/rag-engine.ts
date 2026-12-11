import { CATALOG_DOCUMENTS } from './solar-data';
import { CatalogDocument } from './types';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

// Bilingual keyword expansion so Arabic queries also retrieve English catalog specs accurately
const AR_EN_EXPANSIONS: Record<string, string[]> = {
  بطارية: ['battery', 'dod', 'lithium', 'gel', 'pylontech', 'ritar'],
  بطاريات: ['battery', 'dod', 'lithium', 'gel', 'pylontech', 'ritar'],
  ليثيوم: ['lithium', 'lifepo4', 'pylontech', 'dod', '90%', 'cycles'],
  جل: ['gel', 'ritar', '50%', 'dod', '11.8v'],
  تفريغ: ['dod', 'depth', 'discharge', '50%', '80%', '90%'],
  عاكس: ['inverter', 'growatt', 'deye', 'mppt', 'fault'],
  إنفرتر: ['inverter', 'growatt', 'deye', 'mppt', 'fault'],
  عطل: ['fault', 'code', '04', '07', 'overload', 'low'],
  كود: ['fault', 'code', '04', '07'],
  لوح: ['panel', 'longi', 'jinko', '550w', '580w', 'voc', 'tilt'],
  ألواح: ['panel', 'longi', 'jinko', '550w', '580w', 'voc', 'tilt'],
  ميل: ['tilt', 'azimuth', '30', '35', 'south'],
  طقس: ['weather', 'cloud', 'storm', 'forecast', 'rationalization'],
  غيوم: ['cloud', 'weather', 'forecast', 'irr'],
  صيانة: ['maintenance', 'clean', 'dust', 'filter', 'monthly'],
};

export interface RetrievedChunk {
  doc: CatalogDocument;
  score: number;
}

/**
 * Semantic cosine-like retrieval over CATALOG_DOCUMENTS (Section 2.7 RAG Architecture)
 */
export function retrieveCatalogContext(
  query: string,
  topK = 3
): RetrievedChunk[] {
  const rawTokens = tokenize(query);
  const expandedTokens = new Set<string>(rawTokens);

  for (const tok of rawTokens) {
    const mapped = AR_EN_EXPANSIONS[tok];
    if (mapped) {
      mapped.forEach((m) => expandedTokens.add(m));
    }
  }

  const queryVec = Array.from(expandedTokens);

  const scored = CATALOG_DOCUMENTS.map((doc) => {
    const docText = `${doc.title} ${doc.category} ${doc.supplier} ${doc.content}`;
    const docTokens = tokenize(docText);
    const docFreq = new Map<string, number>();
    for (const dt of docTokens) {
      docFreq.set(dt, (docFreq.get(dt) ?? 0) + 1);
    }

    let dot = 0;
    for (const q of queryVec) {
      const freq = docFreq.get(q) ?? 0;
      if (freq > 0) {
        dot += 1 + Math.log(freq);
      }
      // Substring partial match bonus (e.g., "04", "550w", "mppt")
      if (docText.toLowerCase().includes(q)) {
        dot += 0.6;
      }
    }

    const norm = Math.sqrt(Math.max(1, docTokens.length)) * Math.sqrt(Math.max(1, queryVec.length));
    const score = dot / norm;
    return { doc, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
