/**
 * =====================================================================================
 * security-validator.js - Security & Credential Management System
 * =====================================================================================
 * 
 * 🎯 PURPOSE:
 * Business: Prevent hardcoded secrets and ensure proper credential management
 * Technical: Scan code for security vulnerabilities, secrets, and hardcoded values
 * Domain: Universal security validation
 * 
 * 🤖 AI GENERATION INFO:
 * Generated: ${new Date().toISOString()}
 * Patterns: SECURITY_001, CREDENTIAL_MGMT_001, HARDCODE_PREVENTION_001
 * 
 * 🛡️ SECURITY FEATURES:
 * - Hardcode detection and prevention
 * - Credential management validation
 * - Secret scanning and obfuscation
 * - Environment variable enforcement
 * - Security best practices validation
 * 
 * =====================================================================================
 */

class SecurityValidator {
    constructor() {
        this.securityPatterns = {
            // Hardcoded secrets patterns
            secrets: [
                /password\s*[:=]\s*["'][^"']+["']/gi,
                /api[_-]?key\s*[:=]\s*["'][^"']+["']/gi,
                /secret\s*[:=]\s*["'][^"']+["']/gi,
                /token\s*[:=]\s*["'][^"']+["']/gi,
                /access[_-]?key\s*[:=]\s*["'][^"']+["']/gi,
                /private[_-]?key\s*[:=]\s*["'][^"']+["']/gi,
                /database[_-]?url\s*[:=]\s*["'][^"']+["']/gi,
                /connection[_-]?string\s*[:=]\s*["'][^"']+["']/gi,
                /jwt[_-]?secret\s*[:=]\s*["'][^"']+["']/gi,
                /encryption[_-]?key\s*[:=]\s*["'][^"']+["']/gi
            ],
            
            // Hardcoded values that should be configurable
            hardcoded: [
                /https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi,  // URLs
                /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/gi,       // IP addresses
                /localhost:\d+/gi,                            // localhost with port
                /port\s*[:=]\s*\d+/gi,                        // Port numbers
                /timeout\s*[:=]\s*\d+/gi,                     // Timeout values
                /max[_-]?connections\s*[:=]\s*\d+/gi,         // Connection limits
                /buffer[_-]?size\s*[:=]\s*\d+/gi,             // Buffer sizes
            ],
            
            // Credential exposure patterns
            credentials: [
                /username\s*[:=]\s*["'][^"']+["']/gi,
                /email\s*[:=]\s*["'][^"'@]+@[^"']+["']/gi,
                /auth\s*[:=]\s*["'][^"']+["']/gi,
                /bearer\s+[a-zA-Z0-9._-]+/gi,
                /basic\s+[a-zA-Z0-9+/=]+/gi
            ]
        };
        
        this.allowedPatterns = {
            // Patterns yang diizinkan (false positives)
            exemptions: [
                'process.env.',               // Environment variables (GOOD)
                'config.get(',               // Configuration getter (GOOD)  
                'getSecret(',                // Secret getter function (GOOD)
                'fromEnv(',                  // Environment loader (GOOD)
                'vault.get(',                // Vault integration (GOOD)
                'credentials.load(',         // Credential loader (GOOD)
            ]
        };
        
        this.securityBestPractices = {
            environmentVariables: [
                'DATABASE_URL',
                'DATABASE_PASSWORD', 
                'JWT_SECRET',
                'API_KEY',
                'ENCRYPTION_KEY',
                'SMTP_PASSWORD',
                'REDIS_URL',
                'SESSION_SECRET',
                'OAUTH_CLIENT_SECRET',
                'STRIPE_SECRET_KEY'
            ],
            
            configurationPatterns: [
                'process.env.{VARIABLE_NAME}',
                'config.get("{section}.{key}")',
                'vault.getSecret("{secret_path}")',
                'credentials.load("{credential_id}")'
            ]
        };
    }
    
    /**
     * Scan code for security vulnerabilities
     */
    async scanCodeForSecurityIssues(code, filePath = 'unknown') {
        const securityIssues = {
            hardcodedSecrets: [],
            hardcodedValues: [],
            credentialExposure: [],
            securityScore: 100,
            recommendations: [],
            critical: false
        };
        
        try {
            // 1. Scan for hardcoded secrets
            securityIssues.hardcodedSecrets = this.detectHardcodedSecrets(code, filePath);
            
            // 2. Scan for hardcoded configuration values
            securityIssues.hardcodedValues = this.detectHardcodedValues(code, filePath);
            
            // 3. Scan for credential exposure
            securityIssues.credentialExposure = this.detectCredentialExposure(code, filePath);
            
            // 4. Calculate security score
            securityIssues.securityScore = this.calculateSecurityScore(securityIssues);
            
            // 5. Generate recommendations
            securityIssues.recommendations = this.generateSecurityRecommendations(securityIssues);
            
            // 6. Determine if critical
            securityIssues.critical = this.isCriticalSecurityIssue(securityIssues);
            
            return securityIssues;
            
        } catch (error) {
            return {
                error: true,
                message: `Security scan failed: ${error.message}`,
                securityScore: 0,
                critical: true
            };
        }
    }
    
    /**
     * Detect hardcoded secrets in code
     */
    detectHardcodedSecrets(code, filePath) {
        const secrets = [];
        
        for (const pattern of this.securityPatterns.secrets) {
            const matches = code.match(pattern);
            if (matches) {
                for (const match of matches) {
                    // Check if it's an allowed pattern (false positive)
                    const isAllowed = this.allowedPatterns.exemptions.some(exemption => 
                        match.includes(exemption)
                    );
                    
                    if (!isAllowed) {
                        const lineNumber = this.getLineNumber(code, match);
                        secrets.push({
                            type: 'HARDCODED_SECRET',
                            severity: 'CRITICAL',
                            match: this.obfuscateSecret(match),
                            file: filePath,
                            line: lineNumber,
                            recommendation: 'Use environment variables or secure vault'
                        });
                    }
                }
            }
        }
        
        return secrets;
    }
    
    /**
     * Detect hardcoded configuration values
     */
    detectHardcodedValues(code, filePath) {
        const hardcoded = [];
        
        for (const pattern of this.securityPatterns.hardcoded) {
            const matches = code.match(pattern);
            if (matches) {
                for (const match of matches) {
                    // Check if it's in a comment or test file
                    if (!this.isInComment(code, match) && !this.isTestFile(filePath)) {
                        const lineNumber = this.getLineNumber(code, match);
                        hardcoded.push({
                            type: 'HARDCODED_VALUE',
                            severity: 'MEDIUM',
                            match: match,
                            file: filePath,
                            line: lineNumber,
                            recommendation: 'Move to configuration file or environment variable'
                        });
                    }
                }
            }
        }
        
        return hardcoded;
    }
    
    /**
     * Detect credential exposure
     */
    detectCredentialExposure(code, filePath) {
        const credentials = [];
        
        for (const pattern of this.securityPatterns.credentials) {
            const matches = code.match(pattern);
            if (matches) {
                for (const match of matches) {
                    const isAllowed = this.allowedPatterns.exemptions.some(exemption => 
                        match.includes(exemption)
                    );
                    
                    if (!isAllowed) {
                        const lineNumber = this.getLineNumber(code, match);
                        credentials.push({
                            type: 'CREDENTIAL_EXPOSURE',
                            severity: 'HIGH',
                            match: this.obfuscateSecret(match),
                            file: filePath,
                            line: lineNumber,
                            recommendation: 'Use secure credential management system'
                        });
                    }
                }
            }
        }
        
        return credentials;
    }
    
    /**
     * Calculate security score based on issues found
     */
    calculateSecurityScore(securityIssues) {
        let score = 100;
        
        // Critical: Hardcoded secrets (-30 points each)
        score -= securityIssues.hardcodedSecrets.length * 30;
        
        // High: Credential exposure (-20 points each)
        score -= securityIssues.credentialExposure.length * 20;
        
        // Medium: Hardcoded values (-10 points each)
        score -= securityIssues.hardcodedValues.length * 10;
        
        return Math.max(0, score);
    }
    
    /**
     * Generate security recommendations
     */
    generateSecurityRecommendations(securityIssues) {
        const recommendations = [];
        
        if (securityIssues.hardcodedSecrets.length > 0) {
            recommendations.push({
                priority: 'CRITICAL',
                action: 'Remove hardcoded secrets immediately',
                description: 'Replace hardcoded secrets with environment variables or secure vault',
                example: 'Use process.env.API_KEY instead of hardcoded API keys'
            });
        }
        
        if (securityIssues.credentialExposure.length > 0) {
            recommendations.push({
                priority: 'HIGH',
                action: 'Implement secure credential management',
                description: 'Use proper authentication and authorization mechanisms',
                example: 'Implement JWT tokens, OAuth, or session-based auth'
            });
        }
        
        if (securityIssues.hardcodedValues.length > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                action: 'Move hardcoded values to configuration',
                description: 'Use configuration files or environment variables for URLs, ports, etc.',
                example: 'Use config.get("database.port") instead of hardcoded port numbers'
            });
        }
        
        // Always add best practices
        recommendations.push({
            priority: 'INFO',
            action: 'Follow security best practices',
            description: 'Implement comprehensive security measures',
            bestPractices: [
                'Use environment variables for sensitive data',
                'Implement proper input validation',
                'Use HTTPS for all communications',
                'Implement rate limiting and throttling',
                'Use secure session management',
                'Implement proper error handling (no info disclosure)',
                'Use security headers (CORS, CSP, etc.)',
                'Implement logging and monitoring'
            ]
        });
        
        return recommendations;
    }
    
    /**
     * Generate secure configuration template
     */
    generateSecureConfigTemplate(appType = 'generic') {
        return {
            // Environment variables template
            environmentTemplate: {
                // Database
                'DATABASE_URL': 'postgresql://user:pass@localhost:5432/dbname',
                'DATABASE_SSL': 'true',
                'DATABASE_POOL_SIZE': '10',
                
                // Authentication  
                'JWT_SECRET': 'your-super-secure-jwt-secret-here',
                'JWT_EXPIRES_IN': '24h',
                'SESSION_SECRET': 'your-session-secret-here',
                
                // API Keys (replace with actual service names)
                'API_KEY_SERVICE_A': 'your-api-key-here',
                'API_KEY_SERVICE_B': 'your-api-key-here',
                
                // Server Configuration
                'PORT': '3000',
                'NODE_ENV': 'development',
                'API_BASE_URL': 'http://localhost:3000/api',
                
                // Security
                'CORS_ORIGIN': 'http://localhost:3000',
                'RATE_LIMIT_WINDOW': '15', // minutes
                'RATE_LIMIT_MAX': '100',   // requests per window
                
                // Logging
                'LOG_LEVEL': 'info',
                'LOG_FILE': 'app.log',
                
                // Email (if needed)
                'SMTP_HOST': 'smtp.gmail.com',
                'SMTP_PORT': '587',
                'SMTP_USER': 'your-email@domain.com',
                'SMTP_PASS': 'your-email-password',
                
                // Redis (if needed)
                'REDIS_URL': 'redis://localhost:6379'
            },
            
            // Configuration file template
            configTemplate: {
                server: {
                    port: 'process.env.PORT || 3000',
                    host: 'process.env.HOST || "localhost"',
                    apiBaseUrl: 'process.env.API_BASE_URL'
                },
                database: {
                    url: 'process.env.DATABASE_URL',
                    ssl: 'process.env.DATABASE_SSL === "true"',
                    poolSize: 'parseInt(process.env.DATABASE_POOL_SIZE) || 10'
                },
                auth: {
                    jwtSecret: 'process.env.JWT_SECRET',
                    jwtExpiresIn: 'process.env.JWT_EXPIRES_IN || "24h"',
                    sessionSecret: 'process.env.SESSION_SECRET'
                },
                security: {
                    corsOrigin: 'process.env.CORS_ORIGIN',
                    rateLimit: {
                        windowMs: 'parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000',
                        max: 'parseInt(process.env.RATE_LIMIT_MAX)'
                    }
                }
            },
            
            // .env.example template
            envExampleTemplate: `# Server Configuration
PORT=3000
HOST=localhost
NODE_ENV=development
API_BASE_URL=http://localhost:3000/api

# Database Configuration  
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
DATABASE_SSL=false
DATABASE_POOL_SIZE=10

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-here-change-this
JWT_EXPIRES_IN=24h
SESSION_SECRET=your-session-secret-here-change-this

# API Keys
API_KEY_SERVICE_A=your-api-key-here
API_KEY_SERVICE_B=your-api-key-here

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=info
LOG_FILE=app.log

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASS=your-email-password

# Redis Configuration (Optional)
REDIS_URL=redis://localhost:6379`
        };
    }
    
    /**
     * Validate environment variables are properly used
     */
    validateEnvironmentUsage(code, requiredEnvVars = []) {
        const validation = {
            missingEnvVars: [],
            unusedEnvVars: [],
            properUsage: [],
            score: 0
        };
        
        // Check if required environment variables are used
        for (const envVar of requiredEnvVars) {
            const envPattern = new RegExp(`process\\.env\\.${envVar}`, 'gi');
            if (!envPattern.test(code)) {
                validation.missingEnvVars.push(envVar);
            } else {
                validation.properUsage.push(envVar);
            }
        }
        
        // Calculate usage score
        const totalRequired = requiredEnvVars.length;
        const properlyUsed = validation.properUsage.length;
        validation.score = totalRequired > 0 ? (properlyUsed / totalRequired) * 100 : 100;
        
        return validation;
    }
    
    // Helper methods
    getLineNumber(code, searchString) {
        const lines = code.substring(0, code.indexOf(searchString)).split('\n');
        return lines.length;
    }
    
    obfuscateSecret(secret) {
        // Show first 3 and last 3 characters, mask the middle
        if (secret.length <= 6) return '***';
        return secret.substring(0, 3) + '*'.repeat(secret.length - 6) + secret.substring(secret.length - 3);
    }
    
    isInComment(code, match) {
        const matchIndex = code.indexOf(match);
        const lineStart = code.lastIndexOf('\n', matchIndex);
        const lineEnd = code.indexOf('\n', matchIndex);
        const line = code.substring(lineStart, lineEnd);
        return line.includes('//') || line.includes('/*') || line.includes('*');
    }
    
    isTestFile(filePath) {
        return /\.(test|spec)\.(js|ts)$/i.test(filePath) || filePath.includes('/test/') || filePath.includes('/tests/');
    }
    
    isCriticalSecurityIssue(securityIssues) {
        return securityIssues.hardcodedSecrets.length > 0 || 
               securityIssues.credentialExposure.length > 0 ||
               securityIssues.securityScore < 70;
    }
    
    /**
     * Auto-fix security issues (where possible)
     */
    async autoFixSecurityIssues(code, filePath, securityIssues) {
        let fixedCode = code;
        const appliedFixes = [];
        
        try {
            // Fix hardcoded secrets by replacing with environment variables
            for (const secret of securityIssues.hardcodedSecrets) {
                const envVarName = this.generateEnvVarName(secret.match);
                const envVarUsage = `process.env.${envVarName}`;
                
                fixedCode = fixedCode.replace(secret.match, envVarUsage);
                appliedFixes.push({
                    type: 'HARDCODED_SECRET_FIX',
                    original: this.obfuscateSecret(secret.match),
                    replacement: envVarUsage,
                    envVar: envVarName
                });
            }
            
            // Fix simple hardcoded values
            for (const hardcoded of securityIssues.hardcodedValues) {
                if (hardcoded.match.includes('port')) {
                    const replacement = 'process.env.PORT || 3000';
                    fixedCode = fixedCode.replace(hardcoded.match, replacement);
                    appliedFixes.push({
                        type: 'HARDCODED_VALUE_FIX',
                        original: hardcoded.match,
                        replacement: replacement
                    });
                }
            }
            
            return {
                fixedCode,
                appliedFixes,
                success: true
            };
            
        } catch (error) {
            return {
                fixedCode: code,
                appliedFixes: [],
                success: false,
                error: error.message
            };
        }
    }
    
    generateEnvVarName(secretMatch) {
        // Generate appropriate environment variable name based on the secret type
        if (secretMatch.includes('password')) return 'DATABASE_PASSWORD';
        if (secretMatch.includes('api') && secretMatch.includes('key')) return 'API_KEY';
        if (secretMatch.includes('jwt') && secretMatch.includes('secret')) return 'JWT_SECRET';
        if (secretMatch.includes('token')) return 'ACCESS_TOKEN';
        if (secretMatch.includes('secret')) return 'APP_SECRET';
        return 'SECURE_VALUE';
    }
}

module.exports = SecurityValidator;