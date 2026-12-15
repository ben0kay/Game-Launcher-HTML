# Dynamic spatial influence

OPS-10B uses one index per running park. The visitor runtime initializes it with the live gate state and the app gives the same instance to the crew. SEC-01 registers the guard role. The staff simulation updates indexed employees at its existing lifecycle boundaries, including roster restoration, hiring, patrol changes, movement, welfare transitions, payroll and dismissal. Positions use the last reached simulation tile. The gate suppresses staff influence immediately during closure and current eligible positions contribute again on reopening. Returning to the title or replacing the park disposes the index. Saves continue to store only authoritative staff records.

## Register a staff role

Register once per park before the first crew sync. Use the existing stable staff role ID and stable channel IDs. This example uses a test role.

```js
influence.registerStaffRole('fixture-role', {
  eligible: worker => worker.node !== null && !worker.hidden &&
    !worker.rest && !worker.payrollPaused && !worker.pendingDismissal && !worker.job,
  channels: {
    'fixture-proximity': {
      radius: 6,
      strength: 4,
      falloff: (distance, radius) => 1 - distance / radius
    },
    'fixture-bands': {
      radius: 4,
      bands: [{radius: 2, strength: 3}, {radius: 4, strength: 1}]
    }
  }
});
```

For roles with qualification-specific coverage, pass `variants` as an array of channel tables and `variantFor(worker)` as a zero-based profile selector. The crew refreshes the profile in place when qualification changes. `strongest` optionally takes a fifth argument to filter candidates by tile. `valueAtSource(channel, id, distanceSquared)` reads a second channel from the same winning source.

The crew calls `updateStaff(worker)` and `removeStaff(worker)` with the stable employee ID. Match the eligibility callback to the role's work and presence rules. Keep it read-only and cheap. Call the update at any new authoritative lifecycle mutation that moves or re-enables a source outside the existing crew path. A query rechecks eligibility and rejects a worker whose indexed tile no longer matches its current tile. A source with several channels occupies just one bucket.

For non-staff emitters, call `registerSource(id, profile, tile, owner)`, `updateSource(id, tile)` and `removeSource(id)`. A profile supplies `channels`, an optional `eligible(owner)` callback, and optional `parkOpenOnly: true`. Pass a valid simulation tile key. Pass null to unindex an emitter temporarily. Use this interface for emitters that need dynamic updates. Static scenery and CCTV retain their existing layout and active-set caches.

## Read an effect

`strongest(channel, x, z, out?)` takes tile coordinates and returns a strength, or zero. Radius and band boundaries are inclusive and circular. A band uses the first matching edge. Continuous falloff receives the Euclidean distance and configured radius and returns a nonnegative strength multiplier. With neither bands nor falloff, the strength is constant within the radius and defaults to one. Channels resolve independently. Equal positive effects use the lexical source ID as the tie-break. A reusable output object receives `sourceId`, `distanceSquared` and `candidates`. Omit it for strength-only queries.

The index visits only nearby 16-tile buckets and uses squared distances before evaluating a profile. Guard detection and deterrence use one nearest-guard scan because all guards share the same profile. The security adapter applies those two channels to the existing coverage result and combines guard and CCTV deterrence multiplicatively. The index does not apply visitor effects, move employees, dispatch jobs or render overlays.

[OPS-10C](entertainment.md) registers entertainer channels here and applies bounded walking, welcome and queue encounters through visitor needs with a shared cooldown and stable source attribution. OPS-10D reads the same coverage for overlays and the actual encounter outcomes for statistics and guest memories; visual variants remain cosmetic. OPS-10E profiles the same index under representative load.

## Query benchmark

Node 24.24.0, same process and park map, with main at `abf2d0f` as the baseline. Each run performs 524,288 strength-only security coverage queries over 16,384 seeded valid tile keys. Each version receives the same seeded guard locations. After three warm-up runs per version, nine timed runs alternate which version runs first. The deterrence checksums match exactly for every run.

| Guards | Main median (ms) | OPS-10B median (ms) |
| ---: | ---: | ---: |
| 0 | 297.0 | 59.4 |
| 24 | 491.9 | 218.6 |
| 120 | 605.4 | 316.8 |

The benchmark isolates coverage reads. It does not measure rendering, mobile frame time, sustained payroll/welfare updates or future entertainer traffic. The regression fixture separately confirms that a local query inspects one nearby source even with 120 distant sources registered.
