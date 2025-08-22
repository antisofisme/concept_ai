// AI Brain - Change Impact Analyzer
// Analyzes potential impact of changes before implementation

class ChangeImpactAnalyzer {
    constructor() {
        this.impactDatabase = new Map();
        this.dependencyGraph = new Map();
        this.riskAssessment = new RiskAssessmentEngine();
        this.changeHistory = new Map();
    }

    // 🔍 Analyze change impact with precision
    async analyze(command, context) {
        const analysis = {
            // Direct impact
            directImpact: await this.analyzeDirectImpact(command, context),
            
            // Cascade impact
            cascadeImpact: await this.analyzeCascadeImpact(command, context),
            
            // Risk assessment
            riskAssessment: await this.assessRisk(command, context),
            
            // Affected components
            affectedComponents: await this.identifyAffectedComponents(command, context),
            
            // Testing requirements
            testingRequirements: await this.generateTestingRequirements(command, context),
            
            // Rollback plan
            rollbackPlan: await this.generateRollbackPlan(command, context),
            
            // Implementation order
            implementationOrder: await this.determineImplementationOrder(command, context)
        };

        return this.formatAnalysisReport(analysis);
    }

    async analyzeDirectImpact(command, context) {
        const directImpact = {
            files: [],
            services: [],
            databases: [],
            apis: [],
            configurations: []
        };

        // Analyze based on command type
        switch (command.type) {
            case 'CREATE_SERVICE':
                directImpact.services.push(command.serviceName);
                directImpact.files.push(...this.getServiceFiles(command));
                directImpact.databases.push(...this.getServiceDatabases(command));
                break;

            case 'ADD_PATTERN':
                directImpact.services.push(command.targetService);
                directImpact.files.push(...this.getPatternFiles(command.patternId));
                break;

            case 'UPDATE_SERVICE':
                directImpact.services.push(command.serviceName);
                directImpact.files.push(...this.getUpdateFiles(command));
                break;

            case 'DEPLOY_STACK':
                directImpact.services.push(...this.getStackServices(command));
                directImpact.configurations.push(...this.getStackConfigs(command));
                break;
        }

        return directImpact;
    }

    async analyzeCascadeImpact(command, context) {
        const cascadeImpact = {
            dependentServices: [],
            affectedAPIs: [],
            dataFlowChanges: [],
            performanceImpact: {},
            securityImplications: []
        };

        const directImpact = await this.analyzeDirectImpact(command, context);

        // Find dependent services
        for (const service of directImpact.services) {
            const dependents = await this.findDependentServices(service, context);
            cascadeImpact.dependentServices.push(...dependents);
        }

        // Analyze API impact
        for (const api of directImpact.apis) {
            const consumers = await this.findAPIConsumers(api, context);
            cascadeImpact.affectedAPIs.push({
                api: api,
                consumers: consumers,
                breakingChanges: this.assessBreakingChanges(api, command)
            });
        }

        // Analyze data flow changes
        cascadeImpact.dataFlowChanges = await this.analyzeDataFlowChanges(command, context);

        // Performance impact assessment
        cascadeImpact.performanceImpact = await this.assessPerformanceImpact(command, context);

        // Security implications
        cascadeImpact.securityImplications = await this.assessSecurityImplications(command, context);

        return cascadeImpact;
    }

    async assessRisk(command, context) {
        const riskFactors = {
            // Technical risk factors
            complexity: this.assessComplexityRisk(command),
            dependencies: this.assessDependencyRisk(command, context),
            newTechnology: this.assessNewTechnologyRisk(command),
            dataIntegrity: this.assessDataIntegrityRisk(command),
            
            // Business risk factors
            userImpact: this.assessUserImpact(command, context),
            businessContinuity: this.assessBusinessContinuity(command, context),
            compliance: this.assessComplianceRisk(command),
            
            // Historical risk factors
            similarChanges: await this.analyzeSimilarChanges(command),
            teamExperience: this.assessTeamExperience(command, context)
        };

        // Calculate overall risk score
        const riskScore = this.calculateOverallRisk(riskFactors);

        return {
            overallRisk: riskScore,
            riskLevel: this.determineRiskLevel(riskScore),
            factors: riskFactors,
            mitigation: await this.generateMitigationStrategies(riskFactors),
            recommendations: this.generateRiskRecommendations(riskFactors)
        };
    }

    async identifyAffectedComponents(command, context) {
        const components = {
            coreServices: [],
            supportServices: [],
            databases: [],
            externalAPIs: [],
            userInterfaces: [],
            infrastructure: []
        };

        // Build dependency graph if not exists
        if (!this.dependencyGraph.has(context.projectId)) {
            await this.buildDependencyGraph(context);
        }

        const graph = this.dependencyGraph.get(context.projectId);
        const directImpact = await this.analyzeDirectImpact(command, context);

        // Traverse dependency graph to find affected components
        for (const service of directImpact.services) {
            const affected = this.traverseDependencyGraph(service, graph);
            
            components.coreServices.push(...affected.coreServices);
            components.supportServices.push(...affected.supportServices);
            components.databases.push(...affected.databases);
            components.externalAPIs.push(...affected.externalAPIs);
            components.userInterfaces.push(...affected.userInterfaces);
            components.infrastructure.push(...affected.infrastructure);
        }

        // Remove duplicates and sort by impact severity
        return this.deduplicateAndSort(components);
    }

    async generateTestingRequirements(command, context) {
        const affectedComponents = await this.identifyAffectedComponents(command, context);
        const riskAssessment = await this.assessRisk(command, context);

        const testingRequirements = {
            unitTests: [],
            integrationTests: [],
            systemTests: [],
            performanceTests: [],
            securityTests: [],
            regressionTests: []
        };

        // Generate unit test requirements
        for (const service of affectedComponents.coreServices) {
            testingRequirements.unitTests.push({
                component: service,
                testCases: this.generateUnitTestCases(service, command),
                priority: this.determineTestPriority(service, riskAssessment)
            });
        }

        // Generate integration test requirements
        for (const api of affectedComponents.externalAPIs) {
            testingRequirements.integrationTests.push({
                api: api,
                testCases: this.generateIntegrationTestCases(api, command),
                priority: this.determineTestPriority(api, riskAssessment)
            });
        }

        // System tests for critical paths
        if (riskAssessment.riskLevel === 'HIGH') {
            testingRequirements.systemTests = this.generateSystemTestCases(command, context);
        }

        // Performance tests if performance impact detected
        if (riskAssessment.factors.performanceImpact.riskLevel > 0.5) {
            testingRequirements.performanceTests = this.generatePerformanceTestCases(command, context);
        }

        return testingRequirements;
    }

    async generateRollbackPlan(command, context) {
        const rollbackPlan = {
            canRollback: true,
            rollbackSteps: [],
            rollbackTime: '< 5 minutes',
            dataBackup: false,
            riskLevel: 'LOW'
        };

        // Assess rollback feasibility
        const rollbackFeasibility = await this.assessRollbackFeasibility(command, context);
        
        if (!rollbackFeasibility.feasible) {
            rollbackPlan.canRollback = false;
            rollbackPlan.reason = rollbackFeasibility.reason;
            return rollbackPlan;
        }

        // Generate rollback steps based on command type
        switch (command.type) {
            case 'CREATE_SERVICE':
                rollbackPlan.rollbackSteps = [
                    'Stop service containers',
                    'Remove service from API gateway',
                    'Remove database if created',
                    'Clean up configuration files'
                ];
                rollbackPlan.rollbackTime = '< 3 minutes';
                break;

            case 'UPDATE_SERVICE':
                rollbackPlan.rollbackSteps = [
                    'Restore previous container version',
                    'Restore previous configuration',
                    'Restore database state if needed'
                ];
                rollbackPlan.dataBackup = this.requiresDataBackup(command);
                rollbackPlan.rollbackTime = rollbackPlan.dataBackup ? '< 10 minutes' : '< 2 minutes';
                break;

            case 'DEPLOY_STACK':
                rollbackPlan.rollbackSteps = [
                    'Stop all new services',
                    'Restore previous stack configuration',
                    'Restore previous data state',
                    'Verify system integrity'
                ];
                rollbackPlan.dataBackup = true;
                rollbackPlan.rollbackTime = '< 15 minutes';
                rollbackPlan.riskLevel = 'MEDIUM';
                break;
        }

        return rollbackPlan;
    }

    formatAnalysisReport(analysis) {
        return {
            summary: {
                overallImpact: this.calculateOverallImpact(analysis),
                riskLevel: analysis.riskAssessment.riskLevel,
                recommendedAction: this.getRecommendedAction(analysis),
                estimatedDuration: this.estimateImplementationDuration(analysis)
            },
            
            impact: {
                direct: analysis.directImpact,
                cascade: analysis.cascadeImpact,
                affected: analysis.affectedComponents
            },
            
            risk: analysis.riskAssessment,
            testing: analysis.testingRequirements,
            rollback: analysis.rollbackPlan,
            implementation: analysis.implementationOrder,
            
            recommendations: this.generateRecommendations(analysis),
            
            // Change tracking
            changeId: this.generateChangeId(),
            timestamp: Date.now(),
            analyst: 'AI Brain Change Analyzer'
        };
    }

    // Record change for learning
    async recordChange(analysis, actualOutcome) {
        const changeRecord = {
            analysis: analysis,
            actualOutcome: actualOutcome,
            accuracy: this.calculateAnalysisAccuracy(analysis, actualOutcome),
            learningPoints: this.extractLearningPoints(analysis, actualOutcome),
            timestamp: Date.now()
        };

        this.changeHistory.set(analysis.changeId, changeRecord);

        // Update impact prediction models
        await this.updatePredictionModels(changeRecord);
    }

    // Helper methods
    getServiceFiles(command) {
        return [
            `services/${command.serviceName}/index.js`,
            `services/${command.serviceName}/routes.js`,
            `services/${command.serviceName}/controller.js`,
            `services/${command.serviceName}/model.js`,
            `services/${command.serviceName}/Dockerfile`
        ];
    }

    assessComplexityRisk(command) {
        const factors = {
            commandComplexity: this.getCommandComplexity(command.type),
            parameterCount: Object.keys(command).length,
            systemsInvolved: (command.systems || []).length
        };

        return Object.values(factors).reduce((a, b) => a + b, 0) / Object.keys(factors).length;
    }

    calculateOverallRisk(riskFactors) {
        const weights = {
            complexity: 0.2,
            dependencies: 0.25,
            userImpact: 0.3,
            businessContinuity: 0.25
        };

        let totalRisk = 0;
        for (const [factor, weight] of Object.entries(weights)) {
            if (riskFactors[factor]) {
                totalRisk += riskFactors[factor] * weight;
            }
        }

        return Math.min(1.0, totalRisk);
    }

    determineRiskLevel(riskScore) {
        if (riskScore < 0.3) return 'LOW';
        if (riskScore < 0.6) return 'MEDIUM';
        if (riskScore < 0.8) return 'HIGH';
        return 'CRITICAL';
    }
}

module.exports = { ChangeImpactAnalyzer };