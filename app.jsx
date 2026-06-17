/* TacticalFit — full build
   Blocked sessions (Prep → Strength → Work Capacity → Durability → Cool-down),
   12-week phase progression, energy-state autoregulation with guardrails,
   per-movement demos, Cycle (sleep + nutrition + readiness), timer, persistence.
   React + ReactDOM are loaded as globals from CDN; this file is transpiled
   to plain JS by esbuild at build time (no in-browser Babel). */
import React, { useState, useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";

/* ── tokens ─────────────────────────────────────────────────────────────── */
const C = {
  bg: "#0A0A0A", panel: "#141414", panel2: "#191919", line: "#262626",
  text: "#F0E6D3", muted: "#8C8472", gold: "#D4A017", red: "#E0503A", green: "#36C46A",
  display: "'Outfit', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace",
};
const STATES = {
  redlined: { key: "redlined", label: "Redlined", color: C.red, glyph: "▁", blurb: "A real warm-up, 15–20 min. Keeps the patterns warm, zero recovery cost." },
  steady:  { key: "steady",  label: "Steady",  color: C.gold, glyph: "▄", blurb: "The default, 30–45 min. Full session at the day's intent." },
  primed:  { key: "primed",  label: "Primed",  color: C.green, glyph: "█", blurb: "Full session, 50–80 min. Extra volume, durability block and finisher unlocked." },
};
const PHASES = [
  { n: "Base",  wk: "Wk 1–4",  load: "RPE 7",                       bump: 0, wc: 0, note: "Groove the patterns, accumulate volume. Leave ~3 reps in the tank." },
  { n: "Build", wk: "Wk 5–8",  load: "RPE 8",                       bump: 1, wc: 1, note: "Add intensity and density. Leave ~2 reps in the tank." },
  { n: "Peak",  wk: "Wk 9–12", load: "RPE 8–9 · heavy top set",     bump: 1, wc: 1, note: "Express strength: heavy top set, then back-off. Sharpen the engine." },
];

/* block-visibility by energy state */
const SHOW = {
  prep:       ["redlined", "steady", "primed"],
  strength:   ["steady", "primed"],
  capacity:   ["steady", "primed"],
  durability: ["steady", "primed"],
  finisher:   ["primed"],
  cooldown:   ["redlined", "steady", "primed"],
};
const BLOCK_LABEL = {
  prep: "Movement Prep", strength: "Strength", capacity: "Work Capacity",
  durability: "Durability", finisher: "Finisher", cooldown: "Cool-down",
};

/* shorthand builders keep the data readable */
const S = (name, pattern, sets, reps, load, rest, x = {}) => ({ kind: "set", name, pattern, sets, reps, load, rest, ...x });
const P = (name, dur, cue) => ({ kind: "prep", name, dur, cue }); // prep / mobility line
const W = (steady, primed, note) => ({ kind: "wc", steady, primed, note }); // work-capacity prescription
const N = (text) => ({ kind: "note", text }); // coaching note line

const McGILL = S("McGill Big 3", "Core", 3, "Curl-up 6 · Side plank 25s/s · Bird dog 8/s", null, "60s", { primedReps: "Curl-up 8 · Side plank 30s/s · Bird dog 10/s" });

/* ── program ────────────────────────────────────────────────────────────── */
const DAYS = [
  {
    id: "mon", dow: "Mon", tag: "Long", type: "train", emphasis: "Level Change · Hinge",
    intent: "Posterior-chain strength, then grip-heavy work capacity. Spine stays neutral all day.",
    blocks: [
      { id: "prep", items: [
        P("World's greatest stretch", "5/side", "open hips + t-spine"),
        P("Hip airport (CARs)", "5/side", "controlled, big circles"),
        P("Glute bridge", "2×12", "ribs down, squeeze top"),
        P("Scap pull-up", "2×8", "wake up the lats"),
        P("Bird dog", "2×8/side", "brace, no hip rock"),
        P("Hip hinge w/ dowel", "2×10", "groove neutral spine"),
      ]},
      { id: "strength", note: "Superset A1/A2; do B1 straight. Brace every rep.", items: [
        S("Trap-bar deadlift", "Level change", 4, 5, "RPE 7", "2–3 min", { strength: true, primedSets: 5, cue: "Reset each rep — no bounce into flexion." }),
        S("DB floor press", "Push", 4, 8, "RPE 7", "90s", { cue: "Pause 1s on the floor." }),
        S("1-arm DB row", "Pull", 3, "10/side", "RPE 7", "75s", { cue: "Full stretch, drive the elbow back." }),
      ]},
      { id: "capacity", items: [
        W("5 rounds for quality (~12 min): KB swing ×15 · RFE split squat ×8/leg · Suitcase carry 30m/side. Rest 60s between rounds.",
          "6 rounds: KB swing ×20 · RFE split squat ×10/leg · Suitcase carry 40m/side. Rest 45s.",
          "Pace it — form over speed. Hips drive the swing, spine neutral on the carry."),
      ]},
      { id: "durability", items: [
        McGILL,
        S("Hip thrust", "Posterior chain", 4, 10, "RPE 7", "60s", { primedOnly: true, cue: "Full lockout, chin tucked." }),
      ]},
      { id: "finisher", items: [
        W(null, "KB swing EMOM ×6 min (15/min) OR sled push 5×20m heavy.", "Low spinal shear, high output. Leave it on the floor."),
      ]},
      { id: "cooldown", items: [
        P("90/90 hip switches", "8/side", "slow"),
        P("Couch stretch", "2×60s/side", "tall, glute on"),
        P("Thread-the-needle", "8/side", "t-spine rotation"),
        P("Box breathing", "5 min", "4-4-4-4, downshift"),
      ]},
    ],
  },
  {
    id: "tue", dow: "Tue", tag: "Short", type: "train", emphasis: "Push · Upper + Z2",
    intent: "Upper-body push/pull strength, a tight core circuit, finish with easy aerobic.",
    blocks: [
      { id: "prep", items: [
        P("Arm circles + band pull-apart", "2×15", "warm the shoulders"),
        P("Scap push-up", "2×10", "protract/retract"),
        P("Wall slides", "2×10", "ribs down, wrists on wall"),
        P("Bodyweight squat", "2×10", "open the hips"),
      ]},
      { id: "strength", note: "A1/A2 superset. Press from a braced, stable base.", items: [
        S("DB bench press", "Push", 4, 6, "RPE 7", "2 min", { strength: true, primedSets: 5, cue: "Elbows ~45°, full ROM." }),
        S("Pull-up / inverted row", "Pull", 4, "6–8", "RPE 7", "2 min", { strength: true, cue: "Dead hang to chin over bar." }),
        S("Seated DB OHP", "Push", 3, 8, "RPE 7", "90s", { primedOnly: true, cue: "No rib flare." }),
        S("Face pull", "Pull", 3, 15, "—", "60s", { primedOnly: true, cue: "Pull to forehead, external rotate." }),
      ]},
      { id: "capacity", items: [
        W("Core circuit ×3: Pallof press ×10/side · Dead bug ×8/side · Suitcase carry 30m/side. Rest 45s.",
          "×4 rounds: Pallof ×12/side + 2s hold · Dead bug ×10/side · Suitcase carry 40m/side.",
          "Anti-movement throughout — resist the twist, resist the sag."),
      ]},
      { id: "durability", items: [
        S("Goblet squat", "Level change", 3, 10, "RPE 6", "60s", { cue: "Keep a vertical torso." }),
      ]},
      { id: "finisher", items: [
        W(null, "Reverse lunge 3×8/leg, controlled.", "Single-leg balance to close."),
      ]},
      { id: "cooldown", items: [
        P("Zone 2", "15 min (primed 20–25)", "nasal-breathing pace, conversational"),
        P("Open-book t-spine", "8/side", "follow the hand with your eyes"),
        P("Pec doorway stretch", "2×30s", "gentle"),
        P("Physiological sighs", "×10", "double inhale, long exhale"),
      ]},
    ],
  },
  {
    id: "wed", dow: "Wed", tag: "Long", type: "train", emphasis: "Engine · Low spinal load",
    intent: "Build the engine with low-shear conditioning. No heavy axial loading today.",
    blocks: [
      { id: "prep", items: [
        P("Bike / row easy", "3 min", "raise core temp"),
        P("Leg swings", "10/side", "front-back + lateral"),
        P("Ankle rockers", "10/side", "knee over toe"),
        P("World's greatest stretch", "5/side", "open everything"),
      ]},
      { id: "strength", note: "Today strength is sub-maximal and movement-quality focused.", items: [
        S("KB swing", "Level change", 5, 15, "moderate", "60s", { strength: true, cue: "Hinge, not squat. Snap the hips." }),
        S("Tempo step-up", "Level change", 3, "10/leg", "RPE 6", "60s", { cue: "3s down, no push off back leg." }),
      ]},
      { id: "capacity", items: [
        W("Intervals: 8 × (40s hard / 80s easy) on bike, row, or ski. Then 3 rounds: Farmer carry 30m + Push-up ×12.",
          "10 × (45s hard / 75s easy). Then 4 rounds: Farmer 40m + Front-rack carry 20m + Push-up ×15. Add sled push 5×20m.",
          "Hard means hard — RPE 8 on the intervals. Carries are grip + posture work."),
      ]},
      { id: "durability", items: [
        S("Inverted / ring row", "Pull", 3, 12, "—", "60s", { cue: "Body rigid, squeeze shoulder blades." }),
        S("Dead bug + side plank", "Core", 3, "Dead bug 8/s · Side plank 25s/s", null, "45s", { primedOnly: true }),
      ]},
      { id: "finisher", items: [
        W(null, "Sled push/drag 6×25m heavy, walk back rest.", "Posterior-chain power, zero spinal load."),
      ]},
      { id: "cooldown", items: [
        P("90/90 hips", "8/side", "slow switches"),
        P("Pigeon", "2×45s/side", "breathe into the hip"),
        P("Calf stretch", "2×30s/side", "straight + bent knee"),
        P("Box breathing", "5 min", "downshift"),
      ]},
    ],
  },
  {
    id: "thu", dow: "Thu", tag: "Skill", type: "active", emphasis: "Dry fire + shooting / ops strength",
    intent: "Build the muscles that run the gun and the body that runs the fight — indoors, no live fire.",
    blocks: [
      { id: "prep", items: [
        P("Jumping jacks", "2 min", "raise temp"),
        P("Arm circles + shoulder dislocates", "×10", "open shoulders"),
        P("Wrist circles", "10/dir", "prep the joints"),
        P("Grip warm-up (towel hang)", "2×20s", "wake the forearms"),
      ]},
      { id: "safety", items: [
        N("SAFETY — every session: If using a LASER CARTRIDGE in a real firearm, clear it, remove ALL live ammo from the room, confirm a safe direction with a real backstop, and verify the chamber empty visually AND physically. A SIRT pistol is inert by design — still run the habit every time. Eye protection on for any laser work."),
      ]},
      { id: "strength", note: "Shooting-strength: grip + a stable platform. These run the gun.", items: [
        S("Grip & support hand", "Shooting muscle", 3, "Farmer hold 40s · Plate pinch 30s · Wrist roller 1 ascent/descent", null, "60s", { primedReps: "+ Captains of Crush 4×5 · heavy KB hold 4×40s", cue: "Crush grip = recoil control." }),
        S("Press-out & shoulder stability", "Shooting muscle", 3, "DB press-out hold 30s · Cuban rotation ×10 · Bottoms-up KB hold 20s/s", null, "60s", { primedReps: "+ Y-T-W raises 3×10", cue: "A still platform shrinks the group." }),
        S("Turkish get-up", "Ops muscle", 4, "2/side", "light–moderate KB", "60s", { primedSets: 5, primedReps: "2/side heavier + Windmill 3×5/side", cue: "The get-off-the-X builder. Eyes on the bell." }),
      ]},
      { id: "capacity", items: [
        W("SIRT / laser-cartridge trigger work: 10 min of slow presses, front-sight focus, full reset each rep. Then par-time drills: draw → 1 shot, 5×5 reps from low ready and from holster.",
          "MantisX or laser-scored: track your trigger-control score over 30 reps. Draw from concealment. Add multi-target transitions and a position change each string.",
          "Trigger press is the whole game. Score it, don't guess it."),
        W("Stress integration ×5 rounds: 8 burpees OR 20 KB swings → 2 physiological sighs → 5 dry reps (SIRT/laser), score the group as HR drops.",
          "×8 rounds, draw from concealment, change position each round.",
          "This is the rep that matters — precision on a jacked-up heart rate."),
      ]},
      { id: "durability", items: [
        W("Positional / barricade ×4: :30 kneeling hold → 5 dry reps → :30 barricade lean → 5 dry reps standing.",
          "×5 rounds, +:15 to holds, low-crawl 10m between rounds. Reload + malfunction clearance EMOM ×10.",
          "Isometric leg + core under a shooting task — operations muscles."),
      ]},
      { id: "cooldown", items: [
        P("T-spine rotations", "8/side", "open the thorax"),
        P("Hip flexor stretch", "2×45s/side", "from the positional work"),
        P("Wrist / forearm stretch", "2×30s", "grip recovery"),
        P("Box breathing", "5 min", "downshift"),
      ]},
    ],
  },
  {
    id: "fri", dow: "Fri", tag: "Long", type: "train", emphasis: "Level Change · Squat + Knee",
    intent: "Knee-dominant strength with dedicated knee-resilience work. Bulletproof the joint.",
    blocks: [
      { id: "prep", items: [
        P("Spanish squat", "2×20s", "knee-friendly quad prep"),
        P("Glute bridge", "2×12", "fire the glutes"),
        P("Ankle rockers", "10/side", "knee over toe"),
        P("Cossack squat", "2×5/side", "open the hips, load the knee"),
        P("Scap pull-up", "2×8", "lat prep"),
      ]},
      { id: "strength", note: "A1 squat then knee work. Heels elevated is fine for depth.", items: [
        S("Front / goblet squat", "Level change", 4, 6, "RPE 7", "2–3 min", { strength: true, primedSets: 5, cue: "Vertical torso, brace, control the descent." }),
        S("Seated DB OHP", "Push", 3, 8, "RPE 7", "90s", { cue: "Glutes + abs tight." }),
        S("Chest-supported row", "Pull", 3, 10, "RPE 7", "75s", { cue: "Pause at the top." }),
      ]},
      { id: "capacity", items: [
        W("Knee circuit ×3: Spanish squat ×12 (2s) · Tempo step-up ×10/leg · Hip thrust ×10. Rest 60s.",
          "×4 rounds, add ATG split squat ×8/side and load the step-ups.",
          "Slow and honest. This is the work that keeps the knee in the fight."),
      ]},
      { id: "durability", items: [
        S("Suitcase carry + dead bug", "Carry / core", 3, "Carry 30m/s · Dead bug 8/s", null, "45s", { primedReps: "Carry 40m/s · Dead bug 10/s" }),
        S("DB RDL", "Posterior chain", 3, 8, "RPE 7", "75s", { primedOnly: true, cue: "Neutral spine, soft knees, hinge." }),
      ]},
      { id: "finisher", items: [
        W(null, "Backward sled drag 4×20m OR Tibialis raise 3×20 + ATG calf raise 3×15.", "Knees-over-toes close — tendon health."),
      ]},
      { id: "cooldown", items: [
        P("Couch stretch", "2×60s/side", "hip flexor + quad"),
        P("Quad stretch", "2×30s/side", "standing, tall"),
        P("Calf stretch", "2×30s/side", "both knee angles"),
        P("Box breathing", "5 min", "downshift"),
      ]},
    ],
  },
  {
    id: "sat", dow: "Sat", tag: "Long", type: "train", emphasis: "Pull · Aerobic + Durability",
    intent: "Pulling strength, a long aerobic piece, and a full-body durability circuit. The weekly capstone.",
    blocks: [
      { id: "prep", items: [
        P("Brisk walk", "5 min", "ease in"),
        P("Leg swings", "10/side", "loosen the hips"),
        P("Hip airport", "5/side", "controlled"),
        P("Band pull-apart", "2×15", "upper-back prep"),
      ]},
      { id: "strength", note: "Pull-focused. Own the full range.", items: [
        S("Pull-up", "Pull", 4, "6–8", "RPE 7", "2 min", { strength: true, primedSets: 5, cue: "Add load if 8 is easy." }),
        S("1-arm DB row", "Pull", 3, "10/side", "RPE 7", "75s", { cue: "Big stretch at the bottom." }),
        S("Push-up + dip", "Push", 3, "Push-up max−2 · Dip ×8", "—", "75s", { primedReps: "Weighted dip 4×6 + Push-up max−2", cue: "Keep the push honest." }),
      ]},
      { id: "capacity", items: [
        W("Aerobic: 45 min ruck @ 25–35 lb OR 30 min easy run (Zone 2). Nasal-breathing pace.",
          "60 min ruck @ 35 lb OR 40 min run. Negative-split the back half.",
          "This is base, not a race. Posture stays tall under the ruck."),
      ]},
      { id: "durability", items: [
        W("Durability circuit ×3: Step-ups ×20 · Push-ups ×15 · Bird dog ×10/s · Suitcase carry 30m/s.",
          "×4 rounds + Turkish get-up 2/side.",
          "Full-body glue work — the stuff that keeps you durable for decades."),
        S("Side plank + Pallof", "Core", 3, "Side plank 25s/s · Pallof 10/s", null, "45s", { primedOnly: true }),
      ]},
      { id: "cooldown", items: [
        P("Lower-body stretch series", "5 min", "hips, quads, hams, calves"),
        P("Pigeon", "2×60s/side", "deep hip release"),
        P("Legs up the wall", "5 min", "drain the legs"),
        P("Box breathing", "5 min", "downshift"),
      ]},
    ],
  },
  {
    id: "sun", dow: "Sun", tag: "Rest", type: "rest", emphasis: "Restore — programmed, not a cop-out",
    intent: "Full parasympathetic downshift. Recovery is training.",
    blocks: [
      { id: "cooldown", items: [
        P("Full mobility flow", "20 min", "move through every joint"),
        P("90/90 + couch stretch", "5 min", "hips"),
        P("Thread-the-needle + pigeon", "5 min", "t-spine + hips"),
        P("Legs up the wall", "8 min", "circulation"),
        P("Box breathing", "10 min", "deep downshift"),
        P("Optional easy walk or Z2", "30 min", "only if it feels restorative"),
      ]},
    ],
  },
];

/* ── exercise demo library (YouTube searches scoped to trusted coaches) ──── */
const EX = [
  { m: "trap-bar", name: "Trap-bar deadlift", coach: "Squat University", q: "trap bar deadlift technique squat university" },
  { m: "split squat", name: "RFE / Bulgarian split squat", coach: "Squat University", q: "rear foot elevated split squat form" },
  { m: "suitcase carry", name: "Suitcase carry", coach: "Squat University", q: "suitcase carry anti lateral flexion core" },
  { m: "curl-up", name: "McGill curl-up", coach: "Dr. Stuart McGill", q: "mcgill curl up big 3" },
  { m: "side plank", name: "Side plank (McGill)", coach: "Dr. Stuart McGill", q: "mcgill side plank big 3 form" },
  { m: "bird dog", name: "Bird dog", coach: "Squat University", q: "bird dog exercise form squat university" },
  { m: "dead bug", name: "Dead bug", coach: "Squat University", q: "dead bug core exercise form" },
  { m: "pallof", name: "Pallof press", coach: "Squat University", q: "pallof press anti rotation form" },
  { m: "sled", name: "Sled push / drag", coach: "—", q: "sled push drag technique" },
  { m: "kb swing", name: "Kettlebell swing", coach: "StrongFirst", q: "kettlebell swing hardstyle technique strongfirst" },
  { m: "bench press", name: "DB bench press", coach: "Jeff Nippard", q: "dumbbell bench press form jeff nippard" },
  { m: "floor press", name: "DB floor press", coach: "Jeff Nippard", q: "dumbbell floor press form" },
  { m: "pull-up", name: "Pull-up", coach: "Jeff Nippard", q: "pull up technique jeff nippard" },
  { m: "db row", name: "1-arm DB row", coach: "Jeff Nippard", q: "single arm dumbbell row form" },
  { m: "chest-supported", name: "Chest-supported row", coach: "Jeff Nippard", q: "chest supported dumbbell row form" },
  { m: "inverted / ring row", name: "Inverted / ring row", coach: "—", q: "inverted row ring row form" },
  { m: "ring row", name: "Inverted / ring row", coach: "—", q: "inverted row ring row form" },
  { m: "face pull", name: "Face pull", coach: "Jeff Nippard", q: "face pull form jeff nippard" },
  { m: "scap pull-up", name: "Scapular pull-up", coach: "—", q: "scapular pull up form" },
  { m: "scap push-up", name: "Scap push-up", coach: "—", q: "scapular push up form" },
  { m: "push-up", name: "Push-up", coach: "Jeff Nippard", q: "push up proper form jeff nippard" },
  { m: "pike push-up", name: "Pike push-up", coach: "—", q: "pike push up form" },
  { m: "dip", name: "Dips", coach: "—", q: "dips form chest triceps" },
  { m: "ohp", name: "Overhead press", coach: "Jeff Nippard", q: "overhead press dumbbell form" },
  { m: "band pull-apart", name: "Band pull-apart", coach: "Jeff Nippard", q: "band pull apart form" },
  { m: "farmer", name: "Farmer carry", coach: "Squat University", q: "farmer carry technique" },
  { m: "front-rack", name: "Front-rack carry", coach: "—", q: "front rack carry kettlebell" },
  { m: "goblet", name: "Goblet squat", coach: "Squat University", q: "goblet squat form squat university" },
  { m: "front / goblet squat", name: "Front squat", coach: "Jeff Nippard", q: "front squat technique" },
  { m: "front squat", name: "Front squat", coach: "Jeff Nippard", q: "front squat technique" },
  { m: "spanish squat", name: "Spanish squat", coach: "Knees Over Toes (ATG)", q: "spanish squat knees over toes guy" },
  { m: "cossack", name: "Cossack squat", coach: "Knees Over Toes (ATG)", q: "cossack squat mobility knees over toes" },
  { m: "atg split", name: "ATG split squat", coach: "Knees Over Toes (ATG)", q: "atg split squat knees over toes" },
  { m: "tibialis", name: "Tibialis raise", coach: "Knees Over Toes (ATG)", q: "tibialis raise knees over toes guy" },
  { m: "calf raise", name: "ATG calf raise", coach: "Knees Over Toes (ATG)", q: "atg calf raise knees over toes" },
  { m: "step-up", name: "Step-up", coach: "Knees Over Toes (ATG)", q: "step up exercise knees over toes" },
  { m: "hip thrust", name: "Hip thrust", coach: "Bret Contreras", q: "hip thrust form bret contreras" },
  { m: "glute bridge", name: "Glute bridge", coach: "Bret Contreras", q: "glute bridge form bret contreras" },
  { m: "rdl", name: "Romanian deadlift", coach: "Jeff Nippard", q: "romanian deadlift dumbbell neutral spine form" },
  { m: "reverse lunge", name: "Reverse lunge", coach: "—", q: "reverse lunge form" },
  { m: "kb deadlift", name: "Kettlebell deadlift", coach: "StrongFirst", q: "kettlebell deadlift form" },
  { m: "get-up", name: "Turkish get-up", coach: "StrongFirst", q: "turkish get up technique strongfirst" },
  { m: "windmill", name: "Kettlebell windmill", coach: "StrongFirst", q: "kettlebell windmill form" },
  { m: "bottoms-up", name: "Bottoms-up KB press/hold", coach: "StrongFirst", q: "bottoms up kettlebell press stability" },
  { m: "cuban", name: "Cuban press / rotation", coach: "—", q: "cuban press rotation shoulder" },
  { m: "y-t-w", name: "Y-T-W raises", coach: "—", q: "ytw raises shoulder rear delt" },
  { m: "press-out", name: "Isometric press-out", coach: "—", q: "isometric press out shoulder stability" },
  { m: "towel hang", name: "Towel hang (grip)", coach: "—", q: "towel hang grip strength" },
  { m: "plate pinch", name: "Plate pinch (grip)", coach: "—", q: "plate pinch grip strength" },
  { m: "wrist roller", name: "Wrist roller", coach: "—", q: "wrist roller forearm exercise" },
  { m: "captains of crush", name: "Gripper trainer (CoC)", coach: "—", q: "captains of crush gripper training" },
  { m: "dead hang", name: "Dead hang", coach: "—", q: "dead hang shoulder grip benefits" },
  { m: "world's greatest", name: "World's greatest stretch", coach: "—", q: "worlds greatest stretch mobility drill" },
  { m: "90/90", name: "90/90 hip switch", coach: "Squat University", q: "90 90 hip switch mobility" },
  { m: "couch stretch", name: "Couch stretch", coach: "Kelly Starrett", q: "couch stretch kelly starrett" },
  { m: "pigeon", name: "Pigeon stretch", coach: "—", q: "pigeon pose hip stretch" },
  { m: "thread-the-needle", name: "Thread the needle", coach: "—", q: "thread the needle thoracic mobility" },
  { m: "hip airport", name: "Hip airport (CARs)", coach: "Squat University", q: "hip airport 90 90 mobility drill" },
  { m: "hip hinge", name: "Hip hinge (dowel)", coach: "Squat University", q: "hip hinge dowel drill neutral spine" },
  { m: "leg swing", name: "Leg swings", coach: "—", q: "leg swings dynamic warm up" },
  { m: "ankle rock", name: "Ankle rockers", coach: "Squat University", q: "ankle mobility rockers dorsiflexion" },
  { m: "open-book", name: "Open-book t-spine", coach: "Squat University", q: "open book thoracic spine mobility" },
  { m: "wall slide", name: "Wall slides", coach: "—", q: "wall slides shoulder mobility" },
  { m: "pec", name: "Doorway pec stretch", coach: "—", q: "doorway pec stretch" },
  { m: "quad stretch", name: "Standing quad stretch", coach: "—", q: "standing quad stretch" },
  { m: "calf stretch", name: "Calf stretch", coach: "—", q: "calf stretch gastrocnemius soleus" },
  { m: "legs up the wall", name: "Legs up the wall", coach: "—", q: "legs up the wall pose recovery" },
  { m: "shoulder dislocate", name: "Shoulder dislocates", coach: "—", q: "shoulder dislocates band warm up" },
  { m: "box breathing", name: "Box breathing", coach: "—", q: "box breathing technique navy seal" },
  { m: "physiological sigh", name: "Physiological sigh", coach: "Andrew Huberman", q: "physiological sigh huberman" },
  { m: "zone 2", name: "Zone 2 cardio", coach: "Peter Attia", q: "zone 2 training explained peter attia" },
  { m: "ruck", name: "Rucking form", coach: "GORUCK", q: "rucking technique posture goruck" },
  { m: "burpee", name: "Burpee", coach: "—", q: "burpee proper form" },
  // dry fire (Sage Dynamics = Ryan's referenced source)
  { m: "presentation", name: "Draw & presentation (dry)", coach: "Sage Dynamics", q: "dry fire pistol presentation drill sage dynamics" },
  { m: "concealment", name: "Draw from concealment (dry)", coach: "Sage Dynamics", q: "dry fire draw from concealment sage dynamics" },
  { m: "trigger", name: "Trigger control (dry)", coach: "Sage Dynamics", q: "dry fire trigger control drill sage dynamics" },
  { m: "reload", name: "Reload drills (dry)", coach: "Sage Dynamics", q: "dry fire reload drills pistol sage dynamics" },
  { m: "malfunction", name: "Malfunction clearance (dry)", coach: "Sage Dynamics", q: "dry fire malfunction clearance drill" },
  { m: "kneeling", name: "Kneeling shooting position", coach: "Sage Dynamics", q: "kneeling shooting position pistol sage dynamics" },
  { m: "sirt", name: "SIRT pistol drills", coach: "Next Level Training", q: "SIRT pistol dry fire training drills" },
  { m: "laser", name: "Laser-cartridge dry fire", coach: "—", q: "laser cartridge dry fire training itarget" },
  { m: "mantis", name: "MantisX scored dry fire", coach: "MantisX", q: "mantis x dry fire training drills" },
  { m: "par-time", name: "Par-time drill (dry)", coach: "—", q: "dry fire par time drill timer" },
  { m: "low-crawl", name: "Low crawl", coach: "—", q: "low crawl tactical movement technique" },
  { m: "barricade", name: "Barricade / positional shooting", coach: "Sage Dynamics", q: "barricade shooting positions dry fire" },
];
function getDemos(text) {
  if (!text) return [];
  const t = (" " + text + " ").toLowerCase();
  const out = [], seen = new Set();
  for (const e of EX) {
    if (t.includes(e.m) && !seen.has(e.name)) { seen.add(e.name); out.push({ name: e.name, coach: e.coach, url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(e.q) }); }
  }
  return out;
}

/* ── persistence ───────────────────────────────────────────────────────── */
const KEY = "tacticalfit-v1";
function loadStore() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function saveStore(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

/* ── readiness ─────────────────────────────────────────────────────────── */
function scoreReadiness(r) {
  if (!r) return null;
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const sleep = clamp(((r.sleep - 3) / 5) * 100);
  const sore = ((5 - r.soreness) / 4) * 100;
  const mood = ((r.mood - 1) / 4) * 100;
  const motiv = ((r.motivation - 1) / 4) * 100;
  return Math.round(0.35 * sleep + 0.3 * sore + 0.15 * mood + 0.2 * motiv);
}
function suggestState(score) { if (score == null) return "steady"; if (score < 40) return "redlined"; if (score < 75) return "steady"; return "primed"; }

/* prescription line for a strength set, given phase + state */
function setLine(item, phase, state) {
  let sets = item.sets;
  if (state === "primed" && item.primedSets) sets = item.primedSets;
  if (item.strength) sets += PHASES[phase].bump;
  const reps = (state === "primed" && item.primedReps) ? item.primedReps : item.reps;
  const load = item.strength ? PHASES[phase].load : item.load;
  const parts = [];
  if (typeof reps === "string" && /[a-z]/i.test(reps)) parts.push(reps); // descriptive reps (circuits)
  else parts.push(sets + " × " + reps);
  if (load && load !== "—") parts.push(load);
  if (item.rest) parts.push("rest " + item.rest);
  if (typeof reps === "string" && /[a-z]/i.test(reps)) return (sets > 1 ? sets + " rounds: " : "") + parts.join(" · ");
  return parts.join(" · ");
}

/* ── App ───────────────────────────────────────────────────────────────── */
function App() {
  const [store, setStore] = useState(loadStore);
  useEffect(() => saveStore(store), [store]);
  const set = (patch) => setStore((s) => ({ ...s, ...patch }));

  const [view, setView] = useState("today");
  const [dayIdx, setDayIdx] = useState(() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; }); // Mon=0 … Sun=6
  const [friction, setFriction] = useState(null);
  const [demo, setDemo] = useState(null);

  const phase = store.phase ?? 0;
  const day = DAYS[dayIdx];
  const stateByDay = store.stateByDay || {};
  const sel = stateByDay[day.id] || "steady";
  const completedByDay = store.completedByDay || {};
  const doneByDay = store.doneByDay || {};
  const readinessByDay = store.readinessByDay || {};

  const stats = useMemo(() => {
    let completed = 0, build = 0, redlined = 0, buildStreak = 0, consistStreak = 0, liveB = true, liveC = true;
    for (const d of DAYS) {
      const done = completedByDay[d.id];
      if (!done) { liveB = false; liveC = false; continue; }
      completed++; if (liveC) consistStreak++;
      if (d.type === "rest") { if (liveB) buildStreak++; continue; }
      if (done === "redlined") { redlined++; liveB = false; } else { build++; if (liveB) buildStreak++; }
    }
    return { completed, build, redlined, buildStreak, consistStreak };
  }, [completedByDay]);

  const weekRedlined = useMemo(() => DAYS.filter((d) => completedByDay[d.id] === "redlined" && d.id !== day.id).length, [completedByDay, day.id]);

  function pickState(k) {
    if (k !== "redlined" || day.type === "rest") { set({ stateByDay: { ...stateByDay, [day.id]: k } }); return; }
    const sc = scoreReadiness(readinessByDay[day.id]);
    const green = sc != null && sc >= 60, third = weekRedlined >= 2;
    if (green || third) setFriction({ dayId: day.id, third, green, score: sc });
    else set({ stateByDay: { ...stateByDay, [day.id]: "redlined" } });
  }
  function setReadiness(r) { set({ readinessByDay: { ...readinessByDay, [day.id]: r } }); }
  function toggleDone(itemKey) {
    const cur = new Set(doneByDay[day.id] || []);
    cur.has(itemKey) ? cur.delete(itemKey) : cur.add(itemKey);
    set({ doneByDay: { ...doneByDay, [day.id]: [...cur] } });
  }
  function completeSession() { set({ completedByDay: { ...completedByDay, [day.id]: day.type === "rest" ? "rest" : sel } }); }
  function openDemo(title, text) { setDemo({ title, moves: getDemos(text), q: title + " form technique" }); }

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100dvh", fontFamily: C.display, paddingBottom: 78 }}>
      <Header day={day} dayIdx={dayIdx} setDayIdx={setDayIdx} stats={stats} phase={phase} />
      <div style={{ maxWidth: 540, margin: "0 auto", padding: "0 16px" }}>
        {view === "today" && <Today day={day} sel={sel} phase={phase} pickState={pickState}
          readiness={readinessByDay[day.id]} setReadiness={setReadiness}
          done={new Set(doneByDay[day.id] || [])} toggleDone={toggleDone}
          completed={completedByDay[day.id]} completeSession={completeSession} onDemo={openDemo} />}
        {view === "program" && <Program phase={phase} setPhase={(p) => set({ phase: p })} setDayIdx={(i) => { setDayIdx(i); setView("today"); }} completedByDay={completedByDay} stateByDay={stateByDay} />}
        {view === "cycle" && <Cycle store={store} set={set} />}
        {view === "timer" && <Timer />}
        {view === "stats" && <Stats stats={stats} completedByDay={completedByDay} resetWeek={() => set({ completedByDay: {}, doneByDay: {}, stateByDay: {} })} />}
      </div>
      {friction && <Friction f={friction} onCancel={() => setFriction(null)}
        onConfirm={() => { set({ stateByDay: { ...stateByDay, [friction.dayId]: "redlined" } }); setFriction(null); }}
        onSteady={() => { set({ stateByDay: { ...stateByDay, [friction.dayId]: "steady" } }); setFriction(null); }} />}
      {demo && <DemoSheet demo={demo} onClose={() => setDemo(null)} />}
      <Nav view={view} setView={setView} />
    </div>
  );
}

/* ── Header ─────────────────────────────────────────────────────────────── */
function Header({ day, dayIdx, setDayIdx, stats, phase }) {
  return (
    <div style={{ position: "sticky", top: 0, zIndex: 20, background: C.bg, borderBottom: "1px solid " + C.line }}>
      <div style={{ maxWidth: 540, margin: "0 auto", padding: "14px 16px 10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 2, color: C.gold, fontWeight: 700 }}>TACTICALFIT</span>
          <span style={{ fontFamily: C.mono, fontSize: 10, color: C.muted }}>{PHASES[phase].n.toUpperCase()} · BUILD <b style={{ color: C.green }}>{stats.buildStreak}</b> · STREAK <b style={{ color: C.text }}>{stats.consistStreak}</b></span>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 10, overflowX: "auto" }}>
          {DAYS.map((d, i) => { const on = i === dayIdx; return (
            <button key={d.id} className="tf-tap" onClick={() => setDayIdx(i)}
              style={{ flex: 1, minWidth: 40, padding: "7px 0", borderRadius: 8, border: "1px solid " + (on ? C.gold : C.line), background: on ? C.gold : "transparent", color: on ? "#000" : C.muted, fontFamily: C.mono, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{d.dow}</button>
          ); })}
        </div>
      </div>
    </div>
  );
}

/* ── Today ──────────────────────────────────────────────────────────────── */
function Today({ day, sel, phase, pickState, readiness, setReadiness, done, toggleDone, completed, completeSession, onDemo }) {
  const isRest = day.type === "rest";
  const blocks = day.blocks.filter((b) => (b.id === "safety") || (SHOW[b.id] || ["steady", "primed"]).includes(sel));
  return (
    <div className="tf-fade">
      <div style={{ padding: "16px 0 6px" }}>
        <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.gold }}>{day.tag.toUpperCase()} · {day.dow.toUpperCase()}</div>
        <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, marginTop: 4 }}>{day.emphasis}</h1>
        <p style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.5, marginTop: 6 }}>{day.intent}</p>
      </div>

      {!isRest && <Readiness readiness={readiness} setReadiness={setReadiness} pickState={pickState} />}
      {!isRest && <StateSelector sel={sel} pickState={pickState} />}

      {blocks.map((b) => <BlockView key={b.id} block={b} sel={sel} phase={phase} done={done} toggleDone={toggleDone} onDemo={onDemo} />)}

      <button className="tf-tap" onClick={completeSession}
        style={{ width: "100%", marginTop: 18, padding: "15px 0", borderRadius: 12, border: "none", cursor: "pointer",
          background: completed ? C.panel2 : (isRest ? C.gold : STATES[sel].color), color: completed ? C.green : "#000", fontFamily: C.mono, fontWeight: 700, fontSize: 14, letterSpacing: 1 }}>
        {completed ? "✓ LOGGED — " + String(completed).toUpperCase() : isRest ? "LOG RESTORE DAY" : "COMPLETE — " + STATES[sel].label.toUpperCase()}
      </button>
      {completed === "redlined" && <p style={{ fontSize: 12, color: C.red, textAlign: "center", marginTop: 8, fontFamily: C.mono }}>Build streak reset. Consistency held.</p>}
    </div>
  );
}

function BlockView({ block, sel, phase, done, toggleDone, onDemo }) {
  if (block.id === "safety") {
    const t = block.items[0].text;
    return (
      <div style={{ background: "#1C0F0C", border: "1px solid " + C.red, borderRadius: 12, padding: 14, marginTop: 14 }}>
        <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1, color: C.red, fontWeight: 700 }}>⚠ SAFETY CHECK</div>
        <p style={{ fontSize: 13, lineHeight: 1.55, marginTop: 6 }}>{t}</p>
      </div>
    );
  }
  const items = block.items.filter((it) => !(it.primedOnly && sel !== "primed"));
  if (!items.length) return null;
  const accent = STATES[sel].color;
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: accent, fontWeight: 700 }}>{BLOCK_LABEL[block.id].toUpperCase()}</span>
        <span style={{ flex: 1, height: 1, background: C.line }} />
      </div>
      {block.note && <p style={{ fontSize: 12, color: C.muted, fontStyle: "italic", marginBottom: 8, lineHeight: 1.45 }}>{block.note}</p>}
      {items.map((it, i) => <ItemRow key={i} it={it} sel={sel} phase={phase} done={done} toggleDone={toggleDone} onDemo={onDemo} accent={accent} blockId={block.id} />)}
    </div>
  );
}

function ItemRow({ it, sel, phase, done, toggleDone, onDemo, accent, blockId }) {
  const key = blockId + ":" + it.name;
  const isDone = done.has(key);
  if (it.kind === "prep") {
    const demos = getDemos(it.name);
    return (
      <div className="tf-tap" onClick={() => toggleDone(key)} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleDone(key); } }}
        style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", background: C.panel, border: "1px solid " + (isDone ? accent : C.line), borderRadius: 10, padding: "11px 13px", marginBottom: 7, opacity: isDone ? 0.55 : 1 }}>
        <Check on={isDone} accent={accent} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
            <button onClick={(e) => { e.stopPropagation(); onDemo(it.name, it.name); }} style={nameBtn(isDone)}>
              {it.name}{demos.length > 0 && <span style={{ color: accent, fontSize: 10, textDecoration: "none" }}>▶</span>}
            </button>
            <span style={{ fontFamily: C.mono, fontSize: 12, color: C.text, flexShrink: 0 }}>{it.dur}</span>
          </div>
          {it.cue && <p style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{it.cue}</p>}
        </div>
      </div>
    );
  }
  if (it.kind === "wc") {
    const text = sel === "primed" && it.primed ? it.primed : it.steady;
    if (!text) return null;
    const demos = getDemos(text);
    return (
      <div className="tf-tap" onClick={() => toggleDone(key)} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleDone(key); } }}
        style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", background: C.panel, border: "1px solid " + (isDone ? accent : C.line), borderRadius: 10, padding: "13px", marginBottom: 7, opacity: isDone ? 0.55 : 1 }}>
        <Check on={isDone} accent={accent} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 14, lineHeight: 1.55, textDecoration: isDone ? "line-through" : "none" }}>{text}</p>
          {it.note && <p style={{ fontSize: 12, color: C.muted, fontStyle: "italic", marginTop: 4 }}>{it.note}</p>}
          {PHASES[phase].wc > 0 && <p style={{ fontSize: 11, color: C.gold, fontFamily: C.mono, marginTop: 4 }}>{PHASES[phase].n}: +{PHASES[phase].wc} round</p>}
          {demos.length > 0 && <DemoChips demos={demos} />}
        </div>
      </div>
    );
  }
  if (it.kind === "note") return null;
  // strength set
  const demos = getDemos(it.name);
  return (
    <div className="tf-tap" onClick={() => toggleDone(key)} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleDone(key); } }}
      style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", background: C.panel, border: "1px solid " + (isDone ? accent : C.line), borderRadius: 10, padding: "13px", marginBottom: 7, opacity: isDone ? 0.55 : 1 }}>
      <Check on={isDone} accent={accent} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
          <button onClick={(e) => { e.stopPropagation(); onDemo(it.name, it.name); }} style={nameBtn(isDone)}>
            {it.name}{demos.length > 0 && <span style={{ color: accent, fontSize: 10, textDecoration: "none" }}>▶</span>}
          </button>
          <span style={{ fontFamily: C.mono, fontSize: 10, color: C.muted, flexShrink: 0 }}>{it.pattern}</span>
        </div>
        <p style={{ fontFamily: C.mono, fontSize: 13, color: C.text, marginTop: 4 }}>{setLine(it, phase, sel)}</p>
        {it.cue && <p style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{it.cue}</p>}
      </div>
    </div>
  );
}
const nameBtn = (done) => ({ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left", fontFamily: C.display, fontWeight: 700, fontSize: 15, color: C.text, textDecoration: done ? "line-through" : "underline", textDecorationStyle: "dotted", textDecorationColor: C.muted, textUnderlineOffset: 4, display: "inline-flex", alignItems: "center", gap: 6 });
function Check({ on, accent }) {
  return <div style={{ width: 20, height: 20, borderRadius: 6, marginTop: 1, flexShrink: 0, border: "2px solid " + (on ? accent : C.muted), background: on ? accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontSize: 13, fontWeight: 800 }}>{on ? "✓" : ""}</div>;
}
function DemoChips({ demos }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
      {demos.map((d) => <a key={d.name} href={d.url} target="_blank" rel="noopener noreferrer" className="tf-tap" onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: C.mono, fontSize: 11, textDecoration: "none", color: C.gold, border: "1px solid " + C.line, borderRadius: 999, padding: "5px 10px", display: "inline-flex", alignItems: "center", gap: 5 }}>▶ <span style={{ color: C.muted }}>{d.name}</span></a>)}
    </div>
  );
}

/* ── Energy selector ──────────────────────────────────────────────────────── */
function StateSelector({ sel, pickState }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.muted, marginBottom: 8 }}>ENERGY TODAY</div>
      <div style={{ display: "flex", gap: 8 }}>
        {Object.values(STATES).map((st) => { const on = sel === st.key; return (
          <button key={st.key} className="tf-tap" onClick={() => pickState(st.key)} style={{ flex: 1, padding: "12px 6px", borderRadius: 12, cursor: "pointer", textAlign: "center", border: "1.5px solid " + (on ? st.color : C.line), background: on ? st.color + "1A" : C.panel }}>
            <div style={{ fontFamily: C.mono, fontSize: 18, color: st.color, lineHeight: 1 }}>{st.glyph}</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: on ? st.color : C.text }}>{st.label}</div>
          </button>
        ); })}
      </div>
      <p style={{ fontSize: 12.5, color: C.muted, marginTop: 8, lineHeight: 1.45 }}>{STATES[sel].blurb}</p>
    </div>
  );
}

/* ── Readiness ─────────────────────────────────────────────────────────── */
function Readiness({ readiness, setReadiness, pickState }) {
  const [open, setOpen] = useState(false);
  const score = scoreReadiness(readiness);
  const sugg = suggestState(score);
  const r = readiness || { sleep: 7, soreness: 2, mood: 3, motivation: 3 };
  const upd = (k, v) => setReadiness({ ...r, [k]: v });
  const col = score == null ? C.muted : score < 40 ? C.red : score < 75 ? C.gold : C.green;
  if (!open) return (
    <button className="tf-tap" onClick={() => setOpen(true)} style={{ width: "100%", marginTop: 14, padding: "12px 14px", borderRadius: 12, cursor: "pointer", textAlign: "left", background: C.panel, border: "1px solid " + C.line, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: C.mono, fontSize: 12, color: C.muted }}>READINESS</span>
      <span style={{ fontFamily: C.mono, fontWeight: 700, color: col }}>{score ?? "—"} · suggests {STATES[sugg].label}</span>
    </button>
  );
  return (
    <div style={{ marginTop: 14, background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
        <span style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.muted }}>MORNING READINESS</span>
        <span style={{ fontFamily: C.mono, fontSize: 22, fontWeight: 700, color: col }}>{score ?? "—"}</span>
      </div>
      <Slider label="Sleep" val={r.sleep} min={3} max={9} step={0.5} unit="h" onChange={(v) => upd("sleep", v)} />
      <Scale label="Soreness" val={r.soreness} onChange={(v) => upd("soreness", v)} lo="none" hi="wrecked" />
      <Scale label="Mood" val={r.mood} onChange={(v) => upd("mood", v)} lo="low" hi="good" />
      <Scale label="Drive" val={r.motivation} onChange={(v) => upd("motivation", v)} lo="flat" hi="fired up" />
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button className="tf-tap" onClick={() => { pickState(sugg); setOpen(false); }} style={{ flex: 1, padding: "11px 0", borderRadius: 10, border: "none", cursor: "pointer", background: STATES[sugg].color, color: "#000", fontFamily: C.mono, fontWeight: 700, fontSize: 13 }}>USE {STATES[sugg].label.toUpperCase()}</button>
        <button className="tf-tap" onClick={() => setOpen(false)} style={{ padding: "11px 16px", borderRadius: 10, border: "1px solid " + C.line, cursor: "pointer", background: "transparent", color: C.muted, fontFamily: C.mono, fontSize: 13 }}>DONE</button>
      </div>
    </div>
  );
}
function Slider({ label, val, min, max, step, unit, onChange }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}><span style={{ color: C.muted }}>{label}</span><span style={{ fontFamily: C.mono, color: C.text }}>{val}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={val} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ width: "100%", accentColor: C.gold }} />
    </div>
  );
}
function Scale({ label, val, onChange, lo, hi }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}><span style={{ color: C.muted }}>{label}</span><span style={{ fontFamily: C.mono, fontSize: 11, color: C.muted }}>{lo} → {hi}</span></div>
      <div style={{ display: "flex", gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => { const on = val === n; return (
          <button key={n} className="tf-tap" onClick={() => onChange(n)} style={{ flex: 1, padding: "9px 0", borderRadius: 8, cursor: "pointer", fontFamily: C.mono, fontWeight: 700, fontSize: 13, border: "1px solid " + (on ? C.gold : C.line), background: on ? C.gold : C.panel2, color: on ? "#000" : C.muted }}>{n}</button>
        ); })}
      </div>
    </div>
  );
}

/* ── Friction ─────────────────────────────────────────────────────────────── */
function Friction({ f, onCancel, onConfirm, onSteady }) {
  const [reason, setReason] = useState(null);
  const reasons = ["Sleep debt", "Pain / tweak", "Low motivation", "Schedule crunch"];
  const blocked = f.third && !reason;
  return (
    <div onClick={onCancel} style={sheetWrap(40)}>
      <div onClick={(e) => e.stopPropagation()} className="tf-fade" style={sheet(C.red)}>
        <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.red, fontWeight: 700 }}>HOLD ON</div>
        <h2 style={{ fontSize: 19, fontWeight: 800, marginTop: 6, lineHeight: 1.2 }}>{f.green ? "Your readiness is green." : "Third reset this week."}</h2>
        <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.5, marginTop: 8 }}>{f.green ? "Readiness scored " + f.score + ". Redlined is built for low-readiness days — not green ones. Reset anyway?" : "Resets are a release valve, not the plan. Logging Redlined resets your Build streak. What's driving it?"}</p>
        {f.third && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>{reasons.map((rs) => <button key={rs} className="tf-tap" onClick={() => setReason(rs)} style={{ padding: "9px 12px", borderRadius: 999, cursor: "pointer", fontFamily: C.mono, fontSize: 12, border: "1px solid " + (reason === rs ? C.gold : C.line), background: reason === rs ? C.gold : "transparent", color: reason === rs ? "#000" : C.muted }}>{rs}</button>)}</div>}
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button className="tf-tap" onClick={onSteady} style={{ flex: 1, padding: "13px 0", borderRadius: 12, border: "none", cursor: "pointer", background: C.gold, color: "#000", fontFamily: C.mono, fontWeight: 700, fontSize: 13 }}>TRAIN STEADY INSTEAD</button>
          <button className="tf-tap" disabled={blocked} onClick={onConfirm} style={{ padding: "13px 16px", borderRadius: 12, cursor: blocked ? "not-allowed" : "pointer", background: "transparent", border: "1px solid " + (blocked ? C.line : C.red), color: blocked ? C.line : C.red, fontFamily: C.mono, fontWeight: 700, fontSize: 13 }}>RESET</button>
        </div>
      </div>
    </div>
  );
}

/* ── DemoSheet ─────────────────────────────────────────────────────────────── */
function DemoSheet({ demo, onClose }) {
  const has = demo.moves && demo.moves.length > 0;
  const fb = "https://www.youtube.com/results?search_query=" + encodeURIComponent(demo.q);
  return (
    <div onClick={onClose} style={sheetWrap(45)}>
      <div onClick={(e) => e.stopPropagation()} className="tf-fade" style={{ ...sheet(C.gold), maxHeight: "80vh", overflowY: "auto" }}>
        <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.gold, fontWeight: 700 }}>DEMOS</div>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginTop: 4, marginBottom: 12 }}>{demo.title}</h2>
        {has ? demo.moves.map((m) => <a key={m.name} href={m.url} target="_blank" rel="noopener noreferrer" className="tf-tap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, textDecoration: "none", background: C.panel2, border: "1px solid " + C.line, borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
          <div><div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{m.name}</div><div style={{ fontFamily: C.mono, fontSize: 11, color: C.muted, marginTop: 2 }}>{m.coach !== "—" ? m.coach : "demo search"}</div></div>
          <span style={{ fontFamily: C.mono, fontSize: 12, color: C.gold, flexShrink: 0 }}>Watch ▶</span></a>) : (
          <a href={fb} target="_blank" rel="noopener noreferrer" className="tf-tap" style={{ display: "block", textDecoration: "none", background: C.panel2, border: "1px solid " + C.line, borderRadius: 10, padding: "12px 14px", color: C.gold, fontFamily: C.mono, fontSize: 13 }}>Search “{demo.title}” on YouTube ▶</a>
        )}
        <p style={{ fontSize: 11.5, color: C.muted, fontFamily: C.mono, marginTop: 10, lineHeight: 1.4 }}>Opens YouTube, scoped to a trusted coach. Pick the clip that fits your setup.</p>
        <button className="tf-tap" onClick={onClose} style={{ width: "100%", marginTop: 12, padding: "12px 0", borderRadius: 10, border: "1px solid " + C.line, background: "transparent", color: C.muted, fontFamily: C.mono, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>CLOSE</button>
      </div>
    </div>
  );
}
const sheetWrap = (z) => ({ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: z, display: "flex", alignItems: "flex-end", justifyContent: "center" });
const sheet = (border) => ({ background: C.panel, border: "1px solid " + border, borderRadius: "16px 16px 0 0", padding: 18, width: "100%", maxWidth: 540 });

/* ── Program (12-week + phase) ────────────────────────────────────────────── */
function Program({ phase, setPhase, setDayIdx, completedByDay, stateByDay }) {
  return (
    <div className="tf-fade" style={{ paddingTop: 18 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>12-Week Arc</h1>
      <p style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.5, marginTop: 6, marginBottom: 14 }}>One microcycle, three phases. The week stays the same; loading climbs. Tap your current phase.</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {PHASES.map((p, i) => { const on = i === phase; return (
          <button key={p.n} className="tf-tap" onClick={() => setPhase(i)} style={{ flex: 1, padding: "12px 6px", borderRadius: 12, cursor: "pointer", textAlign: "center", border: "1.5px solid " + (on ? C.gold : C.line), background: on ? C.gold + "1A" : C.panel }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: on ? C.gold : C.text }}>{p.n}</div>
            <div style={{ fontFamily: C.mono, fontSize: 10, color: C.muted, marginTop: 2 }}>{p.wk}</div>
          </button>
        ); })}
      </div>
      <div style={{ background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 14, marginBottom: 18 }}>
        <div style={{ fontFamily: C.mono, fontSize: 11, color: C.gold, marginBottom: 4 }}>{PHASES[phase].load}</div>
        <p style={{ fontSize: 13.5, lineHeight: 1.5 }}>{PHASES[phase].note}</p>
      </div>
      <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.muted, marginBottom: 8 }}>THE WEEK</div>
      {DAYS.map((d, i) => { const st = completedByDay[d.id] || stateByDay[d.id]; const color = st && STATES[st] ? STATES[st].color : C.muted; const logged = !!completedByDay[d.id]; return (
        <button key={d.id} className="tf-tap" onClick={() => setDayIdx(i)} style={{ width: "100%", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 14, marginBottom: 8 }}>
          <div style={{ width: 6, alignSelf: "stretch", borderRadius: 99, background: color, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}><span style={{ fontFamily: C.mono, fontWeight: 700, fontSize: 13, color: C.gold }}>{d.dow}</span><span style={{ fontFamily: C.mono, fontSize: 10, color: C.muted }}>{d.tag.toUpperCase()}</span></div>
            <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{d.emphasis}</div>
          </div>
          <span style={{ fontFamily: C.mono, fontSize: 11, color: logged ? color : C.muted }}>{logged ? "✓ " + String(completedByDay[d.id]).toUpperCase() : st ? STATES[st].label : "—"}</span>
        </button>
      ); })}
    </div>
  );
}

/* ── Cycle (sleep + nutrition + recovery) ─────────────────────────────────── */
function Cycle({ store, set }) {
  const c = store.cycle || { weight: 185, sleepTarget: 8, sleepLog: 7 };
  const upd = (k, v) => set({ cycle: { ...c, [k]: v } });
  const proteinLo = Math.round(c.weight * 0.8), proteinHi = Math.round(c.weight * 1.0);
  return (
    <div className="tf-fade" style={{ paddingTop: 18 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>Cycle</h1>
      <p style={{ fontSize: 13.5, color: C.muted, lineHeight: 1.5, marginTop: 6, marginBottom: 16 }}>Sleep and fuel are the other half of the program. Dial these and the training takes care of itself.</p>

      <Section label="SLEEP">
        <Slider label="Last night" val={c.sleepLog} min={3} max={10} step={0.25} unit="h" onChange={(v) => upd("sleepLog", v)} />
        <Slider label="Target" val={c.sleepTarget} min={6} max={9} step={0.5} unit="h" onChange={(v) => upd("sleepTarget", v)} />
        <p style={{ fontSize: 13, color: c.sleepLog >= c.sleepTarget ? C.green : C.gold, fontFamily: C.mono, marginTop: 4 }}>{c.sleepLog >= c.sleepTarget ? "On target — readiness will reward it." : "Short by " + (c.sleepTarget - c.sleepLog).toFixed(2) + "h. Expect lower readiness."}</p>
        <ul style={liStyle}>
          <li>Caffeine cutoff ~8h before bed.</li>
          <li>Last hard session ends ≥3h before sleep — that's why the PM block is a downshift, not a grind.</li>
          <li>Cool, dark room; screens off 30 min prior. Same wake time daily anchors the rhythm.</li>
        </ul>
      </Section>

      <Section label="FUEL">
        <Slider label="Bodyweight" val={c.weight} min={120} max={260} step={1} unit=" lb" onChange={(v) => upd("weight", v)} />
        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <Stat big={proteinLo + "–" + proteinHi} unit="g protein/day" />
          <Stat big={Math.round(c.weight / 2) + ""} unit="oz water/day (floor)" />
        </div>
        <ul style={liStyle}>
          <li>Protein-forward at the first meal — 30–40g to start the clock.</li>
          <li>Carbs around training: most of the day's starch pre/post your hard session.</li>
          <li>Don't go zero-carb at dinner — a moderate slow-carb evening meal aids sleep onset.</li>
          <li>Front-load calories earlier in the day; taper the back half.</li>
        </ul>
      </Section>

      <Section label="HOW IT CONNECTS">
        <p style={{ fontSize: 13.5, lineHeight: 1.6, color: C.muted }}>Your morning readiness check on the Today tab weighs sleep most heavily. A short night pre-suggests Redlined so you bank recovery instead of digging a hole — then good sleep and fuel earn back the green days where you actually build.</p>
      </Section>
    </div>
  );
}
const liStyle = { margin: "10px 0 0", paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: C.text };
function Section({ label, children }) {
  return (
    <div style={{ background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 16, marginBottom: 14 }}>
      <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.gold, marginBottom: 12 }}>{label}</div>
      {children}
    </div>
  );
}
function Stat({ big, unit }) {
  return <div style={{ flex: 1, background: C.panel2, borderRadius: 10, padding: "12px 14px" }}><div style={{ fontFamily: C.mono, fontSize: 22, fontWeight: 700, color: C.gold }}>{big}</div><div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{unit}</div></div>;
}

/* ── Timer ─────────────────────────────────────────────────────────────── */
function Timer() {
  const presets = [{ n: "Rest 60s", s: 60 }, { n: "Rest 90s", s: 90 }, { n: "Rest 2 min", s: 120 }, { n: "Rest 3 min", s: 180 }, { n: "EMOM min", s: 60 }, { n: "Box breath 5m", s: 300 }];
  const [left, setLeft] = useState(0);
  const [run, setRun] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (run && left > 0) { ref.current = setTimeout(() => setLeft((l) => l - 1), 1000); }
    else if (left === 0) setRun(false);
    return () => clearTimeout(ref.current);
  }, [run, left]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <div className="tf-fade" style={{ paddingTop: 18 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 14 }}>Timer</h1>
      <div style={{ textAlign: "center", background: C.panel, border: "1px solid " + C.line, borderRadius: 16, padding: "28px 16px" }}>
        <div style={{ fontFamily: C.mono, fontSize: 64, fontWeight: 700, color: left > 0 ? C.gold : C.muted, lineHeight: 1 }}>{mm}:{ss}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 18, justifyContent: "center" }}>
          <button className="tf-tap" onClick={() => setRun((r) => !r)} disabled={left === 0} style={{ padding: "12px 28px", borderRadius: 10, border: "none", cursor: left === 0 ? "not-allowed" : "pointer", background: run ? C.red : C.green, color: "#000", fontFamily: C.mono, fontWeight: 700 }}>{run ? "PAUSE" : "START"}</button>
          <button className="tf-tap" onClick={() => { setRun(false); setLeft(0); }} style={{ padding: "12px 20px", borderRadius: 10, border: "1px solid " + C.line, cursor: "pointer", background: "transparent", color: C.muted, fontFamily: C.mono, fontWeight: 700 }}>RESET</button>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        {presets.map((p) => <button key={p.n} className="tf-tap" onClick={() => { setLeft(p.s); setRun(true); }} style={{ flex: "1 1 30%", padding: "12px 6px", borderRadius: 10, border: "1px solid " + C.line, background: C.panel, color: C.text, fontFamily: C.mono, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{p.n}</button>)}
      </div>
    </div>
  );
}

/* ── Stats ─────────────────────────────────────────────────────────────── */
function Stats({ stats, completedByDay, resetWeek }) {
  const dist = { redlined: 0, steady: 0, primed: 0, rest: 0 };
  Object.values(completedByDay).forEach((v) => { if (dist[v] != null) dist[v]++; });
  const total = Object.values(dist).reduce((a, b) => a + b, 0) || 1;
  const Seg = ({ w, c }) => <div style={{ width: w * 100 + "%", background: c }} />;
  const Legend = ({ c, t }) => <span style={{ display: "flex", alignItems: "center", gap: 6, color: C.muted }}><span style={{ width: 9, height: 9, borderRadius: 2, background: c }} />{t}</span>;
  return (
    <div className="tf-fade" style={{ paddingTop: 18 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 14 }}>This Week</h1>
      <div style={{ display: "flex", gap: 10 }}>
        <StatCard label="BUILD STREAK" val={stats.buildStreak} color={C.green} note="Steady / Primed only" />
        <StatCard label="CONSISTENCY" val={stats.consistStreak} color={C.text} note="Any session" />
      </div>
      <div style={{ background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 16, marginTop: 12 }}>
        <div style={{ fontFamily: C.mono, fontSize: 11, letterSpacing: 1.5, color: C.muted, marginBottom: 12 }}>STATE DISTRIBUTION</div>
        <div style={{ display: "flex", height: 14, borderRadius: 8, overflow: "hidden", background: C.panel2 }}>
          <Seg w={dist.redlined / total} c={C.red} /><Seg w={dist.steady / total} c={C.gold} /><Seg w={dist.primed / total} c={C.green} /><Seg w={dist.rest / total} c={C.muted} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12, fontFamily: C.mono, fontSize: 12 }}>
          <Legend c={C.red} t={"Redlined " + dist.redlined} /><Legend c={C.gold} t={"Steady " + dist.steady} /><Legend c={C.green} t={"Primed " + dist.primed} /><Legend c={C.muted} t={"Rest " + dist.rest} />
        </div>
        {dist.redlined >= 3 && <p style={{ fontSize: 12.5, color: C.red, marginTop: 12, lineHeight: 1.4 }}>3+ resets this week. If it's pain, that's a signal — back off and check it. If it's drift, the plan only works if you train it.</p>}
      </div>
      <button className="tf-tap" onClick={resetWeek} style={{ width: "100%", marginTop: 16, padding: "12px 0", borderRadius: 10, border: "1px solid " + C.line, background: "transparent", color: C.muted, fontFamily: C.mono, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>RESET WEEK</button>
    </div>
  );
}
function StatCard({ label, val, color, note }) {
  return <div style={{ flex: 1, background: C.panel, border: "1px solid " + C.line, borderRadius: 12, padding: 16 }}><div style={{ fontFamily: C.mono, fontSize: 10, letterSpacing: 1, color: C.muted }}>{label}</div><div style={{ fontFamily: C.mono, fontSize: 38, fontWeight: 700, color, lineHeight: 1.1, marginTop: 4 }}>{val}</div><div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{note}</div></div>;
}

/* ── Nav ───────────────────────────────────────────────────────────────── */
function Nav({ view, setView }) {
  const items = [["today", "Today"], ["program", "Program"], ["cycle", "Cycle"], ["timer", "Timer"], ["stats", "Stats"]];
  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.bg, borderTop: "1px solid " + C.line, zIndex: 30 }}>
      <div style={{ maxWidth: 540, margin: "0 auto", display: "flex" }}>
        {items.map(([k, label]) => { const on = view === k; return (
          <button key={k} className="tf-tap" onClick={() => setView(k)} style={{ flex: 1, padding: "13px 0", background: "transparent", border: "none", cursor: "pointer", color: on ? C.gold : C.muted, fontFamily: C.mono, fontSize: 11, fontWeight: 700, letterSpacing: 0.5, borderTop: "2px solid " + (on ? C.gold : "transparent") }}>{label.toUpperCase()}</button>
        ); })}
      </div>
    </div>
  );
}

createRoot(document.getElementById("app")).render(<App />);
