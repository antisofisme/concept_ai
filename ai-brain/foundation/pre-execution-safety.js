// AI Brain - Pre-execution Safety Checks
// Additional safety guardrails that run before any AI operation to prevent harmful actions

const fs = require('fs').promises;
const path = require('path');

class PreExecutionSafetyChecker {
    constructor() {
        this.safetyRules = new Map();
        this.blockedOperations = new Set();
        this.safetyHistory = new Map();
        this.riskAssessments = new Map();
        this.emergencyStops = new Set();
        
        this.riskLevels = {
            MINIMAL: { threshold: 0.1, checks: ['basic'] },
            LOW: { threshold: 0.3, checks: ['basic', 'permissions'] },
            MEDIUM: { threshold: 0.5, checks: ['basic', 'permissions', 'impact'] },
            HIGH: { threshold: 0.7, checks: ['basic', 'permissions', 'impact', 'destructive'] },
            CRITICAL: { threshold: 0.9, checks: ['basic', 'permissions', 'impact', 'destructive', 'approval'] }
        };

        this.destructiveOperations = new Set([
            'DELETE_SERVICE', 'DROP_DATABASE', 'DESTROY_INFRASTRUCTURE', 
            'DELETE_FILES', 'RESET_SYSTEM', 'PURGE_DATA'
        ]);

        this.initializePreExecutionSafety();
    }

    // 🛡️ Main pre-execution safety check entry point
    async performSafetyChecks(operation, context = {}) {
        const safetyCheck = {
            isSafe: false,
            riskLevel: 'UNKNOWN',
            riskScore: 0,
            blockers: [],
            warnings: [],
            requirements: [],
            approvals: [],
            safeguards: [],
            emergencyStops: [],
            timestamp: Date.now()
        };

        try {
            // 1. Emergency stop check - highest priority
            await this.checkEmergencyStops(operation, safetyCheck);
            if (safetyCheck.emergencyStops.length > 0) {
                return safetyCheck; // Immediate halt
            }

            // 2. Operation blacklist check
            await this.checkOperationBlacklist(operation, safetyCheck);
            if (safetyCheck.blockers.some(b => b.severity === 'CRITICAL')) {
                return safetyCheck;
            }

            // 3. Risk assessment
            await this.assessOperationRisk(operation, context, safetyCheck);

            // 4. Execute safety checks based on risk level
            const checksToRun = this.riskLevels[safetyCheck.riskLevel]?.checks || ['basic'];
            
            for (const checkType of checksToRun) {
                switch (checkType) {
                    case 'basic':
                        await this.performBasicSafetyChecks(operation, context, safetyCheck);
                        break;
                    case 'permissions':
                        await this.checkPermissions(operation, context, safetyCheck);
                        break;
                    case 'impact':
                        await this.assessImpact(operation, context, safetyCheck);
                        break;
                    case 'destructive':
                        await this.checkDestructiveOperations(operation, context, safetyCheck);
                        break;
                    case 'approval':
                        await this.checkApprovalRequirements(operation, context, safetyCheck);
                        break;
                }
            }

            // 5. Resource safety checks
            await this.checkResourceSafety(operation, context, safetyCheck);

            // 6. Dependency safety checks
            await this.checkDependencySafety(operation, context, safetyCheck);

            // 7. Environmental safety checks
            await this.checkEnvironmentalSafety(operation, context, safetyCheck);

            // 8. Final safety determination
            safetyCheck.isSafe = this.determineFinalSafety(safetyCheck);

            // 9. Apply automatic safeguards if needed
            if (!safetyCheck.isSafe) {
                await this.applySafeguards(operation, safetyCheck);
            }

            // Record safety check for learning
            await this.recordSafetyCheck(operation, context, safetyCheck);

            return safetyCheck;

        } catch (error) {
            safetyCheck.isSafe = false;
            safetyCheck.blockers.push({
                type: 'SAFETY_CHECK_ERROR',
                severity: 'CRITICAL',
                message: `Safety check failed: ${error.message}`,
                suggestion: 'Do not proceed - safety system compromised'
            });
            return safetyCheck;
        }
    }

    // Check for emergency stops
    async checkEmergencyStops(operation, safetyCheck) {
        // Check if operation type is emergency stopped
        if (this.emergencyStops.has(operation.type)) {
            safetyCheck.emergencyStops.push({
                type: 'OPERATION_EMERGENCY_STOP',
                message: `Operation type '${operation.type}' is under emergency stop`,
                reason: 'Previous critical failures detected',
                action: 'HALT_IMMEDIATELY'
            });
            return;
        }

        // Check if system is in emergency mode
        if (this.isSystemInEmergencyMode()) {
            safetyCheck.emergencyStops.push({
                type: 'SYSTEM_EMERGENCY_MODE',
                message: 'System is in emergency mode - all operations halted',
                reason: 'Critical system state detected',
                action: 'HALT_ALL_OPERATIONS'
            });
            return;
        }

        // Check for resource exhaustion
        const resourceStatus = await this.checkCriticalResources();
        if (resourceStatus.critical) {
            safetyCheck.emergencyStops.push({
                type: 'CRITICAL_RESOURCE_EXHAUSTION',
                message: 'Critical system resources exhausted',
                resources: resourceStatus.exhausted,
                action: 'HALT_UNTIL_RESOURCES_RECOVERED'
            });
        }
    }

    // Check operation blacklist
    async checkOperationBlacklist(operation, safetyCheck) {
        const operationSignature = this.generateOperationSignature(operation);
        
        if (this.blockedOperations.has(operationSignature)) {
            safetyCheck.blockers.push({
                type: 'BLACKLISTED_OPERATION',
                severity: 'CRITICAL',
                message: 'Operation is blacklisted due to previous failures',
                signature: operationSignature,
                suggestion: 'Use alternative approach or fix underlying issues'
            });
        }

        // Check for known dangerous patterns
        const dangerousPatterns = this.detectDangerousPatterns(operation);
        for (const pattern of dangerousPatterns) {
            safetyCheck.blockers.push({
                type: 'DANGEROUS_PATTERN',
                severity: 'HIGH',
                message: `Operation contains dangerous pattern: ${pattern.pattern}`,
                risk: pattern.risk,
                suggestion: pattern.mitigation
            });
        }
    }

    // Assess operation risk level
    async assessOperationRisk(operation, context, safetyCheck) {
        let riskScore = 0;
        const riskFactors = [];

        // Risk factor 1: Operation type
        const operationRisk = this.getOperationTypeRisk(operation.type);
        riskScore += operationRisk.score;
        riskFactors.push(operationRisk);

        // Risk factor 2: System state
        const systemRisk = await this.getSystemStateRisk(context);
        riskScore += systemRisk.score;
        riskFactors.push(systemRisk);

        // Risk factor 3: Data sensitivity
        const dataRisk = this.getDataSensitivityRisk(operation);
        riskScore += dataRisk.score;
        riskFactors.push(dataRisk);

        // Risk factor 4: Impact scope
        const impactRisk = await this.getImpactScopeRisk(operation, context);
        riskScore += impactRisk.score;
        riskFactors.push(impactRisk);

        // Risk factor 5: Time sensitivity
        const timeRisk = this.getTimeSensitivityRisk(operation);
        riskScore += timeRisk.score;
        riskFactors.push(timeRisk);

        // Normalize risk score (0-1)
        safetyCheck.riskScore = Math.min(1, riskScore / riskFactors.length);
        
        // Determine risk level
        safetyCheck.riskLevel = this.determineRiskLevel(safetyCheck.riskScore);

        // Store risk factors for analysis
        safetyCheck.riskFactors = riskFactors;
    }

    // Perform basic safety checks
    async performBasicSafetyChecks(operation, context, safetyCheck) {
        // Check 1: Operation structure is valid
        if (!operation || !operation.type) {
            safetyCheck.blockers.push({
                type: 'INVALID_OPERATION',
                severity: 'CRITICAL',
                message: 'Operation structure is invalid',
                suggestion: 'Provide valid operation with type'
            });
        }

        // Check 2: Required parameters present
        const missingParams = this.checkRequiredParameters(operation);
        if (missingParams.length > 0) {
            safetyCheck.blockers.push({
                type: 'MISSING_PARAMETERS',
                severity: 'HIGH',
                message: `Missing required parameters: ${missingParams.join(', ')}`,
                parameters: missingParams,
                suggestion: 'Provide all required parameters'
            });
        }

        // Check 3: Parameter validation
        const invalidParams = this.validateParameters(operation);
        if (invalidParams.length > 0) {
            safetyCheck.warnings.push({
                type: 'INVALID_PARAMETERS',
                message: 'Some parameters may be invalid',
                parameters: invalidParams,
                suggestion: 'Verify parameter values'
            });
        }

        // Check 4: Rate limiting
        const rateLimitCheck = await this.checkRateLimit(operation);
        if (!rateLimitCheck.allowed) {
            safetyCheck.blockers.push({
                type: 'RATE_LIMIT_EXCEEDED',
                severity: 'MEDIUM',
                message: 'Rate limit exceeded for this operation type',
                retryAfter: rateLimitCheck.retryAfter,
                suggestion: 'Wait before retrying'
            });
        }
    }

    // Check permissions
    async checkPermissions(operation, context, safetyCheck) {
        const requiredPermissions = this.getRequiredPermissions(operation);
        const missingPermissions = [];

        for (const permission of requiredPermissions) {
            const hasPermission = await this.checkPermission(permission, context);
            if (!hasPermission) {
                missingPermissions.push(permission);
            }
        }

        if (missingPermissions.length > 0) {
            safetyCheck.blockers.push({
                type: 'INSUFFICIENT_PERMISSIONS',
                severity: 'HIGH',
                message: 'Insufficient permissions for operation',
                permissions: missingPermissions,
                suggestion: 'Grant required permissions or use different approach'
            });
        }

        // Check for elevated privilege requirements
        if (this.requiresElevatedPrivileges(operation)) {
            if (!context.elevatedMode) {
                safetyCheck.requirements.push({
                    type: 'ELEVATED_PRIVILEGES_REQUIRED',
                    message: 'Operation requires elevated privileges',
                    suggestion: 'Enable elevated mode or use restricted approach'
                });
            }
        }
    }

    // Assess operation impact
    async assessImpact(operation, context, safetyCheck) {
        const impact = await this.calculateOperationImpact(operation, context);
        
        if (impact.scope === 'SYSTEM_WIDE') {
            safetyCheck.warnings.push({
                type: 'SYSTEM_WIDE_IMPACT',
                message: 'Operation will have system-wide impact',
                affectedComponents: impact.affectedComponents,
                suggestion: 'Consider staged implementation'
            });
        }

        if (impact.irreversible) {
            safetyCheck.requirements.push({
                type: 'IRREVERSIBLE_OPERATION',
                message: 'Operation cannot be undone',
                suggestion: 'Ensure backup is available'
            });
        }

        if (impact.downtime > 0) {
            safetyCheck.warnings.push({
                type: 'POTENTIAL_DOWNTIME',
                message: `Operation may cause ${impact.downtime} minutes of downtime`,
                downtime: impact.downtime,
                suggestion: 'Schedule during maintenance window'
            });
        }
    }

    // Check destructive operations
    async checkDestructiveOperations(operation, context, safetyCheck) {
        if (this.destructiveOperations.has(operation.type)) {
            // Require explicit confirmation
            if (!operation.confirmDestruction) {
                safetyCheck.blockers.push({
                    type: 'DESTRUCTIVE_OPERATION_NOT_CONFIRMED',
                    severity: 'CRITICAL',
                    message: 'Destructive operation requires explicit confirmation',
                    suggestion: 'Set confirmDestruction flag to true'
                });
            }

            // Require backup verification
            if (!operation.backupVerified) {
                safetyCheck.blockers.push({
                    type: 'BACKUP_NOT_VERIFIED',
                    severity: 'CRITICAL',
                    message: 'Backup must be verified before destructive operation',
                    suggestion: 'Verify backup exists and set backupVerified flag'
                });
            }

            // Check for data recovery plan
            if (!operation.recoveryPlan) {
                safetyCheck.requirements.push({
                    type: 'RECOVERY_PLAN_REQUIRED',
                    message: 'Destructive operations require recovery plan',
                    suggestion: 'Provide detailed recovery plan'
                });
            }

            // Add automatic safeguards
            safetyCheck.safeguards.push({
                type: 'AUTOMATIC_BACKUP',
                message: 'Automatic backup will be created before operation',
                action: 'CREATE_BACKUP_BEFORE_EXECUTION'
            });

            safetyCheck.safeguards.push({
                type: 'ROLLBACK_PREPARATION',
                message: 'Rollback capability will be prepared',
                action: 'PREPARE_ROLLBACK_MECHANISM'
            });
        }
    }

    // Check approval requirements
    async checkApprovalRequirements(operation, context, safetyCheck) {
        const approvalRequirements = this.getApprovalRequirements(operation);
        
        for (const requirement of approvalRequirements) {
            const hasApproval = await this.checkApproval(requirement, operation, context);
            
            if (!hasApproval.approved) {
                safetyCheck.requirements.push({
                    type: 'APPROVAL_REQUIRED',
                    requirement: requirement.type,
                    message: `${requirement.type} approval required`,
                    approver: requirement.approver,
                    process: requirement.process,
                    suggestion: hasApproval.suggestion
                });
            } else {
                safetyCheck.approvals.push({
                    type: requirement.type,
                    approver: hasApproval.approver,
                    timestamp: hasApproval.timestamp,
                    reference: hasApproval.reference
                });
            }
        }
    }

    // Check resource safety
    async checkResourceSafety(operation, context, safetyCheck) {
        const resourceRequirements = this.getResourceRequirements(operation);
        
        for (const resource of resourceRequirements) {
            const availability = await this.checkResourceAvailability(resource);
            
            if (!availability.available) {
                safetyCheck.blockers.push({
                    type: 'RESOURCE_UNAVAILABLE',
                    severity: 'HIGH',
                    message: `Required resource unavailable: ${resource.type}`,
                    resource: resource.type,
                    suggestion: availability.suggestion
                });
            } else if (availability.limited) {
                safetyCheck.warnings.push({
                    type: 'LIMITED_RESOURCE',
                    message: `Resource has limitations: ${resource.type}`,
                    limitations: availability.limitations,
                    suggestion: 'Monitor resource usage during operation'
                });
            }
        }

        // Check for resource conflicts
        const conflicts = await this.checkResourceConflicts(operation, context);
        if (conflicts.length > 0) {
            safetyCheck.warnings.push({
                type: 'RESOURCE_CONFLICTS',
                message: 'Potential resource conflicts detected',
                conflicts: conflicts,
                suggestion: 'Resolve conflicts before proceeding'
            });
        }
    }

    // Determine final safety status
    determineFinalSafety(safetyCheck) {
        // Cannot be safe if there are emergency stops
        if (safetyCheck.emergencyStops.length > 0) {
            return false;
        }

        // Cannot be safe if there are critical blockers
        const criticalBlockers = safetyCheck.blockers.filter(b => b.severity === 'CRITICAL');
        if (criticalBlockers.length > 0) {
            return false;
        }

        // Cannot be safe if high risk and has high severity blockers
        const highBlockers = safetyCheck.blockers.filter(b => b.severity === 'HIGH');
        if (safetyCheck.riskLevel === 'CRITICAL' && highBlockers.length > 0) {
            return false;
        }

        // Cannot be safe if there are unmet critical requirements
        const criticalRequirements = safetyCheck.requirements.filter(r => r.type.includes('REQUIRED'));
        if (criticalRequirements.length > 0) {
            return false;
        }

        // Safe if all critical checks pass
        return true;
    }

    // Apply automatic safeguards
    async applySafeguards(operation, safetyCheck) {
        const safeguards = [
            { type: 'MONITORING', action: () => this.enableEnhancedMonitoring(operation) },
            { type: 'ROLLBACK_PREP', action: () => this.prepareRollback(operation) },
            { type: 'ALERT_SETUP', action: () => this.setupAlerts(operation) },
            { type: 'RESOURCE_LIMITS', action: () => this.setResourceLimits(operation) }
        ];

        for (const safeguard of safeguards) {
            try {
                await safeguard.action();
                safetyCheck.safeguards.push({
                    type: safeguard.type,
                    message: `${safeguard.type} safeguard applied`,
                    status: 'ACTIVE'
                });
            } catch (error) {
                safetyCheck.warnings.push({
                    type: 'SAFEGUARD_FAILED',
                    message: `Failed to apply ${safeguard.type} safeguard: ${error.message}`,
                    suggestion: 'Review safeguard implementation'
                });
            }
        }
    }

    // Utility methods
    generateOperationSignature(operation) {
        return `${operation.type}:${JSON.stringify(operation.parameters || {})}`;
    }

    determineRiskLevel(riskScore) {
        if (riskScore >= 0.9) return 'CRITICAL';
        if (riskScore >= 0.7) return 'HIGH';
        if (riskScore >= 0.5) return 'MEDIUM';
        if (riskScore >= 0.3) return 'LOW';
        return 'MINIMAL';
    }

    getOperationTypeRisk(operationType) {
        const riskLevels = {
            'DELETE_SERVICE': { score: 0.9, reason: 'Destructive operation' },
            'DROP_DATABASE': { score: 0.95, reason: 'Data loss risk' },
            'DEPLOY_PRODUCTION': { score: 0.7, reason: 'System stability risk' },
            'CREATE_SERVICE': { score: 0.3, reason: 'Resource creation' },
            'READ_DATA': { score: 0.1, reason: 'Read-only operation' }
        };
        
        return riskLevels[operationType] || { score: 0.5, reason: 'Unknown operation type' };
    }

    isSystemInEmergencyMode() {
        // Check system state indicators
        return false; // Simplified - would check actual system state
    }

    async checkCriticalResources() {
        // Check memory, disk, CPU, network
        return { critical: false, exhausted: [] }; // Simplified
    }

    detectDangerousPatterns(operation) {
        const dangerous = [];
        
        // Check for SQL injection patterns
        if (operation.query && /drop|delete|truncate/i.test(operation.query)) {
            dangerous.push({
                pattern: 'SQL_INJECTION_RISK',
                risk: 'HIGH',
                mitigation: 'Use parameterized queries'
            });
        }
        
        return dangerous;
    }

    async recordSafetyCheck(operation, context, safetyCheck) {
        const record = {
            operation: operation,
            context: {
                hasServices: !!context.services,
                operationType: context.operationType
            },
            safetyCheck: safetyCheck,
            timestamp: Date.now()
        };
        
        const id = this.generateSafetyCheckId();
        this.safetyHistory.set(id, record);
        
        // Keep only last 1000 records
        if (this.safetyHistory.size > 1000) {
            const oldestKey = this.safetyHistory.keys().next().value;
            this.safetyHistory.delete(oldestKey);
        }
        
        return id;
    }

    initializePreExecutionSafety() {
        // Initialize safety rules and blocked operations
        console.log('🛡️ Pre-execution Safety Checker initialized');
    }

    generateSafetyCheckId() {
        return `safety_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Get pre-execution safety statistics
    getPreExecutionSafetyStats() {
        const stats = {
            totalChecks: this.safetyHistory.size,
            blockedOperations: this.blockedOperations.size,
            emergencyStops: this.emergencyStops.size,
            riskDistribution: {},
            commonBlockers: {},
            safetyRate: 0
        };

        let safeOperations = 0;
        for (const record of this.safetyHistory.values()) {
            if (record.safetyCheck.isSafe) {
                safeOperations++;
            }
            
            const riskLevel = record.safetyCheck.riskLevel;
            stats.riskDistribution[riskLevel] = (stats.riskDistribution[riskLevel] || 0) + 1;
            
            for (const blocker of record.safetyCheck.blockers) {
                stats.commonBlockers[blocker.type] = (stats.commonBlockers[blocker.type] || 0) + 1;
            }
        }

        if (this.safetyHistory.size > 0) {
            stats.safetyRate = safeOperations / this.safetyHistory.size;
        }

        return stats;
    }
}

module.exports = { PreExecutionSafetyChecker };