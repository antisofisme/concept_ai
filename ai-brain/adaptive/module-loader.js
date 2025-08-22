// AI Brain - Adaptive Module Loader
// Dynamically loads modules based on needs and complexity

class AdaptiveModuleLoader {
    constructor() {
        this.loadedModules = new Map();
        this.moduleRegistry = new Map();
        this.loadingStrategies = new Map();
        this.dependencyGraph = new Map();
        this.loadingMetrics = new Map();
        
        this.initializeModuleRegistry();
    }

    // 🔄 Auto-load modules based on needs
    async loadModulesForCommand(command, context) {
        const analysis = await this.analyzeModuleNeeds(command, context);
        
        const loadingPlan = {
            // Required modules for this command
            required: analysis.required,
            
            // Optional modules that could help
            optional: analysis.optional,
            
            // Modules to preload for future needs
            preload: analysis.preload,
            
            // Loading strategy
            strategy: await this.selectLoadingStrategy(analysis),
            
            // Loading order
            loadingOrder: await this.calculateLoadingOrder(analysis.required)
        };

        // Execute loading plan
        const loadingResult = await this.executeLoadingPlan(loadingPlan);
        
        return {
            plan: loadingPlan,
            result: loadingResult,
            loadedModules: Array.from(this.loadedModules.keys()),
            performance: this.getLoadingPerformance()
        };
    }

    async analyzeModuleNeeds(command, context) {
        const needs = {
            required: [],
            optional: [],
            preload: []
        };

        // Analyze command requirements
        const commandModules = await this.getCommandModules(command);
        needs.required.push(...commandModules.required);
        needs.optional.push(...commandModules.optional);

        // Analyze context requirements
        const contextModules = await this.getContextModules(context);
        needs.required.push(...contextModules.required);
        needs.optional.push(...contextModules.optional);

        // Predict future needs based on patterns
        const predictedModules = await this.predictFutureModules(command, context);
        needs.preload.push(...predictedModules);

        // Remove duplicates
        needs.required = [...new Set(needs.required)];
        needs.optional = [...new Set(needs.optional)];
        needs.preload = [...new Set(needs.preload)];

        return needs;
    }

    async getCommandModules(command) {
        const modules = {
            required: [],
            optional: []
        };

        // Command type to module mapping
        const commandModuleMap = {
            'CREATE_SERVICE': {
                required: ['service-generator', 'docker-config', 'pattern-registry'],
                optional: ['monitoring-setup', 'security-config']
            },
            'ADD_PATTERN': {
                required: ['pattern-registry', 'pattern-validator'],
                optional: ['pattern-optimizer', 'compatibility-checker']
            },
            'DEPLOY_STACK': {
                required: ['deployment-manager', 'container-orchestrator', 'health-checker'],
                optional: ['performance-monitor', 'log-aggregator']
            },
            'CREATE_MVP': {
                required: ['service-generator', 'pattern-registry', 'deployment-manager', 'api-gateway'],
                optional: ['monitoring-setup', 'security-hardening', 'performance-optimizer']
            },
            'OPTIMIZE_SYSTEM': {
                required: ['performance-analyzer', 'optimization-engine', 'metrics-collector'],
                optional: ['ai-predictor', 'cost-optimizer']
            },
            'SCALE_SERVICE': {
                required: ['scaling-manager', 'load-balancer', 'metrics-collector'],
                optional: ['predictive-scaler', 'cost-optimizer']
            }
        };

        const mapping = commandModuleMap[command.type];
        if (mapping) {
            modules.required = mapping.required || [];
            modules.optional = mapping.optional || [];
        }

        // Add system-specific modules
        if (command.systems) {
            for (const system of command.systems) {
                const systemModules = this.getSystemModules(system);
                modules.required.push(...systemModules.required);
                modules.optional.push(...systemModules.optional);
            }
        }

        return modules;
    }

    getSystemModules(system) {
        const systemModuleMap = {
            'foundation': {
                required: ['context-manager', 'error-dna', 'flow-validator'],
                optional: ['change-analyzer']
            },
            'adaptive': {
                required: ['complexity-detector', 'pattern-learner'],
                optional: ['optimization-engine', 'predictive-analyzer']
            },
            'patterns': {
                required: ['pattern-registry', 'pattern-combiner'],
                optional: ['pattern-validator', 'pattern-optimizer']
            },
            'microservices': {
                required: ['service-manager', 'container-manager'],
                optional: ['service-mesh', 'api-gateway']
            },
            'deployment': {
                required: ['deployment-manager', 'container-orchestrator'],
                optional: ['ci-cd-pipeline', 'infrastructure-provisioner']
            }
        };

        return systemModuleMap[system] || { required: [], optional: [] };
    }

    async getContextModules(context) {
        const modules = {
            required: [],
            optional: []
        };

        // Complexity-based module loading
        const complexity = context.complexity || 0.5;
        
        if (complexity > 0.7) {
            modules.required.push('advanced-optimizer', 'performance-monitor', 'error-predictor');
            modules.optional.push('ai-assistant', 'automated-testing');
        } else if (complexity > 0.4) {
            modules.optional.push('basic-optimizer', 'simple-monitor');
        }

        // Environment-based modules
        if (context.environment === 'production') {
            modules.required.push('production-monitor', 'security-scanner', 'backup-manager');
        } else if (context.environment === 'development') {
            modules.optional.push('dev-tools', 'hot-reload', 'debug-helper');
        }

        // Performance-based modules
        if (context.performance && context.performance.degrading) {
            modules.required.push('performance-analyzer', 'bottleneck-detector');
            modules.optional.push('performance-optimizer', 'cache-manager');
        }

        return modules;
    }

    async predictFutureModules(command, context) {
        const predictions = [];

        // Pattern-based predictions
        const commandPattern = `${command.type}_${command.category || 'general'}`;
        const historicalData = this.getHistoricalModuleUsage(commandPattern);
        
        if (historicalData) {
            // Modules frequently used after this command type
            const nextModules = historicalData.frequentNext || [];
            predictions.push(...nextModules.slice(0, 3)); // Top 3 predictions
        }

        // Context-based predictions
        if (context.trajectory) {
            const trajectoryModules = this.predictFromTrajectory(context.trajectory);
            predictions.push(...trajectoryModules);
        }

        // Remove already loaded modules
        return predictions.filter(module => !this.loadedModules.has(module));
    }

    async selectLoadingStrategy(analysis) {
        const strategies = {
            'eager': {
                description: 'Load all modules immediately',
                advantages: ['Fast execution', 'No loading delays'],
                disadvantages: ['High memory usage', 'Slower startup'],
                suitability: 0.3
            },
            'lazy': {
                description: 'Load modules only when needed',
                advantages: ['Low memory usage', 'Fast startup'],
                disadvantages: ['Loading delays during execution'],
                suitability: 0.5
            },
            'adaptive': {
                description: 'Smart loading based on prediction',
                advantages: ['Balanced performance', 'Predictive loading'],
                disadvantages: ['Complex logic', 'Prediction overhead'],
                suitability: 0.8
            },
            'progressive': {
                description: 'Load in phases based on priority',
                advantages: ['Optimized loading', 'Good balance'],
                disadvantages: ['Multiple loading phases'],
                suitability: 0.7
            }
        };

        // Calculate best strategy based on context
        const totalModules = analysis.required.length + analysis.optional.length;
        const complexity = this.calculateLoadingComplexity(analysis);
        
        let bestStrategy = 'adaptive'; // Default
        let bestScore = 0;

        for (const [strategyName, strategy] of Object.entries(strategies)) {
            let score = strategy.suitability;
            
            // Adjust score based on module count
            if (strategyName === 'eager' && totalModules > 10) {
                score -= 0.3; // Penalize eager loading for many modules
            }
            
            if (strategyName === 'lazy' && complexity > 0.7) {
                score -= 0.2; // Penalize lazy loading for complex scenarios
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestStrategy = strategyName;
            }
        }

        return {
            strategy: bestStrategy,
            details: strategies[bestStrategy],
            score: bestScore,
            reasoning: this.generateStrategyReasoning(bestStrategy, analysis)
        };
    }

    async calculateLoadingOrder(requiredModules) {
        // Build dependency graph for required modules
        const dependencyOrder = [];
        const visited = new Set();
        const visiting = new Set();

        const visit = (module) => {
            if (visiting.has(module)) {
                throw new Error(`Circular dependency detected involving module: ${module}`);
            }
            
            if (visited.has(module)) {
                return;
            }

            visiting.add(module);
            
            const dependencies = this.getModuleDependencies(module);
            for (const dep of dependencies) {
                if (requiredModules.includes(dep)) {
                    visit(dep);
                }
            }
            
            visiting.delete(module);
            visited.add(module);
            dependencyOrder.push(module);
        };

        for (const module of requiredModules) {
            if (!visited.has(module)) {
                visit(module);
            }
        }

        return dependencyOrder;
    }

    async executeLoadingPlan(plan) {
        const result = {
            strategy: plan.strategy.strategy,
            startTime: Date.now(),
            loadedModules: [],
            failedModules: [],
            performance: {}
        };

        try {
            switch (plan.strategy.strategy) {
                case 'eager':
                    await this.executeEagerLoading(plan, result);
                    break;
                case 'lazy':
                    await this.executeLazyLoading(plan, result);
                    break;
                case 'adaptive':
                    await this.executeAdaptiveLoading(plan, result);
                    break;
                case 'progressive':
                    await this.executeProgressiveLoading(plan, result);
                    break;
            }
        } catch (error) {
            result.error = error.message;
            result.success = false;
        }

        result.endTime = Date.now();
        result.duration = result.endTime - result.startTime;
        result.success = result.failedModules.length === 0;

        // Record metrics
        this.recordLoadingMetrics(plan, result);

        return result;
    }

    async executeEagerLoading(plan, result) {
        // Load all required and optional modules immediately
        const allModules = [...plan.required, ...plan.optional];
        
        for (const module of plan.loadingOrder) {
            try {
                await this.loadModule(module);
                result.loadedModules.push(module);
            } catch (error) {
                result.failedModules.push({ module, error: error.message });
            }
        }

        // Load remaining modules (optional ones not in order)
        for (const module of plan.optional) {
            if (!result.loadedModules.includes(module)) {
                try {
                    await this.loadModule(module);
                    result.loadedModules.push(module);
                } catch (error) {
                    result.failedModules.push({ module, error: error.message });
                }
            }
        }
    }

    async executeAdaptiveLoading(plan, result) {
        // Load required modules first
        for (const module of plan.loadingOrder) {
            try {
                await this.loadModule(module);
                result.loadedModules.push(module);
            } catch (error) {
                result.failedModules.push({ module, error: error.message });
            }
        }

        // Intelligently load optional modules based on current needs
        const optionalToLoad = await this.selectOptionalModules(plan.optional);
        for (const module of optionalToLoad) {
            try {
                await this.loadModule(module);
                result.loadedModules.push(module);
            } catch (error) {
                result.failedModules.push({ module, error: error.message });
            }
        }

        // Start preloading in background
        this.startBackgroundPreloading(plan.preload);
    }

    async loadModule(moduleName) {
        const startTime = Date.now();
        
        try {
            // Check if already loaded
            if (this.loadedModules.has(moduleName)) {
                return this.loadedModules.get(moduleName);
            }

            // Get module definition
            const moduleDefinition = this.moduleRegistry.get(moduleName);
            if (!moduleDefinition) {
                throw new Error(`Module ${moduleName} not found in registry`);
            }

            // Load dependencies first
            for (const dep of moduleDefinition.dependencies || []) {
                await this.loadModule(dep);
            }

            // Load the module
            const module = await this.instantiateModule(moduleDefinition);
            
            // Initialize the module
            if (module.initialize) {
                await module.initialize();
            }

            // Register loaded module
            this.loadedModules.set(moduleName, module);

            // Record loading metrics
            const loadTime = Date.now() - startTime;
            this.recordModuleLoadingMetrics(moduleName, loadTime, true);

            return module;

        } catch (error) {
            const loadTime = Date.now() - startTime;
            this.recordModuleLoadingMetrics(moduleName, loadTime, false, error);
            throw error;
        }
    }

    async instantiateModule(moduleDefinition) {
        // Dynamic module loading based on type
        switch (moduleDefinition.type) {
            case 'class':
                const ModuleClass = require(moduleDefinition.path);
                return new ModuleClass(moduleDefinition.config);
                
            case 'function':
                const moduleFunction = require(moduleDefinition.path);
                return moduleFunction(moduleDefinition.config);
                
            case 'object':
                return require(moduleDefinition.path);
                
            default:
                throw new Error(`Unknown module type: ${moduleDefinition.type}`);
        }
    }

    initializeModuleRegistry() {
        // Register all available modules
        const modules = {
            // Foundation modules
            'context-manager': {
                type: 'class',
                path: '../foundation/context-manager.js',
                dependencies: [],
                category: 'foundation',
                size: 'medium',
                loadTime: 50
            },
            'error-dna': {
                type: 'class',
                path: '../foundation/error-dna.js',
                dependencies: [],
                category: 'foundation',
                size: 'large',
                loadTime: 100
            },
            'flow-validator': {
                type: 'class',
                path: '../foundation/flow-validator.js',
                dependencies: [],
                category: 'foundation',
                size: 'medium',
                loadTime: 75
            },
            'change-analyzer': {
                type: 'class',
                path: '../foundation/change-analyzer.js',
                dependencies: [],
                category: 'foundation',
                size: 'large',
                loadTime: 120
            },
            
            // Adaptive modules
            'complexity-detector': {
                type: 'class',
                path: './complexity-detector.js',
                dependencies: [],
                category: 'adaptive',
                size: 'medium',
                loadTime: 60
            },
            'pattern-learner': {
                type: 'class',
                path: './pattern-learner.js',
                dependencies: [],
                category: 'adaptive',
                size: 'large',
                loadTime: 150
            },
            'optimization-engine': {
                type: 'class',
                path: './optimization-engine.js',
                dependencies: ['metrics-collector'],
                category: 'adaptive',
                size: 'large',
                loadTime: 200
            },
            
            // Service modules
            'service-manager': {
                type: 'class',
                path: '../services/microservice-manager.js',
                dependencies: ['pattern-registry'],
                category: 'services',
                size: 'large',
                loadTime: 180
            },
            'pattern-registry': {
                type: 'class',
                path: '../memory/pattern-registry.js',
                dependencies: [],
                category: 'patterns',
                size: 'medium',
                loadTime: 80
            }
        };

        for (const [name, definition] of Object.entries(modules)) {
            this.moduleRegistry.set(name, definition);
        }
    }

    getModuleDependencies(moduleName) {
        const module = this.moduleRegistry.get(moduleName);
        return module ? module.dependencies || [] : [];
    }

    recordLoadingMetrics(plan, result) {
        const metrics = {
            strategy: plan.strategy.strategy,
            totalModules: plan.required.length + plan.optional.length,
            loadedCount: result.loadedModules.length,
            failedCount: result.failedModules.length,
            duration: result.duration,
            success: result.success,
            timestamp: Date.now()
        };

        const key = `${plan.strategy.strategy}_${Date.now()}`;
        this.loadingMetrics.set(key, metrics);

        // Keep only last 100 metrics
        if (this.loadingMetrics.size > 100) {
            const oldestKey = this.loadingMetrics.keys().next().value;
            this.loadingMetrics.delete(oldestKey);
        }
    }

    recordModuleLoadingMetrics(moduleName, loadTime, success, error = null) {
        const module = this.moduleRegistry.get(moduleName);
        if (module) {
            if (!module.metrics) {
                module.metrics = {
                    loadCount: 0,
                    successCount: 0,
                    averageLoadTime: 0,
                    totalLoadTime: 0
                };
            }

            module.metrics.loadCount++;
            module.metrics.totalLoadTime += loadTime;
            module.metrics.averageLoadTime = module.metrics.totalLoadTime / module.metrics.loadCount;

            if (success) {
                module.metrics.successCount++;
            }

            module.metrics.successRate = module.metrics.successCount / module.metrics.loadCount;
        }
    }

    // Get module loading performance statistics
    getLoadingPerformance() {
        const recentMetrics = Array.from(this.loadingMetrics.values()).slice(-10);
        
        if (recentMetrics.length === 0) {
            return { averageDuration: 0, successRate: 1.0, totalLoads: 0 };
        }

        const totalDuration = recentMetrics.reduce((sum, m) => sum + m.duration, 0);
        const successCount = recentMetrics.filter(m => m.success).length;

        return {
            averageDuration: totalDuration / recentMetrics.length,
            successRate: successCount / recentMetrics.length,
            totalLoads: recentMetrics.length,
            strategies: this.getStrategyPerformance(recentMetrics)
        };
    }

    getStrategyPerformance(metrics) {
        const strategies = {};

        for (const metric of metrics) {
            if (!strategies[metric.strategy]) {
                strategies[metric.strategy] = {
                    count: 0,
                    totalDuration: 0,
                    successCount: 0
                };
            }

            const strategy = strategies[metric.strategy];
            strategy.count++;
            strategy.totalDuration += metric.duration;
            if (metric.success) strategy.successCount++;
        }

        // Calculate averages
        for (const strategy of Object.values(strategies)) {
            strategy.averageDuration = strategy.totalDuration / strategy.count;
            strategy.successRate = strategy.successCount / strategy.count;
        }

        return strategies;
    }

    // Get currently loaded modules
    getLoadedModules() {
        return Array.from(this.loadedModules.keys());
    }

    // Unload module to free memory
    async unloadModule(moduleName) {
        const module = this.loadedModules.get(moduleName);
        if (module) {
            // Call cleanup if available
            if (module.cleanup) {
                await module.cleanup();
            }

            this.loadedModules.delete(moduleName);
            return true;
        }
        return false;
    }
}

module.exports = { AdaptiveModuleLoader };