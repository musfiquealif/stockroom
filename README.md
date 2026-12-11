# Stockroom — inventory app for small businesses (৳ BDT)

A phone-first inventory app for shops in Bangladesh. You can run several businesses, record sales and deliveries in Taka, get low-stock alerts, see today's sales, and share a business with your staff. It works in English and বাংলা.

- **Works on iPhone and Android.** Open it in Safari, tap Share, then **Add to Home Screen**, and it opens full screen like an app. It keeps working offline.
- **Sign in with Google.** One tap with any Gmail account, with email as a backup option. An owner can invite staff by their Gmail address.
- **Free to host.** GitHub Pages hosts the app and Supabase's free plan stores the data and handles login.
- No build step: it's plain HTML, CSS and JavaScript.

## What it does

| | |
|---|---|
| Stock list | Search, filter by Low or Out, sort. Tap − to sell 1 or + to receive 1, with **Undo**. |
| Item sheet | Sell (price × quantity = total), Stock in, Stock out (used, damaged, returned, correction), cost and profit per unit, history. |
| Activity | Today's sales in ৳, units received, every change grouped by day and showing who made it. |
| Businesses | As many as you like, plus an "All businesses" view. |
| Team | The owner invites people by their Gmail address as Staff or Manager. Staff can sell, receive and edit items. Only the owner can delete items or the business, or manage the team. |
| Money | Shown as ৳1,20,000 (lakh grouping), with short forms like ৳12.5 L and ৳1.2 Cr in the header. |
| Export | Download or copy your stock as CSV for Excel or Google Sheets. |

## 1. Try it right away (demo mode)

If `config.js` is left empty, the app runs in **demo mode**. There's no login, and data stays on that one phone. This is good for testing the look. Nothing is ever stored with Claude: once connected, all data lives in your own Supabase database.

## 2. Turn on Google login and sharing (about 15 minutes, free)

1. Create a free account at **https://supabase.com**, then make a **New project**. Pick the Singapore or Mumbai region so it's closest to Bangladesh.
2. Open **SQL Editor → New query**, paste the whole file `supabase/schema.sql`, and press **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.
4. Paste both into `config.js`:
   ```js
   window.STOCKROOM_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJ..."
   };
   ```
   The anon key is meant to be public. The database rules in `schema.sql` make sure each person sees only their own businesses and the ones shared with them.
5. Open **Authentication → URL Configuration**. Set **Site URL** to your GitHub Pages address (for example `https://yourname.github.io/stockroom/`) and add the same address under **Redirect URLs**.
6. Keep **Authentication → Providers → Email → Confirm email** turned **ON**. Team access is matched by email address, so emails must be verified.

### Turn on "Continue with Google"

1. Go to **https://console.cloud.google.com**, create a project (any name, for example `Stockroom`) and open **APIs & Services**.
2. Open **OAuth consent screen**. Choose **External**, enter the app name `Stockroom` and your Gmail address, and save. Under **Audience**, press **Publish app** so any Gmail account can sign in, not only test users.
3. Open **Credentials → Create credentials → OAuth client ID** and choose type **Web application**.
   - **Authorized JavaScript origins:** `https://yourname.github.io`
   - **Authorized redirect URIs:** `https://xxxx.supabase.co/auth/v1/callback`. Use your own Supabase project URL here; Supabase shows this exact address on its Google provider page.
4. Copy the **Client ID** and **Client secret**.
5. In Supabase, open **Authentication → Sign In / Providers → Google**, turn it **on**, paste the Client ID and secret, and save.

People then tap **Continue with Google**, pick their Gmail account, and they're in. To give staff access, the owner invites them by their Gmail address in **Settings → Team**.

## 3. Put it on GitHub Pages

1. Create a new repository on GitHub, for example `stockroom`.
2. Upload every file in this folder, keeping the folders (`icons/`, `supabase/`).
3. Open **Settings → Pages**, choose **Source: Deploy from a branch**, pick the `main` branch and `/ (root)`, then **Save**.
4. After about a minute your app is live at `https://yourname.github.io/stockroom/`. Share that link.

On each phone, open the link in Safari (iPhone) or Chrome (Android) and add it to the home screen.

## Updating the app

After you change any file, raise `VERSION` in `sw.js` (for example to `stockroom-v2`) so phones load the new version instead of the offline copy.

## Files

```
index.html            app screens
styles.css            design (light and dark mode)
app.js                all app logic, English and বাংলা text
config.js             your Supabase keys (empty = demo mode)
sw.js                 offline support
manifest.webmanifest  home-screen app settings
icons/                app icons
supabase/schema.sql   database tables, security rules, stock function
```

## Notes

- Stock counts change only through the `adjust_stock` database function. This keeps the history complete and stays correct when two phones tap at the same moment.
- Phone OTP login (SMS) is possible with Supabase, but it needs a paid SMS provider, so Google and email login are used here.
