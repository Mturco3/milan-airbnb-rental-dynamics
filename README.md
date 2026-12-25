# Airbnb and Rental Dynamics in Milan

> A data visualization project on how short-term rental activity (Airbnb) relates to official long-term rents across Milan's neighbourhoods between 2018 and 2024, told through a notebook, an interactive website and a Tableau dashboard for non-expert readers.

## TL;DR
- **Problem:** residents and local observers hear that Airbnb drives up rents, but rarely see where platform activity and official rents actually move together in Milan, and where they do not.
- **Approach:** combine an Inside Airbnb snapshot of Milan (listings and review history) with 14 semesters of official OMI rent quotations, link the 87 Airbnb neighbourhoods to the 44 OMI zones with a hand-made lookup table, and compare them through descriptive charts, an honest vs misleading ("white hat" vs "black hat") pair, a 3D map and a receipt-style animation.
- **Result:** 88.0% of the 25,338 listings are entire homes and 47.0% belong to hosts with 5 or more listings. Neighbourhoods with more listings sit in zones with higher 2024 rents (r = 0.55). Reviews fell 67.6% in 2020 and in 2024 were 299% above 2019, while the average official rent rose 32.5% from 2018 to 2024.
- **Stack:** Python (pandas, matplotlib, seaborn, Jupyter), JavaScript (Three.js), HTML/CSS on GitHub Pages, Tableau Public, LaTeX.

## Demo
- Project website: https://mturco3.github.io/milan-airbnb-rental-dynamics/
- Interactive dashboard: [Tableau Public, Milan Housing Dynamics](https://public.tableau.com/app/profile/michele.turco/viz/Milan_Housing_Dynamics/Dashboard1)
- Report: [report/report.pdf](report/report.pdf)

![Airbnb review activity and OMI midpoint rent, indexed to 2018](Images/white_hat_visualization.png)

Both series indexed to 2018 = 100. Review activity collapses in 2020 and then grows far faster than official rents, which rise steadily.

## Data
Downloaded by `Scripts/download_data.py` into `data/raw/` (gitignored, not committed):

| Dataset | Content | Source and license |
|---------|---------|--------------------|
| Inside Airbnb, Milan, snapshot of 19 September 2026 | `listings.csv` (25,338 listings: location, room type, price, host listing count, licence, reviews in the last 12 months) and `reviews.csv` (1,171,528 review dates of the listings online at the snapshot date; 1,169,959 after cleaning) | [insideairbnb.com](https://insideairbnb.com/get-the-data/), CC BY 4.0. Inside Airbnb asks not to republish the files. |
| OMI rental quotations, semesters 2018-1 to 2024-2 | Minimum and maximum rent (euro per m² per month) by OMI zone, building type and condition, one CSV per semester | [Comune di Milano open data](https://dati.comune.milano.it/dataset?tags=OMI), CC BY 4.0. Source: Agenzia delle Entrate, Osservatorio del Mercato Immobiliare. |

The OMI panel keeps the four residential building types (2,423 rows, 44 zones). The midpoint rent is the average of the minimum and maximum quotation.

## Approach
1. **Cleaning** (`notebooks/analysis.ipynb`): parse prices and dates, flag entire homes, professional hosts (5 or more listings), active listings (at least one review in the last 12 months) and declared licences; merge the 14 OMI files and keep residential types.
2. **Mapping:** `Scripts/mappings.py` assigns each Airbnb neighbourhood to one OMI zone (many-to-one); all 87 neighbourhoods are covered.
3. **EDA:** room types, prices, minimum stays, review activity per year and OMI building types.
4. **Visualizations:** an overview of the current offer and its concentration, a misleading black-hat chart (truncated period, dual axes, causal title) and its honest white-hat counterpart (common 2018 baseline, full period).
5. **Dashboard tables:** zone-level and yearly tables in `Outputs/` feed the Tableau dashboard.
6. **Website data:** `Scripts/build_site_data.py` computes every number shown on the website (findings, receipt, 3D map) from the cleaned tables and copies the notebook charts to `docs/assets/`.

## Results
Inside Airbnb snapshot of 19 September 2026, OMI 2018-2024. Values from `docs/assets/metrics.json`.

| Finding | Value |
|---------|-------|
| Listings in the five largest neighbourhoods (Buenos Aires - Venezia, Duomo, Centrale, Sarpi, Brera) | 28.4% |
| Entire homes / listings of hosts with 5+ listings | 88.0% / 47.0% |
| Correlation across the 87 neighbourhoods: listings vs 2024 OMI rent of the zone | r = 0.55 |
| Correlation: share of professional hosts vs 2024 OMI rent of the zone | r = 0.48 |
| Reviews 2020 vs 2019 / 2024 vs 2019 | -67.6% / +298.6% |
| Average OMI midpoint rent 2018 -> 2024 (euro per m² per month) | 12.02 -> 15.93 (+32.5%) |

The correlations are cross-sectional associations between neighbourhoods, not evidence that Airbnb causes higher rents or displacement.

## How to run
```bash
git clone https://github.com/Mturco3/milan-airbnb-rental-dynamics.git
cd milan-airbnb-rental-dynamics
python -m venv .venv
.venv\Scripts\activate            # Windows; on macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python Scripts/download_data.py
cd notebooks
jupyter nbconvert --to notebook --execute --inplace analysis.ipynb
cd ..
python Scripts/build_site_data.py
```
The notebook writes figures to `Images/`, tables to `Outputs/` and cleaned data to `data/processed/`. To view the website locally: `python -m http.server --directory docs` and open http://localhost:8000. The report is compiled with `latexmk -pdf report.tex` inside `report/`.

## Project structure
```
notebooks/analysis.ipynb     # cleaning, mapping, EDA and charts
Scripts/
  download_data.py           # Inside Airbnb + OMI download into data/raw
  mappings.py                # Airbnb neighbourhood -> OMI zone lookup
  build_site_data.py         # website JSON and chart copies
Images/                      # notebook figures
Outputs/                     # EDA summaries and Tableau tables
docs/                        # website (GitHub Pages): index.html, receipt.js, landmark.js, data JSON
report/                      # LaTeX report and PDF
data/                        # raw and processed data (gitignored)
```

## Limitations and next steps
- **Survivorship in the reviews:** the reviews file only covers listings still online at the snapshot date, so earlier years are undercounted and shrink in newer snapshots (2024 has 244,309 reviews in the September 2025 snapshot and 208,302 in the September 2026 one).
- **Reviews are a proxy:** they track stays that guests reviewed, not all stays or nights.
- **One snapshot:** listing-level shares (entire homes, professional hosts, licences) describe September 2026 only, not their evolution.
- **Spatial mismatch:** several Airbnb neighbourhoods share one OMI zone, so neighbourhood rents are zone averages.
- **No causal claim:** the data contain no eviction, registry or household information, so displacement cannot be measured.
- **Different snapshot in the report and dashboard:** the course report (`report/report.pdf`) and the Tableau dashboard were built on the September 2025 snapshot, which Inside Airbnb no longer serves publicly; the repository was re-run on the September 2026 snapshot, so their numbers differ from the ones above.
- **Next steps:** compare several archived Inside Airbnb snapshots to measure the change in supply over time, and add resident population data by neighbourhood.

## Authors
Amanda Ambrosone, Ludovica Congedo, Matilde Marucci and Michele Turco, Data Visualization course project (LUISS, 2026).

## License
No license has been chosen yet. Data remain under their sources' licenses (CC BY 4.0, with attribution to Inside Airbnb and to Agenzia delle Entrate).
