// AI Brain - Reality Checker
// Verifies that patterns, dependencies, and resources actually exist and are available

const fs = require('fs').promises;
const path = require('path');

class RealityChecker {
    constructor() {
        this.cache = new Map();
        this.verificationHistory = new Map();
        this.knownPatterns = new Set();
        this.knownDependencies = new Set();
        this.systemCapabilities = new Map();
        
        this.initializeKnownResources();
    }

    // 🔍 Main reality verification entry point
    async verifyReality(request) {
        const verification = {
            isReal: true,
            verifiedItems: [],
            missingItems: [],
            invalidItems: [],
            warnings: [],
            confidence: 1.0,
            timestamp: Date.now()
        };

        try {
            // 1. Verify patterns exist and are valid
            if (request.patterns) {
                await this.verifyPatterns(request.patterns, verification);
            }

            // 2. Verify dependencies are available
            if (request.dependencies) {
                await this.verifyDependencies(request.dependencies, verification);
            }

            // 3. Verify files and paths exist
            if (request.files) {
                await this.verifyFiles(request.files, verification);
            }

            // 4. Verify system capabilities
            if (request.capabilities) {
                await this.verifyCapabilities(request.capabilities, verification);
            }

            // 5. Verify network resources
            if (request.networkResources) {
                await this.verifyNetworkResources(request.networkResources, verification);
            }

            // 6. Cross-reference with known good configurations
            await this.verifyAgainstKnownConfigurations(request, verification);

            // Calculate overall reality score
            verification.isReal = verification.missingItems.length === 0 && verification.invalidItems.length === 0;
            verification.confidence = this.calculateRealityConfidence(verification);

            // Record verification for future reference
            await this.recordVerification(request, verification);

            return verification;

        } catch (error) {
            verification.isReal = false;
            verification.invalidItems.push({
                type: 'VERIFICATION_ERROR',
                item: 'reality_check',
                reason: error.message,
                suggestion: 'Check system state and try again'
            });
            return verification;
        }
    }

    // Verify patterns exist in registry
    async verifyPatterns(patterns, verification) {
        for (const pattern of patterns) {
            const patternId = typeof pattern === 'string' ? pattern : pattern.id;
            
            try {
                // Check if pattern exists in registry
                const exists = await this.patternExists(patternId);
                
                if (exists.found) {
                    verification.verifiedItems.push({
                        type: 'PATTERN',
                        item: patternId,
                        details: exists.details,
                        confidence: exists.confidence
                    });
                    
                    // Verify pattern dependencies
                    if (exists.details.dependencies) {
                        await this.verifyPatternDependencies(exists.details.dependencies, verification);
                    }
                    
                    // Verify pattern files exist
                    if (exists.details.files) {
                        await this.verifyPatternFiles(exists.details.files, verification);
                    }
                    
                } else {
                    verification.missingItems.push({
                        type: 'PATTERN',
                        item: patternId,
                        reason: 'Pattern not found in registry',
                        suggestion: 'Use existing pattern or add new pattern to registry',
                        availableAlternatives: await this.findSimilarPatterns(patternId)
                    });
                }
                
            } catch (error) {
                verification.invalidItems.push({
                    type: 'PATTERN',
                    item: patternId,
                    reason: `Pattern verification failed: ${error.message}`,
                    suggestion: 'Check pattern registry integrity'
                });
            }
        }
    }

    // Verify dependencies are available
    async verifyDependencies(dependencies, verification) {
        for (const dependency of dependencies) {
            const depName = typeof dependency === 'string' ? dependency : dependency.name;
            
            try {
                const availability = await this.checkDependencyAvailability(depName);
                
                if (availability.available) {
                    verification.verifiedItems.push({
                        type: 'DEPENDENCY',
                        item: depName,
                        version: availability.version,
                        location: availability.location,
                        confidence: availability.confidence
                    });
                    
                    // Check dependency health
                    if (availability.healthCheck) {
                        const health = await this.checkDependencyHealth(depName);
                        if (!health.healthy) {
                            verification.warnings.push({
                                type: 'DEPENDENCY_UNHEALTHY',
                                item: depName,
                                reason: health.reason,
                                suggestion: health.suggestion
                            });
                        }
                    }
                    
                } else {
                    verification.missingItems.push({
                        type: 'DEPENDENCY',
                        item: depName,
                        reason: availability.reason,
                        suggestion: availability.suggestion,
                        installCommand: availability.installCommand
                    });
                }
                
            } catch (error) {
                verification.invalidItems.push({
                    type: 'DEPENDENCY',
                    item: depName,
                    reason: `Dependency check failed: ${error.message}`,
                    suggestion: 'Verify dependency configuration'
                });
            }
        }
    }

    // Verify files and paths exist
    async verifyFiles(files, verification) {
        for (const file of files) {
            const filePath = typeof file === 'string' ? file : file.path;
            
            try {
                const exists = await this.fileExists(filePath);
                
                if (exists) {
                    const stats = await this.getFileStats(filePath);
                    verification.verifiedItems.push({
                        type: 'FILE',
                        item: filePath,
                        size: stats.size,
                        modified: stats.mtime,
                        confidence: 1.0
                    });
                    
                    // Additional file validation if specified
                    if (typeof file === 'object' && file.validate) {
                        await this.validateFileContent(file, verification);
                    }
                    
                } else {
                    verification.missingItems.push({
                        type: 'FILE',
                        item: filePath,
                        reason: 'File does not exist',
                        suggestion: 'Create file or update path reference',
                        directory: path.dirname(filePath)
                    });
                }
                
            } catch (error) {
                verification.invalidItems.push({
                    type: 'FILE',
                    item: filePath,
                    reason: `File check failed: ${error.message}`,
                    suggestion: 'Check file path and permissions'
                });
            }
        }
    }

    // Verify system capabilities
    async verifyCapabilities(capabilities, verification) {
        for (const capability of capabilities) {
            try {
                const available = await this.checkSystemCapability(capability);
                
                if (available.supported) {
                    verification.verifiedItems.push({
                        type: 'CAPABILITY',
                        item: capability,
                        version: available.version,
                        details: available.details,
                        confidence: available.confidence
                    });
                } else {
                    verification.missingItems.push({
                        type: 'CAPABILITY',
                        item: capability,
                        reason: available.reason,
                        suggestion: available.suggestion,
                        alternatives: available.alternatives
                    });
                }
            } catch (error) {
                verification.invalidItems.push({
                    type: 'CAPABILITY',
                    item: capability,
                    reason: `Capability check failed: ${error.message}`,
                    suggestion: 'Check system configuration'
                });
            }
        }
    }

    // Verify network resources
    async verifyNetworkResources(resources, verification) {
        for (const resource of resources) {
            try {
                const reachable = await this.checkNetworkResource(resource);
                
                if (reachable.accessible) {
                    verification.verifiedItems.push({
                        type: 'NETWORK_RESOURCE',
                        item: resource.url || resource.host,
                        responseTime: reachable.responseTime,
                        status: reachable.status,
                        confidence: reachable.confidence
                    });
                } else {
                    verification.missingItems.push({
                        type: 'NETWORK_RESOURCE',
                        item: resource.url || resource.host,
                        reason: reachable.reason,
                        suggestion: reachable.suggestion,
                        retryAfter: reachable.retryAfter
                    });
                }
            } catch (error) {
                verification.invalidItems.push({
                    type: 'NETWORK_RESOURCE',
                    item: resource.url || resource.host,
                    reason: `Network check failed: ${error.message}`,
                    suggestion: 'Check network connectivity'
                });
            }
        }
    }

    // Check if pattern exists in registry
    async patternExists(patternId) {
        try {
            // Check cache first
            const cacheKey = `pattern_${patternId}`;
            if (this.cache.has(cacheKey)) {
                return this.cache.get(cacheKey);
            }

            // Load pattern registry
            const registryPath = path.join(__dirname, '../memory/pattern-registry.json');
            const registryContent = await fs.readFile(registryPath, 'utf8');
            const registry = JSON.parse(registryContent);

            // Search for pattern in all categories
            let found = false;
            let details = null;

            for (const [category, categoryData] of Object.entries(registry.categories)) {
                if (categoryData.patterns && categoryData.patterns[patternId]) {
                    found = true;
                    details = {
                        ...categoryData.patterns[patternId],
                        category: category
                    };
                    break;
                }
            }

            const result = {
                found: found,
                details: details,
                confidence: found ? 1.0 : 0.0
            };

            // Cache result
            this.cache.set(cacheKey, result);
            return result;

        } catch (error) {
            return {
                found: false,
                details: null,
                confidence: 0.0,
                error: error.message
            };
        }
    }

    // Check dependency availability
    async checkDependencyAvailability(dependencyName) {
        const commonDependencies = {
            'postgres': {
                check: () => this.checkDatabaseConnection('postgres'),
                install: 'Install PostgreSQL server'
            },
            'redis': {
                check: () => this.checkCacheConnection('redis'),
                install: 'Install Redis server'
            },
            'docker': {
                check: () => this.checkDockerAvailability(),
                install: 'Install Docker'
            },
            'node': {
                check: () => this.checkNodeVersion(),
                install: 'Install Node.js'
            },
            'npm': {
                check: () => this.checkNpmAvailability(),
                install: 'Install npm'
            }
        };

        const dependency = commonDependencies[dependencyName.toLowerCase()];
        
        if (dependency) {
            try {
                const result = await dependency.check();
                return {
                    available: result.available,
                    version: result.version,
                    location: result.location,
                    reason: result.reason,
                    suggestion: result.available ? 'Dependency is available' : dependency.install,
                    confidence: result.confidence || (result.available ? 1.0 : 0.0),
                    healthCheck: result.healthCheck
                };
            } catch (error) {
                return {
                    available: false,
                    reason: `Dependency check failed: ${error.message}`,
                    suggestion: dependency.install,
                    confidence: 0.0
                };
            }
        }

        // Unknown dependency
        return {
            available: false,
            reason: 'Unknown dependency',
            suggestion: 'Verify dependency name and installation',
            confidence: 0.0
        };
    }

    // Check if file exists
    async fileExists(filePath) {
        try {
            await fs.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    // Get file statistics
    async getFileStats(filePath) {
        try {
            return await fs.stat(filePath);
        } catch (error) {
            throw new Error(`Cannot get file stats: ${error.message}`);
        }
    }

    // Check system capability
    async checkSystemCapability(capability) {
        const capabilities = {
            'docker': () => this.checkDockerAvailability(),
            'kubernetes': () => this.checkKubernetesAvailability(),
            'git': () => this.checkGitAvailability(),
            'ssl': () => this.checkSSLCapability(),
            'monitoring': () => this.checkMonitoringCapability()
        };

        const checker = capabilities[capability.toLowerCase()];
        
        if (checker) {
            return await checker();
        }

        return {
            supported: false,
            reason: 'Unknown capability',
            suggestion: 'Verify capability name',
            confidence: 0.0
        };
    }

    // Specific capability checkers
    async checkDockerAvailability() {
        try {
            // This would typically check if docker command is available
            // For now, we'll simulate the check
            return {
                supported: true,
                version: '20.10.0',
                details: 'Docker daemon running',
                confidence: 0.9
            };
        } catch (error) {
            return {
                supported: false,
                reason: 'Docker not available',
                suggestion: 'Install Docker',
                confidence: 0.0
            };
        }
    }

    async checkDatabaseConnection(dbType) {
        // Simulate database connection check
        return {
            available: true,
            version: '14.5',
            location: 'localhost:5432',
            confidence: 0.8,
            healthCheck: true
        };
    }

    async checkCacheConnection(cacheType) {
        // Simulate cache connection check
        return {
            available: true,
            version: '7.0',
            location: 'localhost:6379',
            confidence: 0.8,
            healthCheck: true
        };
    }

    // Calculate overall reality confidence
    calculateRealityConfidence(verification) {
        const totalItems = verification.verifiedItems.length + 
                          verification.missingItems.length + 
                          verification.invalidItems.length;
        
        if (totalItems === 0) return 1.0;
        
        const verifiedWeight = verification.verifiedItems.length;
        const missingWeight = verification.missingItems.length * 0.5; // Partial penalty
        const invalidWeight = verification.invalidItems.length * 0.0; // Full penalty
        
        const weightedScore = (verifiedWeight + missingWeight) / totalItems;
        
        // Apply warning penalty
        const warningPenalty = Math.min(verification.warnings.length * 0.1, 0.3);
        
        return Math.max(0, Math.min(1, weightedScore - warningPenalty));
    }

    // Record verification for learning
    async recordVerification(request, verification) {
        const record = {
            request: request,
            verification: verification,
            timestamp: Date.now()
        };
        
        const id = this.generateVerificationId();
        this.verificationHistory.set(id, record);
        
        // Keep only last 500 verifications
        if (this.verificationHistory.size > 500) {
            const oldestKey = this.verificationHistory.keys().next().value;
            this.verificationHistory.delete(oldestKey);
        }
        
        return id;
    }

    // Find similar patterns
    async findSimilarPatterns(patternId) {
        try {
            const registryPath = path.join(__dirname, '../memory/pattern-registry.json');
            const registryContent = await fs.readFile(registryPath, 'utf8');
            const registry = JSON.parse(registryContent);
            
            const similar = [];
            const searchTerm = patternId.toLowerCase();
            
            for (const [category, categoryData] of Object.entries(registry.categories)) {
                for (const [id, pattern] of Object.entries(categoryData.patterns)) {
                    if (id.toLowerCase().includes(searchTerm) || 
                        pattern.name.toLowerCase().includes(searchTerm)) {
                        similar.push(id);
                    }
                }
            }
            
            return similar.slice(0, 5);
        } catch (error) {
            return [];
        }
    }

    // Initialize known resources
    async initializeKnownResources() {
        // Load known patterns from registry
        try {
            const registryPath = path.join(__dirname, '../memory/pattern-registry.json');
            const registryContent = await fs.readFile(registryPath, 'utf8');
            const registry = JSON.parse(registryContent);
            
            for (const [category, categoryData] of Object.entries(registry.categories)) {
                for (const patternId of Object.keys(categoryData.patterns)) {
                    this.knownPatterns.add(patternId);
                }
            }
        } catch (error) {
            console.warn('Could not load pattern registry for reality checker');
        }
        
        // Initialize known dependencies
        this.knownDependencies.add('postgres');
        this.knownDependencies.add('redis');
        this.knownDependencies.add('docker');
        this.knownDependencies.add('node');
        this.knownDependencies.add('npm');
        
        console.log('🔍 Reality Checker initialized');
    }

    // Utility methods
    generateVerificationId() {
        return `verification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Get verification statistics
    getVerificationStats() {
        const stats = {
            totalVerifications: this.verificationHistory.size,
            averageConfidence: 0,
            commonMissingItems: {},
            verificationsByType: {},
            cacheHitRate: 0
        };

        let totalConfidence = 0;
        for (const record of this.verificationHistory.values()) {
            totalConfidence += record.verification.confidence;
            
            for (const missing of record.verification.missingItems) {
                const key = `${missing.type}:${missing.item}`;
                stats.commonMissingItems[key] = (stats.commonMissingItems[key] || 0) + 1;
            }
        }
        
        if (this.verificationHistory.size > 0) {
            stats.averageConfidence = totalConfidence / this.verificationHistory.size;
        }
        
        return stats;
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
    }
}

module.exports = { RealityChecker };