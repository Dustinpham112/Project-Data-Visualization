# Visualisation of Hospitalised Road Crash Injuries in Australia

This project visualises hospitalisation data following road crashes in Australia from **2011 to 2021**. It uses D3.js to present trends and distributions by road user, age, sex, remoteness, and First Nations status.

The website was developed for educational purposes for COS30045 - Data Visualisation.

## Features

- Yearly trend of road crash hospitalisations
- Comparison between road user types
- Linked chart interaction: select a road user to update the age and sex chart
- Comparison of hospitalisations and length of stay by remoteness
- First Nations share of hospitalisations by half-year
- Growth index and percentage change between 2011 and 2021
- Heatmap showing age profiles for each road user
- Tooltips supporting mouse, keyboard, and touch interactions
- Responsive layout for mobile and desktop devices
- Colour-blind-safe colour palette

## Technologies

- **HTML5**
- **CSS3**
- **JavaScript ES Modules**
- **D3.js 7.8.5**
- **KNIME Analytics Platform** - data processing and export

The project does not require a frontend framework or build step. D3.js is loaded directly from a CDN.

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
│   └── charts/
│       ├── barChart.js
│       ├── divergingBar.js
│       ├── groupedBar.js
│       ├── heatmap.js
│       ├── indexLine.js
│       └── lineChart.js
├── data/
│   ├── hosp_year.csv
│   ├── hosp_year_roaduser.csv
│   ├── hosp_age_sex_roaduser.csv
│   ├── hosp_remoteness.csv
│   ├── fn_share.csv
│   └── source Excel files
└── Workflow Knime/
    └── DK_workflow.knwf
```

## Running the Project

Because the website loads data with `d3.csv()` and uses JavaScript modules, it must run through an HTTP server rather than by opening `index.html` directly.

### Option 1: Python

Open a terminal in the project directory and run:

```powershell
py -m http.server 8000
```

If `py` is not available, try:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

### Option 2: VS Code Live Server

1. Install the **Live Server** extension.
2. Open the project directory in VS Code.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

## Data

Data sources: the **Road Safety Data Hub (BITRE)** and the AIHW National Hospital Morbidity Database.

The CSV files in the `data/` directory were processed in KNIME and exported for use by the website.

### Key Data Files

- `hosp_year.csv`: hospitalisations by year
- `hosp_year_roaduser.csv`: hospitalisations by year and road user
- `hosp_age_sex_roaduser.csv`: hospitalisations by age, sex, and road user
- `hosp_remoteness.csv`: hospitalisations, bed days, and remoteness category
- `fn_share.csv`: First Nations share of hospitalisations by half-year

## Data Limitations

- Only hospital admissions are counted and they do not represent every road crash
- Figures are absolute counts, **not population-based or travel-based risk rates**
- Victoria's hospital admission rules changed from 2012
- NSW introduced changes from 2017
- Some small values are suppressed in published data to protect privacy
- Jul-Dec 2014 has suppressed values and is displayed using a lighter colour
- The data do not show crash causes or actual levels of risk

## Interactions

- Hover over or tap a point/bar to view its tooltip
- Click or press Enter on a bar in `Who is injured most often?` to filter the age and sex chart
- Click the selected bar again or press `Esc` to clear the selection
- Points and bars can receive keyboard focus

## Development

If CSV column names change, update the mapping in:

```text
js/constants.js
```

Shared constants include data column names, age order, remoteness order, and the colour palette.

## Copyright and Attribution

The data is used for educational purposes. When reusing the project, credit:

- Bureau of Infrastructure and Transport Research Economics (BITRE)
- Australian Institute of Health and Welfare (AIHW)
- Road Safety Data Hub
