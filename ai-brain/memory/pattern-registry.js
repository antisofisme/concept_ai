// AI Brain - Pattern Registry Manager
// Manages and provides intelligent access to pattern library

class PatternRegistry {
    constructor() {
        this.patterns = new Map();
        this.combinations = new Map();
        this.antiPatterns = new Map();
        this.usageStats = new Map();
        this.initialized = false;
    }

    // 🚀 Initialize pattern registry from JSON
    async loadPatterns() {
        try {
            const registryData = require('./pattern-registry.json');
            await this.parseRegistryData(registryData);
            this.initialized = true;
            console.log('✅ Pattern Registry loaded successfully');
        } catch (error) {
            console.error('❌ Failed to load pattern registry:', error);
            await this.initializeEmptyRegistry();
        }
    }

    async parseRegistryData(data) {
        // Load patterns by category
        for (const [category, categoryData] of Object.entries(data.categories)) {
            for (const [patternId, pattern] of Object.entries(categoryData.patterns)) {
                pattern.id = patternId;
                pattern.category = category;
                this.patterns.set(patternId, pattern);
                
                // Initialize usage stats
                this.usageStats.set(patternId, {
                    usageCount: pattern.usageCount || 0,
                    successRate: pattern.successRate || 0.5,
                    lastUsed: pattern.lastUsed || null,
                    trending: false
                });
            }
        }

        // Load pattern combinations
        for (const [combId, combination] of Object.entries(data.combinations)) {
            combination.id = combId;
            this.combinations.set(combId, combination);
        }

        // Load anti-patterns
        for (const [antiId, antiPattern] of Object.entries(data.antiPatterns)) {
            antiPattern.id = antiId;
            this.antiPatterns.set(antiId, antiPattern);
        }
    }

    // 🎯 Get relevant patterns based on command
    async getRelevantPatterns(command) {
        if (!this.initialized) {
            await this.loadPatterns();
        }

        const relevantPatterns = {
            exact: [],      // Patterns that exactly match the command
            related: [],    // Patterns that are related to the command
            suggested: [],  // AI-suggested patterns based on context
            required: []    // Patterns required by other selected patterns
        };

        // Find exact matches
        relevantPatterns.exact = this.findExactMatches(command);
        
        // Find related patterns
        relevantPatterns.related = this.findRelatedPatterns(command);
        
        // AI suggestions based on command type and context
        relevantPatterns.suggested = await this.getAISuggestions(command);
        
        // Find required dependencies
        relevantPatterns.required = this.findRequiredPatterns(
            [...relevantPatterns.exact, ...relevantPatterns.suggested]
        );

        return relevantPatterns;
    }

    findExactMatches(command) {
        const matches = [];

        for (const [patternId, pattern] of this.patterns.entries()) {
            // Match by command type
            if (this.matchesCommandType(pattern, command)) {
                matches.push({
                    ...pattern,
                    matchReason: 'command_type',
                    confidence: 0.9
                });
            }
            
            // Match by integration requirements
            if (this.matchesIntegration(pattern, command)) {
                matches.push({
                    ...pattern,
                    matchReason: 'integration',
                    confidence: 0.8
                });
            }
        }

        return this.deduplicateAndSort(matches);
    }

    findRelatedPatterns(command) {
        const related = [];

        for (const [patternId, pattern] of this.patterns.entries()) {
            const relevance = this.calculatePatternRelevance(pattern, command);
            
            if (relevance > 0.3) {
                related.push({
                    ...pattern,
                    relevance: relevance,
                    matchReason: 'related_functionality'
                });
            }
        }

        return related
            .sort((a, b) => b.relevance - a.relevance)
            .slice(0, 10);
    }

    async getAISuggestions(command) {
        const suggestions = [];

        // Suggest based on successful combinations
        const combinations = this.findApplicableCombinations(command);
        for (const combination of combinations) {
            for (const patternId of combination.patterns) {
                const pattern = this.patterns.get(patternId);
                if (pattern) {
                    suggestions.push({
                        ...pattern,
                        matchReason: 'successful_combination',
                        combinationId: combination.id,
                        confidence: combination.successRate
                    });
                }
            }
        }

        // Suggest high-success patterns for similar commands
        const highSuccessPatterns = this.getHighSuccessPatterns(command);
        suggestions.push(...highSuccessPatterns);

        // AI-specific suggestions
        const aiSuggestions = await this.getAISpecificSuggestions(command);
        suggestions.push(...aiSuggestions);

        return this.deduplicateAndSort(suggestions);
    }

    findRequiredPatterns(selectedPatterns) {
        const required = [];
        const processedDeps = new Set();

        for (const pattern of selectedPatterns) {
            if (pattern.dependencies) {
                for (const dep of pattern.dependencies) {
                    if (!processedDeps.has(dep)) {
                        const depPattern = this.patterns.get(dep);
                        if (depPattern) {
                            required.push({
                                ...depPattern,
                                matchReason: 'required_dependency',
                                requiredBy: pattern.id
                            });
                            processedDeps.add(dep);
                        }
                    }
                }
            }
        }

        return required;
    }

    // 🏗️ Get foundation patterns
    async getFoundationPatterns(command) {
        const foundationPatterns = [];

        for (const [patternId, pattern] of this.patterns.entries()) {
            if (pattern.category === 'foundation') {
                foundationPatterns.push({
                    ...pattern,
                    applicability: this.calculateFoundationApplicability(pattern, command)
                });
            }
        }

        return foundationPatterns
            .filter(p => p.applicability > 0.2)
            .sort((a, b) => b.applicability - a.applicability);
    }

    // 🔄 Get adaptive patterns based on complexity
    async getAdaptivePatterns(command, context) {
        const adaptivePatterns = [];
        const complexity = context.complexity || 0.5;

        for (const [patternId, pattern] of this.patterns.entries()) {
            if (pattern.category === 'adaptive') {
                const suitability = this.calculateAdaptiveSuitability(pattern, command, complexity);
                
                if (suitability > 0.3) {
                    adaptivePatterns.push({
                        ...pattern,
                        suitability: suitability,
                        triggered: this.checkTriggers(pattern, context)
                    });
                }
            }
        }

        return adaptivePatterns
            .sort((a, b) => b.suitability - a.suitability);
    }

    // 🐳 Get microservice patterns
    async getMicroservicePatterns(command, context) {
        const microservicePatterns = [];

        if (this.requiresMicroservices(command)) {
            for (const [patternId, pattern] of this.patterns.entries()) {
                if (pattern.category === 'microservice') {
                    const relevance = this.calculateMicroserviceRelevance(pattern, command);
                    
                    if (relevance > 0.2) {
                        microservicePatterns.push({
                            ...pattern,
                            relevance: relevance,
                            deploymentReady: this.isDeploymentReady(pattern)
                        });
                    }
                }
            }
        }

        return microservicePatterns
            .sort((a, b) => b.relevance - a.relevance);
    }

    // 🧠 Intelligent pattern combination
    async combineIntelligently(patternIds, context) {
        const combination = {
            patterns: [],
            compatibility: 1.0,
            conflicts: [],
            suggestions: [],
            deploymentOrder: []
        };

        // Validate pattern compatibility
        const compatibilityCheck = this.checkPatternCompatibility(patternIds);
        combination.compatibility = compatibilityCheck.score;
        combination.conflicts = compatibilityCheck.conflicts;

        // Load pattern details
        for (const patternId of patternIds) {
            const pattern = this.patterns.get(patternId);
            if (pattern) {
                combination.patterns.push(pattern);
            }
        }

        // Generate suggestions for improvement
        combination.suggestions = this.generateCombinationSuggestions(patternIds, context);

        // Determine deployment order
        combination.deploymentOrder = this.calculateDeploymentOrder(combination.patterns);

        // Check for missing dependencies
        const missingDeps = this.findMissingDependencies(combination.patterns);
        if (missingDeps.length > 0) {
            combination.suggestions.push({
                type: 'missing_dependencies',
                patterns: missingDeps,
                message: 'Add required dependency patterns'
            });
        }

        return combination;
    }

    // Pattern matching helper methods
    matchesCommandType(pattern, command) {
        const commandTypeMap = {
            'CREATE_SERVICE': ['microservice', 'foundation'],
            'ADD_PATTERN': ['adaptive', 'foundation'],
            'DEPLOY_STACK': ['deployment', 'microservice'],
            'CREATE_MVP': ['microservice', 'deployment', 'foundation'],
            'OPTIMIZE_SYSTEM': ['adaptive']
        };

        const relevantCategories = commandTypeMap[command.type] || [];
        return relevantCategories.includes(pattern.category);
    }

    matchesIntegration(pattern, command) {
        if (!pattern.integration || !command.systems) return false;
        
        return command.systems.some(system => 
            pattern.integration.includes(system) || 
            pattern.integration.includes('all_systems')
        );
    }

    calculatePatternRelevance(pattern, command) {
        let relevance = 0;

        // Category relevance
        if (this.matchesCommandType(pattern, command)) {
            relevance += 0.4;
        }

        // Integration relevance
        if (this.matchesIntegration(pattern, command)) {
            relevance += 0.3;
        }

        // Success rate influence
        relevance += (pattern.successRate || 0.5) * 0.2;

        // Usage popularity influence
        const stats = this.usageStats.get(pattern.id);
        if (stats && stats.usageCount > 100) {
            relevance += 0.1;
        }

        return Math.min(1.0, relevance);
    }

    findApplicableCombinations(command) {
        const applicable = [];

        for (const [combId, combination] of this.combinations.entries()) {
            const applicability = this.calculateCombinationApplicability(combination, command);
            
            if (applicability > 0.3) {
                applicable.push({
                    ...combination,
                    applicability: applicability
                });
            }
        }

        return applicable
            .sort((a, b) => b.applicability - a.applicability)
            .slice(0, 3);
    }

    calculateCombinationApplicability(combination, command) {
        let applicability = 0;

        // Check if combination matches command category
        if (command.category === 'complete_solution' && combination.patterns.length > 3) {
            applicability += 0.5;
        }

        // Check success rate
        applicability += (combination.successRate || 0.5) * 0.3;

        // Check usage count
        if (combination.usageCount > 10) {
            applicability += 0.2;
        }

        return Math.min(1.0, applicability);
    }

    // Update pattern usage statistics
    recordPatternUsage(patternId, outcome) {
        const stats = this.usageStats.get(patternId);
        if (stats) {
            stats.usageCount++;
            stats.lastUsed = Date.now();
            
            // Update success rate (moving average)
            const alpha = 0.1; // Learning rate
            const success = outcome.success ? 1 : 0;
            stats.successRate = (1 - alpha) * stats.successRate + alpha * success;
            
            this.usageStats.set(patternId, stats);
        }
    }

    // Get pattern performance metrics
    getPatternMetrics() {
        const metrics = {
            totalPatterns: this.patterns.size,
            totalUsage: 0,
            averageSuccessRate: 0,
            categoryDistribution: {},
            topPatterns: []
        };

        // Calculate metrics
        for (const [patternId, stats] of this.usageStats.entries()) {
            metrics.totalUsage += stats.usageCount;
            metrics.averageSuccessRate += stats.successRate;
            
            const pattern = this.patterns.get(patternId);
            if (pattern) {
                metrics.categoryDistribution[pattern.category] = 
                    (metrics.categoryDistribution[pattern.category] || 0) + 1;
            }
        }

        metrics.averageSuccessRate /= this.usageStats.size;

        // Top patterns by usage
        metrics.topPatterns = Array.from(this.usageStats.entries())
            .sort((a, b) => b[1].usageCount - a[1].usageCount)
            .slice(0, 10)
            .map(([id, stats]) => ({
                id: id,
                name: this.patterns.get(id)?.name,
                usageCount: stats.usageCount,
                successRate: stats.successRate
            }));

        return metrics;
    }

    // Helper methods
    deduplicateAndSort(patterns) {
        const seen = new Set();
        return patterns
            .filter(pattern => {
                if (seen.has(pattern.id)) return false;
                seen.add(pattern.id);
                return true;
            })
            .sort((a, b) => (b.confidence || b.relevance || 0) - (a.confidence || a.relevance || 0));
    }

    checkTriggers(pattern, context) {
        if (!pattern.triggers) return false;
        
        return pattern.triggers.some(trigger => {
            return this.evaluateTrigger(trigger, context);
        });
    }

    evaluateTrigger(trigger, context) {
        // Simple trigger evaluation
        if (trigger.includes('complexity >')) {
            const threshold = parseFloat(trigger.split('>')[1]);
            return (context.complexity || 0) > threshold;
        }
        
        if (trigger.includes('performance_degradation')) {
            return context.performance && context.performance.degrading;
        }
        
        return false;
    }

    async initializeEmptyRegistry() {
        console.log('🔄 Initializing empty pattern registry...');
        // Initialize with minimal patterns
        this.initialized = true;
    }
}

module.exports = { PatternRegistry };