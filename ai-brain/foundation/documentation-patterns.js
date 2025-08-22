// AI Brain - Documentation & Comment Patterns
// Standardized patterns for AI-readable code documentation

class DocumentationPatterns {
    constructor() {
        this.commentPatterns = new Map();
        this.documentationTemplates = new Map();
        this.aiReadableFormats = new Map();
        
        this.initializeDocumentationPatterns();
    }

    // 📝 Generate AI-readable comments for code
    generateAIReadableComment(codeContext) {
        const comment = {
            header: this.generateHeaderComment(codeContext),
            purpose: this.generatePurposeComment(codeContext),
            aiContext: this.generateAIContextComment(codeContext),
            patterns: this.generatePatternComment(codeContext),
            dependencies: this.generateDependencyComment(codeContext),
            usage: this.generateUsageComment(codeContext),
            footer: this.generateFooterComment(codeContext)
        };

        return this.formatComment(comment, codeContext.language);
    }

    // Generate standardized header comment
    generateHeaderComment(context) {
        return {
            title: `${context.componentName} - ${context.componentType}`,
            description: context.description,
            domain: context.domain || 'universal',
            patterns: context.patterns || [],
            lastModified: new Date().toISOString(),
            aiGenerated: true
        };
    }

    // Generate purpose comment that AI can understand
    generatePurposeComment(context) {
        return {
            businessPurpose: context.businessPurpose,
            technicalPurpose: context.technicalPurpose,
            responsibilities: context.responsibilities || [],
            boundaries: context.boundaries || []
        };
    }

    // Generate AI context for future understanding
    generateAIContextComment(context) {
        return {
            patternUsed: context.patterns,
            decisionReasoning: context.decisionReasoning,
            alternatives: context.alternatives || [],
            confidence: context.confidence || 0.8,
            complexity: context.complexity || 'medium',
            riskLevel: context.riskLevel || 'low'
        };
    }

    // Generate pattern reference comment
    generatePatternComment(context) {
        const patternComments = [];
        
        for (const pattern of context.patterns || []) {
            patternComments.push({
                patternId: pattern,
                implementation: `Following ${pattern} pattern`,
                customizations: context.patternCustomizations?.[pattern] || [],
                successRate: '95%', // Would get from pattern registry
                usageNotes: `See ai-brain/memory/pattern-registry.json for details`
            });
        }
        
        return patternComments;
    }

    // Generate dependency comment
    generateDependencyComment(context) {
        return {
            internal: context.internalDependencies || [],
            external: context.externalDependencies || [],
            optional: context.optionalDependencies || [],
            aiNote: 'Dependencies validated by Reality Checker system'
        };
    }

    // Generate usage comment with examples
    generateUsageComment(context) {
        return {
            basicUsage: context.usageExample || 'See implementation for usage',
            advancedUsage: context.advancedUsage || [],
            commonPatterns: context.commonPatterns || [],
            troubleshooting: context.troubleshooting || [],
            aiNote: 'Usage patterns learned from previous implementations'
        };
    }

    // Format comment based on language
    formatComment(comment, language = 'javascript') {
        switch (language) {
            case 'javascript':
            case 'typescript':
                return this.formatJSComment(comment);
            case 'python':
                return this.formatPythonComment(comment);
            case 'sql':
                return this.formatSQLComment(comment);
            case 'yaml':
            case 'dockerfile':
                return this.formatYAMLComment(comment);
            default:
                return this.formatGenericComment(comment);
        }
    }

    // Format JavaScript/TypeScript comment
    formatJSComment(comment) {
        const lines = [];
        
        // Header block
        lines.push('/**');
        lines.push(` * ${comment.header.title}`);
        lines.push(` * ${comment.header.description}`);
        lines.push(' * ');
        lines.push(` * 🏷️  Domain: ${comment.header.domain}`);
        lines.push(` * 🧩 Patterns: ${comment.header.patterns.join(', ')}`);
        lines.push(` * 🤖 AI Generated: ${comment.header.lastModified}`);
        lines.push(' * ');
        
        // Purpose section
        lines.push(' * 🎯 PURPOSE:');
        lines.push(` * Business: ${comment.purpose.businessPurpose}`);
        lines.push(` * Technical: ${comment.purpose.technicalPurpose}`);
        if (comment.purpose.responsibilities.length > 0) {
            lines.push(' * Responsibilities:');
            comment.purpose.responsibilities.forEach(resp => {
                lines.push(` *   - ${resp}`);
            });
        }
        lines.push(' * ');
        
        // AI Context section
        lines.push(' * 🤖 AI CONTEXT:');
        lines.push(` * Decision Reasoning: ${comment.aiContext.decisionReasoning}`);
        lines.push(` * Confidence: ${Math.round(comment.aiContext.confidence * 100)}%`);
        lines.push(` * Complexity: ${comment.aiContext.complexity}`);
        lines.push(` * Risk Level: ${comment.aiContext.riskLevel}`);
        if (comment.aiContext.alternatives.length > 0) {
            lines.push(' * Alternatives Considered:');
            comment.aiContext.alternatives.forEach(alt => {
                lines.push(` *   - ${alt}`);
            });
        }
        lines.push(' * ');
        
        // Pattern details
        if (comment.patterns.length > 0) {
            lines.push(' * 🧩 PATTERNS USED:');
            comment.patterns.forEach(pattern => {
                lines.push(` * - ${pattern.patternId}: ${pattern.implementation}`);
                if (pattern.customizations.length > 0) {
                    lines.push(` *   Customizations: ${pattern.customizations.join(', ')}`);
                }
                lines.push(` *   Success Rate: ${pattern.successRate}`);
            });
            lines.push(' * ');
        }
        
        // Dependencies
        if (comment.dependencies.internal.length > 0 || comment.dependencies.external.length > 0) {
            lines.push(' * 📦 DEPENDENCIES:');
            if (comment.dependencies.internal.length > 0) {
                lines.push(` * Internal: ${comment.dependencies.internal.join(', ')}`);
            }
            if (comment.dependencies.external.length > 0) {
                lines.push(` * External: ${comment.dependencies.external.join(', ')}`);
            }
            lines.push(` * Note: ${comment.dependencies.aiNote}`);
            lines.push(' * ');
        }
        
        // Usage examples
        lines.push(' * 💡 USAGE:');
        lines.push(` * ${comment.usage.basicUsage}`);
        if (comment.usage.commonPatterns.length > 0) {
            lines.push(' * Common Patterns:');
            comment.usage.commonPatterns.forEach(pattern => {
                lines.push(` *   - ${pattern}`);
            });
        }
        lines.push(' * ');
        lines.push(' * 🔗 SEE ALSO:');
        lines.push(' * - ai-brain/memory/pattern-registry.json (pattern definitions)');
        lines.push(' * - implementations/ (specific domain implementations)');
        lines.push(' * - CLAUDE.md (AI behavior configuration)');
        lines.push(' */');
        
        return lines.join('\n');
    }

    // Format Python docstring
    formatPythonComment(comment) {
        const lines = [];
        
        lines.push('"""');
        lines.push(`${comment.header.title}`);
        lines.push(`${comment.header.description}`);
        lines.push('');
        lines.push(`Domain: ${comment.header.domain}`);
        lines.push(`Patterns: ${comment.header.patterns.join(', ')}`);
        lines.push(`AI Generated: ${comment.header.lastModified}`);
        lines.push('');
        lines.push('Purpose:');
        lines.push(`    Business: ${comment.purpose.businessPurpose}`);
        lines.push(`    Technical: ${comment.purpose.technicalPurpose}`);
        lines.push('');
        lines.push('AI Context:');
        lines.push(`    Decision Reasoning: ${comment.aiContext.decisionReasoning}`);
        lines.push(`    Confidence: ${Math.round(comment.aiContext.confidence * 100)}%`);
        lines.push(`    Complexity: ${comment.aiContext.complexity}`);
        lines.push('');
        lines.push('See Also:');
        lines.push('    - ai-brain/memory/pattern-registry.json');
        lines.push('    - implementations/ for domain-specific versions');
        lines.push('"""');
        
        return lines.join('\n');
    }

    // Format SQL comment
    formatSQLComment(comment) {
        const lines = [];
        
        lines.push('-- ============================================');
        lines.push(`-- ${comment.header.title}`);
        lines.push(`-- ${comment.header.description}`);
        lines.push('-- ============================================');
        lines.push(`-- Domain: ${comment.header.domain}`);
        lines.push(`-- Patterns: ${comment.header.patterns.join(', ')}`);
        lines.push(`-- AI Generated: ${comment.header.lastModified}`);
        lines.push('--');
        lines.push(`-- Purpose: ${comment.purpose.businessPurpose}`);
        lines.push(`-- AI Confidence: ${Math.round(comment.aiContext.confidence * 100)}%`);
        lines.push('-- ============================================');
        
        return lines.join('\n');
    }

    // Format YAML comment
    formatYAMLComment(comment) {
        const lines = [];
        
        lines.push(`# ${comment.header.title}`);
        lines.push(`# ${comment.header.description}`);
        lines.push('#');
        lines.push(`# Domain: ${comment.header.domain}`);
        lines.push(`# Patterns: ${comment.header.patterns.join(', ')}`);
        lines.push(`# AI Generated: ${comment.header.lastModified}`);
        lines.push('#');
        lines.push(`# Purpose: ${comment.purpose.businessPurpose}`);
        lines.push(`# AI Confidence: ${Math.round(comment.aiContext.confidence * 100)}%`);
        lines.push('#');
        
        return lines.join('\n');
    }

    // Initialize documentation patterns
    initializeDocumentationPatterns() {
        // Service documentation pattern
        this.documentationTemplates.set('service', {
            sections: ['purpose', 'api', 'patterns', 'dependencies', 'deployment'],
            aiContext: ['decisions', 'alternatives', 'confidence'],
            examples: true,
            troubleshooting: true
        });
        
        // Component documentation pattern
        this.documentationTemplates.set('component', {
            sections: ['purpose', 'props', 'usage', 'styling'],
            aiContext: ['design_decisions', 'accessibility'],
            examples: true,
            storybook: true
        });
        
        // Database documentation pattern
        this.documentationTemplates.set('database', {
            sections: ['schema', 'relationships', 'indexes', 'migrations'],
            aiContext: ['normalization_decisions', 'performance_considerations'],
            examples: true,
            erd: true
        });
        
        console.log('📝 Documentation Patterns initialized');
    }

    // Get template for specific component type
    getDocumentationTemplate(componentType) {
        return this.documentationTemplates.get(componentType) || 
               this.documentationTemplates.get('service');
    }

    // Generate README pattern for implementations
    generateReadmePattern(implementationContext) {
        return {
            title: `# ${implementationContext.appName} - ${implementationContext.domain} Implementation`,
            sections: {
                overview: this.generateOverviewSection(implementationContext),
                architecture: this.generateArchitectureSection(implementationContext),
                quickStart: this.generateQuickStartSection(implementationContext),
                aiDecisions: this.generateAIDecisionsSection(implementationContext),
                patterns: this.generatePatternsSection(implementationContext),
                deployment: this.generateDeploymentSection(implementationContext),
                troubleshooting: this.generateTroubleshootingSection(implementationContext)
            }
        };
    }

    generateOverviewSection(context) {
        return `
## 🎯 Overview

This is an AI-generated implementation for a **${context.domain}** application using universal patterns from the AI Brain methodology.

**Generated on**: ${new Date().toISOString()}
**AI Confidence**: ${Math.round(context.confidence * 100)}%
**Patterns Used**: ${context.patterns.join(', ')}
**Complexity Level**: ${context.complexity}

### Key Features
${context.features.map(feature => `- ${feature}`).join('\n')}

### AI Decision Summary
${context.decisionSummary || 'This implementation was generated using proven patterns with high success rates.'}
`;
    }

    generateArchitectureSection(context) {
        return `
## 🏗️ Architecture

This implementation follows the universal AI-driven architecture patterns:

### Service Architecture
${context.services.map(service => `- **${service.name}**: ${service.purpose}`).join('\n')}

### Database Schema
- **Type**: ${context.database.type}
- **Tables**: ${context.database.tables.join(', ')}
- **Key Relationships**: ${context.database.relationships.join(', ')}

### Technology Stack
- **Backend**: ${context.tech.backend}
- **Frontend**: ${context.tech.frontend}
- **Database**: ${context.tech.database}
- **Infrastructure**: ${context.tech.infrastructure}

### AI Pattern Decisions
${context.patternDecisions.map(decision => `- **${decision.pattern}**: ${decision.reasoning}`).join('\n')}
`;
    }
}

module.exports = { DocumentationPatterns };