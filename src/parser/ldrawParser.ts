export interface LDrawCommand {
  type: number;
  color: number;
  position: [number, number, number];
  rotation: number[][];
  partName: string;
}

export interface LDrawStep {
  stepNumber: number;
  commands: LDrawCommand[];
}

export interface LDrawModel {
  name: string;
  steps: LDrawStep[];
  allCommands: LDrawCommand[];
}

export interface MPDFile {
  mainModel: LDrawModel;
  subModels: Map<string, LDrawModel>;
}

/**
 * Parse an MPD (Multi-Part Document) file
 * MPD files can contain multiple LDraw models in a single file
 */
export function parseMPD(content: string): MPDFile {
  const lines = content.split('\n').map(line => line.trim());
  const models = new Map<string, LDrawModel>();
  let currentModelName = '';
  let currentModelLines: string[] = [];

  // Split the MPD file into individual models
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('0 FILE ')) {
      // Save previous model if exists
      if (currentModelName && currentModelLines.length > 0) {
        const model = parseLDrawModel(currentModelLines, currentModelName);
        models.set(currentModelName, model);
      }

      // Start new model
      currentModelName = line.substring(7).trim();
      currentModelLines = [];
    } else if (line.startsWith('0 NOFILE')) {
      // End of current model
      if (currentModelName && currentModelLines.length > 0) {
        const model = parseLDrawModel(currentModelLines, currentModelName);
        models.set(currentModelName, model);
      }
      currentModelName = '';
      currentModelLines = [];
    } else if (currentModelName || models.size === 0) {
      // Add line to current model (or treat entire file as single model)
      currentModelLines.push(line);
    }
  }

  // Don't forget the last model
  if (currentModelName && currentModelLines.length > 0) {
    const model = parseLDrawModel(currentModelLines, currentModelName);
    models.set(currentModelName, model);
  } else if (models.size === 0 && currentModelLines.length > 0) {
    // Single model file without FILE directive
    const model = parseLDrawModel(currentModelLines, 'main.ldr');
    models.set('main.ldr', model);
  } else if (models.size === 0 && lines.length > 0) {
    // No models found, parse entire content
    const model = parseLDrawModel(lines, 'main.ldr');
    models.set('main.ldr', model);
  }

  // The first model is typically the main model
  const mainModelName = Array.from(models.keys())[0] || 'main.ldr';
  const mainModel = models.get(mainModelName) || { name: mainModelName, steps: [], allCommands: [] };

  return {
    mainModel,
    subModels: models,
  };
}

/**
 * Parse a single LDraw model into steps
 */
function parseLDrawModel(lines: string[], modelName: string): LDrawModel {
  const steps: LDrawStep[] = [];
  const allCommands: LDrawCommand[] = [];
  let currentStepCommands: LDrawCommand[] = [];
  let stepNumber = 1;

  for (const line of lines) {
    if (!line || line.startsWith('0 !LICENSE') || line.startsWith('0 !HELP')) {
      continue;
    }

    // STEP command marks the end of a building step
    if (line.startsWith('0 STEP')) {
      if (currentStepCommands.length > 0) {
        steps.push({
          stepNumber,
          commands: [...currentStepCommands],
        });
        stepNumber++;
      }
      continue;
    }

    // Parse line type 1 (sub-file reference / part placement)
    if (line.startsWith('1 ')) {
      const command = parseLine1(line);
      if (command) {
        currentStepCommands.push(command);
        allCommands.push(command);
      }
    }

    // For now, we'll focus on type 1 commands (parts)
    // Types 2-5 are for lines and faces, which we can add later if needed
  }

  // Add final step if there are remaining commands
  if (currentStepCommands.length > 0) {
    steps.push({
      stepNumber,
      commands: currentStepCommands,
    });
  }

  // If no steps were defined, treat all commands as a single step
  if (steps.length === 0 && allCommands.length > 0) {
    steps.push({
      stepNumber: 1,
      commands: allCommands,
    });
  }

  return {
    name: modelName,
    steps,
    allCommands,
  };
}

/**
 * Parse a type 1 line (sub-file reference / part placement)
 * Format: 1 <color> <x> <y> <z> <a> <b> <c> <d> <e> <f> <g> <h> <i> <part.dat>
 */
function parseLine1(line: string): LDrawCommand | null {
  const parts = line.split(/\s+/).filter(p => p.length > 0);

  if (parts.length < 15) {
    return null;
  }

  const color = parseInt(parts[1]);
  const x = parseFloat(parts[2]);
  const y = parseFloat(parts[3]);
  const z = parseFloat(parts[4]);

  const a = parseFloat(parts[5]);
  const b = parseFloat(parts[6]);
  const c = parseFloat(parts[7]);
  const d = parseFloat(parts[8]);
  const e = parseFloat(parts[9]);
  const f = parseFloat(parts[10]);
  const g = parseFloat(parts[11]);
  const h = parseFloat(parts[12]);
  const i = parseFloat(parts[13]);

  const partName = parts[14];

  // Create rotation matrix
  const rotation = [
    [a, b, c],
    [d, e, f],
    [g, h, i],
  ];

  return {
    type: 1,
    color,
    position: [x, y, z],
    rotation,
    partName,
  };
}

/**
 * Get color RGB values for LDraw color codes
 * This is a simplified color table - in a full implementation,
 * you would load the complete LDraw color definitions
 */
export function getLDrawColor(colorCode: number): string {
  const colors: { [key: number]: string } = {
    0: '#05131D',    // Black
    1: '#0055BF',    // Blue
    2: '#257A3E',    // Green
    3: '#00FFFF',    // Cyan
    4: '#C91A09',    // Red
    5: '#C870A0',    // Pink
    6: '#583927',    // Brown
    7: '#9BA19D',    // Light Gray
    8: '#6D6E5C',    // Dark Gray
    9: '#B4D2E3',    // Light Blue
    10: '#4B9F4A',   // Bright Green
    11: '#55CDDB',   // Light Cyan
    12: '#F2705E',   // Salmon
    13: '#FF98DC',   // Pink
    14: '#FCE639',   // Yellow
    15: '#FFFFFF',   // White
    16: '#FF0000',   // Main color (default to red)
    24: '#FFFF00',   // Edge color (default to yellow)
    71: '#9CA3A8',   // Light Stone Gray
    72: '#6C6E68',   // Dark Stone Gray
    256: '#212121',  // Rubber Black
    272: '#0B3D91',  // Dark Blue
    288: '#184632',  // Dark Green
    320: '#971600',  // Dark Red
    335: '#D67572',  // Sand Red
    378: '#A0A5A9',  // Sand Blue
  };

  return colors[colorCode] || '#CCCCCC';
}
