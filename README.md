# GRE Trek for Android

GRE Trek is an independent practice app for Android 9 and later. It uses the phone’s Android System WebView to run its bundled lessons. The APK has no permission requests, trackers, accounts or remote dependencies. Keep Android System WebView up to date.

## Practice

- **Learn** lets you start anywhere in ten units. Complete six five-question lessons per unit. Tap the pencil to adjust the daily goal. One checked answer keeps a study streak going. Correct answers earn 10 XP.
- **Practice** offers mixed drills, topic drills, a searchable word bank, timed sections and self-reviewed Issue essays. The Quant calculator uses sequential arithmetic. Use the flag and question grid in a timed session to return to skipped questions.
- **Review** holds mistakes, personal corrections, bookmarks and scheduled retries. You can retry a missed item right away. Correct early retries keep the next scheduled review. On-time vocabulary reviews occur on days 1, 3, 7, 14 and 30. Other mistakes return on days 1, 7 and 21. A new miss restarts the schedule. Late correct reviews preserve the gap to the next review.
- **Stats** shows practice accuracy including retries, the past seven days, streaks and achievements. Unanswered timed questions count as errors. Only answered questions count toward a daily goal.

The bank contains 100 vocabulary questions, 100 Quant questions, 50 sentence questions, and 50 comprehension questions across 10 passages. Ten additional essay prompts each have a 30-minute writing window. Practice percentages measure accuracy. The app does not predict a scaled score or grade essays.

Timed practice uses 12 questions in 21 minutes for Quant or 18 minutes for Verbal. These are first-section timings. This app provides fixed-length drills and has no adaptive exam simulation. Reference information for [GRE timing](https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html), [Quant](https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html) and [Verbal](https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html) comes from ETS. The questions and prompts are original practice material. ETS has no affiliation with the app.

## Local data

One unfinished question session and the last result are kept, along with per-question statistics, daily activity, bookmarks, corrections and one draft per essay prompt. The timer continues when the app is in the background. A timed session checks its deadline when reopened. The app uses local calendar dates for streaks and reviews. Uninstalling it or clearing its storage can erase progress. There is no cloud sync.

## Build a separate development copy

Use a JDK with the compiler and keytool, Android SDK Platform 36 and Build Tools 36.0.0. The tested command-line build uses Bash and zip on Linux. Set ANDROID_HOME to the SDK directory. To use nonstandard SDK folder names, set ANDROID_JAR and BUILD_TOOLS explicitly. The Java activity and Android resources are in app/src/main. The web assets can also be opened directly using index.html in a modern browser for development.

The supplied APK has its own signing certificate. This source archive excludes private keys. For a personal build, create and retain a signing key outside the project. Android requires matching signatures for in-place updates. To keep a separate test copy alongside the supplied app, give the test copy its own application ID in the Gradle build and use the fully qualified activity name app.gre.trek.MainActivity in the manifest.

```bash
export TREK_KEY="$HOME/gre-trek-personal.p12"
read -rs -p "Keystore password " TREK_PASS
export TREK_PASS
keytool -genkeypair -alias trek -keyalg RSA -keysize 3072 -validity 10000 \
  -keystore "$TREK_KEY" -storetype PKCS12 -storepass:env TREK_PASS \
  -dname "CN=GRE Trek Personal"
bash build.sh
unset TREK_PASS
```

The script compiles Java and resources, creates classes.dex, aligns and signs the APK, then verifies the signature and alignment. The output is build/cli/GRETrek.apk. For later builds with the same key, set the environment variables again and omit key generation. Basic Android Studio project files are also included. The command-line build does not require Gradle.

## Tests

Use Python 3.10+, Node.js 18+ and Playwright for Python. Install the Playwright Chromium runtime or set CHROMIUM to an existing compatible Chromium executable. To check the content shipped in a built APK, set APK to the path of the package. Without it, the test exercises the unbundled assets.

```bash
python tests/quant_check.py
APK=build/cli/GRETrek.apk python tests/test_app.py
```

The tests check answer keys, scoring, lesson screens, timed submissions, calculators, persistence, review intervals and essay controls. The browser test exercises the embedded interface separately from the Android shell.

## Credits

The red panda artwork is an original generated illustration. The bundled Nunito typeface is distributed under the SIL Open Font License in app/src/main/assets/OFL.txt.
