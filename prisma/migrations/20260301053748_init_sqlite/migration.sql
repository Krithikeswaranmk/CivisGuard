-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" DATETIME,
    "image" TEXT,
    "password" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "backupCodes" TEXT NOT NULL,
    "lastLogin" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "basicMonitoringConsent" BOOLEAN NOT NULL DEFAULT false,
    "inferenceConsent" BOOLEAN NOT NULL DEFAULT false,
    "consentVersion" TEXT,
    "consentTimestamp" DATETIME,
    "consentIPHash" TEXT,
    "inferenceConsentVersion" TEXT,
    "inferenceConsentTimestamp" DATETIME,
    "tier" TEXT NOT NULL DEFAULT 'FREE',
    "monthlyScanLimit" INTEGER NOT NULL DEFAULT 5,
    "scansUsedThisPeriod" INTEGER NOT NULL DEFAULT 0,
    "quotaResetDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "VaultEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "encryptedData" TEXT NOT NULL,
    "iv" TEXT NOT NULL,
    "authTag" TEXT NOT NULL,
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT,
    "isBreached" BOOLEAN NOT NULL DEFAULT false,
    "lastUsed" DATETIME,
    "expiresAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VaultEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VaultMetadata" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "masterSalt" TEXT NOT NULL,
    "recoveryBlob" TEXT,
    "pinHash" TEXT,
    "autoLockDelay" INTEGER NOT NULL DEFAULT 300,
    "currentChallenge" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VaultMetadata_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WebAuthnCredential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "credentialId" TEXT NOT NULL,
    "publicKey" TEXT NOT NULL,
    "counter" BIGINT NOT NULL,
    "transports" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WebAuthnCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PrivacyScore" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL,
    "appRisk" INTEGER NOT NULL,
    "policyRisk" INTEGER NOT NULL,
    "behaviorRisk" INTEGER NOT NULL,
    "brokerRisk" INTEGER NOT NULL,
    "deltaFromPrevious" INTEGER NOT NULL DEFAULT 0,
    "scanId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PrivacyScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PrivacyScore_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "ScanLog" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PrivacyScoreHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "UserConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "notifications" BOOLEAN NOT NULL DEFAULT true,
    "theme" TEXT NOT NULL DEFAULT 'dark',
    CONSTRAINT "UserConfig_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScanLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "triggeredBy" TEXT NOT NULL,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScanLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    "userAgent" TEXT,
    "ipAddress" TEXT,
    "lastActive" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LoginLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL,
    "userAgent" TEXT,
    "success" BOOLEAN NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoginLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "UserQuota" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "scansUsed" INTEGER NOT NULL DEFAULT 0,
    "scanLimit" INTEGER NOT NULL DEFAULT 10,
    "monthlyResetDate" DATETIME NOT NULL,
    CONSTRAINT "UserQuota_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RiskWeightConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "permissionWeight" REAL NOT NULL DEFAULT 40.0,
    "policyWeight" REAL NOT NULL DEFAULT 35.0,
    "profilingWeight" REAL NOT NULL DEFAULT 25.0,
    "permissionSeverityWeights" JSONB NOT NULL DEFAULT {"LOW": 1, "MEDIUM": 2, "HIGH": 4, "CRITICAL": 6},
    "policySeverityWeights" JSONB NOT NULL DEFAULT {"LOW": 1, "MEDIUM": 3, "HIGH": 5, "CRITICAL": 8},
    "profilingSeverityWeights" JSONB NOT NULL DEFAULT {"LOW": 2, "MEDIUM": 3, "HIGH": 4, "CRITICAL": 5},
    "backgroundAccessModifier" REAL NOT NULL DEFAULT 2.0,
    "recentObservationModifier" REAL NOT NULL DEFAULT 1.0,
    "multiAppModifier" REAL NOT NULL DEFAULT 1.0,
    "dataTransferModifier" REAL NOT NULL DEFAULT 3.0,
    "lowTransparencyModifier" REAL NOT NULL DEFAULT 2.0,
    "dataBrokerModifier" REAL NOT NULL DEFAULT 5.0,
    "thirdPartyIndicatorModifier" REAL NOT NULL DEFAULT 3.0,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PermissionFinding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "appName" TEXT NOT NULL,
    "permissionType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "backgroundAccess" BOOLEAN NOT NULL DEFAULT false,
    "lastObservedAt" DATETIME NOT NULL,
    "description" TEXT,
    "remediation" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PermissionFinding_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PolicyDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "appName" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "url" TEXT,
    "version" TEXT,
    "lastUpdatedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PolicyClauseFinding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "policyId" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "clauseType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "transparencyScore" REAL NOT NULL DEFAULT 0.5,
    "clauseText" TEXT NOT NULL,
    "foundInSection" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,
    CONSTRAINT "PolicyClauseFinding_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "PolicyDocument" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PolicyClauseFinding_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InferenceFinding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "confidence" REAL NOT NULL,
    "isSensitiveCategory" BOOLEAN NOT NULL DEFAULT false,
    "thirdPartyIndicator" BOOLEAN NOT NULL DEFAULT false,
    "dataBrokerMatch" BOOLEAN NOT NULL DEFAULT false,
    "exposureTier" TEXT NOT NULL DEFAULT 'low',
    "explanation" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InferenceFinding_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resourceId" TEXT,
    "resourceType" TEXT,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LegalTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Alert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserApp" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "appIdentifier" TEXT NOT NULL,
    "appName" TEXT NOT NULL,
    "appCategory" TEXT,
    "riskScore" INTEGER NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "lastScannedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserApp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AppPermission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "appId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isSensitive" BOOLEAN NOT NULL,
    "riskWeight" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppPermission_appId_fkey" FOREIGN KEY ("appId") REFERENCES "UserApp" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "VaultEntry_userId_idx" ON "VaultEntry"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "VaultMetadata_userId_key" ON "VaultMetadata"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "WebAuthnCredential_credentialId_key" ON "WebAuthnCredential"("credentialId");

-- CreateIndex
CREATE INDEX "WebAuthnCredential_userId_idx" ON "WebAuthnCredential"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PrivacyScore_userId_key" ON "PrivacyScore"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PrivacyScore_scanId_key" ON "PrivacyScore"("scanId");

-- CreateIndex
CREATE INDEX "PrivacyScore_userId_createdAt_idx" ON "PrivacyScore"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "PrivacyScoreHistory_userId_createdAt_idx" ON "PrivacyScoreHistory"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserConfig_userId_key" ON "UserConfig"("userId");

-- CreateIndex
CREATE INDEX "ScanLog_userId_createdAt_idx" ON "ScanLog"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ScanLog_status_idx" ON "ScanLog"("status");

-- CreateIndex
CREATE INDEX "ScanLog_createdAt_idx" ON "ScanLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE UNIQUE INDEX "UserQuota_userId_key" ON "UserQuota"("userId");

-- CreateIndex
CREATE INDEX "UserQuota_userId_idx" ON "UserQuota"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "RiskWeightConfig_id_key" ON "RiskWeightConfig"("id");

-- CreateIndex
CREATE INDEX "PermissionFinding_userId_scanId_idx" ON "PermissionFinding"("userId", "scanId");

-- CreateIndex
CREATE INDEX "PermissionFinding_severity_idx" ON "PermissionFinding"("severity");

-- CreateIndex
CREATE INDEX "PermissionFinding_createdAt_idx" ON "PermissionFinding"("createdAt");

-- CreateIndex
CREATE INDEX "PermissionFinding_permissionType_idx" ON "PermissionFinding"("permissionType");

-- CreateIndex
CREATE INDEX "PolicyDocument_appName_idx" ON "PolicyDocument"("appName");

-- CreateIndex
CREATE INDEX "PolicyDocument_createdAt_idx" ON "PolicyDocument"("createdAt");

-- CreateIndex
CREATE INDEX "PolicyClauseFinding_policyId_scanId_idx" ON "PolicyClauseFinding"("policyId", "scanId");

-- CreateIndex
CREATE INDEX "PolicyClauseFinding_severity_idx" ON "PolicyClauseFinding"("severity");

-- CreateIndex
CREATE INDEX "PolicyClauseFinding_clauseType_idx" ON "PolicyClauseFinding"("clauseType");

-- CreateIndex
CREATE INDEX "PolicyClauseFinding_createdAt_idx" ON "PolicyClauseFinding"("createdAt");

-- CreateIndex
CREATE INDEX "InferenceFinding_userId_scanId_idx" ON "InferenceFinding"("userId", "scanId");

-- CreateIndex
CREATE INDEX "InferenceFinding_category_idx" ON "InferenceFinding"("category");

-- CreateIndex
CREATE INDEX "InferenceFinding_confidence_idx" ON "InferenceFinding"("confidence");

-- CreateIndex
CREATE INDEX "InferenceFinding_createdAt_idx" ON "InferenceFinding"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_userId_action_createdAt_idx" ON "AuditLog"("userId", "action", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "LegalTemplate_type_idx" ON "LegalTemplate"("type");

-- CreateIndex
CREATE INDEX "Alert_userId_idx" ON "Alert"("userId");

-- CreateIndex
CREATE INDEX "Alert_createdAt_idx" ON "Alert"("createdAt");

-- CreateIndex
CREATE INDEX "UserApp_userId_idx" ON "UserApp"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserApp_userId_appIdentifier_key" ON "UserApp"("userId", "appIdentifier");

-- CreateIndex
CREATE INDEX "AppPermission_appId_idx" ON "AppPermission"("appId");
