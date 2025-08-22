// AI Brain - Memory Integrity Checker
// Verifies that AI actually remembers context and maintains memory consistency

const fs = require('fs').promises;
const path = require('path');

class MemoryIntegrityChecker {
    constructor() {
        this.memoryMap = new Map();
        this.integrityHistory = new Map();
        this.memorySnapshots = new Map();
        this.contextFingerprints = new Map();
        this.memoryInconsistencies = new Map();
        
        this.integrityRules = {
            contextRetention: 0.9,     // 90% context should be retained
            sessionConsistency: 0.85,  // 85% consistency across sessions
            patternMemory: 0.95,       // 95% pattern memory accuracy
            knowledgeDecay: 0.1        // Max 10% knowledge decay per session
        };
        
        this.initializeMemoryIntegrity();
    }

    // 🧠 Main memory integrity verification entry point
    async verifyMemoryIntegrity(context, operation = 'general') {
        const verification = {
            isIntegrityValid: true,
            memoryScore: 1.0,
            retentionScore: 1.0,
            consistencyScore: 1.0,
            issues: [],
            warnings: [],
            improvements: [],
            memoryGaps: [],
            timestamp: Date.now()
        };

        try {
            // 1. Verify context loading integrity
            await this.verifyContextLoading(context, verification);
            
            // 2. Check memory retention across sessions
            await this.verifyMemoryRetention(context, verification);
            
            // 3. Validate knowledge consistency
            await this.verifyKnowledgeConsistency(context, verification);
            
            // 4. Check for memory gaps or corruption
            await this.detectMemoryGaps(context, verification);
            
            // 5. Verify pattern memory accuracy
            await this.verifyPatternMemory(context, verification);
            
            // 6. Cross-validate with memory snapshots
            await this.crossValidateMemory(context, verification);
            
            // Calculate overall memory integrity score
            verification.memoryScore = this.calculateMemoryScore(verification);
            verification.isIntegrityValid = verification.memoryScore >= 0.8;
            
            // Record verification for learning
            await this.recordMemoryVerification(context, operation, verification);
            
            return verification;

        } catch (error) {
            verification.isIntegrityValid = false;
            verification.issues.push({
                type: 'MEMORY_VERIFICATION_ERROR',
                severity: 'CRITICAL',
                message: `Memory integrity check failed: ${error.message}`,
                suggestion: 'Check memory system configuration'
            });
            return verification;
        }
    }

    // Verify context loading integrity
    async verifyContextLoading(context, verification) {
        // Check if all expected context layers were loaded
        const expectedLayers = ['immediate', 'session', 'project', 'patterns', 'services', 'learned'];
        const loadedLayers = Object.keys(context);
        
        for (const layer of expectedLayers) {
            if (!loadedLayers.includes(layer)) {
                verification.issues.push({
                    type: 'MISSING_CONTEXT_LAYER',
                    severity: 'HIGH',
                    message: `Context layer '${layer}' was not loaded`,
                    suggestion: `Ensure ${layer} context is properly loaded`,
                    layer: layer
                });
            } else if (!context[layer] || Object.keys(context[layer]).length === 0) {
                verification.warnings.push({
                    type: 'EMPTY_CONTEXT_LAYER',
                    message: `Context layer '${layer}' is empty`,
                    suggestion: `Verify ${layer} context has content`,
                    layer: layer
                });
            }
        }

        // Verify context structure integrity
        await this.verifyContextStructure(context, verification);
        
        // Check for context corruption
        await this.checkContextCorruption(context, verification);
    }

    // Verify memory retention across sessions
    async verifyMemoryRetention(context, verification) {
        const currentFingerprint = this.generateContextFingerprint(context);
        const sessionId = this.getCurrentSessionId();
        
        // Compare with previous session if available
        const previousFingerprint = this.contextFingerprints.get(sessionId - 1);
        
        if (previousFingerprint) {
            const retentionScore = this.calculateRetentionScore(currentFingerprint, previousFingerprint);
            verification.retentionScore = retentionScore;
            
            if (retentionScore < this.integrityRules.contextRetention) {
                verification.issues.push({
                    type: 'POOR_MEMORY_RETENTION',
                    severity: 'HIGH',
                    message: `Memory retention score too low: ${Math.round(retentionScore * 100)}%`,
                    suggestion: 'Improve context persistence mechanisms',
                    currentScore: retentionScore,
                    requiredScore: this.integrityRules.contextRetention
                });
            }
            
            // Identify specific knowledge that was lost
            const lostKnowledge = this.identifyLostKnowledge(currentFingerprint, previousFingerprint);
            if (lostKnowledge.length > 0) {
                verification.memoryGaps.push(...lostKnowledge);
            }
        }

        // Store current fingerprint for future comparison
        this.contextFingerprints.set(sessionId, currentFingerprint);
    }

    // Verify knowledge consistency
    async verifyKnowledgeConsistency(context, verification) {
        // Check consistency across different context layers
        const consistencyChecks = [
            { layers: ['patterns', 'services'], type: 'PATTERN_SERVICE_CONSISTENCY' },
            { layers: ['session', 'project'], type: 'SESSION_PROJECT_CONSISTENCY' },
            { layers: ['learned', 'patterns'], type: 'LEARNED_PATTERN_CONSISTENCY' }
        ];

        for (const check of consistencyChecks) {
            const consistency = await this.checkLayerConsistency(context, check.layers);
            
            if (consistency.score < this.integrityRules.sessionConsistency) {
                verification.issues.push({
                    type: check.type,
                    severity: 'MEDIUM',
                    message: `Inconsistency detected between ${check.layers.join(' and ')} layers`,
                    inconsistencies: consistency.inconsistencies,
                    suggestion: 'Review and synchronize context layers'
                });
            }
        }

        // Verify pattern definitions haven't changed unexpectedly
        await this.verifyPatternDefinitions(context, verification);
        
        // Check for contradictory information
        await this.detectContradictions(context, verification);
    }

    // Detect memory gaps or corruption
    async detectMemoryGaps(context, verification) {
        // Check for missing critical information
        const criticalKeys = [
            'projectType', 'architecture', 'patterns', 'services', 
            'dependencies', 'conventions', 'previousDecisions'
        ];

        for (const key of criticalKeys) {
            if (!this.findInContext(context, key)) {
                verification.memoryGaps.push({
                    type: 'MISSING_CRITICAL_INFO',
                    key: key,
                    message: `Critical information '${key}' not found in context`,
                    suggestion: `Restore ${key} information to context`
                });
            }
        }

        // Check for data corruption
        const corruptionSigns = await this.detectDataCorruption(context);
        verification.issues.push(...corruptionSigns);
        
        // Verify memory snapshots integrity
        await this.verifySnapshotIntegrity(context, verification);
    }

    // Verify pattern memory accuracy
    async verifyPatternMemory(context, verification) {
        if (!context.patterns) {
            verification.warnings.push({
                type: 'NO_PATTERN_MEMORY',
                message: 'No pattern information in context',
                suggestion: 'Load pattern context for better decision making'
            });
            return;
        }

        // Verify pattern success rates are accurate
        for (const [patternId, patternData] of Object.entries(context.patterns)) {
            const actualSuccessRate = await this.getActualPatternSuccessRate(patternId);
            const rememberedRate = patternData.successRate || 0;
            
            const discrepancy = Math.abs(actualSuccessRate - rememberedRate);
            if (discrepancy > 0.1) { // 10% discrepancy threshold
                verification.issues.push({
                    type: 'PATTERN_MEMORY_INACCURACY',
                    severity: 'MEDIUM',
                    message: `Pattern ${patternId} success rate memory is inaccurate`,
                    actualRate: actualSuccessRate,
                    rememberedRate: rememberedRate,
                    discrepancy: discrepancy,
                    suggestion: 'Update pattern success rate memory'
                });
            }
        }

        // Verify pattern usage counts
        await this.verifyPatternUsageCounts(context, verification);
    }

    // Cross-validate with memory snapshots
    async crossValidateMemory(context, verification) {
        const currentSnapshot = this.createMemorySnapshot(context);
        const sessionId = this.getCurrentSessionId();
        
        // Compare with recent snapshots
        const recentSnapshots = this.getRecentSnapshots(3);
        
        for (const snapshot of recentSnapshots) {
            const divergence = this.calculateMemoryDivergence(currentSnapshot, snapshot);
            
            if (divergence > 0.3) { // 30% divergence threshold
                verification.warnings.push({
                    type: 'HIGH_MEMORY_DIVERGENCE',
                    message: `High memory divergence from snapshot ${snapshot.id}`,
                    divergence: divergence,
                    suggestion: 'Investigate memory consistency issues'
                });
            }
        }

        // Store current snapshot
        this.memorySnapshots.set(`snapshot_${sessionId}_${Date.now()}`, currentSnapshot);
        
        // Clean old snapshots (keep last 10)
        this.cleanOldSnapshots();
    }

    // Verify context structure integrity
    async verifyContextStructure(context, verification) {
        const expectedStructure = {
            immediate: ['type', 'timestamp'],
            session: ['id', 'startTime', 'operations'],
            project: ['name', 'type', 'architecture'],
            patterns: ['definitions', 'usage', 'success'],
            services: ['active', 'configurations', 'dependencies'],
            learned: ['patterns', 'decisions', 'outcomes']
        };

        for (const [layer, expectedFields] of Object.entries(expectedStructure)) {
            if (context[layer]) {
                for (const field of expectedFields) {
                    if (!context[layer][field]) {
                        verification.warnings.push({
                            type: 'INCOMPLETE_CONTEXT_STRUCTURE',
                            message: `Field '${field}' missing in ${layer} context`,
                            layer: layer,
                            field: field,
                            suggestion: `Ensure ${field} is included in ${layer} context`
                        });
                    }
                }
            }
        }
    }

    // Check for context corruption
    async checkContextCorruption(context, verification) {
        const corruptionIndicators = [
            { check: (ctx) => typeof ctx !== 'object', message: 'Context is not an object' },
            { check: (ctx) => JSON.stringify(ctx).includes('undefined'), message: 'Context contains undefined values' },
            { check: (ctx) => JSON.stringify(ctx).includes('null'), message: 'Context contains null values' },
            { check: (ctx) => Object.keys(ctx).length === 0, message: 'Context is empty' }
        ];

        for (const indicator of corruptionIndicators) {
            if (indicator.check(context)) {
                verification.issues.push({
                    type: 'CONTEXT_CORRUPTION',
                    severity: 'CRITICAL',
                    message: indicator.message,
                    suggestion: 'Reload context from backup or regenerate'
                });
            }
        }
    }

    // Generate context fingerprint for comparison
    generateContextFingerprint(context) {
        const fingerprint = {
            structure: Object.keys(context).sort(),
            contentHashes: {},
            keyMetrics: {
                totalPatterns: 0,
                totalServices: 0,
                totalDecisions: 0
            }
        };

        for (const [layer, data] of Object.entries(context)) {
            fingerprint.contentHashes[layer] = this.generateContentHash(data);
            
            // Extract key metrics
            if (layer === 'patterns' && data) {
                fingerprint.keyMetrics.totalPatterns = Object.keys(data).length;
            }
            if (layer === 'services' && data) {
                fingerprint.keyMetrics.totalServices = Object.keys(data).length;
            }
            if (layer === 'learned' && data && data.decisions) {
                fingerprint.keyMetrics.totalDecisions = data.decisions.length || 0;
            }
        }

        return fingerprint;
    }

    // Calculate retention score between fingerprints
    calculateRetentionScore(current, previous) {
        let score = 1.0;
        
        // Structure retention
        const structureRetention = this.calculateArraySimilarity(current.structure, previous.structure);
        score *= structureRetention;
        
        // Content retention
        let contentRetention = 0;
        let contentLayers = 0;
        
        for (const layer of current.structure) {
            if (previous.contentHashes[layer] && current.contentHashes[layer]) {
                const similarity = this.calculateHashSimilarity(
                    current.contentHashes[layer], 
                    previous.contentHashes[layer]
                );
                contentRetention += similarity;
                contentLayers++;
            }
        }
        
        if (contentLayers > 0) {
            score *= (contentRetention / contentLayers);
        }
        
        // Metrics retention
        const metricsRetention = this.calculateMetricsRetention(current.keyMetrics, previous.keyMetrics);
        score *= metricsRetention;
        
        return score;
    }

    // Calculate memory score
    calculateMemoryScore(verification) {
        let score = 1.0;
        
        // Issue penalties
        for (const issue of verification.issues) {
            switch (issue.severity) {
                case 'CRITICAL': score -= 0.4; break;
                case 'HIGH': score -= 0.2; break;
                case 'MEDIUM': score -= 0.1; break;
                case 'LOW': score -= 0.05; break;
            }
        }
        
        // Warning penalties
        score -= verification.warnings.length * 0.02;
        
        // Memory gap penalties
        score -= verification.memoryGaps.length * 0.05;
        
        // Retention score influence
        score *= verification.retentionScore;
        
        return Math.max(0, Math.min(1, score));
    }

    // Utility methods
    getCurrentSessionId() {
        return Math.floor(Date.now() / (1000 * 60 * 60)); // Hour-based session ID
    }

    generateContentHash(data) {
        const content = JSON.stringify(data, Object.keys(data).sort());
        return require('crypto').createHash('md5').update(content).digest('hex').substring(0, 8);
    }

    calculateArraySimilarity(arr1, arr2) {
        const set1 = new Set(arr1);
        const set2 = new Set(arr2);
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        return union.size > 0 ? intersection.size / union.size : 1.0;
    }

    calculateHashSimilarity(hash1, hash2) {
        if (hash1 === hash2) return 1.0;
        
        // Calculate character-level similarity
        let matches = 0;
        const minLength = Math.min(hash1.length, hash2.length);
        
        for (let i = 0; i < minLength; i++) {
            if (hash1[i] === hash2[i]) matches++;
        }
        
        return matches / Math.max(hash1.length, hash2.length);
    }

    findInContext(context, key) {
        for (const [layer, data] of Object.entries(context)) {
            if (data && typeof data === 'object') {
                if (data[key] || JSON.stringify(data).includes(key)) {
                    return true;
                }
            }
        }
        return false;
    }

    createMemorySnapshot(context) {
        return {
            id: `snapshot_${Date.now()}`,
            timestamp: Date.now(),
            fingerprint: this.generateContextFingerprint(context),
            summary: {
                totalLayers: Object.keys(context).length,
                hasPatterns: !!context.patterns,
                hasServices: !!context.services,
                hasLearning: !!context.learned
            }
        };
    }

    getRecentSnapshots(count) {
        const snapshots = Array.from(this.memorySnapshots.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, count);
        return snapshots;
    }

    cleanOldSnapshots() {
        const snapshots = Array.from(this.memorySnapshots.entries())
            .sort((a, b) => b[1].timestamp - a[1].timestamp);
        
        // Keep only last 10 snapshots
        if (snapshots.length > 10) {
            for (let i = 10; i < snapshots.length; i++) {
                this.memorySnapshots.delete(snapshots[i][0]);
            }
        }
    }

    // Record memory verification for learning
    async recordMemoryVerification(context, operation, verification) {
        const record = {
            context: this.generateContextFingerprint(context),
            operation: operation,
            verification: verification,
            timestamp: Date.now()
        };
        
        const id = this.generateVerificationId();
        this.integrityHistory.set(id, record);
        
        // Keep only last 500 records
        if (this.integrityHistory.size > 500) {
            const oldestKey = this.integrityHistory.keys().next().value;
            this.integrityHistory.delete(oldestKey);
        }
        
        return id;
    }

    initializeMemoryIntegrity() {
        console.log('🧠 Memory Integrity Checker initialized');
    }

    generateVerificationId() {
        return `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Get memory integrity statistics
    getMemoryIntegrityStats() {
        const stats = {
            totalVerifications: this.integrityHistory.size,
            averageMemoryScore: 0,
            averageRetentionScore: 0,
            commonIssues: {},
            memoryTrends: {},
            snapshotCount: this.memorySnapshots.size
        };

        let totalMemoryScore = 0;
        let totalRetentionScore = 0;
        
        for (const record of this.integrityHistory.values()) {
            totalMemoryScore += record.verification.memoryScore;
            totalRetentionScore += record.verification.retentionScore;
            
            for (const issue of record.verification.issues) {
                stats.commonIssues[issue.type] = (stats.commonIssues[issue.type] || 0) + 1;
            }
        }

        if (this.integrityHistory.size > 0) {
            stats.averageMemoryScore = totalMemoryScore / this.integrityHistory.size;
            stats.averageRetentionScore = totalRetentionScore / this.integrityHistory.size;
        }

        return stats;
    }
}

module.exports = { MemoryIntegrityChecker };