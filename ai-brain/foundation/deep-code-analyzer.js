/**
 * =====================================================================================
 * deep-code-analyzer.js - Deep Code Quality Analysis System
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Ensure generated code meets high quality standards and performance criteria
 * Technical: Analyze complexity, detect code smells, assess performance impact
 * Domain: Universal code quality validation
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: CODE_QUALITY_001, COMPLEXITY_ANALYSIS_001, PERFORMANCE_001
 * 
 * 🔍 ANALYSIS FEATURES:
 * - Cyclomatic complexity analysis
 * - Code smell detection (magic numbers, long functions)
 * - Performance bottleneck identification
 * - Best practices validation (error handling, security)
 * - Technical debt assessment
 * 
 * =====================================================================================
 */

const fs = require('fs');
const path = require('path');

class DeepCodeAnalyzer {
    constructor() {
        this.complexityThresholds = {
            LOW: 10,        // Simple functions
            MEDIUM: 15,     // Moderate complexity
            HIGH: 20,       // Complex functions
            CRITICAL: 25    // Refactoring needed
        };
        
        this.codeSmellPatterns = {
            // Magic numbers (except common ones)
            magicNumbers: /(?<![\w.])\b(?!0|1|2|10|100|1000|24|60)\d{3,}\b/g,
            
            // Long parameter lists
            longParameterList: /\([^)]{100,}\)/g,
            
            // Hardcoded strings that should be constants
            hardcodedStrings: /(["'])[A-Z_]{3,}\1/g,
            
            // Deeply nested code
            deepNesting: /(^\s{12,})/gm,
            
            // Large functions (estimated by braces and lines)
            largeFunctions: /function[^{]*{[^}]{1000,}}/gs,
            
            // Commented out code
            commentedCode: /\/\*[\s\S]*?\*\/|\/\/.*(?:function|if|for|while|const|let|var)/g,
            
            // TODO/FIXME comments (technical debt)
            technicalDebt: /\/\/\s*(TODO|FIXME|HACK|XXX|BUG)[\s:]/gi,
            
            // Duplicate code patterns
            duplicateStrings: /(["'])(.{20,})\1/g,
            
            // Empty catch blocks
            emptyCatch: /catch\s*\([^)]*\)\s*{\s*}/g,
            
            // Console.log in production code
            debugStatements: /console\.(log|debug|info|warn|error)\s*\(/g
        };
        
        this.performanceAntiPatterns = {
            // Synchronous file operations
            syncFileOps: /fs\.(readFileSync|writeFileSync|existsSync)/g,
            
            // Inefficient loops
            inefficientLoops: /for\s*\([^)]*\.length[^)]*\)/g,
            
            // Memory leaks patterns
            memoryLeakPatterns: /setInterval|addEventListener/g,
            
            // Blocking operations
            blockingOperations: /sleep\(|Thread\.sleep|setTimeout\(\s*[^,]*,\s*[1-9]\d{3,}/g,
            
            // N+1 queries pattern
            queryInLoop: /(for|while)[\s\S]*?(query|find|select|execute)/gi,
            
            // Large object creation in loops
            objectInLoop: /(for|while)[\s\S]*?(new\s+\w+|{\s*\w+:)/gi
        };
        
        this.securityPatterns = {
            // SQL injection vulnerabilities
            sqlInjection: /(query|execute)\s*\(\s*["'].*\+.*["']\s*\)/gi,
            
            // XSS vulnerabilities
            xssVulnerabilities: /innerHTML\s*=\s*.*\+/g,
            
            // Unsafe eval usage
            unsafeEval: /eval\s*\(/g,
            
            // Weak crypto
            weakCrypto: /(md5|sha1)\s*\(/gi,
            
            // Unsafe random
            unsafeRandom: /Math\.random\(\)/g,
            
            // Missing input validation
            missingValidation: /req\.(body|query|params)\.\w+(?!\s*&&|\s*\|\||\.trim\(\)|\.validate)/g
        };
        
        this.bestPracticesPatterns = {
            // Missing error handling
            missingErrorHandling: /await\s+[^;]+;(?!\s*catch)/g,
            
            // Proper async/await usage
            improperAsyncAwait: /async\s+function[^{]*{[^}]*(?:return\s+await|await.*return)/gs,
            
            // Missing return types (TypeScript)
            missingReturnTypes: /function\s+\w+\s*\([^)]*\)\s*{/g,
            
            // Inconsistent naming
            inconsistentNaming: /(?:var|let|const)\s+([a-z][a-zA-Z]*_[a-zA-Z]+|[A-Z][a-zA-Z]*[a-z])/g
        };
    }
    
    /**
     * Comprehensive code quality analysis
     */
    async analyzeCodeQuality(codeContent, filePath = 'unknown', options = {}) {
        try {
            const analysis = {
                quality: {
                    score: 100,
                    grade: 'A',
                    issues: [],
                    recommendations: []
                },
                complexity: await this.analyzeComplexity(codeContent, filePath),
                codeSmells: await this.detectCodeSmells(codeContent, filePath),
                performance: await this.assessPerformanceImpact(codeContent, filePath),
                security: await this.validateSecurityPractices(codeContent, filePath),
                bestPractices: await this.validateBestPractices(codeContent, filePath),
                technicalDebt: await this.assessTechnicalDebt(codeContent, filePath),
                maintainability: await this.assessMaintainability(codeContent, filePath),
                metadata: {
                    filePath: filePath,
                    fileSize: codeContent.length,
                    linesOfCode: codeContent.split('\n').length,
                    analysisTimestamp: new Date().toISOString()
                }
            };
            
            // Calculate overall quality score
            analysis.quality = this.calculateOverallQuality(analysis);
            
            return analysis;
            
        } catch (error) {
            return {
                error: true,
                message: `Code analysis failed: ${error.message}`,
                quality: { score: 0, grade: 'F', issues: ['Analysis failed'], recommendations: [] }
            };
        }
    }
    
    /**
     * Analyze cyclomatic complexity and nesting depth
     */
    async analyzeComplexity(codeContent, filePath) {
        const complexity = {
            cyclomatic: 0,
            cognitive: 0,
            nestingDepth: 0,
            functions: [],
            overall: 'LOW',
            issues: [],
            recommendations: []
        };
        
        try {
            // Count decision points for cyclomatic complexity
            const decisionPoints = [
                /\bif\s*\(/g,
                /\belse\s+if\s*\(/g,
                /\bwhile\s*\(/g,
                /\bfor\s*\(/g,
                /\bdo\s*{/g,
                /\bswitch\s*\(/g,
                /\bcase\s+/g,
                /\bcatch\s*\(/g,
                /\?\s*[^:]*:/g,  // Ternary operators
                /&&|\|\|/g       // Logical operators
            ];
            
            let totalComplexity = 1; // Base complexity
            
            for (const pattern of decisionPoints) {
                const matches = codeContent.match(pattern) || [];
                totalComplexity += matches.length;
            }
            
            complexity.cyclomatic = totalComplexity;
            
            // Analyze nesting depth
            const lines = codeContent.split('\n');
            let maxNesting = 0;
            let currentNesting = 0;
            
            for (const line of lines) {
                const openBraces = (line.match(/{/g) || []).length;
                const closeBraces = (line.match(/}/g) || []).length;
                currentNesting += openBraces - closeBraces;
                maxNesting = Math.max(maxNesting, currentNesting);
            }
            
            complexity.nestingDepth = maxNesting;
            
            // Cognitive complexity (more sophisticated)
            complexity.cognitive = this.calculateCognitiveComplexity(codeContent);
            
            // Determine overall complexity level
            if (complexity.cyclomatic <= this.complexityThresholds.LOW) {
                complexity.overall = 'LOW';
            } else if (complexity.cyclomatic <= this.complexityThresholds.MEDIUM) {
                complexity.overall = 'MEDIUM';
            } else if (complexity.cyclomatic <= this.complexityThresholds.HIGH) {
                complexity.overall = 'HIGH';
            } else {
                complexity.overall = 'CRITICAL';
            }
            
            // Generate issues and recommendations
            if (complexity.cyclomatic > this.complexityThresholds.HIGH) {
                complexity.issues.push(`High cyclomatic complexity: ${complexity.cyclomatic} (threshold: ${this.complexityThresholds.HIGH})`);
                complexity.recommendations.push('Consider breaking down large functions into smaller, focused functions');
            }
            
            if (complexity.nestingDepth > 4) {
                complexity.issues.push(`Deep nesting detected: ${complexity.nestingDepth} levels`);
                complexity.recommendations.push('Reduce nesting depth by using early returns or extracting nested logic');
            }
            
            if (complexity.cognitive > complexity.cyclomatic * 1.5) {
                complexity.issues.push(`High cognitive complexity: ${complexity.cognitive}`);
                complexity.recommendations.push('Simplify complex logic and reduce cognitive load');
            }
            
        } catch (error) {
            complexity.issues.push(`Complexity analysis error: ${error.message}`);
        }
        
        return complexity;
    }
    
    /**
     * Calculate cognitive complexity (how hard code is to understand)
     */
    calculateCognitiveComplexity(codeContent) {
        let cognitiveScore = 0;
        
        // Base complexity patterns with cognitive weight
        const cognitivePatterns = [
            { pattern: /\bif\s*\(/g, weight: 1 },
            { pattern: /\belse\s+if\s*\(/g, weight: 1 },
            { pattern: /\belse\s*{/g, weight: 1 },
            { pattern: /\bwhile\s*\(/g, weight: 1 },
            { pattern: /\bfor\s*\(/g, weight: 1 },
            { pattern: /\bdo\s*{/g, weight: 1 },
            { pattern: /\bswitch\s*\(/g, weight: 1 },
            { pattern: /\bcase\s+/g, weight: 1 },
            { pattern: /\bcatch\s*\(/g, weight: 1 },
            { pattern: /\?\s*[^:]*:/g, weight: 1 },  // Ternary
            { pattern: /&&|\|\|/g, weight: 1 },       // Logical operators
            // Higher cognitive load patterns
            { pattern: /\bnew\s+Promise/g, weight: 2 },
            { pattern: /\.then\s*\(/g, weight: 2 },
            { pattern: /async\s*\(/g, weight: 1 },
            { pattern: /await\s+/g, weight: 1 },
            { pattern: /setTimeout|setInterval/g, weight: 2 },
            { pattern: /JSON\.parse|JSON\.stringify/g, weight: 1 }
        ];
        
        for (const { pattern, weight } of cognitivePatterns) {
            const matches = codeContent.match(pattern) || [];
            cognitiveScore += matches.length * weight;
        }
        
        return cognitiveScore;
    }
    
    /**
     * Detect code smells and anti-patterns
     */
    async detectCodeSmells(codeContent, filePath) {
        const codeSmells = {
            detected: [],
            severity: 'LOW',
            count: 0,
            categories: {
                magicNumbers: [],
                longFunctions: [],
                deepNesting: [],
                duplicateCode: [],
                technicalDebt: [],
                debugCode: []
            },
            recommendations: []
        };
        
        try {
            // Check for magic numbers
            const magicNumberMatches = codeContent.match(this.codeSmellPatterns.magicNumbers) || [];
            codeSmells.categories.magicNumbers = magicNumberMatches.map(match => ({
                type: 'MAGIC_NUMBER',
                value: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'MEDIUM',
                message: `Magic number detected: ${match}`,
                suggestion: 'Replace with named constant'
            }));
            
            // Check for long functions
            const longFunctionMatches = codeContent.match(this.codeSmellPatterns.largeFunctions) || [];
            codeSmells.categories.longFunctions = longFunctionMatches.map(match => ({
                type: 'LONG_FUNCTION',
                snippet: match.substring(0, 100) + '...',
                line: this.getLineNumber(codeContent, match),
                severity: 'HIGH',
                message: 'Function is too long',
                suggestion: 'Break down into smaller, focused functions'
            }));
            
            // Check for deep nesting
            const deepNestingMatches = codeContent.match(this.codeSmellPatterns.deepNesting) || [];
            codeSmells.categories.deepNesting = deepNestingMatches.map(match => ({
                type: 'DEEP_NESTING',
                indentLevel: match.length,
                line: this.getLineNumber(codeContent, match),
                severity: 'MEDIUM',
                message: `Deep nesting detected: ${Math.floor(match.length / 4)} levels`,
                suggestion: 'Use early returns or extract nested logic'
            }));
            
            // Check for technical debt
            const technicalDebtMatches = codeContent.match(this.codeSmellPatterns.technicalDebt) || [];
            codeSmells.categories.technicalDebt = technicalDebtMatches.map(match => ({
                type: 'TECHNICAL_DEBT',
                comment: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'LOW',
                message: `Technical debt comment: ${match.trim()}`,
                suggestion: 'Address TODO/FIXME comments'
            }));
            
            // Check for debug statements
            const debugMatches = codeContent.match(this.codeSmellPatterns.debugStatements) || [];
            codeSmells.categories.debugCode = debugMatches.map(match => ({
                type: 'DEBUG_CODE',
                statement: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'MEDIUM',
                message: `Debug statement in production code: ${match}`,
                suggestion: 'Remove debug statements or use proper logging'
            }));
            
            // Check for empty catch blocks
            const emptyCatchMatches = codeContent.match(this.codeSmellPatterns.emptyCatch) || [];
            emptyCatchMatches.forEach(match => {
                codeSmells.detected.push({
                    type: 'EMPTY_CATCH',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'HIGH',
                    message: 'Empty catch block detected',
                    suggestion: 'Add proper error handling or logging'
                });
            });
            
            // Aggregate all detected smells
            Object.values(codeSmells.categories).forEach(category => {
                codeSmells.detected.push(...category);
            });
            
            codeSmells.count = codeSmells.detected.length;
            
            // Determine overall severity
            const highSeverityCount = codeSmells.detected.filter(smell => smell.severity === 'HIGH').length;
            const mediumSeverityCount = codeSmells.detected.filter(smell => smell.severity === 'MEDIUM').length;
            
            if (highSeverityCount > 0) {
                codeSmells.severity = 'HIGH';
            } else if (mediumSeverityCount > 2) {
                codeSmells.severity = 'MEDIUM';
            } else {
                codeSmells.severity = 'LOW';
            }
            
            // Generate recommendations
            codeSmells.recommendations = this.generateCodeSmellRecommendations(codeSmells);
            
        } catch (error) {
            codeSmells.detected.push({
                type: 'ANALYSIS_ERROR',
                message: `Code smell detection error: ${error.message}`,
                severity: 'LOW'
            });
        }
        
        return codeSmells;
    }
    
    /**
     * Assess performance impact and bottlenecks
     */
    async assessPerformanceImpact(codeContent, filePath) {
        const performance = {
            score: 100,
            level: 'GOOD',
            bottlenecks: [],
            antiPatterns: [],
            recommendations: [],
            metrics: {
                syncOperations: 0,
                inefficientLoops: 0,
                memoryLeakRisks: 0,
                blockingOperations: 0
            }
        };
        
        try {
            // Check for synchronous file operations
            const syncOpsMatches = codeContent.match(this.performanceAntiPatterns.syncFileOps) || [];
            performance.metrics.syncOperations = syncOpsMatches.length;
            syncOpsMatches.forEach(match => {
                performance.bottlenecks.push({
                    type: 'SYNC_FILE_OPERATION',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'HIGH',
                    impact: 'Blocks event loop',
                    suggestion: 'Use async alternatives (fs.promises or async/await)'
                });
            });
            
            // Check for inefficient loops
            const inefficientLoopMatches = codeContent.match(this.performanceAntiPatterns.inefficientLoops) || [];
            performance.metrics.inefficientLoops = inefficientLoopMatches.length;
            inefficientLoopMatches.forEach(match => {
                performance.antiPatterns.push({
                    type: 'INEFFICIENT_LOOP',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'MEDIUM',
                    impact: 'O(n²) complexity when length is recalculated',
                    suggestion: 'Cache array length outside loop'
                });
            });
            
            // Check for memory leak patterns
            const memoryLeakMatches = codeContent.match(this.performanceAntiPatterns.memoryLeakPatterns) || [];
            performance.metrics.memoryLeakRisks = memoryLeakMatches.length;
            memoryLeakMatches.forEach(match => {
                performance.antiPatterns.push({
                    type: 'MEMORY_LEAK_RISK',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'MEDIUM',
                    impact: 'Potential memory leak',
                    suggestion: 'Ensure proper cleanup with removeEventListener or clearInterval'
                });
            });
            
            // Check for blocking operations
            const blockingMatches = codeContent.match(this.performanceAntiPatterns.blockingOperations) || [];
            performance.metrics.blockingOperations = blockingMatches.length;
            blockingMatches.forEach(match => {
                performance.bottlenecks.push({
                    type: 'BLOCKING_OPERATION',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'HIGH',
                    impact: 'Blocks execution thread',
                    suggestion: 'Use non-blocking alternatives or workers'
                });
            });
            
            // Check for N+1 query patterns
            const queryInLoopMatches = codeContent.match(this.performanceAntiPatterns.queryInLoop) || [];
            queryInLoopMatches.forEach(match => {
                performance.bottlenecks.push({
                    type: 'N_PLUS_ONE_QUERY',
                    code: match.substring(0, 50) + '...',
                    line: this.getLineNumber(codeContent, match),
                    severity: 'CRITICAL',
                    impact: 'Database performance bottleneck',
                    suggestion: 'Use batch queries or joins instead of queries in loops'
                });
            });
            
            // Calculate performance score
            let scoreDeduction = 0;
            scoreDeduction += performance.metrics.syncOperations * 15;
            scoreDeduction += performance.metrics.inefficientLoops * 10;
            scoreDeduction += performance.metrics.memoryLeakRisks * 8;
            scoreDeduction += performance.metrics.blockingOperations * 20;
            scoreDeduction += queryInLoopMatches.length * 25; // N+1 queries are critical
            
            performance.score = Math.max(0, 100 - scoreDeduction);
            
            // Determine performance level
            if (performance.score >= 90) {
                performance.level = 'EXCELLENT';
            } else if (performance.score >= 75) {
                performance.level = 'GOOD';
            } else if (performance.score >= 60) {
                performance.level = 'FAIR';
            } else {
                performance.level = 'POOR';
            }
            
            // Generate recommendations
            performance.recommendations = this.generatePerformanceRecommendations(performance);
            
        } catch (error) {
            performance.bottlenecks.push({
                type: 'ANALYSIS_ERROR',
                message: `Performance analysis error: ${error.message}`,
                severity: 'LOW'
            });
        }
        
        return performance;
    }
    
    /**
     * Validate security practices
     */
    async validateSecurityPractices(codeContent, filePath) {
        const security = {
            score: 100,
            level: 'SECURE',
            vulnerabilities: [],
            risks: [],
            recommendations: [],
            categories: {
                injection: [],
                xss: [],
                crypto: [],
                validation: []
            }
        };
        
        try {
            // Check for SQL injection vulnerabilities
            const sqlInjectionMatches = codeContent.match(this.securityPatterns.sqlInjection) || [];
            security.categories.injection = sqlInjectionMatches.map(match => ({
                type: 'SQL_INJECTION',
                code: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'CRITICAL',
                message: 'Potential SQL injection vulnerability',
                suggestion: 'Use parameterized queries or prepared statements'
            }));
            
            // Check for XSS vulnerabilities
            const xssMatches = codeContent.match(this.securityPatterns.xssVulnerabilities) || [];
            security.categories.xss = xssMatches.map(match => ({
                type: 'XSS_VULNERABILITY',
                code: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'HIGH',
                message: 'Potential XSS vulnerability',
                suggestion: 'Sanitize user input before inserting into DOM'
            }));
            
            // Check for weak cryptography
            const weakCryptoMatches = codeContent.match(this.securityPatterns.weakCrypto) || [];
            security.categories.crypto = weakCryptoMatches.map(match => ({
                type: 'WEAK_CRYPTOGRAPHY',
                code: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'HIGH',
                message: 'Weak cryptographic algorithm detected',
                suggestion: 'Use stronger algorithms like SHA-256 or bcrypt'
            }));
            
            // Check for missing input validation
            const validationMatches = codeContent.match(this.securityPatterns.missingValidation) || [];
            security.categories.validation = validationMatches.map(match => ({
                type: 'MISSING_VALIDATION',
                code: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'MEDIUM',
                message: 'Missing input validation',
                suggestion: 'Validate and sanitize all user inputs'
            }));
            
            // Check for unsafe eval
            const evalMatches = codeContent.match(this.securityPatterns.unsafeEval) || [];
            evalMatches.forEach(match => {
                security.vulnerabilities.push({
                    type: 'UNSAFE_EVAL',
                    code: match,
                    line: this.getLineNumber(codeContent, match),
                    severity: 'CRITICAL',
                    message: 'Unsafe eval() usage detected',
                    suggestion: 'Avoid eval() or use safer alternatives like JSON.parse()'
                });
            });
            
            // Aggregate all security issues
            Object.values(security.categories).forEach(category => {
                security.vulnerabilities.push(...category);
            });
            
            // Calculate security score
            let scoreDeduction = 0;
            security.vulnerabilities.forEach(vuln => {
                switch (vuln.severity) {
                    case 'CRITICAL': scoreDeduction += 30; break;
                    case 'HIGH': scoreDeduction += 20; break;
                    case 'MEDIUM': scoreDeduction += 10; break;
                    case 'LOW': scoreDeduction += 5; break;
                }
            });
            
            security.score = Math.max(0, 100 - scoreDeduction);
            
            // Determine security level
            if (security.score >= 95) {
                security.level = 'SECURE';
            } else if (security.score >= 80) {
                security.level = 'MOSTLY_SECURE';
            } else if (security.score >= 60) {
                security.level = 'MODERATE_RISK';
            } else {
                security.level = 'HIGH_RISK';
            }
            
            // Generate recommendations
            security.recommendations = this.generateSecurityRecommendations(security);
            
        } catch (error) {
            security.vulnerabilities.push({
                type: 'ANALYSIS_ERROR',
                message: `Security analysis error: ${error.message}`,
                severity: 'LOW'
            });
        }
        
        return security;
    }
    
    /**
     * Validate coding best practices
     */
    async validateBestPractices(codeContent, filePath) {
        const bestPractices = {
            score: 100,
            compliance: 'GOOD',
            violations: [],
            categories: {
                errorHandling: [],
                asyncPatterns: [],
                naming: [],
                documentation: []
            },
            recommendations: []
        };
        
        try {
            // Check for missing error handling
            const missingErrorMatches = codeContent.match(this.bestPracticesPatterns.missingErrorHandling) || [];
            bestPractices.categories.errorHandling = missingErrorMatches.map(match => ({
                type: 'MISSING_ERROR_HANDLING',
                code: match.trim(),
                line: this.getLineNumber(codeContent, match),
                severity: 'HIGH',
                message: 'Await statement without error handling',
                suggestion: 'Wrap in try-catch block or add .catch()'
            }));
            
            // Check for improper async/await usage
            const improperAsyncMatches = codeContent.match(this.bestPracticesPatterns.improperAsyncAwait) || [];
            bestPractices.categories.asyncPatterns = improperAsyncMatches.map(match => ({
                type: 'IMPROPER_ASYNC_AWAIT',
                code: match.substring(0, 50) + '...',
                line: this.getLineNumber(codeContent, match),
                severity: 'MEDIUM',
                message: 'Redundant return await or await return pattern',
                suggestion: 'Return promise directly or await and return separately'
            }));
            
            // Check for inconsistent naming
            const namingMatches = codeContent.match(this.bestPracticesPatterns.inconsistentNaming) || [];
            bestPractices.categories.naming = namingMatches.map(match => ({
                type: 'INCONSISTENT_NAMING',
                code: match,
                line: this.getLineNumber(codeContent, match),
                severity: 'LOW',
                message: 'Inconsistent variable naming convention',
                suggestion: 'Use consistent camelCase or snake_case throughout'
            }));
            
            // Check documentation coverage
            const functionCount = (codeContent.match(/function\s+\w+|const\s+\w+\s*=.*=>/g) || []).length;
            const jsDocCount = (codeContent.match(/\/\*\*[\s\S]*?\*\//g) || []).length;
            const commentCount = (codeContent.match(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g) || []).length;
            
            if (functionCount > 3 && jsDocCount === 0) {
                bestPractices.categories.documentation.push({
                    type: 'MISSING_DOCUMENTATION',
                    message: `${functionCount} functions found but no JSDoc comments`,
                    severity: 'MEDIUM',
                    suggestion: 'Add JSDoc comments for public functions and complex logic'
                });
            }
            
            // Aggregate all violations
            Object.values(bestPractices.categories).forEach(category => {
                bestPractices.violations.push(...category);
            });
            
            // Calculate best practices score
            let scoreDeduction = 0;
            bestPractices.violations.forEach(violation => {
                switch (violation.severity) {
                    case 'HIGH': scoreDeduction += 15; break;
                    case 'MEDIUM': scoreDeduction += 8; break;
                    case 'LOW': scoreDeduction += 3; break;
                }
            });
            
            bestPractices.score = Math.max(0, 100 - scoreDeduction);
            
            // Determine compliance level
            if (bestPractices.score >= 90) {
                bestPractices.compliance = 'EXCELLENT';
            } else if (bestPractices.score >= 75) {
                bestPractices.compliance = 'GOOD';
            } else if (bestPractices.score >= 60) {
                bestPractices.compliance = 'FAIR';
            } else {
                bestPractices.compliance = 'POOR';
            }
            
            // Generate recommendations
            bestPractices.recommendations = this.generateBestPracticesRecommendations(bestPractices);
            
        } catch (error) {
            bestPractices.violations.push({
                type: 'ANALYSIS_ERROR',
                message: `Best practices analysis error: ${error.message}`,
                severity: 'LOW'
            });
        }
        
        return bestPractices;
    }
    
    /**
     * Assess technical debt
     */
    async assessTechnicalDebt(codeContent, filePath) {
        const debt = {
            level: 'LOW',
            score: 100,
            items: [],
            categories: {
                todos: [],
                hacks: [],
                deprecatedCode: [],
                duplicateCode: []
            },
            estimatedHours: 0
        };
        
        // TODO/FIXME comments
        const todoMatches = codeContent.match(/\/\/\s*(TODO|FIXME|HACK|XXX|BUG)[\s:]*(.*)/gi) || [];
        debt.categories.todos = todoMatches.map(match => ({
            type: match.includes('TODO') ? 'TODO' : 'FIXME',
            comment: match,
            line: this.getLineNumber(codeContent, match),
            estimatedHours: 2
        }));
        
        // Calculate total debt
        debt.estimatedHours = debt.categories.todos.length * 2;
        debt.items = [...debt.categories.todos];
        
        return debt;
    }
    
    /**
     * Assess maintainability
     */
    async assessMaintainability(codeContent, filePath) {
        const maintainability = {
            score: 100,
            level: 'HIGH',
            factors: {
                complexity: 0,
                documentation: 0,
                testability: 0,
                modularity: 0
            }
        };
        
        // Simple maintainability calculation based on other metrics
        // This would be expanded with more sophisticated analysis
        
        return maintainability;
    }
    
    /**
     * Calculate overall quality score
     */
    calculateOverallQuality(analysis) {
        const weights = {
            complexity: 0.2,
            codeSmells: 0.2,
            performance: 0.15,
            security: 0.25,
            bestPractices: 0.2
        };
        
        const complexityScore = analysis.complexity.overall === 'LOW' ? 100 : 
                              analysis.complexity.overall === 'MEDIUM' ? 80 : 
                              analysis.complexity.overall === 'HIGH' ? 60 : 40;
        
        const codeSmellScore = Math.max(0, 100 - (analysis.codeSmells.count * 5));
        const performanceScore = analysis.performance.score;
        const securityScore = analysis.security.score;
        const bestPracticesScore = analysis.bestPractices.score;
        
        const overallScore = Math.round(
            (complexityScore * weights.complexity) +
            (codeSmellScore * weights.codeSmells) +
            (performanceScore * weights.performance) +
            (securityScore * weights.security) +
            (bestPracticesScore * weights.bestPractices)
        );
        
        let grade = 'F';
        if (overallScore >= 90) grade = 'A';
        else if (overallScore >= 80) grade = 'B';
        else if (overallScore >= 70) grade = 'C';
        else if (overallScore >= 60) grade = 'D';
        
        const issues = [
            ...analysis.complexity.issues,
            ...analysis.codeSmells.detected.map(smell => smell.message),
            ...analysis.performance.bottlenecks.map(bottleneck => bottleneck.impact),
            ...analysis.security.vulnerabilities.map(vuln => vuln.message),
            ...analysis.bestPractices.violations.map(violation => violation.message)
        ];
        
        const recommendations = [
            ...analysis.complexity.recommendations,
            ...analysis.codeSmells.recommendations,
            ...analysis.performance.recommendations,
            ...analysis.security.recommendations,
            ...analysis.bestPractices.recommendations
        ];
        
        return {
            score: overallScore,
            grade: grade,
            issues: issues,
            recommendations: recommendations
        };
    }
    
    // Helper methods
    getLineNumber(content, searchString) {
        const index = content.indexOf(searchString);
        if (index === -1) return 0;
        return content.substring(0, index).split('\n').length;
    }
    
    generateCodeSmellRecommendations(codeSmells) {
        const recommendations = [];
        
        if (codeSmells.categories.magicNumbers.length > 0) {
            recommendations.push('Replace magic numbers with named constants');
        }
        
        if (codeSmells.categories.longFunctions.length > 0) {
            recommendations.push('Break down large functions into smaller, focused functions');
        }
        
        if (codeSmells.categories.deepNesting.length > 0) {
            recommendations.push('Reduce nesting depth using early returns or guard clauses');
        }
        
        if (codeSmells.categories.debugCode.length > 0) {
            recommendations.push('Remove debug statements or replace with proper logging');
        }
        
        return recommendations;
    }
    
    generatePerformanceRecommendations(performance) {
        const recommendations = [];
        
        if (performance.metrics.syncOperations > 0) {
            recommendations.push('Replace synchronous operations with async alternatives');
        }
        
        if (performance.metrics.inefficientLoops > 0) {
            recommendations.push('Optimize loops by caching array length and avoiding repeated calculations');
        }
        
        if (performance.metrics.memoryLeakRisks > 0) {
            recommendations.push('Implement proper cleanup for event listeners and timers');
        }
        
        return recommendations;
    }
    
    generateSecurityRecommendations(security) {
        const recommendations = [];
        
        if (security.categories.injection.length > 0) {
            recommendations.push('Use parameterized queries to prevent SQL injection');
        }
        
        if (security.categories.xss.length > 0) {
            recommendations.push('Sanitize all user inputs to prevent XSS attacks');
        }
        
        if (security.categories.validation.length > 0) {
            recommendations.push('Implement comprehensive input validation and sanitization');
        }
        
        return recommendations;
    }
    
    generateBestPracticesRecommendations(bestPractices) {
        const recommendations = [];
        
        if (bestPractices.categories.errorHandling.length > 0) {
            recommendations.push('Add proper error handling for all async operations');
        }
        
        if (bestPractices.categories.asyncPatterns.length > 0) {
            recommendations.push('Improve async/await usage patterns for better code clarity');
        }
        
        if (bestPractices.categories.documentation.length > 0) {
            recommendations.push('Add JSDoc comments for better code documentation');
        }
        
        return recommendations;
    }
}

module.exports = DeepCodeAnalyzer;