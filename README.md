# Wishpost

A React greeting maker with eight occasions, eight animated themes, optional names and a message of up to 300 characters. Use the eye button on Pond and Peaks to show just the moving scenery.

## Run locally

Use Node.js 22.12 or later. The project includes a Node 22 version file for nvm.

```sh
npm ci
npm run dev
```

Run `npm test` to check link encoding, Unicode and invalid input. Run `npm run build` to create the production site in `dist/` and `npm run preview` to serve it locally.

Both Vite commands serve the short-link API locally. Test cards are saved to the ignored .wishpost folder and survive a restart. Local links stay on that server. Create new cards from the deployed address to send them to friends.

## Publish on Vercel

1. Extract the source ZIP and import the project root as a Vite project. Include api/, server/, src/, public/, the package files, vite.config.js and vercel.json. Uploading just dist/ omits the short-link function.
2. In the Vercel project's **Storage** tab, choose **Create Storage → Blob → Private** and connect the store to the production environment. See [Vercel's private Blob guide](https://vercel.com/docs/vercel-blob/private-storage). The server uses the connected store's credentials. Keep credentials out of VITE_ variables and browser code.
3. Deploy or redeploy with the supplied configuration. Create a card on your stable public domain. Confirm that the address contains /g/ and that it opens in a private browser window. The project needs the same Blob store to keep serving those links across deployments.

If storage is unavailable, the app offers a longer self-contained link with a # fragment. Old #v1 links still work. The **Try again** button retries the short-link service.

## Share a card

1. Pick an occasion, theme and card language. **中文** uses Simplified Chinese titles, suggested wishes and note controls. The editor stays in English.
2. Select any combination of **Heart**, **Cake** and **Flowers** under **Decorations**. All three start off. Tap again to remove a decoration. The Hearts theme has its own heart background.
3. Type or paste names and a message using your preferred keyboard. Switching languages keeps your writing. **Inspire me** replaces the message with a suggestion in the selected language.
4. Choose **Create greeting link**. Short links include the occasion and first name, with Chinese names written in pinyin. **Edit link name** accepts English letters, numbers and spaces. The final 12 characters identify the saved greeting. Renaming the readable part leaves the original link working.
5. Choose **Copy link** or **Share**. The animation starts on opening unless reduced motion is enabled. Longer messages appear in a separate note.

## Storage and privacy

Short links save the card on the server. Anyone with a link can read the card. Names in a URL can appear in browser history and logs. Use a neutral link name for discretion and keep sensitive information out of cards. The public creation endpoint accepts validated greeting data without a login. Consider project-level request limits and monitor storage use if publishing widely.

The last 30 generated links are also saved in the current browser. Editing a card creates a separate link. Removing a local entry leaves the shared link intact. To retire a server-backed link, remove its wishpost/v1/<id>.txt object from the store. Self-contained links do not rely on a stored object.

## Artwork and motion

Pond and Peaks use the two supplied landscapes. The fragment shader in src/landscape.frag controls the shoreline, wind and cloud masks. React manages the WebGL renderer and Canvas petals. The app falls back to silent video when WebGL is unavailable. Other themes use original generated artwork and animated elements. Check that you have permission to publish the two supplied images before making the site public.
