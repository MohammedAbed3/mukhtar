# Third-party work

The MIT licence of this project covers only what is in this repository and written for it. Everything below belongs to its authors and keeps its own licence.

## Inside this repository
| What | Where | Licence |
|---|---|---|
| three.js | `app/public/vendor/three.js` | MIT, see `three-LICENSE.txt` beside it |

## Installed by `npm ci`
`@anthropic-ai/claude-agent-sdk` (Anthropic's terms), `marked` (MIT), `dompurify` (Apache-2.0 or MPL-2.0), `@fontsource/cairo` (font under OFL-1.1).

## Downloaded only if you ask
- `npm run skills`: skills from the repositories below, at a fixed commit. Each folder gets its licence file, where the repository has one, and `SOURCE.txt`.
- `python tools/sfxkit.py`: [SFX Kit](https://github.com/wyzowl/sfx-kit) by Wyzowl, CC0.
- `python tools/oga.py`: sounds from OpenGameArt, only pages marked CC0.
- `python tools/fonts.py`: fonts from Google Fonts or Fontshare, each under its own licence.

| Repository | Commit | Skills |
|---|---|---|
| [anthropics/claude-for-legal](https://github.com/anthropics/claude-for-legal) | `4a6c651889c9` | launch-review, marketing-claims-review, oss-review |
| [anthropics/financial-services](https://github.com/anthropics/financial-services) | `18162e3e891f` | 3-statement-model, audit-xls, xlsx-author |
| [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | `cda82fc85302` | compliance-check, review-contract, legal-risk-assessment, financial-statements, reconciliation, variance-analysis, close-management, risk-assessment, compliance-tracking, process-doc, validate-data, brand-review, performance-review, org-planning, onboarding, status-report, process-optimization, capacity-plan, task-management |
| [anthropics/skills](https://github.com/anthropics/skills) | `719bc4d77075` | theme-factory, webapp-testing, doc-coauthoring, internal-comms |
| [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | `47035bbd89c1` | product-marketing, copywriting, launch, marketing-plan, content-strategy, customer-research, image, ad-creative, social, video, copy-editing, offers |
| [cuellarfr/design-skills](https://github.com/cuellarfr/design-skills) | `027388174f1c` | ux-research |
| [heydamir/unslop](https://github.com/heydamir/unslop) | `86c7e48a902b` | unslop |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | `82b4a2d87e24` | remotion-best-practices |
| [social-media-skills/skills](https://github.com/social-media-skills/skills) | `f28cef2b7067` | carousel-writer, thumbnail-design, quote-cards-and-text-graphics, short-form-video-script, hook-writer, scripting-and-storyboarding |
| [trailofbits/skills](https://github.com/trailofbits/skills) | `c8b882174a4a` | fp-check, supply-chain-risk-auditor, variant-analysis, audit-context-building, cvss-scoring |
