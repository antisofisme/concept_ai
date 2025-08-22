// AI Brain - Persistent Context Manager
// Extracted from unified AI architecture concept

class PersistentContextManager {
    constructor() {
        this.contextLayers = {
            immediate: new Map(),
            session: new Map(), 
            project: new Map(),
            patterns: new Map(),
            services: new Map(),
            learned: new Map()
        };
        this.compressionEngine = new ContextCompressionEngine();
    }

    // 🧠 Load adaptive context based on command complexity
    async loadAdaptiveContext(command) {
        const complexity = this.assessComplexity(command);
        
        const contextLayers = {
            immediate: await this.loadImmediate(),
            session: await this.loadSession(), 
            project: await this.loadProject(),
            patterns: await this.getRelevantPatterns(command),
            services: await this.getServiceContext(command),
            learned: await this.getLearnedContext(command)
        };

        // Compress context if needed (token management)
        return this.optimizeContext(contextLayers, complexity);
    }

    async loadImmediate() {
        // Current session context
        return {
            currentTask: this.contextLayers.immediate.get('currentTask'),
            activeFiles: this.contextLayers.immediate.get('activeFiles'),
            recentChanges: this.contextLayers.immediate.get('recentChanges'),
            errorHistory: this.contextLayers.immediate.get('errorHistory')
        };
    }

    async loadSession() {
        // Session-wide context
        return {
            sessionGoals: this.contextLayers.session.get('goals'),
            completedTasks: this.contextLayers.session.get('completed'),
            learningPoints: this.contextLayers.session.get('learning'),
            patterns: this.contextLayers.session.get('patterns')
        };
    }

    async loadProject() {
        // Project-wide persistent context
        return {
            architecture: this.contextLayers.project.get('architecture'),
            dependencies: this.contextLayers.project.get('dependencies'),
            conventions: this.contextLayers.project.get('conventions'),
            history: this.contextLayers.project.get('history'),
            metrics: this.contextLayers.project.get('metrics')
        };
    }

    async optimizeContext(contextLayers, complexity) {
        // Token-aware context optimization
        if (complexity < 0.5) {
            return this.compressionEngine.lightCompression(contextLayers);
        } else if (complexity < 0.8) {
            return this.compressionEngine.mediumCompression(contextLayers);
        } else {
            return this.compressionEngine.preserveAll(contextLayers);
        }
    }

    // 💾 Persistent context storage
    async saveContext(layer, key, value) {
        this.contextLayers[layer].set(key, value);
        await this.persistToDisk(layer, key, value);
    }

    async persistToDisk(layer, key, value) {
        // Save to ai-brain/memory/ directory
        const memoryPath = `ai-brain/memory/${layer}-context.json`;
        const context = await this.loadFromDisk(memoryPath) || {};
        context[key] = value;
        await this.saveToDisk(memoryPath, context);
    }

    // 🔄 Context evolution tracking
    updateContextEvolution(command, result) {
        const evolution = {
            timestamp: Date.now(),
            command: command,
            result: result,
            contextUsed: this.getContextSnapshot(),
            learningPoints: this.extractLearningPoints(command, result)
        };

        this.saveContext('learned', `evolution_${Date.now()}`, evolution);
    }

    assessComplexity(command) {
        // Assess command complexity for context loading
        const factors = {
            commandType: this.getCommandTypeComplexity(command.type),
            systemsInvolved: command.systems ? command.systems.length * 0.1 : 0.1,
            dependencyCount: command.dependencies ? command.dependencies.length * 0.05 : 0,
            impactScope: this.assessImpactScope(command)
        };

        return Math.min(1.0, Object.values(factors).reduce((a, b) => a + b, 0));
    }

    getCommandTypeComplexity(type) {
        const complexityMap = {
            'CREATE_SERVICE': 0.7,
            'ADD_PATTERN': 0.4,
            'DEPLOY_STACK': 0.9,
            'CREATE_MVP': 1.0,
            'ADD_FEATURE': 0.6,
            'OPTIMIZE_SYSTEM': 0.8,
            'FIX_ERROR': 0.3
        };
        return complexityMap[type] || 0.5;
    }
}

class ContextCompressionEngine {
    lightCompression(contextLayers) {
        // Keep only essential context for simple tasks
        return {
            immediate: contextLayers.immediate,
            patterns: this.selectRelevantPatterns(contextLayers.patterns, 3),
            project: this.summarizeProject(contextLayers.project)
        };
    }

    mediumCompression(contextLayers) {
        // Balanced context for medium complexity tasks
        return {
            immediate: contextLayers.immediate,
            session: this.summarizeSession(contextLayers.session),
            patterns: this.selectRelevantPatterns(contextLayers.patterns, 5),
            project: contextLayers.project,
            learned: this.selectRelevantLearning(contextLayers.learned, 3)
        };
    }

    preserveAll(contextLayers) {
        // Full context for complex tasks
        return contextLayers;
    }

    selectRelevantPatterns(patterns, maxCount) {
        // Select most relevant patterns based on success rate and recency
        return Object.entries(patterns)
            .sort((a, b) => b[1].successRate - a[1].successRate)
            .slice(0, maxCount)
            .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {});
    }
}

module.exports = { PersistentContextManager };