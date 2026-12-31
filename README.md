# PandaDrill

Practice for the GRE® General Test offline on Android 9 or later. Work through five questions at a time, record why you missed an answer and revisit it when it comes due. No sign-in, ads or network permissions.

<p>
<img src="docs/learn.png" width="30%" alt="The first unit and daily goal">
<img src="docs/mocks.png" width="30%" alt="Full-length practice tests">
<img src="docs/stats.png" width="30%" alt="Example skill breakdown using simulated answers">
</p>

## Install or update

Open **Releases** on this repository and download `PandaDrill-1.2.apk` from the v1.2 assets. Compare its SHA-256 digest with the release checksum before installing. Open the file on your phone. If you already have the previous app, choose **Update** to keep your progress. The name changed in 1.2, but the package ID and signing certificate stayed the same. Keep Android System WebView up to date.

## Why the correction log matters

If 12 of 40 samples are defective, adding four good samples leaves 12 out of 44 defective, or about 27%. To reach 20%, you need 60 samples in total. In the correction log, write what to check next time, such as “Keep the defective count fixed and update the denominator.” The review queue brings the question back for another attempt.

## Practice

- **Learn** lets you start anywhere in ten units. Complete six five-question lessons per unit. Tap the pencil to adjust the daily goal. One checked answer keeps a study streak going. Correct answers earn 10 XP.
- **Practice** offers mixed drills, topic drills, a searchable word bank, timed sections and self-reviewed Issue essays. The Quant calculator uses sequential arithmetic. Use the flag and question grid in a timed session to return to skipped questions.
- **Mocks** offers two independent full-length tests. Check the time available before starting. Reports keep section scores, skipped items, flags, answer explanations, pacing, essays and self-review checklists.
- **Review** prioritizes due items, repeated misses and open mistakes within the selected skill. Tag a wrong answer with a concept gap, misread, careless error or time pressure. Select a cause, a group of flagged or skipped questions, mock mistakes or one of 11 skills for a short drill. The collection holds mistakes, personal corrections, bookmarks and scheduled retries. You can retry a missed item right away. Correct early retries keep the next scheduled review. On-time vocabulary reviews occur on days 1, 3, 7, 14 and 30. Other mistakes return on days 1, 7 and 21. A new miss restarts the schedule. Late correct reviews preserve the gap to the next review.
- **Stats** shows a score projection, an optional goal, strengths, the next skill to study, mock progress, writing checklist gaps, the past seven days, streaks and achievements. Tap a skill for feedback and a drill. The skill profile counts the latest result for each distinct question. A strength requires at least four questions and 80% accuracy. Study priorities weight recurring errors and skips. Overall activity includes retries. Unanswered timed questions count as errors. Only answered questions count toward a daily goal.

The 60 lessons cover 100 vocabulary questions, 100 Quant questions, 50 sentence questions and 50 reading questions. Ten practice essay prompts each have a 30-minute writing window. The shorter timed drills allow 21 minutes for 12 Quant questions or 18 minutes for 12 Verbal questions.

## Full mock tests

The two mock forms have a separate pool of 132 questions and two new Issue prompts. The app reserves unseen mock questions for the test. Each sitting delivers 54 questions plus the essay.

| Section | Tasks | Minutes |
| --- | ---: | ---: |
| Analytical writing | 1 | 30 |
| Verbal 1 | 12 | 18 |
| Quant 1 | 12 | 21 |
| Verbal 2 | 15 | 23 |
| Quant 2 | 15 | 26 |

The test runs for up to 118 minutes. Each submission or deadline begins the next section immediately. The clock keeps running in the background. Within a section, use the grid to revisit questions and change answers. Results appear after the final section. Discarding a test removes that unfinished attempt. The app routes each measure independently. At least 8 correct out of the first 12 selects the advanced version of the second section. The second section has 9 common and 6 route-specific questions. This is an original simulation with its own difficulty rules. Retakes can repeat items.

## Interpreting the score

The projection is a rough, uncalibrated study aid. For each measure, the app rounds `130 + 40 × correct / total` to a whole number and adds the two estimates for a 260–340 total. This linear rule does not adjust for item or route difficulty. ETS uses [equating and section-level difficulty](https://www.ets.org/gre/test-takers/general-test/scores/understand-scores.html). Use an official practice test to check your level. Writing is self-reviewed separately.

- **Before a qualifying mock**, a measure needs 10 distinct first answers from regular practice. Vocabulary drills, known first skips and retries are excluded. Version 1.0 records with multiple attempts have an unknown first result and are excluded.
- **After a qualifying mock**, Stats pools the latest qualifying attempt from each form. Each measure needs at least 14 answered questions out of 27 in that test. Skips count as incorrect. Retakes replace that form’s previous contribution to the projection. Test history preserves earlier reports.
- **Individual reports** show just that attempt. The score target is optional and has no effect on the calculation.

Reference information for [GRE timing](https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html), [Quant](https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html) and [Verbal](https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html) comes from ETS. The questions and prompts are original practice material. GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS.

## Local data

Mock history and essays, one unfinished question session and the last practice result are kept, along with per-question statistics, daily activity, bookmarks, corrections and one draft per essay prompt. The timer continues when the app is in the background. A timed session checks its deadline when reopened. The app uses local calendar dates for streaks and reviews. Uninstalling it or clearing its storage can erase progress. There is no cloud sync.

## Build a separate development copy

Use a JDK with the compiler and keytool, Android SDK Platform 36 and Build Tools 36.0.0. The tested command-line build uses Bash and zip on Linux. Set ANDROID_HOME to the SDK directory. To use nonstandard SDK folder names, set ANDROID_JAR and BUILD_TOOLS explicitly. The Java activity and Android resources are in app/src/main. The web assets can also be opened directly using index.html in a modern browser for development.

The supplied APK has its own signing certificate. This source archive excludes private keys. For a personal build, create and retain a signing key outside the project. Android requires matching signatures for in-place updates. To keep a separate test copy alongside the supplied app, give the test copy its own application ID in the Gradle build and use the fully qualified activity name app.gre.trek.MainActivity in the manifest.

```bash
export TREK_KEY="$HOME/gre-trek-personal.p12"
read -rs -p "Keystore password " TREK_PASS
export TREK_PASS
keytool -genkeypair -alias trek -keyalg RSA -keysize 3072 -validity 10000 \
  -keystore "$TREK_KEY" -storetype PKCS12 -storepass:env TREK_PASS \
  -dname "CN=PandaDrill Personal"
bash build.sh
unset TREK_PASS
```

The script compiles Java and resources, creates classes.dex, aligns and signs the APK, then verifies the signature and alignment. The output is build/cli/PandaDrill.apk. For later builds with the same key, set the environment variables again and omit key generation. Basic Android Studio project files are also included. The command-line build does not require Gradle.

## Tests

Use Python 3.10+, Node.js 18+ and Playwright for Python. Install the Playwright Chromium runtime or set CHROMIUM to an existing compatible Chromium executable. To check the content shipped in a built APK, set APK to the path of the package. Without it, the test exercises the unbundled assets.

```bash
python tests/quant_check.py
APK=build/cli/PandaDrill.apk python tests/test_app.py
python tests/test_training.py
```

The tests cover both mock routes and all 132 mock items, background deadlines, first-answer estimates, score limits, retakes, upgrades and targeted review. They also check Quant answer keys, scoring, lesson screens, timed submissions, calculators, persistence, review intervals and essay controls. The browser test exercises the embedded interface separately from the Android shell.

## Credits

The red panda artwork is an original generated illustration. The bundled Nunito typeface is distributed under the SIL Open Font License in app/src/main/assets/OFL.txt.

## Contributing

For a question correction, include the lesson or mock section, the relevant wording and your reasoning. For a bug, include Android and WebView versions and steps to reproduce it. Keep personal notes and essays out of screenshots.

## License

The MIT license covers the application code, tests and build scripts. Practice content, artwork and screenshots are excluded. Nunito retains its own license.
