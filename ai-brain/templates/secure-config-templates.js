/**
 * =====================================================================================
 * secure-config-templates.js - Secure Configuration Templates
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Provide secure configuration templates for different application types
 * Technical: Generate environment variables, config files, and security best practices
 * Domain: Universal security configuration
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: SECURE_CONFIG_001, ENV_TEMPLATE_001, CREDENTIAL_MGMT_001
 * 
 * 🛡️ SECURITY TEMPLATES:
 * - Environment variable templates
 * - Configuration file patterns
 * - Credential management examples
 * - Security middleware templates
 * 
 * =====================================================================================
 */

class SecureConfigTemplates {
    constructor() {
        this.templates = {
            ecommerce: this.getEcommerceTemplate(),
            blog: this.getBlogTemplate(),
            inventory: this.getInventoryTemplate(),
            financial: this.getFinancialTemplate(),
            generic: this.getGenericTemplate()
        };
    }
    
    /**
     * Get secure configuration template for specific domain
     */
    getTemplateForDomain(domain = 'generic') {
        return this.templates[domain] || this.templates.generic;
    }
    
    /**
     * E-commerce application security template
     */
    getEcommerceTemplate() {
        return {
            envTemplate: `# =================================================================
# E-COMMERCE APPLICATION - SECURE ENVIRONMENT VARIABLES
# =================================================================
# 
# 🛡️ SECURITY NOTE: Never commit this file with actual values!
# Copy to .env and fill with real credentials
#
# =================================================================

# Server Configuration
PORT=3000
HOST=localhost
NODE_ENV=development
API_BASE_URL=http://localhost:3000/api

# Database Configuration
DATABASE_URL=postgresql://user:pass@localhost:5432/ecommerce_db
DATABASE_SSL=false
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
DATABASE_TIMEOUT=60000

# Authentication & Authorization
JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d
SESSION_SECRET=your-session-secret-min-32-chars
BCRYPT_ROUNDS=12

# Payment Gateway (Example: Stripe)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
PAYPAL_CLIENT_ID=your_paypal_client_id_here
PAYPAL_CLIENT_SECRET=your_paypal_client_secret_here

# Email Services
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@domain.com
SMTP_PASS=your-app-specific-password
EMAIL_FROM=noreply@yourstore.com

# File Upload & Storage
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-ecommerce-bucket
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=jpg,jpeg,png,gif,webp

# Redis Cache & Sessions
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your_redis_password
SESSION_STORE=redis
SESSION_MAX_AGE=86400000

# Security & Rate Limiting
CORS_ORIGIN=http://localhost:3000,https://yourstore.com
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_MAX_LOGIN_ATTEMPTS=5
ACCOUNT_LOCKOUT_DURATION=1800000

# Logging & Monitoring
LOG_LEVEL=info
LOG_FILE=logs/ecommerce.log
ERROR_LOG_FILE=logs/error.log
SENTRY_DSN=https://your-sentry-dsn-here

# Third-party Integrations
GOOGLE_ANALYTICS_ID=GA-XXXXXXXXX
FACEBOOK_PIXEL_ID=your_facebook_pixel_id
SHIPPING_API_KEY=your_shipping_api_key
TAX_CALCULATION_API_KEY=your_tax_api_key

# Development & Testing
SEED_DATABASE=false
ENABLE_DEBUG=false
MOCK_PAYMENT_GATEWAY=true`,

            configFileTemplate: `/**
 * Secure Configuration Manager for E-commerce Application
 * 
 * 🛡️ SECURITY: All sensitive data loaded from environment variables
 */

const config = {
    // Server Configuration
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
        nodeEnv: process.env.NODE_ENV || 'development'
    },
    
    // Database Configuration
    database: {
        url: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_SSL === 'true',
        pool: {
            min: parseInt(process.env.DATABASE_POOL_MIN) || 2,
            max: parseInt(process.env.DATABASE_POOL_MAX) || 10
        },
        timeout: parseInt(process.env.DATABASE_TIMEOUT) || 60000
    },
    
    // Authentication Configuration
    auth: {
        jwt: {
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.JWT_EXPIRES_IN || '24h',
            refreshSecret: process.env.JWT_REFRESH_SECRET,
            refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
        },
        session: {
            secret: process.env.SESSION_SECRET,
            store: process.env.SESSION_STORE || 'memory',
            maxAge: parseInt(process.env.SESSION_MAX_AGE) || 86400000
        },
        bcrypt: {
            rounds: parseInt(process.env.BCRYPT_ROUNDS) || 12
        }
    },
    
    // Payment Configuration
    payment: {
        stripe: {
            secretKey: process.env.STRIPE_SECRET_KEY,
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET
        },
        paypal: {
            clientId: process.env.PAYPAL_CLIENT_ID,
            clientSecret: process.env.PAYPAL_CLIENT_SECRET
        }
    },
    
    // Email Configuration
    email: {
        smtp: {
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        },
        from: process.env.EMAIL_FROM
    },
    
    // File Upload Configuration
    upload: {
        aws: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            region: process.env.AWS_REGION || 'us-east-1',
            bucket: process.env.AWS_S3_BUCKET
        },
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880,
        allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || ['jpg', 'jpeg', 'png']
    },
    
    // Cache Configuration
    cache: {
        redis: {
            url: process.env.REDIS_URL,
            password: process.env.REDIS_PASSWORD
        }
    },
    
    // Security Configuration
    security: {
        cors: {
            origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000']
        },
        rateLimit: {
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000 || 15 * 60 * 1000,
            maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
            maxLoginAttempts: parseInt(process.env.RATE_LIMIT_MAX_LOGIN_ATTEMPTS) || 5,
            lockoutDuration: parseInt(process.env.ACCOUNT_LOCKOUT_DURATION) || 30 * 60 * 1000
        }
    },
    
    // Logging Configuration
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: process.env.LOG_FILE || 'logs/app.log',
        errorFile: process.env.ERROR_LOG_FILE || 'logs/error.log',
        sentryDsn: process.env.SENTRY_DSN
    }
};

// Validation: Ensure critical environment variables are set
const requiredEnvVars = [
    'DATABASE_URL',
    'JWT_SECRET', 
    'SESSION_SECRET'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    throw new Error(\`Missing required environment variables: \${missingEnvVars.join(', ')}\`);
}

module.exports = config;`,

            securityMiddlewareTemplate: `/**
 * Security Middleware for E-commerce Application
 * 
 * 🛡️ Implements comprehensive security measures
 */

const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const config = require('./config');

class SecurityMiddleware {
    
    /**
     * Configure CORS with secure settings
     */
    static configureCors() {
        return cors({
            origin: config.security.cors.origin,
            credentials: true,
            optionsSuccessStatus: 200,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
        });
    }
    
    /**
     * Configure security headers with Helmet
     */
    static configureHelmet() {
        return helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'"],
                    fontSrc: ["'self'"],
                    objectSrc: ["'none'"],
                    mediaSrc: ["'self'"],
                    frameSrc: ["'none'"]
                }
            },
            crossOriginEmbedderPolicy: false
        });
    }
    
    /**
     * Configure rate limiting
     */
    static configureRateLimit() {
        return rateLimit({
            windowMs: config.security.rateLimit.windowMs,
            max: config.security.rateLimit.maxRequests,
            message: {
                error: 'Too many requests, please try again later',
                retryAfter: config.security.rateLimit.windowMs / 1000
            },
            standardHeaders: true,
            legacyHeaders: false
        });
    }
    
    /**
     * Strict rate limiting for authentication endpoints
     */
    static configureAuthRateLimit() {
        return rateLimit({
            windowMs: config.security.rateLimit.windowMs,
            max: config.security.rateLimit.maxLoginAttempts,
            message: {
                error: 'Too many login attempts, account temporarily locked',
                lockoutDuration: config.security.rateLimit.lockoutDuration / 1000
            },
            skipSuccessfulRequests: true
        });
    }
    
    /**
     * JWT Authentication middleware
     */
    static authenticateJWT(req, res, next) {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                error: 'Access token required',
                code: 'TOKEN_MISSING'
            });
        }
        
        try {
            const decoded = jwt.verify(token, config.auth.jwt.secret);
            req.user = decoded;
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ 
                    error: 'Token expired',
                    code: 'TOKEN_EXPIRED'
                });
            } else if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ 
                    error: 'Invalid token',
                    code: 'TOKEN_INVALID'
                });
            } else {
                return res.status(500).json({ 
                    error: 'Token verification failed',
                    code: 'TOKEN_VERIFICATION_FAILED'
                });
            }
        }
    }
    
    /**
     * Role-based authorization middleware
     */
    static authorizeRole(...allowedRoles) {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({ 
                    error: 'Authentication required',
                    code: 'AUTH_REQUIRED'
                });
            }
            
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({ 
                    error: 'Insufficient permissions',
                    code: 'INSUFFICIENT_PERMISSIONS',
                    required: allowedRoles,
                    current: req.user.role
                });
            }
            
            next();
        };
    }
    
    /**
     * Input sanitization middleware
     */
    static sanitizeInput(req, res, next) {
        // Basic XSS protection
        const sanitizeString = (str) => {
            if (typeof str !== 'string') return str;
            return str
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#x27;')
                .replace(/\\//g, '&#x2F;');
        };
        
        const sanitizeObject = (obj) => {
            if (typeof obj !== 'object' || obj === null) return obj;
            
            const sanitized = {};
            for (const key in obj) {
                if (typeof obj[key] === 'string') {
                    sanitized[key] = sanitizeString(obj[key]);
                } else if (typeof obj[key] === 'object') {
                    sanitized[key] = sanitizeObject(obj[key]);
                } else {
                    sanitized[key] = obj[key];
                }
            }
            return sanitized;
        };
        
        // Sanitize request body
        if (req.body && typeof req.body === 'object') {
            req.body = sanitizeObject(req.body);
        }
        
        // Sanitize query parameters
        if (req.query && typeof req.query === 'object') {
            req.query = sanitizeObject(req.query);
        }
        
        next();
    }
    
    /**
     * Security logging middleware
     */
    static securityLogger(req, res, next) {
        const startTime = Date.now();
        
        // Log security-relevant information
        const securityInfo = {
            timestamp: new Date().toISOString(),
            method: req.method,
            url: req.url,
            ip: req.ip || req.connection.remoteAddress,
            userAgent: req.get('User-Agent'),
            authorization: req.get('Authorization') ? 'Bearer [REDACTED]' : 'None',
            userId: req.user?.id || 'Anonymous'
        };
        
        // Log request
        console.log(\`[SECURITY] \${JSON.stringify(securityInfo)}\`);
        
        res.on('finish', () => {
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            // Log response
            const responseInfo = {
                ...securityInfo,
                statusCode: res.statusCode,
                duration: \`\${duration}ms\`,
                timestamp: new Date().toISOString()
            };
            
            console.log(\`[SECURITY_RESPONSE] \${JSON.stringify(responseInfo)}\`);
        });
        
        next();
    }
}

module.exports = SecurityMiddleware;`
        };
    }
    
    /**
     * Blog/CMS application security template
     */
    getBlogTemplate() {
        return {
            envTemplate: `# =================================================================
# BLOG/CMS APPLICATION - SECURE ENVIRONMENT VARIABLES
# =================================================================

# Server Configuration
PORT=3000
HOST=localhost
NODE_ENV=development
API_BASE_URL=http://localhost:3000/api

# Database Configuration  
DATABASE_URL=postgresql://user:pass@localhost:5432/blog_db
DATABASE_SSL=false
DATABASE_POOL_MAX=10

# Authentication
JWT_SECRET=your-blog-jwt-secret-min-32-chars
JWT_EXPIRES_IN=24h
SESSION_SECRET=your-blog-session-secret-min-32-chars
ADMIN_EMAIL=admin@yourblog.com
ADMIN_PASSWORD=secure-admin-password-change-this

# Content Management
UPLOAD_PATH=uploads/
MAX_FILE_SIZE=10485760
ALLOWED_IMAGE_TYPES=jpg,jpeg,png,gif,webp
ALLOWED_DOCUMENT_TYPES=pdf,doc,docx

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASS=your-email-password

# SEO & Analytics
GOOGLE_ANALYTICS_ID=GA-XXXXXXXXX
SITEMAP_URL=https://yourblog.com/sitemap.xml

# Security
CORS_ORIGIN=https://yourblog.com
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Caching
REDIS_URL=redis://localhost:6379
CACHE_TTL=3600`,
            
            requiredEnvVars: [
                'DATABASE_URL',
                'JWT_SECRET',
                'SESSION_SECRET',
                'ADMIN_EMAIL'
            ]
        };
    }
    
    /**
     * Get generic security template
     */
    getGenericTemplate() {
        return {
            envTemplate: `# =================================================================
# GENERIC APPLICATION - SECURE ENVIRONMENT VARIABLES
# =================================================================

# Server Configuration
PORT=3000
HOST=localhost
NODE_ENV=development

# Database Configuration
DATABASE_URL=your_database_connection_string_here
DATABASE_SSL=false

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
SESSION_SECRET=your-session-secret-min-32-chars

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=info`,
            
            requiredEnvVars: [
                'DATABASE_URL',
                'JWT_SECRET'
            ]
        };
    }
    
    /**
     * Generate Docker secrets management template
     */
    getDockerSecretsTemplate() {
        return {
            dockerComposeSecrets: `# docker-compose.yml with secrets management
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL_FILE=/run/secrets/db_url
      - JWT_SECRET_FILE=/run/secrets/jwt_secret
    secrets:
      - db_url
      - jwt_secret
    depends_on:
      - database

  database:
    image: postgres:14
    environment:
      - POSTGRES_DB=appdb
      - POSTGRES_PASSWORD_FILE=/run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

secrets:
  db_url:
    external: true
  jwt_secret:
    external: true
  db_password:
    external: true

volumes:
  postgres_data:`,

            secretsLoader: `/**
 * Docker Secrets Loader
 * Loads secrets from Docker secrets or environment variables
 */
const fs = require('fs');
const path = require('path');

class SecretsLoader {
    static loadSecret(secretName, fallbackEnvVar = null) {
        // Try Docker secrets first
        const secretFile = process.env[\`\${secretName.toUpperCase()}_FILE\`];
        if (secretFile && fs.existsSync(secretFile)) {
            return fs.readFileSync(secretFile, 'utf8').trim();
        }
        
        // Fallback to environment variable
        const envVar = fallbackEnvVar || secretName.toUpperCase();
        const envValue = process.env[envVar];
        if (envValue) {
            return envValue;
        }
        
        throw new Error(\`Secret '\${secretName}' not found in Docker secrets or environment variables\`);
    }
    
    static loadConfig() {
        return {
            database: {
                url: this.loadSecret('database_url', 'DATABASE_URL')
            },
            auth: {
                jwtSecret: this.loadSecret('jwt_secret', 'JWT_SECRET'),
                sessionSecret: this.loadSecret('session_secret', 'SESSION_SECRET')
            }
        };
    }
}

module.exports = SecretsLoader;`
        };
    }
}

module.exports = SecureConfigTemplates;