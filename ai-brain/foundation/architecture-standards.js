// AI Brain - Architecture & Naming Standards
// Standardized folder structure, naming conventions, and centralized imports

const fs = require('fs').promises;
const path = require('path');

class ArchitectureStandards {
    constructor() {
        this.folderStandards = new Map();
        this.namingConventions = new Map();
        this.importPaths = new Map();
        this.centralizedImports = new Map();
        
        // Standard folder structure untuk semua implementasi
        this.standardStructure = {
            // Root level - MVP minimal structure
            root: {
                'services/': 'Microservices implementation',
                'shared/': 'Shared utilities dan constants',
                'config/': 'Configuration files',
                'docs/': 'Documentation',
                'scripts/': 'Build dan deployment scripts',
                'tests/': 'Test files',
                'docker/': 'Docker configurations'
            },
            
            // Service level - setiap microservice
            service: {
                'index.js': 'Service entry point',
                'routes/': 'API route definitions',
                'controllers/': 'Business logic controllers',
                'models/': 'Data models',
                'middleware/': 'Service-specific middleware',
                'utils/': 'Service utilities',
                'tests/': 'Service tests',
                'config/': 'Service configuration',
                'Dockerfile': 'Container definition'
            },
            
            // Shared level - untuk shared components
            shared: {
                'database/': 'Database utilities dan connections',
                'auth/': 'Authentication utilities',
                'validation/': 'Input validation schemas',
                'errors/': 'Error handling utilities',
                'logger/': 'Logging utilities',
                'events/': 'Event handling',
                'types/': 'Type definitions',
                'constants/': 'Application constants'
            }
        };
        
        this.initializeArchitectureStandards();
    }

    // 🏗️ Generate standard folder structure
    async generateStandardStructure(outputPath, domain, appName) {
        const structure = {
            // Root structure
            [`${appName}/`]: 'Application root directory',
            [`${appName}/services/`]: 'Microservices directory',
            [`${appName}/shared/`]: 'Shared utilities directory',
            [`${appName}/config/`]: 'Configuration directory',
            [`${appName}/docs/`]: 'Documentation directory',
            [`${appName}/scripts/`]: 'Build and deployment scripts',
            [`${appName}/tests/`]: 'Integration tests',
            [`${appName}/docker/`]: 'Docker configurations',
            
            // Centralized imports
            [`${appName}/shared/imports/`]: 'Centralized import manager',
            [`${appName}/shared/imports/index.js`]: 'Main import router',
            [`${appName}/shared/imports/services.js`]: 'Service imports',
            [`${appName}/shared/imports/utils.js`]: 'Utility imports',
            [`${appName}/shared/imports/config.js`]: 'Configuration imports',
            
            // Shared components
            [`${appName}/shared/database/`]: 'Database utilities',
            [`${appName}/shared/auth/`]: 'Authentication utilities',
            [`${appName}/shared/validation/`]: 'Input validation',
            [`${appName}/shared/errors/`]: 'Error handling',
            [`${appName}/shared/logger/`]: 'Logging utilities',
            [`${appName}/shared/events/`]: 'Event handling',
            [`${appName}/shared/constants/`]: 'Application constants',
            
            // Domain-specific services (akan di-generate sesuai domain)
            ...this.generateDomainServices(appName, domain)
        };
        
        return structure;
    }

    // 🏷️ Generate naming conventions
    generateNamingConventions() {
        return {
            // File naming
            files: {
                services: 'kebab-case',           // user-service, product-service
                controllers: 'kebab-case',        // user-controller.js
                models: 'PascalCase',            // User.js, Product.js  
                utilities: 'kebab-case',         // auth-utils.js
                configurations: 'kebab-case',     // database-config.js
                tests: 'kebab-case.test.js',     // user-service.test.js
                documentation: 'UPPERCASE.md'    // README.md, API.md
            },
            
            // Directory naming
            directories: {
                services: 'kebab-case',          // user-service/, product-service/
                shared: 'kebab-case',            // auth-utils/, database-connection/
                features: 'kebab-case',          // shopping-cart/, order-management/
                tests: 'kebab-case'              // unit-tests/, integration-tests/
            },
            
            // Variable naming
            variables: {
                constants: 'SCREAMING_SNAKE_CASE',   // API_BASE_URL, MAX_RETRY_COUNT
                functions: 'camelCase',              // getUserById, createOrder
                classes: 'PascalCase',               // UserService, ProductController
                interfaces: 'PascalCase',            // IUserRepository, IEventHandler
                enums: 'PascalCase',                 // OrderStatus, UserRole
                files_exports: 'camelCase'           // userService, productModel
            },
            
            // API naming
            api: {
                endpoints: 'kebab-case',         // /api/user-profile, /api/order-history
                parameters: 'camelCase',         // userId, productId
                query_params: 'snake_case',      // ?user_id=123&include_orders=true
                headers: 'kebab-case',           // x-auth-token, x-request-id
                response_fields: 'camelCase'     // { userId: 123, userName: "john" }
            },
            
            // Database naming
            database: {
                tables: 'snake_case',            // user_profiles, order_items
                columns: 'snake_case',           // user_id, created_at
                indexes: 'snake_case',           // idx_user_email, idx_order_status
                constraints: 'snake_case',       // fk_user_id, uk_email
                procedures: 'snake_case'         // sp_get_user_orders
            },
            
            // Docker naming
            docker: {
                containers: 'kebab-case',        // user-service, product-service
                images: 'kebab-case',            // ecommerce-user-service
                networks: 'kebab-case',          // ecommerce-network
                volumes: 'kebab-case'            // ecommerce-data
            }
        };
    }

    // 📦 Generate centralized import system
    generateCentralizedImports(appName, services, domain) {
        const imports = {
            // Main import router
            'index.js': this.generateMainImportRouter(appName),
            
            // Service imports
            'services.js': this.generateServiceImports(services),
            
            // Utility imports  
            'utils.js': this.generateUtilityImports(domain),
            
            // Configuration imports
            'config.js': this.generateConfigImports(domain),
            
            // Model imports
            'models.js': this.generateModelImports(domain),
            
            // Middleware imports
            'middleware.js': this.generateMiddlewareImports(),
            
            // Validation imports
            'validation.js': this.generateValidationImports(domain)
        };
        
        return imports;
    }

    // 🔗 Main import router
    generateMainImportRouter(appName) {
        return `/**
 * =====================================================================================
 * ${appName} - Centralized Import Router
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Central import management untuk semua aplikasi components
 * Technical: Single source of truth untuk semua file imports
 * Domain: universal
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: CENTRALIZED_IMPORTS, MVP_MINIMAL
 * 
 * 📦 IMPORT CATEGORIES:
 * - services: Microservice imports
 * - utils: Utility function imports  
 * - config: Configuration imports
 * - models: Data model imports
 * - middleware: Middleware imports
 * - validation: Validation schema imports
 * 
 * 🔧 USAGE:
 * const { services, utils, config } = require('./shared/imports');
 * const userService = services.userService;
 * const dbConfig = config.database;
 * 
 * =====================================================================================
 */

// Centralized import exports
const services = require('./services');
const utils = require('./utils');
const config = require('./config');
const models = require('./models');
const middleware = require('./middleware');
const validation = require('./validation');

// Export all import categories
module.exports = {
    services,
    utils,
    config,
    models,
    middleware,
    validation,
    
    // Quick access helpers
    db: config.database,
    auth: utils.auth,
    logger: utils.logger,
    validator: validation.schemas,
    
    // Service shortcuts (akan di-update otomatis)
    userService: services.userService,
    // Tambahkan service shortcuts lain sesuai domain
};

// 📋 Import registry untuk AI tracking
module.exports._registry = {
    lastUpdated: '${new Date().toISOString()}',
    totalImports: 0, // Will be calculated
    categories: ['services', 'utils', 'config', 'models', 'middleware', 'validation'],
    autoUpdated: true
};`;
    }

    // 🔧 Service imports
    generateServiceImports(services) {
        const serviceImports = services.map(service => 
            `const ${this.toCamelCase(service.name)} = require('../../services/${service.name}');`
        ).join('\n');
        
        const serviceExports = services.map(service => 
            `    ${this.toCamelCase(service.name)}`
        ).join(',\n');

        return `/**
 * Service Imports - Centralized Microservice Access
 * Auto-generated service import management
 */

// Service imports
${serviceImports}

// Service exports
module.exports = {
${serviceExports}
};

// Service registry untuk AI tracking
module.exports._serviceRegistry = {
    count: ${services.length},
    services: [${services.map(s => `'${s.name}'`).join(', ')}],
    lastUpdated: '${new Date().toISOString()}'
};`;
    }

    // 🛠️ Utility imports
    generateUtilityImports(domain) {
        return `/**
 * Utility Imports - Centralized Utility Access
 * Auto-generated utility import management
 */

// Core utilities
const auth = require('../../shared/auth');
const logger = require('../../shared/logger');
const database = require('../../shared/database');
const validation = require('../../shared/validation');
const errors = require('../../shared/errors');
const events = require('../../shared/events');

// Domain-specific utilities
${this.generateDomainUtilities(domain)}

// Utility exports
module.exports = {
    // Core utilities
    auth,
    logger,
    database,
    validation,
    errors,
    events,
    
    // Domain utilities
    ${this.generateDomainUtilityExports(domain)},
    
    // Quick access helpers
    log: logger.log,
    error: errors.handle,
    validate: validation.validate,
    emit: events.emit
};`;
    }

    // ⚙️ Configuration imports
    generateConfigImports(domain) {
        return `/**
 * Configuration Imports - Centralized Config Access
 * Auto-generated configuration import management
 */

// Core configurations
const database = require('../../config/database-config');
const server = require('../../config/server-config');
const auth = require('../../config/auth-config');
const redis = require('../../config/redis-config');
const docker = require('../../config/docker-config');

// Environment configurations
const development = require('../../config/environments/development');
const production = require('../../config/environments/production');
const test = require('../../config/environments/test');

// Domain-specific configurations
${this.generateDomainConfigs(domain)}

// Configuration exports
module.exports = {
    // Core configs
    database,
    server,
    auth,
    redis,
    docker,
    
    // Environment configs
    environments: {
        development,
        production,
        test
    },
    
    // Domain configs
    ${this.generateDomainConfigExports(domain)},
    
    // Current environment
    current: process.env.NODE_ENV || 'development',
    
    // Quick access
    db: database,
    port: server.port,
    jwtSecret: auth.jwtSecret
};`;
    }

    // 📄 Model imports
    generateModelImports(domain) {
        const models = this.getDomainModels(domain);
        
        const modelImports = models.map(model => 
            `const ${model} = require('../../shared/models/${model}');`
        ).join('\n');
        
        const modelExports = models.map(model => 
            `    ${model}`
        ).join(',\n');

        return `/**
 * Model Imports - Centralized Data Model Access
 * Auto-generated model import management
 */

// Model imports
${modelImports}

// Model exports
module.exports = {
${modelExports}
};

// Model registry untuk AI tracking
module.exports._modelRegistry = {
    count: ${models.length},
    models: [${models.map(m => `'${m}'`).join(', ')}],
    domain: '${domain}',
    lastUpdated: '${new Date().toISOString()}'
};`;
    }

    // 🔒 Middleware imports
    generateMiddlewareImports() {
        return `/**
 * Middleware Imports - Centralized Middleware Access
 * Auto-generated middleware import management
 */

// Core middleware
const auth = require('../../shared/middleware/auth-middleware');
const validation = require('../../shared/middleware/validation-middleware');
const errorHandler = require('../../shared/middleware/error-middleware');
const logging = require('../../shared/middleware/logging-middleware');
const cors = require('../../shared/middleware/cors-middleware');
const rateLimit = require('../../shared/middleware/rate-limit-middleware');

// Middleware exports
module.exports = {
    auth,
    validation,
    errorHandler,
    logging,
    cors,
    rateLimit,
    
    // Middleware chains
    standard: [logging, cors, errorHandler],
    authenticated: [logging, cors, auth, errorHandler],
    validated: [logging, cors, validation, errorHandler]
};`;
    }

    // ✅ Validation imports
    generateValidationImports(domain) {
        return `/**
 * Validation Imports - Centralized Validation Schema Access
 * Auto-generated validation import management
 */

// Core validation schemas
const common = require('../../shared/validation/common-schemas');
const auth = require('../../shared/validation/auth-schemas');
const api = require('../../shared/validation/api-schemas');

// Domain-specific validation schemas
${this.generateDomainValidationSchemas(domain)}

// Validation exports
module.exports = {
    schemas: {
        common,
        auth,
        api,
        ${this.generateDomainValidationExports(domain)}
    },
    
    // Quick validators
    validateId: common.id,
    validateEmail: common.email,
    validatePassword: auth.password,
    validateApiRequest: api.request
};`;
    }

    // 🏗️ Apply naming conventions to code
    applyNamingConventions(code, type) {
        const conventions = this.generateNamingConventions();
        
        switch (type) {
            case 'service':
                return this.applyServiceNaming(code, conventions);
            case 'controller':
                return this.applyControllerNaming(code, conventions);
            case 'model':
                return this.applyModelNaming(code, conventions);
            case 'api':
                return this.applyApiNaming(code, conventions);
            default:
                return code;
        }
    }

    // 📁 Validate folder structure
    async validateFolderStructure(basePath) {
        const violations = [];
        const structure = await this.analyzeFolderStructure(basePath);
        
        // Check standard structure compliance
        for (const [expectedPath, description] of Object.entries(this.standardStructure.root)) {
            const fullPath = path.join(basePath, expectedPath);
            try {
                await fs.access(fullPath);
            } catch {
                violations.push({
                    type: 'MISSING_DIRECTORY',
                    path: expectedPath,
                    description: description,
                    severity: 'medium'
                });
            }
        }
        
        // Check naming conventions
        const namingViolations = await this.validateNamingConventions(basePath);
        violations.push(...namingViolations);
        
        return {
            isValid: violations.length === 0,
            violations: violations,
            structure: structure,
            score: this.calculateStructureScore(violations)
        };
    }

    // 🎯 Auto-fix structure violations
    async autoFixStructure(basePath, violations) {
        const fixes = [];
        
        for (const violation of violations) {
            if (violation.type === 'MISSING_DIRECTORY') {
                try {
                    const dirPath = path.join(basePath, violation.path);
                    await fs.mkdir(dirPath, { recursive: true });
                    fixes.push({
                        type: 'DIRECTORY_CREATED',
                        path: violation.path,
                        success: true
                    });
                } catch (error) {
                    fixes.push({
                        type: 'DIRECTORY_CREATION_FAILED',
                        path: violation.path,
                        error: error.message,
                        success: false
                    });
                }
            }
        }
        
        return fixes;
    }

    // Helper methods
    generateDomainServices(appName, domain) {
        const services = this.getDomainServices(domain);
        const structure = {};
        
        services.forEach(service => {
            const servicePath = `${appName}/services/${service.name}/`;
            structure[servicePath] = `${service.description} microservice`;
            
            // Standard service structure
            Object.entries(this.standardStructure.service).forEach(([file, desc]) => {
                structure[`${servicePath}${file}`] = desc;
            });
        });
        
        return structure;
    }

    getDomainServices(domain) {
        const serviceMap = {
            'ecommerce': [
                { name: 'user-service', description: 'User management' },
                { name: 'product-service', description: 'Product catalog' },
                { name: 'order-service', description: 'Order processing' },
                { name: 'payment-service', description: 'Payment processing' }
            ],
            'blog': [
                { name: 'content-service', description: 'Content management' },
                { name: 'user-service', description: 'User management' },
                { name: 'comment-service', description: 'Comment system' }
            ],
            'inventory': [
                { name: 'item-service', description: 'Item management' },
                { name: 'warehouse-service', description: 'Warehouse operations' },
                { name: 'supplier-service', description: 'Supplier management' }
            ]
        };
        
        return serviceMap[domain] || [
            { name: 'core-service', description: 'Core application service' }
        ];
    }

    getDomainModels(domain) {
        const modelMap = {
            'ecommerce': ['User', 'Product', 'Order', 'Payment', 'Cart'],
            'blog': ['User', 'Post', 'Comment', 'Category', 'Tag'],
            'inventory': ['Item', 'Warehouse', 'Supplier', 'StockMovement']
        };
        
        return modelMap[domain] || ['Entity'];
    }

    generateDomainUtilities(domain) {
        const utilityMap = {
            'ecommerce': 'const payment = require(\'../../shared/utils/payment-utils\');\nconst cart = require(\'../../shared/utils/cart-utils\');',
            'blog': 'const content = require(\'../../shared/utils/content-utils\');\nconst seo = require(\'../../shared/utils/seo-utils\');',
            'inventory': 'const stock = require(\'../../shared/utils/stock-utils\');\nconst warehouse = require(\'../../shared/utils/warehouse-utils\');'
        };
        
        return utilityMap[domain] || '// No domain-specific utilities';
    }

    generateDomainUtilityExports(domain) {
        const exportMap = {
            'ecommerce': 'payment,\n    cart',
            'blog': 'content,\n    seo',
            'inventory': 'stock,\n    warehouse'
        };
        
        return exportMap[domain] || '';
    }

    generateDomainConfigs(domain) {
        return `const ${domain} = require('../../config/${domain}-config');`;
    }

    generateDomainConfigExports(domain) {
        return `${domain}`;
    }

    generateDomainValidationSchemas(domain) {
        const models = this.getDomainModels(domain);
        return models.map(model => 
            `const ${model.toLowerCase()} = require('../../shared/validation/${model.toLowerCase()}-schemas');`
        ).join('\n');
    }

    generateDomainValidationExports(domain) {
        const models = this.getDomainModels(domain);
        return models.map(model => `${model.toLowerCase()}`).join(',\n        ');
    }

    toCamelCase(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    }

    async analyzeFolderStructure(basePath) {
        // Implementation for analyzing existing folder structure
        return {};
    }

    async validateNamingConventions(basePath) {
        // Implementation for validating naming conventions
        return [];
    }

    calculateStructureScore(violations) {
        const maxScore = 100;
        const deduction = violations.length * 10;
        return Math.max(0, maxScore - deduction);
    }

    initializeArchitectureStandards() {
        console.log('🏗️ Architecture Standards initialized');
        console.log('📁 Standard folder structure loaded');
        console.log('🏷️ Naming conventions configured');
        console.log('📦 Centralized import system ready');
    }
}

module.exports = { ArchitectureStandards };