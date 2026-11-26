# Canned LLM replies for the Chalk v4 headless tests (respiratory system, mirrors the reference screenshots)
OUTLINE = {"title": "The Respiratory System", "scope": "airway anatomy, the mechanics of breathing, and gas exchange in the alveoli.", "domain": "biology-medicine",
  "sections": [
    {"name": "Airway Structures & Airflow Path", "goal": "Follow air from nose to alveoli", "concepts": ["upper airway", "conducting zone", "alveoli"], "visual": "figure respiratory_system", "analogy": "upside-down tree", "misconception": "lungs suck air in"},
    {"name": "Mechanics of Breathing (Ventilation)", "goal": "Pressure and volume drive airflow", "concepts": ["Boyle's law", "diaphragm"], "visual": "table + image of inhalation/exhalation", "analogy": "a syringe", "misconception": "air is pulled by the lungs"},
    {"name": "Gas Exchange in the Alveoli", "goal": "Diffusion down partial-pressure gradients", "concepts": ["partial pressure", "respiratory membrane"], "visual": "image alveolus capillary", "analogy": "crowded room", "misconception": "oxygen is pumped"}],
  "diagnostic": [
    {"q": "Which organ do we breathe with?", "options": ["Lungs", "Liver", "Kidneys"], "answer": 0, "level": "intuition"},
    {"q": "Where does gas exchange happen?", "options": ["Trachea", "Alveoli", "Bronchi"], "answer": 1, "level": "student"},
    {"q": "What drives O2 from alveolus to blood?", "options": ["Active pumps", "A partial-pressure gradient", "Cilia"], "answer": 1, "level": "deep"}]}

S1 = {"steps": [
  {"say": "Let's follow one breath of air from your nose all the way down. Think of the airways as an upside-down tree, with the trunk at your throat.", "draw": {"type": "heading", "text": "Airway Structures & Airflow Path"}},
  {"say": "Here's the whole system. Air comes in through the nose, down the windpipe, and splits into the two lungs.", "draw": {"type": "figure", "name": "respiratory_system", "parts": ["nasal cavity", "pharynx", "larynx", "trachea", "bronchi", "left lung", "diaphragm"]}},
  {"say": "The upper airway is the nose, the throat and the voice box. Air passes the pharynx and then the larynx.", "draw": [{"type": "subheading", "text": "Upper airway"}, {"type": "chain", "items": ["Nasal cavity", "Pharynx", "Larynx"]}], "mark": {"target": "Pharynx", "style": "highlight", "at": "pharynx"}},
  {"say": "On the way it gets warmed, humidified, and filtered by sticky mucus and tiny hairs called cilia.", "draw": {"type": "bullets", "items": ["Warms, humidifies and *filters incoming air*", "Mucus traps dust; *cilia* sweep it out"]}, "mark": {"target": "filters incoming air", "style": "underline", "at": "filtered"}},
  {"say": "Then the lower airway: the trachea splits into bronchi, which split again and again into tiny bronchioles.", "draw": [{"type": "subheading", "text": "Lower conducting airway"}, {"type": "chain", "items": ["Trachea", "Bronchi", "Bronchioles"]}], "mark": {"target": "Bronchioles", "style": "circle", "at": "bronchioles"}},
  {"say": "The trachea stays open because of rings of cartilage, a bit like the ribs of a vacuum hose.", "draw": {"type": "callout", "tone": "analogy", "text": "*Cartilage rings* work like the ribs of a vacuum hose: they stop the tube collapsing"}},
  {"say": "At the very end are the alveoli, millions of tiny air sacs wrapped in capillaries. Here is a real textbook picture.", "draw": {"type": "image", "prompt": "alveolus capillary diffusion", "caption": "An alveolus and its capillary net", "labels": ["Alveolus", "Capillary", "Red blood cells"], "source": "wikimedia"}},
  {"say": "All those sacs give about seventy square metres of surface, roughly half a tennis court, packed into your chest.", "draw": {"type": "bullets", "items": ["Millions of thin-walled sacs in *pulmonary capillaries*", "Huge surface (≈ 70 m²) for fast gas exchange"]}, "mark": {"target": "pulmonary capillaries", "style": "highlight", "at": "sacs"}},
  {"say": "So we have two zones: the conducting zone only moves air, and the respiratory zone actually swaps gases.", "draw": {"type": "table", "columns": ["Zone", "Parts", "Job"], "rows": [["Conducting", "Nose to bronchioles", "Warm, filter, move air"], ["Respiratory", "Alveoli", "Gas exchange"]]}},
  {"say": "A common mix-up is thinking the lungs pull air in by themselves. They have no muscles for that; the diaphragm does the work.", "draw": {"type": "callout", "tone": "misconception", "text": "Lungs don't suck air in: the *diaphragm* and rib muscles change the chest volume"}},
  {"say": "Let me check that picture is clear.", "draw": {"type": "mcq", "q": "Why are the alveoli millions of tiny sacs rather than one hollow chamber per lung?", "options": ["They create a massive total surface area", "Their thick walls pump oxygen into the blood", "They warm and filter dust out of the air"], "answer": 0, "why": "Many small sacs give far more surface for diffusion."}},
  {"say": "Let's recap this first section.", "draw": {"type": "recap", "items": ["Conducting zone (nose → bronchioles): warms, filters, conducts", "Cartilage rings keep large airways open", "Respiratory zone (alveoli): huge thin surface"]}},
]}

S2 = {"steps": [
  {"say": "Now, how does air actually move in and out? It all comes down to pressure and volume.", "draw": {"type": "heading", "text": "Mechanics of Breathing (Ventilation)"}},
  {"say": "Air flows from higher pressure to lower pressure. Boyle's law says pressure goes up when volume goes down.", "draw": [{"type": "point", "text": "Air flows from *higher pressure* to *lower pressure*"}, {"type": "formula", "text": "P ∝ 1 / V", "label": "Boyle's law"}], "mark": {"target": "V", "style": "circle", "at": "volume"}},
  {"say": "Think of a syringe: pull the plunger out, the space gets bigger, and air rushes in.", "draw": {"type": "callout", "tone": "analogy", "text": "Breathing is a *syringe*: bigger space, lower pressure, air rushes in"}},
  {"say": "Here is what the diaphragm and ribs do in each phase, and what happens to chest volume.", "draw": {"type": "table", "columns": ["Phase", "Diaphragm & Ribs", "Chest Volume"], "rows": [["Inhalation", "Diaphragm contracts (flattens); ribs lift", "Increases ↑"], ["Exhalation", "Diaphragm relaxes (domes up); ribs lower", "Decreases ↓"]]}, "mark": {"target": "Inhalation", "style": "highlight", "at": "phase"}},
  {"say": "This picture shows both phases side by side.", "draw": {"type": "image", "prompt": "inhalation and exhalation diagram, diaphragm contracts and relaxes, chest volume arrows", "caption": "Inhalation vs exhalation", "labels": [{"text": "Diaphragm", "at": [0.5, 0.85]}, {"text": "Lungs", "at": [0.3, 0.45]}], "source": "generate"}},
  {"say": "As a decision chart: if the diaphragm contracts, volume rises, pressure drops, and air flows in. Otherwise air flows out.", "draw": {"type": "flowchart", "nodes": [{"id": "a", "label": "Signal from brainstem", "shape": "oval"}, {"id": "b", "label": "Diaphragm contracts?", "shape": "diamond"}, {"id": "c", "label": "Volume ↑, pressure ↓"}, {"id": "d", "label": "Air flows in"}, {"id": "e", "label": "Volume ↓, pressure ↑"}, {"id": "f", "label": "Air flows out"}], "edges": [["a", "b"], ["b", "c", "yes"], ["c", "d"], ["b", "e", "no"], ["e", "f"], ["f", "a", "next breath"]]}},
  {"say": "Compare the chest before and after a breath in.", "draw": {"type": "compare", "left": {"title": "Before (rest)", "items": ["Diaphragm domed", "Pressure = outside"]}, "right": {"title": "After inhaling", "items": ["Diaphragm flat", "Pressure below outside"]}}},
  {"say": "And the pressure path as a chain: muscles, volume, pressure, airflow.", "draw": {"type": "chain", "items": ["Muscles contract", "Volume ↑", "Pressure ↓", "Air in"]}},
  {"say": "Here is a quick sketch of the forces.", "draw": {"type": "diagram", "elements": [{"id": "ribs", "shape": "box", "at": [3, 2], "size": [3, 1.3], "label": "Ribs lift"}, {"id": "dia", "shape": "ellipse", "at": [6, 6], "size": [4, 1.4], "label": "Diaphragm"}, {"id": "lung", "shape": "box", "at": [9, 2.5], "size": [3, 1.6], "label": "Lungs expand"}], "arrows": [["ribs", "lung", "pull"], ["dia", "lung", "flattens"]]}},
  {"say": "And in 3D, the chest as a cylinder whose volume changes.", "draw": {"type": "3d", "title": "Chest volume model", "objects": [{"name": "chest", "shape": "cylinder", "at": [0, 0, 0], "size": 1.5, "color": "pink"}]}},
  {"say": "Check: what happens when the diaphragm contracts?", "draw": {"type": "mcq", "q": "When the diaphragm contracts, chest pressure…", "options": ["rises, pushing air out", "drops, so air flows in", "stays the same"], "answer": 1, "why": "Bigger volume means lower pressure, so air flows in."}},
  {"say": "Let's recap the mechanics.", "draw": {"type": "recap", "items": ["Contracting the diaphragm increases thoracic volume", "Lower pressure draws air in; relaxing pushes it out"]}},
]}

S3 = {"steps": [
  {"say": "Finally, what happens inside an alveolus. Gases move by simple diffusion, from higher to lower partial pressure.", "draw": {"type": "heading", "text": "Gas Exchange in the Alveoli"}},
  {"say": "Gases cross the ultra-thin respiratory membrane, less than one micrometre thick.", "draw": {"type": "point", "text": "Passive diffusion across the *respiratory membrane* (< 1 µm thick)"}},
  {"say": "Oxygen is high in the alveolar air and low in the blood arriving; carbon dioxide is the reverse.", "draw": {"type": "table", "columns": ["Gas", "Alveolar air", "Deoxygenated blood"], "rows": [["Oxygen (O₂)", "High P(O₂)", "Low P(O₂)"], ["Carbon dioxide (CO₂)", "Low P(CO₂)", "High P(CO₂)"]]}, "mark": {"target": "Oxygen (O₂)", "style": "highlight", "at": "oxygen"}},
  {"say": "How fast does it go? The rate grows with surface area and pressure difference, and falls with membrane thickness.", "draw": {"type": "formula", "text": "Diffusion rate ∝ Surface area × ΔP / Membrane thickness", "label": "Effect of membrane thickness"}, "mark": {"target": "Membrane", "style": "underline", "at": "thickness"}},
  {"say": "Let's put numbers in: double the thickness and the rate halves.", "draw": {"type": "solution", "title": "Worked example", "lines": [{"math": "rate = k × A × ΔP / T", "note": "Fick's law"}, {"math": "rate₂ = k × A × ΔP / 2T", "note": "thickness doubles"}, {"math": "rate₂ = rate / 2", "note": "half as fast"}]}},
  {"say": "In pneumonia, fluid thickens the barrier, so oxygen transfer slows.", "draw": {"type": "callout", "tone": "example", "text": "*Pneumonia*: fluid thickens the barrier → longer distance → slower O₂ transfer"}},
  {"say": "Here is the order oxygen travels.", "draw": {"type": "timeline", "events": [{"when": "0 ms", "label": "Air reaches alveolus"}, {"when": "~0.25 s", "label": "O₂ crosses membrane"}, {"when": "~0.75 s", "label": "Blood leaves capillary"}]}},
  {"say": "A cycle ties it together.", "draw": {"type": "cycle", "items": ["Breathe in", "O₂ diffuses in", "CO₂ diffuses out", "Breathe out"]}},
  {"say": "And it's not pumped: the wrong idea gets crossed out.", "draw": {"type": "point", "text": "Oxygen is actively pumped"}, "mark": {"target": "Oxygen is actively pumped", "style": "strike", "at": "pumped"}},
  {"say": "A quick check on direction.", "draw": {"type": "mcq", "q": "In pneumonia the barrier thickens. What happens to gas exchange?", "options": ["Gas diffusion slows because gases cross a wider barrier", "Oxygen diffuses out of the blood back into the alveoli", "Red blood cells stop carrying hemoglobin"], "answer": 0, "why": "Thicker barrier, longer distance, slower diffusion."}},
  {"say": "Recap of the whole lesson.", "draw": {"type": "recap", "items": ["Airflow path: Nasal cavity → Pharynx → Larynx → Trachea → Bronchi → Bronchioles → Alveoli", "Ventilation: diaphragm changes chest volume and pressure", "Gas exchange: O₂ diffuses into blood and CO₂ into the alveoli, down pressure gradients"]}},
]}

FIG_LUNGS = {"name": "chest volume model", "parts": [
  {"name": "trachea", "shape": "tube", "from": [6, 0.3], "to": [6, 2.6], "width": 0.45, "color": "yellow"},
  {"name": "right lung", "shape": "lobe", "side": "left", "at": [4.2, 5], "size": [3, 4.6], "color": "pink"},
  {"name": "left lung", "shape": "lobe", "mirror_of": "right lung", "color": "pink"},
  {"name": "diaphragm", "shape": "wave", "count": 1, "at": [6, 7.7], "size": [8, 0.4], "color": "brown"}]}

ANSWER = {"steps": [
  {"say": "Cilia are tiny hairs lining the airway. They beat together like a stadium wave, moving mucus up and out.", "draw": {"type": "chain", "items": ["Dust trapped", "Cilia beat", "Mucus moves up", "Swallowed or coughed"]}},
  {"say": "Smoking paralyses them, which is why smokers cough.", "draw": {"type": "callout", "tone": "example", "text": "Smoking paralyses *cilia* → mucus builds up"}}]}
REEXPLAIN = {"steps": [
  {"say": "Picture one big balloon versus a bunch of grapes. The grapes have far more skin touching the air.", "draw": {"type": "compare", "left": {"title": "One big sac", "items": ["small surface"]}, "right": {"title": "Millions of tiny sacs", "items": ["huge surface"]}}},
  {"say": "More surface means more oxygen crossing every second.", "draw": {"type": "point", "text": "More *surface* = faster diffusion"}}]}
NOTES = {"bullets": ["Air path: nose → pharynx → larynx → trachea → bronchi → alveoli", "Diaphragm changes chest volume and pressure", "Gas exchange is passive diffusion"]}
QUIZ = {"q": "Which muscle drives breathing?", "options": ["Diaphragm", "Heart", "Biceps"], "answer": 0, "why": "The diaphragm changes chest volume."}
CHECKPOINT = {"check": {"q": "Where does gas exchange happen?", "options": ["Alveoli", "Trachea", "Pharynx"], "answer": 0, "why": "Thin alveolar walls touch capillaries."},
  "explain": {"q": "In your own words: why does oxygen move from the alveolus into the blood?", "key_points": ["higher partial pressure in alveolus", "diffusion down a gradient"]},
  "apply": {"q": "At high altitude the air has less oxygen. What happens to diffusion into the blood?", "options": ["It slows, the gradient is smaller", "It speeds up", "It stops completely"], "answer": 0, "why": "Smaller pressure difference, slower diffusion."},
  "contrast": {"q": "How is ventilation different from gas exchange?", "options": ["Ventilation moves air; gas exchange moves gases across the membrane", "They are the same thing", "Gas exchange happens in the trachea"], "answer": 0, "why": "One is bulk airflow, the other is diffusion."}}
EVAL_GOOD = {"verdict": "correct", "feedback": "Yes — the alveolus has the higher oxygen pressure, so it diffuses down the gradient.", "missing": ""}
EVAL_BAD = {"verdict": "wrong", "feedback": "Not quite — it isn't pumped.", "missing": "it moves by diffusion down a partial-pressure gradient"}

def respond(body, calls):
    msgs = body["messages"]; last = msgs[-1]["content"]
    calls.append(last[:70].replace("\n", " "))
    if "Plan a complete whiteboard lesson" in last: return OUTLINE
    if "Teach section 1 " in last: return S1
    if "Teach section 2 " in last: return S2
    if "Teach section 3 " in last: return S3
    if "Compose a clear" in last: return FIG_LUNGS
    if "mastery checkpoint" in last: return CHECKPOINT
    if "Judge kindly" in last: return EVAL_GOOD if "gradient" in last.split("The learner answered:")[1] else EVAL_BAD
    if "multiple-choice check" in last: return QUIZ
    if "Explain it another way" in last: return REEXPLAIN
    if "interrupted during" in last: return ANSWER
    if "study notes" in last: return NOTES
    return {"steps": []}
