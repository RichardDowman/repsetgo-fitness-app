-- Add assessment_data to program_assignments for storing user maxes
ALTER TABLE "program_assignments" ADD COLUMN "assessment_data" JSONB;
