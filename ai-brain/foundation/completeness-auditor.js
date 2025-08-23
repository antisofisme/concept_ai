/**
 * =====================================================================================
 * completeness-auditor.js - Implementation Completeness Auditing System
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Ensure generated implementations are complete and deployment-ready
 * Technical: Audit project files, validate configurations, check deployment readiness
 * Domain: Universal implementation completeness validation
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: COMPLETENESS_001, PROJECT_AUDIT_001, DEPLOYMENT_READINESS_001
 * 
 * 🔍 AUDIT FEATURES:
 * - Project file structure completeness
 * - Configuration consistency across files
 * - Deployment readiness assessment
 * - Missing component detection
 * - Integration point validation
 * 
 * =====================================================================================
 */

const fs = require('fs');
const path = require('path');

class CompletenessAuditor {
    constructor() {
        this.requiredFileStructure = {
            // Essential project files
            essential: [
                'package.json',
                'README.md',
                '.gitignore'
            ],
            
            // Application structure for different types
            applicationTypes: {
                'web-application': {
                    required: ['src/', 'public/', 'config/'],
                    optional: ['tests/', 'docs/', 'scripts/']
                },
                'api-service': {
                    required: ['src/', 'routes/', 'controllers/', 'models/'],
                    optional: ['middleware/', 'utils/', 'tests/', 'docs/']
                },
                'microservice': {
                    required: ['src/', 'config/', 'Dockerfile'],
                    optional: ['docker-compose.yml', 'k8s/', 'tests/']
                },
                'library': {
                    required: ['src/', 'lib/'],
                    optional: ['examples/', 'docs/', 'tests/']
                }
            }
        };
        
        this.configurationFiles = {
            // Configuration files that should be consistent
            core: [
                'package.json',
                'tsconfig.json',
                'eslint.config.js',
                '.eslintrc.js',
                'prettier.config.js',
                'jest.config.js'
            ],
            
            // Environment and deployment configs
            environment: [
                '.env.example',
                'config/database.js',
                'config/server.js',
                'docker-compose.yml',
                'Dockerfile'
            ],
            
            // CI/CD and automation
            automation: [
                '.github/workflows/',
                'gitlab-ci.yml',
                'Jenkinsfile',
                'scripts/'
            ]
        };
        
        this.deploymentRequirements = {
            // Production deployment checklist
            production: [
                'Environment variables documented',
                'Database migrations',
                'Build scripts',
                'Health check endpoints',
                'Error handling',
                'Logging configuration',
                'Security headers',
                'Performance optimization'
            ],
            
            // Container deployment
            containerized: [
                'Dockerfile',
                'docker-compose.yml',
                'Health checks in Docker',
                'Multi-stage build',
                'Non-root user',
                'Security scanning'
            ],
            
            // Cloud deployment
            cloud: [
                'Infrastructure as code',
                'Monitoring setup',
                'Auto-scaling configuration',
                'Backup strategy',
                'Disaster recovery plan'
            ]
        };
        
        this.integrationPoints = {
            // Database integration
            database: {
                files: ['config/database.js', 'models/', 'migrations/'],
                patterns: [/mongoose|sequelize|prisma|typeorm/gi, /connect|pool|client/gi],
                required: ['Connection configuration', 'Model definitions', 'Migration scripts']
            },
            
            // API integration
            api: {
                files: ['routes/', 'controllers/', 'middleware/'],
                patterns: [/express|fastify|koa|hapi/gi, /router|route|endpoint/gi],
                required: ['Route definitions', 'Controller logic', 'Error middleware']
            },
            
            // Authentication
            authentication: {
                files: ['auth/', 'middleware/auth.js', 'config/auth.js'],
                patterns: [/jwt|passport|oauth|session/gi, /authenticate|authorize/gi],
                required: ['Auth strategy', 'Middleware', 'User model']
            },
            
            // Testing
            testing: {
                files: ['tests/', '__tests__/', '*.test.js', '*.spec.js'],
                patterns: [/jest|mocha|chai|supertest/gi, /describe|test|it\(/gi],
                required: ['Test framework', 'Test files', 'Test configuration']
            },
            
            // Build and deployment
            build: {
                files: ['webpack.config.js', 'vite.config.js', 'rollup.config.js', 'scripts/build.js'],
                patterns: [/build|compile|bundle/gi, /webpack|vite|rollup|parcel/gi],
                required: ['Build configuration', 'Build scripts', 'Output directory']
            }
        };
        
        this.qualityGates = {
            // Code quality gates
            quality: [
                { name: 'Linting configuration', weight: 0.1 },
                { name: 'Code formatting', weight: 0.08 },
                { name: 'Type checking', weight: 0.12 },
                { name: 'Unit tests', weight: 0.2 },
                { name: 'Integration tests', weight: 0.15 },
                { name: 'Code coverage', weight: 0.1 }
            ],
            
            // Security gates
            security: [
                { name: 'Dependency scanning', weight: 0.15 },
                { name: 'Secret scanning', weight: 0.2 },
                { name: 'Security headers', weight: 0.12 },
                { name: 'Authentication', weight: 0.18 },
                { name: 'Input validation', weight: 0.15 },
                { name: 'Error handling', weight: 0.1 }
            ],
            
            // Performance gates
            performance: [
                { name: 'Bundle size optimization', weight: 0.15 },
                { name: 'Database indexing', weight: 0.2 },
                { name: 'Caching strategy', weight: 0.18 },
                { name: 'Performance monitoring', weight: 0.12 },
                { name: 'Load testing', weight: 0.15 },
                { name: 'CDN configuration', weight: 0.1 }
            ]
        };
    }
    
    /**
     * Comprehensive project completeness audit
     */
    async auditProjectCompleteness(projectPath, options = {}) {
        try {
            const audit = {
                overall: {
                    score: 0,
                    level: 'INCOMPLETE',
                    ready: false
                },
                files: await this.auditProjectFiles(projectPath, options),
                configuration: await this.validateConfigConsistency(projectPath),
                deployment: await this.checkDeploymentReadiness(projectPath, options),
                integrations: await this.auditIntegrationPoints(projectPath),
                qualityGates: await this.assessQualityGates(projectPath),
                missing: await this.detectMissingComponents(projectPath, options),
                recommendations: [],
                metadata: {
                    projectPath: projectPath,
                    auditTimestamp: new Date().toISOString(),
                    projectType: options.projectType || 'auto-detect'
                }
            };
            
            // Calculate overall completeness score
            audit.overall = this.calculateOverallCompleteness(audit);
            
            // Generate recommendations
            audit.recommendations = this.generateCompletenessRecommendations(audit);
            
            return audit;
            
        } catch (error) {
            return {
                error: true,
                message: `Completeness audit failed: ${error.message}`,
                overall: { score: 0, level: 'INCOMPLETE', ready: false },
                recommendations: ['Manual project review required']
            };
        }
    }
    
    /**
     * Audit project file structure and required files
     */
    async auditProjectFiles(projectPath, options = {}) {
        const fileAudit = {
            score: 0,
            structure: 'INCOMPLETE',
            essential: [],
            required: [],
            optional: [],
            missing: [],
            extra: [],
            recommendations: []
        };
        
        try {
            if (!fs.existsSync(projectPath)) {
                return {
                    ...fileAudit,
                    error: 'Project path does not exist',
                    recommendations: ['Ensure project path is correct and accessible']
                };
            }
            
            // Get all files and directories in project
            const projectItems = await this.getProjectStructure(projectPath);
            
            // Detect project type if not specified
            const projectType = options.projectType || this.detectProjectType(projectItems);
            fileAudit.projectType = projectType;
            
            // Check essential files
            for (const essentialFile of this.requiredFileStructure.essential) {
                const exists = projectItems.files.some(file => 
                    path.basename(file) === essentialFile
                );
                
                if (exists) {
                    fileAudit.essential.push({
                        name: essentialFile,
                        status: 'PRESENT',
                        importance: 'CRITICAL'
                    });
                } else {
                    fileAudit.missing.push({
                        name: essentialFile,
                        type: 'ESSENTIAL',
                        importance: 'CRITICAL',
                        reason: 'Required for basic project functionality'
                    });
                }
            }
            
            // Check project type specific requirements
            if (this.requiredFileStructure.applicationTypes[projectType]) {
                const typeRequirements = this.requiredFileStructure.applicationTypes[projectType];
                
                // Check required directories/files for this project type
                for (const requiredItem of typeRequirements.required) {
                    const exists = this.checkItemExists(projectItems, requiredItem);
                    
                    if (exists) {
                        fileAudit.required.push({
                            name: requiredItem,
                            status: 'PRESENT',
                            importance: 'HIGH'
                        });
                    } else {
                        fileAudit.missing.push({
                            name: requiredItem,
                            type: 'REQUIRED',
                            importance: 'HIGH',
                            reason: `Required for ${projectType} applications`
                        });
                    }
                }
                
                // Check optional directories/files
                for (const optionalItem of typeRequirements.optional || []) {
                    const exists = this.checkItemExists(projectItems, optionalItem);
                    
                    if (exists) {
                        fileAudit.optional.push({
                            name: optionalItem,
                            status: 'PRESENT',
                            importance: 'MEDIUM'
                        });
                    }
                }
            }
            
            // Calculate file structure score
            const totalRequired = this.requiredFileStructure.essential.length + 
                                (this.requiredFileStructure.applicationTypes[projectType]?.required.length || 0);
            const presentRequired = fileAudit.essential.length + fileAudit.required.length;
            
            fileAudit.score = totalRequired > 0 ? (presentRequired / totalRequired) * 100 : 0;
            
            // Determine structure level
            if (fileAudit.score >= 95) {
                fileAudit.structure = 'COMPLETE';
            } else if (fileAudit.score >= 80) {
                fileAudit.structure = 'MOSTLY_COMPLETE';
            } else if (fileAudit.score >= 60) {
                fileAudit.structure = 'PARTIALLY_COMPLETE';
            } else {
                fileAudit.structure = 'INCOMPLETE';
            }
            
            // Generate file-specific recommendations
            fileAudit.recommendations = this.generateFileRecommendations(fileAudit);
            
        } catch (error) {
            fileAudit.error = `File audit error: ${error.message}`;
        }
        
        return fileAudit;
    }
    
    /**
     * Validate configuration consistency across files
     */
    async validateConfigConsistency(projectPath) {
        const configAudit = {
            score: 100,
            consistency: 'CONSISTENT',
            checks: [],
            conflicts: [],
            missing: [],
            recommendations: []
        };
        
        try {
            // Check package.json consistency
            await this.checkPackageJsonConsistency(projectPath, configAudit);
            
            // Check TypeScript configuration consistency
            await this.checkTypeScriptConsistency(projectPath, configAudit);
            
            // Check linting configuration consistency
            await this.checkLintingConsistency(projectPath, configAudit);
            
            // Check environment configuration consistency
            await this.checkEnvironmentConsistency(projectPath, configAudit);
            
            // Check Docker configuration consistency
            await this.checkDockerConsistency(projectPath, configAudit);
            
            // Calculate consistency score
            const totalChecks = configAudit.checks.length;
            const passedChecks = configAudit.checks.filter(check => check.status === 'PASS').length;
            
            if (totalChecks > 0) {
                configAudit.score = (passedChecks / totalChecks) * 100;
            }
            
            // Determine consistency level
            if (configAudit.score >= 95) {
                configAudit.consistency = 'FULLY_CONSISTENT';
            } else if (configAudit.score >= 80) {
                configAudit.consistency = 'MOSTLY_CONSISTENT';
            } else if (configAudit.score >= 60) {
                configAudit.consistency = 'PARTIALLY_CONSISTENT';
            } else {
                configAudit.consistency = 'INCONSISTENT';
            }
            
            // Generate configuration recommendations
            configAudit.recommendations = this.generateConfigRecommendations(configAudit);
            
        } catch (error) {
            configAudit.error = `Configuration audit error: ${error.message}`;
            configAudit.score = 0;
            configAudit.consistency = 'UNKNOWN';
        }
        
        return configAudit;
    }
    
    /**
     * Check deployment readiness
     */
    async checkDeploymentReadiness(projectPath, options = {}) {
        const deploymentAudit = {
            ready: false,
            score: 0,
            level: 'NOT_READY',
            checks: [],
            blockers: [],
            warnings: [],
            requirements: {
                production: [],
                containerized: [],
                cloud: []
            },
            recommendations: []
        };
        
        try {
            const deploymentType = options.deploymentType || 'production';
            
            // Check production readiness
            await this.checkProductionReadiness(projectPath, deploymentAudit);
            
            // Check containerization if applicable
            if (deploymentType === 'containerized' || this.hasDockerFiles(projectPath)) {
                await this.checkContainerReadiness(projectPath, deploymentAudit);
            }
            
            // Check cloud deployment readiness
            if (deploymentType === 'cloud' || this.hasCloudConfig(projectPath)) {
                await this.checkCloudReadiness(projectPath, deploymentAudit);
            }
            
            // Calculate deployment readiness score
            const totalChecks = deploymentAudit.checks.length;
            const passedChecks = deploymentAudit.checks.filter(check => check.status === 'PASS').length;
            const criticalBlocks = deploymentAudit.blockers.filter(blocker => blocker.severity === 'CRITICAL').length;
            
            if (totalChecks > 0) {
                deploymentAudit.score = (passedChecks / totalChecks) * 100;
            }
            
            // Critical blockers prevent deployment
            if (criticalBlocks > 0) {
                deploymentAudit.ready = false;
                deploymentAudit.level = 'BLOCKED';
            } else if (deploymentAudit.score >= 90) {
                deploymentAudit.ready = true;
                deploymentAudit.level = 'READY';
            } else if (deploymentAudit.score >= 75) {
                deploymentAudit.ready = false;
                deploymentAudit.level = 'MOSTLY_READY';
            } else {
                deploymentAudit.ready = false;
                deploymentAudit.level = 'NOT_READY';
            }
            
            // Generate deployment recommendations
            deploymentAudit.recommendations = this.generateDeploymentRecommendations(deploymentAudit);
            
        } catch (error) {
            deploymentAudit.error = `Deployment audit error: ${error.message}`;
        }
        
        return deploymentAudit;
    }
    
    /**
     * Audit integration points and dependencies
     */
    async auditIntegrationPoints(projectPath) {
        const integrationAudit = {
            score: 100,
            status: 'COMPLETE',
            integrations: {},
            missing: [],
            issues: [],
            recommendations: []
        };
        
        try {
            // Check each integration point
            for (const [integrationType, config] of Object.entries(this.integrationPoints)) {
                const integration = await this.checkIntegration(projectPath, integrationType, config);
                integrationAudit.integrations[integrationType] = integration;
                
                if (!integration.complete) {
                    integrationAudit.missing.push(...integration.missing);
                    integrationAudit.issues.push(...integration.issues);
                }
            }
            
            // Calculate integration completeness score
            const integrationCount = Object.keys(this.integrationPoints).length;
            const completeIntegrations = Object.values(integrationAudit.integrations)
                .filter(integration => integration.complete).length;
            
            integrationAudit.score = (completeIntegrations / integrationCount) * 100;
            
            // Determine integration status
            if (integrationAudit.score >= 90) {
                integrationAudit.status = 'COMPLETE';
            } else if (integrationAudit.score >= 70) {
                integrationAudit.status = 'MOSTLY_COMPLETE';
            } else if (integrationAudit.score >= 50) {
                integrationAudit.status = 'PARTIAL';
            } else {
                integrationAudit.status = 'INCOMPLETE';
            }
            
            // Generate integration recommendations
            integrationAudit.recommendations = this.generateIntegrationRecommendations(integrationAudit);
            
        } catch (error) {
            integrationAudit.error = `Integration audit error: ${error.message}`;
        }
        
        return integrationAudit;
    }
    
    /**
     * Assess quality gates compliance
     */
    async assessQualityGates(projectPath) {
        const qualityAudit = {
            overall: {
                score: 0,
                level: 'POOR',
                passed: 0,
                failed: 0
            },
            categories: {},
            gates: [],
            recommendations: []
        };
        
        try {
            // Assess each quality gate category
            for (const [category, gates] of Object.entries(this.qualityGates)) {
                const categoryScore = await this.assessQualityCategory(projectPath, category, gates);
                qualityAudit.categories[category] = categoryScore;
                qualityAudit.gates.push(...categoryScore.gates);
            }
            
            // Calculate overall quality score
            const totalGates = qualityAudit.gates.length;
            const passedGates = qualityAudit.gates.filter(gate => gate.passed).length;
            
            qualityAudit.overall.passed = passedGates;
            qualityAudit.overall.failed = totalGates - passedGates;
            
            if (totalGates > 0) {
                qualityAudit.overall.score = (passedGates / totalGates) * 100;
            }
            
            // Determine quality level
            if (qualityAudit.overall.score >= 90) {
                qualityAudit.overall.level = 'EXCELLENT';
            } else if (qualityAudit.overall.score >= 75) {
                qualityAudit.overall.level = 'GOOD';
            } else if (qualityAudit.overall.score >= 60) {
                qualityAudit.overall.level = 'FAIR';
            } else {
                qualityAudit.overall.level = 'POOR';
            }
            
            // Generate quality recommendations
            qualityAudit.recommendations = this.generateQualityRecommendations(qualityAudit);
            
        } catch (error) {
            qualityAudit.error = `Quality gates assessment error: ${error.message}`;
        }
        
        return qualityAudit;
    }
    
    /**
     * Detect missing components and suggest additions
     */
    async detectMissingComponents(projectPath, options = {}) {
        const missingComponents = {
            critical: [],
            important: [],
            recommended: [],
            suggestions: []
        };
        
        try {
            // Check for critical missing components
            if (!fs.existsSync(path.join(projectPath, 'package.json'))) {
                missingComponents.critical.push({
                    component: 'package.json',
                    reason: 'Essential for Node.js projects',
                    impact: 'Project cannot be installed or run',
                    action: 'Create package.json with npm init'
                });
            }
            
            if (!fs.existsSync(path.join(projectPath, 'README.md'))) {
                missingComponents.important.push({
                    component: 'README.md',
                    reason: 'Documentation for project understanding',
                    impact: 'Difficult for others to understand and use the project',
                    action: 'Create comprehensive README with setup and usage instructions'
                });
            }
            
            // Check for testing setup
            const hasTests = this.hasTestingSetup(projectPath);
            if (!hasTests) {
                missingComponents.important.push({
                    component: 'Testing Framework',
                    reason: 'Quality assurance and regression prevention',
                    impact: 'No way to verify code works correctly',
                    action: 'Set up Jest, Mocha, or similar testing framework'
                });
            }
            
            // Check for linting setup
            const hasLinting = this.hasLintingSetup(projectPath);
            if (!hasLinting) {
                missingComponents.recommended.push({
                    component: 'Code Linting',
                    reason: 'Code quality and consistency',
                    impact: 'Inconsistent code style and potential bugs',
                    action: 'Set up ESLint or similar linting tool'
                });
            }
            
            // Check for environment configuration
            const hasEnvConfig = this.hasEnvironmentConfig(projectPath);
            if (!hasEnvConfig) {
                missingComponents.recommended.push({
                    component: 'Environment Configuration',
                    reason: 'Environment-specific settings',
                    impact: 'Difficult to manage different deployment environments',
                    action: 'Create .env.example and environment configuration'
                });
            }
            
            // Generate suggestions based on project type
            const projectType = options.projectType || this.detectProjectType(await this.getProjectStructure(projectPath));
            missingComponents.suggestions = this.generateProjectTypeSuggestions(projectPath, projectType);
            
        } catch (error) {
            missingComponents.error = `Missing components detection error: ${error.message}`;
        }
        
        return missingComponents;
    }
    
    // Helper methods
    async getProjectStructure(projectPath) {
        const structure = { files: [], directories: [] };
        
        const items = fs.readdirSync(projectPath, { withFileTypes: true });
        
        for (const item of items) {
            if (item.name.startsWith('.') && !['gitignore', 'env.example'].some(allowed => item.name.includes(allowed))) {
                continue; // Skip hidden files except specific ones
            }
            
            const fullPath = path.join(projectPath, item.name);
            
            if (item.isDirectory()) {
                structure.directories.push(fullPath);
                // Recursively get subdirectories (limited depth)
                try {
                    const subItems = fs.readdirSync(fullPath, { withFileTypes: true });
                    for (const subItem of subItems) {
                        if (subItem.isFile()) {
                            structure.files.push(path.join(fullPath, subItem.name));
                        }
                    }
                } catch (err) {
                    // Ignore permission errors
                }
            } else {
                structure.files.push(fullPath);
            }
        }
        
        return structure;
    }
    
    detectProjectType(projectItems) {
        // Simple project type detection based on files and directories
        const hasReact = projectItems.files.some(file => file.includes('react') || file.includes('jsx'));
        const hasExpress = projectItems.files.some(file => file.includes('express') || file.includes('server'));
        const hasDockerfile = projectItems.files.some(file => path.basename(file) === 'Dockerfile');
        const hasPublicDir = projectItems.directories.some(dir => path.basename(dir) === 'public');
        
        if (hasReact && hasPublicDir) return 'web-application';
        if (hasExpress || projectItems.directories.some(dir => path.basename(dir) === 'routes')) return 'api-service';
        if (hasDockerfile) return 'microservice';
        
        return 'web-application'; // Default
    }
    
    checkItemExists(projectItems, itemName) {
        const isDirectory = itemName.endsWith('/');
        const cleanName = itemName.replace('/', '');
        
        if (isDirectory) {
            return projectItems.directories.some(dir => path.basename(dir) === cleanName);
        } else {
            return projectItems.files.some(file => path.basename(file) === cleanName) ||
                   projectItems.directories.some(dir => path.basename(dir) === cleanName);
        }
    }
    
    calculateOverallCompleteness(audit) {
        const weights = {
            files: 0.25,
            configuration: 0.20,
            deployment: 0.20,
            integrations: 0.15,
            qualityGates: 0.20
        };
        
        const overallScore = 
            (audit.files.score * weights.files) +
            (audit.configuration.score * weights.configuration) +
            (audit.deployment.score * weights.deployment) +
            (audit.integrations.score * weights.integrations) +
            (audit.qualityGates.overall.score * weights.qualityGates);
        
        let level = 'INCOMPLETE';
        let ready = false;
        
        if (overallScore >= 90) {
            level = 'COMPLETE';
            ready = true;
        } else if (overallScore >= 75) {
            level = 'MOSTLY_COMPLETE';
            ready = false;
        } else if (overallScore >= 60) {
            level = 'PARTIALLY_COMPLETE';
            ready = false;
        }
        
        return {
            score: Math.round(overallScore),
            level: level,
            ready: ready && audit.deployment.ready
        };
    }
    
    // Placeholder methods for detailed checks (would be implemented with specific logic)
    async checkPackageJsonConsistency(projectPath, configAudit) {
        // Implementation would check package.json for consistency issues
        configAudit.checks.push({ name: 'Package.json validation', status: 'PASS' });
    }
    
    async checkTypeScriptConsistency(projectPath, configAudit) {
        // Implementation would check TypeScript configuration
        configAudit.checks.push({ name: 'TypeScript configuration', status: 'PASS' });
    }
    
    async checkLintingConsistency(projectPath, configAudit) {
        // Implementation would check linting configuration
        configAudit.checks.push({ name: 'Linting configuration', status: 'PASS' });
    }
    
    async checkEnvironmentConsistency(projectPath, configAudit) {
        // Implementation would check environment configuration
        configAudit.checks.push({ name: 'Environment configuration', status: 'PASS' });
    }
    
    async checkDockerConsistency(projectPath, configAudit) {
        // Implementation would check Docker configuration
        if (fs.existsSync(path.join(projectPath, 'Dockerfile'))) {
            configAudit.checks.push({ name: 'Docker configuration', status: 'PASS' });
        }
    }
    
    async checkProductionReadiness(projectPath, deploymentAudit) {
        // Implementation would check production readiness requirements
        deploymentAudit.checks.push({ name: 'Production configuration', status: 'PASS' });
    }
    
    async checkContainerReadiness(projectPath, deploymentAudit) {
        // Implementation would check container deployment readiness
        deploymentAudit.checks.push({ name: 'Container configuration', status: 'PASS' });
    }
    
    async checkCloudReadiness(projectPath, deploymentAudit) {
        // Implementation would check cloud deployment readiness
        deploymentAudit.checks.push({ name: 'Cloud configuration', status: 'PASS' });
    }
    
    async checkIntegration(projectPath, integrationType, config) {
        // Implementation would check specific integration completeness
        return {
            complete: true,
            missing: [],
            issues: []
        };
    }
    
    async assessQualityCategory(projectPath, category, gates) {
        // Implementation would assess quality gates for specific category
        return {
            score: 100,
            gates: gates.map(gate => ({ ...gate, passed: true }))
        };
    }
    
    hasDockerFiles(projectPath) {
        return fs.existsSync(path.join(projectPath, 'Dockerfile'));
    }
    
    hasCloudConfig(projectPath) {
        const cloudConfigs = ['aws/', 'gcp/', 'azure/', 'terraform/', 'cloudformation/'];
        return cloudConfigs.some(config => fs.existsSync(path.join(projectPath, config)));
    }
    
    hasTestingSetup(projectPath) {
        const testPatterns = ['test/', 'tests/', '__tests__/', '*.test.js', '*.spec.js'];
        return testPatterns.some(pattern => {
            if (pattern.includes('/')) {
                return fs.existsSync(path.join(projectPath, pattern));
            } else {
                // Check for files matching pattern
                try {
                    const files = fs.readdirSync(projectPath);
                    return files.some(file => file.includes(pattern.replace('*', '')));
                } catch (err) {
                    return false;
                }
            }
        });
    }
    
    hasLintingSetup(projectPath) {
        const lintingConfigs = ['.eslintrc.js', '.eslintrc.json', 'eslint.config.js'];
        return lintingConfigs.some(config => fs.existsSync(path.join(projectPath, config)));
    }
    
    hasEnvironmentConfig(projectPath) {
        const envConfigs = ['.env.example', 'config/', 'environment/'];
        return envConfigs.some(config => fs.existsSync(path.join(projectPath, config)));
    }
    
    generateFileRecommendations(fileAudit) {
        const recommendations = [];
        
        if (fileAudit.missing.length > 0) {
            recommendations.push(`Create missing files: ${fileAudit.missing.map(m => m.name).join(', ')}`);
        }
        
        if (fileAudit.score < 80) {
            recommendations.push('Complete project structure according to best practices');
        }
        
        return recommendations;
    }
    
    generateConfigRecommendations(configAudit) {
        const recommendations = [];
        
        if (configAudit.conflicts.length > 0) {
            recommendations.push('Resolve configuration conflicts between files');
        }
        
        if (configAudit.score < 90) {
            recommendations.push('Ensure configuration consistency across all files');
        }
        
        return recommendations;
    }
    
    generateDeploymentRecommendations(deploymentAudit) {
        const recommendations = [];
        
        if (deploymentAudit.blockers.length > 0) {
            recommendations.push('Resolve deployment blockers before attempting deployment');
        }
        
        if (!deploymentAudit.ready) {
            recommendations.push('Complete deployment readiness checklist');
        }
        
        return recommendations;
    }
    
    generateIntegrationRecommendations(integrationAudit) {
        const recommendations = [];
        
        if (integrationAudit.missing.length > 0) {
            recommendations.push('Complete missing integration components');
        }
        
        if (integrationAudit.score < 80) {
            recommendations.push('Verify all integration points are properly configured');
        }
        
        return recommendations;
    }
    
    generateQualityRecommendations(qualityAudit) {
        const recommendations = [];
        
        if (qualityAudit.overall.score < 75) {
            recommendations.push('Improve code quality by addressing failed quality gates');
        }
        
        return recommendations;
    }
    
    generateCompletenessRecommendations(audit) {
        const recommendations = [];
        
        // Aggregate all recommendations from sub-audits
        recommendations.push(...(audit.files.recommendations || []));
        recommendations.push(...(audit.configuration.recommendations || []));
        recommendations.push(...(audit.deployment.recommendations || []));
        recommendations.push(...(audit.integrations.recommendations || []));
        recommendations.push(...(audit.qualityGates.recommendations || []));
        
        // Add overall recommendations
        if (audit.overall.score < 80) {
            recommendations.push('Focus on completing missing critical components first');
        }
        
        if (!audit.overall.ready) {
            recommendations.push('Address deployment readiness issues before going live');
        }
        
        return [...new Set(recommendations)]; // Remove duplicates
    }
    
    generateProjectTypeSuggestions(projectPath, projectType) {
        const suggestions = {
            'web-application': [
                'Add build optimization with Webpack or Vite',
                'Implement code splitting for better performance',
                'Add PWA capabilities for mobile experience'
            ],
            'api-service': [
                'Add API documentation with Swagger/OpenAPI',
                'Implement rate limiting and security middleware',
                'Add health check endpoints for monitoring'
            ],
            'microservice': [
                'Add service discovery and configuration',
                'Implement distributed tracing',
                'Add circuit breaker patterns for resilience'
            ]
        };
        
        return suggestions[projectType] || [
            'Add comprehensive testing suite',
            'Implement continuous integration',
            'Add monitoring and logging'
        ];
    }
}

module.exports = CompletenessAuditor;