# TEMPO project page

`index.html` is generated for faster loading. Edit `index.template.html` and the CSS or JavaScript source files, then run `node build-page.cjs` before publishing.

The overview and first pair of video posters are embedded in the HTML. Below the fold, the framework and sequences use responsive images; videos play lightweight MP4s in the grid. Click a figure for its original PNG or use a clip's HD link for the original MP4. Originals stay in `assets`.

If the original figures or videos change, run `node make-display-media.cjs` (requires FFmpeg) to regenerate `assets/display`, then rebuild the page. The display clips preserve timing and copy any audio track.
