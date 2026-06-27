// Client side centroid tracker and livestock motion pattern diagnostics system

export interface TrackedObject {
  id: number;
  label: string;
  category: "Human" | "Domestic Animal" | "Wild Animal/Intruder" | "Bird" | "Unknown";
  bbox: [number, number, number, number]; // [x, y, w, h] in pixels coordinate space
  confidence: number;
  lastSeen: number;
  speed: number; // movement speed (pixels per frame)
  direction: string; // "North", "South", "East", "West", "Stationary"
  isMoving: boolean;
  history: Array<{ x: number, y: number, time: number }>;
  inactiveDurationMs: number; // For lethargic checking
  abnormalState: string | null; // e.g. "Lethargic/Inactive", "Intruding/Approaching"
}

// Convert a standard COCO-SSD class name to our specific categories
export function classifyCocoCategory(className: string): {
  category: TrackedObject["category"];
  label: string;
} {
  const norm = className.toLowerCase();
  
  if (norm === "person") {
    return { category: "Human", label: "Human Operator" };
  }
  
  const domesticAnimals = ["cow", "sheep", "horse", "dog", "cat", "goat", "pig", "donkey"];

  if (domesticAnimals.includes(norm)) {
    const caps = className.charAt(0).toUpperCase() + className.slice(1);
    return { category: "Domestic Animal", label: `Domestic ${caps}` };
  }
  
  if (norm === "bird" || norm === "chicken" || norm === "duck") {
    return { category: "Bird", label: "Avian Specimen" };
  }
  
  const wildPreyOrIntruders = ["bear", "elephant", "zebra", "giraffe", "wild boar", "snake", "cat", "dog"]; // In a farm, guest dogs/cats might be alerts, but we classify larger ones or wolves as Wild/Intruder
  if (["bear", "elephant", "zebra", "giraffe"].includes(norm)) {
    return { category: "Wild Animal/Intruder", label: `Intruder (${className})` };
  }
  
  return { category: "Unknown", label: `${className}` };
}

let trackingIdCounter = 101;

// Multi object tracking engine with centroid matching across frames
export function trackAndUpdateDetections(
  rawPredictions: Array<{ bbox: [number, number, number, number]; score: number; class: string }>,
  existingTrackerList: TrackedObject[],
  widthScale: number = 640,
  heightScale: number = 480
): TrackedObject[] {
  const now = Date.now();
  const matchedTrackerIndices = new Set<number>();
  const updatedTrackers: TrackedObject[] = [];

  // Parse raw detections
  const currentDetections = rawPredictions.map((pred) => {
    const { category, label } = classifyCocoCategory(pred.class);
    const [x, y, w, h] = pred.bbox;
    return {
      category,
      label,
      bbox: pred.bbox,
      confidence: pred.score,
      cx: x + w / 2,
      cy: y + h / 2,
    };
  });

  // Align current detections with tracked nodes using Centroid distance
  for (const det of currentDetections) {
    let bestMatchIdx = -1;
    let minDistance = 140; // Max pairing distance in pixels

    for (let i = 0; i < existingTrackerList.length; i++) {
      if (matchedTrackerIndices.has(i)) continue;
      const tracker = existingTrackerList[i];
      
      const tcX = tracker.bbox[0] + tracker.bbox[2] / 2;
      const tcY = tracker.bbox[1] + tracker.bbox[3] / 2;
      
      const dist = Math.sqrt(Math.pow(det.cx - tcX, 2) + Math.pow(det.cy - tcY, 2));
      if (dist < minDistance) {
        minDistance = dist;
        bestMatchIdx = i;
      }
    }

    if (bestMatchIdx !== -1) {
      // Found a matching tracker! Update its details.
      matchedTrackerIndices.add(bestMatchIdx);
      const prevTracker = existingTrackerList[bestMatchIdx];
      
      const tcX = prevTracker.bbox[0] + prevTracker.bbox[2] / 2;
      const tcY = prevTracker.bbox[1] + prevTracker.bbox[3] / 2;
      
      const frameDx = det.cx - tcX;
      const frameDy = det.cy - tcY;
      const frameDist = Math.sqrt(frameDx * frameDx + frameDy * frameDy);
      
      // Keep a historical trail
      const newHistory = [...(prevTracker.history || [])];
      newHistory.push({ x: det.cx, y: det.cy, time: now });
      if (newHistory.length > 20) {
        newHistory.shift();
      }

      // Calculate speed and direction over the last few frames to filter out camera noise
      let speed = 0;
      let isMoving = false;
      let direction = "Stationary";
      
      if (newHistory.length > 2) {
        const first = newHistory[0];
        const last = newHistory[newHistory.length - 1];
        const dt = (last.time - first.time) / 1000;
        
        if (dt > 0) {
          const totalDx = last.x - first.x;
          const totalDy = last.y - first.y;
          const totalDist = Math.sqrt(totalDx * totalDx + totalDy * totalDy);
          speed = Math.min(250, Math.round(totalDist / dt)); // pixels per second
          isMoving = speed > 18; // Speed threshold for movement
          
          if (isMoving) {
            const angle = Math.atan2(totalDy, totalDx);
            // Translate angles to compass directions
            if (angle >= -Math.PI / 4 && angle <= Math.PI / 4) {
              direction = "East 👉";
            } else if (angle > Math.PI / 4 && angle < (3 * Math.PI) / 4) {
              direction = "South 👇";
            } else if (angle >= (3 * Math.PI) / 4 || angle <= (-3 * Math.PI) / 4) {
              direction = "West 👈";
            } else {
              direction = "North 👆";
            }
          }
        }
      }

      // Check for lethargy and abnormal states
      let inactiveDurationMs = prevTracker.inactiveDurationMs || 0;
      if (!isMoving) {
        // Accumulate stillness time
        const lastUpdate = prevTracker.lastSeen;
        inactiveDurationMs += (now - lastUpdate);
      } else {
        inactiveDurationMs = 0;
      }

      let abnormalState: string | null = null;
      if (det.category === "Domestic Animal") {
        // Simple test acceleration: if inactive for more than 10 seconds, flag lethargy warning
        if (inactiveDurationMs > 10000) {
          abnormalState = "⚠️ Stillness Alert (Lethargic / Inactive)";
        }
      } else if (det.category === "Wild Animal/Intruder") {
        abnormalState = "🚨 Wild Animal approaching enclosure!";
      }

      updatedTrackers.push({
        ...prevTracker,
        bbox: det.bbox,
        confidence: det.confidence,
        lastSeen: now,
        speed,
        direction,
        isMoving,
        history: newHistory,
        inactiveDurationMs,
        abnormalState
      });
    } else {
      // No existing match! Spawn a new TrackedObject
      const newId = trackingIdCounter++;
      updatedTrackers.push({
        id: newId,
        label: `${det.label} #${newId}`,
        category: det.category,
        bbox: det.bbox,
        confidence: det.confidence,
        lastSeen: now,
        speed: 0,
        direction: "Stationary",
        isMoving: false,
        history: [{ x: det.cx, y: det.cy, time: now }],
        inactiveDurationMs: 0,
        abnormalState: det.category === "Wild Animal/Intruder" ? "🚨 Wild Animal detected!" : null
      });
    }
  }

  // Handle lost trackers (maintain for 1500 ms to handle frame-by-frame occlusion)
  for (let i = 0; i < existingTrackerList.length; i++) {
    if (matchedTrackerIndices.has(i)) continue;
    const tracker = existingTrackerList[i];
    const age = now - tracker.lastSeen;
    if (age < 1500) {
      updatedTrackers.push(tracker);
    }
  }

  return updatedTrackers;
}

// Excellent, robust local fallback tracking logic in case browser camera permissions or tf.js model loads delay
export function computeFallbackSensoryClustering(
  canvas: HTMLCanvasElement,
  prevFrameData: Uint8ClampedArray | null,
  sensitivity: number,
  boxScale: number
): TrackedObject[] {
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  
  const width = canvas.width;
  const height = canvas.height;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const len = data.length;

  if (!prevFrameData || prevFrameData.length !== len) {
    return [];
  }

  const step = 16; // Faster sampling stepping
  let movingSumX = 0, movingSumY = 0, movingCount = 0;
  let skinSumX = 0, skinSumY = 0, skinCount = 0;

  for (let i = 0; i < len; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;

    const prevR = prevFrameData[i];
    const prevG = prevFrameData[i + 1];
    const prevB = prevFrameData[i + 2];
    const prevGray = 0.299 * prevR + 0.587 * prevG + 0.114 * prevB;

    const MathP = i / 4;
    const px = MathP % width;
    const py = Math.floor(MathP / width);

    // Frame difference
    if (Math.abs(gray - prevGray) > 22 - (sensitivity / 100) * 12) {
      movingSumX += px;
      movingSumY += py;
      movingCount++;
    }

    // Simple skin tone heuristic
    if (r > 75 && g > 55 && b > 40 && r > g && r - g > 12 && r > b) {
      skinSumX += px;
      skinSumY += py;
      skinCount++;
    }
  }

  const clusters: TrackedObject[] = [];
  const now = Date.now();

  const activeSens = sensitivity / 100;

  // Render a responsive human tracker if high skin tone detected
  if (skinCount > 15) {
    const cx = skinSumX / skinCount;
    const cy = skinSumY / skinCount;
    const size = Math.max(100, 150 * boxScale);
    clusters.push({
      id: 991,
      label: "Human Operator (Sensor)",
      category: "Human",
      bbox: [cx - size / 2, cy - size / 2, size, size],
      confidence: 0.94,
      lastSeen: now,
      speed: 0,
      direction: "Stationary",
      isMoving: false,
      history: [{ x: cx, y: cy, time: now }],
      inactiveDurationMs: 0,
      abnormalState: null
    });
  }

  // Render a livestock motion node if movement detected
  if (movingCount > 25) {
    const cx = movingSumX / movingCount;
    const cy = movingSumY / movingCount;
    const size = Math.max(120, 160 * boxScale);
    clusters.push({
      id: 992,
      label: "Livestock (Active Motion Detection)",
      category: "Domestic Animal",
      bbox: [cx - size / 2, cy - size / 2, size, size],
      confidence: 0.82,
      lastSeen: now,
      speed: movingCount > 100 ? 45 : 12,
      direction: movingSumX / movingCount > width / 2 ? "East 👉" : "West 👈",
      isMoving: movingCount > 100,
      history: [{ x: cx, y: cy, time: now }],
      inactiveDurationMs: 0,
      abnormalState: null
    });
  }

  return clusters;
}

// Thermal filter cosmetic shading emulator for webcam images
export function applyThermalFilter(data: Uint8ClampedArray, palette: "ironbow" | "rainbow" | "grayscale") {
  const len = data.length;
  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    const val = gray / 255;

    let tr = 0, tg = 0, tb = 0;
    if (palette === "ironbow") {
      if (val < 0.2) {
        tr = val * 5 * 60;
        tg = 0;
        tb = 45 + val * 5 * 95;
      } else if (val < 0.4) {
        const t = (val - 0.2) * 5;
        tr = 60 + t * 90;
        tg = 0;
        tb = 140 - t * 40;
      } else if (val < 0.6) {
        const t = (val - 0.4) * 5;
        tr = 150 + t * 105;
        tg = t * 45;
        tb = 100 - t * 80;
      } else if (val < 0.8) {
        const t = (val - 0.6) * 5;
        tr = 255;
        tg = 45 + t * 155;
        tb = 20 + t * 40;
      } else {
        const t = (val - 0.8) * 5;
        tr = 255;
        tg = 200 + t * 55;
        tb = 60 + t * 195;
      }
    } else if (palette === "rainbow") {
      if (val < 0.25) {
        const t = val * 4;
        tr = 0;
        tg = t * 255;
        tb = 255;
      } else if (val < 0.5) {
        const t = (val - 0.25) * 4;
        tr = 0;
        tg = 255;
        tb = 255 - t * 255;
      } else if (val < 0.75) {
        const t = (val - 0.5) * 4;
        tr = t * 255;
        tg = 255;
        tb = 0;
      } else {
        const t = (val - 0.75) * 4;
        tr = 255;
        tg = 255 - t * 255;
        tb = 0;
      }
    } else {
      tr = gray;
      tg = gray;
      tb = gray;
    }

    data[i] = tr;
    data[i + 1] = tg;
    data[i + 2] = tb;
  }
}
