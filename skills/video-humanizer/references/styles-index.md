# Video Style Catalog Index (`S01`–`S14`: 10 Hero Cinema + 4 Lower-Section Styles)

## 1. Two-Tier Separation: Hero Cinema Conceits vs. Lower-Section Living Stills

Never apply the same "locked tripod + subtle water ripple" rule to both hero stages and lower-section cards. Separate your visual direction into two distinct tiers:

1. **Tier A — Hero Cinema Conceits (10 Styles: `S02`, `S04`, `S07`–`S14`)**: Main heroes need a **memorable visual conceit and event**—a twin-nacelle flagship banking past an eclipsed ringed planet whose glowing contrail wake crystallizes into the brand logo (`S07`), a protagonist walking into an empty studio to take a seat (`S08`), an orbital blacksmith (`S02`), floating components snap-locking into one monolith (`S09`), a single-axis portal pass-through (`S10`), or a 90-degree architectural gravity roll (`S14`). Controlled single-axis camera moves and `first_image -> tail_image` state transitions are encouraged here.
2. **Tier B — Lower-Section Inline Living Stills & Mask Planes (4 Styles: `S01`, `S03`, `S05`, `S06`)**: Below the fold, never spray noisy camera pans. Keep 80–90% of the frame still like a photograph (`S01` sea rippling inside an open printed book or shimmering reflection pool), pair wide space with a tight hands-on macro inset (`S03`), run a 5-second one-shot physical action that holds still (`S06`), or share one high-contrast motion plane behind polygon paper slits (`S05` / `X08`).
3. **Hybrid Catalog Architecture (Core Proved Demos + Storyboard & Prompt Recipes)**: Core technical routes (`S01`–`S07`) bundle playable `demo.mp4` clips to prove encoding, loop seams, and contrail-to-logo timing, while `S08`–`S14` ship lightweight **4-beat storyboards + Kling / Veo prompt skeletons + HTML handoff contracts** without bloating repository size.

## 2. Tier A — Ten Hero Cinema Styles (`S02`, `S04`, `S07`–`S14`)

| ID | Folder | Visual Conceit & Event | Camera & Keyframe Route | Demo Asset |
| --- | --- | --- | --- | --- |
| `S07` | `styles/S07-contrail-wake-signature-reveal/` | Flagship banks in a Z-slingshot past an eclipsed ringed planet, trailing twin cyan contrails that crystallize into the HTML brand logo | Locked horizon; `start -> contrail-wake tail` (`loop: false`) | **Bundled `demo.mp4`** |
| `S08` | `styles/S08-stage-entry-to-seated-loop/` | Empty symbolic chair/stage -> protagonist walks in and sits (`entry.mp4`), handing off seamlessly to a calm breathing portrait (`idle.mp4`) | Locked 50mm; `empty -> seated` once, then `seated -> seated` loop | Storyboard + Prompt Recipe |
| `S02` | `styles/S02-entry-dolly-to-still-loop/` | Two-world collision craft (e.g., EVA spacesuit artisan forging glowing steel in Earth orbit with zero-gravity sparks) | Slow arrival dolly or steady 35mm (`anchor -> anchor` loop) | **Bundled `demo.mp4`** |
| `S04` | `styles/S04-still-subject-flowing-world/` | Motionless central core (person, monolith, vessel) while clouds, ocean mist, star trails, or city lights flow rapidly past | **0% camera move**; core 0% still, world 25–45% flowing | **Bundled `demo.mp4`** |
| `S09` | `styles/S09-suspended-teardown-to-snaplock/` | 4–7 floating precision modules/lenses draw inward along one axis and snap-lock into a finished monolith with a rim-light sweep | 18-deg orbital push-in; `exploded -> assembled` (`loop: false`) | Storyboard + Prompt Recipe |
| `S10` | `styles/S10-aperture-passthrough-portal/` | Camera glides straight through a foreground drafting tool, gear, or slit and emerges unbroken into a vast orbital/facility vista | Single Z-axis forward pass-through (`aperture -> vista`, `loop: false`) | Storyboard + Prompt Recipe |
| `S11` | `styles/S11-macro-to-cosmos-pullback-reveal/` | Opens on mysterious abstract metal/crystal macro, then pulls straight back to reveal a colossal starship hull or telescope dish | Single Z-axis pullback (`macro -> colossal wide`, `loop: false`) | Storyboard + Prompt Recipe |
| `S12` | `styles/S12-silhouette-rimlight-ignition/` | Pitch-black void where a single grazing rim light or thruster ignition traces 50% of the subject's contour, leaving dark copy space | Locked 85mm; `pitch-black -> rim-lit silhouette` (`loop: false`) | Storyboard + Prompt Recipe |
| `S13` | `styles/S13-blueprint-to-material-morph/` | White architectural paper maquette transforms seamlessly along a sweeping light boundary into real titanium, concrete, and glass | 8% push-in, 1:1 locked geometry (`paper -> real steel`, `loop: false`) | Storyboard + Prompt Recipe |
| `S14` | `styles/S14-architectural-gravity-shift/` | Minimalist architectural colonnade executes a slow 90-degree optical barrel roll so a vertical wall becomes the new ground horizon | Single Z-axis 90-deg roll (`vertical -> horizontal`, `loop: false`) | Storyboard + Prompt Recipe |

## 3. Tier B — Four Lower-Section & Slit-Plane Styles (`S01`, `S03`, `S05`, `S06`)

| ID | Folder | Best Placement | Camera & Moving-Area Budget | Demo Asset |
| --- | --- | --- | --- | --- |
| `S01` | `styles/S01-living-still-cinemagraph/` | Lower-section `<img>` slot (`V13`, `C07`, `X07` scatter) | **0% move**; 80–90% static book/architecture, **10–20%** sea-in-page or pool ripple | **Bundled `demo.mp4` + `demo-pool.mp4`** |
| `S03` | `styles/S03-wide-context-macro-pip/` | Craft or studio chapter (`nishizaki` 2-layer PiP) | Both layers **0% move**; wide context behind + white-framed 85mm hands-on macro inset | **Bundled `demo.mp4`** |
| `S06` | `styles/S06-oneshot-resolve-hold/` | Sticky 50/50 chapter stage (`X06`, `loop: false`) | **0% move**; single 3–5s mechanical lock, light slit, or pour settling into stillness | **Bundled `demo.mp4`** |
| `S05` | `styles/S05-foreground-bokeh-breathing/` | Vertical inline card (`V13`) or shared polygon slit backdrop (`X08`) | **0% move** (85mm shallow DOF or high-contrast kinetic light plane behind paper shards) | **Bundled `demo.mp4`** |

## 4. Adapting Any Style Without AI Slop

1. Open `references/styles/<folder>/STYLE.md` and follow its exact keyframe pair (`anchor -> anchor` for loops, `first_image -> tail_image` for one-shot transformations and flybys).
2. For intricate hero choreography (`S07`–`S14`), show an **interactive HTML moving storyboard (animatic)** or the **start/end keyframe pair** to the human for shape, palette, and trajectory sign-off before spending video generation credits.
3. Never ask the video generator to spell brand logos or slogans inside smoke or metal; render clean visual frames and synchronize crisp HTML/SVG typography and official vector logos on top.
