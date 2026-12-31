/* Persisted studio display preferences stored in localStorage. */

export const HIDE_VERDICT_KEY = 'voice-hide-verdict';

export function readHideVerdict(
	storage: Pick<Storage, 'getItem'> | undefined = safeStorage()
): boolean {
	try {
		return storage?.getItem(HIDE_VERDICT_KEY) === '1';
	} catch {
		return false;
	}
}

export function writeHideVerdict(
	value: boolean,
	storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined = safeStorage()
): void {
	try {
		if (value) storage?.setItem(HIDE_VERDICT_KEY, '1');
		else storage?.removeItem(HIDE_VERDICT_KEY);
	} catch {}
}

function safeStorage(): Storage | undefined {
	try {
		return typeof localStorage !== 'undefined' ? localStorage : undefined;
	} catch {
		return undefined;
	}
}
