// AI Brain - Complexity Detection System
// Monitors and assesses project complexity for adaptive responses

class ComplexityDetector {
    constructor() {
        this.complexityMetrics = new Map();
        this.thresholds = {
            simple: 0.3,
            medium: 0.6,
            complex: 0.8,
            critical: 0.95
        };
        this.learningHistory = new Map();
    }

    // 🎯 Assess complexity of command/project
    assess(target) {
        if (typeof target === 'object' && target.type) {
            return this.assessCommand(target);
        } else {
            return this.assessProject(target);
        }
    }

    // Assess command complexity
    assessCommand(command) {
        const factors = {
            // Command intrinsic complexity
            commandType: this.getCommandTypeComplexity(command.type),
            
            // Scope complexity
            systemsInvolved: this.calculateSystemsComplexity(command.systems || []),
            
            // Data complexity
            dataComplexity: this.calculateDataComplexity(command),
            
            // Integration complexity
            integrationComplexity: this.calculateIntegrationComplexity(command),
            
            // Configuration complexity
            configComplexity: this.calculateConfigComplexity(command),
            
            // Custom requirements complexity
            customComplexity: this.calculateCustomComplexity(command.requirements || {})
        };

        const weightedScore = this.calculateWeightedComplexity(factors);
        const adjustedScore = this.applyLearningAdjustments(weightedScore, command);

        return {
            score: adjustedScore,
            level: this.determineComplexityLevel(adjustedScore),
            factors: factors,
            breakdown: this.generateComplexityBreakdown(factors),
            recommendations: this.generateComplexityRecommendations(adjustedScore, factors)
        };
    }

    // Assess project complexity
    assessProject(projectContext) {
        const factors = {
            // Codebase complexity
            codebaseSize: this.assessCodebaseSize(projectContext),
            
            // Architecture complexity
            architectureComplexity: this.assessArchitectureComplexity(projectContext),
            
            // Dependencies complexity
            dependencyComplexity: this.assessDependencyComplexity(projectContext),
            
            // Data complexity
            dataModelComplexity: this.assessDataModelComplexity(projectContext),
            
            // Integration complexity
            integrationPoints: this.assessIntegrationPoints(projectContext),
            
            // Team complexity
            teamComplexity: this.assessTeamComplexity(projectContext),
            
            // Domain complexity
            domainComplexity: this.assessDomainComplexity(projectContext)
        };

        const weightedScore = this.calculateWeightedComplexity(factors, 'project');
        
        return {
            score: weightedScore,
            level: this.determineComplexityLevel(weightedScore),
            factors: factors,
            trends: this.analyzeComplexityTrends(projectContext),
            predictions: this.predictComplexityEvolution(projectContext),
            recommendations: this.generateProjectRecommendations(weightedScore, factors)
        };
    }

    // Command type complexity mapping
    getCommandTypeComplexity(commandType) {
        const complexityMap = {
            // Simple operations
            'READ_FILE': 0.1,
            'LIST_FILES': 0.1,
            'UPDATE_CONFIG': 0.2,
            
            // Medium operations
            'ADD_PATTERN': 0.4,
            'UPDATE_SERVICE': 0.5,
            'CREATE_COMPONENT': 0.4,
            
            // Complex operations
            'CREATE_SERVICE': 0.7,
            'DEPLOY_SERVICE': 0.6,
            'SCALE_SERVICE': 0.6,
            
            // Very complex operations
            'CREATE_MVP': 1.0,
            'DEPLOY_STACK': 0.9,
            'OPTIMIZE_SYSTEM': 0.8,
            'MIGRATE_DATA': 0.8,
            
            // Critical operations
            'REBUILD_ARCHITECTURE': 1.0,
            'MAJOR_REFACTOR': 0.9
        };

        return complexityMap[commandType] || 0.5; // Default medium complexity
    }

    calculateSystemsComplexity(systems) {
        const systemWeights = {
            'foundation': 0.3,
            'adaptive': 0.4,
            'patterns': 0.3,
            'microservices': 0.5,
            'deployment': 0.4,
            'monitoring': 0.3
        };

        if (systems.length === 0) return 0.1;
        if (systems.length === 1) return systemWeights[systems[0]] || 0.3;

        // Multiple systems increase complexity exponentially
        const baseComplexity = systems.reduce((sum, system) => {
            return sum + (systemWeights[system] || 0.3);
        }, 0);

        const integrationMultiplier = 1 + (systems.length - 1) * 0.2;
        return Math.min(1.0, baseComplexity * integrationMultiplier);
    }

    calculateDataComplexity(command) {
        let complexity = 0;

        // Database operations
        if (command.database || command.data) {
            complexity += 0.3;
        }

        // Multiple data sources
        if (command.dataSources && command.dataSources.length > 1) {
            complexity += command.dataSources.length * 0.1;
        }

        // Data transformations
        if (command.transformations) {
            complexity += command.transformations.length * 0.05;
        }

        // Data validation rules
        if (command.validation) {
            complexity += Object.keys(command.validation).length * 0.02;
        }

        return Math.min(1.0, complexity);
    }

    calculateIntegrationComplexity(command) {
        let complexity = 0;

        // External APIs
        if (command.externalAPIs) {
            complexity += command.externalAPIs.length * 0.15;
        }

        // Service integrations
        if (command.integrations) {
            complexity += command.integrations.length * 0.1;
        }

        // Authentication requirements
        if (command.authentication) {
            complexity += 0.2;
        }

        // Real-time features
        if (command.realtime) {
            complexity += 0.3;
        }

        return Math.min(1.0, complexity);
    }

    calculateCustomComplexity(requirements) {
        let complexity = 0;

        // Performance requirements
        if (requirements.performance) {
            complexity += 0.2;
        }

        // Security requirements
        if (requirements.security) {
            complexity += 0.25;
        }

        // Scalability requirements
        if (requirements.scalability) {
            complexity += 0.2;
        }

        // Custom business logic
        if (requirements.businessLogic) {
            complexity += 0.3;
        }

        // Compliance requirements
        if (requirements.compliance) {
            complexity += 0.15;
        }

        return Math.min(1.0, complexity);
    }

    // Project assessment methods
    assessCodebaseSize(projectContext) {
        const metrics = projectContext.metrics || {};
        const linesOfCode = metrics.linesOfCode || 0;
        const fileCount = metrics.fileCount || 0;

        // Logarithmic scaling for codebase size
        const sizeScore = Math.log10(linesOfCode + 1) / 6; // Normalize to 0-1
        const fileScore = Math.log10(fileCount + 1) / 4;

        return Math.min(1.0, (sizeScore + fileScore) / 2);
    }

    assessArchitectureComplexity(projectContext) {
        const arch = projectContext.architecture || {};
        let complexity = 0;

        // Service count
        const serviceCount = (arch.services || []).length;
        complexity += Math.log10(serviceCount + 1) / 3;

        // Architecture patterns
        const patterns = (arch.patterns || []).length;
        complexity += patterns * 0.05;

        // Technology diversity
        const technologies = new Set(arch.technologies || []).size;
        complexity += technologies * 0.03;

        return Math.min(1.0, complexity);
    }

    assessDependencyComplexity(projectContext) {
        const deps = projectContext.dependencies || {};
        let complexity = 0;

        // Direct dependencies
        const directDeps = Object.keys(deps.direct || {}).length;
        complexity += Math.log10(directDeps + 1) / 4;

        // Dependency depth
        const maxDepth = deps.maxDepth || 0;
        complexity += maxDepth * 0.05;

        // Circular dependencies
        if (deps.circularDependencies > 0) {
            complexity += 0.3;
        }

        return Math.min(1.0, complexity);
    }

    // Complexity level determination
    determineComplexityLevel(score) {
        if (score <= this.thresholds.simple) return 'SIMPLE';
        if (score <= this.thresholds.medium) return 'MEDIUM';
        if (score <= this.thresholds.complex) return 'COMPLEX';
        return 'CRITICAL';
    }

    // Weighted complexity calculation
    calculateWeightedComplexity(factors, type = 'command') {
        const weights = type === 'command' ? {
            commandType: 0.25,
            systemsInvolved: 0.20,
            dataComplexity: 0.15,
            integrationComplexity: 0.20,
            configComplexity: 0.10,
            customComplexity: 0.10
        } : {
            codebaseSize: 0.20,
            architectureComplexity: 0.25,
            dependencyComplexity: 0.15,
            dataModelComplexity: 0.15,
            integrationPoints: 0.15,
            teamComplexity: 0.05,
            domainComplexity: 0.05
        };

        let weightedSum = 0;
        let totalWeight = 0;

        for (const [factor, weight] of Object.entries(weights)) {
            if (factors[factor] !== undefined) {
                weightedSum += factors[factor] * weight;
                totalWeight += weight;
            }
        }

        return totalWeight > 0 ? weightedSum / totalWeight : 0;
    }

    // Learning adjustments
    applyLearningAdjustments(score, command) {
        const commandKey = `${command.type}_${command.category || 'general'}`;
        const history = this.learningHistory.get(commandKey);

        if (!history || history.length < 3) {
            return score; // Not enough data for adjustment
        }

        // Calculate adjustment based on historical accuracy
        const avgAccuracy = history.reduce((sum, h) => sum + h.accuracy, 0) / history.length;
        const adjustment = (avgAccuracy - 0.5) * 0.1; // Max 5% adjustment

        return Math.max(0, Math.min(1, score + adjustment));
    }

    // Recommendations generation
    generateComplexityRecommendations(score, factors) {
        const recommendations = [];

        if (score > this.thresholds.complex) {
            recommendations.push({
                type: 'REDUCE_SCOPE',
                message: 'Consider breaking down into smaller tasks',
                priority: 'HIGH'
            });
        }

        if (factors.systemsInvolved > 0.6) {
            recommendations.push({
                type: 'SEQUENCE_IMPLEMENTATION',
                message: 'Implement systems sequentially rather than simultaneously',
                priority: 'MEDIUM'
            });
        }

        if (factors.integrationComplexity > 0.5) {
            recommendations.push({
                type: 'INTEGRATION_TESTING',
                message: 'Plan comprehensive integration testing',
                priority: 'HIGH'
            });
        }

        return recommendations;
    }

    // Record complexity assessment outcome for learning
    recordOutcome(assessment, actualComplexity, actualDuration) {
        const commandKey = `${assessment.command.type}_${assessment.command.category || 'general'}`;
        const accuracy = 1 - Math.abs(assessment.score - actualComplexity);

        const record = {
            predicted: assessment.score,
            actual: actualComplexity,
            accuracy: accuracy,
            duration: actualDuration,
            timestamp: Date.now()
        };

        if (!this.learningHistory.has(commandKey)) {
            this.learningHistory.set(commandKey, []);
        }

        const history = this.learningHistory.get(commandKey);
        history.push(record);

        // Keep only last 10 records per command type
        if (history.length > 10) {
            history.shift();
        }

        this.learningHistory.set(commandKey, history);
    }

    // Get complexity statistics
    getComplexityStats() {
        const stats = {
            totalAssessments: 0,
            averageAccuracy: 0,
            complexityDistribution: {
                SIMPLE: 0,
                MEDIUM: 0,
                COMPLEX: 0,
                CRITICAL: 0
            },
            learningProgress: this.calculateLearningProgress()
        };

        for (const [commandType, history] of this.learningHistory.entries()) {
            stats.totalAssessments += history.length;
            
            const avgAccuracy = history.reduce((sum, h) => sum + h.accuracy, 0) / history.length;
            stats.averageAccuracy += avgAccuracy;
        }

        if (this.learningHistory.size > 0) {
            stats.averageAccuracy /= this.learningHistory.size;
        }

        return stats;
    }
}

module.exports = { ComplexityDetector };