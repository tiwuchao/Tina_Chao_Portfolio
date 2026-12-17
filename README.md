# Tina Chao · UX portfolio

A watercolor highway portfolio. Live at https://tinawuchao.com/ (the old address, https://tiwuchao.github.io/Tina_Chao_Portfolio/, forwards there).

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | The homepage: hero, the three case study cards (in2being, Tick-Tock, Argus Farm Stop), the More work tiles (Abroam, Songbird Cafe, LendMate Alum), the highway, Studio, About in short, and contact |
| `about.html` | The About page: gift tags, songs, the record player, Evergreen, photographs |
| `in2being.html` | in2being case study |
| `argus.html` | Argus Farm Stop case study |
| `songbird.html` | Songbird Cafe case study |
| `tick-tock.html` | Tick-Tock (SI 526 presentation timer) case study |
| `study-abroad.html` | Abroam (study abroad app) case study |
| `lendmate.html` | LendMate Alum case study |
| `fourth-soil.html` | Fourth Soil Farm case study |
| `css/site.css` | Styles shared by every page |
| `js/site.js` | Scripts shared by every page: menu, highway, music, the "on this page" route card |
| `images/` | Paintings, photos and case study screens |
| `images/og/` | The preview pictures shown when a page link is pasted into LinkedIn, Slack or a text |
| `audio/` | The songs the record player plays |
| `media/` | The Tick-Tock marketing video and its captions |
| `Tina-Chao-Resume.pdf` | What every Résumé link opens |

## Changing words

1. Open the page's file on GitHub (for example `argus.html`) and click the pencil icon.
2. Press Ctrl+F (Cmd+F on a Mac) to find the sentence.
3. Change it, then click **Commit changes**. The live site updates within a minute or two.

A case study's text lives only in its own file. The homepage card for each case study is in `index.html`.

## Swapping the résumé

Upload the new PDF with **Add file → Upload files**, named exactly `Tina-Chao-Resume.pdf`. A file with the same name replaces the old one.

## Good to know

- File names are case-sensitive on GitHub Pages. `Images/Hero.webp` won't find `images/hero.webp`.
- Image paths inside `css/site.css` start with `../images/`, because that file sits in the `css` folder.
- Old links to the one-page version (like `.../#argus` or `.../#about-me`) still work: the homepage forwards them to the new page.
- Each page's link preview points to `https://tinawuchao.com/`. If the domain ever changes, update the `og:` lines at the top of each page.
- The `CNAME` file holds the custom domain (tinawuchao.com). Leave it in place, or GitHub Pages stops serving the site at that address. The domain is registered at Porkbun, and its DNS records point to GitHub Pages.
- Fonts load from Google Fonts. Everything else is served from this folder.
