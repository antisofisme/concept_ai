/**
 * =====================================================================================
 * requirements-clarity-enforcer.js - Requirements Clarity Enforcement System
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Ensure user requirements are clear and unambiguous before AI execution
 * Technical: Score request clarity, detect vague terms, force clarification
 * Domain: Universal requirements analysis and clarification
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: REQUIREMENTS_CLARITY_001, AMBIGUITY_DETECTION_001, USER_CLARIFICATION_001
 * 
 * 🔍 CLARITY FEATURES:
 * - Request clarity scoring (0.1-1.0)
 * - Ambiguous term detection and flagging
 * - Automatic clarifying question generation
 * - Requirements completeness validation
 * - Context gathering and enrichment
 * 
 * =====================================================================================
 */

class RequirementsClarityEnforcer {
    constructor() {
        this.clarityThresholds = {
            EXCELLENT: 0.9,     // Very clear requirements
            GOOD: 0.75,         // Clear enough to proceed
            FAIR: 0.6,          // Some clarification needed
            POOR: 0.45,         // Significant clarification needed
            CRITICAL: 0.3       // Cannot proceed without clarification
        };
        
        this.ambiguousTerms = {
            // Quality descriptors without specifics
            quality: [
                /\b(nice|good|better|best|great|awesome|cool|amazing)\b/gi,
                /\b(bad|poor|terrible|awful|horrible)\b/gi,
                /\b(simple|easy|quick|fast|slow|complex|difficult|hard)\b/gi,
                /\b(small|large|big|huge|tiny|massive)\b/gi,
                /\b(modern|old|new|latest|updated|fresh)\b/gi
            ],
            
            // Vague quantity terms
            quantity: [
                /\b(some|few|several|many|lots|bunch|plenty)\b/gi,
                /\b(more|less|enough|sufficient|adequate)\b/gi,
                /\b(most|all|every|each|any|some)\b/gi
            ],
            
            // Temporal ambiguity
            temporal: [
                /\b(soon|quickly|fast|slow|eventually|sometime|later)\b/gi,
                /\b(now|immediately|asap|urgent|priority)\b/gi,
                /\b(before|after|during|while)\b(?!\s+\w+\s+(am|pm|o'clock|\d))/gi
            ],
            
            // Functional vagueness
            functional: [
                /\b(handle|manage|process|deal with|take care of|work with)\b/gi,
                /\b(thing|stuff|item|element|component|part)\b/gi,
                /\b(feature|functionality|capability|option|setting)\b/gi,
                /\b(user|people|person|someone|anybody|everyone)\b(?!\s+(interface|experience|story|requirement))/gi
            ],
            
            // Technical vagueness
            technical: [
                /\b(system|platform|framework|library|tool|service)\b(?!\s+(architecture|design|specific name))/gi,
                /\b(database|storage|cache|queue|server|client)\b(?!\s+(type|technology|specific name))/gi,
                /\b(api|endpoint|interface|integration|connection)\b(?!\s+(specification|documentation|details))/gi
            ],
            
            // Business vagueness
            business: [
                /\b(business|company|organization|enterprise)\b(?!\s+(logic|rules|requirements|specific name))/gi,
                /\b(customer|client|user|stakeholder)\b(?!\s+(requirements|feedback|specific role))/gi,
                /\b(project|application|software|solution)\b(?!\s+(requirements|specifications|details))/gi
            ]
        };
        
        this.clarityIndicators = {
            // Positive indicators (increase clarity score)
            positive: [
                // Specific numbers and measurements
                /\b\d+\s*(users?|items?|records?|files?|requests?|seconds?|minutes?|hours?|days?|months?|years?|MB|GB|TB|%)\b/gi,
                
                // Specific technologies mentioned
                /\b(React|Vue|Angular|Node\.?js|Express|MongoDB|PostgreSQL|MySQL|Redis|Docker|AWS|GCP|Azure)\b/gi,
                
                // Specific formats and standards
                /\b(JSON|XML|CSV|PDF|REST|GraphQL|SOAP|HTTP|HTTPS|JWT|OAuth)\b/gi,
                
                // Concrete actions and outcomes
                /\b(create|read|update|delete|insert|select|calculate|validate|authenticate|authorize)\b/gi,
                
                // Specific business domains
                /\b(e-?commerce|inventory|CRM|ERP|blog|forum|chat|messaging|payment|booking|reservation)\b/gi,
                
                // Measurable criteria
                /\b(must|shall|will|should|require|need|expect|goal|target|threshold|limit|maximum|minimum)\b/gi
            ],
            
            // Negative indicators (decrease clarity score)
            negative: [
                // Uncertainty expressions
                /\b(maybe|perhaps|possibly|probably|might|could|would|should)\b/gi,
                
                // Comparison without reference
                /\b(better|worse|faster|slower|easier|harder|more|less)\b(?!\s+than\s+\w+)/gi,
                
                // Open-ended questions in requirements
                /\b(how|what|where|when|why|which)\b.*\?/gi,
                
                // Conditional or uncertain language
                /\b(if possible|if needed|as needed|when possible|somehow|whatever)\b/gi
            ]
        };
        
        this.contextQuestions = {
            // Domain and scope questions
            domain: [
                "What type of application are you building? (e.g., e-commerce, blog, CRM, inventory management)",
                "Who are the primary users of this application?",
                "What is the main business goal or problem this application should solve?"
            ],
            
            // Technical specification questions
            technical: [
                "What technology stack do you prefer? (e.g., Node.js/Express, React, MongoDB)",
                "Do you have any specific performance requirements? (e.g., response time, concurrent users)",
                "Are there any third-party integrations required? (e.g., payment gateways, APIs, services)"
            ],
            
            // Functional requirements questions
            functional: [
                "What are the main features/functionalities you need?",
                "What user roles and permissions should the system support?",
                "What data needs to be stored and managed?"
            ],
            
            // Non-functional requirements questions
            nonFunctional: [
                "What are your scalability requirements?",
                "Do you have specific security requirements?",
                "What deployment environment will you use? (e.g., cloud, on-premise, containers)"
            ],
            
            // Constraints and preferences questions
            constraints: [
                "Do you have any budget or timeline constraints?",
                "Are there any existing systems this needs to integrate with?",
                "Do you have preferences for coding patterns or architectural styles?"
            ]
        };
        
        this.requirementCategories = [
            'functional',      // What the system should do
            'nonFunctional',   // How the system should perform
            'technical',       // Technology and architecture choices
            'business',        // Business rules and logic
            'user',           // User experience and interface
            'data',           // Data structure and management
            'integration',    // External system connections
            'security',       // Security and compliance
            'performance',    // Speed and scalability
            'deployment'      // Hosting and infrastructure
        ];
    }
    
    /**
     * Score request clarity (0.1 to 1.0)
     */
    async scoreRequestClarity(request, context = {}) {
        try {
            const analysis = {
                score: 0.5,                    // Start with neutral score
                level: 'FAIR',
                details: {
                    positiveIndicators: [],
                    negativeIndicators: [],
                    ambiguousTerms: [],
                    missingCategories: [],
                    wordCount: 0,
                    specificityScore: 0,
                    completenessScore: 0
                },
                recommendations: [],
                clarificationNeeded: true
            };
            
            if (typeof request !== 'string' || request.trim().length === 0) {
                return {
                    score: 0.1,
                    level: 'CRITICAL',
                    details: { ...analysis.details },
                    recommendations: ['Please provide a clear description of what you need'],
                    clarificationNeeded: true,
                    error: 'Empty or invalid request'
                };
            }
            
            const requestText = request.trim();
            analysis.details.wordCount = requestText.split(/\s+/).length;
            
            // 1. Analyze positive clarity indicators
            let positiveScore = 0;
            for (const pattern of this.clarityIndicators.positive) {
                const matches = requestText.match(pattern) || [];
                if (matches.length > 0) {
                    analysis.details.positiveIndicators.push({
                        pattern: pattern.source,
                        matches: matches,
                        weight: this.getPatternWeight(pattern)
                    });
                    positiveScore += matches.length * this.getPatternWeight(pattern);
                }
            }
            
            // 2. Analyze negative clarity indicators
            let negativeScore = 0;
            for (const pattern of this.clarityIndicators.negative) {
                const matches = requestText.match(pattern) || [];
                if (matches.length > 0) {
                    analysis.details.negativeIndicators.push({
                        pattern: pattern.source,
                        matches: matches,
                        weight: this.getPatternWeight(pattern)
                    });
                    negativeScore += matches.length * this.getPatternWeight(pattern);
                }
            }
            
            // 3. Detect ambiguous terms
            const ambiguousTerms = await this.detectAmbiguousTerms(requestText);
            analysis.details.ambiguousTerms = ambiguousTerms.detected;
            
            // 4. Assess requirement completeness
            const completeness = this.assessRequirementCompleteness(requestText, context);
            analysis.details.missingCategories = completeness.missingCategories;
            analysis.details.completenessScore = completeness.score;
            
            // 5. Calculate specificity score
            analysis.details.specificityScore = this.calculateSpecificityScore(requestText);
            
            // 6. Calculate final clarity score
            let baseScore = 0.5;
            
            // Word count factor (too short or too long reduces clarity)
            const wordCountFactor = this.calculateWordCountFactor(analysis.details.wordCount);
            
            // Positive indicators boost
            const positiveBoost = Math.min(0.3, positiveScore * 0.05);
            
            // Negative indicators penalty
            const negativePenalty = Math.min(0.3, negativeScore * 0.08);
            
            // Ambiguity penalty
            const ambiguityPenalty = Math.min(0.25, ambiguousTerms.score * 0.1);
            
            // Completeness bonus
            const completenessBonus = completeness.score * 0.2;
            
            // Specificity bonus
            const specificityBonus = analysis.details.specificityScore * 0.15;
            
            analysis.score = Math.max(0.1, Math.min(1.0, 
                baseScore + 
                wordCountFactor + 
                positiveBoost - 
                negativePenalty - 
                ambiguityPenalty + 
                completenessBonus + 
                specificityBonus
            ));
            
            // 7. Determine clarity level
            if (analysis.score >= this.clarityThresholds.EXCELLENT) {
                analysis.level = 'EXCELLENT';
                analysis.clarificationNeeded = false;
            } else if (analysis.score >= this.clarityThresholds.GOOD) {
                analysis.level = 'GOOD';
                analysis.clarificationNeeded = false;
            } else if (analysis.score >= this.clarityThresholds.FAIR) {
                analysis.level = 'FAIR';
                analysis.clarificationNeeded = true;
            } else if (analysis.score >= this.clarityThresholds.POOR) {
                analysis.level = 'POOR';
                analysis.clarificationNeeded = true;
            } else {
                analysis.level = 'CRITICAL';
                analysis.clarificationNeeded = true;
            }
            
            // 8. Generate recommendations
            analysis.recommendations = this.generateClarityRecommendations(analysis, ambiguousTerms, completeness);
            
            return analysis;
            
        } catch (error) {
            return {
                score: 0.1,
                level: 'CRITICAL',
                error: `Clarity analysis failed: ${error.message}`,
                recommendations: ['Manual review required'],
                clarificationNeeded: true
            };
        }
    }
    
    /**
     * Detect ambiguous terms in request
     */
    async detectAmbiguousTerms(requestText) {
        const detected = [];
        let totalAmbiguityScore = 0;
        
        try {
            for (const [category, patterns] of Object.entries(this.ambiguousTerms)) {
                for (const pattern of patterns) {
                    const matches = requestText.match(pattern) || [];
                    if (matches.length > 0) {
                        const uniqueMatches = [...new Set(matches.map(m => m.toLowerCase()))];
                        detected.push({
                            category: category,
                            terms: uniqueMatches,
                            count: matches.length,
                            severity: this.getAmbiguityWeight(category),
                            suggestions: this.getSuggestionsForCategory(category, uniqueMatches)
                        });
                        totalAmbiguityScore += matches.length * this.getAmbiguityWeight(category);
                    }
                }
            }
            
            return {
                detected: detected,
                score: totalAmbiguityScore,
                level: totalAmbiguityScore > 10 ? 'HIGH' : totalAmbiguityScore > 5 ? 'MEDIUM' : 'LOW'
            };
            
        } catch (error) {
            return {
                detected: [],
                score: 0,
                level: 'UNKNOWN',
                error: error.message
            };
        }
    }
    
    /**
     * Force AI clarification before proceeding
     */
    async forceAIClarification(request, clarityAnalysis, context = {}) {
        try {
            // If clarity is good enough, allow AI to proceed
            if (!clarityAnalysis.clarificationNeeded) {
                return {
                    shouldProceed: true,
                    message: 'Requirements are clear enough to proceed',
                    clarityLevel: clarityAnalysis.level,
                    score: clarityAnalysis.score
                };
            }
            
            // Generate clarifying questions
            const questions = await this.generateClarifyingQuestions(request, clarityAnalysis, context);
            
            return {
                shouldProceed: false,
                message: 'Requirements need clarification before AI can proceed safely',
                clarityLevel: clarityAnalysis.level,
                score: clarityAnalysis.score,
                requiredClarifications: questions,
                recommendations: clarityAnalysis.recommendations,
                ambiguousTerms: clarityAnalysis.details.ambiguousTerms,
                missingInformation: clarityAnalysis.details.missingCategories
            };
            
        } catch (error) {
            return {
                shouldProceed: false,
                message: 'Unable to assess requirement clarity',
                error: error.message,
                recommendations: ['Manual review and clarification required']
            };
        }
    }
    
    /**
     * Generate clarifying questions based on analysis
     */
    async generateClarifyingQuestions(request, clarityAnalysis, context = {}) {
        const questions = [];
        
        try {
            // Questions based on ambiguous terms
            for (const ambiguousTerm of clarityAnalysis.details.ambiguousTerms) {
                questions.push({
                    category: 'AMBIGUITY_CLARIFICATION',
                    priority: 'HIGH',
                    question: `You mentioned "${ambiguousTerm.terms.join(', ')}" - could you be more specific?`,
                    suggestions: ambiguousTerm.suggestions,
                    examples: this.getExamplesForCategory(ambiguousTerm.category)
                });
            }
            
            // Questions based on missing requirement categories
            for (const missingCategory of clarityAnalysis.details.missingCategories) {
                const categoryQuestions = this.contextQuestions[missingCategory] || [];
                for (const question of categoryQuestions) {
                    questions.push({
                        category: 'MISSING_INFORMATION',
                        priority: 'MEDIUM',
                        question: question,
                        requirementType: missingCategory
                    });
                }
            }
            
            // Domain-specific questions if domain is unclear
            if (!this.detectDomain(request)) {
                questions.push({
                    category: 'DOMAIN_CLARIFICATION',
                    priority: 'HIGH',
                    question: 'What type of application or system are you trying to build?',
                    examples: [
                        'E-commerce website with product catalog and shopping cart',
                        'Blog system with content management and user comments',
                        'Inventory management system for tracking products',
                        'CRM system for managing customer relationships'
                    ]
                });
            }
            
            // Technology stack questions if technology is unclear
            if (!this.detectTechnologyPreferences(request)) {
                questions.push({
                    category: 'TECHNOLOGY_CLARIFICATION',
                    priority: 'MEDIUM',
                    question: 'Do you have any technology preferences or constraints?',
                    examples: [
                        'Node.js with Express framework',
                        'React for frontend, MongoDB for database',
                        'Must work with existing PHP/MySQL system',
                        'Need to deploy on AWS cloud services'
                    ]
                });
            }
            
            // Scale and performance questions
            if (!this.detectScaleRequirements(request)) {
                questions.push({
                    category: 'SCALE_CLARIFICATION',
                    priority: 'LOW',
                    question: 'What scale do you expect for this application?',
                    examples: [
                        'Small team project (< 100 users)',
                        'Medium business application (100-1000 users)',
                        'Large scale application (1000+ concurrent users)',
                        'Just a prototype or proof of concept'
                    ]
                });
            }
            
            // Prioritize questions by importance
            questions.sort((a, b) => {
                const priorityOrder = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            });
            
            // Limit to most important questions (max 5)
            return questions.slice(0, 5);
            
        } catch (error) {
            return [{
                category: 'ERROR',
                priority: 'HIGH',
                question: 'Could you please provide more details about your requirements?',
                error: error.message
            }];
        }
    }
    
    /**
     * Assess completeness of requirements across categories
     */
    assessRequirementCompleteness(request, context = {}) {
        const completeness = {
            score: 0,
            coveredCategories: [],
            missingCategories: [],
            analysis: {}
        };
        
        const categoryPatterns = {
            functional: [/\b(feature|function|capability|requirement|user story|use case|workflow)\b/gi, /\b(create|read|update|delete|manage|process|handle)\b/gi],
            nonFunctional: [/\b(performance|scalability|security|reliability|availability|usability)\b/gi, /\b(response time|throughput|concurrent|load|stress)\b/gi],
            technical: [/\b(technology|framework|library|database|server|client|architecture|stack)\b/gi],
            business: [/\b(business|rule|logic|process|workflow|approval|validation)\b/gi],
            user: [/\b(user|interface|experience|UI|UX|screen|page|form|button)\b/gi],
            data: [/\b(data|database|storage|model|entity|field|table|collection)\b/gi],
            integration: [/\b(API|service|integration|third.?party|external|webhook|connector)\b/gi],
            security: [/\b(security|authentication|authorization|permission|role|access|encrypt)\b/gi],
            performance: [/\b(performance|speed|fast|slow|optimization|cache|load|scale)\b/gi],
            deployment: [/\b(deploy|hosting|server|cloud|infrastructure|container|docker|aws|gcp|azure)\b/gi]
        };
        
        for (const [category, patterns] of Object.entries(categoryPatterns)) {
            let categoryScore = 0;
            for (const pattern of patterns) {
                const matches = request.match(pattern) || [];
                categoryScore += matches.length;
            }
            
            if (categoryScore > 0) {
                completeness.coveredCategories.push(category);
                completeness.analysis[category] = categoryScore;
            } else {
                completeness.missingCategories.push(category);
            }
        }
        
        completeness.score = completeness.coveredCategories.length / this.requirementCategories.length;
        
        return completeness;
    }
    
    /**
     * Calculate specificity score based on concrete details
     */
    calculateSpecificityScore(request) {
        let specificityScore = 0;
        
        // Numbers and measurements increase specificity
        const numberMatches = request.match(/\b\d+(\.\d+)?\s*(users?|items?|MB|GB|seconds?|minutes?|%)\b/gi) || [];
        specificityScore += numberMatches.length * 0.1;
        
        // Specific technology mentions
        const techMatches = request.match(/\b(React|Vue|Angular|Node\.?js|Express|MongoDB|PostgreSQL|MySQL|Redis|Docker|AWS)\b/gi) || [];
        specificityScore += techMatches.length * 0.08;
        
        // Concrete actions
        const actionMatches = request.match(/\b(create|read|update|delete|authenticate|validate|calculate|process)\b/gi) || [];
        specificityScore += actionMatches.length * 0.05;
        
        // Specific formats and standards
        const formatMatches = request.match(/\b(JSON|XML|REST|GraphQL|HTTP|JWT|OAuth|PDF|CSV)\b/gi) || [];
        specificityScore += formatMatches.length * 0.06;
        
        return Math.min(1.0, specificityScore);
    }
    
    /**
     * Calculate word count factor for clarity
     */
    calculateWordCountFactor(wordCount) {
        if (wordCount < 5) return -0.2;      // Too short
        if (wordCount < 15) return -0.1;     // Very brief
        if (wordCount < 30) return 0.1;      // Good length
        if (wordCount < 100) return 0.2;     // Detailed
        if (wordCount < 200) return 0.1;     // Very detailed
        return -0.1;                         // Too verbose
    }
    
    // Helper methods for pattern weights and suggestions
    getPatternWeight(pattern) {
        const sourcePattern = pattern.source || pattern.toString();
        if (sourcePattern.includes('\\d+')) return 0.15;        // Numbers are highly specific
        if (sourcePattern.includes('create|read|update|delete')) return 0.1;  // CRUD operations
        if (sourcePattern.includes('must|shall|will|require')) return 0.08;   // Requirements keywords
        return 0.05; // Default weight
    }
    
    getAmbiguityWeight(category) {
        const weights = {
            quality: 0.8,      // Quality terms are very ambiguous
            quantity: 0.6,     // Quantity terms are moderately ambiguous
            temporal: 0.7,     // Time terms are quite ambiguous
            functional: 0.5,   // Functional terms are somewhat ambiguous
            technical: 0.4,    // Technical terms are less ambiguous
            business: 0.3      // Business terms are least ambiguous
        };
        return weights[category] || 0.5;
    }
    
    getSuggestionsForCategory(category, terms) {
        const suggestions = {
            quality: ['Specify measurable criteria (e.g., "response time under 200ms" instead of "fast")', 'Define quality metrics and acceptance criteria'],
            quantity: ['Provide specific numbers (e.g., "support 1000 concurrent users" instead of "many users")', 'Define minimum and maximum limits'],
            temporal: ['Specify exact timeframes (e.g., "within 2 seconds" instead of "quickly")', 'Define deadlines and milestones'],
            functional: ['Describe specific actions and outcomes', 'Use concrete verbs and nouns'],
            technical: ['Specify exact technologies, versions, and configurations', 'Define technical requirements clearly'],
            business: ['Define business rules and logic explicitly', 'Specify business constraints and requirements']
        };
        return suggestions[category] || ['Be more specific and provide concrete details'];
    }
    
    getExamplesForCategory(category) {
        const examples = {
            quality: ['Response time under 200ms', 'Support 99.9% uptime', 'Handle 1000 concurrent users'],
            quantity: ['Maximum 100 items per page', 'Support up to 10,000 products', 'Process 500 transactions per minute'],
            temporal: ['Complete within 30 seconds', 'Real-time updates (under 100ms)', 'Daily backup at 2 AM'],
            functional: ['User can create, edit, and delete blog posts', 'System validates email format', 'Generate PDF reports'],
            technical: ['Node.js 18+, Express 4.x, MongoDB 6.0', 'Deploy on AWS EC2', 'Use JWT for authentication'],
            business: ['Only admin users can delete posts', 'Orders over $100 get free shipping', 'Inventory updates in real-time']
        };
        return examples[category] || ['Provide specific, measurable details'];
    }
    
    detectDomain(request) {
        const domainPatterns = [
            /\b(e-?commerce|shopping|store|retail|marketplace)\b/gi,
            /\b(blog|cms|content|article|post|publishing)\b/gi,
            /\b(inventory|stock|warehouse|supply|logistics)\b/gi,
            /\b(crm|customer|sales|lead|contact)\b/gi,
            /\b(booking|reservation|appointment|scheduling)\b/gi,
            /\b(forum|community|discussion|chat|messaging)\b/gi,
            /\b(finance|accounting|payment|billing|invoice)\b/gi,
            /\b(education|learning|course|training|school)\b/gi
        ];
        
        return domainPatterns.some(pattern => pattern.test(request));
    }
    
    detectTechnologyPreferences(request) {
        const techPatterns = [
            /\b(Node\.?js|Express|React|Vue|Angular|MongoDB|PostgreSQL|MySQL|Redis|Docker)\b/gi,
            /\b(JavaScript|TypeScript|Python|Java|PHP|Ruby)\b/gi,
            /\b(AWS|GCP|Azure|Heroku|Vercel|Netlify)\b/gi
        ];
        
        return techPatterns.some(pattern => pattern.test(request));
    }
    
    detectScaleRequirements(request) {
        const scalePatterns = [
            /\b\d+\s*(users?|concurrent|requests?|transactions?)\b/gi,
            /\b(scalability|performance|load|high.?traffic|enterprise|small.?team|startup)\b/gi
        ];
        
        return scalePatterns.some(pattern => pattern.test(request));
    }
    
    generateClarityRecommendations(analysis, ambiguousTerms, completeness) {
        const recommendations = [];
        
        if (analysis.score < this.clarityThresholds.FAIR) {
            recommendations.push('Provide more specific and detailed requirements');
        }
        
        if (ambiguousTerms.detected.length > 0) {
            recommendations.push('Replace vague terms with specific, measurable criteria');
        }
        
        if (completeness.missingCategories.length > 5) {
            recommendations.push('Consider functional, technical, and business requirements');
        }
        
        if (analysis.details.wordCount < 15) {
            recommendations.push('Provide more context and detail about your requirements');
        }
        
        if (analysis.details.positiveIndicators.length === 0) {
            recommendations.push('Include specific technologies, numbers, or concrete examples');
        }
        
        return recommendations;
    }
}

module.exports = RequirementsClarityEnforcer;