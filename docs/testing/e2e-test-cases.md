# Automated Test Catalog (plain language)

This page lists **every automated end-to-end (E2E) test** for AutoWRX and explains,
in everyday words, what each one checks. No technical background needed.

- **What is an E2E test?** A robot opens the website in a real browser, clicks
  around like a human, and checks that the right thing appears on screen.
- **How many are there?** 210 tests in 32 groups.
- **How do I run them?** One command (`yarn test` inside the `.agents` folder).
  The system prepares everything by itself: it starts the website and its
  backend if they are not running, signs in as the test administrator, and
  switches on the settings the tests need.
- **Does it mess up my data?** The tests create their own demo items (names
  start with `E2E_` or similar) and clean up after themselves. A manual "test
  instance" should be used, not a production server — the tests change
  settings and add/remove content.

---

## 1. Signing in and signing out

| Test case | What it checks |
|---|---|
| Homepage loads and shows Sign In button | Opening the website shows the home page with a Sign In button. |
| Login modal opens on Sign In click | Clicking Sign In opens the login window. |
| Admin can login successfully | Entering the right email and password signs the user in. |
| Wrong password shows error | A wrong password shows a clear error message instead of signing in. |
| Admin can logout | Signing out returns the user to the signed-out state. |

## 2. Admin panel and permissions

| Test case | What it checks |
|---|---|
| Admin panel is accessible | The admin area opens for an administrator. |
| Site config page loads | The settings page opens for an administrator once permissions resolve, without a denial flash. |
| Non-admin cannot load site management | A signed-in non-admin sees "Access denied" on the site config page, with no settings content, admin requests or Forbidden toast. |
| Guest cannot load site management | A signed-out visitor sees "Access denied" on the site config page, with no settings content, admin requests or Forbidden toast. |
| User management page loads | The user list page opens. |
| Manage users via /manage-users route | The user management screen also opens from its direct link. |
| Plugins page loads | The plugin management page opens. |
| Non-admin cannot access admin routes | A normal user is kept out of admin-only areas. |
| /admin/templates page loads | The model templates admin page opens. |
| /admin/dashboard-templates page loads | The dashboard templates admin page opens. |
| /manage-features page loads | The feature management page opens. |
| Create new user — fill form and cancel | Starting "create user" and pressing cancel adds nobody. |
| Assign user to feature via UI | An administrator can give a user a feature licence, and it stays after refreshing. |
| Legacy keys hidden in auth settings | Old/retired auth settings no longer appear, current ones do. |
| Legacy keys hidden in model/prototype settings | Same check for the model & prototype category. |
| Legacy keys hidden in genai settings | Same check for the Generative AI category. |
| Restore default reverts modified public config | Pressing "restore default" on a changed setting puts the original value back. |
| Restore default cancel keeps modified value | Cancelling the restore leaves your changed value in place. |

## 3. Vehicle models — create, view, change, delete

| Test case | What it checks |
|---|---|
| Open model list page | The Vehicle Models page opens. |
| Open "Create New Model" dialog | The create-model window opens. |
| Create a new vehicle model | A new model is actually created and appears. |
| Model detail page loads | Clicking a model opens its detail page. |
| Model detail shows library tab | The model page shows its prototype library tab. |
| Edit model name inline | Renaming the model on the spot works. |
| Delete model with confirmation | Deleting asks for confirmation, then removes the model. |
| Logged-out user can search public models | A visitor who is not signed in can search and find public models. |

## 4. Home page — model list

| Test case | What it checks |
|---|---|
| Guest sees only public released models | Visitors only ever see models that are public and released. |
| Admin sees category tabs and model actions | Signed-in users get the tabs (All / My Models / …) and the buttons. |
| My Models category shows owned private model | "My Models" lists your own models, even private ones. |
| Public category shows only public released models | The Public tab filters correctly. |
| Sort by Newest | The newest model card is listed first. |
| Sort by Oldest | The oldest model card is listed first. |
| Sort by Name A-Z | Model cards are ordered alphabetically. |
| Sort by Name Z-A | Model cards are ordered in reverse alphabetical order. |
| Sort by Last viewed | Recently opened models come first. |
| Sort by First viewed | Never-opened or oldest-opened models come first. |
| Rename model via home context menu | The card's right-click menu renames the model. |
| Deleting a model refreshes the sibling prototype list | After a model is deleted, the lists around it update immediately. |
| My Contributions shows model for contributor | If you were invited to help on a model, it appears under My Contributions. |
| Contributed model is hidden from My Models tab | A model you contribute to does not count as "your" model. |
| Contributed private model is hidden from Public tab | Private shared models do not leak into the Public tab. |
| Contributor can open new prototype from home card | A contributor can start a prototype from the shared model's card. |
| Reader sees contributed model but edit menu is disabled | Read-only helpers can see the model but cannot edit it. |

## 5. Model visibility rules (who may do what)

| Test case | What it checks |
|---|---|
| Non-owner can create prototype on editable model | On a model marked "editable", other users may create prototypes. |
| Non-owner cannot create on public released model | Plain public models stay read-only for others. |
| Guest can view editable model but cannot create | Visitors can look at editable models but not create anything. |
| Guest home shows editable and public released models | Visitors see both editable and public models on the home page. |
| Non-owner can edit prototype they created | Your own prototype stays editable by you, even on someone else's model. |
| New-prototype picker lists editable model | Editable models appear in the "new prototype" chooser. |
| Template keeps editable and is_default together | Model templates remember the "editable" flag correctly. |
| Model inherits template editable visibility | A model created from a template keeps the template's visibility. |

## 6. Model customization menu (admin menu on model pages)

| Test case | What it checks |
|---|---|
| Setup: create model and prototype owned by admin | Prepares the demo data used by the checks below. |
| Flag on — model page menu lists admin entries | With the customization switch on, the model menu shows the extra admin items. |
| Flag on — prototype page menu lists items | With the switch on, the prototype menu shows layout/template entries. |
| Flag on — prototype page menu shows items | Same for the prototype page menu. |
| Flag off — model page menu hidden even for admin | With the switch off, the model menu disappears for everyone. |
| Flag off — prototype page menu hidden even for admin | With the switch off, the prototype menu disappears for everyone. |
| Save Model as Template opens dialog | The "save as template" entry really opens the template window. |
| Admin sees menu on a model they do not own | Administrators always see the menu, even on other people's models. |
| Non-admin owner sees items but not Save Prototype as Template | Normal owners get a reduced menu. |
| Flag off hides menu for non-admin owner too | The off switch wins for everyone. |

## 7. Model deletion / recreation and prototype renaming

| Test case | What it checks |
|---|---|
| Deleted model can be recreated with the same name | Deleting a model frees its name — no false "name already exists". |
| Prototype rename updates header and card immediately | Renaming a prototype updates the page and the card straight away, without reloading. |
| Duplicate model name is flagged when creating a model (#235, #268) | Typing an existing model's name shows "A model with this name already exists"; a unique name clears it and nothing is left over after creating. |
| Create-model button only enabled for a valid name (#234) | The create button stays disabled for an empty or duplicate name and turns on for a new one. |
| Duplicate-name error sits under the name box (#296) | The error message appears directly below the name field. |
| Renaming a model to an existing name is refused (#236) | The rename is rejected and both models keep their names after reloading. |
| Duplicate prototype name offers a free name (#55) | Reusing a prototype name suggests `<name>_1`; clicking it fills the field and the prototype is created. |

## 8. Home page — prototype list

| Test case | What it checks |
|---|---|
| Guest sees public released prototypes only | Visitors only see released, public prototypes of public models. |
| Admin sees category tabs | Signed-in users get All / My Prototypes tabs. |
| My Prototypes shows only owned prototypes | The tab filters to your own work. |
| All remains available when My Prototypes is empty | Having no own prototypes doesn't break the tabs. |
| Category tabs are disabled when All is empty | With no prototypes at all, the tabs grey out sensibly. |
| Sort by Newest | The newest prototype card is listed first. |
| Sort by Oldest | The oldest prototype card is listed first. |
| Sort by Name A-Z | Prototype cards are ordered alphabetically. |
| Sort by Name Z-A | Prototype cards are ordered in reverse alphabetical order. |
| Sort by Last Viewed | Recently opened prototypes come first. |
| Sort by First Viewed | Never-opened or oldest-opened prototypes come first. |
| Clicking prototype card navigates to detail | Cards open the prototype's detail page. |

## 9. Home page sections and popular prototypes

| Test case | What it checks |
|---|---|
| Popular prototype appears when model is public and released | The "popular" section shows eligible prototypes. |
| Popular prototype hidden when model is private | Private work never shows up as popular. |
| Popular prototype hidden when state is Developing | Work in progress stays out of the popular section. |
| Popular prototypes section is visible | The home section renders. |
| Recent prototypes section is visible | The "recent" section renders. |
| Home page full layout check (logged in) | The whole home page draws without errors for signed-in users. |
| Feature list section renders configured links | Home page link cards configured by admins work, including opening external links in a new tab. |

## 10. Card images that fail to load

| Test case | What it checks |
|---|---|
| Model card falls back to default image | If a model's picture is broken, the default picture is shown instead. |
| Prototype card falls back to default image | Same for prototype cards. |

## 11. Import and export

| Test case | What it checks |
|---|---|
| Export and import model round-trip | Downloading a model as a file and importing it again produces a working copy. |
| ZIP round-trip keeps custom VSS elements | Custom signal types, metadata, empty children and sibling order survive model export and import. |
| Export and import prototype round-trip | Same for prototypes via the library page. |

## 12. Prototypes — create, view, change, delete

| Test case | What it checks |
|---|---|
| Go to new prototype page | The new-prototype page opens. |
| New-prototype UI saves the configured default image_file | Creating a prototype saves the configured default image URL on the new prototype. |
| Site Config UI save invalidates cached default image without a reload | Changing the default image in Model & Prototype settings takes effect on the next prototype immediately, without refreshing the app. |
| Create prototype from model library | Creating a prototype from a model works. |
| Prototype library shows created prototype | New prototypes appear in the library list. |
| Prototype detail page loads | The prototype page opens. |
| Rename a prototype via API | Renaming works and is reflected. |
| Delete a prototype via API | Deleting removes it from the list. |
| Library search/filter input visible | The library has a working search box. |
| Library sorts by name A-Z and Z-A | Library sorting works both directions. |
| Change prototype status to Released via UI | Switching a prototype to "Released" works from the screen. |
| Prototype feedback tab loads | The feedback tab opens. |
| Share button visible on prototype detail | The share button is where it should be. |
| Admin can delete another user's prototype via context menu | Administrators can remove other people's prototypes from the card menu. |

## 13. Prototype copy

| Test case | What it checks |
|---|---|
| Copy offered in card context menu | The card menu offers "Copy Prototype". |
| Copy button in detail header starts same flow | The header Copy button behaves the same way. |
| Copying carries content, drops dashboard template | A copy keeps the prototype's content but not the dashboard template binding. |
| Failed content copy still lands on the new prototype | Even when copying content fails, the user ends up on the new prototype. |

## 14. Prototype tabs and pages

| Test case | What it checks |
|---|---|
| Overview tab loads cleanly | The Overview tab opens with no broken layout. |
| SDV Code tab loads cleanly | The SDV Code tab opens with an editor present. |
| Dashboard tab loads cleanly | The Dashboard tab opens with no broken layout. |
| Customer Journey tab loads cleanly | The Customer Journey tab opens with no broken layout. |
| Navigate through all tabs sequentially | Walking through every tab in order works. |
| Tabs are all visible in the tab bar | The tab bar shows Overview, SDV Code, Dashboard and Customer Journey. |

## 15. Prototype dashboard and widgets

| Test case | What it checks |
|---|---|
| Add built-in Terminal widget and save | A widget can be added to the dashboard and the change saved. |
| Applying a dashboard template delivers new options to the widget | Putting a template on the dashboard updates the widgets in it. |
| Re-rendering without a config change does not reset the widget | Unrelated updates don't disturb working widgets. |

## 16. Running prototypes (runtime)

| Test case | What it checks |
|---|---|
| Run prototype code and show output in runtime terminal | Pressing play actually runs the code and shows the result. |
| Runtime panel plugin replaces the built-in panel | A plugin can take over the runtime panel and still moves live values. |
| Built-in panel stays when no runtime plugin is configured | Without a plugin, the normal panel is used. |
| Unknown signals block staging and card deployment (tab and button actions) | `Vehicle.Engine.UnknownSignal` disables staging/Deploy with a tooltip and blocks direct staging URLs and the card deploy dialog. Valid multi-file code, known branches and wishlist/custom signals remain deployable; comments and Markdown do not block deployment. Regression prepared in `prototype-unknown-signals.patch` for `.agents/tests/prototype-unknown-signals.spec.ts`; pending application because `.agents/` is read-only in the editing environment. |
| Add row and save journey matrix | The Customer Journey table accepts a new row and saves it. |
| Edit and persist architecture skeleton (shape, color, image) | Changes in the Vehicle API architecture drawing are saved. |
| Outer Save persists a background color change; Cancel discards it | The Save button above the architecture drawing stores a new background color, and Cancel leaves the saved color unchanged. |
| First visit of a new model shows the architecture without page errors | Opening a child API and then `Vehicle` on a new model, without a reload, shows the drawing, creates the `Vehicle` skeleton and raises no skeleton error. |

## 17. Project editor (SDV Code tab)

| Test case | What it checks |
|---|---|
| File tree read-only when the switch is off | With "allow adding files" disabled: no create/rename/delete/upload buttons. |
| Toolbar buttons visible when the switch is on | With it enabled, all file buttons are back. |
| Opens app_logic.py automatically on first load | Opening the code tab lands you in the main file, not an empty screen. |
| Markdown files render as documents | .md files show formatted text, not raw symbols. |
| Code tab loads with tree, tabs, auto-open and markdown | The full editor opens: file list, tabs, first file open, formatted docs. |
| Editing a file and saving persists after reload | Changes are saved for real — they survive a full reload. |
| Plain code opens the single-file editor | Prototypes with simple (non-project) code open the classic editor. |

## 18. Plugins

| Test case | What it checks |
|---|---|
| External plugin via routed script: create, attach, load | A plugin added by URL can be attached to a model/prototype and loads. |
| Internal plugin via ZIP upload: create, attach, load | A plugin uploaded as a ZIP file works the same way. |
| updatePrototype: toast shows by default; hidden with silent mode | The plugin notification appears normally, and "silent" suppresses it. |
| notifyTab flags the Code tab without navigating | A plugin can badge a tab for attention without jumping to it; opening clears the badge. |
| notifyTab does nothing when already there | No error or double-badge when the tab is already open. |
| Create plugin via UI | The "My Plugins" page can create a plugin. |

## 19. Vehicle API (signals)

| Test case | What it checks |
|---|---|
| Signal list loads on Vehicle API tab | The vehicle signal list appears. |
| Search filters signals by name | Typing in the search box filters the signal list. |

## 20. Personal pages

| Test case | What it checks |
|---|---|
| My Assets page loads with content | The personal assets page opens with items. |
| Filter tabs are visible if any | Asset filter tabs show up when there is something to filter. |
| Create and delete runtime asset | A runtime asset can be added and removed. |
| Profile page layout full check | The profile page renders correctly. |
| Edit display name if editable | Changing your display name works. |

## 21. Global search and navigation

| Test case | What it checks |
|---|---|
| Find prototype and navigate to detail page | The global search finds a prototype and its result opens. |
| Navigation bar editor loads in site config | Admins can edit the top navigation bar. |
| Left link action appears in navbar and navigates | A configured link shows up and works. |
| Right link action opens in new tab | Right-side links open in a new browser tab. |
| Search action opens global search dialog | A search button in the navbar opens the search window. |
| Empty config hides custom navbar actions | Removing the config removes the custom buttons. |
| Save via admin UI persists after reload | Saved navbar changes survive a page reload. |
| Reorder actions reflects in navbar | Moving an action down in the list moves it on the real site. |

## 22. Overall look and feel

| Test case | What it checks |
|---|---|
| Homepage full layout snapshot | The home page looks as expected. |
| Navigation bar visible and intact | The top bar is whole and positioned. |
| Footer is visible | The footer is present. |
| Logged-in layout has no broken elements | Signed-in pages draw without broken pieces. |
| Model list page layout | The Vehicle Models page layout is correct. |
| Profile page layout | The profile page layout is correct. |
| Responsive — full HD desktop (1920x1080) | Everything is fine on a big screen. |

## 23. Developer diagnostics (internal)

| Test case | What it checks |
|---|---|
| Debug login — press Enter | Helper check for the sign-in automation via keyboard. Not a product feature. |
| Debug login — via API then cookie | Helper check for sign-in through the backend API. Not a product feature. |

---

## What "passed" and "failed" mean

- **Passed** — the robot did the steps and saw exactly what was expected.
- **Failed** — something on the page did not behave as described above. Each
  failure also saves a screenshot and a page description for debugging.
- **Flaky** — failed once, passed when automatically retried; usually a timing
  hiccup rather than a broken feature.

The current status: **151 of 155 pass** (1 is intentionally skipped; 3 were
fixed on the `fix/project-editor-regressions` branch and verified — update
this line when you re-run).

## 24. VSS validation

| Test case | What it checks |
|---|---|
| VSS preflight requires authentication and reports invalid paths | Anonymous requests are rejected; signed-in users receive the failing path for invalid data and successful preflight for valid data. |
| Invalid VSS replacement is rejected before upload and preserves the existing model | Picking a VSS file with an empty branch in Replace Vehicle API shows an actionable error, uploads nothing, keeps Replace disabled and leaves the existing specification unchanged. |
| Create-model upload rejects invalid VSS before storing the file | Picking an invalid VSS file in Create New Model shows an actionable error, uploads nothing and blocks Create until the user opts back into the VSS version; a blank-model export is still accepted. |
| Built-in Play and rebuild reject invalid VSS before sending runtime commands | Both actions show a "vehicle model cannot be built" message with the invalid path and send no generation or run commands; this case requires a disposable runtime server. |

## 25. Home and navigation regressions

| Test case | What it checks |
|---|---|
| Home banner survives in-app navigation (#264) | After moving through a model's pages and back to Home via the logo, the banner is still shown; "Load More Models" reveals older models. |
| Deleted prototype disappears from Home (#345, #346) | A prototype deleted from its Home card menu is gone, and stays gone after leaving and returning to Home. |
| Global search shows a hint (#281) | The search box says "Search Model or Prototype" and explains how to search. |
| Breadcrumb names the model and prototype (#239) | A prototype page's breadcrumb reads Home › Vehicle Models › model › Prototypes › prototype. |
| Privacy Policy is reachable (#249) | The footer link and the direct address both open the Privacy Policy page instead of an error. |
| Portfolio View toggles with List View (#252) | Portfolio View draws the chart for rated prototypes, and List View brings the prototype list back. |
| Logo stays visible in fullscreen dashboard (#248) | Switching the dashboard to fullscreen shows the site logo, fully loaded. |
| Default model image loads from the app (#231) | A model without its own picture shows the default image, served by the app rather than an external site. |

## 26. Prototype regressions

| Test case | What it checks |
|---|---|
| Empty code tab for a new prototype (#262) | After viewing a prototype that has code and its signals, opening a prototype with no code shows an empty editor and no used signals, with nothing left over from the previous prototype, both in-app and after a reload. |
| Run button disabled when there is no code (#262) | With an online runtime selected, Run is enabled for a prototype with code and disabled, with the hint "Require code to run", for a prototype whose code is empty or only whitespace. Skipped when no kit-manager is reachable. |
| No Save button and autosave (#214) | The code page has no Save or Update button; code typed into the editor is stored on its own and is still there after reloading the page. |
| Reopening a prototype's code page (#308) | Leaving a prototype's code page and coming back (and loading it fresh) shows the saved code with no error message or page error. |
| Model choice when creating a prototype (#283) | The new-prototype model list shows models you own or contribute to but not another user's private model, and creating a prototype with a chosen model puts it under that model. |
| Feedback Submit button state (#284) | In the Add Feedback form, Submit stays disabled until name, organization and all three star ratings are filled, and becomes disabled again if a required field is cleared. |
| Select API Set search (#269) | The Select API Set dialog narrows the list when a set name is searched, reports no match for an unknown name, and the "+" control and dialog do not exist when API sets are switched off. |

## 27. Plugin API and asset regressions

| Test case | What it checks |
|---|---|
| #365 model-level plugin replaces the Vehicle API of a model the user can write | A plugin opened on a model page (not inside a prototype) uploads a file and replaces the model's Vehicle API; the new signal shows in the API data and in the Vehicle API tab. |
| #365 model-level plugin replaceAPIs is rejected for a user without model write access | A user who cannot edit the model gets a permission error from the same plugin call and the model's Vehicle API stays unchanged. |
| #390 signal details view scrolls when its content is taller than the panel | On a short screen, opening a signal with a long description makes the details pane scrollable down to its last content. |
| #382 My Assets lists all 12 assets without breaking the page layout | With 12 assets, every one appears in the list, the list scrolls inside the page, the header stays visible and the page has no sideways scrollbar. |

## 28. Contributor and member masking

| Test case | What it checks |
|---|---|
| #272 API as owner returns masked contributor and member emails and no full address | The owner's model response lists the contributor and the reader with their emails masked (first characters, then `***@domain`), the owner's own email is masked too, and no full address appears anywhere in the response. |
| #272 API without write access (member and unrelated user) returns no contributor or member lists | A reader and an unrelated user get the model without any contributor or member lists and without any of those people's full email addresses. |
| #272 UI as owner shows masked emails and never the full address | The model overview's Contributor and Reader tabs show the masked emails, and the full addresses appear nowhere in the page. |

## 29. Plugin authorization and sandbox (#626)

| Test case | What it checks |
|---|---|
| Non-admin cannot upload ZIPs or register same-origin plugins | Rejects upload and registration attempts that would give untrusted code application-origin privileges. |
| Admin-created plugin renders in-page | A trusted plugin still renders without an isolated frame. |
| Non-admin plugin uses an isolated frame and restricted API | Host storage, cookies and DOM stay inaccessible, while allowed API calls work and denied methods remain unavailable. |

## 30. Production Content Security Policy

Run these checks with `playwright.csp.config.ts` against an isolated backend
serving the production build with `CSP_MODE=enforce`.

| Test case | What it checks |
|---|---|
| Blocks injected scripts, eval and unapproved network destinations | The enforced browser policy prevents inline JavaScript, dynamic code evaluation and connections/scripts to unapproved origins. |
| Loads the editor and language workers without vendor CDN requests | The code editor renders using local Monaco assets without CDN requests. |
| Runs bundled widget scripts with no inline-script exemption | The shipped fan widget runs its local script under the strict policy. |

## 31. Dashboard pop-up security, AI generation and runtime server restriction

| Test case | What it checks |
|---|---|
| AC1: Pop-up request from the page itself is ignored; widget request opens it | A message sent by the page is ignored, but the same request from a real dashboard widget opens the image pop-up. |
| AC2: Disallowed media addresses from a widget do not open the pop-up | Unsafe or insecure picture addresses sent by a widget never open a pop-up. |
| AC3: Embedded-page pop-up is shown in a locked-down frame | A widget's embedded content opens in a sandboxed frame that cannot reach the app's own data. |
| Anonymous AI generation request is rejected | A signed-out request to the AI code generator is refused as unauthorised. |
| SDV Copilot generation uses only the backend, with no address or key from the browser | Generating code with ProtoPilot talks only to the app's own server, sends no outside address or secret key, and shows the result. |
| Non-admin with no allowed list cannot set a custom runtime server | Without an allowed list, a normal user gets no runtime server option, and a planted browser value is ignored with no outside calls. |
| Non-admin with an allowed list can save only allowed runtime servers | A normal user can save a listed server (a warning chip appears) but a server not on the list is refused with an error. |
| Admin with an empty allowed list can save any runtime server | An administrator can save any server address and sees the warning chip. |

## 32. Prototype visibility (private / public)

| Test case | What it checks |
|---|---|
| New prototype is private and hidden from other users | A freshly created prototype is private: its creator sees a lock icon on the card, while another user can neither open it nor see it in the library. |
| Model owner sees the private prototype and can manage it | The owner of the model (here the administrator) still sees someone else's private prototype and gets "Change visibility to public" in the card menu. |
| Creator makes it public; others can see and edit but not manage | After "Change visibility to public", any signed-in user sees the prototype and may edit it, but gets no visibility or delete option and cannot switch it back to private. |
| Creator switches it back to private | "Change visibility to private" hides the prototype from other users again. |

## 33. AI chat service for normal users

| Test case | What it checks |
|---|---|
| Normal user can reach the AI chat service status | A signed-in user without the Generative AI role is not refused when the AI chat checks that its service is up. |
| Normal user can send an AI chat message | A signed-in user without the Generative AI role is not refused when sending a chat message to the AI service. |
| Normal user can get a speech token for AI chat | A signed-in user without the Generative AI role is not refused when asking for a speech-input token. |
| Signed-out AI chat requests are rejected | Each AI chat request made while signed out is refused as unauthorised. |
| Normal user still cannot use ProtoPilot code generation | The same normal user is refused when using the app's own AI code generator, which still needs the Generative AI role. |
