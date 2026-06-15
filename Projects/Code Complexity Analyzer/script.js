(function () {
  'use strict';

  // ─── State ───────────────────────────────────────────────────────────────
  const state = {
    sourceCode: '',
    language: 'javascript',
    totalLines: 0,
    functionCount: 0,
    branchCount: 0,
    loopCount: 0,
    complexityScore: 0,
    maintainabilityScore: 0,
    riskLevel: 'Unknown',
    techDebtLevel: 'Unknown',
    heatmapData: [],
    functionRankings: [],
    insights: [],
    lastAnalysis: null,
    isAnalyzing: false
  };

  // ─── Language Config ─────────────────────────────────────────────────────
  const LANG_CONFIG = {
    javascript: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g, /`[^`]*`/g],
      funcPattern: /(?:function\s+\w*\s*\([^)]*\)\s*\{|=>\s*\{|\b\w+\s*\([^)]*\)\s*\{|\b\w+\s*=\s*(?:async\s+)?\([^)]*\)\s*=>|async\s+function\s+\w*\s*\()/g,
      loopPattern: /\b(for|while)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: /\bfor\s*\(\s*(?:let|var|const|)\s+\w+\s+(?:of|in)\s+/g,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: /\bcatch\s*\(/g,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    typescript: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g, /`[^`]*`/g],
      funcPattern: /(?:function\s+\w*\s*\([^)]*\)\s*\{|=>\s*\{|\b\w+\s*\([^)]*\)\s*\{|\b\w+\s*=\s*(?:async\s+)?\([^)]*\)\s*=>|async\s+function\s+\w*\s*\()/g,
      loopPattern: /\b(for|while)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: /\bfor\s*\(\s*(?:let|var|const|)\s+\w+\s+(?:of|in)\s+/g,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: /\bcatch\s*\(/g,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    python: {
      comments: [/#.*/g, /'''[\s\S]*?'''/g, /"""[\s\S]*?"""/g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /\bdef\s+\w+\s*\([^)]*\)\s*:/g,
      loopPattern: /\b(for|while)\s+/g,
      doWhilePattern: null,
      forEachPattern: /\bfor\s+\w+\s+in\s+/g,
      ifPattern: /\bif\s+/g,
      elseIfPattern: /\belif\s+/g,
      switchPattern: null,
      casePattern: null,
      catchPattern: /\bexcept\b/g,
      logicalAnd: /\band\b/g,
      logicalOr: /\bor\b/g,
      ternary: null
    },
    java: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /(?:\b(?:public|private|protected|static|final|synchronized|abstract)\s+)*\w+(?:<[^>]+>)?\s+\w+\s*\([^)]*\)\s*(?:throws\s+\w+(?:,\s*\w+)*)?\s*\{/g,
      loopPattern: /\b(for|while)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: /\bfor\s*\(\s*\w+\s+\w+\s*:/g,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: /\bcatch\s*\(/g,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    c: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /(?:\w+\s+)+\w+\s*\([^)]*\)\s*(?:\{|;)/g,
      loopPattern: /\b(for|while)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: null,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: null,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    cpp: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /(?:\w+(?:\s*::\s*\w+)?\s+(?:\w+)\s*\([^)]*\)\s*(?:const|override|final|noexcept)?\s*(?:\{|;))/g,
      loopPattern: /\b(for|while)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: /\bfor\s*\(\s*(?:auto|int|long|float|double|char|)\s+\w+\s*:/g,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: /\bcatch\s*\(/g,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    csharp: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /(?:(?:public|private|protected|internal|static|virtual|override|abstract|async|unsafe)\s+)*\w+(?:<[^>]+>)?\s+\w+\s*\([^)]*\)\s*(?:\{|=>)/g,
      loopPattern: /\b(for|while|foreach)\s*\(/g,
      doWhilePattern: /\bdo\s*\{/g,
      forEachPattern: /\bforeach\s*\(/g,
      ifPattern: /\bif\s*\(/g,
      elseIfPattern: /\belse\s+if\s*\(/g,
      switchPattern: /\bswitch\s*\(/g,
      casePattern: /\bcase\s+/g,
      catchPattern: /\bcatch\s*\(/g,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: /\?\s*[^:]*\s*:/g
    },
    go: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g, /`[^`]*`/g],
      funcPattern: /\bfunc\s+\w+\s*\([^)]*\)\s*(?:\w+\s*)?\{/g,
      loopPattern: /\bfor\s+(?:\w+\s*:=\s*\w+;|\w+\s+range\s+|.*;|)/g,
      doWhilePattern: null,
      forEachPattern: /\bfor\s+\w+\s*:=\s*range\s+/g,
      ifPattern: /\bif\s+/g,
      elseIfPattern: /\belse\s+if\s+/g,
      switchPattern: /\bswitch\s+/g,
      casePattern: /\bcase\s+/g,
      catchPattern: null,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: null
    },
    rust: {
      comments: [/\/\/.*/g, /\/\*[\s\S]*?\*\//g],
      strings: [/'[^']*'/g, /"[^"]*"/g],
      funcPattern: /\bfn\s+\w+\s*\([^)]*\)\s*(?:->\s*\w+(?:<[^>]+>)?)?\s*\{/g,
      loopPattern: /\b(for|while)\s+/g,
      doWhilePattern: /\bloop\s*\{/g,
      forEachPattern: /\bfor\s+\w+\s+in\s+/g,
      ifPattern: /\bif\s+/g,
      elseIfPattern: /\belse\s+if\s+/g,
      switchPattern: /\bmatch\s+/g,
      casePattern: /\w+\s*=>/g,
      catchPattern: null,
      logicalAnd: /&&/g,
      logicalOr: /\|\|/g,
      ternary: null
    }
  };

  // ─── Sample Code ─────────────────────────────────────────────────────────
  const SAMPLE_CODE = `function calculateInvoiceTotal(items, customerType, discountCode) {
    let total = 0;
    let discount = 0;
    let taxRate = 0.08;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      let itemPrice = item.price * item.quantity;

      if (item.category === 'electronics') {
        itemPrice *= 1.15;
      } else if (item.category === 'clothing') {
        if (itemPrice > 100) {
          itemPrice *= 0.9;
        }
      }

      if (customerType === 'premium') {
        discount += itemPrice * 0.1;
      } else if (customerType === 'vip') {
        discount += itemPrice * 0.2;
      } else if (customerType === 'wholesale') {
        discount += itemPrice * 0.15;
        if (item.quantity >= 10) {
          discount += itemPrice * 0.05;
        }
      }

      total += itemPrice;
    }

    switch (discountCode) {
      case 'SAVE10':
        discount += total * 0.1;
        break;
      case 'SAVE20':
        discount += total * 0.2;
        break;
      case 'FREESHIP':
        discount += 10;
        break;
      default:
        break;
    }

    total -= discount;

    if (total > 0 && customerType !== 'internal') {
      total += total * taxRate;
    }

    return total > 0 ? total : 0;
  }`;

  // ─── DOM References ──────────────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);
  const dom = {
    codeInput: $('code-input'),
    lineNumbers: $('line-numbers'),
    langSelect: $('language-select'),
    lineCount: $('line-count'),
    charCount: $('char-count'),
    qmLines: $('qm-lines'),
    qmFunctions: $('qm-functions'),
    qmBranches: $('qm-branches'),
    qmLoops: $('qm-loops'),
    analysisLang: $('analysis-lang-label'),
    analysisStatus: $('analysis-status'),
    analysisStatusLabel: $('analysis-status-label'),
    analysisTimestamp: $('analysis-timestamp'),
    scComplexity: $('sc-complexity'),
    scComplexityCat: $('sc-complexity-cat'),
    scMaintainability: $('sc-maintainability'),
    scMaintainabilityCat: $('sc-maintainability-cat'),
    scRisk: $('sc-risk'),
    scRiskDesc: $('sc-risk-desc'),
    scTechDebt: $('sc-techdebt'),
    scTechDebtDesc: $('sc-techdebt-desc'),
    gaugeFill: $('gauge-fill'),
    gaugeValue: $('gauge-value'),
    gaugeRating: $('gauge-rating'),
    heatmapContainer: $('heatmap-container'),
    funcTableWrapper: $('function-table-wrapper'),
    insightsContainer: $('insights-container'),
    btnAnalyze: $('btn-analyze'),
    btnSample: $('btn-sample'),
    btnClear: $('btn-clear'),
    btnExport: $('btn-export'),
    editorStats: $('editor-stats')
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────
  function stripCommentsAndStrings(code, config) {
    let cleaned = code;
    const patterns = [...(config.comments || []), ...(config.strings || [])];
    for (const re of patterns) {
      cleaned = cleaned.replace(re, (match) => ' '.repeat(match.length));
    }
    return cleaned;
  }

  function getMatchCount(pattern, text) {
    if (!pattern) return 0;
    const matches = text.match(pattern);
    return matches ? matches.length : 0;
  }

  function now() {
    return new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  // ─── Core Analysis ───────────────────────────────────────────────────────
  function analyzeCode(code, langKey) {
    const config = LANG_CONFIG[langKey] || LANG_CONFIG.javascript;
    const cleaned = stripCommentsAndStrings(code, config);
    const lines = code.split('\n');
    const totalLines = lines.length;

    const funcMatches = [];
    const funcRegex = config.funcPattern;
    if (funcRegex) {
      const re = new RegExp(funcRegex.source, 'g');
      let m;
      while ((m = re.exec(code)) !== null) {
        const lineNum = code.substring(0, m.index).split('\n').length;
        const name = extractFunctionName(m[0], langKey);
        funcMatches.push({ name, index: m.index, line: lineNum, raw: m[0] });
      }
    }

    const ifCount = getMatchCount(config.ifPattern, cleaned);
    const elseIfCount = getMatchCount(config.elseIfPattern, cleaned);
    const switchCount = getMatchCount(config.switchPattern, cleaned);
    const caseCount = getMatchCount(config.casePattern, cleaned);
    const catchCount = getMatchCount(config.catchPattern, cleaned);
    const loopCount = getMatchCount(config.loopPattern, cleaned);
    const doWhileCount = getMatchCount(config.doWhilePattern, cleaned);
    const forEachCount = getMatchCount(config.forEachPattern, cleaned);
    const andCount = getMatchCount(config.logicalAnd, cleaned);
    const orCount = getMatchCount(config.logicalOr, cleaned);
    const ternaryCount = getMatchCount(config.ternary, cleaned);

    const totalLoops = loopCount + doWhileCount + forEachCount;
    const totalBranches = ifCount + elseIfCount + switchCount + caseCount + catchCount;
    const logicalOps = andCount + orCount;

    const baseComplexity = 1;
    const cyclomaticComplexity = baseComplexity + totalBranches + totalLoops + logicalOps + ternaryCount;

    const funcCount = funcMatches.length;

    const nestingDepth = calculateNestingDepth(code, langKey);

    const maintainability = calculateMaintainability(cyclomaticComplexity, totalLines, funcCount, nestingDepth);

    const riskLevel = getRiskLevel(cyclomaticComplexity);
    const techDebtLevel = getTechDebtLevel(maintainability);

    const heatmapData = generateHeatmap(code, langKey);

    const functionRankings = funcMatches.map(fn => {
      const fnComplexity = estimateFunctionComplexity(code, fn, langKey);
      const fnRisk = getRiskLevel(fnComplexity);
      const fnMaintain = estimateFunctionMaintainability(fnComplexity);
      return {
        name: fn.name,
        line: fn.line,
        complexity: fnComplexity,
        risk: fnRisk,
        maintainability: fnMaintain
      };
    }).sort((a, b) => b.complexity - a.complexity);

    const insights = generateInsights({
      complexity: cyclomaticComplexity,
      maintainability,
      riskLevel,
      techDebtLevel,
      totalLines,
      funcCount,
      totalBranches,
      totalLoops,
      functionRankings,
      nestingDepth
    });

    return {
      totalLines,
      funcCount,
      totalBranches,
      totalLoops,
      cyclomaticComplexity,
      maintainability,
      riskLevel,
      techDebtLevel,
      heatmapData,
      functionRankings,
      insights,
      nestingDepth
    };
  }

  function extractFunctionName(match, langKey) {
    const clean = match.trim();
    if (langKey === 'python') {
      const m = clean.match(/def\s+(\w+)/);
      return m ? m[1] : 'anonymous';
    }
    if (langKey === 'go') {
      const m = clean.match(/func\s+(\w+)/);
      return m ? m[1] : 'anonymous';
    }
    if (langKey === 'rust') {
      const m = clean.match(/fn\s+(\w+)/);
      return m ? m[1] : 'anonymous';
    }
    const m = clean.match(/function\s+(\w+)/) || clean.match(/^(\w+)\s*\(/) || clean.match(/(\w+)\s*=\s*(?:async\s+)?\(/);
    return m ? m[1] : 'anonymous';
  }

  function calculateNestingDepth(code, langKey) {
    const lines = code.split('\n');
    let maxDepth = 0;
    let currentDepth = 0;
    for (const line of lines) {
      const openBraces = (line.match(/\{/g) || []).length;
      const closeBraces = (line.match(/\}/g) || []).length;
      const openParens = (line.match(/\(/g) || []).length;
      const closeParens = (line.match(/\)/g) || []).length;

      if (langKey === 'python') {
        const indent = line.search(/\S/);
        if (indent > 0) {
          currentDepth = Math.floor(indent / 2);
        } else if (indent === 0 && line.trim() !== '') {
          currentDepth = 0;
        }
      } else {
        currentDepth += openBraces - closeBraces + openParens - closeParens;
      }
      maxDepth = Math.max(maxDepth, currentDepth);
    }
    return Math.max(1, maxDepth);
  }

  function calculateMaintainability(complexity, loc, funcCount, nestingDepth) {
    const complexityFactor = Math.max(0, 100 - complexity * 3);
    const locFactor = Math.max(0, 100 - (loc / 10));
    const funcFactor = funcCount > 0 ? Math.min(100, 30 + (70 / Math.max(1, funcCount))) : 30;
    const nestingFactor = Math.max(0, 100 - nestingDepth * 8);

    const score = Math.round(
      complexityFactor * 0.35 +
      locFactor * 0.2 +
      funcFactor * 0.2 +
      nestingFactor * 0.25
    );

    return Math.max(0, Math.min(100, score));
  }

  function estimateFunctionComplexity(code, fn, langKey) {
    const lines = code.split('\n');
    const startLine = fn.line - 1;
    const fnEnd = findFunctionEnd(lines, startLine, langKey);
    const fnCode = lines.slice(startLine, fnEnd + 1).join('\n');
    const analysis = analyzeCode(fnCode, langKey);
    return analysis.cyclomaticComplexity;
  }

  function findFunctionEnd(lines, startLine, langKey) {
    if (langKey === 'python') {
      const startIndent = lines[startLine].search(/\S/);
      for (let i = startLine + 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        const indent = lines[i].search(/\S/);
        if (indent <= startIndent && lines[i].trim() !== '') {
          return i - 1;
        }
      }
      return lines.length - 1;
    }

    let braceCount = 0;
    let started = false;
    for (let i = startLine; i < lines.length; i++) {
      const line = lines[i];
      for (const ch of line) {
        if (ch === '{') { braceCount++; started = true; }
        if (ch === '}') { braceCount--; }
      }
      if (started && braceCount <= 0) {
        return i;
      }
    }
    return lines.length - 1;
  }

  function estimateFunctionMaintainability(complexity) {
    if (complexity <= 5) return 90;
    if (complexity <= 10) return 75;
    if (complexity <= 20) return 55;
    return 35;
  }

  function getRiskLevel(complexity) {
    if (complexity <= 5) return 'Low';
    if (complexity <= 10) return 'Moderate';
    if (complexity <= 20) return 'High';
    return 'Critical';
  }

  function getTechDebtLevel(maintainability) {
    if (maintainability >= 85) return 'Negligible';
    if (maintainability >= 70) return 'Low';
    if (maintainability >= 50) return 'Moderate';
    return 'High';
  }

  // ─── Heatmap ─────────────────────────────────────────────────────────────
  function generateHeatmap(code, langKey) {
    const config = LANG_CONFIG[langKey] || LANG_CONFIG.javascript;
    const cleaned = stripCommentsAndStrings(code, config);
    const lines = code.split('\n');
    const heatmap = [];

    const cleanedLines = cleaned.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const lineNum = i + 1;
      const lineText = lines[i];
      const cleanedLine = cleanedLines[i] || '';

      let weight = 0;
      const details = [];

      if (config.ifPattern) {
        const c = (cleanedLine.match(config.ifPattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} if`); }
      }
      if (config.elseIfPattern) {
        const c = (cleanedLine.match(config.elseIfPattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} else if`); }
      }
      if (config.switchPattern) {
        const c = (cleanedLine.match(config.switchPattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} switch`); }
      }
      if (config.casePattern) {
        const c = (cleanedLine.match(config.casePattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} case`); }
      }
      if (config.catchPattern) {
        const c = (cleanedLine.match(config.catchPattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} catch`); }
      }
      if (config.loopPattern) {
        const c = (cleanedLine.match(config.loopPattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} loop`); }
      }
      if (config.doWhilePattern) {
        const c = (cleanedLine.match(config.doWhilePattern) || []).length;
        if (c > 0) { weight += c; details.push(`${c} do-while`); }
      }
      if (config.logicalAnd) {
        const c = (cleanedLine.match(config.logicalAnd) || []).length;
        if (c > 0) { weight += c; details.push(`${c} &&`); }
      }
      if (config.logicalOr) {
        const c = (cleanedLine.match(config.logicalOr) || []).length;
        if (c > 0) { weight += c; details.push(`${c} ||`); }
      }
      if (config.ternary) {
        const c = (cleanedLine.match(config.ternary) || []).length;
        if (c > 0) { weight += c; details.push(`${c} ternary`); }
      }

      let level = 'low';
      if (weight >= 4) level = 'extreme';
      else if (weight >= 2) level = 'high';
      else if (weight >= 1) level = 'moderate';

      heatmap.push({
        line: lineNum,
        code: lineText,
        weight,
        level,
        details: details.join(', ') || 'simple'
      });
    }

    return heatmap;
  }

  // ─── Insights ────────────────────────────────────────────────────────────
  function generateInsights(data) {
    const insights = [];

    if (data.complexity > 20) {
      insights.push({
        type: 'danger',
        icon: 'alert-triangle',
        text: 'Overall cyclomatic complexity is very high (' + data.complexity + '). Consider refactoring into smaller, testable units.'
      });
    } else if (data.complexity > 10) {
      insights.push({
        type: 'warning',
        icon: 'alert-circle',
        text: 'Moderate complexity detected (' + data.complexity + '). Review functions with highest complexity scores.'
      });
    } else {
      insights.push({
        type: 'positive',
        icon: 'check-circle',
        text: 'Overall code complexity is well-managed (' + data.complexity + '). Maintain current patterns.'
      });
    }

    if (data.maintainability < 50) {
      insights.push({
        type: 'danger',
        icon: 'alert-triangle',
        text: 'Maintainability score is critical (' + data.maintainability + '). Significant refactoring recommended to improve code health.'
      });
    } else if (data.maintainability < 70) {
      insights.push({
        type: 'warning',
        icon: 'alert-circle',
        text: 'Maintainability score is moderate (' + data.maintainability + '). Consider improving documentation and reducing complexity.'
      });
    } else if (data.maintainability >= 85) {
      insights.push({
        type: 'positive',
        icon: 'check-circle',
        text: 'Excellent maintainability score (' + data.maintainability + '). Codebase is well-structured and easy to maintain.'
      });
    }

    if (data.funcCount > 0) {
      const highComplexityFns = data.functionRankings.filter(f => f.complexity > 10);
      if (highComplexityFns.length > 0) {
        const worst = highComplexityFns[0];
        insights.push({
          type: 'danger',
          icon: 'alert-triangle',
          text: '"' + worst.name + '" has high complexity (' + worst.complexity + '). Contains excessive branching — consider extracting nested logic.'
        });
      }

      if (data.functionRankings.length > 5) {
        insights.push({
          type: 'suggestion',
          icon: 'file-text',
          text: 'File contains ' + data.funcCount + ' functions. Review for single-responsibility adherence.'
        });
      }
    }

    if (data.nestingDepth > 5) {
      insights.push({
        type: 'warning',
        icon: 'alert-circle',
        text: 'Deep nesting detected (depth: ' + data.nestingDepth + '). Deeply nested code reduces readability and testability.'
      });
    }

    if (data.totalLines > 200) {
      insights.push({
        type: 'suggestion',
        icon: 'file-text',
        text: 'Large file (' + data.totalLines + ' lines). Consider splitting into smaller modules for better maintainability.'
      });
    }

    if (data.totalBranches === 0 && data.totalLoops === 0) {
      insights.push({
        type: 'positive',
        icon: 'check-circle',
        text: 'Code structure follows linear patterns with minimal branching — highly maintainable.'
      });
    }

    return insights;
  }

  // ─── UI Rendering ────────────────────────────────────────────────────────
  function updateLineNumbers() {
    const lines = dom.codeInput.value.split('\n');
    const count = lines.length;
    const nums = Array.from({ length: count }, (_, i) => i + 1).join('\n');
    dom.lineNumbers.textContent = nums;
  }

  function updateEditorStats() {
    const code = dom.codeInput.value;
    const lines = code.split('\n');
    const lineCount = code === '' ? 0 : lines.length;
    const charCount = code.length;
    dom.lineCount.textContent = lineCount + ' lines';
    dom.charCount.textContent = charCount + ' chars';
    dom.qmLines.textContent = lineCount;
  }

  function updateQuickMetrics(parsed) {
    dom.qmFunctions.textContent = parsed.funcCount;
    dom.qmBranches.textContent = parsed.totalBranches;
    dom.qmLoops.textContent = parsed.totalLoops;
  }

  function setAnalyzing(analyzing) {
    state.isAnalyzing = analyzing;
    dom.btnAnalyze.disabled = analyzing;
    dom.btnAnalyze.textContent = analyzing ? 'Analyzing...' : 'Analyze Complexity';
    if (analyzing) {
      dom.analysisStatus.dataset.status = 'analyzing';
      dom.analysisStatusLabel.textContent = 'Analyzing...';
    }
  }

  function updateAnalysisHeader(lang, status, timestamp) {
    dom.analysisLang.textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
    dom.analysisStatus.dataset.status = status;
    const labels = { idle: 'Awaiting Analysis', analyzing: 'Analyzing...', complete: 'Analysis Complete', error: 'Analysis Error' };
    dom.analysisStatusLabel.textContent = labels[status] || status;
    if (timestamp) dom.analysisTimestamp.textContent = timestamp;
  }

  function updateScoreCards(data) {
    dom.scComplexity.textContent = data.cyclomaticComplexity;
    dom.scComplexityCat.textContent = data.riskLevel === 'Low' ? 'Low Complexity' :
      data.riskLevel === 'Moderate' ? 'Moderate Complexity' :
      data.riskLevel === 'High' ? 'High Complexity' : 'Very High Complexity';
    dom.scComplexityCat.style.color = data.riskLevel === 'Low' ? 'var(--excellent)' :
      data.riskLevel === 'Moderate' ? 'var(--moderate)' :
      data.riskLevel === 'High' ? 'var(--heat-high)' : 'var(--critical)';

    dom.scMaintainability.textContent = data.maintainability;
    const maintCat = data.maintainability >= 85 ? 'Excellent' :
      data.maintainability >= 70 ? 'Good' :
      data.maintainability >= 50 ? 'Moderate' : 'Poor';
    dom.scMaintainabilityCat.textContent = maintCat;
    dom.scMaintainabilityCat.style.color = maintCat === 'Excellent' ? 'var(--excellent)' :
      maintCat === 'Good' ? 'var(--good)' :
      maintCat === 'Moderate' ? 'var(--moderate)' : 'var(--poor)';

    dom.scRisk.textContent = data.riskLevel;
    dom.scRisk.style.color = data.riskLevel === 'Low' ? 'var(--excellent)' :
      data.riskLevel === 'Moderate' ? 'var(--moderate)' :
      data.riskLevel === 'High' ? 'var(--heat-high)' : 'var(--critical)';
    dom.scRiskDesc.textContent = data.riskLevel === 'Low' ? 'Maintainable' :
      data.riskLevel === 'Moderate' ? 'Monitor Regularly' :
      data.riskLevel === 'High' ? 'Needs Refactoring' : 'Urgent Refactoring';

    dom.scTechDebt.textContent = data.techDebtLevel;
    dom.scTechDebt.style.color = data.techDebtLevel === 'Negligible' ? 'var(--excellent)' :
      data.techDebtLevel === 'Low' ? 'var(--good)' :
      data.techDebtLevel === 'Moderate' ? 'var(--moderate)' : 'var(--critical)';
    dom.scTechDebtDesc.textContent = data.techDebtLevel === 'Negligible' ? 'Healthy Codebase' :
      data.techDebtLevel === 'Low' ? 'Minimal Debt' :
      data.techDebtLevel === 'Moderate' ? 'Address Soon' : 'Significant Debt';
  }

  function updateGauge(score) {
    const circumference = 251.2;
    const offset = circumference - (score / 100) * circumference;
    dom.gaugeFill.style.strokeDashoffset = offset;
    dom.gaugeValue.textContent = score;

    let rating, cls;
    if (score >= 85) { rating = 'Excellent'; cls = 'excellent'; }
    else if (score >= 70) { rating = 'Good'; cls = 'good'; }
    else if (score >= 50) { rating = 'Moderate'; cls = 'moderate'; }
    else { rating = 'Poor'; cls = 'poor'; }

    dom.gaugeRating.textContent = rating;
    dom.gaugeRating.className = 'gauge-rating ' + cls;
  }

  function renderHeatmap(heatmapData) {
    if (!heatmapData || heatmapData.length === 0) {
      dom.heatmapContainer.innerHTML =
        '<div class="heatmap-empty"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg><p>No code to analyze</p></div>';
      return;
    }

    let html = '';
    for (const hl of heatmapData) {
      const displayCode = hl.code === '' ? ' ' : hl.code;
      html += '<div class="heatline" data-weight="' + hl.weight + '" data-level="' + hl.level + '">' +
        '<span class="hl-line">' + hl.line + '</span>' +
        '<span class="hl-bar level-' + hl.level + '"></span>' +
        '<span class="hl-code">' + escHtml(displayCode) + '</span>' +
        '<span class="hl-tooltip">Weight: ' + hl.weight + ' | ' + hl.details + '</span>' +
        '</div>';
    }
    dom.heatmapContainer.innerHTML = html;
  }

  function escHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderFunctionTable(functions) {
    if (!functions || functions.length === 0) {
      dom.funcTableWrapper.innerHTML =
        '<div class="table-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><path d="M16 18l2-2-2-2M8 6l-2 2 2 2"/><path d="M12 2h4a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2h4z"/></svg><p>No functions detected</p></div>';
      return;
    }

    let html = '<table class="func-table" role="table" aria-label="Function complexity rankings"><thead><tr>' +
      '<th data-sort="name" role="columnheader" tabindex="0" aria-sort="none">Function <span class="sort-icon">↕</span></th>' +
      '<th data-sort="complexity" role="columnheader" tabindex="0" aria-sort="none">Complexity <span class="sort-icon">↕</span></th>' +
      '<th data-sort="risk" role="columnheader" tabindex="0" aria-sort="none">Risk Level <span class="sort-icon">↕</span></th>' +
      '<th data-sort="maintainability" role="columnheader" tabindex="0" aria-sort="none">Maintainability <span class="sort-icon">↕</span></th>' +
      '</tr></thead><tbody>';

    for (const fn of functions) {
      const riskCls = fn.risk === 'Low' ? 'low' : fn.risk === 'Moderate' ? 'moderate-risk' : fn.risk === 'High' ? 'high' : 'critical';
      html += '<tr>' +
        '<td>' + escHtml(fn.name) + '</td>' +
        '<td>' + fn.complexity + '</td>' +
        '<td><span class="risk-badge ' + riskCls + '">' + fn.risk + '</span></td>' +
        '<td>' + fn.maintainability + '</td>' +
        '</tr>';
    }

    html += '</tbody></table>';
    dom.funcTableWrapper.innerHTML = html;

    const headers = dom.funcTableWrapper.querySelectorAll('th[data-sort]');
    let sortAsc = {};
    headers.forEach(h => {
      h.addEventListener('click', () => sortTable(h.dataset.sort, functions));
      h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') sortTable(h.dataset.sort, functions); });
    });
  }

  let sortAsc = {};
  function sortTable(key, functions) {
    sortAsc[key] = !sortAsc[key];
    const dir = sortAsc[key] ? 1 : -1;
    const sorted = [...functions].sort((a, b) => {
      const va = a[key], vb = b[key];
      if (typeof va === 'string') return va.localeCompare(vb) * dir;
      return (va - vb) * dir;
    });

    dom.funcTableWrapper.querySelectorAll('th').forEach(th => th.classList.remove('sorted'));
    const activeTh = dom.funcTableWrapper.querySelector('th[data-sort="' + key + '"]');
    if (activeTh) activeTh.classList.add('sorted');

    renderFunctionTable(sorted);
    sortAsc[key] = dir === 1;
  }

  function renderInsights(insights) {
    if (!insights || insights.length === 0) {
      dom.insightsContainer.innerHTML =
        '<div class="insights-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><p>No insights generated</p></div>';
      return;
    }

    const icons = {
      'alert-triangle': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      'alert-circle': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
      'check-circle': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      'file-text': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    };

    let html = '';
    for (const ins of insights) {
      const iconHtml = icons[ins.icon] || icons['alert-circle'];
      html += '<div class="insight-item type-' + ins.type + '" role="alert">' +
        '<span class="insight-icon">' + iconHtml + '</span>' +
        '<span class="insight-text">' + escHtml(ins.text) + '</span>' +
        '</div>';
    }
    dom.insightsContainer.innerHTML = html;
  }

  // ─── Main Analysis Flow ──────────────────────────────────────────────────
  function performAnalysis() {
    const code = dom.codeInput.value.trim();
    if (!code) {
      dom.analysisStatus.dataset.status = 'idle';
      dom.analysisStatusLabel.textContent = 'No code to analyze';
      return;
    }

    setAnalyzing(true);
    state.sourceCode = code;
    state.language = dom.langSelect.value;

    updateAnalysisHeader(state.language, 'analyzing', now());

    setTimeout(() => {
      try {
        const results = analyzeCode(code, state.language);

        Object.assign(state, {
          totalLines: results.totalLines,
          functionCount: results.funcCount,
          branchCount: results.totalBranches,
          loopCount: results.totalLoops,
          complexityScore: results.cyclomaticComplexity,
          maintainabilityScore: results.maintainability,
          riskLevel: results.riskLevel,
          techDebtLevel: results.techDebtLevel,
          heatmapData: results.heatmapData,
          functionRankings: results.functionRankings,
          insights: results.insights,
          lastAnalysis: new Date().toISOString()
        });

        updateQuickMetrics(results);
        updateScoreCards(results);
        updateGauge(results.maintainability);
        renderHeatmap(results.heatmapData);
        renderFunctionTable(results.functionRankings);
        renderInsights(results.insights);
        updateAnalysisHeader(state.language, 'complete', now());

        dom.btnExport.disabled = false;
        setAnalyzing(false);
      } catch (err) {
        updateAnalysisHeader(state.language, 'error', now());
        dom.analysisStatusLabel.textContent = 'Error: ' + err.message;
        setAnalyzing(false);
      }
    }, 300);
  }

  // ─── Export ──────────────────────────────────────────────────────────────
  function exportReport() {
    if (!state.lastAnalysis) return;

    const report = {
      title: 'Code Complexity Analysis Report',
      generatedAt: new Date().toISOString(),
      language: state.language,
      metrics: {
        totalLines: state.totalLines,
        functionCount: state.functionCount,
        branchCount: state.branchCount,
        loopCount: state.loopCount,
        cyclomaticComplexity: state.complexityScore,
        maintainabilityScore: state.maintainabilityScore,
        riskLevel: state.riskLevel,
        techDebtLevel: state.techDebtLevel
      },
      functionRankings: state.functionRankings,
      insights: state.insights.map(i => ({ type: i.type, message: i.text })),
      heatmapSummary: {
        totalLines: state.heatmapData.length,
        linesWithComplexity: state.heatmapData.filter(h => h.weight > 0).length,
        averageWeight: state.heatmapData.length > 0
          ? (state.heatmapData.reduce((s, h) => s + h.weight, 0) / state.heatmapData.length).toFixed(2)
          : 0
      }
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'complexity-report-' + Date.now() + '.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─── Event Handlers ──────────────────────────────────────────────────────
  function handleCodeInput() {
    updateLineNumbers();
    updateEditorStats();
  }

  function handleLoadSample() {
    dom.codeInput.value = SAMPLE_CODE;
    handleCodeInput();
    dom.btnExport.disabled = true;
    dom.analysisStatus.dataset.status = 'idle';
    dom.analysisStatusLabel.textContent = 'Sample loaded — run analysis';
    dom.analysisTimestamp.textContent = '--';

    const emptyHeatmap = '<div class="heatmap-empty"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg><p>Run analysis to view complexity heatmap</p></div>';
    dom.heatmapContainer.innerHTML = emptyHeatmap;
    dom.funcTableWrapper.innerHTML = '<div class="table-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><path d="M16 18l2-2-2-2M8 6l-2 2 2 2"/><path d="M12 2h4a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2h4z"/></svg><p>Run analysis to view function rankings</p></div>';
    dom.insightsContainer.innerHTML = '<div class="insights-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><p>Run analysis to generate insights</p></div>';
    resetScoreCards();
  }

  function handleClear() {
    dom.codeInput.value = '';
    handleCodeInput();
    dom.btnExport.disabled = true;
    dom.analysisStatus.dataset.status = 'idle';
    dom.analysisStatusLabel.textContent = 'Awaiting Analysis';
    dom.analysisTimestamp.textContent = '--';
    resetScoreCards();
    state.lastAnalysis = null;

    const emptyHeatmap = '<div class="heatmap-empty"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg><p>Run analysis to view complexity heatmap</p></div>';
    dom.heatmapContainer.innerHTML = emptyHeatmap;
    dom.funcTableWrapper.innerHTML = '<div class="table-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><path d="M16 18l2-2-2-2M8 6l-2 2 2 2"/><path d="M12 2h4a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2h4z"/></svg><p>No functions analyzed yet</p></div>';
    dom.insightsContainer.innerHTML = '<div class="insights-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><p>Run analysis to generate insights</p></div>';
  }

  function resetScoreCards() {
    dom.scComplexity.textContent = '--';
    dom.scComplexityCat.textContent = 'Not Analyzed';
    dom.scComplexityCat.style.color = '';
    dom.scMaintainability.textContent = '--';
    dom.scMaintainabilityCat.textContent = 'Not Analyzed';
    dom.scMaintainabilityCat.style.color = '';
    dom.scRisk.textContent = '--';
    dom.scRisk.style.color = '';
    dom.scRiskDesc.textContent = 'Not Analyzed';
    dom.scTechDebt.textContent = '--';
    dom.scTechDebt.style.color = '';
    dom.scTechDebtDesc.textContent = 'Not Analyzed';

    dom.gaugeFill.style.strokeDashoffset = 251.2;
    dom.gaugeValue.textContent = '--';
    dom.gaugeRating.textContent = 'Not Analyzed';
    dom.gaugeRating.className = 'gauge-rating';

    dom.qmFunctions.textContent = '0';
    dom.qmBranches.textContent = '0';
    dom.qmLoops.textContent = '0';
  }

  // ─── Keyboard shortcuts ──────────────────────────────────────────────────
  function handleKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      performAnalysis();
    }
  }

  // ─── Init ────────────────────────────────────────────────────────────────
  function init() {
    dom.codeInput.addEventListener('input', handleCodeInput);
    dom.codeInput.addEventListener('keydown', handleKeydown);
    dom.langSelect.addEventListener('change', () => {
      state.language = dom.langSelect.value;
      dom.analysisLang.textContent = state.language.charAt(0).toUpperCase() + state.language.slice(1);
    });
    dom.btnAnalyze.addEventListener('click', performAnalysis);
    dom.btnSample.addEventListener('click', handleLoadSample);
    dom.btnClear.addEventListener('click', handleClear);
    dom.btnExport.addEventListener('click', exportReport);

    handleClear();
    updateLineNumbers();
    updateEditorStats();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
