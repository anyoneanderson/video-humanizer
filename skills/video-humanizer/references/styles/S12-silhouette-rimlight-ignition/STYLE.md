# S12 — Dark Silhouette Rim-Light Awakening (`silhouette-rimlight-ignition`)

## 1. Essence & Anti-Patterns
- **What it is**: Minimalist high-contrast teaser hero (`loop: false` one-shot awakening). Starts in near-total pitch blackness (`01-pitch-black-start.jpg`) where the subject is invisible, then a single razor-thin grazing key/rim light (or cold plasma thruster ignition) sweeps slowly along the sculpture, hull, or architectural facade, revealing only 45–55% of its silhouette (`02-rimlit-silhouette-end.jpg`) while preserving deep obsidian shadow for crisp white/english headline typography.
- **What it is NOT**: Never floods the studio with flat bright fill light at the end; mystery and shadow restraint are the entire luxury hook.

## 2. Storyboard Beats & Camera Grammar
- **Beat 1 (`0.0s–1.0s`)**: Locked 85mm dark frame (`#040508`) with at most one faint specular pinpoint awakening on the leading edge.
- **Beat 2 (`1.0s–3.8s`, Grazing Rim-Light Sweep)**: A single motivated light source orbits 60 degrees behind the subject, tracing brushed titanium chamfers, basalt contours, or aerodynamic curves in crisp silver/amber rim light.
- **Beat 3 (`3.8s–5.0s`, Chiaroscuro Hold)**: Light locks in place on `02-rimlit-silhouette-end.jpg`; half of the frame remains pure dark negative space for a single understated English brand sentence.

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
# Chiaroscuro Rim-Light Awakening (first_image: 01-pitch-black-start.jpg -> tail_image: 02-rimlit-silhouette-end.jpg)
Locked-off 85mm anamorphic dark-studio cinema shot, zero camera movement. 0-1.0s: pitch-black void with only a faint pinpoint glint in darkness. 1.0-3.9s: a single narrow grazing key light sweeps smoothly across the rear edge of [ARCHITECTURAL_MONOLITH_SPACECRAFT_OR_PRECISION_OBJECT], tracing its [BRUSHED_TITANIUM_OR_BASALT] contours in crisp platinum rim light while keeping the front face in deep sculptural shadow. 3.9-5.0s: motionless chiaroscuro hold with 50% pure black negative space, zero fill light, no burned-in text.
```

## 4. Delivery & HTML Overlay Handoff
- Recipe-only storyboard & prompt archetype (`--anchor 01-pitch-black-start.jpg --tail 02-rimlit-silhouette-end.jpg`, `loop: false`). Reveal the HTML single-line brand statement at `3.4s` synchronized with the rim-light arrival.
