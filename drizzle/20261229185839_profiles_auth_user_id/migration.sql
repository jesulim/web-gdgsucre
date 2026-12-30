ALTER TABLE "profiles" ADD COLUMN "auth_user_id" uuid;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_auth_user_id_key" UNIQUE("auth_user_id");--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_auth_user_id_neon_auth_user_id_fkey" FOREIGN KEY ("auth_user_id") REFERENCES "neon_auth"."user"("id") ON DELETE SET NULL;
