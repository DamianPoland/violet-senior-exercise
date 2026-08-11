/**
 * Insight categories supported by audio/video analysis providers.
 */
export type InsightCategory = 
  | 'topic' 
  | 'phrase' 
  | 'person' 
  | 'place' 
  | 'object' 
  | 'sentiment';

/**
 * Raw individual item received from a provider.
 * Fields `label` and `confidence` are optional to handle partial or incomplete payload items.
 */
export interface RawInsightItem {
  id?: string;
  category: InsightCategory;
  label?: string;
  confidence?: number;
  segmentId?: string;
  timestampStart?: number;
  timestampEnd?: number;
}

/**
 * Incoming payload batch from an asynchronous provider.
 * `processedAt` is critical for handling delays, re-processing, and out-of-order events.
 */
export interface RawProviderPayload {
  providerId: string;
  modelVersion: string;
  processedAt: string; // ISO 8601 Date string, e.g. '2026-08-11T10:00:00Z'
  items: RawInsightItem[];
}

/**
 * Provenance metadata associated with a normalized insight.
 */
export interface InsightProvenance {
  sourceProviderId: string;
  modelVersion: string;
  segmentIds: string[];
  firstObservedAt: string;
}

/**
 * Normalized and sanitized insight entity ready for consuming APIs and product UI.
 */
export interface NormalizedInsight {
  id: string;
  category: InsightCategory;
  label: string;
  confidence: number;
  provenance: InsightProvenance;
}

/**
 * Stable output record serving as the target contract for the normalization feature.
 */
export interface StableInsightRecord {
  insights: NormalizedInsight[];
  processedCount: number;
  lastUpdated: string;
}