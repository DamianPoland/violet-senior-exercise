import { 
  RawProviderPayload, 
  StableInsightRecord, 
  NormalizedInsight 
} from './types.js';

const DEFAULT_CONFIDENCE = 0.5;

/**
 * Normalizes asynchronous provider payloads into a stable insight record.
 * Handles duplicate entity resolution, missing confidence scores, and out-of-order payloads.
 */
export function normalizeInsights(
  payloads: RawProviderPayload[],
  minConfidenceThreshold = 0.3
): StableInsightRecord {
  const insightMap = new Map<string, NormalizedInsight>();

  // Ensure payloads are processed chronologically based on processedAt timestamp
  const sortedPayloads = [...payloads].sort(
    (a, b) => new Date(a.processedAt).getTime() - new Date(b.processedAt).getTime()
  );

  for (const payload of sortedPayloads) {
    for (const item of payload.items) {
      const rawLabel = item.label?.trim();
      
      // Reject partial data lacking a valid label
      if (!rawLabel) continue;

      const confidence = item.confidence ?? DEFAULT_CONFIDENCE;
      
      // Filter out low-confidence records
      if (confidence < minConfidenceThreshold) continue;

      const key = `${item.category.toLowerCase()}:${rawLabel.toLowerCase()}`;
      const existing = insightMap.get(key);
      const segmentIds = item.segmentId ? [item.segmentId] : [];

      if (!existing) {
        insightMap.set(key, {
          id: key,
          category: item.category,
          label: rawLabel,
          confidence,
          provenance: {
            sourceProviderId: payload.providerId,
            modelVersion: payload.modelVersion,
            segmentIds,
            firstObservedAt: payload.processedAt,
          },
        });
      } else {
        // Merge strategy: preserve highest confidence and consolidate segment IDs
        const updatedSegments = Array.from(
          new Set([...existing.provenance.segmentIds, ...segmentIds])
        );

        insightMap.set(key, {
          ...existing,
          confidence: Math.max(existing.confidence, confidence),
          provenance: {
            ...existing.provenance,
            modelVersion: payload.modelVersion, // Update to newer model version
            segmentIds: updatedSegments,
          },
        });
      }
    }
  }

  const resultInsights = Array.from(insightMap.values());

  return {
    insights: resultInsights,
    processedCount: resultInsights.length,
    lastUpdated: new Date().toISOString(),
  };
}