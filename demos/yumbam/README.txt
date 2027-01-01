YumBam Public Employer Sandbox
================================
This is a newly authored standalone synthetic demonstration, not the approved private YumBam runtime and not a live user service. Open index.html via a static file server or the intended static portfolio host. All paths are relative. No build, API keys, backend, sign-in, network API or real information is required. JavaScript is needed for interaction.

Try:
- Photo-first Home and Explore, category/cuisine/time/difficulty filters, details, sample creator pages, like/save/follow, fictional discussion, local review flags/hide/unhide and sample links.
- Serving amount adjustments, preparation/step checks, demo timer and simulated completion. These never debit stock.
- Create a local sample recipe with real reference photograph selection, bounded title/ingredient/step inputs. No upload or public publication.
- Enter custom ingredient names, units and amounts directly in My Pantry and Shopping. Independently add custom ingredient options when creating a recipe; adding an option does not change stocks or shopping. Matching and quantity adjustment recognize the same local ingredient. Reset clears custom names.
- My Pantry quantities, known inventory shortages, ranked partial sample matches, shopping list checks/edits. Shopping does not represent purchases or automatically add stock.
- Preset sample profile name/bio/avatar choices, computed fictional creator insights, optional unshipped ordinary taste prototype.
- Reset demo to clear temporary in-tab state and request clearing the shopping list saved on this device. Reload clears other in-tab state, but shopping data may persist.

All four food images are real, licensed reference photographs; credits and license details are in ASSET-CREDITS.txt. They may show garnishes and serving accompaniments not specified in example recipes, and do not determine ingredients or allergy status. No private fixture photographs or source files are included. Example recipes and instructions are fictional, not kitchen-tested and not dietary/medical or culinary guidance. Generic ingredient information is limited to listed fictional names; no health intake or suitability claim.

The sandbox is separate from the actual private product. No real user accounts, uploads, notifications/messages, purchases, marketplace, moderation, cloud database, automatic cooking stock debit or shopping transfer. The private project status is completed demo; updates/tests pending. No production readiness, physical-device or security-certification claim.


Ingredient search: 820 offline catalog entries and 127 search aliases, grouped by culinary category, with up to 8 live suggestions. Type a name, partial word, group (such as meat or spice), or alias; select an explicit matching item and unit. Arrow keys, Enter, Escape, click and touch are supported; unmatched names can use the existing custom entry form. No automatic alias matching, conversions, health/allergy inference or transfers. The culinary catalog is broad but not exhaustive; custom ingredients remain local, fictional examples.

Offline shopping: on the first connected visit open Shopping and wait until Offline access prepared is displayed. The service worker caches only this standalone demo shell and exact first-party files within /demos/yumbam/. Shopping rows (canonical ingredient IDs or referenced custom name/unit, quantity and checked state) may be saved in browser storage, on this device only; no account sync. Other sample actions do not persist. Browser storage can be denied/evicted; the status reports whether an edit was saved. Use Reset demo to clear saved shopping data. Where available, a browser lock protects same-origin concurrent writes, and stale lists are checked before saving; unsupported browser lock means simultaneous writes are not guaranteed. Never enter personal details.
