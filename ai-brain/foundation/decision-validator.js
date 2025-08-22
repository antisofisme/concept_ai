// AI Brain - Decision Validator
// Validates every AI decision with confidence thresholds and reality checks

class AIDecisionValidator {
    constructor() {
        this.confidenceThresholds = {
            critical: 0.95,    // Critical operations (deployment, deletion)
            high: 0.85,        // High impact changes (architecture, patterns)
            medium: 0.75,      // Medium impact (service changes)
            low: 0.65          // Low impact (config changes)
        };
        
        this.decisionHistory = new Map();
        this.validationRules = new Map();
        this.blacklistedDecisions = new Set();
        
        this.initializeValidationRules();
    }

    // 🛡️ Main validation entry point
    async validateDecision(decision, context = {}) {
        const validation = {
            isValid: false,
            confidence: decision.confidence || 0,
            issues: [],
            warnings: [],
            requirements: [],
            reasoning: decision.reasoning || 'No reasoning provided',
            timestamp: Date.now()
        };

        try {
            // 1. Basic validation
            await this.validateBasicRequirements(decision, validation);
            
            // 2. Confidence threshold check
            await this.validateConfidenceThreshold(decision, validation);
            
            // 3. Decision consistency check
            await this.validateDecisionConsistency(decision, context, validation);
            
            // 4. Blacklist check
            await this.validateAgainstBlacklist(decision, validation);
            
            // 5. Pattern compatibility check
            await this.validatePatternCompatibility(decision, context, validation);
            
            // 6. Resource availability check
            await this.validateResourceAvailability(decision, context, validation);
            
            // 7. Impact assessment
            await this.validateImpactAssessment(decision, context, validation);

            // Final validation
            validation.isValid = validation.issues.length === 0;
            
            // Record decision for future reference
            await this.recordDecision(decision, validation);
            
            return validation;

        } catch (error) {
            validation.issues.push({
                type: 'VALIDATION_ERROR',
                severity: 'CRITICAL',
                message: `Validation failed: ${error.message}`,
                suggestion: 'Review decision parameters and try again'
            });
            
            return validation;
        }
    }

    // Basic requirement validation
    async validateBasicRequirements(decision, validation) {
        // Must have decision type
        if (!decision.type) {
            validation.issues.push({
                type: 'MISSING_TYPE',
                severity: 'CRITICAL',
                message: 'Decision must have a type',
                suggestion: 'Specify decision type (CREATE_SERVICE, ADD_PATTERN, etc.)'
            });
        }

        // Must have reasoning for non-trivial decisions
        const trivialTypes = ['READ_FILE', 'LIST_FILES', 'GET_STATUS'];
        if (!trivialTypes.includes(decision.type) && !decision.reasoning) {
            validation.issues.push({
                type: 'MISSING_REASONING',
                severity: 'HIGH',
                message: 'Non-trivial decisions must include reasoning',
                suggestion: 'Provide clear reasoning for this decision'
            });
        }

        // Must have confidence score
        if (typeof decision.confidence !== 'number' || decision.confidence < 0 || decision.confidence > 1) {
            validation.issues.push({
                type: 'INVALID_CONFIDENCE',
                severity: 'HIGH',
                message: 'Decision must have valid confidence score (0-1)',
                suggestion: 'Set confidence score between 0 and 1'
            });
        }

        // Required fields based on decision type
        const requirements = this.getDecisionRequirements(decision.type);
        for (const requirement of requirements) {
            if (!decision[requirement]) {
                validation.issues.push({
                    type: 'MISSING_REQUIREMENT',
                    severity: 'HIGH',
                    message: `Decision type ${decision.type} requires ${requirement}`,
                    suggestion: `Provide ${requirement} parameter`
                });
            }
        }
    }

    // Confidence threshold validation
    async validateConfidenceThreshold(decision, validation) {
        const severity = this.determineDecisionSeverity(decision);
        const requiredConfidence = this.confidenceThresholds[severity];
        
        if (decision.confidence < requiredConfidence) {
            validation.issues.push({
                type: 'INSUFFICIENT_CONFIDENCE',
                severity: 'CRITICAL',
                message: `${severity.toUpperCase()} decisions require ${requiredConfidence * 100}% confidence, got ${Math.round(decision.confidence * 100)}%`,
                suggestion: `Increase confidence to at least ${requiredConfidence} or downgrade decision severity`,
                currentConfidence: decision.confidence,
                requiredConfidence: requiredConfidence
            });
        } else if (decision.confidence < requiredConfidence + 0.05) {
            validation.warnings.push({
                type: 'LOW_CONFIDENCE_MARGIN',
                message: `Confidence barely meets threshold. Consider improving decision quality.`,
                currentConfidence: decision.confidence,
                requiredConfidence: requiredConfidence
            });
        }
    }

    // Decision consistency validation
    async validateDecisionConsistency(decision, context, validation) {
        // Check against previous similar decisions
        const similarDecisions = this.findSimilarDecisions(decision);
        
        for (const similar of similarDecisions) {
            const consistency = this.calculateDecisionConsistency(decision, similar);
            
            if (consistency < 0.7) {
                validation.warnings.push({
                    type: 'INCONSISTENT_DECISION',
                    message: `Decision differs from similar previous decision (${Math.round(consistency * 100)}% consistency)`,
                    previousDecision: similar.id,
                    suggestion: 'Review previous decisions or provide reasoning for difference'
                });
            }
        }

        // Check against project conventions
        const conventionViolations = await this.checkConventionViolations(decision, context);
        validation.issues.push(...conventionViolations);
    }

    // Blacklist validation
    async validateAgainstBlacklist(decision, validation) {
        const decisionSignature = this.generateDecisionSignature(decision);
        
        if (this.blacklistedDecisions.has(decisionSignature)) {
            validation.issues.push({
                type: 'BLACKLISTED_DECISION',
                severity: 'CRITICAL',
                message: 'This decision pattern has been blacklisted due to previous failures',
                suggestion: 'Use alternative approach or pattern'
            });
        }

        // Check for known problematic patterns
        const problematicPatterns = this.detectProblematicPatterns(decision);
        for (const pattern of problematicPatterns) {
            validation.warnings.push({
                type: 'PROBLEMATIC_PATTERN',
                message: `Decision contains pattern known to cause issues: ${pattern.issue}`,
                suggestion: pattern.alternative
            });
        }
    }

    // Pattern compatibility validation
    async validatePatternCompatibility(decision, context, validation) {
        if (decision.patterns) {
            for (let i = 0; i < decision.patterns.length; i++) {
                for (let j = i + 1; j < decision.patterns.length; j++) {
                    const compatibility = await this.checkPatternCompatibility(
                        decision.patterns[i], 
                        decision.patterns[j]
                    );
                    
                    if (!compatibility.compatible) {
                        validation.issues.push({
                            type: 'PATTERN_INCOMPATIBILITY',
                            severity: 'HIGH',
                            message: `Patterns ${decision.patterns[i]} and ${decision.patterns[j]} are incompatible`,
                            reason: compatibility.reason,
                            suggestion: compatibility.suggestion
                        });
                    }
                }
            }
        }
    }

    // Resource availability validation
    async validateResourceAvailability(decision, context, validation) {
        const requiredResources = this.extractRequiredResources(decision);
        
        for (const resource of requiredResources) {
            const availability = await this.checkResourceAvailability(resource, context);
            
            if (!availability.available) {
                validation.issues.push({
                    type: 'RESOURCE_UNAVAILABLE',
                    severity: 'HIGH',
                    message: `Required resource not available: ${resource.type}`,
                    resource: resource,
                    suggestion: availability.suggestion
                });
            } else if (availability.limited) {
                validation.warnings.push({
                    type: 'LIMITED_RESOURCE',
                    message: `Resource has limitations: ${resource.type}`,
                    limitations: availability.limitations
                });
            }
        }
    }

    // Impact assessment validation
    async validateImpactAssessment(decision, context, validation) {
        const impact = await this.assessDecisionImpact(decision, context);
        
        // High impact decisions need extra validation
        if (impact.level === 'HIGH' || impact.level === 'CRITICAL') {
            if (!decision.rollbackPlan) {
                validation.requirements.push({
                    type: 'ROLLBACK_PLAN_REQUIRED',
                    message: 'High impact decisions must include rollback plan',
                    suggestion: 'Provide detailed rollback plan'
                });
            }
            
            if (!decision.testing) {
                validation.requirements.push({
                    type: 'TESTING_PLAN_REQUIRED',
                    message: 'High impact decisions must include testing plan',
                    suggestion: 'Provide comprehensive testing strategy'
                });
            }
            
            if (!decision.monitoring) {
                validation.requirements.push({
                    type: 'MONITORING_REQUIRED',
                    message: 'High impact decisions must include monitoring plan',
                    suggestion: 'Specify monitoring and alerting strategy'
                });
            }
        }

        // Cascade impact check
        if (impact.cascadeRisk > 0.7) {
            validation.warnings.push({
                type: 'HIGH_CASCADE_RISK',
                message: 'Decision has high cascade impact risk',
                affectedServices: impact.affectedServices,
                suggestion: 'Consider phased implementation to reduce risk'
            });
        }
    }

    // Decision severity determination
    determineDecisionSeverity(decision) {
        const criticalTypes = ['DELETE_SERVICE', 'DROP_DATABASE', 'DEPLOY_PRODUCTION'];
        const highTypes = ['CREATE_SERVICE', 'MODIFY_ARCHITECTURE', 'SCALE_SERVICE'];
        const mediumTypes = ['ADD_PATTERN', 'UPDATE_SERVICE', 'MODIFY_CONFIG'];
        
        if (criticalTypes.includes(decision.type)) return 'critical';
        if (highTypes.includes(decision.type)) return 'high';
        if (mediumTypes.includes(decision.type)) return 'medium';
        return 'low';
    }

    // Get required fields for decision type
    getDecisionRequirements(type) {
        const requirements = {
            'CREATE_SERVICE': ['serviceName', 'patterns'],
            'ADD_PATTERN': ['targetService', 'patternId'],
            'DEPLOY_STACK': ['configuration'],
            'SCALE_SERVICE': ['serviceName', 'scaling'],
            'UPDATE_SERVICE': ['serviceName', 'updates']
        };
        
        return requirements[type] || [];
    }

    // Find similar previous decisions
    findSimilarDecisions(decision) {
        const similar = [];
        
        for (const [id, pastDecision] of this.decisionHistory.entries()) {
            if (pastDecision.type === decision.type) {
                const similarity = this.calculateDecisionSimilarity(decision, pastDecision);
                if (similarity > 0.6) {
                    similar.push({ ...pastDecision, id, similarity });
                }
            }
        }
        
        return similar.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
    }

    // Calculate decision consistency
    calculateDecisionConsistency(decision1, decision2) {
        let consistency = 0;
        let factors = 0;

        // Type consistency
        if (decision1.type === decision2.type) {
            consistency += 0.3;
        }
        factors += 0.3;

        // Pattern consistency
        if (decision1.patterns && decision2.patterns) {
            const patternOverlap = this.calculateArrayOverlap(decision1.patterns, decision2.patterns);
            consistency += patternOverlap * 0.4;
        }
        factors += 0.4;

        // Reasoning consistency
        if (decision1.reasoning && decision2.reasoning) {
            const reasoningConsistency = this.calculateTextSimilarity(decision1.reasoning, decision2.reasoning);
            consistency += reasoningConsistency * 0.3;
        }
        factors += 0.3;

        return factors > 0 ? consistency / factors : 0;
    }

    // Check convention violations
    async checkConventionViolations(decision, context) {
        const violations = [];
        
        // Naming convention checks
        if (decision.serviceName && !this.isValidServiceName(decision.serviceName)) {
            violations.push({
                type: 'NAMING_CONVENTION_VIOLATION',
                severity: 'MEDIUM',
                message: `Service name '${decision.serviceName}' violates naming conventions`,
                suggestion: 'Use kebab-case with descriptive name (e.g., user-service, product-catalog)'
            });
        }

        // Architecture convention checks
        if (decision.type === 'CREATE_SERVICE' && !this.followsArchitectureConventions(decision)) {
            violations.push({
                type: 'ARCHITECTURE_CONVENTION_VIOLATION',
                severity: 'HIGH',
                message: 'Service structure does not follow architecture conventions',
                suggestion: 'Follow microservice patterns and single responsibility principle'
            });
        }

        return violations;
    }

    // Generate decision signature for blacklist checking
    generateDecisionSignature(decision) {
        const key = [
            decision.type,
            decision.serviceName || '',
            (decision.patterns || []).sort().join(','),
            decision.category || ''
        ].join('|');
        
        return key;
    }

    // Detect problematic patterns
    detectProblematicPatterns(decision) {
        const problematic = [];
        
        // Check for anti-patterns
        if (decision.serviceName && decision.serviceName.includes('helper')) {
            problematic.push({
                issue: 'Helper services often indicate poor separation of concerns',
                alternative: 'Consider integrating functionality into existing services'
            });
        }

        if (decision.patterns && decision.patterns.some(p => p.includes('LEGACY'))) {
            problematic.push({
                issue: 'Legacy patterns may not be compatible with modern architecture',
                alternative: 'Use updated pattern equivalents'
            });
        }

        return problematic;
    }

    // Record decision for learning
    async recordDecision(decision, validation) {
        const record = {
            decision: decision,
            validation: validation,
            timestamp: Date.now(),
            outcome: null // Will be updated when outcome is known
        };
        
        const id = this.generateDecisionId();
        this.decisionHistory.set(id, record);
        
        // Keep only last 1000 decisions
        if (this.decisionHistory.size > 1000) {
            const oldestKey = this.decisionHistory.keys().next().value;
            this.decisionHistory.delete(oldestKey);
        }
        
        return id;
    }

    // Validation rule initialization
    initializeValidationRules() {
        console.log('🛡️ AI Decision Validator initialized');
    }

    // Utility methods
    generateDecisionId() {
        return `decision_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    isValidServiceName(name) {
        return /^[a-z][a-z0-9-]*[a-z0-9]$/.test(name) && name.length >= 3 && name.length <= 50;
    }

    followsArchitectureConventions(decision) {
        // Check if service follows single responsibility principle
        return decision.patterns && decision.patterns.length > 0 && decision.patterns.length <= 3;
    }

    calculateArrayOverlap(arr1, arr2) {
        const set1 = new Set(arr1);
        const set2 = new Set(arr2);
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        return union.size > 0 ? intersection.size / union.size : 0;
    }

    calculateTextSimilarity(text1, text2) {
        // Simple text similarity based on common words
        const words1 = text1.toLowerCase().split(/\s+/);
        const words2 = text2.toLowerCase().split(/\s+/);
        
        const set1 = new Set(words1);
        const set2 = new Set(words2);
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        return union.size > 0 ? intersection.size / union.size : 0;
    }

    // Update decision outcome for learning
    async updateDecisionOutcome(decisionId, outcome) {
        const record = this.decisionHistory.get(decisionId);
        if (record) {
            record.outcome = outcome;
            
            // If decision failed, add to blacklist if failure rate is high
            if (!outcome.success) {
                const signature = this.generateDecisionSignature(record.decision);
                const failures = this.getDecisionFailureRate(signature);
                
                if (failures > 0.7) { // 70% failure rate
                    this.blacklistedDecisions.add(signature);
                }
            }
        }
    }

    getDecisionFailureRate(signature) {
        let total = 0;
        let failures = 0;
        
        for (const record of this.decisionHistory.values()) {
            const recordSignature = this.generateDecisionSignature(record.decision);
            if (recordSignature === signature && record.outcome) {
                total++;
                if (!record.outcome.success) {
                    failures++;
                }
            }
        }
        
        return total > 0 ? failures / total : 0;
    }

    // Get validation statistics
    getValidationStats() {
        const stats = {
            totalValidations: this.decisionHistory.size,
            validationsByType: {},
            commonIssues: {},
            averageConfidence: 0,
            blacklistedCount: this.blacklistedDecisions.size
        };

        let totalConfidence = 0;
        for (const record of this.decisionHistory.values()) {
            const type = record.decision.type;
            stats.validationsByType[type] = (stats.validationsByType[type] || 0) + 1;
            
            totalConfidence += record.decision.confidence || 0;
            
            for (const issue of record.validation.issues) {
                stats.commonIssues[issue.type] = (stats.commonIssues[issue.type] || 0) + 1;
            }
        }
        
        stats.averageConfidence = this.decisionHistory.size > 0 ? 
            totalConfidence / this.decisionHistory.size : 0;

        return stats;
    }
}

module.exports = { AIDecisionValidator };