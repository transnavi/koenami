<!-- The measurements side of the studio: the verdict, the profile chart, one indicator per
     measurement and the two voices' distance in the map. On phones it becomes a strip above the
     map: the verdict across the top, the indicators and the distance beneath. The distance opens
     the comparison report (the controller wires #report-button until the report dialog moves). -->
<script lang="ts">
	import { m } from '$lib/paraglide/messages';

	import { fmt, formatRange, isSelectionResolved } from '../metrics';
	import { useStudio } from '../studio.svelte';
	import Indicators from './Indicators.svelte';
	import ProfileChart from './ProfileChart.svelte';
	import Verdict from './Verdict.svelte';

	const studio = useStudio();
	let selectionRange = $derived(
		isSelectionResolved(studio.ranges.own, studio.resolvedOwnRange, studio.own, studio.ownFull)
			? formatRange(studio.resolvedOwnRange!)
			: null
	);
</script>

<aside
	class="profile-panel"
	class:verdict-hidden={studio.hideVerdict}
	class:has-selection={!!selectionRange}
	aria-label={m.profile_aria()}
>
	{#if !studio.hideVerdict}
		<Verdict />
	{/if}
	<div class="profile-head">
		<div class="profile-heading">{m.profile_heading()}</div>
		{#if selectionRange}
			<button
				id="profile-range-reset"
				type="button"
				class="selection-chip"
				title={m.signal_range_reset_title()}
				aria-label={m.profile_selection_clear({ range: selectionRange })}
				onclick={() => studio.clearOwnRange?.()}
			>
				<span>{selectionRange}</span>
				<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8" /></svg>
			</button>
		{/if}
	</div>
	<ProfileChart />
	<div class="profile-legend">
		<span class="self-line">{m.common_self()}</span>
		<span class="ref-line">{m.common_reference()}</span>
	</div>
	<Indicators />
	<button
		id="report-button"
		class="fit-readout"
		title={studio.distance === null ? m.profile_fit_title() : m.profile_fit_title_ready()}
	>
		<span>{m.profile_fit()}</span>
		<strong id="fit-value">{fmt(studio.distance, 2)}</strong>
	</button>
</aside>

<style>
	.profile-panel {
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow: hidden;
		padding: 13px 12px;
		border-right: 1px solid var(--line);
		background: var(--surface);
	}
	.profile-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		margin-bottom: 3px;
	}
	.profile-heading {
		font-size: 12px;
		font-weight: 600;
	}
	.selection-chip {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		padding: 1px 6px;
		border: 1px solid color-mix(in srgb, var(--self) 45%, var(--line));
		border-radius: 999px;
		background: color-mix(in srgb, var(--self) 10%, transparent);
		color: var(--self);
		font-size: 10px;
		font-weight: 550;
		font-variant-numeric: tabular-nums;
		line-height: 1.4;
		white-space: nowrap;
		cursor: pointer;
	}
	.selection-chip:hover {
		background: color-mix(in srgb, var(--self) 18%, transparent);
	}
	.selection-chip svg {
		width: 10px;
		height: 10px;
		stroke: currentColor;
		stroke-width: 2;
		fill: none;
	}
	.profile-legend {
		display: flex;
		gap: 14px;
		align-items: center;
		justify-content: center;
		margin: 1px 0 5px;
		font-size: 10px;
		color: var(--muted);
	}
	.self-line,
	.ref-line {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		white-space: nowrap;
	}
	.self-line:before,
	.ref-line:before {
		content: '';
		width: 17px;
		border-top: 2px solid var(--reference);
	}
	.self-line:before {
		border-top-style: dashed;
		border-top-color: var(--self);
	}
	.fit-readout {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 9px;
		flex-shrink: 0;
		margin: 8px 0 0;
		padding: 9px 0;
		border: 0;
		border-top: 1px solid var(--line);
		border-radius: 0;
		background: transparent;
	}
	.fit-readout span {
		font-size: 11px;
		color: var(--ink);
	}
	.fit-readout strong {
		font-size: 13px;
		color: var(--reference);
		white-space: nowrap;
	}

	@media (min-width: 1700px) {
		.profile-panel {
			padding: 17px 16px;
		}
	}

	@media (max-width: 1150px) {
		.profile-panel {
			padding: 12px 10px;
		}
		.profile-legend {
			gap: 9px;
			font-size: 9px;
		}
	}

	@media (max-height: 760px) and (min-width: 801px) {
		.profile-panel {
			padding-top: 8px;
		}
	}

	/* Phones: a strip above the map. */
	@media (max-width: 800px), (max-height: 520px) {
		.profile-panel {
			grid-row: 2;
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas: 'verdict verdict' 'indicators fit';
			align-items: stretch;
			gap: 6px;
			overflow: visible;
			padding: 6px 8px;
			border-right: 0;
			border-bottom: 1px solid var(--line);
		}
		.profile-panel.verdict-hidden,
		:global([data-hide-verdict='1']) .profile-panel {
			grid-template-areas: 'indicators fit';
		}
		.profile-panel.has-selection {
			grid-template-areas: 'verdict verdict' 'selection selection' 'indicators fit';
		}
		.profile-panel.has-selection.verdict-hidden,
		:global([data-hide-verdict='1']) .profile-panel.has-selection {
			grid-template-areas: 'selection selection' 'indicators fit';
		}
		.profile-head {
			grid-area: selection;
			justify-content: flex-start;
			margin: 0;
		}
		.profile-panel:not(.has-selection) .profile-head,
		.profile-heading,
		.profile-legend {
			display: none;
		}
		.fit-readout {
			grid-area: fit;
			flex-direction: column;
			justify-content: center;
			gap: 2px;
			min-width: 48px;
			margin: 0;
			padding: 0 6px 0 8px;
			border-top: 0;
			border-left: 1px solid var(--line);
		}
		.fit-readout span {
			font-size: 10px;
			white-space: nowrap;
		}
		.fit-readout strong {
			font-size: 14px;
		}
	}
</style>
