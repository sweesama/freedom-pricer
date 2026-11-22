/**
 * MiniQR · 零依赖标准 ISO/IEC 18004 QR Code 编码器（纠错级别 L，支持 Version 1 ~ 10）
 * 严格实现：UTF-8 Byte 模式编码、GF(256) Reed-Solomon 纠错码字分块、
 * Finder/Separator/Timing/Alignment 定位图案、BCH(15,5) 格式信息、
 * Golay BCH(18,6) 版本信息（V7~V10）及 8 种掩码惩罚度最优选择。
 */
(function (global) {
  "use strict";

  // Version 1 ~ 10，纠错级别 L 的码字与分块表（ISO/IEC 18004 Table 9）
  // [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  const VERSION_TABLE_L = [
    null,
    [26, 7, 1, 19, 0, 0],     // V1  (21x21, max 17 bytes)
    [44, 10, 1, 34, 0, 0],    // V2  (25x25, max 32 bytes)
    [70, 15, 1, 55, 0, 0],    // V3  (29x29, max 53 bytes)
    [100, 20, 1, 80, 0, 0],   // V4  (33x33, max 78 bytes)
    [134, 26, 1, 108, 0, 0],  // V5  (37x37, max 106 bytes)
    [172, 18, 2, 68, 0, 0],   // V6  (41x41, max 134 bytes)
    [196, 20, 2, 78, 0, 0],   // V7  (45x45, max 154 bytes)
    [242, 24, 2, 97, 0, 0],   // V8  (49x49, max 192 bytes)
    [292, 30, 2, 116, 0, 0],  // V9  (53x53, max 230 bytes)
    [346, 18, 2, 68, 2, 69]   // V10 (57x57, max 271 bytes)
  ];

  // 对齐图形中心坐标（ISO/IEC 18004 Table E.1）
  const ALIGNMENT_CENTERS = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
  ];

  // 预计算 GF(256) 对数表与反对数表（本原多项式 0x11D = x^8+x^4+x^3+x^2+1）
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const root = GF_EXP[i];
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const buf = data.concat(new Array(ecCount).fill(0));
    for (let i = 0; i < data.length; i++) {
      const factor = buf[i];
      if (factor === 0) continue;
      for (let j = 0; j < gen.length; j++) {
        buf[i + j] ^= gfMul(gen[j], factor);
      }
    }
    return buf.slice(data.length);
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const encoded = unescape(encodeURIComponent(str));
    const out = [];
    for (let i = 0; i < encoded.length; i++) {
      out.push(encoded.charCodeAt(i));
    }
    return out;
  }

  function pushBits(arr, val, len) {
    for (let i = len - 1; i >= 0; i--) {
      arr.push((val >>> i) & 1);
    }
  }

  function encodeDataAndEC(bytes) {
    let version = 1;
    for (; version <= 10; version++) {
      const spec = VERSION_TABLE_L[version];
      const dataCapBytes = spec[2] * spec[3] + spec[4] * spec[5];
      const countBits = version <= 9 ? 8 : 16;
      const neededBits = 4 + countBits + bytes.length * 8;
      if (neededBits <= dataCapBytes * 8) break;
    }
    if (version > 10) {
      throw new Error("MiniQR: URL 过长，超出 Version 10 容量");
    }

    const spec = VERSION_TABLE_L[version];
    const ecPerBlock = spec[1];
    const g1Blocks = spec[2];
    const g1Data = spec[3];
    const g2Blocks = spec[4];
    const g2Data = spec[5];
    const totalDataCodewords = g1Blocks * g1Data + g2Blocks * g2Data;
    const totalDataBits = totalDataCodewords * 8;

    const bits = [];
    pushBits(bits, 0x4, 4); // Byte Mode
    pushBits(bits, bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bits, bytes[i], 8);
    }

    // 终止符（至多 4 个 0）
    const termLen = Math.min(4, totalDataBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    // 补齐字节边界
    while (bits.length % 8 !== 0) bits.push(0);
    // 交替填充码字 0xEC 与 0x11
    let padToggle = 0;
    while (bits.length < totalDataBits) {
      pushBits(bits, padToggle === 0 ? 0xec : 0x11, 8);
      padToggle ^= 1;
    }

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }

    // 分块并计算 RS 纠错码字
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Blocks; i++) {
      const blk = dataBytes.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const blk = dataBytes.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecPerBlock));
    }

    // 交织数据与纠错码字
    const finalBytes = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let col = 0; col < maxDataLen; col++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (col < dataBlocks[b].length) {
          finalBytes.push(dataBlocks[b][col]);
        }
      }
    }
    for (let col = 0; col < ecPerBlock; col++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        finalBytes.push(ecBlocks[b][col]);
      }
    }

    return { version, codewords: finalBytes };
  }

  function createMatrix(size) {
    const modules = [];
    const isFunc = [];
    for (let r = 0; r < size; r++) {
      modules.push(new Array(size).fill(false));
      isFunc.push(new Array(size).fill(false));
    }
    return { size, modules, isFunc };
  }

  function setFunc(mat, r, c, dark) {
    if (r < 0 || r >= mat.size || c < 0 || c >= mat.size) return;
    mat.modules[r][c] = Boolean(dark);
    mat.isFunc[r][c] = true;
  }

  function drawFinderAndSeparator(mat, row, col) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || r >= mat.size || c < 0 || c >= mat.size) continue;
        const inFinder = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        let dark = false;
        if (inFinder) {
          const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          dark = dist !== 2; // 7x7 outer ring (dist 3), white gap (dist 2), 3x3 core (dist 0/1)
        }
        setFunc(mat, r, c, dark);
      }
    }
  }

  function drawAlignmentPattern(mat, centerR, centerC) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dist = Math.max(Math.abs(dr), Math.abs(dc));
        setFunc(mat, centerR + dr, centerC + dc, dist !== 1);
      }
    }
  }

  function computeFormatBits(maskIdx) {
    // Error Correction Level L = 01
    const data = (0x1 << 3) | (maskIdx & 0x7);
    let rem = data << 10;
    for (let i = 4; i >= 0; i--) {
      if ((rem >>> (i + 10)) & 1) {
        rem ^= 0x537 << i;
      }
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function drawFormatInfo(mat, maskIdx) {
    const bits = computeFormatBits(maskIdx);
    const s = mat.size;

    // 区域 1：围绕左上定位标（Bit 14 在 (8,0) 到 Bit 0 在 (0,8)）
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
      [8, 7], [8, 8], [7, 8],
      [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let k = 0; k < 15; k++) {
      const bitVal = ((bits >>> (14 - k)) & 1) === 1;
      setFunc(mat, coords1[k][0], coords1[k][1], bitVal);
    }

    // 区域 2：左下竖条 + 右上横条
    for (let k = 0; k < 7; k++) {
      const bitVal = ((bits >>> (14 - k)) & 1) === 1;
      setFunc(mat, s - 1 - k, 8, bitVal);
    }
    for (let k = 7; k < 15; k++) {
      const bitVal = ((bits >>> (14 - k)) & 1) === 1;
      setFunc(mat, 8, s - 15 + k, bitVal);
    }
  }

  function drawVersionInfo(mat, version) {
    if (version < 7) return;
    let rem = version << 12;
    for (let i = 5; i >= 0; i--) {
      if ((rem >>> (i + 12)) & 1) {
        rem ^= 0x1f25 << i;
      }
    }
    const bits = (version << 12) | rem;
    const s = mat.size;
    for (let i = 0; i < 18; i++) {
      const bitVal = ((bits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = s - 11 + (i % 3);
      setFunc(mat, a, b, bitVal);
      setFunc(mat, b, a, bitVal);
    }
  }

  function drawFunctionPatterns(mat, version) {
    const s = mat.size;
    drawFinderAndSeparator(mat, 0, 0);
    drawFinderAndSeparator(mat, 0, s - 7);
    drawFinderAndSeparator(mat, s - 7, 0);

    // 定位标间的黑白交替线（Timing Patterns）
    for (let i = 8; i < s - 8; i++) {
      const dark = i % 2 === 0;
      setFunc(mat, 6, i, dark);
      setFunc(mat, i, 6, dark);
    }

    // 对齐图形（跳过与三个角 Finder 重叠的位置）
    const centers = ALIGNMENT_CENTERS[version] || [];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const r = centers[i];
        const c = centers[j];
        if ((r <= 8 && c <= 8) || (r <= 8 && c >= s - 8) || (r >= s - 8 && c <= 8)) {
          continue;
        }
        drawAlignmentPattern(mat, r, c);
      }
    }

    // 固定深色模块 (4*V + 9, 8)
    setFunc(mat, 4 * version + 9, 8, true);

    // 预留 Format Info 与 Version Info 占位
    drawFormatInfo(mat, 0);
    drawVersionInfo(mat, version);
  }

  function placeCodewords(mat, codewords) {
    const s = mat.size;
    const totalBits = codewords.length * 8;
    let bitIdx = 0;

    // 沿两列宽度的竖直之字形从右往左填充（跳过第 6 列垂直 Timing）
    for (let right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < s; vert++) {
        const upward = (((right + 1) & 2) === 0);
        const r = upward ? s - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!mat.isFunc[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              const byteVal = codewords[bitIdx >>> 3];
              dark = ((byteVal >>> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            mat.modules[r][c] = dark;
          }
        }
      }
    }
  }

  function maskCondition(maskIdx, r, c) {
    switch (maskIdx) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMask(mat, maskIdx) {
    const s = mat.size;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (!mat.isFunc[r][c] && maskCondition(maskIdx, r, c)) {
          mat.modules[r][c] = !mat.modules[r][c];
        }
      }
    }
    drawFormatInfo(mat, maskIdx);
  }

  function countFinderLikePenalty(line) {
    // 检查 1:1:3:1:1 并至少在一侧存在 4 模块白区
    let score = 0;
    const len = line.length;
    for (let i = 0; i <= len - 7; i++) {
      if (
        line[i] &&
        !line[i + 1] &&
        line[i + 2] &&
        line[i + 3] &&
        line[i + 4] &&
        !line[i + 5] &&
        line[i + 6]
      ) {
        const leftClear = i >= 4 && !line[i - 1] && !line[i - 2] && !line[i - 3] && !line[i - 4];
        const rightClear =
          i + 10 < len && !line[i + 7] && !line[i + 8] && !line[i + 9] && !line[i + 10];
        if (leftClear || rightClear) score += 40;
      }
    }
    return score;
  }

  function calcPenalty(mat) {
    const s = mat.size;
    const m = mat.modules;
    let penalty = 0;

    // N1 + N3 按行、按列扫描
    for (let r = 0; r < s; r++) {
      let runLen = 1;
      for (let c = 1; c < s; c++) {
        if (m[r][c] === m[r][c - 1]) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
      penalty += countFinderLikePenalty(m[r]);
    }

    for (let c = 0; c < s; c++) {
      const colArr = new Array(s);
      colArr[0] = m[0][c];
      let runLen = 1;
      for (let r = 1; r < s; r++) {
        colArr[r] = m[r][c];
        if (m[r][c] === m[r - 1][c]) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
      penalty += countFinderLikePenalty(colArr);
    }

    // N2: 2x2 同色方块
    for (let r = 0; r < s - 1; r++) {
      for (let c = 0; c < s - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // N4: 深色占比偏离 50%
    let darkCount = 0;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (m[r][c]) darkCount++;
      }
    }
    const pctDiff = Math.abs((darkCount * 100) / (s * s) - 50);
    penalty += Math.floor(pctDiff / 5) * 10;

    return penalty;
  }

  function encode(text) {
    const bytes = utf8Bytes(String(text || ""));
    const { version, codewords } = encodeDataAndEC(bytes);
    const size = 17 + 4 * version;
    const base = createMatrix(size);
    drawFunctionPatterns(base, version);
    placeCodewords(base, codewords);

    let bestMask = 0;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      applyMask(base, mask);
      const score = calcPenalty(base);
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
      }
      // 还原数据区掩码以便测试下一个 mask
      applyMask(base, mask);
    }

    applyMask(base, bestMask);
    return {
      version,
      mask: bestMask,
      size: base.size,
      modules: base.modules
    };
  }

  global.MiniQR = {
    encode,
    computeFormatBits
  };
})(typeof window !== "undefined" ? window : globalThis);
