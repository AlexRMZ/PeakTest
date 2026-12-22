# PeakDay Onboarding

The PeakDay onboarding journey built with Expo (React Native + TypeScript). It matches the Figma file **PeakDay Onboarding V2**. There is no backend: answers live in local state for the session.

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go on your iPhone
npx expo start --web    # browser preview
npm run tunnel          # Expo Go over a tunnel (handy on Replit or other networks)
```

In the web preview, add `?screen=<Figma frame name>` to the URL to open any screen directly, for example `?screen=D7%20New%20-%20DOB`.

### Replit

Import the repo and press **Run**. `.replit` installs dependencies and serves the web preview on port 8081. To open the app on a phone from Replit, run `npm run tunnel` in the Shell and scan the QR code with Expo Go. Deploying creates a static web build (`npx expo export --platform web`).

## App Store builds (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production
```

`eas.json` has three profiles: `preview` (internal device build), `simulator`, and `production` (auto-incrementing build number). Before the first build, set `ios.bundleIdentifier` in `app.json` (currently `com.peakday.app`) to your App Store identifier.

## How it's built

- **Screens are data.** `src/data/screens.json` holds the 117 onboarding frames from the journey Sections: every layer's position, text, styling, and prototype link. `src/screens/SpecScreen.tsx` renders any of them on the 414×896 Figma canvas, scaled to fit the device.
- **Components** (`src/components/`) are the Figma Components page in code:
  - Back/Next button, Header, Progress Bar (31 segments with step logic)
  - Answer Option, Radio Button, Checkbox
  - Yes/No, True/False and Did You Know toggles
  - Text, Code and overlay inputs
  - Buttons, Info Card, Plan Card, Free Trial Toggle
  - Date Field, Date Picker, number and year wheels
  - Answer cards drawn as artwork (`Pick`) and the live offer timer (`Countdown`)
  - `Tap` is used for every button; text and pictures never take taps themselves
- **Routing** comes from the prototype links in `screens.json`, plus `src/navigation/flow.ts`, which implements the Dev Mode notes:
  - Branches by age on D7, and by answers on SQ5, SQ10 PM 2, Spouse End and SQ20
  - Steps that can't be skipped (Privacy, Terms, account form, login, email code)
  - The plan and free trial, which carry over between the plan screens
  - Exits to the app
  - The three tours (Main, Spanish, Tracking)
  - Spanish-locale users start at the Spanish tour
- **Reviewing the data (test version).** On the last screen, **View Chart** opens `src/screens/JourneyDataScreen.tsx`: the journey's name and every answer as it would be saved in the user profile. The fields are listed in `src/data/journey.ts` and follow the DATA FIELDS column of the PeakDay Onboarding Master Sheet. **Home** asks first, then clears the answers and starts again.
- **Privacy Policy and Terms** are sample text for testing (`src/data/legal.ts`). Replace both before release.
- **Assets:** illustrations are in `assets/images` (3x PNG). Tour screens and the app home are in `assets/tours`. Fonts are in `assets/fonts` (Cocon) plus Lato via `@expo-google-fonts/lato`.
