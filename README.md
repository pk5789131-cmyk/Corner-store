# Corner Store (Netlify)

Deploy steps
1. Create a free account at netlify.com and a free account at github.com.
2. On GitHub, create a new repository and upload everything in this folder (keep the folder structure).
3. In Netlify: Add new project > Import an existing project > GitHub > pick the repository > Deploy.
4. In Netlify: Project configuration > Environment variables > add ADMIN_PASSWORD with your owner password.
   Then redeploy (Deploys > Trigger deploy), because the password is read at runtime from this setting.
5. Open your site, scroll to "Owner login" at the bottom, and log in.

Notes
- The password is NOT stored in any file. Keep it only in Netlify's environment variables.
- Orders, feedback, applications, products, offers and stock are saved in Netlify Blobs.
- Customers see new orders/offers within about 10 seconds; no refresh needed.
