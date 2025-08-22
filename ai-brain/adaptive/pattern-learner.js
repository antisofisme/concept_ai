// AI Brain - Pattern Learning System
// Learns from project evolution and successful patterns

class PatternLearner {
    constructor() {
        this.learnedPatterns = new Map();
        this.successfulCombinations = new Map();
        this.evolutionTrajectories = new Map();
        this.patternSuccessRates = new Map();
        this.contextualLearning = new Map();
    }

    // 🧠 Learn from project evolution and adapt patterns
    async evolve(trajectory) {
        const evolution = {
            // Analyze current trajectory
            currentState: await this.analyzeCurrentState(trajectory),
            
            // Identify evolution patterns
            evolutionPatterns: await this.identifyEvolutionPatterns(trajectory),
            
            // Predict future needs
            futureNeeds: await this.predictFutureNeeds(trajectory),
            
            // Suggest evolutionary steps
            evolutionSteps: await this.suggestEvolutionSteps(trajectory),
            
            // Update learning models
            learningUpdates: await this.updateLearningModels(trajectory)
        };

        return evolution;
    }

    // 📚 Recommend patterns based on context and learning
    async recommend(command, context) {
        const recommendations = {
            // Primary recommendations based on exact context matches
            primary: await this.getPrimaryRecommendations(command, context),
            
            // Secondary recommendations based on similar contexts
            secondary: await this.getSecondaryRecommendations(command, context),
            
            // Experimental patterns with high potential
            experimental: await this.getExperimentalRecommendations(command, context),
            
            // Anti-patterns to avoid
            antiPatterns: await this.getAntiPatterns(command, context)
        };

        // Score and rank all recommendations
        return this.scoreAndRankRecommendations(recommendations, command, context);
    }

    async getPrimaryRecommendations(command, context) {
        const contextKey = this.generateContextKey(command, context);
        const exactMatches = this.contextualLearning.get(contextKey) || [];

        return exactMatches
            .filter(pattern => pattern.successRate > 0.8)
            .sort((a, b) => b.successRate - a.successRate)
            .slice(0, 3)
            .map(pattern => ({
                patternId: pattern.id,
                confidence: pattern.successRate,
                reason: `Proven success in similar context (${Math.round(pattern.successRate * 100)}% success rate)`,
                usage: pattern.usageCount,
                lastUsed: pattern.lastUsed
            }));
    }

    async getSecondaryRecommendations(command, context) {
        const similarContexts = await this.findSimilarContexts(command, context);
        const recommendations = [];

        for (const similarContext of similarContexts) {
            const patterns = this.contextualLearning.get(similarContext.key) || [];
            
            for (const pattern of patterns) {
                if (pattern.successRate > 0.6) {
                    recommendations.push({
                        patternId: pattern.id,
                        confidence: pattern.successRate * similarContext.similarity,
                        reason: `Successful in similar context (${Math.round(similarContext.similarity * 100)}% similarity)`,
                        contextSimilarity: similarContext.similarity,
                        adaptationNeeded: this.assessAdaptationNeeded(pattern, command, context)
                    });
                }
            }
        }

        return recommendations
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 5);
    }

    async getExperimentalRecommendations(command, context) {
        // Patterns that are new but show promise
        const experimentalPatterns = [];

        for (const [patternId, pattern] of this.learnedPatterns.entries()) {
            if (pattern.usageCount < 5 && pattern.potentialScore > 0.7) {
                const relevance = await this.calculatePatternRelevance(pattern, command, context);
                
                if (relevance > 0.5) {
                    experimentalPatterns.push({
                        patternId: patternId,
                        confidence: pattern.potentialScore * relevance,
                        reason: 'High potential experimental pattern',
                        risk: 'MEDIUM',
                        benefits: pattern.expectedBenefits
                    });
                }
            }
        }

        return experimentalPatterns
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 2);
    }

    async getAntiPatterns(command, context) {
        const antiPatterns = [];

        for (const [patternId, pattern] of this.learnedPatterns.entries()) {
            if (pattern.successRate < 0.3) {
                const relevance = await this.calculatePatternRelevance(pattern, command, context);
                
                if (relevance > 0.3) {
                    antiPatterns.push({
                        patternId: patternId,
                        reason: `Low success rate (${Math.round(pattern.successRate * 100)}%)`,
                        commonFailures: pattern.commonFailures,
                        alternatives: pattern.betterAlternatives
                    });
                }
            }
        }

        return antiPatterns;
    }

    // 📊 Update pattern success rates based on outcomes
    async updatePatternSuccess(patterns, monitoring) {
        for (const pattern of patterns) {
            const patternId = pattern.id || pattern.patternId;
            const outcome = {
                success: monitoring.success,
                duration: monitoring.duration,
                performanceMetrics: monitoring.performance,
                errorCount: monitoring.errors?.length || 0,
                timestamp: Date.now()
            };

            await this.recordPatternOutcome(patternId, outcome);
            this.updateSuccessRate(patternId, outcome);
        }
    }

    async recordPatternOutcome(patternId, outcome) {
        if (!this.learnedPatterns.has(patternId)) {
            this.learnedPatterns.set(patternId, {
                id: patternId,
                outcomes: [],
                successRate: 0.5, // Start with neutral
                usageCount: 0,
                firstUsed: Date.now(),
                lastUsed: Date.now()
            });
        }

        const pattern = this.learnedPatterns.get(patternId);
        pattern.outcomes.push(outcome);
        pattern.usageCount++;
        pattern.lastUsed = Date.now();

        // Keep only last 20 outcomes for efficiency
        if (pattern.outcomes.length > 20) {
            pattern.outcomes = pattern.outcomes.slice(-20);
        }

        this.learnedPatterns.set(patternId, pattern);
    }

    updateSuccessRate(patternId, outcome) {
        const pattern = this.learnedPatterns.get(patternId);
        if (!pattern) return;

        const outcomes = pattern.outcomes;
        const recentOutcomes = outcomes.slice(-10); // Last 10 outcomes
        
        // Calculate weighted success rate (recent outcomes have more weight)
        let weightedSum = 0;
        let totalWeight = 0;

        recentOutcomes.forEach((outcome, index) => {
            const weight = (index + 1) / recentOutcomes.length; // Linear weight increase
            const success = outcome.success ? 1 : 0;
            
            weightedSum += success * weight;
            totalWeight += weight;
        });

        pattern.successRate = totalWeight > 0 ? weightedSum / totalWeight : 0.5;
        
        // Update additional metrics
        pattern.averageDuration = this.calculateAverageDuration(recentOutcomes);
        pattern.errorRate = this.calculateErrorRate(recentOutcomes);
        pattern.performanceScore = this.calculatePerformanceScore(recentOutcomes);

        this.learnedPatterns.set(patternId, pattern);
    }

    // 🔄 Record successful pattern combinations
    async recordSuccessfulCombination(command, patterns) {
        const combinationKey = this.generateCombinationKey(patterns);
        const contextKey = this.generateContextKey(command, {});

        if (!this.successfulCombinations.has(combinationKey)) {
            this.successfulCombinations.set(combinationKey, {
                patterns: patterns,
                contexts: [],
                successCount: 0,
                totalUsage: 0,
                averagePerformance: 0
            });
        }

        const combination = this.successfulCombinations.get(combinationKey);
        combination.successCount++;
        combination.totalUsage++;
        
        // Record context for this successful combination
        if (!combination.contexts.find(c => c.key === contextKey)) {
            combination.contexts.push({
                key: contextKey,
                commandType: command.type,
                category: command.category,
                usageCount: 1
            });
        } else {
            const context = combination.contexts.find(c => c.key === contextKey);
            context.usageCount++;
        }

        this.successfulCombinations.set(combinationKey, combination);
    }

    // 🎯 Get learned context for specific command
    async getLearnedContext(command) {
        const contextKey = this.generateContextKey(command, {});
        const learnedContext = {
            // Similar successful commands
            similarCommands: await this.findSimilarSuccessfulCommands(command),
            
            // Recommended patterns for this context
            recommendedPatterns: await this.getContextualPatterns(contextKey),
            
            // Common pitfalls for this command type
            commonPitfalls: await this.getCommonPitfalls(command.type),
            
            // Performance expectations
            performanceExpectations: await this.getPerformanceExpectations(command),
            
            // Success probability
            successProbability: await this.calculateSuccessProbability(command)
        };

        return learnedContext;
    }

    // Learning from evolution trajectories
    async analyzeCurrentState(trajectory) {
        return {
            complexity: trajectory.currentComplexity || 0.5,
            performance: trajectory.currentPerformance || {},
            architecture: trajectory.currentArchitecture || {},
            issues: trajectory.currentIssues || [],
            strengths: trajectory.currentStrengths || []
        };
    }

    async identifyEvolutionPatterns(trajectory) {
        const patterns = [];
        
        // Performance evolution patterns
        if (trajectory.performanceHistory) {
            const perfPattern = this.analyzePerformanceEvolution(trajectory.performanceHistory);
            if (perfPattern.trend !== 'stable') {
                patterns.push(perfPattern);
            }
        }

        // Complexity evolution patterns
        if (trajectory.complexityHistory) {
            const complexityPattern = this.analyzeComplexityEvolution(trajectory.complexityHistory);
            if (complexityPattern.trend !== 'stable') {
                patterns.push(complexityPattern);
            }
        }

        // User growth patterns
        if (trajectory.userGrowth) {
            const userPattern = this.analyzeUserGrowthPattern(trajectory.userGrowth);
            patterns.push(userPattern);
        }

        return patterns;
    }

    async predictFutureNeeds(trajectory) {
        const predictions = {
            // Performance needs
            performance: this.predictPerformanceNeeds(trajectory),
            
            // Scaling needs
            scaling: this.predictScalingNeeds(trajectory),
            
            // Feature needs
            features: this.predictFeatureNeeds(trajectory),
            
            // Infrastructure needs
            infrastructure: this.predictInfrastructureNeeds(trajectory)
        };

        return predictions;
    }

    // Helper methods
    generateContextKey(command, context) {
        const key = [
            command.type,
            command.category || 'general',
            (command.systems || []).sort().join(','),
            context.complexity || 'medium'
        ].join('_');
        
        return key;
    }

    generateCombinationKey(patterns) {
        return patterns
            .map(p => p.id || p.patternId)
            .sort()
            .join('_');
    }

    async findSimilarContexts(command, context) {
        const currentKey = this.generateContextKey(command, context);
        const similarities = [];

        for (const [contextKey, patterns] of this.contextualLearning.entries()) {
            if (contextKey === currentKey) continue;
            
            const similarity = this.calculateContextSimilarity(currentKey, contextKey);
            if (similarity > 0.3) {
                similarities.push({
                    key: contextKey,
                    similarity: similarity,
                    patterns: patterns
                });
            }
        }

        return similarities.sort((a, b) => b.similarity - a.similarity);
    }

    calculateContextSimilarity(key1, key2) {
        const parts1 = key1.split('_');
        const parts2 = key2.split('_');
        
        let matches = 0;
        const maxLength = Math.max(parts1.length, parts2.length);
        
        for (let i = 0; i < maxLength; i++) {
            if (parts1[i] === parts2[i]) {
                matches++;
            }
        }
        
        return matches / maxLength;
    }

    calculateAverageDuration(outcomes) {
        if (outcomes.length === 0) return 0;
        
        const durations = outcomes
            .filter(o => o.duration)
            .map(o => o.duration);
            
        return durations.length > 0 
            ? durations.reduce((sum, d) => sum + d, 0) / durations.length 
            : 0;
    }

    calculateErrorRate(outcomes) {
        if (outcomes.length === 0) return 0;
        
        const totalErrors = outcomes.reduce((sum, o) => sum + (o.errorCount || 0), 0);
        return totalErrors / outcomes.length;
    }

    calculatePerformanceScore(outcomes) {
        if (outcomes.length === 0) return 0.5;
        
        const scores = outcomes
            .filter(o => o.performanceMetrics && o.performanceMetrics.score)
            .map(o => o.performanceMetrics.score);
            
        return scores.length > 0
            ? scores.reduce((sum, s) => sum + s, 0) / scores.length
            : 0.5;
    }

    // Save/load learning data
    async saveLearningData() {
        const data = {
            learnedPatterns: Array.from(this.learnedPatterns.entries()),
            successfulCombinations: Array.from(this.successfulCombinations.entries()),
            contextualLearning: Array.from(this.contextualLearning.entries()),
            timestamp: Date.now()
        };

        // Save to ai-brain/memory/learned-patterns.json
        return data;
    }

    async loadLearningData(data) {
        if (data.learnedPatterns) {
            this.learnedPatterns = new Map(data.learnedPatterns);
        }
        if (data.successfulCombinations) {
            this.successfulCombinations = new Map(data.successfulCombinations);
        }
        if (data.contextualLearning) {
            this.contextualLearning = new Map(data.contextualLearning);
        }
    }
}

module.exports = { PatternLearner };