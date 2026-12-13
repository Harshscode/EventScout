# EventScout

EventScout is a React Native app for discovering upcoming events. Search by keyword, narrow the results to a city, and open an event to see its date, venue, admission information and publisher links. EventScout retrieves event data from a live third-party API and uses an external link for registration when the publisher supplies one.

## Run on Windows

1. Install **Node.js 22.13 or newer**. Clone this repository or extract the project ZIP.
2. Open PowerShell or Command Prompt in the extracted `EventScout` folder, beside `package.json`.
3. Run:

   ```powershell
   npm ci
   npm start
   ```

4. Open **Expo Go** on a phone that supports the project's Expo SDK 58. Connect the phone and computer to the same network and scan the QR code. For an Android emulator, start a configured device and press `a` in the terminal.
5. Press `w` to open the web preview, or start it directly with `npm run web`. Use Android or iOS for the mobile demonstration.

If Windows blocks the PowerShell npm script, use `npm.cmd ci` and `npm.cmd start`. If Expo Go cannot reach the computer over your local network, try `npx expo start --tunnel`. If your installed version of Expo Go and SDK 58 differ, use an SDK 58 compatible build of Expo Go on Android or a configured Android development build. Use the browser preview to confirm the app launches while you set up the phone.

The default setup requires internet access and uses the live **City of Paris open events feed** without an API key. Try keyword **concert**, city **Paris**. Use **Browse upcoming events** to see listings across the selected provider's coverage.

## Data source and proposal change

Phase 1 proposed Ticketmaster Discovery. Ticketmaster's public developer application now excludes school projects, so Phase 2 uses the City of Paris as the default provider. The project retains the planned three screens, live keyword and city search, event lookup by ID, admission links and React Native architecture. The default feed covers Paris and nearby cities. Event listings may appear in French because the app displays the language supplied by the publisher.

For optional **OpenAgenda v2** integration, create `.env.local` from `.env.example` and enter your own public read-only key starting with `oa_pk_`. Set a public agenda's numeric UID if you want a specific agenda. Leaving the UID blank resolves the French Ministry of Culture agenda. Restart Expo after changing environment variables.

```dotenv
EXPO_PUBLIC_OPENAGENDA_KEY=oa_pk_your_public_read_key
EXPO_PUBLIC_OPENAGENDA_UID=
```

Expo public variables are readable in the client. Use the public read-only key type and keep personal configuration outside Git. A public API provides the app's data directly. There's no separate server or database to install.

- Default provider and licence. [City of Paris dataset and ODbL information](https://opendata.paris.fr/explore/dataset/que-faire-a-paris-/information/)
- Optional provider. [OpenAgenda v2 event endpoints](https://developers.openagenda.com/en/evenements/lecture/) and [public-key permissions](https://developers.openagenda.com/en/evolutions/cles-api/)
- Phase 1 provider eligibility. [Ticketmaster developer registration](https://developer-account.ticketmaster.com/user/register)

Event covers come from the event publishers through the API. The details screen displays image credit when supplied. An Ionicons placeholder appears while a cover loads or if it is missing.

## Screen flow

| Screen | What to demonstrate |
| --- | --- |
| Search | Enter a keyword, add an optional city, and run the search. Try a shortcut or browse the upcoming feed. |
| Event listings | Scroll live results in a `FlatList`, load the next page, and open an event. Back navigation preserves the original search. |
| Event details | The app loads the selected ID from the API. View the event schedule, venue, and publisher or registration link when available. |

Screens captured from the mobile-width web preview. [Search](docs/screenshots/01-search.png), [Event listings](docs/screenshots/02-listings.png), [Event details](docs/screenshots/03-event-details.png).

## Code map

| Code | Responsibility |
| --- | --- |
| `App.js` | The React Navigation native-stack navigator, app theme and safe-area provider. |
| `src/screens/` | The search form, paginated results and event detail UI. |
| `src/components/` | Reusable inputs, buttons, header, event cards, picture fallback and feedback states. |
| `src/hooks/useApiData.js` | Asynchronous load/retry state with cancellation when a request is replaced or the screen unmounts. |
| `src/services/eventApi.mjs` | Axios requests, filters, pagination, detail lookup and readable error messages. |
| `src/services/eventData.mjs` | Provider data mapping, safe external links and display formatting. |
| `src/theme.js` | Shared colours and responsive content bounds. |

## Verification

```powershell
npm test
npm run lint
npm run test:live
npm run build:web
```

- `npm test` checks query encoding, event ID lookup, pagination, optional API fields, schedule formatting, provider selection and the optional OpenAgenda adapter with a test transport.
- `npm run test:live` checks the default public data provider, including a city-filtered search, detail lookup, additional results and the empty state.
- `npm run lint` checks the source and tests.
- `npm run build:web` creates a web bundle. For an Android bundle check, run `npx expo export --platform android --output-dir dist-android`.

### Mobile checks before recording

| Try this on your phone | Expected result |
| --- | --- |
| Press Search events with a blank keyword | A clear validation message appears and the keyword field receives focus. |
| Search for `concert` in `Paris` | Live results appear with dates, venue names and available publisher images. |
| Scroll and select Load more events | New event cards are appended. |
| Open a card and then go back | The details match the selected card. The results and search inputs are still available. |
| Search for a nonsense term | You see an empty message and an Edit search button. |
| Turn off network access and run a new search | You see a connection message and a Try again control. Reconnect and retry. |
| Open a publisher or registration link | The phone opens the relevant external page. |
| Restart the app and run another search | The app starts on Search and the second flow works. |

## Assessment evidence

| Rubric area | Where to find the evidence |
| --- | --- |
| Proposal | The [original Phase 1 proposal](docs/phase-1-proposal.md), plus the provider change documented above. |
| Functionality | Live keyword and city search, paginated FlatList results, detail by ID and the manual test cases above. |
| Components and state | The search state in `SearchScreen`, asynchronous state in `useApiData`, and reusable UI in `src/components/`. |
| Architecture | Separate screen, navigation, hook and API layers, with signal-based request cancellation. |
| UI and usability | Flexbox, device safe areas, keyboard-aware inputs, clear feedback, images and Ionicons. |
| Code and documentation | Consistent formatting, setup instructions, source links, and the test commands above. |

## Final hand-in

The [original Phase 1 proposal](docs/phase-1-proposal.md) is preserved alongside the Phase 2 source. The original README referenced proposal and wireframe folders, but those folders were not present in the Phase 1 repository. Use the repository history to record meaningful work and state your actual individual contribution in the README and video. Add the final project ZIP and repository URL to the applicable D2L submission.

For the required video of up to 15 minutes, introduce yourself and the target user, explain the app's purpose, and show the full three-screen flow on a phone. Show a second run after stopping and restarting the app. Show at least one recovery case and explain the API provider change, a development challenge, and how you handled it.
