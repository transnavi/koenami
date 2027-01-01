import { AXES } from '@app/math';
import { m } from '@app/paraglide/messages';
import {
	formatDelta,
	formatRange,
	indicator,
	isSelectionResolved,
	METRICS,
	rangesEqual,
	referenceGroupFor,
	referenceGroupLabel,
	referenceSpeakersFor,
	spread
} from '@app/studio/metrics';
import { describe, it, expect } from 'vitest';

const f0 = METRICS.find((metric) => metric.key === 'f0')!;
// Reference speakers with f0 100, 101, …, 199 Hz.
const speakers = Array.from({ length: 100 }, (_, i) => ({ features: { f0: 100 + i } }));
// Linear-interpolated percentiles of 100…199: 1st 100.99, 10th 109.9, 90th 189.1, 99th 198.01.
const onTrack = (hz: number) => ((hz - 100.99) / (198.01 - 100.99)) * 100;
const onAxis = (hz: number) => ((hz - AXES.f0.min) / (AXES.f0.max - AXES.f0.min)) * 100;

// An indicator places both voices on a track spanning the reference speakers' 1st–99th
// percentile, widened to take in either voice, with the speakers' middle 80% as a band.
describe('metric indicators', () => {
	it('places both voices and the band on the speakers’ range', () => {
		const s = spread(f0, speakers);
		expect(s).toMatchObject({ speakers: 100 });
		expect(s.q10).toBeCloseTo(109.9);
		expect(s.q90).toBeCloseTo(189.1);
		const row = indicator(s, { f0: 150 }, { f0: 120 });
		expect(row.ownAt).toBeCloseTo(onTrack(150));
		expect(row.refAt).toBeCloseTo(onTrack(120));
		expect(row.band!.left).toBeCloseTo(onTrack(109.9));
		expect(row.band!.left + row.band!.width).toBeCloseTo(onTrack(189.1));
	});
	it('widens the track to take in a voice outside the speakers', () => {
		const row = indicator(spread(f0, speakers), { f0: 300 }, {});
		expect(row.ownAt).toBe(100);
		expect(row.refAt).toBeNull();
		expect(row.band!.left + row.band!.width).toBeLessThan(50);
	});
	it('uses the metric’s axis when there are no reference speakers', () => {
		const row = indicator(spread(f0, []), { f0: 200 }, {});
		expect(row.ownAt).toBeCloseTo(onAxis(200));
		expect(row.band).toBeNull();
	});
	it('uses the metric’s axis when the speakers give no range', () => {
		const s = spread(f0, [{ features: { f0: 180 } }]);
		expect(s).toMatchObject({ speakers: 1, lo: AXES.f0.min, hi: AXES.f0.max });
		const row = indicator(s, { f0: 200 }, {});
		expect(row.ownAt).toBeCloseTo(onAxis(200));
		expect(row.band!.width).toBe(0);
	});
});

describe('reference group band selection', () => {
	const reps = [
		{ group: 'male', features: { f0: 110 } },
		{ group: 'male', features: { f0: 130 } },
		{ group: 'female', features: { f0: 210 } },
		{ group: 'female', features: { f0: 230 } }
	];

	it('maps male and female to their own group and androgynous or other groups to all', () => {
		expect(referenceGroupFor('male')).toBe('male');
		expect(referenceGroupFor('female')).toBe('female');
		expect(referenceGroupFor('androgynous')).toBe('all');
		expect(referenceGroupFor('custom')).toBe('all');
		expect(referenceGroupFor('research')).toBe('all');
		expect(referenceGroupFor(undefined)).toBe('all');
		expect(referenceGroupFor(null)).toBe('all');
	});

	it('uses localized group labels for male, female, and all references', () => {
		expect(referenceGroupLabel('male')).toBe(m.group_male());
		expect(referenceGroupLabel('female')).toBe(m.group_female());
		expect(referenceGroupLabel('all')).toBe(m.group_all());
	});

	it('scales androgynous reference bands across all representatives instead of female only', () => {
		const male = referenceSpeakersFor(reps, referenceGroupFor('male'));
		const female = referenceSpeakersFor(reps, referenceGroupFor('female'));
		const androgynous = referenceSpeakersFor(reps, referenceGroupFor('androgynous'));

		expect(male).toHaveLength(2);
		expect(female).toHaveLength(2);
		expect(androgynous).toHaveLength(4);

		const femaleSpread = spread(f0, female);
		const androgynousSpread = spread(f0, androgynous);
		expect(androgynousSpread.speakers).toBe(4);
		expect(androgynousSpread.q10).toBeLessThan(femaleSpread.q10);
	});
});

describe('selection-scoped metric formatting', () => {
	it('formats range spans to two decimal places', () => {
		expect(formatRange([0.4, 1.25])).toBe('0.40–1.25s');
		expect(formatRange([0, 3.5])).toBe('0.00–3.50s');
	});

	it('formats signed deltas with typographic minus and metric precision', () => {
		expect(formatDelta(194, 180, 0)).toBe('+14');
		expect(formatDelta(166, 180, 0)).toBe('−14');
		expect(formatDelta(180.2, 180, 0)).toBe('0');
		expect(formatDelta(14.8, 15.6, 1)).toBe('−0.8');
		expect(formatDelta(16.4, 15.6, 1)).toBe('+0.8');
		expect(formatDelta(15.62, 15.6, 1)).toBe('0.0');
	});

	it('returns null when either selection or full-take value is missing', () => {
		expect(formatDelta(null, 180, 0)).toBeNull();
		expect(formatDelta(180, undefined, 0)).toBeNull();
		expect(formatDelta(Number.NaN, 180, 0)).toBeNull();
	});

	it('compares optional time ranges by exact bounds', () => {
		expect(rangesEqual([0.1, 1.8], [0.1, 1.8])).toBe(true);
		expect(rangesEqual([0.1, 1.8], [2.0, 4.0])).toBe(false);
		expect(rangesEqual([0.1, 1.8], null)).toBe(false);
		expect(rangesEqual(null, null)).toBe(false);
	});

	it('only marks a selection resolved when the active range matches the resolved analysis', () => {
		const full = { features: { f0: 180 } };
		const slice = { features: { f0: 194 } };
		// Resolved range matches active range and distinct slice detail
		expect(isSelectionResolved([0.1, 1.8], [0.1, 1.8], slice, full)).toBe(true);
		// Pending range: active range updated, resolved range cleared or still pointing to prior range
		expect(isSelectionResolved([2.0, 4.0], null, slice, full)).toBe(false);
		expect(isSelectionResolved([2.0, 4.0], [0.1, 1.8], slice, full)).toBe(false);
		// Cleared range or identical own/ownFull objects
		expect(isSelectionResolved(null, [0.1, 1.8], slice, full)).toBe(false);
		expect(isSelectionResolved([0.1, 1.8], [0.1, 1.8], full, full)).toBe(false);
	});
});
