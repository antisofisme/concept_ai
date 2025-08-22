// AI Brain - AI-Readable File Headers & Templates
// Standard templates for all generated files to be easily understood by AI

class AIReadableHeaders {
    
    // 🤖 Generate comprehensive AI-readable header for any file
    static generateFileHeader(context) {
        const language = context.language || 'javascript';
        const template = AIReadableHeaders.getHeaderTemplate(language);
        
        return template(context);
    }

    // Get header template based on file type
    static getHeaderTemplate(language) {
        const templates = {
            'javascript': AIReadableHeaders.generateJavaScriptHeader,
            'typescript': AIReadableHeaders.generateTypeScriptHeader,
            'python': AIReadableHeaders.generatePythonHeader,
            'sql': AIReadableHeaders.generateSQLHeader,
            'yaml': AIReadableHeaders.generateYAMLHeader,
            'dockerfile': AIReadableHeaders.generateDockerfileHeader,
            'markdown': AIReadableHeaders.generateMarkdownHeader,
            'json': AIReadableHeaders.generateJSONHeader
        };
        
        return templates[language] || templates['javascript'];
    }

    // JavaScript/Node.js header template
    static generateJavaScriptHeader(context) {
        return `/**
 * =====================================================================================
 * ${context.filename || 'Generated File'} - ${context.componentType || 'Component'}
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: ${context.businessPurpose || 'Handle business logic for ' + (context.domain || 'application')}
 * Technical: ${context.technicalPurpose || 'Implement patterns and provide functionality'}
 * Domain: ${context.domain || 'universal'}
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Session: ${context.sessionId || 'unknown'}
 * Confidence: ${Math.round((context.confidence || 0.8) * 100)}%
 * Complexity: ${context.complexity || 'medium'}
 * Risk Level: ${context.riskLevel || 'low'}
 * 
 * 🧩 PATTERNS USED:
${(context.patterns || []).map(pattern => ` * - ${pattern.id}: ${pattern.description || 'Universal pattern'}`).join('\n')}
${context.patterns && context.patterns.length === 0 ? ' * - No specific patterns (base implementation)' : ''}
 * 
 * 📦 DEPENDENCIES:
 * Internal: ${(context.internalDependencies || []).join(', ') || 'None'}
 * External: ${(context.externalDependencies || []).join(', ') || 'None'}
 * Optional: ${(context.optionalDependencies || []).join(', ') || 'None'}
 * 
 * 🔗 RELATIONSHIPS:
 * Extends: ${context.extends || 'None'}
 * Implements: ${(context.implements || []).join(', ') || 'None'}
 * Used by: ${(context.usedBy || []).join(', ') || 'To be determined'}
 * 
 * 💡 AI DECISION REASONING:
 * ${context.decisionReasoning || 'Generated using proven patterns with high success rates'}
 * 
 * Alternatives considered:
${(context.alternatives || []).map(alt => ` * - ${alt}`).join('\n')}
${context.alternatives && context.alternatives.length === 0 ? ' * - No alternatives evaluated' : ''}
 * 
 * 🚀 USAGE EXAMPLES:
 * Basic: ${context.basicUsage || 'Import and use according to standard patterns'}
 * Advanced: ${context.advancedUsage || 'See implementation for advanced use cases'}
 * 
 * 🔧 CUSTOMIZATION POINTS:
${(context.customizationPoints || []).map(point => ` * - ${point}`).join('\n')}
${context.customizationPoints && context.customizationPoints.length === 0 ? ' * - Standard implementation, minimal customization needed' : ''}
 * 
 * ⚠️  IMPORTANT NOTES:
${(context.importantNotes || []).map(note => ` * - ${note}`).join('\n')}
${context.importantNotes && context.importantNotes.length === 0 ? ' * - Follow standard patterns and safety guidelines' : ''}
 * 
 * 📚 DOCUMENTATION LINKS:
 * - Pattern Registry: ai-brain/memory/pattern-registry.json
 * - Implementation Examples: implementations/
 * - AI Configuration: CLAUDE.md
 * - Activity Log: ai-brain/memory/ai-activities.json
 * 
 * =====================================================================================
 */`;
    }

    // Python header template
    static generatePythonHeader(context) {
        return `"""
${context.filename || 'Generated File'} - ${context.componentType || 'Component'}

🎯 PURPOSE:
Business: ${context.businessPurpose || 'Handle business logic for ' + (context.domain || 'application')}
Technical: ${context.technicalPurpose || 'Implement patterns and provide functionality'}
Domain: ${context.domain || 'universal'}

🤖 AI GENERATION INFO:
Generated: ${new Date().toISOString()}
Session: ${context.sessionId || 'unknown'}
Confidence: ${Math.round((context.confidence || 0.8) * 100)}%
Complexity: ${context.complexity || 'medium'}

🧩 PATTERNS USED:
${(context.patterns || []).map(pattern => `- ${pattern.id}: ${pattern.description || 'Universal pattern'}`).join('\n')}

📦 DEPENDENCIES:
Internal: ${(context.internalDependencies || []).join(', ') || 'None'}
External: ${(context.externalDependencies || []).join(', ') || 'None'}

💡 AI DECISION REASONING:
${context.decisionReasoning || 'Generated using proven patterns with high success rates'}

🚀 USAGE:
${context.basicUsage || 'Import and use according to standard patterns'}

See also:
- ai-brain/memory/pattern-registry.json
- implementations/ for domain-specific examples
"""`;
    }

    // SQL header template
    static generateSQLHeader(context) {
        return `-- =====================================================================================
-- ${context.filename || 'Generated SQL'} - ${context.componentType || 'Database Component'}
-- =====================================================================================
-- 
-- Purpose: ${context.businessPurpose || 'Database schema for ' + (context.domain || 'application')}
-- Domain: ${context.domain || 'universal'}
-- Generated: ${new Date().toISOString()}
-- AI Confidence: ${Math.round((context.confidence || 0.8) * 100)}%
-- 
-- Patterns: ${(context.patterns || []).map(p => p.id).join(', ') || 'Standard database patterns'}
-- 
-- AI Decision: ${context.decisionReasoning || 'Generated using proven database design patterns'}
-- 
-- Dependencies:
-- - Tables: ${(context.dependencies || []).join(', ') || 'None'}
-- - Indexes: ${(context.indexes || []).join(', ') || 'Standard indexes'}
-- 
-- Usage Notes:
-- ${context.usageNotes || 'Standard SQL implementation for domain requirements'}
-- 
-- =====================================================================================`;
    }

    // YAML header template
    static generateYAMLHeader(context) {
        return `# =====================================================================================
# ${context.filename || 'Generated Config'} - ${context.componentType || 'Configuration'}
# =====================================================================================
#
# Purpose: ${context.businessPurpose || 'Configuration for ' + (context.domain || 'application')}
# Domain: ${context.domain || 'universal'}
# Generated: ${new Date().toISOString()}
# AI Confidence: ${Math.round((context.confidence || 0.8) * 100)}%
#
# Patterns: ${(context.patterns || []).map(p => p.id).join(', ') || 'Standard config patterns'}
#
# AI Decision: ${context.decisionReasoning || 'Generated using proven configuration patterns'}
#
# Important Notes:
# ${context.importantNotes ? context.importantNotes.map(note => `# - ${note}`).join('\n') : '# - Standard configuration, review before deployment'}
#
# =====================================================================================`;
    }

    // Dockerfile header template
    static generateDockerfileHeader(context) {
        return `# =====================================================================================
# ${context.filename || 'Dockerfile'} - ${context.componentType || 'Container Configuration'}
# =====================================================================================
#
# Purpose: ${context.businessPurpose || 'Containerize ' + (context.domain || 'application')}
# Service: ${context.serviceName || 'application'}
# Base Image: ${context.baseImage || 'node:18-alpine'}
# Generated: ${new Date().toISOString()}
# AI Confidence: ${Math.round((context.confidence || 0.8) * 100)}%
#
# Patterns: ${(context.patterns || []).map(p => p.id).join(', ') || 'Standard Docker patterns'}
#
# AI Decision: ${context.decisionReasoning || 'Generated using proven containerization patterns'}
#
# Security Notes:
# ${context.securityNotes ? context.securityNotes.map(note => `# - ${note}`).join('\n') : '# - Non-root user, minimal image, security best practices'}
#
# Performance:
# - Multi-stage build: ${context.multiStage ? 'Yes' : 'No'}
# - Layer caching: Optimized
# - Image size: Minimized
#
# =====================================================================================`;
    }

    // Markdown documentation header
    static generateMarkdownHeader(context) {
        return `<!-- 
=====================================================================================
${context.filename || 'Generated Documentation'} - ${context.componentType || 'Documentation'}
=====================================================================================

Purpose: ${context.businessPurpose || 'Documentation for ' + (context.domain || 'application')}
Domain: ${context.domain || 'universal'}
Generated: ${new Date().toISOString()}
AI Confidence: ${Math.round((context.confidence || 0.8) * 100)}%

Patterns: ${(context.patterns || []).map(p => p.id).join(', ') || 'Standard documentation patterns'}

AI Decision: ${context.decisionReasoning || 'Generated using proven documentation patterns'}

Target Audience: ${context.targetAudience || 'Developers and system administrators'}
Documentation Type: ${context.documentationType || 'Implementation guide'}

=====================================================================================
-->

# ${context.title || context.filename || 'Generated Documentation'}

> 🤖 **AI Generated Documentation**  
> Generated: ${new Date().toISOString()}  
> Confidence: ${Math.round((context.confidence || 0.8) * 100)}%  
> Domain: ${context.domain || 'universal'}  

## 🎯 Purpose

${context.businessPurpose || 'This documentation covers the implementation and usage of the generated component.'}

**Target Audience**: ${context.targetAudience || 'Developers and system administrators'}  
**Prerequisites**: ${(context.prerequisites || []).join(', ') || 'Basic knowledge of the technology stack'}  
**Estimated Reading Time**: ${context.estimatedReadingTime || '5-10 minutes'}  

---

## 🤖 AI Generation Context

| Attribute | Value |
|-----------|-------|
| **Patterns Used** | ${(context.patterns || []).map(p => p.id).join(', ') || 'Standard patterns'} |
| **Complexity** | ${context.complexity || 'medium'} |
| **Risk Level** | ${context.riskLevel || 'low'} |
| **Decision Reasoning** | ${context.decisionReasoning || 'Generated using proven patterns'} |

---`;
    }

    // JSON configuration header (as comment at top)
    static generateJSONHeader(context) {
        return {
            "_ai_metadata": {
                "generated": new Date().toISOString(),
                "purpose": context.businessPurpose || "Configuration for " + (context.domain || "application"),
                "domain": context.domain || "universal",
                "confidence": context.confidence || 0.8,
                "patterns": (context.patterns || []).map(p => p.id),
                "decision_reasoning": context.decisionReasoning || "Generated using proven configuration patterns",
                "session_id": context.sessionId || "unknown",
                "complexity": context.complexity || "medium",
                "important_notes": context.importantNotes || ["Review configuration before deployment"],
                "documentation": "See ai-brain/memory/ for pattern details"
            }
        };
    }

    // Generate context-aware file footer
    static generateFileFooter(context) {
        const language = context.language || 'javascript';
        
        switch (language) {
            case 'javascript':
            case 'typescript':
                return `
/**
 * =====================================================================================
 * END OF ${context.filename || 'GENERATED FILE'}
 * =====================================================================================
 * 
 * 📊 FILE STATISTICS:
 * - Generated: ${new Date().toISOString()}
 * - Patterns: ${(context.patterns || []).length} pattern(s) applied
 * - Dependencies: ${(context.allDependencies || []).length} total dependencies
 * - Complexity: ${context.complexity || 'medium'}
 * 
 * 🔍 FOR AI ANALYSIS:
 * - This file implements: ${context.implements || 'standard functionality'}
 * - Key responsibilities: ${(context.responsibilities || []).join(', ') || 'See header for details'}
 * - Integration points: ${(context.integrationPoints || []).join(', ') || 'Standard integration'}
 * - Testing approach: ${context.testingApproach || 'Unit tests recommended'}
 * 
 * 🚨 MAINTENANCE NOTES:
 * - Last modified: ${new Date().toISOString()}
 * - Review frequency: ${context.reviewFrequency || 'quarterly'}
 * - Breaking changes: ${context.breakingChanges || 'None expected'}
 * 
 * 📚 RELATED FILES:
 * - Tests: ${context.testFile || 'To be created'}
 * - Documentation: ${context.documentationFile || 'See README.md'}
 * - Configuration: ${context.configFile || 'See config files'}
 * 
 * =====================================================================================
 */`;

            case 'python':
                return `
"""
END OF ${context.filename || 'GENERATED FILE'}

📊 FILE STATISTICS:
- Generated: ${new Date().toISOString()}
- Patterns: ${(context.patterns || []).length} pattern(s) applied
- Complexity: ${context.complexity || 'medium'}

🔍 FOR AI ANALYSIS:
- Key responsibilities: ${(context.responsibilities || []).join(', ') || 'See docstring for details'}
- Testing approach: ${context.testingApproach || 'pytest recommended'}

📚 RELATED FILES:
- Tests: ${context.testFile || 'test_' + (context.filename || 'file') + '.py'}
- Documentation: See README.md
"""`;

            default:
                return `
// =====================================================================================
// END OF ${context.filename || 'GENERATED FILE'}
// Generated: ${new Date().toISOString()}
// Patterns: ${(context.patterns || []).length} applied
// =====================================================================================`;
        }
    }

    // Generate AI-readable inline comments for complex logic
    static generateInlineComment(purpose, complexity = 'medium', confidence = 0.8) {
        const templates = {
            'low': `// ${purpose}`,
            'medium': `// 🎯 ${purpose} (AI confidence: ${Math.round(confidence * 100)}%)`,
            'high': `// 🔥 COMPLEX: ${purpose} (AI confidence: ${Math.round(confidence * 100)}%) - Review carefully`
        };
        
        return templates[complexity] || templates['medium'];
    }

    // Generate TODO comments for AI
    static generateAITodo(task, priority = 'medium', assignedTo = 'AI') {
        const priorityEmojis = {
            'low': '📝',
            'medium': '⚡',
            'high': '🚨',
            'critical': '🔥'
        };
        
        return `// ${priorityEmojis[priority]} TODO (${assignedTo}): ${task}`;
    }

    // Generate warning comments for AI
    static generateAIWarning(warning, suggestion = '') {
        return `// ⚠️  AI WARNING: ${warning}${suggestion ? ' - ' + suggestion : ''}`;
    }
}

module.exports = { AIReadableHeaders };