CREATE TABLE "AssessmentResult" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" VARCHAR(16) NOT NULL,
    "score" DOUBLE PRECISION,
    "answers" JSONB NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentResult_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AssessmentResult_userId_date_idx"
    ON "AssessmentResult"("userId", "date");

ALTER TABLE "AssessmentResult"
    ADD CONSTRAINT "AssessmentResult_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
