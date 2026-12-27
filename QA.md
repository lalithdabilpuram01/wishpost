GATE: OPEN 13 (rounds used up)

## Wishpost verification

The clean source ZIP installed, passed its link tests, and built the same production files as the workspace. No deployment was made. Chrome checks covered widths from 320 to 1440 pixels. The share dialog generated a link that opened in a separate browser context with the correct greeting and no editor. Tests covered Unicode, multiline messages, edits, history, all 64 combinations of occasion and theme, malformed links and reduced motion.

The two landscape renderers compiled with no WebGL errors. Successive frames changed. With WebGL turned off, both fallback videos played, paused and resumed. The two standalone silent H.264 clips each contain 360 frames at 1280 by 720 and 30 frames per second, lasting 12 seconds. The original stills remain in pictures. Test coverage was limited to desktop Chrome with simulated viewport sizes. Physical phones and a public Vercel URL were not tested.

## Design checks

The frontend design skill's third marketing-page check left the following findings open. No waivers were used.

- Focus visibility on the message field. After that run, the keyboard outline was updated and a direct Tab test in Chrome verified a solid two-pixel outline.
- Photo print and missing scroll moment. The preview overlays animated confetti on the party artwork. Animation takes place in the card. There is no separate scroll scene.
- Three container checks cover the envelope logo's placement before the wordmark, the React root and the two-column workspace structure.
- Four alignment checks cover header height, vertically centered columns and the two interior column edges. One additional desktop screen-height check counts the space taken up by the header.
- Two mobile fold checks flag the page height and the link button. The preview and form stack on phones, so the user scrolls to reach the final button. A preview action also sits next to the theme selector.

Warnings covered form metadata, photo weight and the exclamation mark in the birthday greeting. The name is optional. The form generates a local link without a remote submission. The main party image is about 156 KB.

The software layout uses a light pink and ivory background to offset the saturated artwork. DM Sans and Fraunces are served locally. The editor uses short field labels and direct actions. The working name Wishpost has not been checked for availability. Six themes use generated illustrations and two use the supplied pictures. No other artwork, service credentials or domain is required for the local build.
