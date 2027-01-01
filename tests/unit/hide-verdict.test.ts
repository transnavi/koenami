import { HIDE_VERDICT_KEY, readHideVerdict, writeHideVerdict } from '@app/studio/preferences';
import { describe, expect, it } from 'vitest';

function memoryStorage() {
	const store = new Map<string, string>();
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value);
		},
		removeItem: (key: string) => {
			store.delete(key);
		}
	};
}

describe('hide-verdict preference', () => {
	it('defaults to false when unset or unrecognized', () => {
		const storage = memoryStorage();
		expect(readHideVerdict(storage)).toBe(false);
		storage.setItem(HIDE_VERDICT_KEY, '0');
		expect(readHideVerdict(storage)).toBe(false);
		storage.setItem(HIDE_VERDICT_KEY, 'true');
		expect(readHideVerdict(storage)).toBe(false);
	});

	it('persists true as "1" and removes the key when disabled', () => {
		const storage = memoryStorage();
		writeHideVerdict(true, storage);
		expect(storage.getItem(HIDE_VERDICT_KEY)).toBe('1');
		expect(readHideVerdict(storage)).toBe(true);

		writeHideVerdict(false, storage);
		expect(storage.getItem(HIDE_VERDICT_KEY)).toBeNull();
		expect(readHideVerdict(storage)).toBe(false);
	});

	it('tolerates storage errors without throwing', () => {
		const broken = {
			getItem: () => {
				throw new Error('storage disabled');
			},
			setItem: () => {
				throw new Error('storage disabled');
			},
			removeItem: () => {
				throw new Error('storage disabled');
			}
		};
		expect(readHideVerdict(broken)).toBe(false);
		expect(() => writeHideVerdict(true, broken)).not.toThrow();
		expect(() => writeHideVerdict(false, broken)).not.toThrow();
	});
});
