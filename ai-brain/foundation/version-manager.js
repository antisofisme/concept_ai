// AI Brain - Version Management System
// Automated semantic versioning with AI-driven change analysis

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class VersionManager {
    constructor() {
        this.versioningRules = new Map();
        this.changeImpactMatrix = new Map();
        this.versionHistory = new Map();
        this.semanticRules = new Map();
        
        // Semantic Versioning Rules: MAJOR.MINOR.PATCH
        this.versionTypes = {
            MAJOR: {
                level: 'MAJOR',
                increment: [1, 0, 0],
                description: 'Breaking changes, incompatible API changes',
                triggers: [
                    'API_BREAKING_CHANGE',
                    'DATABASE_SCHEMA_BREAKING',
                    'ARCHITECTURE_OVERHAUL',
                    'DEPENDENCY_MAJOR_UPGRADE',
                    'CONFIG_BREAKING_CHANGE'
                ],
                impact: 'high',
                riskLevel: 'high'
            },
            MINOR: {
                level: 'MINOR', 
                increment: [0, 1, 0],
                description: 'New features, backward compatible',
                triggers: [
                    'NEW_FEATURE_ADDED',
                    'NEW_API_ENDPOINT',
                    'NEW_SERVICE_ADDED',
                    'DEPENDENCY_MINOR_UPGRADE',
                    'PERFORMANCE_IMPROVEMENT',
                    'NEW_FUNCTIONALITY'
                ],
                impact: 'medium',
                riskLevel: 'medium'
            },
            PATCH: {
                level: 'PATCH',
                increment: [0, 0, 1], 
                description: 'Bug fixes, patches, small improvements',
                triggers: [
                    'BUG_FIX',
                    'SECURITY_PATCH',
                    'DOCUMENTATION_UPDATE',
                    'CODE_REFACTORING',
                    'TEST_IMPROVEMENTS',
                    'DEPENDENCY_PATCH_UPGRADE',
                    'CONFIGURATION_TWEAK'
                ],
                impact: 'low',
                riskLevel: 'low'
            }
        };
        
        // Pre-release dan build metadata
        this.prereleaseTypes = {
            ALPHA: { stage: 'alpha', stability: 'unstable', usage: 'internal' },
            BETA: { stage: 'beta', stability: 'testing', usage: 'limited' },
            RC: { stage: 'rc', stability: 'candidate', usage: 'pre-production' }
        };
        
        this.initializeVersionManager();
    }

    // 🎯 Analyze changes and determine version increment
    async analyzeChangesAndDetermineVersion(changes, currentVersion, context) {
        const analysis = {
            currentVersion: currentVersion,
            changes: changes,
            impact: this.analyzeChangeImpact(changes),
            recommendedVersion: null,
            reasoning: [],
            changeTypes: [],
            riskAssessment: {},
            breaking: false,
            backward_compatible: true,
            timestamp: Date.now()
        };

        try {
            // 1. Classify each change
            const classifiedChanges = await this.classifyChanges(changes);
            analysis.changeTypes = classifiedChanges;
            
            // 2. Determine version increment based on highest impact
            const versionIncrement = this.determineVersionIncrement(classifiedChanges);
            analysis.recommendedVersion = this.incrementVersion(currentVersion, versionIncrement);
            
            // 3. Check for breaking changes
            analysis.breaking = this.hasBreakingChanges(classifiedChanges);
            analysis.backward_compatible = !analysis.breaking;
            
            // 4. Generate reasoning
            analysis.reasoning = this.generateVersioningReasoning(classifiedChanges, versionIncrement);
            
            // 5. Assess risk
            analysis.riskAssessment = this.assessVersionRisk(classifiedChanges, versionIncrement);
            
            // 6. Generate changelog
            analysis.changelog = await this.generateChangelog(classifiedChanges, analysis.recommendedVersion);
            
            // 7. Generate migration notes jika breaking changes
            if (analysis.breaking) {
                analysis.migrationNotes = await this.generateMigrationNotes(classifiedChanges);
            }
            
            return analysis;
            
        } catch (error) {
            analysis.error = error.message;
            analysis.recommendedVersion = this.incrementVersion(currentVersion, 'PATCH'); // Safe fallback
            return analysis;
        }
    }

    // 🔍 Classify changes by impact
    async classifyChanges(changes) {
        const classified = [];
        
        for (const change of changes) {
            const classification = {
                change: change,
                type: this.determineChangeType(change),
                impact: this.calculateChangeImpact(change),
                breakingChange: this.isBreakingChange(change),
                affectedComponents: this.getAffectedComponents(change),
                riskLevel: this.assessChangeRisk(change)
            };
            
            classified.push(classification);
        }
        
        return classified;
    }

    // 📊 Determine change type berdasarkan content
    determineChangeType(change) {
        const changeContent = change.description?.toLowerCase() || '';
        const files = change.files || [];
        const patterns = change.patterns || [];
        
        // Check for MAJOR changes (breaking)
        if (this.checkMajorChangePatterns(changeContent, files, patterns)) {
            return 'MAJOR';
        }
        
        // Check for MINOR changes (new features)
        if (this.checkMinorChangePatterns(changeContent, files, patterns)) {
            return 'MINOR';
        }
        
        // Default to PATCH
        return 'PATCH';
    }

    checkMajorChangePatterns(content, files, patterns) {
        const majorPatterns = [
            // API breaking changes
            /remove.*api|delete.*endpoint|breaking.*change/i,
            /incompatible|deprecated.*remove/i,
            
            // Database breaking changes
            /drop.*table|remove.*column|alter.*schema.*breaking/i,
            /migration.*breaking|database.*restructure/i,
            
            // Architecture changes
            /architecture.*overhaul|framework.*change|major.*refactor/i,
            /microservice.*split|service.*merge.*breaking/i,
            
            // Configuration breaking
            /config.*breaking|environment.*incompatible/i
        ];
        
        // Check file patterns
        const breakingFilePatterns = [
            /api.*v[0-9]+.*breaking/i,
            /migration.*down/i,
            /schema.*drop/i
        ];
        
        return majorPatterns.some(pattern => pattern.test(content)) ||
               breakingFilePatterns.some(pattern => 
                   files.some(file => pattern.test(file))
               );
    }

    checkMinorChangePatterns(content, files, patterns) {
        const minorPatterns = [
            // New features
            /add.*feature|new.*functionality|implement.*feature/i,
            /add.*endpoint|new.*api|extend.*api/i,
            
            // New services
            /add.*service|new.*microservice|create.*service/i,
            
            // Performance improvements
            /performance.*improvement|optimize.*performance/i,
            /speed.*improvement|efficiency.*enhancement/i,
            
            // New capabilities
            /add.*capability|enhance.*feature|extend.*functionality/i
        ];
        
        // Check file patterns
        const featureFilePatterns = [
            /feature.*new/i,
            /service.*add/i,
            /endpoint.*new/i
        ];
        
        return minorPatterns.some(pattern => pattern.test(content)) ||
               featureFilePatterns.some(pattern => 
                   files.some(file => pattern.test(file))
               );
    }

    // 🔢 Increment version berdasarkan type
    incrementVersion(currentVersion, incrementType) {
        const [major, minor, patch] = currentVersion.split('.').map(Number);
        const increment = this.versionTypes[incrementType].increment;
        
        const newMajor = major + increment[0];
        const newMinor = increment[0] > 0 ? 0 : minor + increment[1]; // Reset minor jika major increment
        const newPatch = increment[0] > 0 || increment[1] > 0 ? 0 : patch + increment[2]; // Reset patch jika major/minor increment
        
        return `${newMajor}.${newMinor}.${newPatch}`;
    }

    // 📝 Generate comprehensive changelog
    async generateChangelog(classifiedChanges, newVersion) {
        const changelog = {
            version: newVersion,
            date: new Date().toISOString().split('T')[0],
            summary: this.generateChangeSummary(classifiedChanges),
            changes: {
                breaking: [],
                features: [],
                improvements: [],
                fixes: [],
                documentation: [],
                dependencies: []
            },
            migration: null,
            contributors: [],
            statistics: this.generateChangeStatistics(classifiedChanges)
        };

        // Group changes by type
        for (const classified of classifiedChanges) {
            const change = classified.change;
            const changeEntry = {
                description: change.description,
                type: classified.type,
                impact: classified.impact,
                files: change.files || [],
                author: change.author || 'AI Assistant',
                timestamp: change.timestamp || Date.now()
            };

            if (classified.breakingChange) {
                changelog.changes.breaking.push(changeEntry);
            } else if (classified.type === 'MINOR') {
                if (this.isFeatureChange(change)) {
                    changelog.changes.features.push(changeEntry);
                } else {
                    changelog.changes.improvements.push(changeEntry);
                }
            } else if (classified.type === 'PATCH') {
                if (this.isBugFix(change)) {
                    changelog.changes.fixes.push(changeEntry);
                } else if (this.isDocumentationChange(change)) {
                    changelog.changes.documentation.push(changeEntry);
                } else if (this.isDependencyChange(change)) {
                    changelog.changes.dependencies.push(changeEntry);
                } else {
                    changelog.changes.improvements.push(changeEntry);
                }
            }
        }

        return changelog;
    }

    // 🔄 Generate migration notes untuk breaking changes
    async generateMigrationNotes(classifiedChanges) {
        const breakingChanges = classifiedChanges.filter(c => c.breakingChange);
        
        if (breakingChanges.length === 0) {
            return null;
        }

        const migrationNotes = {
            hasBreakingChanges: true,
            urgency: 'high',
            estimatedMigrationTime: this.estimateMigrationTime(breakingChanges),
            steps: [],
            risks: [],
            rollbackPlan: [],
            testing: []
        };

        for (const breaking of breakingChanges) {
            // Generate migration steps
            migrationNotes.steps.push({
                step: migrationNotes.steps.length + 1,
                description: this.generateMigrationStep(breaking),
                component: breaking.affectedComponents,
                complexity: breaking.riskLevel,
                estimatedTime: this.estimateStepTime(breaking)
            });

            // Generate risks
            migrationNotes.risks.push({
                risk: this.identifyMigrationRisk(breaking),
                severity: breaking.riskLevel,
                mitigation: this.generateRiskMitigation(breaking)
            });

            // Generate rollback steps
            migrationNotes.rollbackPlan.push({
                step: migrationNotes.rollbackPlan.length + 1,
                description: this.generateRollbackStep(breaking),
                prerequisite: breaking.change.rollbackPrerequisite
            });
        }

        return migrationNotes;
    }

    // 🎯 Auto-generate version untuk implementation
    async autoVersionImplementation(implementationPath, changes, context) {
        try {
            // 1. Read current version
            const currentVersion = await this.getCurrentVersion(implementationPath);
            
            // 2. Analyze changes
            const versionAnalysis = await this.analyzeChangesAndDetermineVersion(
                changes, 
                currentVersion, 
                context
            );
            
            // 3. Update version files
            await this.updateVersionFiles(implementationPath, versionAnalysis);
            
            // 4. Generate release notes
            const releaseNotes = await this.generateReleaseNotes(versionAnalysis);
            
            // 5. Update package.json (jika ada)
            await this.updatePackageVersion(implementationPath, versionAnalysis.recommendedVersion);
            
            // 6. Create version tag
            const versionTag = await this.createVersionTag(versionAnalysis);
            
            // 7. Record versioning activity
            await this.recordVersioningActivity(versionAnalysis, context);
            
            return {
                previousVersion: currentVersion,
                newVersion: versionAnalysis.recommendedVersion,
                versionType: versionAnalysis.changeTypes.map(c => c.type).includes('MAJOR') ? 'MAJOR' :
                           versionAnalysis.changeTypes.map(c => c.type).includes('MINOR') ? 'MINOR' : 'PATCH',
                breaking: versionAnalysis.breaking,
                changelog: versionAnalysis.changelog,
                migrationNotes: versionAnalysis.migrationNotes,
                releaseNotes: releaseNotes,
                versionTag: versionTag,
                analysis: versionAnalysis
            };
            
        } catch (error) {
            // Fallback: increment patch version
            const currentVersion = await this.getCurrentVersion(implementationPath) || '1.0.0';
            const fallbackVersion = this.incrementVersion(currentVersion, 'PATCH');
            
            return {
                previousVersion: currentVersion,
                newVersion: fallbackVersion,
                versionType: 'PATCH',
                breaking: false,
                error: error.message,
                fallback: true
            };
        }
    }

    // 📂 Update version files
    async updateVersionFiles(implementationPath, versionAnalysis) {
        const newVersion = versionAnalysis.recommendedVersion;
        const versionData = {
            version: newVersion,
            timestamp: new Date().toISOString(),
            changelog: versionAnalysis.changelog,
            migration: versionAnalysis.migrationNotes,
            ai_generated: true,
            previous_version: versionAnalysis.currentVersion,
            change_summary: versionAnalysis.reasoning
        };

        // 1. Update VERSION file
        const versionFile = path.join(implementationPath, 'VERSION');
        await fs.writeFile(versionFile, newVersion);

        // 2. Update version.json dengan detail
        const versionJsonFile = path.join(implementationPath, 'version.json');
        await fs.writeFile(versionJsonFile, JSON.stringify(versionData, null, 2));

        // 3. Update CHANGELOG.md
        const changelogFile = path.join(implementationPath, 'CHANGELOG.md');
        const changelogContent = await this.formatChangelogMarkdown(versionAnalysis.changelog);
        
        try {
            const existingChangelog = await fs.readFile(changelogFile, 'utf8');
            const newChangelog = changelogContent + '\n\n' + existingChangelog;
            await fs.writeFile(changelogFile, newChangelog);
        } catch {
            await fs.writeFile(changelogFile, changelogContent);
        }

        return versionData;
    }

    // 📄 Format changelog sebagai markdown
    formatChangelogMarkdown(changelog) {
        let markdown = `# ${changelog.version} (${changelog.date})\n\n`;
        
        if (changelog.summary) {
            markdown += `${changelog.summary}\n\n`;
        }

        if (changelog.changes.breaking.length > 0) {
            markdown += `## 💥 BREAKING CHANGES\n\n`;
            changelog.changes.breaking.forEach(change => {
                markdown += `- **${change.description}** *(${change.impact})*\n`;
            });
            markdown += '\n';
        }

        if (changelog.changes.features.length > 0) {
            markdown += `## ✨ New Features\n\n`;
            changelog.changes.features.forEach(change => {
                markdown += `- ${change.description}\n`;
            });
            markdown += '\n';
        }

        if (changelog.changes.improvements.length > 0) {
            markdown += `## 🚀 Improvements\n\n`;
            changelog.changes.improvements.forEach(change => {
                markdown += `- ${change.description}\n`;
            });
            markdown += '\n';
        }

        if (changelog.changes.fixes.length > 0) {
            markdown += `## 🐛 Bug Fixes\n\n`;
            changelog.changes.fixes.forEach(change => {
                markdown += `- ${change.description}\n`;
            });
            markdown += '\n';
        }

        if (changelog.changes.documentation.length > 0) {
            markdown += `## 📚 Documentation\n\n`;
            changelog.changes.documentation.forEach(change => {
                markdown += `- ${change.description}\n`;
            });
            markdown += '\n';
        }

        if (changelog.statistics) {
            markdown += `## 📊 Statistics\n\n`;
            markdown += `- Files changed: ${changelog.statistics.filesChanged}\n`;
            markdown += `- Lines added: ${changelog.statistics.linesAdded}\n`;
            markdown += `- Lines removed: ${changelog.statistics.linesRemoved}\n`;
            markdown += `- Contributors: ${changelog.statistics.contributors}\n\n`;
        }

        return markdown;
    }

    // Helper methods
    async getCurrentVersion(implementationPath) {
        try {
            const versionFile = path.join(implementationPath, 'VERSION');
            const version = await fs.readFile(versionFile, 'utf8');
            return version.trim();
        } catch {
            try {
                const packageFile = path.join(implementationPath, 'package.json');
                const pkg = JSON.parse(await fs.readFile(packageFile, 'utf8'));
                return pkg.version || '1.0.0';
            } catch {
                return '1.0.0'; // Default initial version
            }
        }
    }

    async updatePackageVersion(implementationPath, newVersion) {
        try {
            const packageFile = path.join(implementationPath, 'package.json');
            const pkg = JSON.parse(await fs.readFile(packageFile, 'utf8'));
            pkg.version = newVersion;
            await fs.writeFile(packageFile, JSON.stringify(pkg, null, 2));
        } catch {
            // No package.json or error updating - that's okay
        }
    }

    determineVersionIncrement(classifiedChanges) {
        // Find highest impact change type
        if (classifiedChanges.some(c => c.type === 'MAJOR' || c.breakingChange)) {
            return 'MAJOR';
        }
        if (classifiedChanges.some(c => c.type === 'MINOR')) {
            return 'MINOR';
        }
        return 'PATCH';
    }

    hasBreakingChanges(classifiedChanges) {
        return classifiedChanges.some(c => c.breakingChange);
    }

    generateVersioningReasoning(classifiedChanges, versionIncrement) {
        const reasoning = [];
        const increment = this.versionTypes[versionIncrement];
        
        reasoning.push(`Version increment: ${versionIncrement} - ${increment.description}`);
        
        const changesByType = {};
        classifiedChanges.forEach(c => {
            if (!changesByType[c.type]) changesByType[c.type] = [];
            changesByType[c.type].push(c.change.description);
        });
        
        Object.entries(changesByType).forEach(([type, changes]) => {
            reasoning.push(`${type} changes (${changes.length}): ${changes.join(', ')}`);
        });
        
        return reasoning;
    }

    // Additional helper methods
    calculateChangeImpact(change) { return change.impact || 'medium'; }
    isBreakingChange(change) { return change.breaking || false; }
    getAffectedComponents(change) { return change.affectedComponents || ['unknown']; }
    assessChangeRisk(change) { return change.riskLevel || 'low'; }
    assessVersionRisk(changes, increment) { return { level: 'low', factors: [] }; }
    generateChangeSummary(changes) { return `${changes.length} changes across multiple components`; }
    generateChangeStatistics(changes) { 
        return { 
            filesChanged: changes.length, 
            linesAdded: 0, 
            linesRemoved: 0, 
            contributors: 1 
        }; 
    }
    isFeatureChange(change) { return /feature|add|new/i.test(change.description); }
    isBugFix(change) { return /fix|bug|issue/i.test(change.description); }
    isDocumentationChange(change) { return /doc|readme|comment/i.test(change.description); }
    isDependencyChange(change) { return /dependency|package|library/i.test(change.description); }
    estimateMigrationTime(changes) { return `${changes.length * 2} hours`; }
    generateMigrationStep(breaking) { return `Migrate ${breaking.affectedComponents.join(', ')}`; }
    estimateStepTime(breaking) { return '30 minutes'; }
    identifyMigrationRisk(breaking) { return `Potential downtime during ${breaking.change.description}`; }
    generateRiskMitigation(breaking) { return 'Test in staging environment first'; }
    generateRollbackStep(breaking) { return `Rollback ${breaking.change.description}`; }
    async generateReleaseNotes(analysis) { return { notes: 'Auto-generated release notes' }; }
    async createVersionTag(analysis) { return { tag: `v${analysis.recommendedVersion}` }; }
    async recordVersioningActivity(analysis, context) { /* Record to activity tracker */ }

    initializeVersionManager() {
        console.log('🏷️ Version Manager initialized');
        console.log('📊 Semantic versioning rules loaded');
        console.log('🔍 Change impact analysis ready');
    }
}

module.exports = { VersionManager };