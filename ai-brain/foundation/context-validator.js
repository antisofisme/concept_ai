// AI Brain - Context Validation System
// Ensures context loading is successful and maintains proper structure and quality

const fs = require('fs').promises;
const path = require('path');

class ContextValidationSystem {
    constructor() {
        this.validationRules = new Map();
        this.contextSchemas = new Map();
        this.validationHistory = new Map();
        this.contextQualityMetrics = new Map();
        this.contextSources = new Set();
        
        this.qualityThresholds = {
            completeness: 0.8,     // 80% required fields present
            freshness: 3600000,    // Max 1 hour old (in ms)
            consistency: 0.9,      // 90% internal consistency
            relevance: 0.75        // 75% relevance to current operation
        };

        this.initializeContextValidation();
    }

    // 📋 Main context validation entry point
    async validateContext(context, operation = {}) {
        const validation = {
            isValid: true,
            completeness: 1.0,
            freshness: 1.0,
            consistency: 1.0,
            relevance: 1.0,
            quality: 1.0,
            issues: [],
            warnings: [],
            recommendations: [],
            missingElements: [],
            timestamp: Date.now()
        };

        try {
            // 1. Schema validation - structure and required fields
            await this.validateContextSchema(context, validation);
            
            // 2. Completeness validation - all necessary data present
            await this.validateContextCompleteness(context, operation, validation);
            
            // 3. Freshness validation - data is up-to-date
            await this.validateContextFreshness(context, validation);
            
            // 4. Consistency validation - internal data consistency
            await this.validateContextConsistency(context, validation);
            
            // 5. Relevance validation - data is relevant to operation
            await this.validateContextRelevance(context, operation, validation);
            
            // 6. Cross-layer validation - layers work together properly
            await this.validateCrossLayerIntegrity(context, validation);
            
            // 7. Source validation - data sources are reliable
            await this.validateContextSources(context, validation);
            
            // 8. Performance validation - context size and load times
            await this.validateContextPerformance(context, validation);
            
            // Calculate overall quality score
            validation.quality = this.calculateContextQuality(validation);
            validation.isValid = validation.quality >= 0.8 && validation.issues.length === 0;
            
            // Record validation for learning and improvement
            await this.recordContextValidation(context, operation, validation);
            
            return validation;

        } catch (error) {
            validation.isValid = false;
            validation.issues.push({
                type: 'CONTEXT_VALIDATION_ERROR',
                severity: 'CRITICAL',
                message: `Context validation failed: ${error.message}`,
                suggestion: 'Check context loading and validation system'
            });
            return validation;
        }
    }

    // Validate context schema structure
    async validateContextSchema(context, validation) {
        // Check if context is a valid object
        if (!context || typeof context !== 'object') {
            validation.issues.push({
                type: 'INVALID_CONTEXT_TYPE',
                severity: 'CRITICAL',
                message: 'Context must be a valid object',
                suggestion: 'Ensure context is properly loaded as an object'
            });
            return;
        }

        // Define expected schema for each layer
        const expectedSchemas = this.getContextSchemas();
        
        for (const [layerName, schema] of Object.entries(expectedSchemas)) {
            if (context[layerName]) {
                const schemaValidation = this.validateLayerSchema(context[layerName], schema, layerName);
                
                if (!schemaValidation.isValid) {
                    validation.issues.push(...schemaValidation.issues);
                    validation.warnings.push(...schemaValidation.warnings);
                }
            } else {
                validation.missingElements.push({
                    type: 'MISSING_LAYER',
                    layer: layerName,
                    severity: schema.required ? 'HIGH' : 'MEDIUM',
                    message: `Context layer '${layerName}' is missing`,
                    suggestion: `Load ${layerName} context layer`
                });
            }
        }

        // Check for unexpected layers
        const expectedLayers = Object.keys(expectedSchemas);
        const actualLayers = Object.keys(context);
        
        for (const layer of actualLayers) {
            if (!expectedLayers.includes(layer)) {
                validation.warnings.push({
                    type: 'UNEXPECTED_LAYER',
                    message: `Unexpected context layer '${layer}' found`,
                    layer: layer,
                    suggestion: 'Verify if this layer is needed or remove it'
                });
            }
        }
    }

    // Validate context completeness
    async validateContextCompleteness(context, operation, validation) {
        const operationType = operation.type || 'general';
        const requiredElements = this.getRequiredElements(operationType);
        
        let presentCount = 0;
        let totalRequired = requiredElements.length;
        
        for (const element of requiredElements) {
            const elementPath = element.path;
            const isPresent = this.checkElementPresence(context, elementPath);
            
            if (isPresent) {
                presentCount++;
            } else {
                validation.missingElements.push({
                    type: 'MISSING_REQUIRED_ELEMENT',
                    element: element.name,
                    path: elementPath,
                    severity: element.critical ? 'HIGH' : 'MEDIUM',
                    message: `Required element '${element.name}' is missing`,
                    suggestion: element.suggestion || `Ensure ${element.name} is loaded`
                });
            }
        }

        validation.completeness = totalRequired > 0 ? presentCount / totalRequired : 1.0;
        
        if (validation.completeness < this.qualityThresholds.completeness) {
            validation.issues.push({
                type: 'INCOMPLETE_CONTEXT',
                severity: 'HIGH',
                message: `Context completeness too low: ${Math.round(validation.completeness * 100)}%`,
                suggestion: 'Load missing context elements',
                completeness: validation.completeness,
                threshold: this.qualityThresholds.completeness
            });
        }

        // Check operation-specific completeness
        await this.validateOperationSpecificCompleteness(context, operation, validation);
    }

    // Validate context freshness
    async validateContextFreshness(context, validation) {
        const currentTime = Date.now();
        let totalAge = 0;
        let layerCount = 0;
        const staleThreshold = this.qualityThresholds.freshness;

        for (const [layerName, layerData] of Object.entries(context)) {
            if (layerData && typeof layerData === 'object') {
                const timestamp = layerData.timestamp || layerData.lastUpdated || layerData.loaded;
                
                if (timestamp) {
                    const age = currentTime - timestamp;
                    totalAge += age;
                    layerCount++;
                    
                    if (age > staleThreshold) {
                        validation.warnings.push({
                            type: 'STALE_CONTEXT_LAYER',
                            message: `Context layer '${layerName}' is stale (${Math.round(age / 60000)} minutes old)`,
                            layer: layerName,
                            age: age,
                            suggestion: `Refresh ${layerName} context data`
                        });
                    }
                } else {
                    validation.warnings.push({
                        type: 'MISSING_TIMESTAMP',
                        message: `Context layer '${layerName}' has no timestamp`,
                        layer: layerName,
                        suggestion: 'Add timestamp to context data'
                    });
                }
            }
        }

        // Calculate average freshness
        if (layerCount > 0) {
            const averageAge = totalAge / layerCount;
            validation.freshness = Math.max(0, 1 - (averageAge / staleThreshold));
        }

        if (validation.freshness < 0.8) {
            validation.issues.push({
                type: 'POOR_CONTEXT_FRESHNESS',
                severity: 'MEDIUM',
                message: `Context freshness score too low: ${Math.round(validation.freshness * 100)}%`,
                suggestion: 'Refresh stale context data',
                freshness: validation.freshness
            });
        }
    }

    // Validate context consistency
    async validateContextConsistency(context, validation) {
        const consistencyChecks = [
            { name: 'Pattern-Service Consistency', check: () => this.checkPatternServiceConsistency(context) },
            { name: 'Dependency Consistency', check: () => this.checkDependencyConsistency(context) },
            { name: 'Configuration Consistency', check: () => this.checkConfigurationConsistency(context) },
            { name: 'Versioning Consistency', check: () => this.checkVersioningConsistency(context) }
        ];

        let totalConsistency = 0;
        let checkCount = 0;

        for (const check of consistencyChecks) {
            try {
                const result = await check.check();
                totalConsistency += result.score;
                checkCount++;
                
                if (!result.isConsistent) {
                    validation.issues.push({
                        type: 'CONSISTENCY_VIOLATION',
                        severity: 'MEDIUM',
                        message: `${check.name}: ${result.message}`,
                        inconsistencies: result.inconsistencies,
                        suggestion: result.suggestion
                    });
                }
            } catch (error) {
                validation.warnings.push({
                    type: 'CONSISTENCY_CHECK_FAILED',
                    message: `${check.name} check failed: ${error.message}`,
                    suggestion: 'Review consistency check implementation'
                });
            }
        }

        validation.consistency = checkCount > 0 ? totalConsistency / checkCount : 1.0;
        
        if (validation.consistency < this.qualityThresholds.consistency) {
            validation.issues.push({
                type: 'POOR_CONTEXT_CONSISTENCY',
                severity: 'HIGH',
                message: `Context consistency score too low: ${Math.round(validation.consistency * 100)}%`,
                suggestion: 'Resolve context inconsistencies',
                consistency: validation.consistency,
                threshold: this.qualityThresholds.consistency
            });
        }
    }

    // Validate context relevance to operation
    async validateContextRelevance(context, operation, validation) {
        const operationType = operation.type || 'general';
        const relevanceScores = [];

        // Check relevance of each context layer
        for (const [layerName, layerData] of Object.entries(context)) {
            const relevance = this.calculateLayerRelevance(layerName, layerData, operation);
            relevanceScores.push(relevance);
            
            if (relevance < 0.5) {
                validation.warnings.push({
                    type: 'LOW_RELEVANCE_LAYER',
                    message: `Context layer '${layerName}' has low relevance to operation`,
                    layer: layerName,
                    relevance: relevance,
                    operation: operationType,
                    suggestion: 'Consider loading more relevant context or filtering irrelevant data'
                });
            }
        }

        validation.relevance = relevanceScores.length > 0 ? 
            relevanceScores.reduce((sum, score) => sum + score, 0) / relevanceScores.length : 1.0;
        
        if (validation.relevance < this.qualityThresholds.relevance) {
            validation.recommendations.push({
                type: 'IMPROVE_RELEVANCE',
                message: `Context relevance could be improved for ${operationType} operations`,
                suggestion: 'Load more operation-specific context or filter irrelevant data',
                relevance: validation.relevance,
                threshold: this.qualityThresholds.relevance
            });
        }
    }

    // Validate cross-layer integrity
    async validateCrossLayerIntegrity(context, validation) {
        const crossLayerChecks = [
            {
                name: 'Pattern-Service Integration',
                layers: ['patterns', 'services'],
                check: (patterns, services) => this.validatePatternServiceIntegration(patterns, services)
            },
            {
                name: 'Session-Project Alignment',
                layers: ['session', 'project'],
                check: (session, project) => this.validateSessionProjectAlignment(session, project)
            },
            {
                name: 'Learning-Pattern Coherence',
                layers: ['learned', 'patterns'],
                check: (learned, patterns) => this.validateLearningPatternCoherence(learned, patterns)
            }
        ];

        for (const check of crossLayerChecks) {
            const layer1 = context[check.layers[0]];
            const layer2 = context[check.layers[1]];
            
            if (layer1 && layer2) {
                try {
                    const result = await check.check(layer1, layer2);
                    
                    if (!result.isValid) {
                        validation.issues.push({
                            type: 'CROSS_LAYER_INTEGRITY_VIOLATION',
                            severity: 'MEDIUM',
                            message: `${check.name}: ${result.message}`,
                            layers: check.layers,
                            violations: result.violations,
                            suggestion: result.suggestion
                        });
                    }
                } catch (error) {
                    validation.warnings.push({
                        type: 'CROSS_LAYER_CHECK_FAILED',
                        message: `${check.name} check failed: ${error.message}`,
                        layers: check.layers,
                        suggestion: 'Review cross-layer validation logic'
                    });
                }
            }
        }
    }

    // Validate context sources reliability
    async validateContextSources(context, validation) {
        const unreliableSources = [];
        const sourceReliability = new Map();

        for (const [layerName, layerData] of Object.entries(context)) {
            if (layerData && typeof layerData === 'object') {
                const source = layerData.source || layerData.origin || 'unknown';
                
                const reliability = await this.checkSourceReliability(source);
                sourceReliability.set(source, reliability);
                
                if (reliability.score < 0.7) {
                    unreliableSources.push({
                        layer: layerName,
                        source: source,
                        reliability: reliability.score,
                        issues: reliability.issues
                    });
                }
            }
        }

        if (unreliableSources.length > 0) {
            validation.warnings.push({
                type: 'UNRELIABLE_CONTEXT_SOURCES',
                message: `${unreliableSources.length} context layers from unreliable sources`,
                sources: unreliableSources,
                suggestion: 'Verify and improve context source reliability'
            });
        }
    }

    // Validate context performance characteristics
    async validateContextPerformance(context, validation) {
        const performance = {
            size: 0,
            complexity: 0,
            loadTime: Date.now() - (context.loadStartTime || Date.now())
        };

        // Calculate context size
        try {
            performance.size = JSON.stringify(context).length;
        } catch (error) {
            validation.warnings.push({
                type: 'CONTEXT_SIZE_CALCULATION_FAILED',
                message: 'Could not calculate context size',
                suggestion: 'Check for circular references in context'
            });
        }

        // Calculate complexity (nested objects and arrays)
        performance.complexity = this.calculateContextComplexity(context);

        // Check performance thresholds
        const maxSize = 10 * 1024 * 1024; // 10MB
        const maxComplexity = 100;
        const maxLoadTime = 5000; // 5 seconds

        if (performance.size > maxSize) {
            validation.issues.push({
                type: 'CONTEXT_TOO_LARGE',
                severity: 'HIGH',
                message: `Context size (${Math.round(performance.size / 1024)}KB) exceeds limit`,
                size: performance.size,
                limit: maxSize,
                suggestion: 'Optimize context size or implement context compression'
            });
        }

        if (performance.complexity > maxComplexity) {
            validation.warnings.push({
                type: 'HIGH_CONTEXT_COMPLEXITY',
                message: `Context complexity (${performance.complexity}) is high`,
                complexity: performance.complexity,
                suggestion: 'Consider simplifying context structure'
            });
        }

        if (performance.loadTime > maxLoadTime) {
            validation.warnings.push({
                type: 'SLOW_CONTEXT_LOADING',
                message: `Context loading took ${performance.loadTime}ms`,
                loadTime: performance.loadTime,
                suggestion: 'Optimize context loading performance'
            });
        }
    }

    // Calculate overall context quality
    calculateContextQuality(validation) {
        const weights = {
            completeness: 0.3,
            freshness: 0.2,
            consistency: 0.3,
            relevance: 0.2
        };

        let quality = 0;
        for (const [metric, weight] of Object.entries(weights)) {
            quality += validation[metric] * weight;
        }

        // Apply issue penalties
        for (const issue of validation.issues) {
            switch (issue.severity) {
                case 'CRITICAL': quality -= 0.3; break;
                case 'HIGH': quality -= 0.2; break;
                case 'MEDIUM': quality -= 0.1; break;
                case 'LOW': quality -= 0.05; break;
            }
        }

        // Apply warning penalties
        quality -= validation.warnings.length * 0.02;

        return Math.max(0, Math.min(1, quality));
    }

    // Get context schemas for validation
    getContextSchemas() {
        return {
            immediate: {
                required: true,
                fields: {
                    type: { type: 'string', required: true },
                    timestamp: { type: 'number', required: true },
                    operation: { type: 'object', required: false }
                }
            },
            session: {
                required: true,
                fields: {
                    id: { type: 'string', required: true },
                    startTime: { type: 'number', required: true },
                    operations: { type: 'array', required: false }
                }
            },
            project: {
                required: true,
                fields: {
                    name: { type: 'string', required: false },
                    type: { type: 'string', required: false },
                    architecture: { type: 'object', required: false }
                }
            },
            patterns: {
                required: false,
                fields: {
                    definitions: { type: 'object', required: false },
                    usage: { type: 'object', required: false },
                    success: { type: 'object', required: false }
                }
            },
            services: {
                required: false,
                fields: {
                    active: { type: 'array', required: false },
                    configurations: { type: 'object', required: false }
                }
            },
            learned: {
                required: false,
                fields: {
                    patterns: { type: 'object', required: false },
                    decisions: { type: 'array', required: false }
                }
            }
        };
    }

    // Utility methods
    validateLayerSchema(layerData, schema, layerName) {
        const validation = { isValid: true, issues: [], warnings: [] };
        
        for (const [fieldName, fieldSchema] of Object.entries(schema.fields)) {
            const fieldValue = layerData[fieldName];
            
            if (fieldSchema.required && (fieldValue === undefined || fieldValue === null)) {
                validation.issues.push({
                    type: 'MISSING_REQUIRED_FIELD',
                    severity: 'HIGH',
                    message: `Required field '${fieldName}' missing in ${layerName}`,
                    layer: layerName,
                    field: fieldName,
                    suggestion: `Ensure ${fieldName} is included in ${layerName} context`
                });
                validation.isValid = false;
            } else if (fieldValue !== undefined && typeof fieldValue !== fieldSchema.type && fieldSchema.type !== 'array') {
                validation.warnings.push({
                    type: 'FIELD_TYPE_MISMATCH',
                    message: `Field '${fieldName}' in ${layerName} has wrong type`,
                    layer: layerName,
                    field: fieldName,
                    expected: fieldSchema.type,
                    actual: typeof fieldValue,
                    suggestion: `Ensure ${fieldName} is ${fieldSchema.type}`
                });
            } else if (fieldSchema.type === 'array' && fieldValue !== undefined && !Array.isArray(fieldValue)) {
                validation.warnings.push({
                    type: 'FIELD_TYPE_MISMATCH',
                    message: `Field '${fieldName}' in ${layerName} should be an array`,
                    layer: layerName,
                    field: fieldName,
                    suggestion: `Ensure ${fieldName} is an array`
                });
            }
        }
        
        return validation;
    }

    checkElementPresence(context, elementPath) {
        const parts = elementPath.split('.');
        let current = context;
        
        for (const part of parts) {
            if (current && typeof current === 'object' && current[part] !== undefined) {
                current = current[part];
            } else {
                return false;
            }
        }
        
        return true;
    }

    generateVerificationId() {
        return `context_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    async recordContextValidation(context, operation, validation) {
        const record = {
            context: {
                layers: Object.keys(context),
                size: JSON.stringify(context).length
            },
            operation: operation,
            validation: validation,
            timestamp: Date.now()
        };
        
        const id = this.generateVerificationId();
        this.validationHistory.set(id, record);
        
        // Keep only last 1000 validations
        if (this.validationHistory.size > 1000) {
            const oldestKey = this.validationHistory.keys().next().value;
            this.validationHistory.delete(oldestKey);
        }
        
        return id;
    }

    initializeContextValidation() {
        // Initialize validation rules and schemas
        console.log('📋 Context Validation System initialized');
    }

    // Get context validation statistics
    getContextValidationStats() {
        const stats = {
            totalValidations: this.validationHistory.size,
            averageQuality: 0,
            qualityByOperation: {},
            commonIssues: {},
            averageMetrics: {
                completeness: 0,
                freshness: 0,
                consistency: 0,
                relevance: 0
            }
        };

        let totalQuality = 0;
        let totalCompleteness = 0;
        let totalFreshness = 0;
        let totalConsistency = 0;
        let totalRelevance = 0;
        
        for (const record of this.validationHistory.values()) {
            const validation = record.validation;
            totalQuality += validation.quality;
            totalCompleteness += validation.completeness;
            totalFreshness += validation.freshness;
            totalConsistency += validation.consistency;
            totalRelevance += validation.relevance;
            
            const opType = record.operation.type || 'general';
            if (!stats.qualityByOperation[opType]) {
                stats.qualityByOperation[opType] = { count: 0, totalQuality: 0 };
            }
            stats.qualityByOperation[opType].count++;
            stats.qualityByOperation[opType].totalQuality += validation.quality;
            
            for (const issue of validation.issues) {
                stats.commonIssues[issue.type] = (stats.commonIssues[issue.type] || 0) + 1;
            }
        }

        if (this.validationHistory.size > 0) {
            const size = this.validationHistory.size;
            stats.averageQuality = totalQuality / size;
            stats.averageMetrics.completeness = totalCompleteness / size;
            stats.averageMetrics.freshness = totalFreshness / size;
            stats.averageMetrics.consistency = totalConsistency / size;
            stats.averageMetrics.relevance = totalRelevance / size;
            
            for (const opType in stats.qualityByOperation) {
                const opStats = stats.qualityByOperation[opType];
                opStats.averageQuality = opStats.totalQuality / opStats.count;
            }
        }

        return stats;
    }
}

module.exports = { ContextValidationSystem };