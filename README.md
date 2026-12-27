# SVG file checker

Choose one or more SVG files, or paste the code. You get a list of what is likely to break when you upload, resize, print or cut it. The files stay on your device.

**Use it here: https://surajjha13.github.io/svg-file-checker/**

It runs in the browser with no dependencies, no analytics and no server.

## What it looks for

- A missing or broken viewBox, the usual reason an icon will not scale
- A missing xmlns, which works inside HTML and fails as an image file
- Scripts, event handlers and javascript: links
- Pictures, fonts or styles loaded from another address
- Bitmaps hidden inside the vector, live text, foreignObject
- Editor leftovers and very long decimals that only add weight

## Fix or look at?

Fix means the file fails or gets rejected in common situations. Look at means it depends on what you need. Live text is fine on a web page and a problem on a cutting machine.

This reads the file as text. It does not render the drawing, and it is not a security scanner: clean untrusted files with a real sanitizer.

To strip the leftovers, run the file through the [SVG optimizer](https://svgbolt.com/svg-optimizer/). If a PNG would do, there is an [SVG to PNG converter](https://svgbolt.com/svg-to-png/) as well.

## Use the code

Plain ES modules for browsers and Node 18+. `npm test` runs the tests.

```js
import { checkSvg } from './lib/file-checker.js';

checkSvg('<svg width="10"></svg>').map((f) => f.finding); // ["xmlns is missing or wrong", "No viewBox"]
```

From the command line, with an exit code of 1 when something needs fixing:

```sh
node cli.js icons/*.svg
```

## License

Code: [MIT](LICENSE). Made by the author of [SVGBolt](https://svgbolt.com/).
