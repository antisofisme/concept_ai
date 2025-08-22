// AI Brain - Activity Tracker & Roadmap Manager
// Tracks all AI activities, decisions, and maintains development roadmap

const fs = require('fs').promises;
const path = require('path');

class AIActivityTracker {
    constructor() {
        this.activitiesFile = path.join(__dirname, '../memory/ai-activities.json');
        this.roadmapFile = path.join(__dirname, '../memory/ai-roadmap.json');
        this.decisionsFile = path.join(__dirname, '../memory/ai-decisions-history.json');
        
        this.currentSession = {
            id: this.generateSessionId(),
            startTime: Date.now(),
            activities: [],
            decisions: [],
            implementations: []
        };
        
        this.initializeActivityTracking();
    }

    // 📊 Record AI activity
    async recordActivity(activity) {
        const activityRecord = {
            id: this.generateActivityId(),
            sessionId: this.currentSession.id,
            timestamp: Date.now(),
            type: activity.type,
            description: activity.description,
            context: {
                command: activity.command,
                domain: activity.domain,
                patterns: activity.patterns || [],
                confidence: activity.confidence || 0,
                complexity: activity.complexity || 'unknown'
            },
            outcome: {
                success: activity.success !== false, // Default to true unless explicitly false
                files_created: activity.filesCreated || [],
                files_modified: activity.filesModified || [],
                errors: activity.errors || [],
                warnings: activity.warnings || []
            },
            impact: {
                scope: activity.scope || 'local', // local, service, system, global
                risk_level: activity.riskLevel || 'low',
                affected_components: activity.affectedComponents || []
            },
            learning: {
                patterns_learned: activity.patternsLearned || [],
                mistakes_avoided: activity.mistakesAvoided || [],
                improvements: activity.improvements || []
            },
            metadata: {
                duration_ms: activity.duration || 0,
                memory_usage: activity.memoryUsage || 0,
                tokens_used: activity.tokensUsed || 0
            }
        };

        // Add to current session
        this.currentSession.activities.push(activityRecord);

        // Save to persistent storage
        await this.saveActivity(activityRecord);
        
        // Update roadmap based on activity
        await this.updateRoadmapFromActivity(activityRecord);

        return activityRecord.id;
    }

    // 🎯 Record AI decision with full context
    async recordDecision(decision) {
        const decisionRecord = {
            id: this.generateDecisionId(),
            sessionId: this.currentSession.id,
            timestamp: Date.now(),
            type: decision.type,
            description: decision.description,
            reasoning: decision.reasoning,
            alternatives: decision.alternatives || [],
            confidence: decision.confidence,
            evidence: decision.evidence || [],
            context: {
                domain: decision.domain,
                patterns: decision.patterns || [],
                previous_decisions: decision.previousDecisions || [],
                constraints: decision.constraints || []
            },
            validation: {
                safety_checks: decision.safetyChecks || {},
                reality_verification: decision.realityVerification || {},
                consistency_check: decision.consistencyCheck || {},
                explanation_quality: decision.explanationQuality || 0
            },
            implementation: {
                files_affected: decision.filesAffected || [],
                code_changes: decision.codeChanges || [],
                documentation_updates: decision.documentationUpdates || []
            },
            outcome: {
                implemented: decision.implemented !== false,
                success_rate: decision.successRate || 0,
                issues_encountered: decision.issuesEncountered || [],
                lessons_learned: decision.lessonsLearned || []
            },
            follow_up: {
                required_actions: decision.requiredActions || [],
                monitoring_needed: decision.monitoringNeeded || [],
                future_considerations: decision.futureConsiderations || []
            }
        };

        // Add to current session
        this.currentSession.decisions.push(decisionRecord);

        // Save to persistent storage
        await this.saveDecision(decisionRecord);

        return decisionRecord.id;
    }

    // 🚀 Record implementation generation
    async recordImplementation(implementation) {
        const implementationRecord = {
            id: this.generateImplementationId(),
            sessionId: this.currentSession.id,
            timestamp: Date.now(),
            app_name: implementation.appName,
            domain: implementation.domain,
            output_path: implementation.outputPath,
            patterns_used: implementation.patternsUsed || [],
            files_generated: implementation.filesGenerated || {},
            architecture: {
                services: implementation.services || [],
                database: implementation.database || {},
                infrastructure: implementation.infrastructure || {},
                frontend: implementation.frontend || {}
            },
            ai_decisions: implementation.aiDecisions || [],
            quality_metrics: {
                completeness: implementation.completeness || 0,
                code_quality: implementation.codeQuality || 0,
                documentation_quality: implementation.documentationQuality || 0,
                test_coverage: implementation.testCoverage || 0
            },
            deployment_ready: implementation.deploymentReady !== false,
            metadata: {
                generation_time: implementation.generationTime || 0,
                lines_of_code: implementation.linesOfCode || 0,
                files_count: Object.keys(implementation.filesGenerated || {}).length
            }
        };

        // Add to current session
        this.currentSession.implementations.push(implementationRecord);

        // Save to persistent storage
        await this.saveImplementation(implementationRecord);

        // Update roadmap with new implementation
        await this.updateRoadmapFromImplementation(implementationRecord);

        return implementationRecord.id;
    }

    // 🗺️ Generate current roadmap status
    async generateRoadmapStatus() {
        const roadmap = await this.loadRoadmap();
        const recentActivities = await this.getRecentActivities(50);
        
        const status = {
            last_updated: Date.now(),
            current_session: this.currentSession.id,
            summary: {
                total_activities: recentActivities.length,
                implementations_generated: this.currentSession.implementations.length,
                decisions_made: this.currentSession.decisions.length,
                success_rate: this.calculateSuccessRate(recentActivities)
            },
            completed_this_session: this.getCompletedTasksThisSession(),
            in_progress: this.getInProgressTasks(),
            planned: roadmap.planned_tasks || [],
            blocked: roadmap.blocked_tasks || [],
            next_priorities: this.calculateNextPriorities(),
            ai_learning_progress: this.getAILearningProgress(),
            pattern_usage_stats: this.getPatternUsageStats(),
            implementation_portfolio: this.getImplementationPortfolio()
        };

        // Save updated roadmap
        await this.saveRoadmap(status);
        
        return status;
    }

    // 📈 Generate AI progress report
    async generateProgressReport() {
        const activities = await this.getRecentActivities(100);
        const decisions = await this.getRecentDecisions(50);
        const implementations = await this.getRecentImplementations(20);

        return {
            report_generated: Date.now(),
            session_id: this.currentSession.id,
            time_period: '7 days', // Could be configurable
            
            productivity_metrics: {
                activities_per_day: this.calculateActivitiesPerDay(activities),
                decisions_per_day: this.calculateDecisionsPerDay(decisions),
                implementations_per_week: implementations.length,
                average_confidence: this.calculateAverageConfidence(decisions),
                success_rate: this.calculateSuccessRate(activities)
            },
            
            quality_metrics: {
                pattern_consistency: this.calculatePatternConsistency(implementations),
                documentation_completeness: this.calculateDocumentationCompleteness(implementations),
                code_quality_average: this.calculateAverageCodeQuality(implementations),
                safety_check_pass_rate: this.calculateSafetyPassRate(decisions)
            },
            
            learning_insights: {
                most_used_patterns: this.getMostUsedPatterns(implementations),
                most_successful_decisions: this.getMostSuccessfulDecisions(decisions),
                common_mistakes: this.getCommonMistakes(activities),
                improvement_opportunities: this.getImprovementOpportunities(activities)
            },
            
            domain_coverage: {
                domains_implemented: this.getImplementedDomains(implementations),
                pattern_reusability: this.calculatePatternReusability(implementations),
                cross_domain_success: this.calculateCrossDomainSuccess(implementations)
            },
            
            recommendations: {
                focus_areas: this.generateFocusAreas(),
                pattern_improvements: this.generatePatternImprovements(),
                safety_enhancements: this.generateSafetyEnhancements(),
                next_implementations: this.suggestNextImplementations()
            }
        };
    }

    // 💾 Save activity to persistent storage
    async saveActivity(activity) {
        try {
            const activities = await this.loadActivities();
            activities.push(activity);
            
            // Keep only last 1000 activities
            if (activities.length > 1000) {
                activities.splice(0, activities.length - 1000);
            }
            
            await fs.writeFile(this.activitiesFile, JSON.stringify(activities, null, 2));
        } catch (error) {
            console.warn('Failed to save activity:', error.message);
        }
    }

    // 💾 Save decision to persistent storage
    async saveDecision(decision) {
        try {
            const decisions = await this.loadDecisions();
            decisions.push(decision);
            
            // Keep only last 500 decisions
            if (decisions.length > 500) {
                decisions.splice(0, decisions.length - 500);
            }
            
            await fs.writeFile(this.decisionsFile, JSON.stringify(decisions, null, 2));
        } catch (error) {
            console.warn('Failed to save decision:', error.message);
        }
    }

    // 🔄 Update roadmap based on activity
    async updateRoadmapFromActivity(activity) {
        const roadmap = await this.loadRoadmap();
        
        // Mark related tasks as completed
        if (activity.outcome.success) {
            roadmap.completed_tasks = roadmap.completed_tasks || [];
            roadmap.completed_tasks.push({
                task: activity.description,
                completed_at: activity.timestamp,
                patterns_used: activity.context.patterns,
                confidence: activity.context.confidence
            });
        }
        
        // Add new tasks based on activity outcome
        if (activity.outcome.errors.length > 0) {
            roadmap.blocked_tasks = roadmap.blocked_tasks || [];
            roadmap.blocked_tasks.push({
                task: `Fix errors from: ${activity.description}`,
                errors: activity.outcome.errors,
                priority: 'high',
                created_at: activity.timestamp
            });
        }
        
        // Update success patterns
        if (activity.learning.patterns_learned.length > 0) {
            roadmap.learned_patterns = roadmap.learned_patterns || [];
            roadmap.learned_patterns.push(...activity.learning.patterns_learned);
        }
        
        await this.saveRoadmap(roadmap);
    }

    // 📁 Load activities from storage
    async loadActivities() {
        try {
            const data = await fs.readFile(this.activitiesFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    // 📁 Load decisions from storage
    async loadDecisions() {
        try {
            const data = await fs.readFile(this.decisionsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    // 📁 Load roadmap from storage
    async loadRoadmap() {
        try {
            const data = await fs.readFile(this.roadmapFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return {
                created_at: Date.now(),
                planned_tasks: [],
                completed_tasks: [],
                blocked_tasks: [],
                learned_patterns: []
            };
        }
    }

    // 💾 Save roadmap to storage
    async saveRoadmap(roadmap) {
        try {
            roadmap.last_updated = Date.now();
            await fs.writeFile(this.roadmapFile, JSON.stringify(roadmap, null, 2));
        } catch (error) {
            console.warn('Failed to save roadmap:', error.message);
        }
    }

    // Generate session summary when session ends
    async endSession() {
        const sessionSummary = {
            session_id: this.currentSession.id,
            start_time: this.currentSession.startTime,
            end_time: Date.now(),
            duration: Date.now() - this.currentSession.startTime,
            activities_count: this.currentSession.activities.length,
            decisions_count: this.currentSession.decisions.length,
            implementations_count: this.currentSession.implementations.length,
            success_rate: this.calculateSuccessRate(this.currentSession.activities),
            key_achievements: this.getSessionAchievements(),
            lessons_learned: this.getSessionLessons(),
            next_session_recommendations: this.getNextSessionRecommendations()
        };

        // Save session summary
        await this.saveSessionSummary(sessionSummary);
        
        return sessionSummary;
    }

    // Utility methods
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    generateActivityId() {
        return `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    generateDecisionId() {
        return `decision_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    generateImplementationId() {
        return `impl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    calculateSuccessRate(activities) {
        if (activities.length === 0) return 1.0;
        
        const successCount = activities.filter(a => a.outcome?.success).length;
        return successCount / activities.length;
    }

    async initializeActivityTracking() {
        // Ensure memory directory exists
        const memoryDir = path.dirname(this.activitiesFile);
        try {
            await fs.access(memoryDir);
        } catch {
            await fs.mkdir(memoryDir, { recursive: true });
        }

        // Initialize files if they don't exist
        try {
            await fs.access(this.activitiesFile);
        } catch {
            await fs.writeFile(this.activitiesFile, '[]');
        }

        try {
            await fs.access(this.decisionsFile);
        } catch {
            await fs.writeFile(this.decisionsFile, '[]');
        }

        try {
            await fs.access(this.roadmapFile);
        } catch {
            const initialRoadmap = {
                created_at: Date.now(),
                planned_tasks: [],
                completed_tasks: [],
                blocked_tasks: [],
                learned_patterns: []
            };
            await fs.writeFile(this.roadmapFile, JSON.stringify(initialRoadmap, null, 2));
        }

        console.log('📊 AI Activity Tracker initialized');
    }

    // Get comprehensive AI stats
    getAIStats() {
        return {
            current_session: {
                id: this.currentSession.id,
                duration: Date.now() - this.currentSession.startTime,
                activities: this.currentSession.activities.length,
                decisions: this.currentSession.decisions.length,
                implementations: this.currentSession.implementations.length
            },
            productivity: {
                activities_per_hour: this.calculateActivitiesPerHour(),
                decisions_per_hour: this.calculateDecisionsPerHour(),
                average_confidence: this.calculateAverageConfidence(this.currentSession.decisions),
                success_rate: this.calculateSuccessRate(this.currentSession.activities)
            }
        };
    }

    calculateActivitiesPerHour() {
        const sessionDurationHours = (Date.now() - this.currentSession.startTime) / (1000 * 60 * 60);
        return sessionDurationHours > 0 ? this.currentSession.activities.length / sessionDurationHours : 0;
    }

    calculateDecisionsPerHour() {
        const sessionDurationHours = (Date.now() - this.currentSession.startTime) / (1000 * 60 * 60);
        return sessionDurationHours > 0 ? this.currentSession.decisions.length / sessionDurationHours : 0;
    }

    calculateAverageConfidence(decisions) {
        if (decisions.length === 0) return 0;
        
        const totalConfidence = decisions.reduce((sum, decision) => sum + (decision.confidence || 0), 0);
        return totalConfidence / decisions.length;
    }
}

module.exports = { AIActivityTracker };