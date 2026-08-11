import { describe, it, expect } from 'vitest';
import { normalizeInsights } from './normalizer.js';
import { RawProviderPayload } from './types.js';

describe('normalizeInsights', () => {
  // Test 1: Happy Path - Normalizing valid input and merging duplicates
  it('normalizes valid payloads and merges duplicate topics across segments', () => {
    const payloads: RawProviderPayload[] = [{
      providerId: 'provider-1',
      modelVersion: 'v1.0',
      processedAt: '2026-08-11T10:00:00Z',
      items: [
        { category: 'topic', label: 'AI Policy', confidence: 0.9, segmentId: 'seg-1' },
        { category: 'topic', label: 'AI Policy', confidence: 0.85, segmentId: 'seg-2' }
      ]
    }];

    const result = normalizeInsights(payloads);

    expect(result.processedCount).toBe(1);
    expect(result.insights[0].confidence).toBe(0.9);
    expect(result.insights[0].provenance.segmentIds).toEqual(['seg-1', 'seg-2']);
  });

  // Test 2: Boundary Case 1 - Out-of-order payloads & delayed reprocessing
  it('resolves out-of-order payloads chronologically and updates model provenance', () => {
    const payloads: RawProviderPayload[] = [
      {
        providerId: 'provider-1',
        modelVersion: 'v2.0',
        processedAt: '2026-08-11T10:05:00Z', // Newer processing timestamp
        items: [{ category: 'person', label: 'Jane Doe', confidence: 0.95, segmentId: 'seg-2' }]
      },
      {
        providerId: 'provider-1',
        modelVersion: 'v1.0',
        processedAt: '2026-08-11T10:00:00Z', // Older processing timestamp arriving later
        items: [{ category: 'person', label: 'Jane Doe', confidence: 0.70, segmentId: 'seg-1' }]
      }
    ];

    const result = normalizeInsights(payloads);

    expect(result.insights).toHaveLength(1);
    expect(result.insights[0].provenance.modelVersion).toBe('v2.0');
    expect(result.insights[0].confidence).toBe(0.95);
    expect(result.insights[0].provenance.segmentIds).toContain('seg-1');
    expect(result.insights[0].provenance.segmentIds).toContain('seg-2');
  });

  // Test 3: Boundary Case 2 - Missing confidence values, blank labels, and low-confidence filtering
  it('applies default confidence score and filters out incomplete or low-confidence records', () => {
    const payloads: RawProviderPayload[] = [{
      providerId: 'provider-1',
      modelVersion: 'v1.0',
      processedAt: '2026-08-11T10:00:00Z',
      items: [
        { category: 'phrase', label: '', confidence: 0.9 }, // Blank label - should be ignored
        { category: 'sentiment', label: 'Positive' }, // Missing confidence - should default to 0.5
        { category: 'object', label: 'Car', confidence: 0.1 } // Confidence below threshold 0.3 - should be filtered
      ]
    }];

    const result = normalizeInsights(payloads);

    expect(result.insights).toHaveLength(1);
    expect(result.insights[0].label).toBe('Positive');
    expect(result.insights[0].confidence).toBe(0.5);
  });
});