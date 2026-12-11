/**
 * Pure client-side ISO/IEC 18004 QR Code matrix encoder (Byte mode, EC Level M, Versions 1-6).
 * Generates scannable QR Code matrices locally without external image services.
 */

interface QrVersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecPerBlock: number;
  blockCount: number;
  blockDataCodewords: number;
  alignmentCoords: number[];
}

const VERSION_SPECS: QrVersionSpec[] = [
  {
    version: 1,
    size: 21,
    dataCodewords: 16,
    ecPerBlock: 10,
    blockCount: 1,
    blockDataCodewords: 16,
    alignmentCoords: [],
  },
  {
    version: 2,
    size: 25,
    dataCodewords: 28,
    ecPerBlock: 16,
    blockCount: 1,
    blockDataCodewords: 28,
    alignmentCoords: [6, 18],
  },
  {
    version: 3,
    size: 29,
    dataCodewords: 44,
    ecPerBlock: 26,
    blockCount: 1,
    blockDataCodewords: 44,
    alignmentCoords: [6, 22],
  },
  {
    version: 4,
    size: 33,
    dataCodewords: 64,
    ecPerBlock: 18,
    blockCount: 2,
    blockDataCodewords: 32,
    alignmentCoords: [6, 26],
  },
  {
    version: 5,
    size: 37,
    dataCodewords: 86,
    ecPerBlock: 24,
    blockCount: 2,
    blockDataCodewords: 43,
    alignmentCoords: [6, 30],
  },
  {
    version: 6,
    size: 41,
    dataCodewords: 108,
    ecPerBlock: 16,
    blockCount: 4,
    blockDataCodewords: 27,
    alignmentCoords: [6, 34],
  },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = value;
    GF_LOG[value] = i;
    value <<= 1;
    if (value & 0x100) {
      value ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMultiply(a: number, b: number): number {
  if (a === 0 || b === 0) {
    return 0;
  }

  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildGeneratorPolynomial(ecCount: number): Uint8Array {
  let poly = new Uint8Array([1]);

  for (let i = 0; i < ecCount; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];

    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMultiply(poly[j], factor);
    }

    poly = next;
  }

  return poly;
}

function computeReedSolomonEc(data: Uint8Array, ecCount: number): Uint8Array {
  const generator = buildGeneratorPolynomial(ecCount);
  const buffer = new Uint8Array(data.length + ecCount);
  buffer.set(data);

  for (let i = 0; i < data.length; i += 1) {
    const lead = buffer[i];
    if (lead === 0) {
      continue;
    }

    for (let j = 0; j < generator.length; j += 1) {
      buffer[i + j] ^= gfMultiply(generator[j], lead);
    }
  }

  return buffer.slice(data.length);
}

function encodeBytes(text: string): Uint8Array {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(text);
  }

  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i += 1) {
    bytes[i] = text.charCodeAt(i) & 0xff;
  }

  return bytes;
}

function selectVersion(byteLength: number): QrVersionSpec {
  for (const spec of VERSION_SPECS) {
    // Byte mode uses 4 bits mode + 8 bits length + 4 bits terminator = 2 bytes overhead.
    if (byteLength + 2 <= spec.dataCodewords) {
      return spec;
    }
  }

  return VERSION_SPECS[VERSION_SPECS.length - 1];
}

function buildDataCodewords(
  payloadBytes: Uint8Array,
  spec: QrVersionSpec,
): Uint8Array {
  const maxBytes = spec.dataCodewords - 2;
  const usableBytes = payloadBytes.slice(0, maxBytes);
  const bits: number[] = [];

  const pushBits = (value: number, width: number) => {
    for (let shift = width - 1; shift >= 0; shift -= 1) {
      bits.push((value >> shift) & 1);
    }
  };

  // Mode indicator 0100 (Byte mode) + 8-bit character count
  pushBits(0b0100, 4);
  pushBits(usableBytes.length, 8);

  for (const byte of usableBytes) {
    pushBits(byte, 8);
  }

  const totalDataBits = spec.dataCodewords * 8;
  const terminatorBits = Math.min(4, totalDataBits - bits.length);
  pushBits(0, terminatorBits);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let byte = 0;
    for (let bit = 0; bit < 8; bit += 1) {
      byte = (byte << 1) | bits[i * 8 + bit];
    }
    codewords[i] = byte;
  }

  const padBytes = [0xec, 0x11];
  let padIndex = 0;
  for (let i = bits.length / 8; i < spec.dataCodewords; i += 1) {
    codewords[i] = padBytes[padIndex % 2];
    padIndex += 1;
  }

  return codewords;
}

function interleaveCodewords(
  dataCodewords: Uint8Array,
  spec: QrVersionSpec,
): number[] {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  for (let blockIdx = 0; blockIdx < spec.blockCount; blockIdx += 1) {
    const start = blockIdx * spec.blockDataCodewords;
    const block = dataCodewords.slice(start, start + spec.blockDataCodewords);
    dataBlocks.push(block);
    ecBlocks.push(computeReedSolomonEc(block, spec.ecPerBlock));
  }

  const result: number[] = [];

  for (let col = 0; col < spec.blockDataCodewords; col += 1) {
    for (const block of dataBlocks) {
      result.push(block[col]);
    }
  }

  for (let col = 0; col < spec.ecPerBlock; col += 1) {
    for (const block of ecBlocks) {
      result.push(block[col]);
    }
  }

  return result;
}

function computeFormatBits(maskPattern: number): number {
  // EC Level M = 00
  const data = maskPattern & 0b111;
  let remainder = data << 10;
  const generator = 0x537;

  for (let bit = 14; bit >= 10; bit -= 1) {
    if ((remainder >> bit) & 1) {
      remainder ^= generator << (bit - 10);
    }
  }

  const combined = (data << 10) | remainder;

  return combined ^ 0x5412;
}

function shouldInvertForMask(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function evaluatePenalty(matrix: Uint8Array[], size: number): number {
  let penalty = 0;

  // Rule 1: consecutive runs of >= 5 same-color modules
  for (let row = 0; row < size; row += 1) {
    let runColor = matrix[row][0];
    let runLength = 1;
    for (let col = 1; col < size; col += 1) {
      if (matrix[row][col] === runColor) {
        runLength += 1;
      } else {
        if (runLength >= 5) {
          penalty += 3 + (runLength - 5);
        }
        runColor = matrix[row][col];
        runLength = 1;
      }
    }
    if (runLength >= 5) {
      penalty += 3 + (runLength - 5);
    }
  }

  for (let col = 0; col < size; col += 1) {
    let runColor = matrix[0][col];
    let runLength = 1;
    for (let row = 1; row < size; row += 1) {
      if (matrix[row][col] === runColor) {
        runLength += 1;
      } else {
        if (runLength >= 5) {
          penalty += 3 + (runLength - 5);
        }
        runColor = matrix[row][col];
        runLength = 1;
      }
    }
    if (runLength >= 5) {
      penalty += 3 + (runLength - 5);
    }
  }

  // Rule 2: 2x2 blocks of same color
  for (let row = 0; row < size - 1; row += 1) {
    for (let col = 0; col < size - 1; col += 1) {
      const color = matrix[row][col];
      if (
        matrix[row][col + 1] === color &&
        matrix[row + 1][col] === color &&
        matrix[row + 1][col + 1] === color
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 4: proportion of dark modules
  let darkCount = 0;
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      darkCount += matrix[row][col];
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const steps = Math.floor(Math.abs(percent - 50) / 5);
  penalty += steps * 10;

  return penalty;
}

function buildMatrixWithMask(
  spec: QrVersionSpec,
  codewords: number[],
  mask: number,
): Uint8Array[] {
  const size = spec.size;
  const matrix = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunction = Array.from({ length: size }, () => new Uint8Array(size));

  const setModule = (row: number, col: number, dark: boolean) => {
    matrix[row][col] = dark ? 1 : 0;
    isFunction[row][col] = 1;
  };

  const placeFinder = (topRow: number, leftCol: number) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = topRow + dr;
        const c = leftCol + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) {
          continue;
        }
        const isBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, !isBorder && (isOuter || isCenter));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns
  for (const centerRow of spec.alignmentCoords) {
    for (const centerCol of spec.alignmentCoords) {
      const overlapsTopLeft = centerRow <= 8 && centerCol <= 8;
      const overlapsTopRight = centerRow <= 8 && centerCol >= size - 8;
      const overlapsBottomLeft = centerRow >= size - 8 && centerCol <= 8;

      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) {
        continue;
      }

      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const isEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
          const isCenter = dr === 0 && dc === 0;
          setModule(centerRow + dr, centerCol + dc, isEdge || isCenter);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Dark module
  setModule(size - 8, 8, true);

  // Format information around finders
  const formatBits = computeFormatBits(mask);
  for (let idx = 0; idx < 15; idx += 1) {
    const bit = ((formatBits >> (14 - idx)) & 1) === 1;

    if (idx <= 5) {
      setModule(8, idx, bit);
    } else if (idx === 6) {
      setModule(8, 7, bit);
    } else if (idx === 7) {
      setModule(8, 8, bit);
    } else if (idx === 8) {
      setModule(7, 8, bit);
    } else {
      setModule(14 - idx, 8, bit);
    }

    if (idx <= 6) {
      setModule(size - 1 - idx, 8, bit);
    } else {
      setModule(8, size - 15 + idx, bit);
    }
  }

  // Place data & EC bits in zig-zag strips
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) {
      rightCol = 5;
    }

    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;

      for (let offset = 0; offset < 2; offset += 1) {
        const col = rightCol - offset;
        if (isFunction[row][col]) {
          continue;
        }

        let bit = false;
        if (bitIndex < totalBits) {
          const cw = codewords[bitIndex >> 3];
          bit = ((cw >> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex += 1;
        }

        if (shouldInvertForMask(mask, row, col)) {
          bit = !bit;
        }

        matrix[row][col] = bit ? 1 : 0;
      }
    }

    upward = !upward;
  }

  return matrix;
}

/**
 * Generate a 2D boolean matrix representing a scannable ISO/IEC 18004 QR Code.
 */
export function generateQrMatrix(value: string): boolean[][] {
  const payloadText = value.trim() || "GUSTUS-BSB";
  const payloadBytes = encodeBytes(payloadText);
  const spec = selectVersion(payloadBytes.length);
  const dataCodewords = buildDataCodewords(payloadBytes, spec);
  const interleaved = interleaveCodewords(dataCodewords, spec);

  let bestMatrix: Uint8Array[] | null = null;
  let lowestPenalty = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = buildMatrixWithMask(spec, interleaved, mask);
    const penalty = evaluatePenalty(candidate, spec.size);

    if (penalty < lowestPenalty) {
      lowestPenalty = penalty;
      bestMatrix = candidate;
    }
  }

  const chosen = bestMatrix ?? buildMatrixWithMask(spec, interleaved, 0);

  return chosen.map((row) => Array.from(row, (cell) => cell === 1));
}
