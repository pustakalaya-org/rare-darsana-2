/* Pustakālaya: web edition. Service worker (offline reading).
 *
 * Written into the site root by tools/site_hooks.py after every `mkdocs build`; the version below is a hash
 * of the built site, so each deploy installs a new worker and replaces the old caches.
 *
 *   pages (.html)                      the copy cached since this deploy first (the caches are per deploy, so it
 *                                      is current); otherwise network first, cached copy when offline or slow
 *   search index                       cache first (per deploy); fetched only when the reader first searches.
 *                                      A page of a book gets that book's index (<book>/search.json), the
 *                                      shelf and the other pages the titles of the whole library
 *   images, styles, scripts, fonts     cache first
 *   Google Fonts, MathJax (CDN)        kept after first use, so fonts and mathematics work offline
 *   volumes kept for offline reading   the "bjp-offline" cache, filled by assets/app.js; kept across deploys
 *   videos (.mp4, .webm, ...)          from the kept volume when there is one (answering range requests, which players make),
 *                                      otherwise straight from the network
 *   linked books (assets/remote.js)    the text of a chapter from the source's API: network first; the copy kept for
 *                                      offline reading ("pk-remote-kept", kept across deploys) or read lately when
 *                                      offline or slow. Their pictures: the kept copy first, otherwise the network
 */
"use strict";

var VERSION = "8fac5cc2926c";
var SHELL = ["index.html", "books.html", "about.html", "install.html", "publish.html", "offline.html", "sitemap.xml", "manifest.webmanifest", "library.json", "subjects/agriculture.html", "subjects/algebra-geometry.html", "subjects/anthropology.html", "subjects/architecture.html", "subjects/arts.html", "subjects/astronomy.html", "subjects/biography.html", "subjects/chemistry.html", "subjects/childrens-books.html", "subjects/crafts.html", "subjects/earth-environment.html", "subjects/economics.html", "subjects/education.html", "subjects/engineering.html", "subjects/epics.html", "subjects/geography.html", "subjects/history-of-education.html", "subjects/history-of-science.html", "subjects/history.html", "subjects/iks-arts.html", "subjects/iks-ayurveda.html", "subjects/iks-darsana.html", "subjects/iks-ganita.html", "subjects/iks-itihasa.html", "subjects/iks-kavya.html", "subjects/iks-mind.html", "subjects/iks-polity.html", "subjects/iks-sabda.html", "subjects/iks-science.html", "subjects/iks-traditions.html", "subjects/iks-veda.html", "subjects/iks-yoga.html", "subjects/iks.html", "subjects/index.html", "subjects/indian-history.html", "subjects/indian-languages.html", "subjects/language-literature.html", "subjects/languages.html", "subjects/law-polity.html", "subjects/literature.html", "subjects/mathematics.html", "subjects/medicine.html", "subjects/metallurgy.html", "subjects/military-history.html", "subjects/music-performance.html", "subjects/philosophy-religion.html", "subjects/philosophy.html", "subjects/poetry.html", "subjects/psychology.html", "subjects/religion.html", "subjects/sacred-texts.html", "subjects/sanskrit.html", "subjects/science.html", "subjects/social-sciences.html", "subjects/society-culture.html", "subjects/trade.html", "subjects/traditional-medicine.html", "subjects/visual-arts.html", "subjects/yoga.html", "assets/app.css", "assets/app.js", "assets/extra.css", "assets/icons/apple-touch-icon.png", "assets/icons/favicon-32.png", "assets/icons/favicon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/logo.svg", "assets/icons/maskable-512.png", "assets/images/favicon.png", "assets/javascripts/bundle.d7400e89.min.js", "assets/javascripts/workers/search.2c215733.min.js", "assets/library-data.js", "assets/mathjax.js", "assets/quiz.css", "assets/quiz.js", "assets/reader.css", "assets/reader.js", "assets/remote.css", "assets/remote.js", "assets/scans.css", "assets/scans.js", "assets/slides-deck.js", "assets/slides.css", "assets/slides.js", "assets/speak.css", "assets/speak.js", "assets/stylesheets/main.ec1eaa64.min.css", "assets/stylesheets/palette.ab4e12ef.min.css", "assets/theme.css", "assets/vendor/fonts/noto-serif-devanagari-400.woff2", "assets/vendor/fonts/noto-serif-devanagari-700.woff2", "assets/vendor/fonts/noto-serif-devanagari.OFL.txt", "assets/viz-kit.js", "assets/viz.css", "assets/viz.js"];
var BOOKS = ["rare-darsana-2/lib-sri-bhashya-english-translation-by-m-rangacharya-mb-varadaraja-aiy-text", "rare-darsana-2/lib-rajagopalachariar-t-1917-01-the-pancharatra-and-vaishnava-daily-li-text", "rare-darsana-2/lib-sgng-18162-effectiveness-of-yoga-nidra-in-terms-of-sleep-quality-a-text", "rare-darsana-2/lib-sgng-18209-effect-of-trataka-on-selected-physiological-and-cogniti-text", "rare-darsana-2/lib-sgng-18211-effects-of-selected-yoga-asanas-plyometric-training-and-text", "rare-darsana-2/lib-sgng-18217-effect-of-selected-asanas-and-yoga-nidra-in-terms-of-ad-text", "rare-darsana-2/lib-sgng-18232-effect-of-om-chanting-and-bhramari-pranayama-variations-text", "rare-darsana-2/lib-sgng-18234-effect-of-yoga-intervention-on-psychological-well-being-text", "rare-darsana-2/lib-sgng-18241-effect-of-anuloma-viloma-and-bhramari-pranayama-on-prim-text", "rare-darsana-2/lib-sgng-18244-effectiveness-of-laughter-yoga-in-terms-of-selected-psy-text", "rare-darsana-2/lib-sgng-18245-effect-of-yoga-nidra-and-msrt-on-social-media-addiction-text", "rare-darsana-2/lib-sgng-18248-effectiveness-of-yoga-intervention-on-menstrual-pain-me-text", "rare-darsana-2/lib-sgng-18249-effectiveness-of-yogic-intervention-in-terms-of-psychol-text", "rare-darsana-2/lib-sgng-18251-effectiveness-of-yogic-practices-on-occupational-stress-text", "rare-darsana-2/lib-sgng-18267-effectiveness-of-power-yoga-on-physical-physiological-a-text", "rare-darsana-2/lib-sgng-18272-effect-of-anapanasati-and-yoga-nidra-on-psychological-v-text", "rare-darsana-2/lib-sgng-18274-comparative-study-of-effectiveness-of-yoga-nidra-in-ter-text", "rare-darsana-2/lib-sgng-18275-effect-of-yogic-practices-on-physiological-and-biochemi-text", "rare-darsana-2/lib-sgng-18276-effectiveness-of-yogic-intervention-on-the-physiologica-text", "rare-darsana-2/lib-sgng-18277-effectiveness-of-yogic-intervention-on-health-related-v-text", "rare-darsana-2/lib-sgng-18298-effect-of-selected-yogic-practices-on-triguna-and-psych-text", "rare-darsana-2/lib-sgng-18315-effects-of-selected-yoga-asanas-plyometric-training-and-text", "rare-darsana-2/lib-sgng-18357-effectiveness-of-yogic-practices-on-physical-physiologi-text", "rare-darsana-2/lib-sgng-18395-a-comparative-study-on-the-effects-of-core-training-and-text", "rare-darsana-2/lib-sgng-19127-effect-of-integrated-yoga-siddha-module-in-the-manageme-text", "rare-darsana-2/lib-sgng-19136-effect-of-yoga-therapy-on-psychological-variables-among-text", "rare-darsana-2/lib-sgng-19463-effect-of-yoga-module-on-disruptive-behavior-disorder-o-text", "rare-darsana-2/lib-sgng-19538-comparative-effect-of-physio-yogic-pelvic-floor-exercis-text", "rare-darsana-2/lib-sgng-19576-effects-of-structured-exercises-and-yoga-during-follicu-text", "rare-darsana-2/lib-sgng-19811-a-study-of-yoga-practices-on-selected-physiological-and-text", "rare-darsana-2/lib-sgng-20470-effect-of-yoga-on-gut-microbiota-modulated-metabolism-i-text", "rare-darsana-2/lib-sgng-20557-assessment-of-the-effect-of-yoga-practice-and-control-o-text", "rare-darsana-2/lib-sgng-21086-salutogenic-approach-of-yoga-therapy-for-individuals-of-text", "rare-darsana-2/lib-sgng-9102-study-of-the-effect-of-surat-shabd-yoga-meditation-on-ps-text", "rare-darsana-2/lib-swami-vivekananda-on-sivaji-by-mc-nanjunda-rao-1916-vedanta-kesari-text", "rare-darsana-2/lib-sgng-18246-conceptualisation-and-development-of-chakra-dhyana-and-text", "rare-darsana-2/lib-sgng-18250-effect-of-yogic-practices-on-emotional-variables-among-text", "rare-darsana-2/lib-sgng-18293-effect-of-yoga-intervention-on-muscle-activity-plantar-text", "rare-darsana-2/lib-sgng-18358-effect-of-yogic-intervention-on-selected-psychological-text", "rare-darsana-2/lib-sgng-21070-a-critical-study-of-universal-religion-baha-u-llah-and-text", "rare-darsana-2/lib-sgng-10965-purnavada-a-new-vedanta-school-a-detailed-study-text", "rare-darsana-2/lib-newlightuponindianphilosophyorswedenborgandsaivasiddhanta-text", "rare-darsana-2/lib-a-classical-dictionary-of-hindu-mythology-and-religion-text", "rare-darsana-2/lib-history-of-indian-philosophy-mysticism-in-maharashtra-text", "rare-darsana-2/lib-0038-prabuddha-bharata-004-1899-september-mayavati-text", "rare-darsana-2/lib-0074-prabuddha-bharata-007-1902-september-mayavati-text", "rare-darsana-2/lib-0086-prabuddha-bharata-008-1903-september-mayavati-text", "rare-darsana-2/lib-0098-prabuddha-bharata-009-1904-september-mayavati-text", "rare-darsana-2/lib-0089-prabuddha-bharata-008-1903-december-mayavati-text", "rare-darsana-2/lib-0055-prabuddha-bharata-006-1901-february-mayavati-text", "rare-darsana-2/lib-0067-prabuddha-bharata-007-1902-february-mayavati-text", "rare-darsana-2/lib-0088-prabuddha-bharata-008-1903-movember-mayavati-text", "rare-darsana-2/lib-0043-prabuddha-bharata-005-1900-february-mayavati-text", "rare-darsana-2/lib-0064-prabuddha-bharata-006-1901-november-mayavati-text", "rare-darsana-2/lib-0079-prabuddha-bharata-008-1903-february-mayavati-text", "rare-darsana-2/lib-0087-prabuddha-bharata-008-1903-october-mayavati-text", "rare-darsana-2/lib-0026-prabuddha-bharata-003-1898-september-almora-text", "rare-darsana-2/lib-history-of-indian-philosophy-the-creative-period-text", "rare-darsana-2/lib-0097-prabuddha-bharata-009-1904-august-mayavati-text", "rare-darsana-2/lib-0104-prabuddha-bharata-010-1905-march-mayavati-text", "rare-darsana-2/lib-0105-prabuddha-bharata-010-1905-april-mayavati-text", "rare-darsana-2/lib-0035-prabuddha-bharata-004-1899-june-mayavati-text", "rare-darsana-2/lib-0036-prabuddha-bharata-004-1899-july-mayavati-text", "rare-darsana-2/lib-0071-prabuddha-bharata-007-1902-june-mayavati-text", "rare-darsana-2/lib-0072-prabuddha-bharata-007-1902-july-mayavati-text", "rare-darsana-2/lib-0083-prabuddha-bharata-008-1903-june-mayavati-text", "rare-darsana-2/lib-0095-prabuddha-bharata-009-1904-june-mayavati-text", "rare-darsana-2/lib-0108-prabuddha-bharata-010-1905-july-mayavati-text", "rare-darsana-2/lib-0034-prabuddha-bharata-004-1899-may-mayavati-text", "rare-darsana-2/lib-indian-idealism-by-surendranath-dasgupta-text", "rare-darsana-2/lib-avasthatraya-unique-method-of-vedanta-text", "rare-darsana-2/lib-the-philosophy-of-sri-jiva-goswami-text", "rare-darsana-2/lib-mlbd-nyayatheoryofkno0000sati-text", "rare-darsana-2/lib-prophetsofnewind0000roll-p5r3-text", "rare-darsana-2/lib-introductiontoyo0000unse-i7a3-text", "rare-darsana-2/lib-acc-no-39713-bhakti-yoga-1927-text", "rare-darsana-2/lib-india-history-resource-112070-text", "rare-darsana-2/lib-india-history-resource-77139-text", "rare-darsana-2/lib-thevedantaoftheyogavasistha-text", "rare-darsana-2/lib-religionoftwenti00abherich-text", "rare-darsana-2/lib-thesaenkhyaaphor00kapiuoft-text", "rare-darsana-2/lib-thesarvadarsanas00madhuoft-text", "rare-darsana-2/lib-vedaantaphilosop00viveuoft-text", "rare-darsana-2/lib-yogasastrayogasu00patauoft-text", "rare-darsana-2/lib-yogavasishtalagh00aiyeuoft-text", "rare-darsana-2/lib-analytic-mapping-synthesis-text", "rare-darsana-2/lib-hathayogaortheyo00ramauoft-text", "rare-darsana-2/lib-philosophyofveda00senprich-text", "rare-darsana-2/lib-scienceofbreathc00ramaiala-text", "rare-darsana-2/lib-yogaphilosophyle00viverich-text", "rare-darsana-2/lib-yogaaphorismspa00judggoog-text", "rare-darsana-2/lib-atreatiseonyoga00paulgoog-text", "rare-darsana-2/lib-atreatiseonyoga01paulgoog-text", "rare-darsana-2/lib-brahmaknowledge00barngoog-text", "rare-darsana-2/lib-buildingkosmosa02besagoog-text", "rare-darsana-2/lib-emersonandvedan00paragoog-text", "rare-darsana-2/lib-hindphilosophys00davigoog-text", "rare-darsana-2/lib-hinduphilosophy00bosegoog-text", "rare-darsana-2/lib-hinduphilosophy00davigoog-text", "rare-darsana-2/lib-howtobeayogived00abhegoog-text", "rare-darsana-2/lib-robertbrowninga00devagoog-text", "rare-darsana-2/lib-universalityved00prakgoog-text", "rare-darsana-2/lib-hathayogawithnu00ramagoog-text", "rare-darsana-2/lib-higherpsychical00carrgoog-text", "rare-darsana-2/lib-srimadbhagavadg00swamgoog-text", "rare-darsana-2/lib-vedantaphilosop00vivegoog-text", "rare-darsana-2/lib-atreatiseonyoga02paulgoog-text", "rare-darsana-2/lib-in-ernet-dli-2015-459763-text", "rare-darsana-2/lib-thoughtsglimpses0000ghos-text", "rare-darsana-2/lib-vedntaphilosop00viverich-text", "rare-darsana-2/lib-vedntasutrastr03badauoft-text", "rare-darsana-2/lib-in-ernet-dli-2015-503375-text", "rare-darsana-2/lib-in-ernet-dli-2015-503617-text", "rare-darsana-2/lib-in-ernet-dli-2015-501793-text", "rare-darsana-2/lib-in-ernet-dli-2015-503616-text", "rare-darsana-2/lib-in-ernet-dli-2015-530305-text", "rare-darsana-2/lib-amanualhindupan01yoggoog-text", "rare-darsana-2/lib-aniruddhascomme00vedgoog-text", "rare-darsana-2/lib-aserieslessonsi00yoggoog-text", "rare-darsana-2/lib-hinduismancient00lalgoog-text", "rare-darsana-2/lib-in-ernet-dli-2015-530277-text", "rare-darsana-2/lib-in-ernet-dli-2015-203946-text", "rare-darsana-2/lib-in-ernet-dli-2015-195912-text", "rare-darsana-2/lib-in-ernet-dli-2015-196013-text", "rare-darsana-2/lib-in-ernet-dli-2015-533260-text", "rare-darsana-2/lib-in-ernet-dli-2015-102408-text", "rare-darsana-2/lib-in-ernet-dli-2015-115892-text", "rare-darsana-2/lib-in-ernet-dli-2015-120552-text", "rare-darsana-2/lib-in-ernet-dli-2015-146972-text", "rare-darsana-2/lib-in-ernet-dli-2015-149274-text", "rare-darsana-2/lib-in-ernet-dli-2015-153975-text", "rare-darsana-2/lib-in-ernet-dli-2015-155272-text", "rare-darsana-2/lib-in-ernet-dli-2015-171976-text", "rare-darsana-2/lib-in-ernet-dli-2015-180481-text", "rare-darsana-2/lib-in-ernet-dli-2015-180605-text", "rare-darsana-2/lib-in-ernet-dli-2015-188705-text", "rare-darsana-2/lib-in-ernet-dli-2015-189086-text", "rare-darsana-2/lib-in-ernet-dli-2015-217423-text", "rare-darsana-2/lib-in-ernet-dli-2015-217521-text", "rare-darsana-2/lib-in-ernet-dli-2015-272370-text", "rare-darsana-2/lib-in-ernet-dli-2015-280011-text", "rare-darsana-2/lib-in-ernet-dli-2015-281291-text", "rare-darsana-2/lib-in-ernet-dli-2015-283845-text", "rare-darsana-2/lib-in-ernet-dli-2015-40626-text", "rare-darsana-2/lib-in-ernet-dli-2015-40628-text", "rare-darsana-2/lib-in-ernet-dli-2015-40630-text", "rare-darsana-2/lib-in-ernet-dli-2015-40649-text", "rare-darsana-2/lib-in-ernet-dli-2015-43512-text", "rare-darsana-2/lib-in-ernet-dli-2015-47075-text", "rare-darsana-2/lib-in-ernet-dli-2015-73594-text", "rare-darsana-2/lib-in-ernet-dli-2015-85040-text", "rare-darsana-2/lib-in-ernet-dli-2015-95632-text", "rare-darsana-2/lib-brahmadarsanamo00chgoog-text", "rare-darsana-2/lib-brahmadarsanamo02chgoog-text", "rare-darsana-2/lib-ekanath-bhaktalilamrita-text", "rare-darsana-2/lib-ramdas-and-the-ramdasis-text", "rare-darsana-2/lib-in-ernet-dli-2015-24699-text", "rare-darsana-2/lib-in-ernet-dli-2015-36111-text", "rare-darsana-2/lib-in-ernet-dli-2015-21804-text", "rare-darsana-2/lib-principlespurpos00para-text", "rare-darsana-2/lib-secretkeyofyogap00wass-text", "rare-darsana-2/lib-vedantainpractic00para-text", "rare-darsana-2/lib-vedantaphilosoph00vive-text", "rare-darsana-2/lib-brahmasutrasbda00cgoog-text", "rare-darsana-2/lib-dli-bengal-10689-11824-text", "rare-darsana-2/lib-dli-bengal-10689-17807-text", "rare-darsana-2/lib-dli-bengal-10689-17956-text", "rare-darsana-2/lib-dli-bengal-10689-14836-text", "rare-darsana-2/lib-myindianreminise00paul-text", "rare-darsana-2/lib-in-ernet-dli-2015-755-text", "rare-darsana-2/lib-in-ernet-dli-2015-982-text", "rare-darsana-2/lib-messageofeast0004unse-text", "rare-darsana-2/lib-messageofeast0005unse-text", "rare-darsana-2/lib-messageofeast0008unse-text", "rare-darsana-2/lib-messageofeast0010unse-text", "rare-darsana-2/lib-messageofeast0013unse-text", "rare-darsana-2/lib-messageofeast0020unse-text", "rare-darsana-2/lib-messageofeast0028unse-text", "rare-darsana-2/lib-messageofeast1415unse-text", "rare-darsana-2/lib-vedntaphilosoph00abhe-text", "rare-darsana-2/lib-voice-of-freedom-1915-text", "rare-darsana-2/lib-dli-bengal-10689-1090-text", "rare-darsana-2/lib-dli-bengal-10689-4234-text", "rare-darsana-2/lib-the-dwaita-philosophy-text", "rare-darsana-2/lib-in-ernet-dli-2015-550-text", "rare-darsana-2/lib-vedntaphilosop00vive-text", "rare-darsana-2/lib-vedntasutrastr02bdar-text", "rare-darsana-2/lib-abeginnersbookofyoga-text", "rare-darsana-2/lib-vedntaphiloso00abhe-text", "rare-darsana-2/lib-lotusfire032178mbp-text", "rare-darsana-2/lib-in-gov-ignca-31575-text", "rare-darsana-2/lib-dli-ministry-14639-text", "rare-darsana-2/lib-vedntastras01bada-text", "rare-darsana-2/lib-vedntastras02bada-text", "rare-darsana-2/lib-in-gov-ignca-8905-text", "rare-darsana-2/lib-in-gov-ignca-8899-text", "rare-darsana-2/lib-dli-ernet-205490-text", "rare-darsana-2/lib-dli-ernet-234019-text", "rare-darsana-2/lib-dli-ernet-236240-text", "rare-darsana-2/lib-dli-ernet-236325-text", "rare-darsana-2/lib-dli-ernet-471588-text", "rare-darsana-2/lib-dli-ernet-471589-text", "rare-darsana-2/lib-scienceofthought-text", "rare-darsana-2/lib-thescienceofself-text", "rare-darsana-2/lib-ashtavakra-gita-text", "rare-darsana-2/lib-theoriginalgita-text", "rare-darsana-2/lib-dli-ernet-6030-text", "rare-darsana-2/lib-dli-ernet-5980-text", "rare-darsana-2/lib-dli-ernet-2851-text", "rare-darsana-2/lib-jstor-3155738-text", "rare-darsana-2/lib-dli-ernet-671-text", "rare-darsana-2/lib-dli-ernet-928-text", "rare-darsana-2/lib-dli-ernet-939-text", "rare-darsana-2/lib-dli-ernet-979-text", "rare-darsana-2/lib-jstor-2940488-text", "rare-darsana-2/lib-ijsa-2025-1-4-text", "rare-darsana-2/lib-mother00ghos-text", "rare-darsana-2/lib-dli-csl-8156-text", "rare-darsana-2/lib-jstor-592337-text", "rare-darsana-2/lib-dli-csl-3697-text", "rare-darsana-2/lib-dli-csl-8324-text", "rare-darsana-2/lib-10248693bsb-text", "rare-darsana-2/lib-ic-2323882-text", "rare-darsana-2/lib-ic-2500046-text", "rare-darsana-2/lib-ic-2537782-text", "rare-darsana-2/lib-ic-2538170-text", "rare-darsana-2/lib-ic-2544642-text", "rare-darsana-2/lib-ic-2544908-text", "rare-darsana-2/lib-ic-2545425-text", "rare-darsana-2/lib-ic-2545963-text", "rare-darsana-2/lib-ic-2547804-text", "rare-darsana-2/lib-ic-2548368-text", "rare-darsana-2/lib-ic-2540343-text", "rare-darsana-2/lib-ic-2544843-text", "rare-darsana-2/lib-ic-2544949-text", "rare-darsana-2/lib-ic-2561404-text", "rare-darsana-2/lib-ic-2311479-text", "rare-darsana-2/lib-ic-2323886-text", "rare-darsana-2/lib-ic-2544067-text", "rare-darsana-2/lib-ic-2723283-text", "rare-darsana-2/lib-ic-2545315-text", "rare-darsana-2/lib-ic-2545952-text", "rare-darsana-2/lib-ic-2546048-text", "rare-darsana-2/lib-ic-2554440-text", "rare-darsana-2/lib-ic-2557579-text", "rare-darsana-2/lib-ic-2561648-text", "rare-darsana-2/lib-ic-2562605-text", "rare-darsana-2/lib-ic-2562708-text", "rare-darsana-2/lib-ic-2567847-text", "rare-darsana-2/lib-ic-2605170-text", "rare-darsana-2/lib-ic-2641226-text", "rare-darsana-2/lib-ic-2643464-text", "rare-darsana-2/lib-ic-2643473-text", "rare-darsana-2/lib-ic-2643581-text", "rare-darsana-2/lib-ic-2650712-text", "rare-darsana-2/lib-ic-2650849-text", "rare-darsana-2/lib-ic-2664809-text", "rare-darsana-2/lib-ic-2666202-text", "rare-darsana-2/lib-ic-2667517-text", "rare-darsana-2/lib-ic-2669194-text", "rare-darsana-2/lib-ic-2672163-text", "rare-darsana-2/lib-ic-2672171-text", "rare-darsana-2/lib-ic-2674593-text", "rare-darsana-2/lib-ic-2675453-text", "rare-darsana-2/lib-ic-2685240-text", "rare-darsana-2/lib-ic-3006715-text", "rare-darsana-2/lib-ic-3010741-text", "rare-darsana-2/lib-ic-3012750-text", "rare-darsana-2/lib-ic-3013651-text", "rare-darsana-2/lib-ic-3014722-text", "rare-darsana-2/lib-ic-3018685-text", "rare-darsana-2/lib-ic-3024287-text", "rare-darsana-2/lib-ic-3024440-text", "rare-darsana-2/lib-ic-3031191-text", "rare-darsana-2/lib-ic-3035949-text", "rare-darsana-2/lib-ic-3039120-text", "rare-darsana-2/lib-ic-3040565-text", "rare-darsana-2/lib-ic-3040660-text", "rare-darsana-2/lib-ic-3045305-text", "rare-darsana-2/lib-ic-3046335-text", "rare-darsana-2/lib-ic-3046638-text", "rare-darsana-2/lib-ic-3071455-text", "rare-darsana-2/lib-ic-3071580-text", "rare-darsana-2/lib-ic-3071591-text", "rare-darsana-2/lib-ic-3071604-text", "rare-darsana-2/lib-ic-3071734-text", "rare-darsana-2/lib-ic-3072228-text", "rare-darsana-2/lib-ic-3072311-text", "rare-darsana-2/lib-ic-3072631-text", "rare-darsana-2/lib-ic-3072861-text", "rare-darsana-2/lib-ic-3072886-text", "rare-darsana-2/lib-ic-3074372-text", "rare-darsana-2/lib-ic-3076986-text", "rare-darsana-2/lib-ic-3077043-text", "rare-darsana-2/lib-ic-3077184-text", "rare-darsana-2/lib-ic-3080443-text", "rare-darsana-2/lib-ic-3082341-text", "rare-darsana-2/lib-ic-3090849-text", "rare-darsana-2/lib-b21455946-text", "rare-darsana-2/lib-ic-239562-text", "rare-darsana-2/lib-ic-239605-text", "rare-darsana-2/lib-ic-239654-text", "rare-darsana-2/lib-ic-239690-text", "rare-darsana-2/lib-ic-239772-text", "rare-darsana-2/lib-ic-239816-text", "rare-darsana-2/lib-ic-239839-text", "rare-darsana-2/lib-ic-239849-text", "rare-darsana-2/lib-ic-240005-text", "rare-darsana-2/lib-ic-240116-text", "rare-darsana-2/lib-ic-237213-text", "rare-darsana-2/lib-ic-239177-text", "rare-darsana-2/lib-ic-239677-text", "rare-darsana-2/lib-ic-240768-text", "rare-darsana-2/lib-ic-241294-text", "rare-darsana-2/lib-ic-241606-text", "rare-darsana-2/lib-ic-243160-text", "rare-darsana-2/lib-a-017-r-text", "rare-darsana-2/lib-wg1101-text", "rare-darsana-2/lib-wg210-text", "rare-darsana-2/lib-wg216-text", "rare-darsana-2/lib-wg934-text", "rare-darsana-2/lib-wg935-text", "rare-darsana-2/lib-wg949-text"];                           // the books' folders, longest first
var OTHER_SHELVES = [];                 // the folders of the library's other shelves inside this scope (their own workers)

var SCOPE = self.registration.scope;               // the site root, ending in "/"
var SCOPE_PATH = new URL(SCOPE).pathname;
var PRE = "bjp-";
// a site in a subfolder of its host (https://host/reserve/) names its own caches, so that two sites of one host
// never delete each other's caches when a new edition activates
var TAG = SCOPE_PATH === "/" ? "" : SCOPE_PATH.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9]+/gi, "-") + "-";
var SHELL_CACHE = PRE + TAG + "shell-" + VERSION;
var PAGES_CACHE = PRE + TAG + "pages-" + VERSION;
var STATIC_CACHE = PRE + TAG + "static-" + VERSION;
var OWN_CACHE = new RegExp("^" + PRE + TAG + "(?:shell|pages|static)-");
var EXT_CACHE = PRE + "ext";                         // fonts and MathJax: versioned URLs, kept across deploys
var KEEP_CACHE = PRE + "offline";                    // volumes kept for offline reading
var MAX_PAGES = 160, MAX_STATIC = 400, MAX_EXT = 160;
var SLOW_MS = 3500;                                  // after this, a cached page is shown while the network catches up
var STATIC_RE = /\.(css|js|mjs|json|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|webmanifest|xml|txt)$/i;
var MATHJAX = "https://cdn.jsdelivr.net/npm/mathjax@";
var REMOTE_KEPT = "pk-remote-kept";                  // linked books kept for offline reading (written by assets/remote.js)
var REMOTE_CACHE = "pk-remote-recent", MAX_REMOTE = 80;   // the chapters of linked books read lately
var REMOTE_API = /^https:\/\/(?:[a-z-]+\.(?:wikibooks|wikisource)\.org\/w\/api\.php\?|raw\.githubusercontent\.com\/standardebooks\/[^?#]+\.xhtml$)/;
var REMOTE_IMG = /^https:\/\/(?:(?:upload|thumb)\.wikimedia\.org\/|raw\.githubusercontent\.com\/standardebooks\/[^?#]+\.(?:png|jpe?g|gif|svg|webp)$)/;

/* ------------------------------------------------------------------ install and activate */
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(SHELL_CACHE).then(function (cache) {
    return Promise.all(SHELL.map(function (p) {
      var url = SCOPE + p;
      return fetch(new Request(url, { cache: "reload", credentials: "same-origin" })).then(function (res) {
        if (!res.ok) throw new Error("precache " + p + ": " + res.status);
        return cache.put(url, res);
      });
    }));
  }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return OWN_CACHE.test(k) && k.slice(-VERSION.length - 1) !== "-" + VERSION;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("message", function (event) {
  var d = event.data || {};
  if (d.type === "skip-waiting") self.skipWaiting();
  else if (d.type === "version" && event.source) event.source.postMessage({ type: "version", version: VERSION });
});

/* ------------------------------------------------------------------ helpers */
function matchIn(req, names, opts) {
  var i = 0;
  function next() {
    if (i >= names.length) return Promise.resolve(undefined);
    var name = names[i++];
    return caches.open(name).then(function (c) { return c.match(req, opts); }).then(function (r) { return r || next(); });
  }
  return next();
}

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (keys) {
      var extra = keys.length - max, ps = [];
      for (var i = 0; i < extra; i++) ps.push(c.delete(keys[i]));
      return Promise.all(ps);
    });
  });
}

function usable(res) { return res && (res.ok || res.type === "opaque"); }

/* the address under which a page is cached: no query, "…/" stored as "…/index.html" */
function pageKey(url) {
  var p = url.pathname;
  if (p.charAt(p.length - 1) === "/") p += "index.html";
  return url.origin + p;
}

function isPage(rel) {
  return rel === "" || /\/$/.test(rel) || /\.html$/i.test(rel);
}

/* ------------------------------------------------------------------ strategies */
function pageResponse(event, req, url) {
  var key = pageKey(url);
  return caches.open(PAGES_CACHE).then(function (c) { return c.match(key, { ignoreSearch: true }); }).then(function (hit) {
    return hit || pageFromNetwork(event, req, url, key);
  }, function () { return pageFromNetwork(event, req, url, key); });
}

function pageFromNetwork(event, req, url, key) {
  var cached = function () { return matchIn(key, [PAGES_CACHE, KEEP_CACHE, SHELL_CACHE], { ignoreSearch: true }); };
  var net = fetch(req);
  // the copy is stored in the background (the event is kept alive until it is written)
  event.waitUntil(net.then(function (res) {
    if (!(res && res.ok && res.type === "basic" && !res.redirected)) return null;
    var a = res.clone(), b = res.clone();
    return Promise.all([
      caches.open(PAGES_CACHE).then(function (c) { return c.put(key, a); }).then(function () { return trim(PAGES_CACHE, MAX_PAGES); }),
      // a page of a kept volume is refreshed in place
      caches.open(KEEP_CACHE).then(function (c) { return c.match(key).then(function (old) { return old ? c.put(key, b) : null; }); })
    ]);
  }).catch(function () { /* offline or storage full */ }));
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done) { done = true; resolve(r); } }
    var timer = setTimeout(function () {
      cached().then(function (r) { if (r) finish(r); });
    }, SLOW_MS);
    net.then(function (res) { clearTimeout(timer); finish(res); }, function () {
      clearTimeout(timer);
      cached().then(function (r) { finish(r || fallback(req, url)); });
    });
  });
}

/* not cached and no network: a full page load goes to the offline page; a page fetched by script fails,
   so that the theme falls back to a full page load (which then lands on the offline page) */
function fallback(req, url) {
  if (req.mode === "navigate") {
    var rel = url.pathname.indexOf(SCOPE_PATH) === 0 ? url.pathname.slice(SCOPE_PATH.length) : "";
    return Response.redirect(SCOPE + "offline.html" + (rel ? "?from=" + encodeURIComponent(rel) : ""), 302);
  }
  return Response.error();
}

function cacheFirst(event, req, store, max) {
  // the site's own style sheets and scripts are linked as assets/x.css?v=<content mark>: the copy of this edition is
  // kept under the plain name (the caches are those of this edition only)
  var own = new URL(req.url).origin === self.location.origin;
  return matchIn(req, [SHELL_CACHE, STATIC_CACHE, KEEP_CACHE, EXT_CACHE], own ? { ignoreSearch: true } : undefined).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (usable(res)) {
        var copy = res.clone();
        event.waitUntil(caches.open(store).then(function (c) { return c.put(req, copy); })
          .then(function () { return trim(store, max); }).catch(function () { /* ignore */ }));
      }
      return res;
    });
  });
}

function networkFirst(event, req, store) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      event.waitUntil(caches.open(store).then(function (c) { return c.put(req, copy); }).catch(function () { /* ignore */ }));
    }
    return res;
  }, function () {
    return matchIn(req, [store, SHELL_CACHE, STATIC_CACHE], { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
  });
}

function staleWhileRevalidate(event, req, store) {
  var net = fetch(req);
  event.waitUntil(net.then(function (res) {
    if (!usable(res)) return null;
    return caches.open(store).then(function (c) { return c.put(req, res.clone()); });
  }).catch(function () { /* offline: a cached copy is used */ }));
  return caches.open(store).then(function (c) { return c.match(req); }).then(function (hit) {
    return hit || net.then(function (res) { return res.clone(); }, function () { return Response.error(); });
  });
}

/* the search index for the page that asks for it: its book's, or the titles of the library */
function searchIndex(event, req) {
  var page = "";
  try {
    var ref = new URL(req.referrer);
    if (ref.origin === self.location.origin && ref.pathname.indexOf(SCOPE_PATH) === 0) page = ref.pathname.slice(SCOPE_PATH.length);
  } catch (e) { page = ""; }
  var book = null;
  for (var i = 0; i < BOOKS.length; i++) {
    if (page.indexOf(BOOKS[i] + "/") === 0) { book = BOOKS[i]; break; }
  }
  var url = SCOPE + (book ? book + "/search.json" : "search/titles.json");
  return cacheFirst(event, new Request(url, { credentials: "same-origin" }), STATIC_CACHE, MAX_STATIC);
}

/* a video of a kept volume: players ask for byte ranges, which a cached whole file must answer with 206 */
var MEDIA_RE = /\.(mp4|m4v|webm|ogv)$/i;
function mediaResponse(event, req) {
  var range = req.headers.get("range");
  return matchIn(req.url, [KEEP_CACHE, STATIC_CACHE], { ignoreSearch: true }).then(function (hit) {
    if (!hit) return fetch(req);
    if (!range) return hit;
    return hit.arrayBuffer().then(function (buf) {
      var m = /bytes=(\d*)-(\d*)/.exec(range), size = buf.byteLength;
      var start = m && m[1] !== "" ? parseInt(m[1], 10) : 0;
      var end = m && m[2] !== "" ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
      if (m && m[1] === "" && m[2] !== "") { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
      if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
      return new Response(buf.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers: {
        "Content-Type": hit.headers.get("Content-Type") || "video/mp4",
        "Content-Range": "bytes " + start + "-" + end + "/" + size,
        "Content-Length": String(end - start + 1)
      } });
    });
  }, function () { return fetch(req); });
}

/* the text of a chapter of a linked book: from the source when it answers in time, else the copy on this device */
function remoteText(event, req) {
  var cached = function () { return matchIn(req.url, [REMOTE_KEPT, REMOTE_CACHE], { ignoreVary: true }); };
  var net = fetch(req);
  event.waitUntil(net.then(function (res) {
    if (!(res && res.ok && res.type !== "opaque")) return null;
    var copy = res.clone();
    return caches.open(REMOTE_CACHE).then(function (c) { return c.put(req.url, copy); }).then(function () { return trim(REMOTE_CACHE, MAX_REMOTE); });
  }).catch(function () { /* offline or storage full */ }));
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done) { done = true; resolve(r); } }
    var timer = setTimeout(function () { cached().then(function (r) { if (r) finish(r); }); }, SLOW_MS);
    net.then(function (res) { clearTimeout(timer); finish(res); }, function () {
      clearTimeout(timer);
      cached().then(function (r) { finish(r || Response.error()); });
    });
  });
}

function remoteImage(event, req) {
  return matchIn(req.url, [REMOTE_KEPT], { ignoreVary: true }).then(function (hit) { return hit || fetch(req); }, function () { return fetch(req); });
}

/* ------------------------------------------------------------------ routing */
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  // "Keep for offline reading" (assets/app.js) stores its own copies: pass its requests straight through
  if (req.headers.get("X-BJP-Keep")) return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;
    for (var s = 0; s < OTHER_SHELVES.length; s++) if (url.pathname.indexOf(OTHER_SHELVES[s]) === 0) return;
    var rel = url.pathname.slice(SCOPE_PATH.length);
    if (rel === "sw.js" || rel.indexOf("livereload") === 0) return;
    if (isPage(rel)) { event.respondWith(pageResponse(event, req, url)); return; }
    if (rel === "search/search_index.json") { event.respondWith(searchIndex(event, req)); return; }
    if (rel.indexOf("search/") === 0) { event.respondWith(cacheFirst(event, req, STATIC_CACHE, MAX_STATIC)); return; }
    if (rel === "library.json" || rel === "sitemap.xml" || rel === "manifest.webmanifest") {
      event.respondWith(networkFirst(event, req, STATIC_CACHE));
      return;
    }
    if (MEDIA_RE.test(rel)) { event.respondWith(mediaResponse(event, req)); return; }
    if (STATIC_RE.test(rel)) event.respondWith(cacheFirst(event, req, STATIC_CACHE, MAX_STATIC));
    return;
  }
  if (REMOTE_API.test(req.url)) { event.respondWith(remoteText(event, req)); return; }
  if (REMOTE_IMG.test(req.url)) { event.respondWith(remoteImage(event, req)); return; }
  if (url.hostname === "fonts.googleapis.com") event.respondWith(staleWhileRevalidate(event, req, EXT_CACHE));
  else if (url.hostname === "fonts.gstatic.com" || req.url.indexOf(MATHJAX) === 0) event.respondWith(cacheFirst(event, req, EXT_CACHE, MAX_EXT));
});
