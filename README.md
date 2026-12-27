# Exploded 3D

**Current version / גרסה נוכחית: 2.0**

**[Open the app / לפתיחת האפליקציה](https://sharonx81.github.io/Exploded-3D/)**

[English](#english) · [עברית](#hebrew) · [Changelog / יומן שינויים](#changelog)

![The opening screen, an MK4S taken apart and an X1 Carbon cut by the laser](source/img/app.jpg)

<a id="english"></a>
## English

33 3D printers that come apart down to the last screw, in the browser, on a phone or a computer: 16 by Bambu Lab, 16 by Prusa, and the Anet A3 in the nostalgia corner. Together they hold 27,782 items, 10,600 of them screws. The app is in Hebrew.

- **Explode:** pull the printer apart and back together by hand, all of it or one assembly at a time.
- **Build:** watch it being assembled, item after item and step by step.
- **Laser cut:** slice it with a glowing laser line from the side, front to back or by height.
- **Repair guides (A1 mini for now):** tap a part, or find it in the list, for its page in the Bambu Lab wiki and, where one was found, a video on replacing it.
- **Maintenance (A1 mini for now):** what to clean, oil and grease, from the shortest interval to the longest.
- Choose which printers to show in the settings. The info button of each printer lists its sources.

**What is documented and what is estimated:** part names, quantities and many screw sizes come from the manufacturers' published guides. The shapes are our own models and most dimensions are estimates. The info button gives the numbers for each printer.

### Run it

From the project folder:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. An internet connection is needed, because three.js is loaded from jsDelivr.

### Folders

| Folder | Content |
|---|---|
| `index.html`, `app.js`, `viewer.js`, `care.js`, `laser.js`, `style.css` | The app |
| `data/`, `thumbs/`, `printers.json` | The built printers, their pictures and the list of them |
| `fonts/`, `meshopt.js`, `preview.jpg`, `icon.png` | Fonts, the model decoder, the link picture and the icon |
| `source/printers/` | The source of each printer: its parts, screws, steps and sources |
| `source/shared/` | Parts shared by a family of printers |
| `source/engine/` | Builds a printer, takes test pictures and renders its home picture |
| `source/brand/` | The logo and the link picture |
| `source/site/`, `source/standalone/` | Makes this site, or the whole app as one HTML file |
| `source/GUIDE.md` | The full guide to modelling a printer |

### Build a printer

Needs Node.js 22 and a Linux computer (the test pictures use a Linux build of Chromium).

```
cd source
bash setup.sh
node engine/build.mjs a1mini --qa
node engine/shot.mjs a1mini quick
```

`setup.sh` installs the tools and copies the site's files into `source/page/`. The build reads `printers/a1mini/` and writes `page/data/a1mini.json`. The pictures go to `out/shots/`. To add a printer, follow `GUIDE.md`. Its paths, such as `/mnt/project-files` and `~/w/ebl`, belong to the environment the app was built in. Here everything runs from `source/`.

Only the home pictures need Blender, as a Python 3.13 package:

```
python3 -m venv ~/w/venv && ~/w/venv/bin/pip install bpy pillow
~/w/venv/bin/python engine/render.py a1mini 96
```

### Update the site

Edit the app in `source/page/` and the printers in `source/printers/`, then, from `source/`:

```
bash site/build.sh https://sharonx81.github.io/Exploded-3D/ out/site-2.0
cp -r out/site-2.0/. ..
```

After a commit to `main`, GitHub Pages updates the site by itself.

### Versions

- `main` holds the current version, and the site shows it.
- **Sub-version** (1.1, 1.2, 1.3): goes up with every link that is given after changes.
- **Main version** (2.0, 3.0): goes up only when the owner asks for it and then confirms the number.
- Every version has notes in both languages in the changelog below. All the old versions stay, each on a branch of its own named `version-<number>`.

### Credits

By Sharon and Alon Solomon. Made during a family vacation in Tel Aviv, December 2026.

three.js (MIT), meshoptimizer (MIT), Manifold (Apache-2.0). Fonts: Rubik, Fredoka and Zilla Slab (OFL). The full list is in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).

This is an independent project. It is not connected to Bambu Lab, Prusa Research or Anet, and their names belong to them.

<a id="hebrew"></a>
<div dir="rtl">

## עברית

33 מדפסות תלת־ממד שמתפרקות עד הבורג האחרון, בדפדפן, בטלפון או במחשב: 16 של Bambu Lab, ‏16 של Prusa, וה־Anet A3 בפינת הנוסטלגיה. יש בהן יחד 27,782 פריטים, מהם 10,600 ברגים.

- **פיצוץ:** מפרקים את המדפסת ומחזירים אותה ביד, את כולה או מכלול אחד בכל פעם.
- **הרכבה:** רואים אותה נבנית, פריט אחר פריט ושלב אחר שלב.
- **חתך לייזר:** חותכים אותה בקו לייזר זוהר, מהצד, לעומק או לגובה.
- **מדריכי תיקון (בינתיים ב־A1 mini):** מקישים על חלק, או מחפשים אותו ברשימה, ומקבלים את הדף שלו בוויקי של Bambu Lab, וסרטון החלפה אם נמצא.
- **תחזוקה (בינתיים ב־A1 mini):** מה לנקות, לשמן ולגרז, מהמרווח הקצר לארוך.
- בהגדרות בוחרים אילו מדפסות להציג. כפתור המידע של כל מדפסת מציג את המקורות שלה.

**מה מתועד ומה משוער:** שמות החלקים, הכמויות והמידות של ברגים רבים מגיעים מהמדריכים שהיצרנים פרסמו. הצורות הן דגמים שלנו, ורוב המידות הן הערכה. כפתור המידע נותן את המספרים של כל מדפסת.

### הרצה

מריצים מתיקיית הפרויקט את הפקודה `python3 -m http.server 8000`, ופותחים את `http://localhost:8000`. צריך חיבור לאינטרנט, כי three.js נטען מ־jsDelivr.

### מה נמצא איפה

- **התיקייה הראשית:** האתר עצמו. `data` מכילה את המדפסות הבנויות, ו־`thumbs` את התמונות שלהן.
- **`source/printers`:** קוד המקור של כל מדפסת: החלקים, הברגים, השלבים והמקורות.
- **`source/shared`:** חלקים שמשותפים למשפחה של מדפסות.
- **`source/engine`:** בונה מדפסת, מצלם תמונות בדיקה ומכין את תמונת הבית שלה.
- **`source/brand`:** הלוגו ותמונת הקישור.
- **`source/site`, ‏`source/standalone`:** מכינים את האתר הזה, או את כל האפליקציה כקובץ HTML אחד.
- **`source/GUIDE.md`:** המדריך המלא לבניית דגם של מדפסת, באנגלית.

### בניית מדפסת

צריך Node.js 22 ומחשב לינוקס. נכנסים לתיקייה `source` ומריצים לפי הסדר:

1. `bash setup.sh` מתקין את הכלים ומעתיק את קובצי האתר אל `source/page`.
2. `node engine/build.mjs a1mini --qa` בונה את המדפסת מתוך `printers/a1mini`.
3. `node engine/shot.mjs a1mini quick` מצלם אותה בגודל של טלפון, אל `out/shots`.

כדי להוסיף מדפסת עובדים לפי `GUIDE.md`. הנתיבים שמופיעים בו, כמו `/mnt/project-files` ו־`~/w/ebl`, שייכים לסביבה שבה האפליקציה נבנתה. כאן הכול רץ מתוך `source`. רק תמונות הבית צריכות את Blender, והפקודות שלו מופיעות בחלק האנגלי.

### עדכון האתר

עורכים את האפליקציה ב־`source/page` ואת המדפסות ב־`source/printers`. אחר כך מריצים מתוך `source` את שתי הפקודות שבחלק האנגלי, תחת Update the site. אחרי שמירה ב־`main`, האתר מתעדכן לבד.

### גרסאות

- ב־`main` נמצאת הגרסה הנוכחית, והיא זו שמוצגת באתר.
- **תת־גרסה** (1.1, ‏1.2, ‏1.3): עולה עם כל קישור שנמסר אחרי שינויים.
- **גרסה ראשית** (2.0, ‏3.0): עולה רק כשבעלי הפרויקט מבקשים, ואחרי שהם מאשרים את המספר.
- לכל גרסה יש הערות בשתי השפות ביומן השינויים. כל הגרסאות הישנות נשמרות, כל אחת בענף משלה בשם `version-<number>`.

### קרדיטים

מאת שרון ואלון סולומון. נוצר בעת חופשה משפחתית בתל אביב בדצמבר 2026.

‏three.js ‏(MIT), ‏meshoptimizer ‏(MIT), ‏Manifold ‏(Apache-2.0). גופנים: Rubik, ‏Fredoka ו־Zilla Slab ‏(OFL). הרשימה המלאה נמצאת ב־[THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).

זה פרויקט עצמאי. הוא לא קשור ל־Bambu Lab, ל־Prusa Research או ל־Anet, והשמות שייכים להן.

</div>

<a id="changelog"></a>
## Changelog · יומן שינויים

### 2.0 · 2026-12-27

[Code of this version · הקוד של הגרסה](https://github.com/sharonx81/Exploded-3D/tree/version-2.0)

**English**
- Repair guides, on the A1 mini for now. Tap a part in the model, or find it in a searchable list, and get its page in the Bambu Lab wiki. Videos come from Bambu Lab where one was found, otherwise from up to two makers.
- A part without a guide of its own, such as a single screw, shows the guides of its assembly and says so.
- Maintenance, on the A1 mini for now: tasks by printing hours, then by rolls of filament, then as needed. Bambu Lab gives weeks and months, so the hours are worked out from the hours printed per day, which can be changed.
- The camera moves in on the chosen part, which turns orange and steps out a little, while whatever hides it fades. A small bubble points at it and asks: videos or wiki pages. A link never opens at the first tap.

<div dir="rtl">

**עברית**
- מדריכי תיקון, בינתיים ב־A1 mini. מקישים על חלק במודל, או מחפשים אותו ברשימה, ומקבלים את הדף שלו בוויקי של Bambu Lab. הסרטונים הם של Bambu Lab אם נמצאו, ואם לא, של עד שני מייקרים.
- חלק שאין לו מדריך משלו, כמו בורג בודד, מציג את המדריכים של המכלול שלו ואומר זאת.
- תחזוקה, בינתיים ב־A1 mini: משימות לפי שעות הדפסה, אחר כך לפי גלילים, ואחר כך לפי הצורך. Bambu Lab נותנת שבועות וחודשים, ולכן השעות מחושבות לפי מספר שעות ההדפסה ביום, שאפשר לשנות.
- המצלמה מתקרבת לחלק שנבחר, הוא נצבע בכתום ויוצא מעט ממקומו, ומה שמסתיר אותו נעלם. בועה קטנה מצביעה עליו ושואלת: סרטונים או דפי ויקי. שום קישור לא נפתח בלחיצה הראשונה.

</div>

### 1.0 · 2026-12-27

[Code of this version · הקוד של הגרסה](https://github.com/sharonx81/Exploded-3D/tree/version-1.0)

**English**
- First version. Built on 25 and 26 December 2026, online since 26 December. The source code was added on 27 December.
- 33 printers: 16 by Bambu Lab, 16 by Prusa and the Anet A3, with 27,782 items, 10,600 of them screws.
- Opening screen to choose a company, with a glowing laser between the two, and a cassette that opens the nostalgia corner.
- Three ways to look at each printer: explode, build and laser cut, plus each assembly on its own.
- A background of its own for each printer, a list of sources, and settings for which printers to show.
- A logo of half a Bambu Lab A1 mini and half a Prusa MK4S, also used as the link picture.

<div dir="rtl">

**עברית**
- גרסה ראשונה. נבנתה ב־25 וב־26 בדצמבר 2026, באוויר מ־26 בדצמבר. קוד המקור נוסף ב־27 בדצמבר.
- 33 מדפסות: 16 של Bambu Lab, ‏16 של Prusa וה־Anet A3, עם 27,782 פריטים, מהם 10,600 ברגים.
- מסך פתיחה לבחירת חברה, עם לייזר זוהר בין השתיים, וקסטה שפותחת את פינת הנוסטלגיה.
- שלוש דרכים להסתכל על כל מדפסת: פיצוץ, הרכבה וחתך לייזר, וגם כל מכלול בנפרד.
- רקע משלה לכל מדפסת, רשימת מקורות, והגדרות שקובעות אילו מדפסות להציג.
- לוגו של חצי A1 mini של Bambu Lab וחצי MK4S של Prusa, שהוא גם תמונת הקישור.

</div>
