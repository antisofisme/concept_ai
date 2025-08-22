// AI Brain - Environment & Platform Adapter
// Handles platform differences, environment configurations, and cross-platform compatibility

const os = require('os');
const fs = require('fs').promises;
const path = require('path');

class EnvironmentAdapter {
    constructor() {
        this.platformConfigs = new Map();
        this.environmentProfiles = new Map();
        this.compatibilityMatrix = new Map();
        this.platformSpecificDependencies = new Map();
        
        this.currentPlatform = {
            os: os.platform(),
            arch: os.arch(),
            nodeVersion: process.version,
            npmVersion: null,
            shell: process.env.SHELL || process.env.COMSPEC,
            pathSeparator: path.sep,
            homedir: os.homedir(),
            tempdir: os.tmpdir()
        };

        this.initializeEnvironmentAdapter();
    }

    // 🌍 Analyze current environment and detect compatibility issues
    async analyzeEnvironment(projectContext) {
        const analysis = {
            isCompatible: true,
            platform: this.currentPlatform,
            environment: await this.detectEnvironment(),
            issues: [],
            warnings: [],
            recommendations: [],
            adaptations: [],
            requirements: {},
            timestamp: Date.now()
        };

        try {
            // 1. Detect current environment
            await this.detectCurrentEnvironment(analysis);
            
            // 2. Check platform compatibility
            await this.checkPlatformCompatibility(projectContext, analysis);
            
            // 3. Check environment variables
            await this.checkEnvironmentVariables(projectContext, analysis);
            
            // 4. Check tool availability
            await this.checkRequiredTools(projectContext, analysis);
            
            // 5. Check filesystem compatibility
            await this.checkFilesystemCompatibility(projectContext, analysis);
            
            // 6. Generate platform-specific adaptations
            await this.generatePlatformAdaptations(projectContext, analysis);
            
            // 7. Check container compatibility
            await this.checkContainerCompatibility(projectContext, analysis);

            analysis.isCompatible = analysis.issues.length === 0;
            
            return analysis;

        } catch (error) {
            analysis.isCompatible = false;
            analysis.issues.push({
                type: 'ENVIRONMENT_ANALYSIS_ERROR',
                severity: 'CRITICAL',
                message: `Environment analysis failed: ${error.message}`,
                suggestion: 'Check system configuration and permissions'
            });
            return analysis;
        }
    }

    // Detect current environment details
    async detectCurrentEnvironment(analysis) {
        // Detect container environment
        analysis.environment.inContainer = await this.isRunningInContainer();
        analysis.environment.containerType = await this.detectContainerType();
        
        // Detect CI/CD environment
        analysis.environment.inCI = this.isRunningInCI();
        analysis.environment.ciProvider = this.detectCIProvider();
        
        // Detect cloud environment
        analysis.environment.cloudProvider = await this.detectCloudProvider();
        
        // Detect development environment
        analysis.environment.isDevelopment = process.env.NODE_ENV === 'development';
        analysis.environment.isProduction = process.env.NODE_ENV === 'production';
        
        // Detect package managers
        analysis.environment.packageManagers = await this.detectPackageManagers();
        
        // Detect runtime environment
        analysis.environment.runtime = {
            node: process.version,
            npm: await this.getNpmVersion(),
            yarn: await this.getYarnVersion(),
            pnpm: await this.getPnpmVersion()
        };
    }

    // Check platform compatibility
    async checkPlatformCompatibility(projectContext, analysis) {
        const targetPlatforms = projectContext.supportedPlatforms || ['win32', 'darwin', 'linux'];
        
        if (!targetPlatforms.includes(this.currentPlatform.os)) {
            analysis.issues.push({
                type: 'UNSUPPORTED_PLATFORM',
                severity: 'HIGH',
                platform: this.currentPlatform.os,
                supported: targetPlatforms,
                message: `Platform ${this.currentPlatform.os} is not in supported platforms`,
                suggestion: `Add ${this.currentPlatform.os} to supported platforms or test compatibility`
            });
        }

        // Check architecture compatibility
        const targetArchs = projectContext.supportedArchitectures || ['x64', 'arm64'];
        if (!targetArchs.includes(this.currentPlatform.arch)) {
            analysis.warnings.push({
                type: 'ARCHITECTURE_WARNING',
                architecture: this.currentPlatform.arch,
                supported: targetArchs,
                message: `Architecture ${this.currentPlatform.arch} may have compatibility issues`,
                suggestion: 'Test thoroughly on this architecture'
            });
        }

        // Check Node.js version compatibility
        await this.checkNodeVersionCompatibility(projectContext, analysis);
    }

    // Check required tools availability
    async checkRequiredTools(projectContext, analysis) {
        const requiredTools = projectContext.requiredTools || [];
        const defaultTools = ['node', 'npm'];
        const allTools = [...new Set([...defaultTools, ...requiredTools])];

        for (const tool of allTools) {
            const available = await this.checkToolAvailability(tool);
            
            if (!available.found) {
                analysis.issues.push({
                    type: 'MISSING_TOOL',
                    severity: 'HIGH',
                    tool: tool,
                    message: `Required tool '${tool}' is not available`,
                    suggestion: available.installSuggestion,
                    installCommands: available.installCommands
                });
            } else if (available.version && !this.isVersionCompatible(tool, available.version, projectContext)) {
                analysis.warnings.push({
                    type: 'TOOL_VERSION_WARNING',
                    tool: tool,
                    currentVersion: available.version,
                    requiredVersion: projectContext.toolVersions?.[tool],
                    message: `Tool '${tool}' version may be incompatible`,
                    suggestion: `Consider updating ${tool} to version ${projectContext.toolVersions?.[tool]}`
                });
            }
        }
    }

    // Generate platform-specific adaptations
    async generatePlatformAdaptations(projectContext, analysis) {
        const adaptations = [];

        // Path separator adaptations
        if (projectContext.scripts) {
            for (const [scriptName, script] of Object.entries(projectContext.scripts)) {
                const adaptedScript = this.adaptScriptForPlatform(script);
                if (adaptedScript !== script) {
                    adaptations.push({
                        type: 'SCRIPT_ADAPTATION',
                        script: scriptName,
                        original: script,
                        adapted: adaptedScript,
                        reason: 'Platform-specific path handling'
                    });
                }
            }
        }

        // Environment variable adaptations
        const envAdaptations = this.generateEnvironmentVariableAdaptations(projectContext);
        adaptations.push(...envAdaptations);

        // Docker adaptations
        if (projectContext.useDocker) {
            const dockerAdaptations = await this.generateDockerAdaptations(projectContext);
            adaptations.push(...dockerAdaptations);
        }

        // Package manager adaptations
        const pmAdaptations = this.generatePackageManagerAdaptations(projectContext);
        adaptations.push(...pmAdaptations);

        analysis.adaptations = adaptations;
    }

    // Adapt script commands for current platform
    adaptScriptForPlatform(script) {
        const isWindows = this.currentPlatform.os === 'win32';
        
        // Replace path separators
        let adaptedScript = script;
        
        if (isWindows) {
            // Windows adaptations
            adaptedScript = adaptedScript
                .replace(/\//g, '\\')  // Forward slash to backslash
                .replace(/^rm -rf/, 'rmdir /s /q')  // Unix rm to Windows rmdir
                .replace(/^mkdir -p/, 'mkdir')  // Unix mkdir to Windows mkdir
                .replace(/^cat /, 'type ')  // Unix cat to Windows type
                .replace(/^which /, 'where ')  // Unix which to Windows where
                .replace(/\$([A-Z_][A-Z0-9_]*)/g, '%$1%');  // Unix env vars to Windows env vars
        } else {
            // Unix adaptations (if coming from Windows)
            adaptedScript = adaptedScript
                .replace(/\\/g, '/')  // Backslash to forward slash
                .replace(/^rmdir \/s \/q/, 'rm -rf')  // Windows rmdir to Unix rm
                .replace(/^type /, 'cat ')  // Windows type to Unix cat
                .replace(/^where /, 'which ')  // Windows where to Unix which
                .replace(/%([A-Z_][A-Z0-9_]*)%/g, '$$1');  // Windows env vars to Unix env vars
        }
        
        return adaptedScript;
    }

    // Generate Docker adaptations for platform
    async generateDockerAdaptations(projectContext) {
        const adaptations = [];
        
        // Platform-specific base images
        const platformImages = {
            'linux/amd64': 'node:18-alpine',
            'linux/arm64': 'node:18-alpine',
            'windows': 'mcr.microsoft.com/windows/nanoserver:ltsc2022'
        };

        const targetPlatform = `${this.currentPlatform.os}/${this.currentPlatform.arch}`;
        const recommendedImage = platformImages[targetPlatform] || platformImages['linux/amd64'];

        adaptations.push({
            type: 'DOCKER_BASE_IMAGE',
            platform: targetPlatform,
            recommendedImage: recommendedImage,
            reason: 'Platform-optimized base image'
        });

        // Volume mount adaptations
        if (this.currentPlatform.os === 'win32') {
            adaptations.push({
                type: 'DOCKER_VOLUME_MOUNTS',
                adaptation: 'Use forward slashes and drive letter format',
                example: 'C:/Users/username/project:/app',
                reason: 'Windows path format compatibility'
            });
        }

        return adaptations;
    }

    // Generate environment variable adaptations
    generateEnvironmentVariableAdaptations(projectContext) {
        const adaptations = [];
        const isWindows = this.currentPlatform.os === 'win32';

        // PATH variable adaptations
        adaptations.push({
            type: 'PATH_VARIABLE',
            windows: {
                separator: ';',
                format: 'C:\\path\\to\\binary',
                command: 'set PATH=%PATH%;C:\\new\\path'
            },
            unix: {
                separator: ':',
                format: '/path/to/binary',
                command: 'export PATH=$PATH:/new/path'
            },
            current: isWindows ? 'windows' : 'unix'
        });

        // Home directory adaptations
        adaptations.push({
            type: 'HOME_DIRECTORY',
            windows: {
                variable: 'USERPROFILE',
                typical: 'C:\\Users\\username'
            },
            unix: {
                variable: 'HOME',
                typical: '/home/username'
            },
            current: isWindows ? process.env.USERPROFILE : process.env.HOME
        });

        return adaptations;
    }

    // Check tool availability on current platform
    async checkToolAvailability(toolName) {
        const toolConfigs = {
            node: {
                command: 'node --version',
                installSuggestion: 'Install Node.js from nodejs.org',
                installCommands: {
                    win32: 'Download from nodejs.org or use: winget install OpenJS.NodeJS',
                    darwin: 'Download from nodejs.org or use: brew install node',
                    linux: 'Download from nodejs.org or use package manager: apt install nodejs'
                }
            },
            npm: {
                command: 'npm --version',
                installSuggestion: 'Comes with Node.js installation',
                installCommands: {
                    all: 'npm is included with Node.js installation'
                }
            },
            git: {
                command: 'git --version',
                installSuggestion: 'Install Git from git-scm.com',
                installCommands: {
                    win32: 'Download from git-scm.com or use: winget install Git.Git',
                    darwin: 'Download from git-scm.com or use: brew install git',
                    linux: 'Use package manager: apt install git'
                }
            },
            docker: {
                command: 'docker --version',
                installSuggestion: 'Install Docker from docker.com',
                installCommands: {
                    win32: 'Download Docker Desktop from docker.com',
                    darwin: 'Download Docker Desktop from docker.com',
                    linux: 'Follow instructions at docs.docker.com'
                }
            }
        };

        const config = toolConfigs[toolName];
        if (!config) {
            return {
                found: false,
                installSuggestion: `Unknown tool: ${toolName}`,
                installCommands: {}
            };
        }

        try {
            const { exec } = require('child_process');
            const { promisify } = require('util');
            const execAsync = promisify(exec);
            
            const result = await execAsync(config.command);
            const version = result.stdout.trim();
            
            return {
                found: true,
                version: version,
                installSuggestion: config.installSuggestion,
                installCommands: config.installCommands
            };
        } catch (error) {
            return {
                found: false,
                installSuggestion: config.installSuggestion,
                installCommands: config.installCommands
            };
        }
    }

    // Generate platform-specific configuration files
    async generatePlatformConfig(projectContext) {
        const configs = {
            scripts: {},
            environment: {},
            docker: {},
            ci: {}
        };

        // Platform-specific scripts
        configs.scripts = {
            'build': this.adaptScriptForPlatform('npm run compile && npm run bundle'),
            'test': this.adaptScriptForPlatform('npm run test:unit && npm run test:integration'),
            'clean': this.adaptScriptForPlatform(this.currentPlatform.os === 'win32' ? 'rmdir /s /q dist' : 'rm -rf dist'),
            'dev': this.adaptScriptForPlatform('npm run start:dev')
        };

        // Environment-specific configurations
        configs.environment = {
            development: {
                NODE_ENV: 'development',
                DEBUG: '*',
                LOG_LEVEL: 'debug'
            },
            production: {
                NODE_ENV: 'production',
                DEBUG: '',
                LOG_LEVEL: 'info'
            },
            test: {
                NODE_ENV: 'test',
                DEBUG: '',
                LOG_LEVEL: 'error'
            }
        };

        // Platform-specific Docker configuration
        configs.docker = await this.generateDockerConfig(projectContext);

        // CI/CD platform configurations
        configs.ci = await this.generateCIConfig(projectContext);

        return configs;
    }

    // Generate comprehensive environment report
    async getEnvironmentReport(projectContext) {
        const analysis = await this.analyzeEnvironment(projectContext);
        const configs = await this.generatePlatformConfig(projectContext);
        
        return {
            platform: this.currentPlatform,
            environment: analysis.environment,
            compatibility: {
                score: this.calculateCompatibilityScore(analysis),
                issues: analysis.issues.length,
                warnings: analysis.warnings.length,
                adaptations: analysis.adaptations.length
            },
            analysis: analysis,
            configurations: configs,
            recommendations: this.generateEnvironmentRecommendations(analysis)
        };
    }

    // Utility methods
    async isRunningInContainer() {
        try {
            await fs.access('/.dockerenv');
            return true;
        } catch {
            try {
                const cgroup = await fs.readFile('/proc/1/cgroup', 'utf8');
                return cgroup.includes('docker') || cgroup.includes('containerd');
            } catch {
                return false;
            }
        }
    }

    isRunningInCI() {
        return !!(process.env.CI || process.env.CONTINUOUS_INTEGRATION);
    }

    detectCIProvider() {
        if (process.env.GITHUB_ACTIONS) return 'GitHub Actions';
        if (process.env.GITLAB_CI) return 'GitLab CI';
        if (process.env.JENKINS_URL) return 'Jenkins';
        if (process.env.TRAVIS) return 'Travis CI';
        if (process.env.CIRCLECI) return 'CircleCI';
        if (process.env.BUILDKITE) return 'Buildkite';
        return 'Unknown';
    }

    async detectCloudProvider() {
        // Simplified cloud detection
        if (process.env.AWS_EXECUTION_ENV) return 'AWS';
        if (process.env.GOOGLE_CLOUD_PROJECT) return 'Google Cloud';
        if (process.env.AZURE_CLIENT_ID) return 'Azure';
        return 'Unknown';
    }

    calculateCompatibilityScore(analysis) {
        let score = 100;
        score -= analysis.issues.length * 20;
        score -= analysis.warnings.length * 5;
        return Math.max(0, score);
    }

    generateEnvironmentRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.issues.length > 0) {
            recommendations.push({
                priority: 'HIGH',
                type: 'RESOLVE_COMPATIBILITY_ISSUES',
                message: `Resolve ${analysis.issues.length} compatibility issues`,
                actions: analysis.issues.map(issue => issue.suggestion)
            });
        }
        
        if (analysis.adaptations.length > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                type: 'APPLY_PLATFORM_ADAPTATIONS',
                message: `Apply ${analysis.adaptations.length} platform-specific adaptations`,
                actions: analysis.adaptations.map(adapt => adapt.reason)
            });
        }
        
        return recommendations;
    }

    initializeEnvironmentAdapter() {
        console.log('🌍 Environment Adapter initialized');
        console.log(`Platform: ${this.currentPlatform.os} ${this.currentPlatform.arch}`);
        console.log(`Node.js: ${this.currentPlatform.nodeVersion}`);
    }
}

module.exports = { EnvironmentAdapter };