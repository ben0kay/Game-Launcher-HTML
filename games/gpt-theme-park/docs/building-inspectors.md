# Building inspectors

The compact desktop and mobile panel lives in `index.html`. Its stable IDs, labels and layout are shared across buildings. `app.js` owns selection, camera and tool changes. `ui/inspectors/structure-inspector.js` reads the selected building and live records, manages its preview, tags and shared asset description, and runs matching inspector sections. `structure-description` reads `i.description` below the tags on selection/forced refresh, is hidden when absent, and remains independent of the operational summary and capability sections.

Create a section in the appropriate `ui/inspectors/` module. Register it during setup with `inspector.register(section)` or return it from an existing section factory. Select sections using asset capabilities such as `i.service` or `i.staffRest`, or the relevant live record.

| Section field | Purpose |
| --- | --- |
| `id`, `matches(context)` | A unique ID and the selection predicate. |
| `root` | Optional ID of an existing wrapper. The inspector toggles its visibility according to the predicate. |
| `paint(context, force)` | Update text and controls in place. `force` identifies a new selection or explicit refresh. Use it to refresh editable values or previews that should survive periodic updates. |
| `bind(on)` | Bind inputs once with `on(controlId, event, handler)`. The handler gets the current context and control, and runs only for a visible, enabled control on a matching selection. |
| `summary(context)`, `tags(context, labels)` | Optionally contribute access/status text or display tags. Set `showSummary:false` when the section already displays the building's status. |
| `deactivate()` | Optionally release temporary UI state when the section hides or the inspector closes. |

Use the existing model and simulation APIs for edits. Keep prices, capacity, repair eligibility and occupancy with their owning systems. Existing modules update at the current inspector cadence. Keep reusable controls native and labelled, retain their IDs, and avoid replacing focused elements during live refresh. Reconcile variable-length lists by record identity. The controller moves focus to Close when the focused inspector control becomes unavailable.

Include new inspector scripts before `app.js` and mirror their versions in `park-sw.js`. Cover selection transitions, keyboard focus, hidden or disabled controls, and live updates in the inspector regression.


OPS-03C/D — v0.5.261: `simulation/staff/ride-attendant-posts.js` owns frozen bounded qualification modifiers (1.00/1.05/1.10/1.15/1.20) and stable per-post coverage observations attached to live ride records. Shared dispatcher assignment/phase notifications refresh coverage; constant-time reads validate current worker eligibility, welfare, payroll, qualification, access and shared operational state. Queue admission snapshots the multiplier into the existing tolerance, leaving capacity, prices, cycles, retrofits and existing queue visits unchanged. The existing ride inspector shows assigned employee, stars, status and active bonus. No new save data, per-frame roster scans, shifts, required staffing or model changes. OPS-03 implemented; live browser/device verification pending.


OPS-03G/H — v0.5.267: `ui/staff/assignment-selection.js` owns the temporary paused selection session; the existing placement tool registry and footprint overlay highlight only reachable vacant posts. Hiring closes recruitment, selection or skip returns to the same recruitment tab without advancing the clock. Existing staff can assign/reassign via their inspector; ride inspector assigns a hired worker to a vacant post or pins its current automatic occupant, and clears permanent intent back to automatic. Occupied posts are not forcibly replaced. `simulation/staff/dispatch-choice.js` provides worker-first nearest reachable job matching for opted-in attendants only; existing provider ordering and finite repair priorities remain. Existing assignments and occupancy rules, queue snapshots, saves and shifts remain unchanged. Desktop/mobile visual and performance verification pending.


OPS-04 uses the existing condition section for asset engineering status and the configuration section for policy overrides. The Depot inspector caches its engineering snapshot by park minute and reuses row nodes. Its availability denominator is sampled scheduled, ready ride minutes, excluding manual closure, hazards, retrofits and pending configuration.

COASTER-02 uses the registered custom coaster profile to show Build Track, Continue Track or Edit Track. The inspector opens the shared world placement mode. The editor holds transient inputs in its own module and calls the same model transaction for pillar edits, circuit closure and undo.

LITTER-03: `service-sections.js` registers the waste-disposal capacity section for any asset with the resolved waste capability. Read authoritative live bin inspection for fill, remaining capacity, full and access state; do not cache or mutate simulation state in the inspector.


TIER-01F: display optional asset Prestige I–V through `ParkModel.assetPrestige(assetId,true)` in the shared selection header area, refreshed only on selection/forced refresh. Hide the row for unranked assets. Prestige is static classification, separate from condition, tags, park rating and future per-instance ranks.

CORE-16 settings belong in `assets/configuration.js`. Opt in by descriptor ID on the asset definition. The existing inspector generates controls and submits validated edits through `ParkModel.configuration`. Keep authoritative fields behind read/write adapters where they already exist. For route-dependent policies, supply validation and effective-value callbacks through the owning runtime. See the [fleet authoring guide](ride-motion.md#fleet-01) for an example.

FLEET-03 uses the shared configuration controls for vehicle count, train cars, passenger limits and dispatch. The ride operations section displays effective total capacity, physical capacity when different and effective vehicle/car count; no new inspector layout.


UI-CONFIG-01: generated setting rows use `.operating-setting` and shared `.inspector-action` (primary variant for Apply). The configuration details group spans both grid columns and remains collapsible; no asset-specific layout. Preserve `#structure-panel`'s width/height cap, internal scrolling and sticky close header. Do not reuse shop occupancy row styles for generated settings. Verify 1280×900 desktop and portrait phone layouts, including a ride with four settings and a facility with existing live-safe controls.

OPS-06F: the staff inspector factory registers a capability-driven section for assets with `staffWelfare.courses`. It uses the existing native controls, `.operating-setting`, `.inspector-action`, meter, section lifecycle and refresh cadence; selection options update only when their signature changes. Enrolment and cancellation call crew transactions, not local balance or qualification edits. Training progress also appears on the shared staff roster and selected-person card.

UTIL-01C: `shared-sections.js` registers a read-only utilities section using the asset profile and `M.utilities.demandFor(b)`. Hide zero-baseline resources and the entire card for passive assets; show current kW/L/h and baseline when different. `structure-preview-column` contains the existing figure and card in the same 112px desktop / 76px mobile grid track. Both use border-box width 100%, with wrapping values; no full-width inspector section or new timer. Finance remains the existing park-wide view.

SPEND-01A: use `ParkModel.defaultGuestPrice`, `guestPrice`, `guestPriceAdjustment` and `setGuestPriceAdjustment` in the shared price section. Paid defaults use a relative slider (normally −100% to +100%, extended for existing higher overrides); zero defaults use absolute dollars. Overrides remain cent-rounded monetary values on the placed building, not duplicate catalogue defaults. Reset deletes the override. Do not replace accepted shop/ride quotes during inspector edits.

MED-04B: `medical-section.js` owns the capability-driven ward dashboard and `medical-section.css` owns its distinct visual style. Preserve shared panel layout/selection and update reusable bed/case nodes in place. Use authoritative bed and incident projections, not additional UI simulation. The optional `actions.motion()` callback exposes existing game/reduced-motion preferences. CSS animation additionally requires visible active care and running park time.

RES-09B UI follow-up: the Research Centre retains its existing staffing projection and `research-building-open` action. Its full-width native `.inspector-action.inspector-action-primary` shortcut uses feature-local research styling; it opens the same research dialog and does not create a new inspector lifecycle.

Building upgrades: `upgrade-section.js` owns the header shortcut, selection-local open state and existing retrofit/add-on list; `upgrade-section.css` owns side-by-side desktop and narrow-screen overlay layout. Keep the drawer a sibling of the scrolling inspector. Render rows only when open; selection change and inspector reset close it. All mutations still use the existing actions, with no independent eligibility or save state.


## Shared confirmation dialog (OPS-04J)

`ParkConfirmationDialog.create({dialog,title,name,message,detail,yes,no})` binds native controls once. `open({title,name,message,detail,acceptLabel,declineLabel,acceptDisabled,focusDecline,onAccept,onDecline,onDismiss,onClosed})` accepts one pending request; a callback returning `{ok:false,reason}` leaves the dialog open. `reset()` closes without a transaction. Escape is dismissal, not denial. The existing assignment-prompt IDs intentionally remain for compatibility; both attendant and critical-repair flows share the same DOM instance, layout and pause/keyboard guard. Attendant adapter uses onClosed to return to recruitment or select a ride. Critical repair captures the current incident and park; only the owning maintenance transaction can approve/debit. Call `openCriticalRepair` from the projected ride marker or inspector, not directly from new payment code. No parallel modal stack or generic event bus.

v0.5.563: the shared upgrade drawer is an absolutely positioned sibling anchored to the footer, not a grid track. Its visibility must never alter the structure inspector dimensions or position. The shortcut is in `structure-preview-column` between preview and utilities; narrower viewports overlap the inspector rather than resize it.


Research workspace (v0.5.573): the Research Centre's existing section is placed before general condition details, with a prominent shared primary action and compact staff rows. Assigned scientists and scientists physically working are distinct counts. The research tree occupies the available viewport; its independent detail overlay retains the tree and purchase transaction without reflow. No changes to section registration or simulation.


Research window — v0.5.575: supersedes automatic tree fullscreen in v0.5.573. All three tabs share the normal bounded dialog size (90dvh desktop / 92dvh mobile); the existing maximize button remains available on every tab. Graph/list scrolling and independent design details retained. No research or save changes. Static source checks passed; live browser and CI pending.


v0.5.608 compact layout: shared header action row, native button styling scoped to the structure/upgrade inspectors, guest-price controls with paid-price midpoint and accessible default/reset details, and shutdown reasons in the existing operational header. Configuration remains descriptor-generated and collapsible; it sits beside supported ride attendant controls on desktop and stacks on mobile. The upgrades drawer uses the same inspector width token. Preserve stable IDs and all existing transactions; no new per-asset layout or simulation work.


v0.5.609: header actions are still bound to their existing capability sections. When a section deactivates, hide its relocated controls to avoid stale actions on a different selection. Ride activity keeps its existing phase/status text in the header rather than the visible footprint. Manual repair remains a paid restoration to 100% through the existing maintenance transaction; tooltip reasons follow its existing inspector eligibility guards.


v0.5.610: the shared header Build more action is visible for eligible discovered catalogue assets, including paths, scenery and buildings. It equips the existing build tool via the normal category/selection lifecycle and closes the inspector. Parent-linked upgrades and non-buildable infrastructure retain their existing workflows.


v0.5.614: carnival operations use the same header action row for Open/Close Game and Repair (formerly Service). Preserve the existing carnival service transaction and active-player guard; hide relocated controls on deactivation.


v0.5.615: label manual paid condition restoration Service in both shared building and carnival inspectors. Keep actual breakdown repair approval terminology and existing control IDs/transactions.


v0.5.616: shared `createDrawer` in the inspector controller owns exclusive drawer visibility, aria-expanded, close focus and callbacks. Sections retain capability predicates and selection deactivation. Operating configuration uses the same out-of-flow drawer as upgrades, via Settings; descriptors, inputs and transactions are unchanged. Do not add per-building settings panels. Ride statistic icons use shared SVG symbols; attendant status and bonus visibility are presentation-only.


v0.5.620: Utilities keeps selected-building live demand totals in the preview column. The existing `createDrawer` coordinator owns detailed utility visibility, focus and exclusivity alongside Settings/Upgrades. Reuse `M.utilities.demandFor` and registered asset utility profiles; do not add polling or duplicate demand calculations. Detail formatting is gated by drawer visibility.
