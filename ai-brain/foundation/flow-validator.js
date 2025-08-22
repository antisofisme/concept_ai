// AI Brain - Architectural Flow Validator
// Ensures architectural boundaries and contracts are maintained

class ArchitecturalFlowValidator {
    constructor() {
        this.architecturalRules = new Map();
        this.serviceContracts = new Map();
        this.flowPatterns = new Map();
        this.violationHistory = new Map();
        
        this.initializeDefaultRules();
    }

    // 🏗️ Validate command against architectural flows
    async validate(command, context) {
        const validation = {
            isValid: true,
            violations: [],
            warnings: [],
            suggestions: [],
            confidence: 1.0
        };

        // 1. Validate service boundaries
        const boundaryCheck = await this.validateServiceBoundaries(command, context);
        if (!boundaryCheck.isValid) {
            validation.violations.push(...boundaryCheck.violations);
            validation.isValid = false;
        }

        // 2. Validate data flow patterns
        const dataFlowCheck = await this.validateDataFlow(command, context);
        if (!dataFlowCheck.isValid) {
            validation.violations.push(...dataFlowCheck.violations);
            validation.isValid = false;
        }

        // 3. Validate dependencies
        const dependencyCheck = await this.validateDependencies(command, context);
        if (!dependencyCheck.isValid) {
            validation.violations.push(...dependencyCheck.violations);
            validation.isValid = false;
        }

        // 4. Check against learned patterns
        const patternCheck = await this.validateAgainstPatterns(command, context);
        validation.warnings.push(...patternCheck.warnings);
        validation.suggestions.push(...patternCheck.suggestions);

        return validation;
    }

    async validateServiceBoundaries(command, context) {
        const validation = { isValid: true, violations: [] };

        // Service isolation rules
        if (command.type === 'CREATE_SERVICE') {
            // Check if service responsibilities are well-defined
            if (!this.hasWellDefinedResponsibilities(command)) {
                validation.violations.push({
                    type: 'BOUNDARY_VIOLATION',
                    severity: 'HIGH',
                    message: 'Service responsibilities are not well-defined',
                    suggestion: 'Define clear single responsibility for the service'
                });
                validation.isValid = false;
            }

            // Check for service overlap
            const overlap = await this.checkServiceOverlap(command, context);
            if (overlap.hasOverlap) {
                validation.violations.push({
                    type: 'SERVICE_OVERLAP',
                    severity: 'MEDIUM',
                    message: `Service overlaps with existing service: ${overlap.existingService}`,
                    suggestion: 'Consider extending existing service or merging functionality'
                });
            }
        }

        return validation;
    }

    async validateDataFlow(command, context) {
        const validation = { isValid: true, violations: [] };

        // Data flow rules
        const dataFlowRules = {
            // No direct database access from UI components
            noDatabaseFromUI: {
                pattern: /ui.*database|frontend.*db/i,
                message: 'UI components should not access database directly',
                suggestion: 'Use API services for data access'
            },

            // Services should communicate through APIs, not direct calls
            noDirectServiceCalls: {
                pattern: /service.*\..*service\./,
                message: 'Services should not call each other directly',
                suggestion: 'Use event messaging or API calls'
            },

            // Authentication should flow through auth service
            authFlowRule: {
                pattern: /auth.*bypass|direct.*auth/i,
                message: 'Authentication should flow through auth service',
                suggestion: 'Route authentication through centralized auth service'
            }
        };

        for (const [ruleName, rule] of Object.entries(dataFlowRules)) {
            if (this.commandViolatesRule(command, rule)) {
                validation.violations.push({
                    type: 'DATA_FLOW_VIOLATION',
                    rule: ruleName,
                    severity: 'HIGH',
                    message: rule.message,
                    suggestion: rule.suggestion
                });
                validation.isValid = false;
            }
        }

        return validation;
    }

    async validateDependencies(command, context) {
        const validation = { isValid: true, violations: [] };

        if (command.dependencies) {
            // Check for circular dependencies
            const circularDeps = this.detectCircularDependencies(command, context);
            if (circularDeps.length > 0) {
                validation.violations.push({
                    type: 'CIRCULAR_DEPENDENCY',
                    severity: 'HIGH',
                    message: `Circular dependency detected: ${circularDeps.join(' -> ')}`,
                    suggestion: 'Refactor to break circular dependency'
                });
                validation.isValid = false;
            }

            // Check dependency depth
            const depthCheck = this.checkDependencyDepth(command, context);
            if (depthCheck.tooDeep) {
                validation.violations.push({
                    type: 'DEPENDENCY_DEPTH',
                    severity: 'MEDIUM',
                    message: `Dependency chain too deep: ${depthCheck.depth} levels`,
                    suggestion: 'Consider reducing dependency depth'
                });
            }
        }

        return validation;
    }

    async validateAgainstPatterns(command, context) {
        const validation = { warnings: [], suggestions: [] };

        // Check against successful patterns
        const similarPatterns = await this.findSimilarPatterns(command, context);
        
        for (const pattern of similarPatterns) {
            if (pattern.successRate < 0.7) {
                validation.warnings.push({
                    type: 'PATTERN_WARNING',
                    message: `Similar pattern has low success rate: ${pattern.name} (${pattern.successRate * 100}%)`,
                    suggestion: pattern.improvement
                });
            } else if (pattern.successRate > 0.9) {
                validation.suggestions.push({
                    type: 'PATTERN_SUGGESTION',
                    message: `Consider using proven pattern: ${pattern.name} (${pattern.successRate * 100}% success)`,
                    benefit: pattern.benefits
                });
            }
        }

        return validation;
    }

    // Initialize default architectural rules
    initializeDefaultRules() {
        // Microservice rules
        this.architecturalRules.set('microservice_isolation', {
            description: 'Each microservice should have single responsibility',
            validator: this.validateSingleResponsibility.bind(this)
        });

        this.architecturalRules.set('api_gateway_pattern', {
            description: 'External access should go through API gateway',
            validator: this.validateAPIGatewayPattern.bind(this)
        });

        this.architecturalRules.set('data_consistency', {
            description: 'Data consistency patterns should be followed',
            validator: this.validateDataConsistency.bind(this)
        });

        // Flow patterns
        this.flowPatterns.set('auth_flow', {
            description: 'Authentication flow pattern',
            steps: ['request', 'auth_check', 'token_validation', 'resource_access'],
            validator: this.validateAuthFlow.bind(this)
        });

        this.flowPatterns.set('data_access_flow', {
            description: 'Data access flow pattern',
            steps: ['request', 'validation', 'business_logic', 'data_access', 'response'],
            validator: this.validateDataAccessFlow.bind(this)
        });
    }

    // Validation helper methods
    hasWellDefinedResponsibilities(command) {
        return command.serviceName && 
               command.description && 
               command.responsibilities && 
               command.responsibilities.length > 0;
    }

    async checkServiceOverlap(command, context) {
        const existingServices = context.services || [];
        const newServiceResponsibilities = command.responsibilities || [];

        for (const service of existingServices) {
            const overlap = this.calculateResponsibilityOverlap(
                newServiceResponsibilities, 
                service.responsibilities
            );
            
            if (overlap > 0.5) {
                return {
                    hasOverlap: true,
                    existingService: service.name,
                    overlapPercentage: overlap
                };
            }
        }

        return { hasOverlap: false };
    }

    commandViolatesRule(command, rule) {
        const commandText = JSON.stringify(command).toLowerCase();
        return rule.pattern.test(commandText);
    }

    detectCircularDependencies(command, context) {
        // Implement circular dependency detection
        const dependencies = command.dependencies || [];
        const visited = new Set();
        const recursionStack = new Set();

        const hasCycle = (dep) => {
            if (recursionStack.has(dep)) return true;
            if (visited.has(dep)) return false;

            visited.add(dep);
            recursionStack.add(dep);

            const depInfo = context.dependencies && context.dependencies[dep];
            if (depInfo && depInfo.dependencies) {
                for (const subDep of depInfo.dependencies) {
                    if (hasCycle(subDep)) return true;
                }
            }

            recursionStack.delete(dep);
            return false;
        };

        for (const dep of dependencies) {
            if (hasCycle(dep)) {
                return [command.serviceName, ...dependencies, command.serviceName];
            }
        }

        return [];
    }

    checkDependencyDepth(command, context) {
        // Calculate dependency depth
        const maxDepth = 5; // Configurable threshold
        const depth = this.calculateDependencyDepth(command, context);
        
        return {
            depth: depth,
            tooDeep: depth > maxDepth
        };
    }

    async findSimilarPatterns(command, context) {
        // Find patterns similar to current command
        // This would typically query the pattern database
        return [
            {
                name: 'Standard CRUD Service',
                successRate: 0.95,
                benefits: ['Well-tested', 'Easy to maintain'],
                improvement: 'Add caching for better performance'
            },
            {
                name: 'Event-Driven Architecture',
                successRate: 0.88,
                benefits: ['Scalable', 'Loosely coupled'],
                improvement: 'Ensure proper error handling'
            }
        ];
    }

    // Record violations for learning
    recordViolation(violation, command, outcome) {
        const record = {
            violation: violation,
            command: command,
            outcome: outcome,
            timestamp: Date.now()
        };

        this.violationHistory.set(`${Date.now()}_${violation.type}`, record);
    }

    // Get violation statistics for learning
    getViolationStats() {
        const stats = {
            totalViolations: this.violationHistory.size,
            byType: {},
            byService: {},
            trends: this.analyzeViolationTrends()
        };

        for (const [id, record] of this.violationHistory.entries()) {
            const type = record.violation.type;
            stats.byType[type] = (stats.byType[type] || 0) + 1;
        }

        return stats;
    }
}

module.exports = { ArchitecturalFlowValidator };