# AliLab — Supabase setup

This branch contains the first database foundation for the AliLab MVP.

## What this sets up
- profiles: one public developer profile per authenticated account.
- code_items: metadata for individual code files and ZIP projects.
- Row Level Security: published listings can be viewed publicly; only signed-in creators can create and manage their own listings.
- alilab-free-code storage bucket: public downloads, authenticated uploads into each user's own folder, 10 MB per file.

## 1. Create a Supabase project
1. Open https://supabase.com and sign in.
2. Create a new project named alilab.
3. Save the database password somewhere private.
4. Wait for the project to finish provisioning.

## 2. Create the database tables and storage rules
1. In the Supabase project, open SQL Editor.
2. Choose New query.
3. Open supabase/schema.sql in this repository and copy its full contents.
4. Paste it into the SQL editor and run it.
5. Check Table Editor for profiles and code_items, and Storage for alilab-free-code.

Run the SQL once for the new project. For later changes, use a reviewed migration rather than blindly rerunning old SQL.

## 3. Get the browser connection values
In Supabase, open Project Settings → API (or Data API, depending on dashboard version). Copy:
- Project URL
- Publishable key (or legacy anon key)

The publishable/anon key is designed for browser use when Row Level Security is enabled. Never put the service_role key or a secret key in website JavaScript, GitHub, screenshots, or chat.

## 4. Connect the AliLab frontend
The current GitHub Pages preview is still a static demo. The next frontend change will use the Project URL and publishable/anon key to add sign-up/sign-in, read published code listings, upload a single source file or ZIP to the user's own storage folder, and save listing metadata in code_items.

Do not paste keys into the repository yet. First confirm the project is created and the SQL ran successfully.

## MVP security boundaries
- Free public downloads use the public bucket.
- Uploads require authentication and are restricted to a folder named with the authenticated user's UUID.
- Paid listings are metadata placeholders only. Do not upload paid files to the public bucket.
- Real payments, paid-file delivery, moderation, virus scanning, and abuse controls are not implemented yet.
