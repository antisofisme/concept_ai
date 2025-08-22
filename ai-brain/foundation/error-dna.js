// AI Brain - Error DNA System & Intelligent Log Management
// Comprehensive error tracking, learning, and intelligent logging system

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class ErrorDNASystem {
    constructor() {
        this.errorDatabase = new Map();
        this.errorPatterns = new Map();
        this.solutionLibrary = new Map();
        this.errorLogs = new Map();
        this.logCategories = new Map();
        
        // Log levels dan categories
        this.logLevels = {
            TRACE: { level: 0, color: '\x1b[37m', label: 'TRACE' },
            DEBUG: { level: 1, color: '\x1b[36m', label: 'DEBUG' },
            INFO: { level: 2, color: '\x1b[32m', label: 'INFO' },
            WARN: { level: 3, color: '\x1b[33m', label: 'WARN' },
            ERROR: { level: 4, color: '\x1b[31m', label: 'ERROR' },
            FATAL: { level: 5, color: '\x1b[35m', label: 'FATAL' }
        };
        
        this.logCategories = {
            AI_DECISION: 'AI Decision Making',
            VALIDATION: 'Validation & Safety',
            IMPLEMENTATION: 'Code Implementation', 
            ARCHITECTURE: 'Architecture & Structure',
            VERSIONING: 'Version Management',
            DEPENDENCY: 'Dependency Management',
            FALLBACK: 'Fallback Operations',
            PERFORMANCE: 'Performance & Optimization',
            SECURITY: 'Security & Authentication',
            DATABASE: 'Database Operations'
        };
        
        // Log files management
        this.logFiles = {
            activity: path.join(__dirname, '../memory/ai-activity.log'),
            error: path.join(__dirname, '../memory/ai-error.log'),
            decision: path.join(__dirname, '../memory/ai-decision.log'),
            performance: path.join(__dirname, '../memory/ai-performance.log'),
            security: path.join(__dirname, '../memory/ai-security.log'),
            debug: path.join(__dirname, '../memory/ai-debug.log')
        };
        
        this.currentLogLevel = this.logLevels.INFO.level;
        this.maxLogFileSize = 10 * 1024 * 1024; // 10MB
        this.maxLogFiles = 5; // Keep 5 rotated files
        
        // Initialize components
        this.patternRecognition = new ErrorPatternRecognition();
        this.solutionEngine = new SolutionEngine();
        this.learningSystem = new ErrorLearningSystem();
        
        // Initialize system
        this.initializeErrorDNASystem();
    }

    // 🧬 Generate unique DNA for each error
    async generateErrorDNA(error, context) {
        const dna = {
            // Location fingerprint
            location: this.generateLocationFingerprint(error.stackTrace),
            
            // Error type fingerprint  
            errorType: this.generateErrorTypeFingerprint(error.message, error.type),
            
            // Context fingerprint
            context: this.generateContextFingerprint(context),
            
            // Environment fingerprint
            environment: this.generateEnvironmentFingerprint(context.environment),
            
            // Combined unique ID
            id: this.generateUniqueID()
        };

        return dna;
    }

    // 🔍 Analyze error with surgical precision
    async analyzeError(errorLog, context) {
        const analysis = {
            // Generate DNA first
            dna: await this.generateErrorDNA(errorLog, context),
            
            // Exact location identification
            location: await this.identifyExactLocation(errorLog),
            
            // Root cause analysis
            rootCause: await this.identifyRootCause(errorLog, context),
            
            // Solution with confidence
            solution: await this.findSolution(errorLog, context),
            
            // Impact assessment
            impact: await this.assessErrorImpact(errorLog, context),
            
            // Similar errors from database
            similarErrors: await this.findSimilarErrors(errorLog, context)
        };

        // Learn from this error
        await this.learningSystem.recordError(analysis);

        return this.formatAIResponse(analysis);
    }

    // 📝 Comprehensive Logging System
    async log(level, message, metadata = {}, category = 'GENERAL') {
        const logLevel = this.logLevels[level];
        if (!logLevel || logLevel.level < this.currentLogLevel) {
            return; // Skip if below current log level
        }
        
        const logEntry = {
            timestamp: new Date().toISOString(),
            level: level,
            category: category,
            message: message,
            metadata: metadata,
            sessionId: this.getSessionId(),
            dna: metadata.dna || null,
            fingerprint: metadata.fingerprint || this.generateHash(message + JSON.stringify(metadata))
        };
        
        // Console output with colors
        if (process.env.NODE_ENV !== 'production') {
            console.log(
                `${logLevel.color}[${logEntry.timestamp}] ${logLevel.label}/${category}: ${message}\x1b[0m`
            );
            if (Object.keys(metadata).length > 0) {
                console.log(`${logLevel.color}  Metadata:`, JSON.stringify(metadata, null, 2), '\x1b[0m');
            }
        }
        
        // Write to appropriate log files
        await this.writeToLogFile(logEntry, level, category);
        
        // Store in memory untuk quick access
        this.storeLogInMemory(logEntry);
        
        return logEntry;
    }

    // 🚨 Specialized error logging
    async logError(level, message, metadata = {}, category = 'ERROR') {
        return await this.log(level, message, {
            ...metadata,
            error: true,
            stackTrace: metadata.stack || new Error().stack
        }, category);
    }

    // 📊 Performance logging
    async logPerformance(operation, duration, metadata = {}) {
        return await this.log('INFO', `Performance: ${operation}`, {
            ...metadata,
            performance: true,
            operation: operation,
            duration: duration,
            durationMs: duration
        }, 'PERFORMANCE');
    }

    // 🔐 Security logging
    async logSecurity(level, event, metadata = {}) {
        return await this.log(level, `Security: ${event}`, {
            ...metadata,
            security: true,
            event: event,
            userAgent: metadata.userAgent,
            ipAddress: metadata.ipAddress
        }, 'SECURITY');
    }

    // 🤖 AI decision logging
    async logDecision(decision, confidence, reasoning, metadata = {}) {
        return await this.log('INFO', `AI Decision: ${decision}`, {
            ...metadata,
            aiDecision: true,
            decision: decision,
            confidence: confidence,
            reasoning: reasoning,
            patterns: metadata.patterns || []
        }, 'AI_DECISION');
    }

    // 📂 Write to log file dengan rotation
    async writeToLogFile(logEntry, level, category) {
        try {
            // Determine target log file
            let targetFile = this.logFiles.activity; // Default
            
            if (['ERROR', 'FATAL'].includes(level)) {
                targetFile = this.logFiles.error;
            } else if (category === 'AI_DECISION') {
                targetFile = this.logFiles.decision;
            } else if (category === 'PERFORMANCE') {
                targetFile = this.logFiles.performance;
            } else if (category === 'SECURITY') {
                targetFile = this.logFiles.security;
            } else if (level === 'DEBUG') {
                targetFile = this.logFiles.debug;
            }
            
            // Check file size dan rotate jika perlu
            await this.checkAndRotateLogFile(targetFile);
            
            // Write log entry
            const logLine = JSON.stringify(logEntry) + '\n';
            await fs.appendFile(targetFile, logLine);
            
        } catch (error) {
            console.error('Failed to write to log file:', error.message);
        }
    }

    // 🔄 Log file rotation
    async checkAndRotateLogFile(filePath) {
        try {
            const stats = await fs.stat(filePath);
            
            if (stats.size > this.maxLogFileSize) {
                // Rotate files: .log -> .log.1 -> .log.2 -> etc.
                for (let i = this.maxLogFiles - 1; i > 0; i--) {
                    const oldFile = `${filePath}.${i}`;
                    const newFile = `${filePath}.${i + 1}`;
                    
                    try {
                        await fs.access(oldFile);
                        if (i === this.maxLogFiles - 1) {
                            await fs.unlink(oldFile); // Delete oldest
                        } else {
                            await fs.rename(oldFile, newFile);
                        }
                    } catch {
                        // File doesn't exist, skip
                    }
                }
                
                // Move current log to .1
                await fs.rename(filePath, `${filePath}.1`);
            }
        } catch (error) {
            // File doesn't exist yet, that's okay
        }
    }

    // 📖 Read logs dengan filtering
    async readLogs(options = {}) {
        const {
            level = null,
            category = null,
            startTime = null,
            endTime = null,
            limit = 100,
            search = null,
            file = 'activity'
        } = options;
        
        const targetFile = this.logFiles[file] || this.logFiles.activity;
        const logs = [];
        
        try {
            const content = await fs.readFile(targetFile, 'utf8');
            const lines = content.split('\n').filter(line => line.trim());
            
            for (const line of lines) {
                try {
                    const logEntry = JSON.parse(line);
                    
                    // Apply filters
                    if (level && logEntry.level !== level) continue;
                    if (category && logEntry.category !== category) continue;
                    if (startTime && new Date(logEntry.timestamp) < new Date(startTime)) continue;
                    if (endTime && new Date(logEntry.timestamp) > new Date(endTime)) continue;
                    if (search && !logEntry.message.toLowerCase().includes(search.toLowerCase())) continue;
                    
                    logs.push(logEntry);
                    
                    if (logs.length >= limit) break;
                } catch {
                    // Skip malformed log lines
                }
            }
        } catch (error) {
            await this.logError('WARN', 'Failed to read logs', { error: error.message, file: targetFile });
        }
        
        return logs.reverse(); // Most recent first
    }

    // 📊 Get log statistics
    async getLogStatistics(timeframe = '24h') {
        const stats = {
            timeframe: timeframe,
            total: 0,
            byLevel: {},
            byCategory: {},
            errors: 0,
            decisions: 0,
            performance: 0,
            topErrors: [],
            trends: {}
        };
        
        try {
            const endTime = Date.now();
            const startTime = endTime - this.parseTimeframe(timeframe);
            
            const logs = await this.readLogs({
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString(),
                limit: 10000
            });
            
            stats.total = logs.length;
            
            // Aggregate statistics
            const errorCounts = new Map();
            
            for (const log of logs) {
                // By level
                stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
                
                // By category
                stats.byCategory[log.category] = (stats.byCategory[log.category] || 0) + 1;
                
                // Special counts
                if (['ERROR', 'FATAL'].includes(log.level)) {
                    stats.errors++;
                    
                    // Track error messages
                    const errorKey = log.message;
                    errorCounts.set(errorKey, (errorCounts.get(errorKey) || 0) + 1);
                }
                
                if (log.metadata?.aiDecision) stats.decisions++;
                if (log.metadata?.performance) stats.performance++;
            }
            
            // Top errors
            stats.topErrors = Array.from(errorCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([message, count]) => ({ message, count }));
                
        } catch (error) {
            await this.logError('WARN', 'Failed to generate log statistics', { error: error.message });
        }
        
        return stats;
    }

    // Helper methods
    generateHash(data) {
        return crypto.createHash('md5').update(data).digest('hex');
    }

    parseTimeframe(timeframe) {
        const units = {
            'h': 60 * 60 * 1000,
            'd': 24 * 60 * 60 * 1000,
            'w': 7 * 24 * 60 * 60 * 1000
        };
        
        const match = timeframe.match(/^(\d+)([hdw])$/);
        if (match) {
            return parseInt(match[1]) * units[match[2]];
        }
        
        return 24 * 60 * 60 * 1000; // Default 24 hours
    }

    getSessionId() {
        return process.env.AI_SESSION_ID || Date.now().toString();
    }

    storeLogInMemory(logEntry) {
        // Store recent logs in memory untuk quick access
        const key = `${logEntry.level}_${logEntry.category}`;
        if (!this.errorLogs.has(key)) {
            this.errorLogs.set(key, []);
        }
        
        const logs = this.errorLogs.get(key);
        logs.push(logEntry);
        
        // Keep only last 100 entries per category
        if (logs.length > 100) {
            logs.splice(0, logs.length - 100);
        }
    }

    async identifyExactLocation(errorLog) {
        const stackTrace = this.parseStackTrace(errorLog);
        
        return {
            // Primary error location
            primaryFile: stackTrace[0]?.file,
            primaryLine: stackTrace[0]?.line,
            primaryColumn: stackTrace[0]?.column,
            functionName: stackTrace[0]?.function,
            
            // Call chain analysis
            callChain: stackTrace.map(frame => ({
                file: frame.file,
                line: frame.line,
                function: frame.function,
                confidence: this.calculateLocationConfidence(frame)
            })),
            
            // Code context
            codeContext: await this.getCodeContext(stackTrace[0]),
            
            // Variable state at error
            variableState: await this.extractVariableState(errorLog)
        };
    }

    async identifyRootCause(errorLog, context) {
        // Pattern-based root cause analysis
        const patterns = {
            nullReference: {
                regex: /Cannot read (property|properties) .* of (null|undefined)/,
                analyzer: this.analyzeNullReference.bind(this)
            },
            
            dbConnection: {
                regex: /connection (refused|timeout|failed)/i,
                analyzer: this.analyzeDBConnection.bind(this)
            },
            
            apiError: {
                regex: /(404|500|502|503) .*endpoint/i,
                analyzer: this.analyzeAPIError.bind(this)
            },
            
            typeError: {
                regex: /TypeError: .* is not a (function|object|array)/,
                analyzer: this.analyzeTypeError.bind(this)
            }
        };

        // Try to match error patterns
        for (const [patternName, pattern] of Object.entries(patterns)) {
            const match = errorLog.match(pattern.regex);
            if (match) {
                return await pattern.analyzer(match, errorLog, context);
            }
        }

        // Fallback to generic analysis
        return await this.genericRootCauseAnalysis(errorLog, context);
    }

    async findSolution(errorLog, context) {
        const dna = await this.generateErrorDNA(errorLog, context);
        
        // Check if we've seen this exact error before
        const exactMatch = this.errorDatabase.get(dna.id);
        if (exactMatch && exactMatch.solution.success) {
            return {
                type: 'exact_match',
                solution: exactMatch.solution,
                confidence: 0.98
            };
        }

        // Find similar errors
        const similarErrors = await this.findSimilarErrors(errorLog, context);
        if (similarErrors.length > 0) {
            const bestMatch = similarErrors[0];
            return {
                type: 'similar_match',
                solution: bestMatch.solution,
                confidence: bestMatch.similarity * 0.8
            };
        }

        // Generate new solution
        return await this.generateNewSolution(errorLog, context);
    }

    async findSimilarErrors(errorLog, context) {
        const currentDNA = await this.generateErrorDNA(errorLog, context);
        const similarities = [];

        for (const [id, errorRecord] of this.errorDatabase.entries()) {
            const similarity = this.calculateDNASimilarity(currentDNA, errorRecord.dna);
            if (similarity > 0.7) {
                similarities.push({
                    id: id,
                    similarity: similarity,
                    solution: errorRecord.solution,
                    successRate: errorRecord.successRate
                });
            }
        }

        return similarities.sort((a, b) => b.similarity - a.similarity);
    }

    // 🧠 AI Error Response Generator
    formatAIResponse(analysis) {
        return {
            // 🎯 Exact Identification
            identification: {
                file: analysis.location.primaryFile,
                line: analysis.location.primaryLine,
                column: analysis.location.primaryColumn,
                function: analysis.location.functionName,
                confidence: analysis.location.confidence || 0.95
            },
            
            // 🔍 Detailed Analysis
            analysis: {
                errorType: analysis.dna.errorType.type,
                message: analysis.rootCause.message,
                rootCause: analysis.rootCause
            },
            
            // 📋 Code Context
            codeContext: analysis.location.codeContext,
            
            // 🧬 Error DNA
            dna: {
                fingerprint: analysis.dna.id,
                pattern: analysis.dna.errorType.pattern,
                similarity: analysis.similarErrors.slice(0, 3)
            },
            
            // ✅ Solution with Steps
            solution: {
                immediate: analysis.solution.immediate,
                preventive: analysis.solution.preventive || analysis.solution.immediate,
                confidence: analysis.solution.confidence
            },
            
            // 📊 Impact Assessment
            impact: analysis.impact,
            
            // 🔄 Related Issues
            relatedIssues: {
                similarErrors: analysis.similarErrors,
                potentialCascade: analysis.impact.cascadeRisk || []
            },
            
            // 🚀 Implementation Plan
            implementationPlan: this.generateImplementationPlan(analysis)
        };
    }

    // Helper methods for specific error types
    async analyzeNullReference(match, errorLog, context) {
        const variable = this.extractVariableName(match[0]);
        return {
            cause: `Variable '${variable}' is null/undefined`,
            reason: "Object was not properly initialized or validated",
            fix: `Add null check: if (${variable}) { ... }`,
            confidence: 0.96
        };
    }

    async analyzeDBConnection(match, errorLog, context) {
        return {
            cause: 'Database connection issue',
            reason: 'Database server unreachable or misconfigured',
            diagnostics: await this.testDatabaseConnectivity(context),
            fix: 'Check database service and connection string',
            confidence: 0.94
        };
    }

    async analyzeAPIError(match, errorLog, context) {
        const endpoint = this.extractEndpoint(match[0]);
        return {
            cause: `API endpoint '${endpoint}' not found or failing`,
            reason: 'Route not defined or service unavailable',
            fix: 'Verify endpoint exists and service is running',
            confidence: 0.92
        };
    }

    async analyzeTypeError(match, errorLog, context) {
        const variable = this.extractVariableName(match[0]);
        const expectedType = this.extractExpectedType(match[0]);
        return {
            cause: `Type mismatch for variable '${variable}'`,
            reason: `Expected ${expectedType}, got different type`,
            fix: `Add type validation for ${variable}`,
            confidence: 0.88
        };
    }

    async initializeErrorDNASystem() {
        // Ensure log directories exist
        const logDir = path.dirname(Object.values(this.logFiles)[0]);
        try {
            await fs.access(logDir);
        } catch {
            await fs.mkdir(logDir, { recursive: true });
        }
        
        // Initialize log files if they don't exist
        for (const [type, filePath] of Object.entries(this.logFiles)) {
            try {
                await fs.access(filePath);
            } catch {
                await fs.writeFile(filePath, '');
            }
        }
        
        console.log('🧬 Error DNA System initialized');
        console.log('📝 Intelligent logging system ready');
        console.log('📊 Error pattern learning enabled');
        
        // Log initialization
        await this.log('INFO', 'Error DNA System initialized', {
            logFiles: Object.keys(this.logFiles),
            logLevels: Object.keys(this.logLevels),
            categories: Object.keys(this.logCategories)
        }, 'SYSTEM');
    }
}

class ErrorPatternRecognition {
    // Placeholder for pattern recognition logic
    analyzePattern(error) {
        return { pattern: 'unknown', confidence: 0.5 };
    }
}

class SolutionEngine {
    // Placeholder for solution generation logic
    generateSolution(error, context) {
        return { solution: 'manual investigation required', confidence: 0.3 };
    }
}

class ErrorLearningSystem {
    constructor() {
        this.errorDatabase = new Map();
    }

    async recordError(analysis) {
        // Record error for future reference
        const record = {
            timestamp: Date.now(),
            dna: analysis.dna,
            solution: analysis.solution,
            outcome: null, // To be updated when solution is applied
            learningPoints: this.extractLearningPoints(analysis)
        };

        // Store in error database
        this.saveErrorRecord(analysis.dna.id, record);
    }

    async updateSolutionOutcome(errorId, success, details) {
        const record = this.getErrorRecord(errorId);
        if (record) {
            record.outcome = {
                success: success,
                details: details,
                timestamp: Date.now()
            };
            
            // Update success rate
            record.successRate = this.calculateSuccessRate(record);
            
            this.saveErrorRecord(errorId, record);
        }
    }
}

module.exports = { ErrorDNASystem };