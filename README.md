# Ada Air? 💧

**Is there water in my area?** A one-page mobile web app that tells people in Sabah, Malaysia, within a few seconds whether their area has a water supply cut now or soon, and when it starts and ends.

**Live demo:** https://miuooy.github.io/ada-air/

> ⚠️ **Sample data only.** Every notice in the app is made up for demonstration and is labelled "Sample data" on screen. This project is not affiliated with Jabatan Air Negeri Sabah (JANS). For real water supply notices, check JANS's official announcements.

---

## Why

People in Kota Kinabalu and other Sabah towns, including UMS students renting outside campus, are often caught out by water cuts. Today they have to scroll the JANS Facebook page or open notice PDFs one by one to see if their area is affected. Many only find out when the tap runs dry.

Ada Air? has **one job**: when you open the page, it answers *"Is my area affected, and when?"*

## What it does

- **Finds your area automatically.** It asks for your phone's location and picks the nearest Sabah district. In Kota Kinabalu it goes further and picks your neighbourhood, such as UMS, Sepanggar, Likas or Inanam.
- **Gives one big answer:**
  - 🚱 **Water is cut now**, with "Until …" or "No end time given"
  - ⏳ **Water cut coming up**, with "Fill up before …"
  - ✅ **No water cuts reported**
- **Lists the notices** for your area. Each one shows its status (Now / Coming up / Ended), start and end time, the affected areas, and the reason as written in the notice (in Malay). In Kota Kinabalu, cuts in other neighbourhoods are listed separately under **"Elsewhere in Kota Kinabalu"**.
- **Has an "Ended (past 7 days)" tab**, so you can see what was restored recently.
- **Lets you change area by hand** if you are checking a different place.
- **Never leaves you stuck.** If location is denied, unavailable or outside Sabah, the area picker opens with a one-line explanation.
- **Shows times in Malaysia time** (UTC+8, 12-hour clock), even if your phone is set to another time zone. Midnight is written as "midnight tonight" so it can't be misread.

## Privacy

Your location **never leaves your phone**. The page uses it only inside the browser to pick the nearest area, then discards it. There is no backend, no tracking, no cookies, and nothing saved in browser storage. The only files the page loads are its own three files.

## Coverage

**18 districts:** Kota Kinabalu, Penampang, Putatan, Tuaran, Papar, Kota Belud, Kudat, Kota Marudu, Ranau, Keningau, Tenom, Beaufort, Sipitang, Sandakan, Kinabatangan, Lahad Datu, Semporna and Tawau.

**14 Kota Kinabalu areas:** City Centre, Sembulan, Tanjung Aru, Kepayan, Luyang, Likas, Kolombong, Inanam, Menggatal, Alamesra, UMS, Sulaman, Sepanggar and Telipok.

All coordinates are approximate centre points, not boundaries. Labuan is not included because it is a separate federal territory with its own water operator.

## Tech

- Plain **HTML, CSS and JavaScript**: no framework, no build step, no dependencies, no API keys.
- Hosted free on **GitHub Pages**.
- Mobile-first, and it also works on a laptop. Tap targets are at least 48px, and text colours meet the WCAG AA contrast standard.

```
index.html   Page structure
style.css    Styles (mobile-first, centred column on wider screens)
app.js       Districts, KK areas, sample notices, location matching and rendering
```

## Run it locally

Location only works over `https://` or `localhost`, not by double-clicking the file. Start any static server in the project folder, for example:

```bash
python -m http.server 5500
```

Then open http://localhost:5500.

**Testing tips:**
- **Open a specific area without location:** add `?place=` to the address, for example `?place=ums`, `?place=Tuaran` or `?place=Kota Kinabalu`. This is also handy for sharing a link to one area.
- **Fake your location:** in Chrome or Edge, press F12, open the ⋮ menu, choose **More tools → Sensors**, and set any latitude and longitude, or block location.

## How it works

1. **Matching your location.** The app compares your position with every district centre and every Kota Kinabalu area centre, and picks the nearest. Using the KK areas, rather than one KK centre, means places like Telipok are matched to Kota Kinabalu instead of neighbouring Tuaran.
2. **Outside Sabah.** A position counts as outside Sabah if it is outside a rough Sabah bounding box, inside Labuan, or more than 120 km from every centre.
3. **Status rules.** A notice is:
   - **Now** if it has started and not yet ended, or has no end time.
   - **Coming up** if it starts in the future.
   - **Ended** if it ended within the past 7 days. Older notices are hidden.
4. **The big answer** looks only at your own area. "Cut now" takes priority over "coming up", which takes priority over "no cuts".
5. **Statuses refresh every minute**, so a cut moves from Coming up to Now to Ended while the page is open.

## Editing the data

Everything lives at the top of `app.js`.

**Add a notice** to `SAMPLE_NOTICES`:

```js
{ district: "Kota Kinabalu",
  start: -3,              // hours from now (negative = already started)
  end: null,              // hours from now, or null if no end time was given
  areaIds: ["likas"],     // KK only: which KK_AREAS this notice affects
  areas: ["Likas", "Taman Fu Yen"],   // text shown to people
  reason: "Kerja-kerja pembaikan paip bocor..." }
```

Sample times are written as hours relative to when the page loads, so the demo always has cuts that are happening now, coming up and ended. Real notices would use fixed dates instead.

**Add a Kota Kinabalu area** to `KK_AREAS` with an `id`, a display `name` and its approximate `lat`/`lng`. It appears in the picker and in location matching automatically.

**Add a district** to `DISTRICTS` with its `name`, `lat` and `lng`.

## Limitations

- The notices are sample data. There is no live feed from JANS.
- Area matching uses nearest centre points, so results near a boundary can be off. **Change area** is always available.
- Only Kota Kinabalu is split into neighbourhoods. Other districts are matched at district level.
- The area picker uses the HTML `<dialog>` element, which needs a reasonably modern browser (Chrome 37+, Safari 15.4+, Firefox 98+).

## Ideas for the future

- Real notices, entered through a simple admin page or imported from official announcements with human review.
- Neighbourhood-level areas for Penampang, Putatan, Sandakan and Tawau.
- A Bahasa Malaysia version of the interface.
- Alerts for a saved area.
- Water tanker (lori air) points when they are announced.

## Contributing

Suggestions and corrections are welcome, especially better area coordinates or missing neighbourhoods. Please open an issue or a pull request.
