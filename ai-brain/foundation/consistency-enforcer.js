// AI Brain - Consistency Enforcer
// Enforces consistent naming, structure, and coding standards across all AI operations

class ConsistencyEnforcer {
    constructor() {
        this.consistencyRules = new Map();
        this.violationHistory = new Map();
        this.enforcementStats = new Map();
        this.standardTemplates = new Map();
        
        this.initializeConsistencyRules();
        this.initializeStandardTemplates();
    }

    // 🎯 Main consistency enforcement entry point
    async enforceConsistency(target, type = 'general') {
        const enforcement = {
            isConsistent: true,
            violations: [],
            fixes: [],
            warnings: [],
            suggestions: [],
            confidence: 1.0,
            timestamp: Date.now()
        };

        try {
            switch (type) {
                case 'service_name':
                    await this.enforceServiceNaming(target, enforcement);
                    break;
                case 'file_structure':
                    await this.enforceFileStructure(target, enforcement);
                    break;
                case 'code_style':
                    await this.enforceCodeStyle(target, enforcement);
                    break;
                case 'api_design':
                    await this.enforceAPIDesign(target, enforcement);
                    break;
                case 'database_schema':
                    await this.enforceDatabaseSchema(target, enforcement);
                    break;
                case 'docker_config':
                    await this.enforceDockerConfig(target, enforcement);
                    break;
                case 'general':
                    await this.enforceGeneralConsistency(target, enforcement);
                    break;
                default:
                    enforcement.warnings.push({
                        type: 'UNKNOWN_ENFORCEMENT_TYPE',
                        message: `Unknown enforcement type: ${type}`,
                        suggestion: 'Use supported enforcement types'
                    });
            }

            // Calculate consistency score
            enforcement.isConsistent = enforcement.violations.length === 0;
            enforcement.confidence = this.calculateConsistencyConfidence(enforcement);

            // Auto-apply fixes if requested and safe
            if (target.autoFix && enforcement.fixes.length > 0) {
                await this.applyFixes(target, enforcement.fixes);
            }

            // Record enforcement for learning
            await this.recordEnforcement(target, type, enforcement);

            return enforcement;

        } catch (error) {
            enforcement.isConsistent = false;
            enforcement.violations.push({
                type: 'ENFORCEMENT_ERROR',
                severity: 'CRITICAL',
                message: `Consistency enforcement failed: ${error.message}`,
                suggestion: 'Check enforcement configuration'
            });
            return enforcement;
        }
    }

    // Service naming consistency
    async enforceServiceNaming(target, enforcement) {
        const serviceName = target.serviceName || target.name;
        
        if (!serviceName) {
            enforcement.violations.push({
                type: 'MISSING_SERVICE_NAME',
                severity: 'CRITICAL',
                message: 'Service name is required',
                suggestion: 'Provide a valid service name'
            });
            return;
        }

        // Rule: kebab-case format
        if (!this.isKebabCase(serviceName)) {
            enforcement.violations.push({
                type: 'INVALID_NAMING_FORMAT',
                severity: 'HIGH',
                message: `Service name '${serviceName}' must be in kebab-case format`,
                suggestion: `Use: ${this.toKebabCase(serviceName)}`,
                current: serviceName,
                expected: this.toKebabCase(serviceName)
            });
            
            enforcement.fixes.push({
                type: 'FIX_SERVICE_NAME',
                action: 'rename',
                from: serviceName,
                to: this.toKebabCase(serviceName),
                safe: true
            });
        }

        // Rule: descriptive and specific
        if (serviceName.length < 3) {
            enforcement.violations.push({
                type: 'NAME_TOO_SHORT',
                severity: 'MEDIUM',
                message: `Service name '${serviceName}' is too short`,
                suggestion: 'Use descriptive name (min 3 characters)'
            });
        }

        // Rule: avoid generic names
        const genericNames = ['service', 'app', 'api', 'backend', 'server', 'helper', 'utils'];
        if (genericNames.some(generic => serviceName.includes(generic))) {
            enforcement.warnings.push({
                type: 'GENERIC_NAME_WARNING',
                message: `Service name '${serviceName}' contains generic terms`,
                suggestion: 'Use specific business domain names'
            });
        }

        // Rule: consistent suffix
        if (serviceName.endsWith('-service')) {
            // Good pattern
            enforcement.suggestions.push({
                type: 'NAMING_CONSISTENCY',
                message: 'Good: Using -service suffix for consistency'
            });
        } else {
            enforcement.suggestions.push({
                type: 'NAMING_SUGGESTION',
                message: `Consider adding -service suffix: ${serviceName}-service`,
                optional: true
            });
        }

        // Rule: domain alignment
        if (target.domain) {
            const expectedPrefix = this.getDomainPrefix(target.domain);
            if (!serviceName.startsWith(expectedPrefix)) {
                enforcement.suggestions.push({
                    type: 'DOMAIN_ALIGNMENT',
                    message: `Consider domain-aligned naming: ${expectedPrefix}-${serviceName}`,
                    optional: true
                });
            }
        }
    }

    // File structure consistency
    async enforceFileStructure(target, enforcement) {
        const structure = target.structure || target.files;
        
        if (!structure) {
            enforcement.violations.push({
                type: 'MISSING_STRUCTURE',
                severity: 'HIGH',
                message: 'File structure definition required',
                suggestion: 'Define expected file structure'
            });
            return;
        }

        // Standard microservice structure
        const requiredFiles = [
            'index.js',          // Entry point
            'routes.js',         // API routes
            'controller.js',     // Business logic
            'model.js',          // Data models
            'config.js',         // Configuration
            'Dockerfile',        // Docker config
            'package.json'       // Dependencies
        ];

        for (const requiredFile of requiredFiles) {
            if (!structure[requiredFile] && !structure[`src/${requiredFile}`]) {
                enforcement.violations.push({
                    type: 'MISSING_REQUIRED_FILE',
                    severity: 'HIGH',
                    message: `Required file missing: ${requiredFile}`,
                    suggestion: `Add ${requiredFile} to service structure`,
                    file: requiredFile
                });
                
                enforcement.fixes.push({
                    type: 'CREATE_FILE',
                    action: 'create',
                    file: requiredFile,
                    template: this.getFileTemplate(requiredFile),
                    safe: true
                });
            }
        }

        // Directory structure rules
        const maxDepth = 3;
        for (const [filePath, content] of Object.entries(structure)) {
            const depth = filePath.split('/').length;
            if (depth > maxDepth) {
                enforcement.violations.push({
                    type: 'EXCESSIVE_NESTING',
                    severity: 'MEDIUM',
                    message: `File path too deep: ${filePath} (${depth} levels)`,
                    suggestion: `Keep structure flat (max ${maxDepth} levels)`,
                    file: filePath
                });
            }
        }

        // Naming consistency in structure
        for (const filePath of Object.keys(structure)) {
            if (!this.isValidFilePath(filePath)) {
                enforcement.violations.push({
                    type: 'INVALID_FILE_PATH',
                    severity: 'MEDIUM',
                    message: `Invalid file path format: ${filePath}`,
                    suggestion: 'Use kebab-case for files, camelCase for directories',
                    file: filePath
                });
            }
        }
    }

    // Code style consistency
    async enforceCodeStyle(target, enforcement) {
        const code = target.code || target.content;
        
        if (!code) {
            enforcement.warnings.push({
                type: 'NO_CODE_PROVIDED',
                message: 'No code provided for style enforcement'
            });
            return;
        }

        // JavaScript/Node.js style rules
        if (target.language === 'javascript' || target.file?.endsWith('.js')) {
            await this.enforceJavaScriptStyle(code, enforcement);
        }

        // General style rules
        await this.enforceGeneralCodeStyle(code, enforcement);
    }

    // JavaScript-specific style enforcement
    async enforceJavaScriptStyle(code, enforcement) {
        const lines = code.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const lineNumber = i + 1;
            
            // Rule: consistent indentation (2 spaces)
            if (line.match(/^\t/)) {
                enforcement.violations.push({
                    type: 'WRONG_INDENTATION',
                    severity: 'LOW',
                    message: `Line ${lineNumber}: Use 2 spaces instead of tabs`,
                    line: lineNumber,
                    suggestion: 'Use 2 spaces for indentation'
                });
            }
            
            // Rule: semicolon consistency
            if (line.trim().match(/^(const|let|var|return).*[^;]$/)) {
                enforcement.violations.push({
                    type: 'MISSING_SEMICOLON',
                    severity: 'LOW',
                    message: `Line ${lineNumber}: Missing semicolon`,
                    line: lineNumber,
                    suggestion: 'Add semicolon at end of statement'
                });
            }
            
            // Rule: consistent quotes (single quotes preferred)
            if (line.includes('"') && !line.includes("'")) {
                enforcement.suggestions.push({
                    type: 'QUOTE_CONSISTENCY',
                    message: `Line ${lineNumber}: Consider using single quotes`,
                    line: lineNumber,
                    optional: true
                });
            }
            
            // Rule: meaningful variable names
            const varMatch = line.match(/(const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
            if (varMatch) {
                const varName = varMatch[2];
                if (varName.length < 3 && !['i', 'j', 'k', 'id'].includes(varName)) {
                    enforcement.warnings.push({
                        type: 'SHORT_VARIABLE_NAME',
                        message: `Line ${lineNumber}: Variable '${varName}' name too short`,
                        line: lineNumber,
                        suggestion: 'Use descriptive variable names'
                    });
                }
            }
        }
    }

    // API design consistency
    async enforceAPIDesign(target, enforcement) {
        const endpoints = target.endpoints || target.routes;
        
        if (!endpoints) {
            enforcement.warnings.push({
                type: 'NO_ENDPOINTS_PROVIDED',
                message: 'No API endpoints provided for consistency check'
            });
            return;
        }

        for (const endpoint of endpoints) {
            // Rule: RESTful naming
            if (!this.isRESTfulEndpoint(endpoint.path)) {
                enforcement.violations.push({
                    type: 'NON_RESTFUL_ENDPOINT',
                    severity: 'MEDIUM',
                    message: `Endpoint '${endpoint.path}' is not RESTful`,
                    suggestion: 'Use RESTful naming: /resource, /resource/:id',
                    endpoint: endpoint.path
                });
            }
            
            // Rule: HTTP method consistency
            if (!this.isValidHTTPMethod(endpoint.method, endpoint.path)) {
                enforcement.violations.push({
                    type: 'INVALID_HTTP_METHOD',
                    severity: 'HIGH',
                    message: `Invalid HTTP method '${endpoint.method}' for '${endpoint.path}'`,
                    suggestion: this.suggestHTTPMethod(endpoint.path),
                    endpoint: endpoint.path
                });
            }
            
            // Rule: consistent response format
            if (endpoint.response && !this.isConsistentResponseFormat(endpoint.response)) {
                enforcement.violations.push({
                    type: 'INCONSISTENT_RESPONSE_FORMAT',
                    severity: 'MEDIUM',
                    message: `Endpoint '${endpoint.path}' has inconsistent response format`,
                    suggestion: 'Use standard response format: {data, status, message}',
                    endpoint: endpoint.path
                });
            }
        }
    }

    // Docker configuration consistency
    async enforceDockerConfig(target, enforcement) {
        const dockerConfig = target.dockerfile || target.compose || target.config;
        
        if (!dockerConfig) {
            enforcement.warnings.push({
                type: 'NO_DOCKER_CONFIG',
                message: 'No Docker configuration provided'
            });
            return;
        }

        // Dockerfile consistency
        if (dockerConfig.dockerfile || typeof dockerConfig === 'string') {
            await this.enforceDockerfileConsistency(dockerConfig.dockerfile || dockerConfig, enforcement);
        }

        // Docker Compose consistency
        if (dockerConfig.compose) {
            await this.enforceComposeConsistency(dockerConfig.compose, enforcement);
        }
    }

    // General consistency enforcement
    async enforceGeneralConsistency(target, enforcement) {
        // Apply multiple consistency checks
        if (target.serviceName || target.name) {
            await this.enforceServiceNaming(target, enforcement);
        }
        
        if (target.structure || target.files) {
            await this.enforceFileStructure(target, enforcement);
        }
        
        if (target.code || target.content) {
            await this.enforceCodeStyle(target, enforcement);
        }
        
        if (target.endpoints || target.routes) {
            await this.enforceAPIDesign(target, enforcement);
        }
        
        if (target.dockerfile || target.compose) {
            await this.enforceDockerConfig(target, enforcement);
        }
    }

    // Utility methods
    isKebabCase(str) {
        return /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(str);
    }

    toKebabCase(str) {
        return str
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }

    isCamelCase(str) {
        return /^[a-z][a-zA-Z0-9]*$/.test(str);
    }

    isValidFilePath(path) {
        const parts = path.split('/');
        const fileName = parts[parts.length - 1];
        const directories = parts.slice(0, -1);
        
        // File name should be kebab-case
        if (!this.isKebabCase(fileName.split('.')[0])) {
            return false;
        }
        
        // Directories should be camelCase or kebab-case
        return directories.every(dir => 
            this.isCamelCase(dir) || this.isKebabCase(dir)
        );
    }

    isRESTfulEndpoint(path) {
        // Check if endpoint follows RESTful conventions
        const restfulPatterns = [
            /^\/[a-z][a-z-]*$/,                    // /users
            /^\/[a-z][a-z-]*\/:[a-z][a-zA-Z]*$/,   // /users/:id
            /^\/[a-z][a-z-]*\/:[a-z][a-zA-Z]*\/[a-z][a-z-]*$/ // /users/:id/posts
        ];
        
        return restfulPatterns.some(pattern => pattern.test(path));
    }

    isValidHTTPMethod(method, path) {
        const validMethods = {
            'GET': ['/.*'],
            'POST': ['/[^/]*$'],
            'PUT': ['/.*/:.*'],
            'PATCH': ['/.*/:.*'],
            'DELETE': ['/.*/:.*']
        };
        
        return validMethods[method?.toUpperCase()]?.some(pattern => 
            new RegExp(pattern).test(path)
        ) || false;
    }

    suggestHTTPMethod(path) {
        if (path.includes(':')) {
            return 'Use GET for retrieval, PUT/PATCH for updates, DELETE for removal';
        } else {
            return 'Use GET for listing, POST for creation';
        }
    }

    isConsistentResponseFormat(response) {
        // Check if response follows standard format
        return response.hasOwnProperty('data') || 
               response.hasOwnProperty('status') || 
               response.hasOwnProperty('message');
    }

    getDomainPrefix(domain) {
        const domainPrefixes = {
            'ecommerce': 'shop',
            'auth': 'auth',
            'user': 'user',
            'product': 'product',
            'order': 'order',
            'payment': 'payment'
        };
        
        return domainPrefixes[domain.toLowerCase()] || domain.toLowerCase();
    }

    getFileTemplate(fileName) {
        return this.standardTemplates.get(fileName) || `// ${fileName}\n// Generated by AI Brain\n\n`;
    }

    // Calculate consistency confidence
    calculateConsistencyConfidence(enforcement) {
        const totalIssues = enforcement.violations.length + enforcement.warnings.length;
        const criticalViolations = enforcement.violations.filter(v => v.severity === 'CRITICAL').length;
        
        if (criticalViolations > 0) return 0.0;
        if (totalIssues === 0) return 1.0;
        
        // Penalty based on issue severity
        let penalty = 0;
        for (const violation of enforcement.violations) {
            switch (violation.severity) {
                case 'HIGH': penalty += 0.3; break;
                case 'MEDIUM': penalty += 0.2; break;
                case 'LOW': penalty += 0.1; break;
            }
        }
        
        penalty += enforcement.warnings.length * 0.05;
        
        return Math.max(0, 1 - penalty);
    }

    // Apply fixes automatically
    async applyFixes(target, fixes) {
        for (const fix of fixes) {
            if (fix.safe) {
                try {
                    await this.applyFix(target, fix);
                } catch (error) {
                    console.warn(`Failed to apply fix ${fix.type}: ${error.message}`);
                }
            }
        }
    }

    async applyFix(target, fix) {
        switch (fix.type) {
            case 'FIX_SERVICE_NAME':
                target.serviceName = fix.to;
                break;
            case 'CREATE_FILE':
                if (!target.structure) target.structure = {};
                target.structure[fix.file] = fix.template;
                break;
            default:
                console.warn(`Unknown fix type: ${fix.type}`);
        }
    }

    // Record enforcement for learning
    async recordEnforcement(target, type, enforcement) {
        const record = {
            target: target,
            type: type,
            enforcement: enforcement,
            timestamp: Date.now()
        };
        
        const id = this.generateEnforcementId();
        this.violationHistory.set(id, record);
        
        // Update statistics
        this.updateEnforcementStats(type, enforcement);
        
        // Keep only last 1000 records
        if (this.violationHistory.size > 1000) {
            const oldestKey = this.violationHistory.keys().next().value;
            this.violationHistory.delete(oldestKey);
        }
        
        return id;
    }

    updateEnforcementStats(type, enforcement) {
        if (!this.enforcementStats.has(type)) {
            this.enforcementStats.set(type, {
                count: 0,
                violations: 0,
                fixes: 0,
                averageConfidence: 0
            });
        }
        
        const stats = this.enforcementStats.get(type);
        stats.count++;
        stats.violations += enforcement.violations.length;
        stats.fixes += enforcement.fixes.length;
        stats.averageConfidence = (stats.averageConfidence * (stats.count - 1) + enforcement.confidence) / stats.count;
        
        this.enforcementStats.set(type, stats);
    }

    // Initialize consistency rules
    initializeConsistencyRules() {
        // Service naming rules
        this.consistencyRules.set('service_naming', {
            format: 'kebab-case',
            suffix: '-service',
            minLength: 3,
            maxLength: 50,
            allowedChars: /^[a-z0-9-]+$/
        });
        
        // File structure rules
        this.consistencyRules.set('file_structure', {
            maxDepth: 3,
            requiredFiles: ['index.js', 'routes.js', 'controller.js'],
            namingConvention: 'kebab-case'
        });
        
        // Code style rules
        this.consistencyRules.set('code_style', {
            indentation: '2 spaces',
            quotes: 'single',
            semicolons: 'required',
            variableNaming: 'camelCase'
        });
        
        console.log('🎯 Consistency Enforcer initialized');
    }

    // Initialize standard templates
    initializeStandardTemplates() {
        this.standardTemplates.set('index.js', `// Service Entry Point
// Generated by AI Brain

const express = require('express');
const routes = require('./routes');
const config = require('./config');

const app = express();

app.use(express.json());
app.use('/api', routes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(\`Service running on port \${PORT}\`);
});

module.exports = app;
`);

        this.standardTemplates.set('routes.js', `// API Routes
// Generated by AI Brain

const express = require('express');
const controller = require('./controller');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Add your routes here

module.exports = router;
`);

        this.standardTemplates.set('controller.js', `// Business Logic Controller
// Generated by AI Brain

const model = require('./model');

const controller = {
    // Add your controller methods here
};

module.exports = controller;
`);
    }

    // Utility methods
    generateEnforcementId() {
        return `enforcement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Get enforcement statistics
    getEnforcementStats() {
        const stats = {
            totalEnforcements: this.violationHistory.size,
            statsByType: Object.fromEntries(this.enforcementStats),
            commonViolations: this.getCommonViolations(),
            averageConfidence: this.calculateAverageConfidence()
        };
        
        return stats;
    }

    getCommonViolations() {
        const violations = {};
        
        for (const record of this.violationHistory.values()) {
            for (const violation of record.enforcement.violations) {
                violations[violation.type] = (violations[violation.type] || 0) + 1;
            }
        }
        
        return Object.entries(violations)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {});
    }

    calculateAverageConfidence() {
        if (this.violationHistory.size === 0) return 1.0;
        
        let totalConfidence = 0;
        for (const record of this.violationHistory.values()) {
            totalConfidence += record.enforcement.confidence;
        }
        
        return totalConfidence / this.violationHistory.size;
    }
}

module.exports = { ConsistencyEnforcer };