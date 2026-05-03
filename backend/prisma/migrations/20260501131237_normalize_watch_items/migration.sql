/*
  Warnings:

  - You are about to drop the column `genre` on the `WatchItem` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "Genre" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WatchItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "rating" TEXT NOT NULL DEFAULT 'Not Rated',
    "seasons" INTEGER,
    "duration" INTEGER,
    "description" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "genreId" INTEGER,
    CONSTRAINT "WatchItem_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "Genre" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_WatchItem" ("createdAt", "description", "duration", "id", "rating", "seasons", "status", "title", "type", "updatedAt") SELECT "createdAt", "description", "duration", "id", "rating", "seasons", "status", "title", "type", "updatedAt" FROM "WatchItem";
DROP TABLE "WatchItem";
ALTER TABLE "new_WatchItem" RENAME TO "WatchItem";
CREATE UNIQUE INDEX "WatchItem_title_type_key" ON "WatchItem"("title", "type");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Genre_name_key" ON "Genre"("name");
