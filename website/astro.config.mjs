// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Deploy targets:
//  - DEPLOY_TARGET=pages → GitHub Pages preview at rafetangorra-tech.github.io/cliffco-site
//  - default            → production site at cliffcomortgage.com
const isPages = process.env.DEPLOY_TARGET === 'pages';

// Ads-only landing pages: unlisted, noindex, reached only from a paid campaign.
const AD_LANDERS = ['fha-203k-loan', 'homestyle-choicerenovation-loan', 'va-renovation-loan'];
// Other noindex pages kept out of the sitemap. The Homebuyer Advantage page is an employee
// benefit reached through partner links, not a public offer, so it must not rank.
const UNLISTED = ['homebuyer-advantage'];

// Sitemap <lastmod>: the newest dateModified the BUILT page declares in its JSON-LD, so the
// sitemap can never disagree with the page itself. A page that declares no date gets the launch
// date, because every page went public on 2026-12-04. Real dates only: see blog-publish-dates.ts.
const SITE_LAUNCH = '2026-12-04';
const BUILT_ROOTS = ['./dist/client/', './dist/'].map((p) => new URL(p, import.meta.url));
/** @param {string} pageUrl */
function lastmodFor(pageUrl) {
  let path = new URL(pageUrl).pathname.replace(/^\/cliffco-site(?=\/)/, '');
  if (!path.endsWith('/')) path += '/';
  for (const root of BUILT_ROOTS) {
    const file = fileURLToPath(new URL('.' + path + 'index.html', root));
    if (!existsSync(file)) continue;
    const dates = [...readFileSync(file, 'utf8').matchAll(/"dateModified":"(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]);
    return dates.length ? dates.sort().at(-1) : SITE_LAUNCH;
  }
  return SITE_LAUNCH;
}

// https://astro.build/config
export default defineConfig({
  // Vercel adapter only for production — GitHub Pages preview uses static output
  ...(isPages ? {} : { adapter: vercel() }),
  site: isPages
    ? 'https://rafetangorra-tech.github.io'
    : 'https://cliffcomortgage.com',
  base: isPages ? '/cliffco-site' : '/',
  trailingSlash: 'always',
  redirects: {
    '/loans/fix-and-flip/': '/loans/business-bank-statement/',
    '/loan-officers/richard-alvarez/': '/loan-officers/',
    '/loan-officers/ralvarez/': '/loan-officers/',
    '/loan-officers/jose-cruz/': '/loan-officers/',
    '/loan-officers/jcruz/': '/loan-officers/',
    '/loan-officers/julia-jorge/': '/loan-officers/',
    '/loan-officers/jjorge/': '/loan-officers/',
    '/loan-officers/julia-jorge-delcarmen/': '/loan-officers/',
    '/loan-officers/adam-turkewitz/': '/loan-officers/',
    '/loan-officers/aturkewitz/': '/loan-officers/',
    '/loan-officers/kendra-daniel/': '/loan-officers/',
    '/loan-officers/kdaniel/': '/loan-officers/',
    '/loan-officers/samantha-roach/': '/loan-officers/',
    '/loan-officers/sroach/': '/loan-officers/',
    '/legal/sms-consent/': '/terms-and-conditions/',
    '/loan-officers/james-chen/': '/loan-officers/',
    '/loan-officers/jchen/': '/loan-officers/',
    '/loan-officers/david-illouz/': '/loan-officers/',
    '/loan-officers/dillouz/': '/loan-officers/',
    '/loan-officers/queeny-duong/': '/loan-officers/',
    '/loan-officers/qduong/': '/loan-officers/',
    '/loan-officers/justin-hu/': '/loan-officers/',
    '/loan-officers/jhu/': '/loan-officers/',
    // --- Legacy WordPress URL map (from cliffco_sitemap_urls old.xlsx, validated against built routes) ---
    '/about-us/': '/about/',
    '/abroder/': '/loan-officers/adam-broder/',
    '/acarver/': '/loan-officers/andrea-carver/',
    '/accessibility-statement/': '/legal/accessibility/',
    '/affordability-calculator/': '/mortgage-guides/calculators/affordability/',
    '/all-open-positions/': '/careers/',
    '/astreet/': '/loan-officers/angelique-street/',
    '/azervas/': '/loan-officers/anastasios-zervas/',
    '/bkenney/': '/loan-officers/brandon-kenney/',
    '/blog/': '/mortgage-guides/blog/',
    '/bmcclarnon/': '/loan-officers/',
    '/ccpa/': '/legal/ccpa/',
    '/cnguyen/': '/loan-officers/',
    '/condos-co-ops-condotels/': '/loans/condos-co-ops-condotels/',
    '/contact-us/': '/contact/',
    '/conventional-loans/': '/loans/conventional/',
    '/csoto/': '/loan-officers/christian-soto/',
    '/debbecke/': '/loan-officers/daniel-ebbecke/',
    '/dfallarino/': '/loan-officers/david-fallarino/',
    '/dfeliciano/': '/loan-officers/daphne-feliciano/',
    '/dhemberger/': '/loan-officers/donna-hemberger/',
    '/dillouz/': '/loan-officers/',
    '/dmizrahi/': '/loan-officers/david-mizrahi/',
    '/down-payment-assistance-programs/': '/mortgage-guides/down-payment-assistance-programs/',
    '/dscr-loans-real-estate-investors-guide/': '/mortgage-guides/dscr-loan-guide/',
    '/dscr-loans-real-estate-investors/': '/dscr-loans-demystified/',
    '/mortgage-guides/blog/dscr-loans-real-estate-investors/': '/mortgage-guides/blog/how-dscr-loans-work/',
    '/mortgage-guides/dscr-loans-real-estate-investors-guide/': '/mortgage-guides/dscr-loan-guide/',
    '/ecordeira/': '/loan-officers/emily-cordeira/',
    '/eestinvil/': '/loan-officers/emmanuel-estinvil/',
    '/emorais/': '/loan-officers/edward-morais/',
    '/emueller/': '/loan-officers/eric-mueller/',
    '/falosa/': '/loan-officers/fabrizio-alosa/',
    '/froman/': '/loan-officers/fabian-roman/',
    '/faqs/': '/mortgage-rates/',
    '/fha-loans/': '/loans/fha/',
    '/find-a-branch/': '/locations/',
    '/find-a-loan-officer/': '/loan-officers/',
    '/first-time-homebuyers/': '/first-time-homebuyer/',
    '/fort-lauderdale-fl/': '/locations/florida/fort-lauderdale/',
    // Branch pages moved under /locations/{state}/{city}/ on 2026-12-07, matching Fort Lauderdale
    '/uniondale/': '/locations/new-york/uniondale/',
    '/bay-shore-ny/': '/locations/new-york/bay-shore/',
    '/branchburg-nj/': '/locations/new-jersey/branchburg/',
    '/buckeye-az/': '/locations/arizona/buckeye/',
    '/excelsior-mn/': '/locations/minnesota/excelsior/',
    '/fveras/': '/loan-officers/',
    '/loan-officers/francisco-veras/': '/loan-officers/',
    '/gdiamantakis/': '/loan-officers/george-diamantakis/',
    '/gjohansen/': '/loan-officers/gary-johansen/',
    '/glai/': '/loan-officers/',
    '/home/': '/',
    '/investors/': '/real-estate-investor-mortgage/',
    '/jamaica-ny/': '/locations/new-york/',
    '/jamaya/': '/loan-officers/johana-amaya/',
    '/jborrero/': '/loan-officers/joshua-borrero/',
    '/jbrenner/': '/loan-officers/joshua-brenner/',
    '/jchen/': '/loan-officers/',
    '/jcordeira/': '/loan-officers/joseph-cordeira/',
    '/jdelaney/': '/loan-officers/jessenya-delaney/',
    '/jgiaquinto/': '/loan-officers/',
    '/loan-officers/julian-giaquinto/': '/loan-officers/',
    '/team-chen/': '/loan-officers/',
    '/team-giaquinto/': '/loan-officers/',
    '/wantagh-ny/': '/locations/new-york/long-island/',
    '/scottsdale-az/': '/locations/arizona/buckeye/',
    '/locations/new-york/queens/': '/locations/new-york/',
    '/locations/florida/orlando/': '/locations/florida/',
    '/jhu/': '/loan-officers/',
    '/jperrone/': '/loan-officers/james-perrone/',
    '/jzucker/': '/loan-officers/',
    '/kadler/': '/loan-officers/kathie-adler/',
    '/karabian/': '/loan-officers/kyle-arabian/',
    '/kcruz/': '/loan-officers/',
    '/loan-officers/keyla-cruz/': '/loan-officers/',
    '/kdaniel/': '/loan-officers/',
    '/kscott/': '/loan-officers/kevan-scott/',
    '/larisa-zambelli/': '/loan-officers/larisa-zambelli/',
    '/lauren-zambelli/': '/loan-officers/lauren-zambelli/',
    '/lhartman/': '/loan-officers/lisa-hartman/',
    '/lhoren/': '/loan-officers/lee-horen/',
    '/lisa-zambelli/': '/loan-officers/lisa-zambelli/',
    '/llevy/': '/loan-officers/logan-levy/',
    '/margenzio/': '/loan-officers/mario-argenzio/',
    '/mmontano/': '/loan-officers/marco-montano/',
    '/maziz/': '/loan-officers/michael-aziz/',
    '/mgarland/': '/loan-officers/matthew-garland/',
    '/mbisbee/': '/loan-officers/michael-bisbee/',
    '/mortgage-glossary/': '/mortgage-guides/glossary/',
    '/mpatterson/': '/loan-officers/mitchell-patterson/',
    '/myoussef/': '/loan-officers/moses-youssef/',
    '/ngeyer/': '/loan-officers/',
    '/loan-officers/nadia-geyer/': '/loan-officers/',
    '/non-qm-loans/': '/loans/non-qm-self-employed/',
    '/non-qm-loans-guide/': '/mortgage-guides/non-qm-loans-guide/',
    '/non-qm-mortgage-self-employed/': '/mortgage-guides/non-qm-mortgage-self-employed/',
    '/orlando-fl/': '/locations/florida/',
    '/pmontesano/': '/loan-officers/paul-montesano/',
    '/privacy-policy/': '/legal/privacy/',
    '/products/': '/loans/',
    '/purchase-clients/': '/purchasing-refinancing/',
    '/qduong/': '/loan-officers/',
    '/rappo/': '/loan-officers/renald-appo/',
    '/refinancing/': '/loans/refinancing/',
    '/renovation-loan/': '/loans/renovation/',
    '/reverse-mortgage-guide/': '/mortgage-guides/reverse-mortgage-guide/',
    '/reverse-mortgage/': '/loans/reverse-mortgage/',
    '/reverse-mortgages/': '/loans/reverse-mortgage/',
    '/rgarcia/': '/loan-officers/raymond-garcia/',
    '/rriddle/': '/loan-officers/ryan-riddle/',
    '/rrojas/': '/loan-officers/rafael-rojas/',
    '/self-employed/': '/self-employed-mortgage/',
    '/seniors/': '/loans/reverse-mortgage/',
    '/shasib/': '/loan-officers/',
    '/loan-officers/syed-hasib/': '/loan-officers/',
    '/skhan/': '/loan-officers/shahraj-khan/',
    '/slazo/': '/loan-officers/steve-lazo/',
    '/small-business/': '/self-employed-mortgage/',
    '/srivera/': '/loan-officers/steven-rivera/',
    '/twhalen/': '/loan-officers/thomas-whalen/',
    '/twilliamson/': '/loan-officers/',
    '/usda-loans/': '/loans/usda/',
    '/va-loans/': '/loans/va/',
    '/what-is-an-investment-mortgage/': '/mortgage-guides/what-is-an-investment-mortgage/',
    '/wromero/': '/loan-officers/',
    '/loan-officers/wenceslao-romero/': '/loan-officers/',
    '/team-veras/': '/locations/florida/',
    '/buydown-calculator/': '/mortgage-guides/calculators/buydown/',
    '/closing-costs/': '/mortgage-guides/calculators/',
    '/jmarrero/': '/loan-officers/',
    // NJ grant lander moved to the URL the ads use on the current site
    '/nj-22k-grant/': '/nj-grant-program/',
    // Old audience landing pages with no direct equivalent - nearest match
    '/service-members/': '/loans/va/',
    '/rural-residents/': '/loans/usda/',
    '/freelance/': '/mortgages-for-freelancers-entrepreneurs-investors/',
    '/non-us-citizens/': '/loans/itin-mortgage/',
    '/tech/': '/complex-income-mortgage-solutions/',
    '/salon/': '/self-employed-mortgage/',
    '/trade-workers/': '/self-employed-mortgage/',
    '/real-estate-agents/': '/self-employed-mortgage/',
    '/healthcare-professionals/': '/purchasing-refinancing/',
    // --- WordPress URLs found uncovered in the 2026-11-30 launch audit: author/category/tag
    //     archives, stray pages, and the old Yoast sitemap addresses (so Search Console's
    //     existing sitemap submission keeps resolving after launch) ---
    '/afillas/': '/loan-officers/argyro-fillas/',
    '/ishaulov/': '/loan-officers/irina-shaulov/',
    '/ralvarez/': '/loan-officers/',
    '/loan-officers-usa/': '/loan-officers/',
    '/public-service/': '/first-time-homebuyer/',
    '/elementor-landing-page-310/': '/',
    '/elementskit-content/dynamic-content-megamenu-menuitem1527/': '/',
    '/elementskit-content/dynamic-content-megamenu-menuitem258/': '/',
    '/elementskit-content/dynamic-content-megamenu-menuitem875/': '/',
    '/author/dfallarino/': '/loan-officers/david-fallarino/',
    '/author/oakcreatives/': '/mortgage-guides/blog/',
    '/author/scoll/': '/mortgage-guides/blog/',
    '/category/branches/': '/locations/',
    '/category/corporate-blog/': '/mortgage-guides/blog/',
    '/category/david-fallarino-blog/': '/loan-officers/david-fallarino/',
    '/category/gary-johansen-blog/': '/loan-officers/gary-johansen/',
    '/category/industry-pages/': '/loans/',
    '/category/loan-officer/': '/loan-officers/',
    '/category/sales-job-listing/': '/careers/',
    '/category/uncategorized/': '/mortgage-guides/blog/',
    '/tag/corporate-blog/': '/mortgage-guides/blog/',
    '/tag/david-fallarino/': '/loan-officers/david-fallarino/',
    '/tag/gary-johansen/': '/loan-officers/gary-johansen/',
    '/tag/industry-page/': '/loans/',
    '/tag/job-listing/': '/careers/',
    '/tag/p/': '/loan-officers/',
    '/tag/ak/': '/loan-officers/?state=AK',
    '/tag/al/': '/loan-officers/?state=AL',
    '/tag/ar/': '/loan-officers/?state=AR',
    '/tag/az/': '/loan-officers/?state=AZ',
    '/tag/ca/': '/loan-officers/?state=CA',
    '/tag/colorado/': '/loan-officers/?state=CO',
    '/tag/ct/': '/loan-officers/?state=CT',
    '/tag/dc/': '/loan-officers/?state=DC',
    '/tag/de/': '/loan-officers/?state=DE',
    '/tag/fl/': '/loan-officers/?state=FL',
    '/tag/ga/': '/loan-officers/?state=GA',
    '/tag/ia/': '/loan-officers/?state=IA',
    '/tag/id/': '/loan-officers/?state=ID',
    '/tag/il/': '/loan-officers/?state=IL',
    '/tag/in/': '/loan-officers/?state=IN',
    '/tag/ks/': '/loan-officers/?state=KS',
    '/tag/ky/': '/loan-officers/?state=KY',
    '/tag/la/': '/loan-officers/?state=LA',
    '/tag/md/': '/loan-officers/?state=MD',
    '/tag/mi/': '/loan-officers/?state=MI',
    '/tag/mn/': '/loan-officers/?state=MN',
    '/tag/mt/': '/loan-officers/?state=MT',
    '/tag/nc/': '/loan-officers/?state=NC',
    '/tag/nh/': '/loan-officers/?state=NH',
    '/tag/nj/': '/loan-officers/?state=NJ',
    '/tag/nm/': '/loan-officers/?state=NM',
    '/tag/ny/': '/loan-officers/?state=NY',
    '/tag/oh/': '/loan-officers/?state=OH',
    '/tag/ok/': '/loan-officers/?state=OK',
    '/tag/or/': '/loan-officers/?state=OR',
    '/tag/pa/': '/loan-officers/?state=PA',
    '/tag/sc/': '/loan-officers/?state=SC',
    '/tag/tn/': '/loan-officers/?state=TN',
    '/tag/tx/': '/loan-officers/?state=TX',
    '/tag/va/': '/loan-officers/?state=VA',
    '/tag/vt/': '/loan-officers/?state=VT',
    '/tag/wa/': '/loan-officers/?state=WA',
    '/tag/wi/': '/loan-officers/?state=WI',
    '/sitemap_index.xml': '/sitemap-index.xml',
    '/sitemap.xml': '/sitemap-index.xml',
    '/wp-sitemap.xml': '/sitemap-index.xml',
    '/post-sitemap.xml': '/sitemap-index.xml',
    '/page-sitemap.xml': '/sitemap-index.xml',
    '/e-landing-page-sitemap.xml': '/sitemap-index.xml',
    '/elementskit_content-sitemap.xml': '/sitemap-index.xml',
    '/category-sitemap.xml': '/sitemap-index.xml',
    '/post_tag-sitemap.xml': '/sitemap-index.xml',
    '/author-sitemap.xml': '/sitemap-index.xml',
  },

  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        allow: ['..'],
      },
    },
  },

  integrations: [
    // thank-you and dashboard stay out of the sitemap; nj-grant-program is now indexed,
    // since it replaces an already-indexed WordPress page and is the live Ads destination.
    // The renovation ad landers are noindex by LandingLayout's default, so they are excluded
    // here too - a noindex URL listed in a sitemap is a contradiction Search Console flags.
    sitemap({
      filter: (page) =>
        !page.includes('/thank-you/') &&
        !page.includes('/dashboard') &&
        !AD_LANDERS.some((slug) => page.includes('/' + slug + '/')) &&
        !UNLISTED.some((slug) => page.includes('/' + slug + '/')),
      serialize(item) {
        item.lastmod = lastmodFor(item.url);
        return item;
      },
    }),
    // API routes must be serverless functions on Vercel (POST handlers) but
    // prerendered stubs on the static GitHub Pages preview. This is set here,
    // not via a `prerender` export in the route files, because Astro can only
    // statically analyze literal booleans — an env-var expression silently
    // falls back to prerender=true and the deployed endpoints 405 every POST.
    {
      name: 'api-prerender-per-target',
      hooks: {
        'astro:route:setup': ({ route }) => {
          const c = route.component.replace(/\\/g, '/');
          // API routes and the SSR dashboard: server-rendered on Vercel,
          // prerendered stub on the static GitHub Pages preview.
          if (c.includes('/pages/api/') || c.includes('/pages/dashboard')) {
            route.prerender = isPages;
          }
        },
      },
    },
    // IndexNow: notify Bing/Yandex (and, downstream, ChatGPT/Copilot search) of
    // the site's URLs after a production build. Opt-in via INDEXNOW_SUBMIT=true
    // so it stays dormant until the site is live on cliffcomortgage.com and the
    // key file is served there. Non-fatal.
    {
      name: 'indexnow-submit',
      hooks: {
        'astro:build:done': async ({ pages, logger }) => {
          if (isPages || process.env.INDEXNOW_SUBMIT !== 'true') return;
          const KEY = 'b8e4d1a9c7f2436e8a05d3c9f1e6072b';
          const base = 'https://cliffcomortgage.com';
          const urlList = pages.map((p) => `${base}/${p.pathname}`.replace(/(?<!:)\/{2,}/g, '/'));
          try {
            const res = await fetch('https://api.indexnow.org/indexnow', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json; charset=utf-8' },
              body: JSON.stringify({ host: 'cliffcomortgage.com', key: KEY, keyLocation: `${base}/${KEY}.txt`, urlList }),
            });
            logger.info(`IndexNow: submitted ${urlList.length} URLs (HTTP ${res.status})`);
          } catch (err) {
            logger.warn(`IndexNow submit failed (non-fatal): ${err}`);
          }
        },
      },
    },
  ],

  build: {
    inlineStylesheets: 'auto',
  },
});