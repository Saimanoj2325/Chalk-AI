# Chalk v3 — live pencil, domain-aware depth, figures, board-first teaching (2026-11-24)

Build: `python3 build.py` → build/whiteboard-tutor/index.html (v2 backed up as index.v2.html; v2 sources in work/chalk/v2src/).
Sources: board.js (pencil, targets, marks), figures.js (new: seeds + dynamic composer), app.js, style.css, body.html, build.py (now inlines figures.js).

## Live pencil + marks
- SVG pencil above the board (penInit/penTick/penRun). It follows each stroke as it draws (getPointAtLength), runs along the text baseline, glides with easing between items, rests at the bottom-right when idle, hides when paused, ended or off the class view. With reduced motion it jumps instead of gliding.
- Every renderer registers named targets with boxes: layers, neurons ("Hidden 2", x1/h1/y1), weights (w12), tree, graph and cycle nodes, matrix cells "r,c", rows and columns, plot curve and axes, sketch shapes, formula terms (split per symbol), headings, points, labels, figure parts.
- A step can have `mark:{target, style: circle|underline|tick|arrow|box, at}`. A draw item of type "mark" also works. A mark fires on the spoken word through onboundary, the test fake, or an estimated word rate. The pencil finishes what it is drawing, then circles the target with a hand-drawn loop that overshoots its start. Earlier marks dim. If a step has no mark, the first two targets its narration names get a light circle.

## Domain-aware depth
- The outline returns a "domain" (math, physics, cs-ml, chemistry, biology-medicine, history-social, language-arts, economics, other). It is stored on the lesson and passed to the scene, answer, quiz and re-explain prompts.
- Depth guidance is set per domain. Every prompt carries the rule: "Use formulas ONLY when the subject genuinely uses math; never add math to non-quantitative topics." Non-quantitative lessons get no formula or plot items.
- The level chip reads, for example, "Biology · Student".

## Figures
- Hand-drawn seeds: respiratory_system (with an alveoli close-up inset), heart, plant_cell, neuron.
- `{"type":"figure","name":"<anything>"}`: for a name with no seed, the model writes a primitive spec using FIGURE_PROMPT, which has 2 few-shot examples (lungs and volcano). Shapes are blob, ellipse, lobe, tube, branch, rect, rounded, triangle, spiral, wave, arrow, dots and cluster. Placement uses at, inside, above, below, left_of, right_of, attached_to and mirror_of on a 12×8 grid. normFigureSpec fixes up the spec and solveFigure turns it into paths. Generated figures are cached in localStorage under chalk.fig.<name>.
- Settings has a "Figure model" field. When empty it uses the main model.
- A "Redraw figure" button (shortcut R) builds the figure again and replaces the cached copy.
- Part labels sit in side or top/bottom gutters and are pushed apart so they don't overlap. Margin labels snap to figure parts.

## Board-first teaching
- New prompt rule: anything spoken that is a formula, term or number is also written on the board. The tutor voice is more personal, the few-shot examples were updated, and each part ends with a recap.
- Formulas are written term by term in time with the speech.
- Safety net (boardWorthy): a step with no board item that speaks math or a key term gets a formula or point written for it.

## Not done
- Reference image from Wikimedia, skipped for time.
- The other seed figures (animal cell, leaf, atom, DNA, eye, digestive system, circuit) were dropped when the dynamic pipeline replaced them.
