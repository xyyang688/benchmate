CREATE TYPE "application_status" AS ENUM('submitted', 'reviewing', 'interview', 'accepted', 'declined', 'withdrawn');--> statement-breakpoint
CREATE TYPE "user_role" AS ENUM('student', 'pi');--> statement-breakpoint
CREATE TABLE "applications" (
	"id" serial PRIMARY KEY,
	"position_id" integer NOT NULL,
	"student_id" text NOT NULL,
	"statement" text NOT NULL,
	"resume_path" text,
	"status" "application_status" DEFAULT 'submitted'::"application_status" NOT NULL,
	"pi_note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "one_application_per_position" UNIQUE("position_id","student_id")
);
--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"profile_id" text,
	"position_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bookmarks_pkey" PRIMARY KEY("profile_id","position_id")
);
--> statement-breakpoint
CREATE TABLE "labs" (
	"id" serial PRIMARY KEY,
	"pi_id" text NOT NULL,
	"name" text NOT NULL,
	"department" text NOT NULL,
	"summary" text NOT NULL,
	"website" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "position_topics" (
	"position_id" integer,
	"topic_id" integer,
	CONSTRAINT "position_topics_pkey" PRIMARY KEY("position_id","topic_id")
);
--> statement-breakpoint
CREATE TABLE "positions" (
	"id" serial PRIMARY KEY,
	"lab_id" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"hours_per_week" integer NOT NULL,
	"compensation" text NOT NULL,
	"is_open" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"role" "user_role" NOT NULL,
	"department" text,
	"class_year" text,
	"bio" text,
	"resume_path" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "topics" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL UNIQUE
);
--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_position_id_positions_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_student_id_profiles_id_fkey" FOREIGN KEY ("student_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_profile_id_profiles_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_position_id_positions_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "labs" ADD CONSTRAINT "labs_pi_id_profiles_id_fkey" FOREIGN KEY ("pi_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "position_topics" ADD CONSTRAINT "position_topics_position_id_positions_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "position_topics" ADD CONSTRAINT "position_topics_topic_id_topics_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "positions" ADD CONSTRAINT "positions_lab_id_labs_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "labs"("id") ON DELETE CASCADE;