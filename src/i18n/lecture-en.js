// src/i18n/lecture-en.js —— 7-step guided tour + 10 misconception cards (English).
export default {
  steps: [
    { id: 's1', title: 'A flat map hides a whole mountain', body: 'Switch to top-down view, flatten the vertical exaggeration and open the 2D contour map: each closed curve joins points of equal elevation.' },
    { id: 's2', title: 'Make contours stand up', body: 'Restore the vertical exaggeration and return to perspective: the flat contours become a 3D mountain, and closer contours mean steeper slopes.' },
    { id: 's3', title: 'Spacing is slope', body: 'Switch to the slope layer: redder means steeper. Compare contour spacing with the slope bands to confirm "close = steep, wide = gentle".' },
    { id: 's4', title: 'Convex to low = ridge, convex to high = valley', body: 'Switch to the flow layer, turn on hachures and part labels: contours bulging toward lower ground mark a ridge, toward higher ground a valley where water collects.' },
    { id: 's5', title: 'Slice it and read the profile', body: 'Switch to the profile camera and open the A–B profile window: read elevation along the line, and the band below the curve shows FoS risk per segment.' },
    { id: 's6', title: 'Why debris flows rush down valleys', body: 'Switch to the village view and open the threshold window: channel slope, catchment area and supply decide initiation; the fan at the gorge mouth is the danger zone.' },
    { id: 's7', title: 'Engineering and scientific relocation', body: 'Return to perspective: plant trees, dig ditches, build toe walls or relocate houses in the bottom dock, then check each house cause after the storm.' },
  ],
  cards: [
    { id: 'c1', title: 'Can contour lines cross?', body: 'On the same elevation surface two contours cannot cross; only at a cliff do several contours coincide, forming the jagged cliff symbol.', demo: 'part-cliff' },
    { id: 'c2', title: 'Convex low = ridge, convex high = valley', body: 'Contours bulging toward lower elevation mean the middle is higher — a ridge. Bulging toward higher elevation means a valley. Check the direction of the bulge.', demo: 'part-ridge' },
    { id: 'c3', title: 'Spacing-to-slope needs a precondition', body: 'On the same map with the same contour interval, closer contours mean steeper slopes; across different maps you must convert interval and scale first.', demo: 'part-valley' },
    { id: 'c4', title: 'Where do hachures point?', body: 'Hachure ticks are short lines perpendicular to contours pointing downhill, marking the downhill side of a ridge; they are not flow directions.', demo: 'part-peak' },
    { id: 'c5', title: 'Exaggeration is not real slope', body: 'Amplifying the vertical axis makes slopes look steeper on screen, but real slope must be computed from horizontal distance and relief, not measured on an exaggerated model.', demo: 'part-saddle' },
    { id: 'c6', title: 'Cliff relative height formula', body: 'If n contours coincide at a cliff with interval d, the relative height H satisfies (n−1)d ≤ H < (n+1)d, not simply n·d.', demo: 'part-cliff' },
    { id: 'c7', title: 'Why storms trigger landslides', body: 'Rainfall raises the water table and pore pressure ratio m, reducing effective stress; the infinite-slope FoS drops and failure occurs below 1.0.', demo: 'terrace' },
    { id: 'c8', title: 'Why debris piles up at the gorge mouth', body: 'Debris slows and spreads where the channel leaves the gorge, depositing a fan; building villages on the fan is dangerous.', demo: 'alpine' },
    { id: 'c9', title: 'Can trees stop every landslide?', body: 'Roots add cohesion and help shallow slides only; cliff collapse, deep slides and channel debris flows also need drainage and retaining works.', demo: 'karst' },
    { id: 'c10', title: 'What makes a safe relocation site?', body: 'A new site needs adequate FoS, gentle slope, no channel or fan, and ground above flood level; a site inside the channel still gets damaged in the storm.', demo: 'part-basin' },
  ],
};
