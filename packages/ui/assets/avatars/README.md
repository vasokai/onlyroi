# Profile artwork

The ready-made pictures a user can pick for their profile.

## Adding artwork

1. Put the file here, named `<style>-<name>`, for example `neon-fox.png`. Square, at least 512 px, as `svg`, `png`,
   `jpg` or `webp`.
2. Add its entry to `packages/core/src/model/avatars.ts`. A new style also goes in `AVATAR_STYLES` there, and
   gets its heading in `packages/dashboard/src/copy.ts`.
3. Run `pnpm build:avatars` in `apps/extension`. It writes a 256 px WebP of every picture into the extension
   and the website, and stops if a file and the list disagree.

Never rename or remove a picture that has been released: profiles hold its name.
