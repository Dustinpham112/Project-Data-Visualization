# Hospitalised Road Crash Injuries in Australia

This project visualises hospitalisation data for people injured in road crashes in Australia from **2011 to 2021**. It uses D3.js to present trends by year, road-user type, age, sex, remoteness and First Nations status.

The website was developed for **COS30045 - Data Visualisation** at Swinburne University of Technology.

## Page Overview

The website presents a guided exploration organised into:

1. **Yearly trend** - hospitalisations after road crashes over time.
2. **Road users** - comparison of hospitalisations by road-user type.
3. **Age and sex** - demographics for all road users or a selected road-user group.
4. **Remoteness** - hospitalisations and average bed days by remoteness category.
5. **First Nations share** - First Nations hospitalisation share by half-year.
6. **Growth** - indexed growth and percentage change for each road-user group.
7. **Age profiles** - a heatmap showing how each road-user group is distributed across age groups.
8. **Where should action start?** - a summary of priorities for further investigation and action.

## Features

- Interactive D3.js charts for trends, comparisons, growth and age profiles.
- Linked views: select a road-user bar to update the age-and-sex chart.
- Period filters: 2011-2021, 2011-2015 or 2016-2021.
- Mouse, touch and keyboard tooltips.
- Keyboard navigation and screen-reader status announcements.
- Scroll progress, active navigation states and reveal-on-scroll effects.
- Responsive layout for desktop and mobile devices.
- An Okabe-Ito-inspired, colour-blind-safe palette.

## Technologies

- HTML5
- CSS3
- JavaScript ES Modules
- D3.js 7.8.5 from a CDN
- KNIME Analytics Platform for data processing

The project does not use a frontend framework, package manager or build step. JavaScript modules run directly in the browser.

## Project Structure

```text
.
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── constants.js
│   ├── dataLoader.js
│   ├── interactions.js
│   ├── ui.js
│   └── charts/
│       ├── barChart.js
│       ├── divergingBar.js
│       ├── groupedBar.js
│       ├── heatmap.js
│       ├── indexLine.js
│       ├── lineChart.js
│       └── sparkline.js
├── data/
│   ├── hosp_year.csv
│   ├── hosp_year_roaduser.csv
│   ├── hosp_age_sex_roaduser.csv
│   ├── hosp_remoteness.csv
│   ├── fn_share.csv
│   ├── hospitalisation_injury_publication_sep2023.xlsx
│   ├── state-and-territory-hospitalisation-injury-publication-2023.xlsx
│   └── First-Nations-hospitalised-injuries-2023.xlsx
└── Workflow Knime/
    └── DK_workflow.knwf
```

## Running the Project

The website loads data with `d3.csv()` and uses JavaScript modules, so it must run through an HTTP server rather than by opening `index.html` directly.

### Option 1: VS Code Live Server - Recommended

1. Install the **Live Server** extension in VS Code.
2. Open the project folder in VS Code.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

Live Server is recommended because it is convenient and automatically reloads the page when source files change.

### Option 2: Python HTTP Server

Open a terminal in the project root and run:

```powershell
py -m http.server 8000
```

If `py` is unavailable, try:

```powershell
python -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## Data

### Sources

- Road Safety Data Hub from the Bureau of Infrastructure and Transport Research Economics (**BITRE**).
- National Hospital Morbidity Database from the Australian Institute of Health and Welfare (**AIHW**).

The Excel files in `data/` and `Workflow Knime/DK_workflow.knwf` were used to produce the CSV files consumed by the website.

### Main Data Files

| File | Purpose |
|---|---|
| `hosp_year.csv` | Total hospitalisations by year |
| `hosp_year_roaduser.csv` | Hospitalisations by year and road-user type |
| `hosp_age_sex_roaduser.csv` | Hospitalisations by year, age group, sex and road-user type |
| `hosp_remoteness.csv` | Hospitalisations and average bed days by remoteness |
| `fn_share.csv` | First Nations hospitalisation share by half-year |

Data column names and display order are defined in `js/constants.js`. If a CSV header changes, update `COLS` in that file and review the mappings in `js/dataLoader.js`.

## Interactions

- Hover, tap or focus a chart point or bar to view a tooltip.
- In **“Who is injured most often?”**, click a bar or press Enter while a bar is focused to filter the age-and-sex chart.
- Click the selected bar again or press `Esc` to clear the selection.
- Use **Reset exploration** to restore 2011-2021 and clear the selected road user.
- The **Period** controls update the road-user, age-and-sex, First Nations, growth and heatmap charts.
- The yearly trend, remoteness and **“Where should action start?”** charts always use all years.

## Data Limitations

- Only hospital admissions are counted; the data do not cover every road crash or every non-admitted injury.
- Values are absolute counts, not population-based or travel-based risk rates.
- Victoria changed its hospital admission reporting rules from 2012.
- New South Wales changed its reporting rules from 2017.
- Small values may be withheld as `n.p.` to protect privacy.
- Jul-Dec 2014 contains suppressed First Nations values, so its share is shown with a lighter colour and described as slightly understated.
- The data do not identify crash causes, risk per kilometre travelled or risk per population.
- They do not establish that a specific prevention programme will be effective.

## Development

- Shared configuration: `js/constants.js`
- CSV loading and numeric conversion: `js/dataLoader.js`
- Linked road-user state: `js/interactions.js`
- Scroll and accessibility helpers: `js/ui.js`
- Main chart calculations and rendering: `js/main.js`

No npm installation or build process is required.

## Accessibility

- Skip link for the road-user chart.
- `aria-live` status updates for filter changes.
- Tooltips shown on mouse interaction and keyboard focus.
- Keyboard-accessible chart bars and markers.
- Colour-blind-safe chart colours.

## Attribution

This educational project should credit:

- Bureau of Infrastructure and Transport Research Economics (BITRE)
- Australian Institute of Health and Welfare (AIHW)
- Road Safety Data Hub

Developed by **DK Team / Team DK_team**

COS30045 Data Visualisation - Swinburne University of Technology
