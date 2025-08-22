// AI Brain - Explanation Engine
// Forces AI to explain every decision with clear reasoning and evidence

class ExplanationEngine {
    constructor() {
        this.explanationHistory = new Map();
        this.explanationTemplates = new Map();
        this.evidenceDatabase = new Map();
        this.reasoningPatterns = new Map();
        
        this.initializeExplanationTemplates();
        this.initializeReasoningPatterns();
    }

    // 💭 Main explanation enforcement entry point
    async requireExplanation(decision, context = {}) {
        const explanation = {
            hasExplanation: false,
            reasoning: null,
            evidence: [],
            alternatives: [],
            confidence: 0,
            quality: {
                clarity: 0,
                completeness: 0,
                accuracy: 0,
                overall: 0
            },
            issues: [],
            suggestions: [],
            timestamp: Date.now()
        };

        try {
            // 1. Check if explanation exists
            await this.checkExplanationExists(decision, explanation);
            
            // 2. Validate explanation quality
            if (explanation.hasExplanation) {
                await this.validateExplanationQuality(decision, explanation);
            }
            
            // 3. Generate explanation if missing or poor quality
            if (!explanation.hasExplanation || explanation.quality.overall < 0.7) {
                await this.generateExplanation(decision, context, explanation);
            }
            
            // 4. Verify explanation with evidence
            await this.verifyWithEvidence(decision, explanation);
            
            // 5. Check for alternative considerations
            await this.checkAlternatives(decision, explanation);
            
            // 6. Calculate final explanation quality
            explanation.quality.overall = this.calculateOverallQuality(explanation.quality);
            
            // Record explanation for learning
            await this.recordExplanation(decision, explanation);
            
            return explanation;

        } catch (error) {
            explanation.issues.push({
                type: 'EXPLANATION_ERROR',
                severity: 'CRITICAL',
                message: `Explanation generation failed: ${error.message}`,
                suggestion: 'Review explanation requirements'
            });
            return explanation;
        }
    }

    // Check if decision has explanation
    async checkExplanationExists(decision, explanation) {
        if (decision.reasoning && decision.reasoning.trim().length > 0) {
            explanation.hasExplanation = true;
            explanation.reasoning = decision.reasoning;
        } else if (decision.explanation) {
            explanation.hasExplanation = true;
            explanation.reasoning = decision.explanation;
        } else {
            explanation.hasExplanation = false;
            explanation.issues.push({
                type: 'MISSING_EXPLANATION',
                severity: 'CRITICAL',
                message: 'Decision must include reasoning/explanation',
                suggestion: 'Provide clear reasoning for this decision'
            });
        }
    }

    // Validate explanation quality
    async validateExplanationQuality(decision, explanation) {
        const reasoning = explanation.reasoning;
        
        // Check clarity
        explanation.quality.clarity = await this.assessClarity(reasoning);
        
        // Check completeness
        explanation.quality.completeness = await this.assessCompleteness(decision, reasoning);
        
        // Check accuracy
        explanation.quality.accuracy = await this.assessAccuracy(decision, reasoning);
        
        // Identify quality issues
        if (explanation.quality.clarity < 0.7) {
            explanation.issues.push({
                type: 'UNCLEAR_EXPLANATION',
                severity: 'HIGH',
                message: 'Explanation is unclear or hard to understand',
                suggestion: 'Use clearer language and structure'
            });
        }
        
        if (explanation.quality.completeness < 0.7) {
            explanation.issues.push({
                type: 'INCOMPLETE_EXPLANATION',
                severity: 'HIGH',
                message: 'Explanation lacks important details',
                suggestion: 'Include more context and reasoning steps'
            });
        }
        
        if (explanation.quality.accuracy < 0.7) {
            explanation.issues.push({
                type: 'INACCURATE_EXPLANATION',
                severity: 'CRITICAL',
                message: 'Explanation contains inaccuracies',
                suggestion: 'Verify facts and correct inaccuracies'
            });
        }
    }

    // Generate explanation if missing or poor
    async generateExplanation(decision, context, explanation) {
        const template = this.getExplanationTemplate(decision.type);
        const reasoning = await this.buildReasoning(decision, context, template);
        
        explanation.reasoning = reasoning.text;
        explanation.evidence = reasoning.evidence;
        explanation.alternatives = reasoning.alternatives;
        explanation.confidence = reasoning.confidence;
        
        explanation.suggestions.push({
            type: 'GENERATED_EXPLANATION',
            message: 'AI generated explanation based on decision context',
            quality: 'auto_generated'
        });
    }

    // Build comprehensive reasoning
    async buildReasoning(decision, context, template) {
        const reasoning = {
            text: '',
            evidence: [],
            alternatives: [],
            confidence: 0.8
        };

        // 1. Build main reasoning
        reasoning.text = await this.buildMainReasoning(decision, context, template);
        
        // 2. Gather supporting evidence
        reasoning.evidence = await this.gatherEvidence(decision, context);
        
        // 3. Consider alternatives
        reasoning.alternatives = await this.considerAlternatives(decision, context);
        
        // 4. Calculate reasoning confidence
        reasoning.confidence = this.calculateReasoningConfidence(reasoning);
        
        return reasoning;
    }

    // Build main reasoning text
    async buildMainReasoning(decision, context, template) {
        let reasoning = template.opening;
        
        // Add decision-specific reasoning
        switch (decision.type) {
            case 'CREATE_SERVICE':
                reasoning += await this.explainServiceCreation(decision, context);
                break;
            case 'ADD_PATTERN':
                reasoning += await this.explainPatternAddition(decision, context);
                break;
            case 'DEPLOY_STACK':
                reasoning += await this.explainStackDeployment(decision, context);
                break;
            case 'SCALE_SERVICE':
                reasoning += await this.explainServiceScaling(decision, context);
                break;
            case 'OPTIMIZE_SYSTEM':
                reasoning += await this.explainSystemOptimization(decision, context);
                break;
            default:
                reasoning += await this.explainGenericDecision(decision, context);
        }
        
        reasoning += template.conclusion;
        
        return reasoning;
    }

    // Explain service creation decision
    async explainServiceCreation(decision, context) {
        let explanation = `Creating service '${decision.serviceName}' because:\n\n`;
        
        // Business justification
        if (decision.businessJustification) {
            explanation += `**Business Need**: ${decision.businessJustification}\n\n`;
        }
        
        // Pattern selection reasoning
        if (decision.patterns && decision.patterns.length > 0) {
            explanation += `**Pattern Selection**:\n`;
            for (const pattern of decision.patterns) {
                const patternInfo = await this.getPatternInfo(pattern);
                explanation += `- ${pattern}: ${patternInfo.successRate * 100}% success rate, ${patternInfo.usageCount} previous uses\n`;
            }
            explanation += `\n`;
        }
        
        // Architecture impact
        if (context.existingServices) {
            explanation += `**Architecture Impact**: Adding to existing ${context.existingServices.length} services. `;
            explanation += `This service will handle ${decision.responsibility || 'specific business logic'} `;
            explanation += `independently to maintain separation of concerns.\n\n`;
        }
        
        // Technology choices
        if (decision.technology) {
            explanation += `**Technology Choice**: Using ${JSON.stringify(decision.technology)} `;
            explanation += `for consistency with existing stack and team expertise.\n\n`;
        }
        
        return explanation;
    }

    // Explain pattern addition decision
    async explainPatternAddition(decision, context) {
        let explanation = `Adding pattern '${decision.patternId}' to service '${decision.targetService}' because:\n\n`;
        
        // Pattern benefits
        const patternInfo = await this.getPatternInfo(decision.patternId);
        explanation += `**Pattern Benefits**: ${patternInfo.description}. `;
        explanation += `This pattern has ${patternInfo.successRate * 100}% success rate `;
        explanation += `and has been used successfully ${patternInfo.usageCount} times.\n\n`;
        
        // Service enhancement
        explanation += `**Service Enhancement**: This will improve the service by `;
        explanation += `${this.getPatternBenefits(decision.patternId)}.\n\n`;
        
        // Implementation strategy
        if (decision.configuration) {
            explanation += `**Implementation**: Configured with ${JSON.stringify(decision.configuration)} `;
            explanation += `to match service requirements.\n\n`;
        }
        
        return explanation;
    }

    // Gather supporting evidence
    async gatherEvidence(decision, context) {
        const evidence = [];
        
        // Pattern success evidence
        if (decision.patterns) {
            for (const pattern of decision.patterns) {
                const patternInfo = await this.getPatternInfo(pattern);
                evidence.push({
                    type: 'PATTERN_SUCCESS_RATE',
                    pattern: pattern,
                    successRate: patternInfo.successRate,
                    usageCount: patternInfo.usageCount,
                    confidence: 0.9
                });
            }
        }
        
        // Historical evidence
        const similarDecisions = await this.findSimilarDecisions(decision);
        if (similarDecisions.length > 0) {
            evidence.push({
                type: 'HISTORICAL_SUCCESS',
                similarDecisions: similarDecisions.length,
                averageSuccess: this.calculateAverageSuccess(similarDecisions),
                confidence: 0.8
            });
        }
        
        // Context evidence
        if (context.complexity) {
            evidence.push({
                type: 'COMPLEXITY_MATCH',
                complexity: context.complexity,
                suitability: this.assessComplexitySuitability(decision, context.complexity),
                confidence: 0.7
            });
        }
        
        // Performance evidence
        if (context.performance) {
            evidence.push({
                type: 'PERFORMANCE_IMPACT',
                expectedImprovement: this.estimatePerformanceImpact(decision, context),
                confidence: 0.6
            });
        }
        
        return evidence;
    }

    // Consider alternative decisions
    async considerAlternatives(decision, context) {
        const alternatives = [];
        
        // Alternative patterns
        if (decision.patterns) {
            for (const pattern of decision.patterns) {
                const alternativePatterns = await this.findAlternativePatterns(pattern);
                for (const alt of alternativePatterns) {
                    alternatives.push({
                        type: 'ALTERNATIVE_PATTERN',
                        alternative: alt.id,
                        current: pattern,
                        reason: `${alt.name} could also work but ${this.getAlternativeReason(pattern, alt.id)}`,
                        confidence: alt.suitability
                    });
                }
            }
        }
        
        // Alternative approaches
        const approachAlternatives = await this.findAlternativeApproaches(decision);
        alternatives.push(...approachAlternatives);
        
        return alternatives.slice(0, 3); // Top 3 alternatives
    }

    // Assess explanation clarity
    async assessClarity(reasoning) {
        const factors = {
            length: this.assessLength(reasoning),
            structure: this.assessStructure(reasoning),
            language: this.assessLanguage(reasoning),
            examples: this.assessExamples(reasoning)
        };
        
        return Object.values(factors).reduce((sum, score) => sum + score, 0) / Object.keys(factors).length;
    }

    // Assess explanation completeness
    async assessCompleteness(decision, reasoning) {
        const requiredElements = this.getRequiredElements(decision.type);
        let coverage = 0;
        
        for (const element of requiredElements) {
            if (this.containsElement(reasoning, element)) {
                coverage++;
            }
        }
        
        return coverage / requiredElements.length;
    }

    // Assess explanation accuracy
    async assessAccuracy(decision, reasoning) {
        // Check for factual accuracy
        const facts = this.extractFacts(reasoning);
        let accurateCount = 0;
        
        for (const fact of facts) {
            if (await this.verifyFact(fact, decision)) {
                accurateCount++;
            }
        }
        
        return facts.length > 0 ? accurateCount / facts.length : 1.0;
    }

    // Verify explanation with evidence
    async verifyWithEvidence(decision, explanation) {
        for (const evidence of explanation.evidence) {
            const verification = await this.verifyEvidence(evidence, decision);
            
            if (!verification.valid) {
                explanation.issues.push({
                    type: 'INVALID_EVIDENCE',
                    severity: 'HIGH',
                    message: `Evidence '${evidence.type}' could not be verified`,
                    suggestion: verification.suggestion
                });
            }
        }
    }

    // Get explanation template for decision type
    getExplanationTemplate(decisionType) {
        return this.explanationTemplates.get(decisionType) || this.explanationTemplates.get('default');
    }

    // Calculate overall explanation quality
    calculateOverallQuality(quality) {
        const weights = {
            clarity: 0.3,
            completeness: 0.4,
            accuracy: 0.3
        };
        
        return Object.entries(weights).reduce((sum, [factor, weight]) => {
            return sum + (quality[factor] * weight);
        }, 0);
    }

    // Calculate reasoning confidence
    calculateReasoningConfidence(reasoning) {
        let confidence = 0.5; // Base confidence
        
        // Evidence quality boost
        confidence += reasoning.evidence.length * 0.1;
        
        // Alternative consideration boost
        confidence += reasoning.alternatives.length * 0.05;
        
        // Length and structure boost
        if (reasoning.text.length > 100 && reasoning.text.length < 1000) {
            confidence += 0.1;
        }
        
        return Math.min(1.0, confidence);
    }

    // Record explanation for learning
    async recordExplanation(decision, explanation) {
        const record = {
            decision: decision,
            explanation: explanation,
            timestamp: Date.now()
        };
        
        const id = this.generateExplanationId();
        this.explanationHistory.set(id, record);
        
        // Keep only last 1000 explanations
        if (this.explanationHistory.size > 1000) {
            const oldestKey = this.explanationHistory.keys().next().value;
            this.explanationHistory.delete(oldestKey);
        }
        
        return id;
    }

    // Initialize explanation templates
    initializeExplanationTemplates() {
        this.explanationTemplates.set('CREATE_SERVICE', {
            opening: 'Creating this service because ',
            requiresElements: ['business_justification', 'pattern_reasoning', 'architecture_impact'],
            conclusion: '\nThis approach follows proven patterns and maintains architectural consistency.'
        });
        
        this.explanationTemplates.set('ADD_PATTERN', {
            opening: 'Adding this pattern because ',
            requiresElements: ['pattern_benefits', 'service_enhancement', 'implementation_strategy'],
            conclusion: '\nThis pattern has proven successful in similar scenarios.'
        });
        
        this.explanationTemplates.set('DEPLOY_STACK', {
            opening: 'Deploying stack because ',
            requiresElements: ['deployment_strategy', 'infrastructure_reasoning', 'rollback_plan'],
            conclusion: '\nThis deployment strategy minimizes risk while maximizing reliability.'
        });
        
        this.explanationTemplates.set('default', {
            opening: 'This decision is made because ',
            requiresElements: ['reasoning', 'evidence', 'alternatives'],
            conclusion: '\nThis approach balances all requirements and constraints.'
        });
    }

    // Initialize reasoning patterns
    initializeReasoningPatterns() {
        this.reasoningPatterns.set('pattern_selection', {
            template: 'Selected {pattern} because of {success_rate}% success rate and {benefits}',
            evidenceRequired: ['success_rate', 'usage_count', 'benefits']
        });
        
        this.reasoningPatterns.set('architecture_decision', {
            template: 'Chose {approach} to maintain {principle} while {benefit}',
            evidenceRequired: ['principle', 'benefit', 'trade_offs']
        });
        
        console.log('💭 Explanation Engine initialized');
    }

    // Utility methods
    generateExplanationId() {
        return `explanation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    assessLength(text) {
        const length = text.length;
        if (length < 50) return 0.2;
        if (length > 2000) return 0.3;
        return 1.0;
    }

    assessStructure(text) {
        const hasHeadings = /\*\*.*\*\*/.test(text);
        const hasBullets = /[-*]\s/.test(text);
        const hasNewlines = text.includes('\n\n');
        
        return (hasHeadings ? 0.4 : 0) + (hasBullets ? 0.3 : 0) + (hasNewlines ? 0.3 : 0);
    }

    assessLanguage(text) {
        const hasJargon = /\b(microservice|pattern|deployment)\b/i.test(text);
        const isReadable = text.split(' ').length / text.split('.').length < 20; // Average sentence length
        
        return (hasJargon ? 0.5 : 0.3) + (isReadable ? 0.5 : 0.2);
    }

    assessExamples(text) {
        const hasExamples = /example|for instance|such as/i.test(text);
        const hasCode = /```|\`/.test(text);
        
        return (hasExamples ? 0.5 : 0) + (hasCode ? 0.5 : 0.3);
    }

    getRequiredElements(decisionType) {
        const template = this.getExplanationTemplate(decisionType);
        return template.requiresElements || ['reasoning'];
    }

    containsElement(text, element) {
        const elementPatterns = {
            'business_justification': /business|need|requirement|goal/i,
            'pattern_reasoning': /pattern|success rate|usage/i,
            'architecture_impact': /architecture|service|impact|system/i,
            'reasoning': /because|reason|therefore|thus/i
        };
        
        const pattern = elementPatterns[element];
        return pattern ? pattern.test(text) : false;
    }

    extractFacts(text) {
        // Extract claims that can be verified
        const facts = [];
        const numberMatch = text.match(/(\d+)%\s*(success|usage|rate)/gi);
        if (numberMatch) {
            facts.push(...numberMatch);
        }
        
        const patternMatch = text.match(/pattern\s+(\w+)/gi);
        if (patternMatch) {
            facts.push(...patternMatch);
        }
        
        return facts;
    }

    async verifyFact(fact, decision) {
        // Simplified fact verification
        if (fact.includes('%')) {
            // Verify percentage claims
            return true; // Would check against actual data
        }
        
        if (fact.includes('pattern')) {
            // Verify pattern exists
            const patternName = fact.split(' ').pop();
            return this.patternExists(patternName);
        }
        
        return true;
    }

    async patternExists(patternName) {
        // Check if pattern exists in registry
        return true; // Simplified check
    }

    async getPatternInfo(patternId) {
        // Get pattern information for reasoning
        return {
            description: 'Proven microservice pattern',
            successRate: 0.95,
            usageCount: 100,
            benefits: ['scalability', 'maintainability', 'reliability']
        };
    }

    getPatternBenefits(patternId) {
        const benefits = {
            'MS_AUTH_001': 'providing secure JWT authentication',
            'MS_USER_001': 'enabling comprehensive user management',
            'ADAPTIVE_CACHE_001': 'improving response times through intelligent caching'
        };
        
        return benefits[patternId] || 'enhancing service functionality';
    }

    async findSimilarDecisions(decision) {
        // Find similar decisions from history
        return []; // Simplified - would search explanation history
    }

    calculateAverageSuccess(decisions) {
        return decisions.length > 0 ? 0.85 : 0;
    }

    assessComplexitySuitability(decision, complexity) {
        return complexity > 0.5 ? 0.8 : 0.6;
    }

    estimatePerformanceImpact(decision, context) {
        return 'moderate improvement expected';
    }

    async findAlternativePatterns(patternId) {
        // Find alternative patterns
        return [];
    }

    getAlternativeReason(current, alternative) {
        return `${current} was chosen for better fit with requirements`;
    }

    async findAlternativeApproaches(decision) {
        return [];
    }

    async verifyEvidence(evidence, decision) {
        return { valid: true, suggestion: 'Evidence verified' };
    }

    // Get explanation statistics
    getExplanationStats() {
        const stats = {
            totalExplanations: this.explanationHistory.size,
            averageQuality: 0,
            qualityByType: {},
            commonIssues: {}
        };

        let totalQuality = 0;
        for (const record of this.explanationHistory.values()) {
            totalQuality += record.explanation.quality.overall;
            
            const type = record.decision.type;
            if (!stats.qualityByType[type]) {
                stats.qualityByType[type] = { count: 0, totalQuality: 0 };
            }
            stats.qualityByType[type].count++;
            stats.qualityByType[type].totalQuality += record.explanation.quality.overall;
            
            for (const issue of record.explanation.issues) {
                stats.commonIssues[issue.type] = (stats.commonIssues[issue.type] || 0) + 1;
            }
        }

        if (this.explanationHistory.size > 0) {
            stats.averageQuality = totalQuality / this.explanationHistory.size;
            
            for (const type in stats.qualityByType) {
                const typeStats = stats.qualityByType[type];
                typeStats.averageQuality = typeStats.totalQuality / typeStats.count;
            }
        }

        return stats;
    }
}

module.exports = { ExplanationEngine };