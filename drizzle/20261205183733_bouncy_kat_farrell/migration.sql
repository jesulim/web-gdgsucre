CREATE TABLE "certificates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"type" text NOT NULL,
	"profile_id" uuid NOT NULL,
	"event_id" bigint NOT NULL,
	"file_url" text,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "unique_certificates_profile_event_type" UNIQUE("profile_id","event_id","type"),
	CONSTRAINT "check_certificates_type" CHECK ("type" IN ('attendee', 'organizer'))
);
--> statement-breakpoint
CREATE TABLE "event_certificate_configs" (
	"event_id" bigint PRIMARY KEY,
	"enabled" boolean DEFAULT false NOT NULL,
	"template_id" text DEFAULT 'default' NOT NULL,
	"custom_title" text,
	"hours" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_profile_id_profiles_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_event_id_events_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "event_certificate_configs" ADD CONSTRAINT "event_certificate_configs_event_id_events_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE;