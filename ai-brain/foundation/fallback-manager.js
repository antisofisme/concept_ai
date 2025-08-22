// AI Brain - Fallback Manager
// Provides alternative implementation approaches while maintaining same stack & principles

const fs = require('fs').promises;
const path = require('path');

class FallbackManager {
    constructor() {
        this.fallbackStrategies = new Map();
        this.stackPrinciples = new Map();
        this.approachHistory = new Map();
        this.successPatterns = new Map();
        this.blacklistedApproaches = new Set();
        
        // Core stack components that MUST stay consistent
        this.coreStack = {
            runtime: 'Node.js',
            framework: 'Express.js',
            architecture: 'Microservices',
            containers: 'Docker',
            patterns: 'LEGO-based',
            database: 'PostgreSQL/MongoDB',
            messaging: 'Event-driven',
            deployment: 'Container-based'
        };
        
        // Architectural principles that MUST be preserved
        this.corePrinciples = {
            'LEGO_PATTERNS': 'All components must be modular and reusable',
            'MICROSERVICE_ISOLATION': 'Services must be independently deployable',
            'DOCKER_CONSISTENCY': 'All services must be containerized',
            'EVENT_DRIVEN': 'Use events for service communication',
            'API_FIRST': 'All functionality exposed via REST/GraphQL APIs',
            'STATELESS_SERVICES': 'Services must be stateless for scalability',
            'CONFIG_EXTERNAL': 'Configuration must be externalized',
            'SAFETY_FIRST': 'All implementations must pass safety checks'
        };
        
        this.initializeFallbackManager();
    }

    // 🔄 Execute with automatic fallback on failure
    async executeWithFallback(primaryApproach, context) {
        const executionLog = {
            timestamp: Date.now(),
            primaryApproach: primaryApproach,
            context: context,
            attempts: [],
            finalOutcome: null,
            stackConsistency: true,
            principleViolations: []
        };

        try {
            // 1. Validate that primary approach maintains stack & principles
            const stackValidation = this.validateStackConsistency(primaryApproach);
            if (!stackValidation.isValid) {
                throw new Error(`Primary approach violates stack consistency: ${stackValidation.violations.join(', ')}`);
            }

            const principleValidation = this.validatePrincipleConsistency(primaryApproach);
            if (!principleValidation.isValid) {
                throw new Error(`Primary approach violates core principles: ${principleValidation.violations.join(', ')}`);
            }

            // 2. Attempt primary approach
            const primaryResult = await this.attemptApproach(primaryApproach, context, 'primary');
            executionLog.attempts.push(primaryResult);

            if (primaryResult.success) {
                executionLog.finalOutcome = primaryResult;
                await this.recordSuccessfulApproach(primaryApproach, context);
                return executionLog;
            }

            // 3. Primary failed - generate fallback approaches
            const fallbackApproaches = await this.generateFallbackApproaches(primaryApproach, context);
            
            // 4. Try each fallback approach
            for (const fallback of fallbackApproaches) {
                // Always validate stack & principle consistency for fallbacks
                const fallbackStackValidation = this.validateStackConsistency(fallback);
                const fallbackPrincipleValidation = this.validatePrincipleConsistency(fallback);
                
                if (!fallbackStackValidation.isValid || !fallbackPrincipleValidation.isValid) {
                    console.warn(`Skipping fallback due to stack/principle violations:`, fallback.id);
                    continue;
                }

                const fallbackResult = await this.attemptApproach(fallback, context, 'fallback');
                executionLog.attempts.push(fallbackResult);

                if (fallbackResult.success) {
                    executionLog.finalOutcome = fallbackResult;
                    await this.recordSuccessfulApproach(fallback, context);
                    await this.updateFallbackPatterns(primaryApproach, fallback, context);
                    return executionLog;
                }
            }

            // 5. All approaches failed
            executionLog.finalOutcome = {
                success: false,
                error: 'All approaches failed',
                totalAttempts: executionLog.attempts.length
            };
            
            await this.recordFailurePattern(primaryApproach, context);
            return executionLog;

        } catch (error) {
            executionLog.finalOutcome = {
                success: false,
                error: error.message,
                critical: true
            };
            return executionLog;
        }
    }

    // 🔍 Generate fallback approaches that maintain stack & principles
    async generateFallbackApproaches(primaryApproach, context) {
        const fallbacks = [];
        
        // Get successful approaches for similar contexts
        const similarSuccesses = await this.getSimilarSuccessfulApproaches(context);
        
        // Generate different implementation strategies within same stack
        const implementationVariations = this.generateImplementationVariations(primaryApproach);
        
        // Generate different architectural patterns within same principles
        const architecturalVariations = this.generateArchitecturalVariations(primaryApproach);
        
        // Generate different error handling strategies
        const errorHandlingVariations = this.generateErrorHandlingVariations(primaryApproach);
        
        // Combine and prioritize
        const allFallbacks = [
            ...similarSuccesses,
            ...implementationVariations,
            ...architecturalVariations,
            ...errorHandlingVariations
        ];
        
        // Filter out blacklisted approaches
        const validFallbacks = allFallbacks.filter(fallback => 
            !this.blacklistedApproaches.has(fallback.id) &&
            this.validateStackConsistency(fallback).isValid &&
            this.validatePrincipleConsistency(fallback).isValid
        );
        
        // Sort by success probability
        return validFallbacks.sort((a, b) => (b.successProbability || 0) - (a.successProbability || 0));
    }

    // 🔧 Generate implementation variations (same stack, different approach)
    generateImplementationVariations(primaryApproach) {
        const variations = [];
        
        // Different coding patterns within same framework
        if (primaryApproach.framework === 'Express.js') {
            variations.push({
                id: 'express_async_await',
                description: 'Use async/await instead of promises/callbacks',
                framework: 'Express.js', // Same framework
                implementation: 'async/await',
                middleware: 'standard',
                errorHandling: 'async-try-catch',
                reason: 'Different asynchronous handling approach',
                successProbability: 0.8
            });
            
            variations.push({
                id: 'express_middleware_chain',
                description: 'Use middleware chain for processing',
                framework: 'Express.js', // Same framework
                implementation: 'middleware-based',
                routing: 'modular',
                errorHandling: 'middleware',
                reason: 'Different request processing approach',
                successProbability: 0.7
            });
        }
        
        // Different Docker approaches
        if (primaryApproach.containerization === 'Docker') {
            variations.push({
                id: 'docker_multistage',
                description: 'Use multi-stage Docker build',
                containerization: 'Docker', // Same containerization
                buildStrategy: 'multi-stage',
                baseImage: 'node:18-alpine',
                optimization: 'size-optimized',
                reason: 'Different Docker build approach',
                successProbability: 0.75
            });
            
            variations.push({
                id: 'docker_distroless',
                description: 'Use distroless base image',
                containerization: 'Docker', // Same containerization
                buildStrategy: 'distroless',
                baseImage: 'gcr.io/distroless/nodejs18',
                security: 'enhanced',
                reason: 'Different base image approach',
                successProbability: 0.65
            });
        }
        
        // Different database interaction patterns
        if (primaryApproach.database) {
            variations.push({
                id: 'db_orm_approach',
                description: 'Use ORM instead of raw queries',
                database: primaryApproach.database, // Same database
                dataAccess: 'ORM',
                migrations: 'automated',
                reason: 'Different data access approach',
                successProbability: 0.7
            });
            
            variations.push({
                id: 'db_query_builder',
                description: 'Use query builder pattern',
                database: primaryApproach.database, // Same database
                dataAccess: 'query-builder',
                optimization: 'performance',
                reason: 'Different query construction approach',
                successProbability: 0.65
            });
        }
        
        return variations;
    }

    // 🏗️ Generate architectural variations (same principles, different patterns)
    generateArchitecturalVariations(primaryApproach) {
        const variations = [];
        
        // Different microservice communication patterns
        variations.push({
            id: 'event_sourcing_communication',
            description: 'Use event sourcing for service communication',
            architecture: 'Microservices', // Same architecture
            communication: 'event-sourcing',
            consistency: 'eventual',
            reason: 'Different service communication approach',
            successProbability: 0.6
        });
        
        variations.push({
            id: 'api_gateway_pattern',
            description: 'Use API Gateway for routing',
            architecture: 'Microservices', // Same architecture
            gateway: 'centralized',
            routing: 'dynamic',
            reason: 'Different service routing approach',
            successProbability: 0.7
        });
        
        // Different LEGO pattern applications
        variations.push({
            id: 'lego_composition_over_inheritance',
            description: 'Use composition over inheritance',
            patterns: 'LEGO-based', // Same pattern philosophy
            approach: 'composition',
            modularity: 'high',
            reason: 'Different modularity approach',
            successProbability: 0.8
        });
        
        variations.push({
            id: 'lego_plugin_architecture',
            description: 'Use plugin-based architecture',
            patterns: 'LEGO-based', // Same pattern philosophy
            approach: 'plugin-based',
            extensibility: 'runtime',
            reason: 'Different extensibility approach',
            successProbability: 0.65
        });
        
        return variations;
    }

    // ⚠️ Generate error handling variations
    generateErrorHandlingVariations(primaryApproach) {
        const variations = [];
        
        variations.push({
            id: 'circuit_breaker_pattern',
            description: 'Use circuit breaker for resilience',
            errorHandling: 'circuit-breaker',
            resilience: 'high',
            fallback: 'graceful',
            reason: 'Different resilience approach',
            successProbability: 0.7
        });
        
        variations.push({
            id: 'retry_with_backoff',
            description: 'Use exponential backoff retry',
            errorHandling: 'retry-backoff',
            strategy: 'exponential',
            maxRetries: 3,
            reason: 'Different retry approach',
            successProbability: 0.75
        });
        
        variations.push({
            id: 'bulkhead_pattern',
            description: 'Use bulkhead isolation pattern',
            errorHandling: 'bulkhead',
            isolation: 'resource-based',
            containment: 'failure-isolation',
            reason: 'Different isolation approach',
            successProbability: 0.6
        });
        
        return variations;
    }

    // ✅ Validate that approach maintains stack consistency
    validateStackConsistency(approach) {
        const violations = [];
        
        // Check each core stack component
        for (const [component, requiredValue] of Object.entries(this.coreStack)) {
            if (approach[component] && approach[component] !== requiredValue) {
                violations.push(`${component}: expected ${requiredValue}, got ${approach[component]}`);
            }
        }
        
        // Special validations
        if (approach.runtime && !approach.runtime.includes('Node')) {
            violations.push('Runtime must be Node.js-based');
        }
        
        if (approach.database && !['PostgreSQL', 'MongoDB', 'Redis'].some(db => approach.database.includes(db))) {
            violations.push('Database must be from approved stack (PostgreSQL/MongoDB/Redis)');
        }
        
        return {
            isValid: violations.length === 0,
            violations: violations
        };
    }

    // ✅ Validate that approach maintains principle consistency
    validatePrincipleConsistency(approach) {
        const violations = [];
        
        // Check LEGO patterns
        if (approach.patterns && approach.patterns !== 'LEGO-based') {
            violations.push('Must use LEGO-based patterns for modularity');
        }
        
        // Check microservice principles
        if (approach.architecture && approach.architecture !== 'Microservices') {
            violations.push('Must maintain microservice architecture');
        }
        
        // Check containerization
        if (approach.containerization && approach.containerization !== 'Docker') {
            violations.push('Must use Docker for containerization');
        }
        
        // Check for stateful services (not allowed)
        if (approach.stateManagement === 'stateful') {
            violations.push('Services must be stateless');
        }
        
        // Check API-first approach
        if (approach.apiExposure === false) {
            violations.push('Must expose functionality via APIs');
        }
        
        return {
            isValid: violations.length === 0,
            violations: violations
        };
    }

    // 🎯 Attempt a specific approach
    async attemptApproach(approach, context, attemptType) {
        const startTime = Date.now();
        
        try {
            // Pre-execution validation
            const validation = await this.validateApproach(approach, context);
            if (!validation.isValid) {
                return {
                    success: false,
                    approach: approach,
                    attemptType: attemptType,
                    error: `Validation failed: ${validation.issues.join(', ')}`,
                    duration: Date.now() - startTime
                };
            }
            
            // Simulate approach execution (in real implementation, this would execute the actual approach)
            const executionResult = await this.simulateApproachExecution(approach, context);
            
            return {
                success: executionResult.success,
                approach: approach,
                attemptType: attemptType,
                result: executionResult,
                duration: Date.now() - startTime,
                metrics: {
                    stackConsistency: this.validateStackConsistency(approach).isValid,
                    principleConsistency: this.validatePrincipleConsistency(approach).isValid,
                    complexity: approach.complexity || 'medium',
                    riskLevel: approach.riskLevel || 'low'
                }
            };
            
        } catch (error) {
            return {
                success: false,
                approach: approach,
                attemptType: attemptType,
                error: error.message,
                duration: Date.now() - startTime
            };
        }
    }

    // 🔬 Simulate approach execution (placeholder for real execution logic)
    async simulateApproachExecution(approach, context) {
        // In real implementation, this would execute the actual approach
        // For now, we simulate based on approach characteristics
        
        const successProbability = approach.successProbability || 0.5;
        const isSuccess = Math.random() < successProbability;
        
        if (isSuccess) {
            return {
                success: true,
                output: `Successfully executed approach: ${approach.id}`,
                metrics: {
                    performance: 'good',
                    reliability: 'high',
                    maintainability: 'high'
                }
            };
        } else {
            return {
                success: false,
                error: `Approach ${approach.id} failed during execution`,
                details: 'Simulated failure for testing fallback mechanisms'
            };
        }
    }

    // 📊 Record successful approach for future reference
    async recordSuccessfulApproach(approach, context) {
        const contextKey = this.generateContextKey(context);
        
        if (!this.successPatterns.has(contextKey)) {
            this.successPatterns.set(contextKey, []);
        }
        
        this.successPatterns.get(contextKey).push({
            approach: approach,
            timestamp: Date.now(),
            context: context,
            successRate: 1.0
        });
        
        // Keep only last 10 successes per context
        const successes = this.successPatterns.get(contextKey);
        if (successes.length > 10) {
            successes.splice(0, successes.length - 10);
        }
    }

    // 📈 Update fallback patterns based on success
    async updateFallbackPatterns(primaryApproach, successfulFallback, context) {
        const fallbackKey = `${primaryApproach.id}_to_${successfulFallback.id}`;
        
        if (!this.fallbackStrategies.has(fallbackKey)) {
            this.fallbackStrategies.set(fallbackKey, {
                primary: primaryApproach,
                fallback: successfulFallback,
                successCount: 0,
                totalAttempts: 0,
                lastUsed: Date.now(),
                contexts: []
            });
        }
        
        const strategy = this.fallbackStrategies.get(fallbackKey);
        strategy.successCount++;
        strategy.totalAttempts++;
        strategy.lastUsed = Date.now();
        strategy.contexts.push({
            context: context,
            timestamp: Date.now()
        });
        
        // Update success probability
        successfulFallback.successProbability = Math.min(0.95, 
            (successfulFallback.successProbability || 0.5) + 0.1
        );
    }

    // 📉 Record failure patterns to improve future fallbacks
    async recordFailurePattern(approach, context) {
        const failureKey = this.generateContextKey(context);
        
        // Add to blacklist if approach consistently fails
        const contextKey = this.generateContextKey(context);
        const failures = this.approachHistory.get(contextKey) || [];
        failures.push({
            approach: approach,
            timestamp: Date.now(),
            success: false
        });
        
        this.approachHistory.set(contextKey, failures);
        
        // Blacklist if failed 3+ times in similar contexts
        const recentFailures = failures.filter(f => 
            !f.success && 
            f.approach.id === approach.id &&
            Date.now() - f.timestamp < 7 * 24 * 60 * 60 * 1000 // Last 7 days
        );
        
        if (recentFailures.length >= 3) {
            this.blacklistedApproaches.add(approach.id);
            console.warn(`Blacklisting approach ${approach.id} due to repeated failures`);
        }
    }

    // 🎯 Get similar successful approaches for context
    async getSimilarSuccessfulApproaches(context) {
        const similarApproaches = [];
        
        for (const [contextKey, successes] of this.successPatterns.entries()) {
            const contextSimilarity = this.calculateContextSimilarity(context, contextKey);
            
            if (contextSimilarity > 0.7) {
                for (const success of successes) {
                    similarApproaches.push({
                        ...success.approach,
                        successProbability: success.successRate * contextSimilarity,
                        reason: `Similar success in context: ${contextKey}`
                    });
                }
            }
        }
        
        return similarApproaches;
    }

    // 🧮 Calculate context similarity
    calculateContextSimilarity(context1, contextKey) {
        // Simplified similarity calculation
        // In real implementation, would use more sophisticated matching
        const context1Key = this.generateContextKey(context1);
        
        if (context1Key === contextKey) return 1.0;
        
        const key1Parts = context1Key.split('_');
        const key2Parts = contextKey.split('_');
        
        let matches = 0;
        const totalParts = Math.max(key1Parts.length, key2Parts.length);
        
        for (let i = 0; i < Math.min(key1Parts.length, key2Parts.length); i++) {
            if (key1Parts[i] === key2Parts[i]) {
                matches++;
            }
        }
        
        return matches / totalParts;
    }

    // 🔑 Generate context key for pattern matching
    generateContextKey(context) {
        return [
            context.domain || 'unknown',
            context.type || 'unknown',
            context.complexity || 'medium',
            (context.patterns || []).join(',') || 'none'
        ].join('_');
    }

    // ✅ Validate approach before execution
    async validateApproach(approach, context) {
        const issues = [];
        
        // Check stack consistency
        const stackValidation = this.validateStackConsistency(approach);
        if (!stackValidation.isValid) {
            issues.push(...stackValidation.violations);
        }
        
        // Check principle consistency
        const principleValidation = this.validatePrincipleConsistency(approach);
        if (!principleValidation.isValid) {
            issues.push(...principleValidation.violations);
        }
        
        // Check if approach is blacklisted
        if (this.blacklistedApproaches.has(approach.id)) {
            issues.push(`Approach ${approach.id} is blacklisted due to repeated failures`);
        }
        
        return {
            isValid: issues.length === 0,
            issues: issues
        };
    }

    // 📊 Get fallback statistics
    getFallbackStats() {
        return {
            total_fallback_strategies: this.fallbackStrategies.size,
            successful_fallbacks: Array.from(this.fallbackStrategies.values())
                .filter(s => s.successCount > 0).length,
            blacklisted_approaches: this.blacklistedApproaches.size,
            success_patterns: this.successPatterns.size,
            core_stack_components: Object.keys(this.coreStack).length,
            core_principles: Object.keys(this.corePrinciples).length
        };
    }

    // 📋 Get fallback recommendations for approach
    async getFallbackRecommendations(approach, context) {
        const fallbacks = await this.generateFallbackApproaches(approach, context);
        
        return {
            primary_approach: approach,
            context: context,
            recommended_fallbacks: fallbacks.slice(0, 5), // Top 5
            stack_consistency_maintained: true,
            principle_consistency_maintained: true,
            estimated_success_rate: this.calculateEstimatedSuccessRate(fallbacks)
        };
    }

    calculateEstimatedSuccessRate(fallbacks) {
        if (fallbacks.length === 0) return 0;
        
        const totalProbability = fallbacks.reduce((sum, fallback) => 
            sum + (fallback.successProbability || 0.5), 0
        );
        
        return totalProbability / fallbacks.length;
    }

    initializeFallbackManager() {
        console.log('🔄 Fallback Manager initialized');
        console.log(`Core Stack: ${Object.keys(this.coreStack).join(', ')}`);
        console.log(`Core Principles: ${Object.keys(this.corePrinciples).length} principles enforced`);
    }
}

module.exports = { FallbackManager };