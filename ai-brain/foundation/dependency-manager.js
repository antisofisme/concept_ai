// AI Brain - Dependency & Version Management System
// Handles library compatibility, version conflicts, and dependency resolution

const fs = require('fs').promises;
const path = require('path');

class DependencyManager {
    constructor() {
        this.dependencyDatabase = new Map();
        this.versionCompatibility = new Map();
        this.knownIssues = new Map();
        this.resolutionStrategies = new Map();
        this.libraryAlternatives = new Map();
        
        this.compatibilityRules = {
            nodejs: {
                '18.x': { compatible: ['16.x', '17.x', '18.x'], recommended: '18.19.0' },
                '16.x': { compatible: ['14.x', '16.x'], recommended: '16.20.2' },
                '14.x': { compatible: ['14.x'], recommended: '14.21.3' }
            },
            frameworks: {
                express: {
                    '4.x': { node: '>=12.0.0', compatible: ['4.18.x'], security: 'secure' },
                    '5.x': { node: '>=18.0.0', compatible: ['5.0.x'], security: 'beta' }
                },
                react: {
                    '18.x': { node: '>=14.0.0', compatible: ['17.x', '18.x'] },
                    '17.x': { node: '>=12.0.0', compatible: ['16.x', '17.x'] }
                }
            }
        };

        this.initializeDependencyManager();
    }

    // 🔍 Analyze dependencies and detect conflicts
    async analyzeDependencies(projectContext) {
        const analysis = {
            isCompatible: true,
            conflicts: [],
            warnings: [],
            recommendations: [],
            alternatives: [],
            resolutions: [],
            securityIssues: [],
            performanceImpacts: [],
            timestamp: Date.now()
        };

        try {
            // 1. Check package.json dependencies
            await this.analyzePackageJson(projectContext, analysis);
            
            // 2. Check version compatibility matrix
            await this.checkVersionCompatibility(projectContext, analysis);
            
            // 3. Check for known security vulnerabilities
            await this.checkSecurityVulnerabilities(projectContext, analysis);
            
            // 4. Check for performance implications
            await this.checkPerformanceImpacts(projectContext, analysis);
            
            // 5. Suggest alternatives for problematic dependencies
            await this.suggestAlternatives(projectContext, analysis);
            
            // 6. Generate resolution strategies
            await this.generateResolutionStrategies(projectContext, analysis);
            
            // 7. Check ecosystem compatibility
            await this.checkEcosystemCompatibility(projectContext, analysis);

            analysis.isCompatible = analysis.conflicts.length === 0;
            
            return analysis;

        } catch (error) {
            analysis.isCompatible = false;
            analysis.conflicts.push({
                type: 'ANALYSIS_ERROR',
                severity: 'CRITICAL',
                message: `Dependency analysis failed: ${error.message}`,
                suggestion: 'Check project configuration and try again'
            });
            return analysis;
        }
    }

    // Analyze package.json for dependency issues
    async analyzePackageJson(projectContext, analysis) {
        const packageJson = projectContext.packageJson || await this.loadPackageJson(projectContext.projectPath);
        
        if (!packageJson) {
            analysis.warnings.push({
                type: 'MISSING_PACKAGE_JSON',
                message: 'No package.json found',
                suggestion: 'Create package.json with proper dependency declarations'
            });
            return;
        }

        const dependencies = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies,
            ...packageJson.peerDependencies
        };

        // Check each dependency
        for (const [name, version] of Object.entries(dependencies)) {
            await this.analyzeSingleDependency(name, version, analysis);
        }

        // Check Node.js version compatibility
        if (packageJson.engines?.node) {
            await this.checkNodeVersionCompatibility(packageJson.engines.node, dependencies, analysis);
        }
    }

    // Analyze single dependency for issues
    async analyzeSingleDependency(name, version, analysis) {
        try {
            // Check if dependency is known problematic
            const knownIssue = this.knownIssues.get(name);
            if (knownIssue) {
                analysis.warnings.push({
                    type: 'KNOWN_ISSUE',
                    dependency: name,
                    version: version,
                    issue: knownIssue.description,
                    severity: knownIssue.severity,
                    suggestion: knownIssue.solution,
                    alternative: knownIssue.alternative
                });
            }

            // Check version format
            if (!this.isValidVersionFormat(version)) {
                analysis.conflicts.push({
                    type: 'INVALID_VERSION_FORMAT',
                    dependency: name,
                    version: version,
                    severity: 'HIGH',
                    message: `Invalid version format for ${name}: ${version}`,
                    suggestion: 'Use semantic versioning (e.g., ^1.2.3, ~1.2.3, 1.2.3)'
                });
            }

            // Check for wildcard versions (dangerous)
            if (version === '*' || version === 'latest') {
                analysis.warnings.push({
                    type: 'WILDCARD_VERSION',
                    dependency: name,
                    version: version,
                    message: `Wildcard version for ${name} can cause instability`,
                    suggestion: 'Pin to specific version range (e.g., ^1.2.3)'
                });
            }

            // Check for beta/alpha versions in production
            if (this.isBetaVersion(version) && !projectContext.allowBeta) {
                analysis.warnings.push({
                    type: 'BETA_VERSION',
                    dependency: name,
                    version: version,
                    message: `Beta version of ${name} may not be production-ready`,
                    suggestion: 'Use stable version for production deployment'
                });
            }

        } catch (error) {
            analysis.warnings.push({
                type: 'DEPENDENCY_ANALYSIS_ERROR',
                dependency: name,
                message: `Failed to analyze ${name}: ${error.message}`
            });
        }
    }

    // Check version compatibility between dependencies
    async checkVersionCompatibility(projectContext, analysis) {
        const dependencies = projectContext.dependencies || {};
        const conflicts = this.findVersionConflicts(dependencies);
        
        for (const conflict of conflicts) {
            analysis.conflicts.push({
                type: 'VERSION_CONFLICT',
                severity: 'HIGH',
                dependencies: conflict.dependencies,
                conflict: conflict.description,
                impact: conflict.impact,
                suggestion: conflict.solution
            });
        }

        // Check peer dependency requirements
        await this.checkPeerDependencies(dependencies, analysis);
    }

    // Check for security vulnerabilities
    async checkSecurityVulnerabilities(projectContext, analysis) {
        const dependencies = projectContext.dependencies || {};
        
        for (const [name, version] of Object.entries(dependencies)) {
            const vulnerabilities = await this.checkPackageVulnerabilities(name, version);
            
            for (const vuln of vulnerabilities) {
                analysis.securityIssues.push({
                    type: 'SECURITY_VULNERABILITY',
                    dependency: name,
                    version: version,
                    severity: vuln.severity,
                    cve: vuln.cve,
                    description: vuln.description,
                    fixedIn: vuln.fixedIn,
                    suggestion: `Update ${name} to version ${vuln.fixedIn} or higher`
                });
            }
        }
    }

    // Generate resolution strategies for conflicts
    async generateResolutionStrategies(projectContext, analysis) {
        for (const conflict of analysis.conflicts) {
            const strategies = await this.getResolutionStrategies(conflict);
            
            analysis.resolutions.push({
                conflict: conflict,
                strategies: strategies,
                recommended: strategies[0], // Best strategy first
                automated: strategies.filter(s => s.canAutomate),
                manual: strategies.filter(s => !s.canAutomate)
            });
        }
    }

    // Get resolution strategies for specific conflict
    async getResolutionStrategies(conflict) {
        const strategies = [];
        
        switch (conflict.type) {
            case 'VERSION_CONFLICT':
                strategies.push(
                    {
                        name: 'Version Alignment',
                        description: 'Align all dependencies to compatible versions',
                        steps: conflict.dependencies.map(dep => `Update ${dep.name} to ${dep.recommendedVersion}`),
                        risk: 'low',
                        effort: 'medium',
                        canAutomate: true,
                        command: this.generateUpdateCommand(conflict.dependencies)
                    },
                    {
                        name: 'Dependency Replacement',
                        description: 'Replace conflicting dependency with alternative',
                        steps: [`Replace ${conflict.dependencies[0].name} with ${conflict.alternative}`],
                        risk: 'medium',
                        effort: 'high',
                        canAutomate: false,
                        alternative: conflict.alternative
                    }
                );
                break;

            case 'SECURITY_VULNERABILITY':
                strategies.push(
                    {
                        name: 'Security Update',
                        description: 'Update to secure version',
                        steps: [`npm install ${conflict.dependency}@${conflict.fixedIn}`],
                        risk: 'low',
                        effort: 'low',
                        canAutomate: true,
                        urgent: true
                    },
                    {
                        name: 'Alternative Library',
                        description: 'Switch to secure alternative',
                        steps: [`Remove ${conflict.dependency}`, `Install ${this.getSecureAlternative(conflict.dependency)}`],
                        risk: 'medium',
                        effort: 'high',
                        canAutomate: false
                    }
                );
                break;

            case 'DEPRECATED_PACKAGE':
                strategies.push(
                    {
                        name: 'Migration to Maintained Alternative',
                        description: 'Migrate to actively maintained package',
                        steps: [`Remove ${conflict.dependency}`, `Install ${conflict.alternative}`, 'Update code to use new API'],
                        risk: 'medium',
                        effort: 'high',
                        canAutomate: false,
                        migrationGuide: conflict.migrationGuide
                    }
                );
                break;
        }
        
        return strategies.sort((a, b) => {
            // Sort by risk (low first) then effort (low first)
            const riskWeight = { low: 1, medium: 2, high: 3 };
            const effortWeight = { low: 1, medium: 2, high: 3 };
            
            const aScore = riskWeight[a.risk] + effortWeight[a.effort];
            const bScore = riskWeight[b.risk] + effortWeight[b.effort];
            
            return aScore - bScore;
        });
    }

    // Suggest alternatives for problematic dependencies
    async suggestAlternatives(projectContext, analysis) {
        for (const warning of analysis.warnings) {
            if (warning.type === 'KNOWN_ISSUE' || warning.type === 'DEPRECATED_PACKAGE') {
                const alternatives = this.libraryAlternatives.get(warning.dependency) || [];
                
                if (alternatives.length > 0) {
                    analysis.alternatives.push({
                        problematic: warning.dependency,
                        alternatives: alternatives.map(alt => ({
                            name: alt.name,
                            reason: alt.reason,
                            compatibility: alt.compatibility,
                            migrationEffort: alt.migrationEffort,
                            advantages: alt.advantages,
                            disadvantages: alt.disadvantages
                        }))
                    });
                }
            }
        }
    }

    // Auto-fix compatible dependency issues
    async autoFixDependencies(projectContext, analysis) {
        const fixResults = {
            applied: [],
            failed: [],
            skipped: []
        };

        for (const resolution of analysis.resolutions) {
            const strategy = resolution.recommended;
            
            if (strategy.canAutomate && strategy.risk === 'low') {
                try {
                    await this.applyResolutionStrategy(strategy, projectContext);
                    fixResults.applied.push({
                        strategy: strategy.name,
                        dependency: resolution.conflict.dependency,
                        action: strategy.command || strategy.steps[0]
                    });
                } catch (error) {
                    fixResults.failed.push({
                        strategy: strategy.name,
                        dependency: resolution.conflict.dependency,
                        error: error.message
                    });
                }
            } else {
                fixResults.skipped.push({
                    strategy: strategy.name,
                    dependency: resolution.conflict.dependency,
                    reason: strategy.risk === 'high' ? 'High risk' : 'Manual intervention required'
                });
            }
        }

        return fixResults;
    }

    // Generate dependency lock file
    async generateDependencyLock(projectContext) {
        const lockData = {
            generated: Date.now(),
            nodeVersion: process.version,
            platform: process.platform,
            dependencies: {},
            resolutions: {},
            overrides: {},
            comments: {
                purpose: 'AI-generated dependency lock for consistent builds',
                warning: 'This file ensures reproducible builds across environments'
            }
        };

        // Analyze current dependencies
        const analysis = await this.analyzeDependencies(projectContext);
        
        // Lock compatible versions
        for (const [name, version] of Object.entries(projectContext.dependencies || {})) {
            const resolvedVersion = await this.resolveOptimalVersion(name, version, analysis);
            lockData.dependencies[name] = {
                version: resolvedVersion,
                integrity: await this.getPackageIntegrity(name, resolvedVersion),
                resolved: `https://registry.npmjs.org/${name}/-/${name}-${resolvedVersion}.tgz`
            };
        }

        // Add resolutions for conflicts
        for (const resolution of analysis.resolutions) {
            if (resolution.recommended.canAutomate) {
                lockData.resolutions[resolution.conflict.dependency] = resolution.recommended.version;
            }
        }

        return lockData;
    }

    // Utility methods
    findVersionConflicts(dependencies) {
        const conflicts = [];
        // Simplified conflict detection - would implement proper semver conflict detection
        // This is a placeholder for complex version conflict logic
        return conflicts;
    }

    isValidVersionFormat(version) {
        // Check if version follows semver format
        const semverRegex = /^(\^|~|>=|<=|>|<|=)?(\d+)\.(\d+)\.(\d+)(-[a-zA-Z0-9.-]+)?(\+[a-zA-Z0-9.-]+)?$/;
        return semverRegex.test(version) || version === 'latest' || version === '*';
    }

    isBetaVersion(version) {
        return /-(alpha|beta|rc|pre|dev|next)/i.test(version);
    }

    async checkPackageVulnerabilities(name, version) {
        // Simplified vulnerability check - would integrate with npm audit or Snyk
        const knownVulns = this.knownIssues.get(name);
        return knownVulns?.vulnerabilities || [];
    }

    generateUpdateCommand(dependencies) {
        return `npm install ${dependencies.map(dep => `${dep.name}@${dep.recommendedVersion}`).join(' ')}`;
    }

    getSecureAlternative(packageName) {
        const alternatives = this.libraryAlternatives.get(packageName);
        return alternatives?.[0]?.name || 'No secure alternative found';
    }

    async loadPackageJson(projectPath) {
        try {
            const packagePath = path.join(projectPath || process.cwd(), 'package.json');
            const content = await fs.readFile(packagePath, 'utf8');
            return JSON.parse(content);
        } catch (error) {
            return null;
        }
    }

    // Initialize known issues and alternatives
    initializeDependencyManager() {
        // Known problematic packages
        this.knownIssues.set('left-pad', {
            description: 'Package was unpublished causing widespread issues',
            severity: 'HIGH',
            solution: 'Use built-in String.prototype.padStart()',
            alternative: 'Native JavaScript methods'
        });

        this.knownIssues.set('event-stream', {
            description: 'Malicious code injection in version 3.3.6',
            severity: 'CRITICAL',
            solution: 'Update to version 4.0.1 or higher',
            alternative: 'readable-stream'
        });

        // Library alternatives
        this.libraryAlternatives.set('moment', [
            {
                name: 'date-fns',
                reason: 'Smaller bundle size, tree-shakeable',
                compatibility: 'high',
                migrationEffort: 'medium',
                advantages: ['Smaller size', 'Functional approach', 'Tree-shaking'],
                disadvantages: ['Different API', 'Migration needed']
            },
            {
                name: 'dayjs',
                reason: 'Drop-in replacement with smaller size',
                compatibility: 'high',
                migrationEffort: 'low',
                advantages: ['Similar API', 'Smaller size', 'Easy migration'],
                disadvantages: ['Smaller ecosystem']
            }
        ]);

        this.libraryAlternatives.set('lodash', [
            {
                name: 'ramda',
                reason: 'Functional programming approach',
                compatibility: 'medium',
                migrationEffort: 'high',
                advantages: ['Functional', 'Immutable', 'Curried functions'],
                disadvantages: ['Different paradigm', 'Learning curve']
            },
            {
                name: 'Native ES6+',
                reason: 'Use native JavaScript methods',
                compatibility: 'high',
                migrationEffort: 'medium',
                advantages: ['No dependency', 'Better performance', 'Standard'],
                disadvantages: ['More verbose', 'Limited utility functions']
            }
        ]);

        console.log('📦 Dependency Manager initialized');
    }

    // Get comprehensive dependency report
    async getDependencyReport(projectContext) {
        const analysis = await this.analyzeDependencies(projectContext);
        
        return {
            summary: {
                total_dependencies: Object.keys(projectContext.dependencies || {}).length,
                conflicts: analysis.conflicts.length,
                security_issues: analysis.securityIssues.length,
                warnings: analysis.warnings.length,
                alternatives_available: analysis.alternatives.length
            },
            analysis: analysis,
            health_score: this.calculateDependencyHealthScore(analysis),
            recommendations: this.generateDependencyRecommendations(analysis)
        };
    }

    calculateDependencyHealthScore(analysis) {
        let score = 100;
        
        // Deduct for conflicts
        score -= analysis.conflicts.length * 20;
        
        // Deduct for security issues
        score -= analysis.securityIssues.length * 15;
        
        // Deduct for warnings
        score -= analysis.warnings.length * 5;
        
        return Math.max(0, Math.min(100, score));
    }

    generateDependencyRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.conflicts.length > 0) {
            recommendations.push({
                priority: 'HIGH',
                type: 'RESOLVE_CONFLICTS',
                message: `Resolve ${analysis.conflicts.length} dependency conflicts`,
                actions: analysis.resolutions.map(r => r.recommended.description)
            });
        }
        
        if (analysis.securityIssues.length > 0) {
            recommendations.push({
                priority: 'CRITICAL',
                type: 'SECURITY_UPDATES',
                message: `Update ${analysis.securityIssues.length} packages with security vulnerabilities`,
                actions: analysis.securityIssues.map(s => `Update ${s.dependency} to ${s.fixedIn}`)
            });
        }
        
        if (analysis.alternatives.length > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                type: 'CONSIDER_ALTERNATIVES',
                message: `Consider ${analysis.alternatives.length} package alternatives for better maintainability`,
                actions: analysis.alternatives.map(a => `Consider replacing ${a.problematic} with ${a.alternatives[0].name}`)
            });
        }
        
        return recommendations;
    }
}

module.exports = { DependencyManager };