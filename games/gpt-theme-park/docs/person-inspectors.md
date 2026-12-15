# Person inspectors

`ui/inspectors/person/inspector.js` owns the selected person, card positioning, identity, needs, Close and the POV button refresh. Keep the existing card markup in `index.html`. The controller refreshes at the existing 500 ms HUD cadence while the park runs, on selection and after relevant control input. App callbacks handle world overlays, assignment placement, camera and park transitions.

Register sections during setup with `personInspector.register(section)`. The visitor and staff section modules contain the standard presentations. See `ui/staff/entertainment-panel.js` for a role-specific section that coexists with staff welfare and patrol controls.

| Field | Purpose |
| --- | --- |
| `id`, `kind`, `root` | Unique stable ID, `guest` or `staff`, and the DOM ID of a dedicated wrapper within that card. |
| `matches({person, kind, motion})` | Cheap eligibility check based on role, capability or live state. Multiple sections can match. |
| `paint(context, force)`, optional `refresh(context)` | Paint on activation and explicit refresh. Periodic updates use `refresh` when provided, otherwise `paint`. Cache nodes and update them in place. |
| `bind(on)` | Bind controls once with `on(controlId, event, handler)`. Handlers receive the live context, control and original event. They run only for active sections and available controls. |
| `activate(context)`, `deactivate()` | Optional lifecycle callbacks. Release transient UI work on selection change, lost eligibility, POV, tab hide or close. |

Use the section's wrapper to scope graphics, colours, progress and expandable controls. CSS animations are enabled only while the card has `data-person-motion` and the section is visible. This follows park motion, pause and reduced-motion settings. Read live records and call existing transactions for edits.

Add any new scripts before `app.js` and mirror the versioned URLs in `park-sw.js`.


MED-04B.2 registers `medic-section.js` as a specialist section (roleId medic) with its own CSS, using the controller's existing motion and selection lifecycle. Static source review: common selection, needs, layout, POV, role-specific registry, hidden control guards and cleanup are present; existing card shells remain separate as designed. Focused lifecycle regression exercised in isolation; full CI/browser acceptance outstanding.

## Wellbeing meters

Both person cards share the positive-direction `needs` descriptors and `wellbeing` presentation helper in `inspector.js`. Hunger, thirst, toilet need and boredom are inverted for display only; stamina and mood retain their original values. Use Satiety, Hydration, Toilet comfort, Stamina, Happiness and Engagement labels. The bar and adjacent percentage always represent the same normalized value. Green ≥70, amber 35–69, red ≤34 are visual conventions, not gameplay urgency thresholds; tooltips/accessible value text expose the raw inverse need. Non-finite inputs display a neutral dash. Preserve original simulation fields and IDs.

Happiness is the first wellbeing row in both card shells. Apply the shared `visitor-need-primary` class for its full-width, thicker meter and larger percentage. All other rows remain compact; the same wellbeing helper and colours apply to every row. No gameplay weighting changes.
