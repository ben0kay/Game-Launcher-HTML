'use strict';

// Export only authored release resources, never the live DOM or save data.
// Classic scripts stay separate and in their original dependency order.
const ParkStandaloneExport = (() => {
  const tags = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script\s*>|<link\b[^>]*>/gi;
  const attr = (tag, name) => tag.match(new RegExp('\\b' + name + '="([^"]+)"', 'i'))?.[1];
  const cssUrls = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/gi;
  const isEmbedded = value => /^(?:data:|#)/i.test(value);
  const scriptName = url => new URL(url).pathname.split('/').pop();
  const skip = url => ['park-install.js', 'standalone-export.js'].includes(scriptName(url));

  async function build(source, base, readText, readData, tracks = []) {
    const root = new URL('./', base);
    const resolve = (ref, from = base) => {
      const url = new URL(ref, from);
      if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname))
        throw Error('Unsupported external resource: ' + ref);
      return url.href;
    };
    const data = new Map();
    const embed = url => {
      if (!data.has(url)) data.set(url, Promise.resolve().then(() => readData(url)));
      return data.get(url);
    };
    const media = Object.fromEntries(await Promise.all(tracks.map(async track =>
      [track.src, isEmbedded(track.src) ? track.src : await embed(resolve(track.src))]
    )));
    async function inlineCSS(css, url) {
      if (/@import\s/i.test(css)) throw Error('CSS imports must be bundled: ' + url);
      const matches = [...css.matchAll(cssUrls)];
      const values = await Promise.all(matches.map(async m => {
        const value = m[1] ?? m[2] ?? m[3];
        return isEmbedded(value) ? m[0] : 'url("' + await embed(resolve(value, url)) + '")';
      }));
      let i = 0;
      return css.replace(cssUrls, () => values[i++]);
    }
    // Fetch at most eight files at once; retain the exact HTML ordering.
    const matches = [...source.matchAll(tags)], replacements = new Array(matches.length);
    let next = 0;
    async function worker() {
      while (next < matches.length) {
        const i = next++, [tag, src] = matches[i];
        if (src) {
          const url = resolve(src);
          if (skip(url)) { replacements[i] = ''; continue; }
          const js = await readText(url);
          // HTML raw-text end tags must not terminate an embedded JS string.
          if (/<\/script/i.test(js)) throw Error('Cannot safely inline script: ' + src);
          let extra = '';
          if (scriptName(url) === 'registry.js' && /\/audio\/soundtrack\/registry\.js$/.test(new URL(url).pathname) && tracks.length) {
            const map = JSON.stringify(media).replace(/</g, '\\u003c');
            extra = '\n<script>ParkMusicRegistry.tracks = Object.freeze(ParkMusicRegistry.tracks.map(track => Object.freeze({...track, src: ' + map + '[track.src]})));</script>';
          }
          replacements[i] = '<!-- ' + src + ' -->\n<script>\n' + js + '\n</script>' + extra;
        } else {
          const rel = attr(tag, 'rel'), href = attr(tag, 'href');
          if (rel === 'manifest') replacements[i] = '';
          else if (rel === 'stylesheet') {
            const url = resolve(href);
            const css = await inlineCSS(await readText(url), url);
            if (/<\/style/i.test(css)) throw Error('Cannot safely inline stylesheet: ' + href);
            replacements[i] = '<!-- ' + href + ' -->\n<style>\n' + css + '\n</style>';
          } else if (rel === 'icon' || rel === 'apple-touch-icon') {
            replacements[i] = '<link rel="' + rel + '" href="' + await embed(resolve(href)) + '">';
          } else throw Error('Unsupported link: ' + tag);
        }
      }
    }
    await Promise.all(Array.from({length: Math.min(8, matches.length)}, worker));
    // Strip online-only controls, leaving the title layout and release notes.
    let index = 0;
    const prepared = source
      .replace(/<div class="standalone-export">[\s\S]*?<\/div>/, '')
      .replace(/<a href="\.\.\/\.\.\/arcade\.html">[^<]*<\/a>/, '')
      .replace(/<html lang="en">/, '<html lang="en" data-standalone="true">');
    // The removed controls do not contain script or link tags.
    return prepared.replace(tags, () => replacements[index++]);
  }

  async function download() {
    const button = document.getElementById('export-standalone');
    const status = document.getElementById('export-standalone-status');
    if (!button || button.disabled) return;
    button.disabled = true;
    status.textContent = 'Packaging game…';
    try {
      const base = new URL('index.html', document.baseURI).href;
      const request = async url => {
        const response = await fetch(url, {credentials: 'same-origin'});
        if (!response.ok) throw Error('Could not load ' + new URL(url).pathname);
        return response;
      };
      const readText = async url => (await request(url)).text();
      const readData = async url => {
        const blob = await (await request(url)).blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(Error('Could not embed ' + url));
          reader.readAsDataURL(blob);
        });
      };
      const source = await readText(base);
      const version = document.querySelector('.title-footer .version')?.textContent;
      // Refuse to mix a newly deployed shell with an older open menu.
      if (!version || !source.includes('class="version">' + version + '</span>'))
        throw Error('Game release changed. Reload the menu and try again.');
      const html = await build(source, base, readText, readData,
        typeof ParkMusicRegistry === 'undefined' ? [] : ParkMusicRegistry.tracks);
      const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'GPT-Theme-Park-' + (version.match(/v[\d.]+/)?.[0] || 'offline') + '.html';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = 'HTML ready (' + (blob.size / 1048576).toFixed(1) + ' MB).';
    } catch (error) {
      status.textContent = 'Export failed: ' + (error?.message || 'Try again.');
    } finally {
      button.disabled = false;
    }
  }
  if (typeof document !== 'undefined')
    document.getElementById('export-standalone')?.addEventListener('click', download);
  return {build};
})();
if (typeof module !== 'undefined') module.exports = ParkStandaloneExport;
