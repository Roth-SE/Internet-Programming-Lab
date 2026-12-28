-- DropIndex
DROP INDEX "Event_category_idx";

-- DropIndex
DROP INDEX "Event_title_id_idx";

-- CreateIndex
CREATE INDEX "Event_category_startsAt_idx" ON "Event"("category", "startsAt");

-- CreateIndex
CREATE INDEX "Event_title_idx" ON "Event"("title");
