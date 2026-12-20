# A literal `$` in the URL is redirected to `/undefined`

Reproduction for a TanStack Router issue. The app has two routes, `/posts/$postId` and `/docs/$`.

```sh
npm install
npm run install-browsers
npm run repro
```

`repro.mjs` requests each URL from the router's SSR request handler, and opens it in Chromium in a client-only build of the same routes.

Output:

```
Requested         SSR response              Client-only app, after mount
/posts/intro      200                       /posts/intro ("Post intro")
/posts/$postId    307 /posts/%24postId      /posts/%24postId ("Post $postId")
/docs/$slug       307 /docs/undefined       /docs/undefined ("Docs undefined")
/$anything        307 /undefined            /undefined ("Not found")
```

Expected: every URL stays as requested, like `/posts/intro`, and `/$anything` answers 404.
