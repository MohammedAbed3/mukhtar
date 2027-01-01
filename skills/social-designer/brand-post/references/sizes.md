# Sizes and safe areas
Checked 2027-01-01. Platforms change these: if this date is older than 3 months, check again and change the date.
**Official** = read on the platform's own page. **Guide** = a third party, so less sure.

| Place | Make | Status |
|---|---|---|
| Instagram feed | **1080x1350** (4:5). 1080x1440 (3:4) also accepted; 1080x1080 | Guide: Buffer (published 2026-05-12), Sprout (updated 2026-12-03). Instagram's own help page needs a login, not read |
| Instagram profile grid | tiles are 3:4: a 4:5 post keeps the middle **1012x1350**; a square loses much more | Guide: Sprout, Buffer |
| Story, Reel cover | **1080x1920** | Meta help for story ads recommends 1080x1920 (seen in search extract, page not opened); Guides agree |
| Facebook feed | **1080x1350**, 1080x1080 | Guide: Buffer. Sprout says 1440x1800 for 4:5, same ratio |
| LinkedIn feed | **1080x1350**, 1080x1080. Allowed 3:1 to 4:5, taller is cropped to the middle; 1080 wide advised; 5 MB | **Official**: linkedin.com/help/linkedin/answer/a527229 |
| LinkedIn link picture | 1200x627 | Official page a566445, search extract only |
| X post | **1080x1350** or 1600x900 | Guide: Buffer. Official ad page lists 4:5 as 1440x1800, also 1:1 and 1.91:1 (search extract) |
| TikTok photos, cover | **1080x1920** | Guide: Sprout, Buffer. **Official** carousel ads: 720x1280, 640x640, 1200x628; 100 KB suggested (page updated Sept 2026) |
| YouTube thumbnail | 1280x720 | team standard; see `thumbnail-design` |

## Safe areas (1080 wide)
| Place | Keep free of text and logo | Certainty |
|---|---|---|
| Feed 4:5 | 72 px on all sides; never less than 34 px left and right, which the grid cuts | 72 house rule; the cut is arithmetic |
| Story | top and bottom 14%, about 270 px; 65 px at the sides | Guides, consistent with Meta's advice |
| Reel cover / reel | top 270; bottom 340 to 670 (sources disagree: 20% or 35%); use the larger for ads | Guides disagree, test in the app |
| Reel cover in the grid | subject in the middle 1080x1440, so 240 px off top and bottom. Buffer advises 480 | arithmetic / Guide |
| TikTok | no official pixel figure found. Work inside the middle: 270 top, 480 bottom, 140 at the right | **Assumption**, test on a phone |

One file for feeds: 1080x1350. Two files for everything: that plus 1080x1920.
PNG for flat colour and text. A photograph or a size limit: JPG quality 90, then look at the red text edges.

Sources: buffer.com/resources/social-media-image-sizes, sproutsocial.com/insights/social-media-image-sizes, ads.tiktok.com/help/article/specifications-for-carousel-ads, business.x.com/en/help/campaign-setup/creative-ad-specifications, facebook.com/business/help/103816146375741.
