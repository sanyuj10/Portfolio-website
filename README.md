# Sanyuj Rathod Portfolio

This export includes the portfolio source, dashboard screenshots, résumé, and Cloudflare Worker for the contact form.

## Deploy from GitHub

1. Extract this ZIP and upload its contents to the root of your GitHub repository, including `dist` and `wrangler.jsonc`.
2. In Cloudflare **Workers & Pages**, create a Worker by connecting the repository.
3. Use Node.js 24, `npm run build` as the build command, and `npx --yes wrangler@4 deploy` as the deploy command. Match the Worker name to the `name` field in `wrangler.jsonc`.

## Authorize the secondary Gmail account

1. In Google Cloud Console, create or select a project and enable the **Gmail API**. Configure Google Auth Platform and create a **Web application** OAuth client with `https://developers.google.com/oauthplayground` as an authorized redirect URI.
2. In [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/), open the gear menu and enable **Use your own OAuth credentials**. Enter the OAuth client ID and secret you just created.
3. Enter the scope `https://www.googleapis.com/auth/gmail.send`, authorize using your **secondary Gmail account**, then click **Exchange authorization code for tokens** and copy the refresh token.
4. In the Worker's **Settings → Variables and Secrets**, add these **runtime** values.

| Name | Value | Type |
| --- | --- | --- |
| `GMAIL_CLIENT_ID` | OAuth client ID | Secret |
| `GMAIL_CLIENT_SECRET` | OAuth client secret | Secret |
| `GMAIL_REFRESH_TOKEN` | Refresh token from the secondary account | Secret |
| `CONTACT_FROM_EMAIL` | The secondary Gmail address you authorized | Text |

Keep these credentials out of GitHub and the browser bundle. An External Google OAuth app in **Testing** can issue a refresh token that expires after seven days for the Gmail send scope. Add the secondary account as a test user for initial setup, then use an appropriate production configuration in Google Auth Platform and authorize again for ongoing use. Google may apply verification requirements based on your app configuration.

## Check delivery

Submit a test through the deployed form. Open the main Gmail inbox, `sanyujrathod1764@gmail.com`, and confirm that the message came from the secondary account. Clicking Reply should address the visitor. The visitor's subject, name, email, message, and submission time appear in the email body.

## Local preview

Run `npm ci`, `npm run build`, and `npx --yes wrangler@4 dev`. For real local Gmail testing, put the runtime values in an ignored `.dev.vars` file.
