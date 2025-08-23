/**
 * =====================================================================================
 * api-pattern-validator.js - API/Endpoint Pattern Validation System
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Ensure API endpoint consistency, correctness, and pattern compliance
 * Technical: Validate route-controller mapping, naming conventions, documentation sync
 * Domain: Universal API pattern validation
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: API_VALIDATION_001, ENDPOINT_CONSISTENCY_001, REST_PATTERNS_001
 * 
 * 🔍 VALIDATION FEATURES:
 * - Route-Controller mapping validation
 * - API naming convention enforcement
 * - REST/GraphQL pattern compliance
 * - Dead endpoint detection
 * - Documentation synchronization
 * - Multi-framework support (Express, Fastify, Koa)
 * 
 * =====================================================================================
 */

const fs = require('fs');
const path = require('path');

class APIPatternValidator {
    constructor() {
        this.supportedFrameworks = ['express', 'fastify', 'koa', 'hapi', 'nestjs'];
        
        this.apiPatterns = {
            // REST API naming conventions
            restPatterns: {
                resources: /^\/api\/[a-z][a-z0-9-]*[a-z0-9]?$/i,           // /api/users, /api/user-profiles
                resourceWithId: /^\/api\/[a-z][a-z0-9-]*[a-z0-9]?\/:[a-zA-Z0-9_]+$/i, // /api/users/:id
                nestedResources: /^\/api\/[a-z][a-z0-9-]*[a-z0-9]?\/:[a-zA-Z0-9_]+\/[a-z][a-z0-9-]*[a-z0-9]?$/i, // /api/users/:id/orders
                validMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']
            },
            
            // GraphQL patterns
            graphqlPatterns: {
                endpoint: /^\/graphql$/i,
                playground: /^\/graphql-playground$/i
            },
            
            // Common anti-patterns
            antiPatterns: [
                /\/create$/i,          // POST /api/users/create (should be POST /api/users)
                /\/update$/i,          // PUT /api/users/1/update (should be PUT /api/users/1)
                /\/delete$/i,          // DELETE /api/users/1/delete (should be DELETE /api/users/1)
                /\/get/i,              // GET /api/get-users (should be GET /api/users)
                /[A-Z]/,               // /api/Users (should be lowercase)
                /\s/,                  // spaces in URLs
                /_/,                   // underscores (should use hyphens)
                /\/\//,                // double slashes
                /\/$/                  // trailing slash (except root)
            ]
        };
        
        this.httpMethodConventions = {
            'GET': {
                description: 'Retrieve data',
                patterns: ['/api/resources', '/api/resources/:id'],
                shouldReturn: ['200', '404', '401', '403']
            },
            'POST': {
                description: 'Create new resource',
                patterns: ['/api/resources'],
                shouldReturn: ['201', '400', '401', '403', '422']
            },
            'PUT': {
                description: 'Update entire resource',
                patterns: ['/api/resources/:id'],
                shouldReturn: ['200', '404', '400', '401', '403', '422']
            },
            'PATCH': {
                description: 'Partial update resource',
                patterns: ['/api/resources/:id'],
                shouldReturn: ['200', '404', '400', '401', '403', '422']
            },
            'DELETE': {
                description: 'Remove resource',
                patterns: ['/api/resources/:id'],
                shouldReturn: ['200', '204', '404', '401', '403']
            }
        };
    }
    
    /**
     * Validate API patterns in project
     */
    async validateAPIPatterns(projectPath, options = {}) {
        try {
            const validation = {
                valid: true,
                score: 100,
                issues: [],
                recommendations: [],
                statistics: {
                    totalEndpoints: 0,
                    validEndpoints: 0,
                    invalidEndpoints: 0,
                    missingControllers: 0,
                    unusedControllers: 0,
                    patternViolations: 0
                },
                details: {
                    routes: [],
                    controllers: [],
                    mappings: [],
                    violations: []
                }
            };
            
            // 1. Discover framework being used
            const framework = await this.detectFramework(projectPath);
            validation.framework = framework;
            
            // 2. Extract routes from project
            const routes = await this.extractRoutes(projectPath, framework);
            validation.details.routes = routes;
            validation.statistics.totalEndpoints = routes.length;
            
            // 3. Extract controllers from project
            const controllers = await this.extractControllers(projectPath);
            validation.details.controllers = controllers;
            
            // 4. Validate route patterns
            const patternValidation = await this.validateRoutePatterns(routes);
            validation.issues.push(...patternValidation.issues);
            validation.statistics.patternViolations = patternValidation.violations.length;
            
            // 5. Validate route-controller mappings
            const mappingValidation = await this.validateRouteMappings(routes, controllers);
            validation.issues.push(...mappingValidation.issues);
            validation.statistics.missingControllers = mappingValidation.missingControllers;
            validation.statistics.unusedControllers = mappingValidation.unusedControllers;
            
            // 6. Validate HTTP method conventions
            const methodValidation = await this.validateHTTPMethodConventions(routes);
            validation.issues.push(...methodValidation.issues);
            
            // 7. Check for duplicate endpoints
            const duplicateValidation = await this.checkDuplicateEndpoints(routes);
            validation.issues.push(...duplicateValidation.issues);
            
            // 8. Validate API documentation consistency
            const docValidation = await this.validateDocumentationSync(routes, projectPath);
            validation.issues.push(...docValidation.issues);
            
            // 9. Calculate final score
            validation.score = this.calculateAPIScore(validation);
            validation.valid = validation.score >= 70;
            
            // 10. Generate recommendations
            validation.recommendations = this.generateAPIRecommendations(validation);
            
            return validation;
            
        } catch (error) {
            return {
                valid: false,
                score: 0,
                issues: [`API validation error: ${error.message}`],
                recommendations: ['Manual API review required'],
                error: error.message
            };
        }
    }
    
    /**
     * Detect framework being used
     */
    async detectFramework(projectPath) {
        try {
            const packageJsonPath = path.join(projectPath, 'package.json');
            if (!fs.existsSync(packageJsonPath)) {
                return 'unknown';
            }
            
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
            
            // Check for framework dependencies
            for (const framework of this.supportedFrameworks) {
                if (dependencies[framework] || dependencies[`@${framework}/core`]) {
                    return framework;
                }
            }
            
            return 'generic';
        } catch (error) {
            return 'unknown';
        }
    }
    
    /**
     * Extract routes from project files
     */
    async extractRoutes(projectPath, framework) {
        const routes = [];
        
        try {
            // Look for route files
            const routeFiles = await this.findRouteFiles(projectPath);
            
            for (const routeFile of routeFiles) {
                const fileRoutes = await this.parseRouteFile(routeFile, framework);
                routes.push(...fileRoutes);
            }
            
            return routes;
        } catch (error) {
            console.warn(`Route extraction error: ${error.message}`);
            return [];
        }
    }
    
    /**
     * Find route files in project
     */
    async findRouteFiles(projectPath) {
        const routeFiles = [];
        
        const searchPatterns = [
            '**/routes/**/*.js',
            '**/router/**/*.js', 
            '**/api/**/*.js',
            '**/controllers/**/*.js',
            '**/*route*.js',
            '**/*router*.js'
        ];
        
        const glob = require('glob');
        
        for (const pattern of searchPatterns) {
            try {
                const files = glob.sync(pattern, { 
                    cwd: projectPath,
                    ignore: ['**/node_modules/**', '**/test/**', '**/tests/**']
                });
                
                for (const file of files) {
                    const fullPath = path.join(projectPath, file);
                    if (fs.existsSync(fullPath)) {
                        routeFiles.push({
                            path: fullPath,
                            relativePath: file
                        });
                    }
                }
            } catch (error) {
                // Ignore glob errors
            }
        }
        
        return routeFiles;
    }
    
    /**
     * Parse route file to extract endpoints
     */
    async parseRouteFile(routeFile, framework) {
        const routes = [];
        
        try {
            const content = fs.readFileSync(routeFile.path, 'utf8');
            
            // Extract routes based on framework
            switch (framework) {
                case 'express':
                    routes.push(...this.parseExpressRoutes(content, routeFile));
                    break;
                case 'fastify':
                    routes.push(...this.parseFastifyRoutes(content, routeFile));
                    break;
                case 'koa':
                    routes.push(...this.parseKoaRoutes(content, routeFile));
                    break;
                default:
                    routes.push(...this.parseGenericRoutes(content, routeFile));
            }
            
        } catch (error) {
            console.warn(`Error parsing route file ${routeFile.path}: ${error.message}`);
        }
        
        return routes;
    }
    
    /**
     * Parse Express.js routes
     */
    parseExpressRoutes(content, routeFile) {
        const routes = [];
        
        // Match Express route patterns
        const routePatterns = [
            // router.get('/path', handler)
            /(?:router|app)\.(\w+)\(['"`]([^'"`]+)['"`]\s*,\s*([^)]+)\)/g,
            // router.route('/path').get(handler).post(handler)
            /(?:router|app)\.route\(['"`]([^'"`]+)['"`]\)\.(\w+)\(([^)]+)\)/g
        ];
        
        for (const pattern of routePatterns) {
            let match;
            while ((match = pattern.exec(content)) !== null) {
                const method = match[1]?.toUpperCase();
                const path = match[2];
                const handler = match[3];
                
                if (method && path && this.apiPatterns.restPatterns.validMethods.includes(method)) {
                    routes.push({
                        method: method,
                        path: path,
                        handler: handler.trim(),
                        file: routeFile.relativePath,
                        line: this.getLineNumber(content, match.index),
                        framework: 'express'
                    });
                }
            }
        }
        
        return routes;
    }
    
    /**
     * Parse Fastify routes
     */
    parseFastifyRoutes(content, routeFile) {
        const routes = [];
        
        // Match Fastify route patterns
        const routePatterns = [
            // fastify.get('/path', handler)
            /(?:fastify|app)\.(\w+)\(['"`]([^'"`]+)['"`]\s*,\s*([^)]+)\)/g,
            // fastify.route({ method: 'GET', url: '/path', handler })
            /(?:fastify|app)\.route\(\s*{\s*method:\s*['"`](\w+)['"`]\s*,\s*url:\s*['"`]([^'"`]+)['"`]\s*,\s*handler:\s*([^}]+)\s*}\s*\)/g
        ];
        
        for (const pattern of routePatterns) {
            let match;
            while ((match = pattern.exec(content)) !== null) {
                const method = match[1]?.toUpperCase();
                const path = match[2];
                const handler = match[3];
                
                if (method && path && this.apiPatterns.restPatterns.validMethods.includes(method)) {
                    routes.push({
                        method: method,
                        path: path,
                        handler: handler.trim(),
                        file: routeFile.relativePath,
                        line: this.getLineNumber(content, match.index),
                        framework: 'fastify'
                    });
                }
            }
        }
        
        return routes;
    }
    
    /**
     * Parse Koa routes
     */
    parseKoaRoutes(content, routeFile) {
        const routes = [];
        
        // Match Koa router patterns
        const routePattern = /router\.(\w+)\(['"`]([^'"`]+)['"`]\s*,\s*([^)]+)\)/g;
        
        let match;
        while ((match = routePattern.exec(content)) !== null) {
            const method = match[1]?.toUpperCase();
            const path = match[2];
            const handler = match[3];
            
            if (method && path && this.apiPatterns.restPatterns.validMethods.includes(method)) {
                routes.push({
                    method: method,
                    path: path,
                    handler: handler.trim(),
                    file: routeFile.relativePath,
                    line: this.getLineNumber(content, match.index),
                    framework: 'koa'
                });
            }
        }
        
        return routes;
    }
    
    /**
     * Parse generic route patterns
     */
    parseGenericRoutes(content, routeFile) {
        const routes = [];
        
        // Generic patterns that might work across frameworks
        const genericPatterns = [
            // Method calls with paths
            /\.(\w+)\(['"`]([^'"`]*\/[^'"`]*)['"`]/g,
            // HTTP method annotations
            /@(\w+)\(['"`]([^'"`]+)['"`]\)/g
        ];
        
        for (const pattern of genericPatterns) {
            let match;
            while ((match = pattern.exec(content)) !== null) {
                const method = match[1]?.toUpperCase();
                const path = match[2];
                
                if (method && path && path.startsWith('/') && this.apiPatterns.restPatterns.validMethods.includes(method)) {
                    routes.push({
                        method: method,
                        path: path,
                        handler: 'unknown',
                        file: routeFile.relativePath,
                        line: this.getLineNumber(content, match.index),
                        framework: 'generic'
                    });
                }
            }
        }
        
        return routes;
    }
    
    /**
     * Extract controllers from project
     */
    async extractControllers(projectPath) {
        const controllers = [];
        
        try {
            const controllerFiles = await this.findControllerFiles(projectPath);
            
            for (const controllerFile of controllerFiles) {
                const fileMethods = await this.parseControllerFile(controllerFile);
                controllers.push(...fileMethods);
            }
            
        } catch (error) {
            console.warn(`Controller extraction error: ${error.message}`);
        }
        
        return controllers;
    }
    
    /**
     * Find controller files
     */
    async findControllerFiles(projectPath) {
        const controllerFiles = [];
        
        const searchPatterns = [
            '**/controllers/**/*.js',
            '**/controller/**/*.js',
            '**/*controller*.js',
            '**/handlers/**/*.js',
            '**/*handler*.js'
        ];
        
        const glob = require('glob');
        
        for (const pattern of searchPatterns) {
            try {
                const files = glob.sync(pattern, { 
                    cwd: projectPath,
                    ignore: ['**/node_modules/**', '**/test/**', '**/tests/**']
                });
                
                for (const file of files) {
                    const fullPath = path.join(projectPath, file);
                    if (fs.existsSync(fullPath)) {
                        controllerFiles.push({
                            path: fullPath,
                            relativePath: file
                        });
                    }
                }
            } catch (error) {
                // Ignore glob errors
            }
        }
        
        return controllerFiles;
    }
    
    /**
     * Parse controller file to extract methods
     */
    async parseControllerFile(controllerFile) {
        const methods = [];
        
        try {
            const content = fs.readFileSync(controllerFile.path, 'utf8');
            
            // Extract method definitions
            const methodPatterns = [
                // Class methods: methodName(req, res) {}
                /^\s*(?:async\s+)?([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\([^)]*\)\s*{/gm,
                // Function exports: exports.methodName = function
                /exports\.([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/gm,
                // Arrow functions: const methodName = (req, res) => {}
                /const\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/gm
            ];
            
            for (const pattern of methodPatterns) {
                let match;
                while ((match = pattern.exec(content)) !== null) {
                    const methodName = match[1];
                    
                    // Skip common non-controller methods
                    if (!this.isControllerMethod(methodName)) {
                        continue;
                    }
                    
                    methods.push({
                        name: methodName,
                        file: controllerFile.relativePath,
                        line: this.getLineNumber(content, match.index),
                        used: false // Will be marked true during mapping validation
                    });
                }
            }
            
        } catch (error) {
            console.warn(`Error parsing controller file ${controllerFile.path}: ${error.message}`);
        }
        
        return methods;
    }
    
    /**
     * Check if method name looks like a controller method
     */
    isControllerMethod(methodName) {
        // Skip constructor, private methods, and common utility methods
        const skipPatterns = [
            /^constructor$/,
            /^_/,                    // private methods
            /^init/i,
            /^setup/i,
            /^config/i,
            /^toString$/,
            /^valueOf$/,
            /^prototype$/
        ];
        
        return !skipPatterns.some(pattern => pattern.test(methodName));
    }
    
    /**
     * Validate route patterns
     */
    async validateRoutePatterns(routes) {
        const issues = [];
        const violations = [];
        
        for (const route of routes) {
            // Check for anti-patterns
            for (const antiPattern of this.apiPatterns.antiPatterns) {
                if (antiPattern.test(route.path)) {
                    const violation = {
                        type: 'ANTI_PATTERN',
                        severity: 'MEDIUM',
                        route: route,
                        message: `Route path contains anti-pattern: ${route.path}`,
                        suggestion: this.suggestBetterPath(route.path, route.method)
                    };
                    violations.push(violation);
                    issues.push(`${route.method} ${route.path} - Anti-pattern detected (${route.file}:${route.line})`);
                }
            }
            
            // Check REST conventions
            if (!this.isValidRESTPattern(route.path, route.method)) {
                violations.push({
                    type: 'REST_CONVENTION',
                    severity: 'LOW',
                    route: route,
                    message: `Route doesn't follow REST conventions: ${route.method} ${route.path}`,
                    suggestion: this.suggestRESTPattern(route.path, route.method)
                });
                issues.push(`${route.method} ${route.path} - REST convention violation (${route.file}:${route.line})`);
            }
        }
        
        return { issues, violations };
    }
    
    /**
     * Validate route-controller mappings
     */
    async validateRouteMappings(routes, controllers) {
        const issues = [];
        let missingControllers = 0;
        let unusedControllers = 0;
        
        // Create a map of controller methods
        const controllerMap = new Map();
        controllers.forEach(ctrl => {
            controllerMap.set(ctrl.name, ctrl);
        });
        
        // Check each route's handler
        for (const route of routes) {
            const handler = this.extractHandlerName(route.handler);
            
            if (handler && handler !== 'unknown') {
                if (controllerMap.has(handler)) {
                    // Mark controller method as used
                    controllerMap.get(handler).used = true;
                } else {
                    // Missing controller method
                    missingControllers++;
                    issues.push(`Missing controller method: ${handler} for ${route.method} ${route.path} (${route.file}:${route.line})`);
                }
            }
        }
        
        // Check for unused controller methods
        controllers.forEach(ctrl => {
            if (!ctrl.used) {
                unusedControllers++;
                issues.push(`Unused controller method: ${ctrl.name} (${ctrl.file}:${ctrl.line})`);
            }
        });
        
        return { issues, missingControllers, unusedControllers };
    }
    
    /**
     * Validate HTTP method conventions
     */
    async validateHTTPMethodConventions(routes) {
        const issues = [];
        
        for (const route of routes) {
            const convention = this.httpMethodConventions[route.method];
            if (!convention) continue;
            
            // Check if path pattern matches method convention
            let pathMatchesConvention = false;
            for (const pattern of convention.patterns) {
                if (this.matchesPathPattern(route.path, pattern)) {
                    pathMatchesConvention = true;
                    break;
                }
            }
            
            if (!pathMatchesConvention) {
                issues.push(`HTTP method convention violation: ${route.method} ${route.path} - ${convention.description} (${route.file}:${route.line})`);
            }
        }
        
        return { issues };
    }
    
    /**
     * Check for duplicate endpoints
     */
    async checkDuplicateEndpoints(routes) {
        const issues = [];
        const endpointMap = new Map();
        
        for (const route of routes) {
            const key = `${route.method}:${route.path}`;
            
            if (endpointMap.has(key)) {
                const existing = endpointMap.get(key);
                issues.push(`Duplicate endpoint: ${route.method} ${route.path} defined in ${route.file}:${route.line} and ${existing.file}:${existing.line}`);
            } else {
                endpointMap.set(key, route);
            }
        }
        
        return { issues };
    }
    
    /**
     * Validate API documentation synchronization
     */
    async validateDocumentationSync(routes, projectPath) {
        const issues = [];
        
        // Check if API documentation exists
        const docFiles = await this.findDocumentationFiles(projectPath);
        
        if (docFiles.length === 0) {
            issues.push('No API documentation found - consider adding OpenAPI/Swagger documentation');
        } else {
            // Basic check - could be enhanced to parse actual docs
            for (const docFile of docFiles) {
                const docContent = fs.readFileSync(docFile, 'utf8');
                
                // Check if major endpoints are documented
                let documentedCount = 0;
                for (const route of routes) {
                    if (docContent.includes(route.path)) {
                        documentedCount++;
                    }
                }
                
                const documentationRatio = documentedCount / routes.length;
                if (documentationRatio < 0.8) {
                    issues.push(`Low documentation coverage: ${Math.round(documentationRatio * 100)}% of endpoints documented in ${docFile}`);
                }
            }
        }
        
        return { issues };
    }
    
    /**
     * Find documentation files
     */
    async findDocumentationFiles(projectPath) {
        const docFiles = [];
        
        const searchPatterns = [
            '**/swagger.json',
            '**/swagger.yaml', 
            '**/swagger.yml',
            '**/openapi.json',
            '**/openapi.yaml',
            '**/openapi.yml',
            '**/api-docs/**/*',
            '**/docs/api/**/*'
        ];
        
        const glob = require('glob');
        
        for (const pattern of searchPatterns) {
            try {
                const files = glob.sync(pattern, { 
                    cwd: projectPath,
                    ignore: ['**/node_modules/**']
                });
                
                for (const file of files) {
                    const fullPath = path.join(projectPath, file);
                    if (fs.existsSync(fullPath)) {
                        docFiles.push(fullPath);
                    }
                }
            } catch (error) {
                // Ignore glob errors
            }
        }
        
        return docFiles;
    }
    
    // Helper methods
    getLineNumber(content, index) {
        const lines = content.substring(0, index).split('\n');
        return lines.length;
    }
    
    isValidRESTPattern(path, method) {
        // Basic REST pattern validation
        const patterns = this.apiPatterns.restPatterns;
        
        return patterns.resources.test(path) || 
               patterns.resourceWithId.test(path) || 
               patterns.nestedResources.test(path) ||
               this.apiPatterns.graphqlPatterns.endpoint.test(path);
    }
    
    suggestBetterPath(path, method) {
        // Simple suggestions for common anti-patterns
        if (path.endsWith('/create')) {
            return path.replace('/create', '') + ` with ${method} method`;
        }
        if (path.endsWith('/update')) {
            return path.replace('/update', '/:id') + ` with PUT method`;
        }
        if (path.endsWith('/delete')) {
            return path.replace('/delete', '/:id') + ` with DELETE method`;
        }
        if (path.includes('_')) {
            return path.replace(/_/g, '-');
        }
        return `Follow REST conventions for ${path}`;
    }
    
    suggestRESTPattern(path, method) {
        const basePath = path.replace(/\/[^\/]*$/, '');
        
        switch (method) {
            case 'GET':
                return `${basePath}/resources or ${basePath}/resources/:id`;
            case 'POST':
                return `${basePath}/resources`;
            case 'PUT':
            case 'PATCH':
            case 'DELETE':
                return `${basePath}/resources/:id`;
            default:
                return `Follow REST conventions`;
        }
    }
    
    extractHandlerName(handler) {
        // Extract handler name from various formats
        const patterns = [
            // controllerName.methodName
            /([a-zA-Z_$][a-zA-Z0-9_$]*\.[a-zA-Z_$][a-zA-Z0-9_$]*)/,
            // methodName only
            /([a-zA-Z_$][a-zA-Z0-9_$]*)/
        ];
        
        for (const pattern of patterns) {
            const match = handler.match(pattern);
            if (match) {
                return match[1].split('.').pop(); // Get method name only
            }
        }
        
        return null;
    }
    
    matchesPathPattern(path, pattern) {
        // Convert pattern to regex
        const regexPattern = pattern
            .replace(/:\w+/g, '[^/]+')     // :id becomes [^/]+
            .replace(/\*/g, '.*')          // * becomes .*
            .replace(/\//g, '\\/');        // escape slashes
        
        const regex = new RegExp(`^${regexPattern}$`, 'i');
        return regex.test(path);
    }
    
    calculateAPIScore(validation) {
        let score = 100;
        
        // Deduct points for issues
        score -= validation.statistics.patternViolations * 5;
        score -= validation.statistics.missingControllers * 10;
        score -= validation.statistics.unusedControllers * 3;
        
        // Additional deductions for severity
        for (const issue of validation.issues) {
            if (issue.includes('Duplicate endpoint')) score -= 15;
            if (issue.includes('Missing controller')) score -= 10;
            if (issue.includes('Anti-pattern')) score -= 8;
            if (issue.includes('REST convention')) score -= 5;
        }
        
        return Math.max(0, score);
    }
    
    generateAPIRecommendations(validation) {
        const recommendations = [];
        
        if (validation.statistics.missingControllers > 0) {
            recommendations.push({
                priority: 'HIGH',
                action: 'Fix missing controller methods',
                description: `${validation.statistics.missingControllers} routes reference non-existent controller methods`,
                impact: 'Routes will fail at runtime'
            });
        }
        
        if (validation.statistics.patternViolations > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                action: 'Fix API pattern violations',
                description: `${validation.statistics.patternViolations} endpoints violate REST/API conventions`,
                impact: 'API consistency and usability'
            });
        }
        
        if (validation.statistics.unusedControllers > 0) {
            recommendations.push({
                priority: 'LOW',
                action: 'Clean up unused controller methods',
                description: `${validation.statistics.unusedControllers} controller methods are not used by any routes`,
                impact: 'Code cleanliness and maintainability'
            });
        }
        
        // Always add best practices
        recommendations.push({
            priority: 'INFO',
            action: 'Follow API best practices',
            bestPractices: [
                'Use consistent naming conventions (kebab-case for URLs)',
                'Follow REST conventions for HTTP methods',
                'Add API documentation (OpenAPI/Swagger)',
                'Implement proper error handling and status codes',
                'Use consistent response formats',
                'Add request validation and sanitization'
            ]
        });
        
        return recommendations;
    }
}

module.exports = APIPatternValidator;