-- CreateTable
CREATE TABLE "Occupation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "role" TEXT NOT NULL,
    "sector" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "salary" TEXT NOT NULL,
    "growth" TEXT NOT NULL,
    "horizon" TEXT NOT NULL,
    "employment" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "drivers" TEXT NOT NULL,
    "evidence" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "SkillLayer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "no" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "meta" TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "layerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "demand" INTEGER NOT NULL,
    "weight" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    "gapAction" TEXT NOT NULL,
    CONSTRAINT "Skill_layerId_fkey" FOREIGN KEY ("layerId") REFERENCES "SkillLayer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "fmt" TEXT NOT NULL,
    "lvl" TEXT NOT NULL,
    "cost" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    CONSTRAINT "Resource_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Path" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "note" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "PathSkillKey" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "pathId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "weight" INTEGER NOT NULL,
    CONSTRAINT "PathSkillKey_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "Path" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PathSkillKey_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SalaryBand" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "city" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "exp" TEXT NOT NULL,
    "low" INTEGER NOT NULL,
    "high" INTEGER NOT NULL,
    "col" REAL NOT NULL,
    "edge" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "City" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "share" REAL NOT NULL,
    "sal" TEXT NOT NULL,
    "basis" TEXT NOT NULL,
    "pin" TEXT,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Employer" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "segment" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "no" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "marketLabel" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "stack" TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "RoadmapStep" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "no" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "whenLabel" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "deliver" TEXT NOT NULL,
    "defaultDone" BOOLEAN NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL DEFAULT 'me',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SkillRating" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "profileId" INTEGER NOT NULL,
    "skillId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    CONSTRAINT "SkillRating_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SkillRating_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProjectStatus" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "profileId" INTEGER NOT NULL,
    "projectId" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ProjectStatus_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProjectStatus_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StepStatus" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "profileId" INTEGER NOT NULL,
    "stepId" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "StepStatus_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StepStatus_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "RoadmapStep" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Occupation_role_key" ON "Occupation"("role");

-- CreateIndex
CREATE INDEX "Occupation_sector_idx" ON "Occupation"("sector");

-- CreateIndex
CREATE INDEX "Resource_skillId_idx" ON "Resource"("skillId");

-- CreateIndex
CREATE UNIQUE INDEX "PathSkillKey_pathId_skillId_key" ON "PathSkillKey"("pathId", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "SalaryBand_city_exp_key" ON "SalaryBand"("city", "exp");

-- CreateIndex
CREATE UNIQUE INDEX "SkillRating_profileId_skillId_key" ON "SkillRating"("profileId", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectStatus_profileId_projectId_key" ON "ProjectStatus"("profileId", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "StepStatus_profileId_stepId_key" ON "StepStatus"("profileId", "stepId");
