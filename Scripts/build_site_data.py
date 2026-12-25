"""
Build the data files read by the project website (docs/).

Inputs are the cleaned tables written by notebooks/analysis.ipynb in data/processed.
Outputs:
- docs/assets/metrics.json: hero counters, citywide timeline, headline findings, neighbourhood table and receipt figures.
- docs/milan_data.json and docs/milan_data.js: per-neighbourhood yearly values for the 3D map.
"""

import json
from pathlib import Path

import pandas as pd

from mappings import NEIGHBOURHOOD_TO_ZONA

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
DOCS_DIR = PROJECT_ROOT / "docs"

YEARS = list(range(2018, 2025))
TOP_N_NEIGHBOURHOODS = 5
RECEIPT_YEARS = [2018, 2020, 2022, 2024]
RECEIPT_ZONES = {"brera": "Brera", "duomo": "Duomo"}
PERIPHERY_FASCIA = "D"


def load_tables() -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """Load the cleaned listings, reviews and OMI tables and attach the OMI zone to listings."""
    listings = pd.read_csv(PROCESSED_DIR / "listings_milan_cleaned.csv")
    reviews = pd.read_csv(PROCESSED_DIR / "reviews_milan_cleaned.csv")
    omi = pd.read_csv(PROCESSED_DIR / "omi_milan_cleaned.csv")
    listings = listings.assign(omi_zona=listings["neighbourhood"].map(NEIGHBOURHOOD_TO_ZONA))
    if listings["omi_zona"].isna().any():
        raise ValueError("Some neighbourhoods have no OMI zone in Scripts/mappings.py")
    reviews = reviews.merge(listings[["id", "neighbourhood"]], left_on="listing_id", right_on="id", how="inner")
    reviews = reviews[reviews["year"].isin(YEARS)]
    omi = omi[omi["Year"].isin(YEARS)]
    return listings, reviews, omi


def pct_change(new_value: float, old_value: float) -> float:
    """Return the percentage change from old_value to new_value, rounded to one decimal."""
    return round((new_value / old_value - 1) * 100, 1)


def previous_year_change(series: pd.Series, year: int) -> float | None:
    """Percentage change of a yearly series against the previous year, None for the first year."""
    if year - 1 not in series.index:
        return None
    return pct_change(series[year], series[year - 1])


def build_timeline(reviews: pd.DataFrame, omi: pd.DataFrame) -> pd.DataFrame:
    """Citywide yearly review count, reviewed listings and mean OMI midpoint rent, with 2018 = 100 indices."""
    review_stats = reviews.groupby("year").agg(review_count=("listing_id", "size"), active_listings=("listing_id", "nunique"))
    rent_stats = omi.groupby("Year").agg(rent_mid=("rent_mid", "mean"))
    timeline = review_stats.join(rent_stats).reindex(YEARS)
    timeline["airbnb_index"] = (timeline["review_count"] / timeline["review_count"].iloc[0] * 100).round(1)
    timeline["rent_index"] = (timeline["rent_mid"] / timeline["rent_mid"].iloc[0] * 100).round(1)
    timeline["rent_mid"] = timeline["rent_mid"].round(2)
    return timeline


def timeline_records(timeline: pd.DataFrame) -> list[dict]:
    """Convert the timeline table into JSON records with the year as a string period."""
    records = []
    for year, row in timeline.iterrows():
        record = {"period": str(year), "review_count": int(row["review_count"]), "active_listings": int(row["active_listings"])}
        record.update({key: float(row[key]) for key in ["rent_mid", "airbnb_index", "rent_index"]})
        records.append(record)
    return records


def build_neighbourhood_table(listings: pd.DataFrame, omi: pd.DataFrame) -> pd.DataFrame:
    """Snapshot metrics per neighbourhood plus the mean 2024 OMI midpoint rent of its zone."""
    zone_rent_2024 = omi[omi["Year"].eq(2024)].groupby("Zona")["rent_mid"].mean()
    aggregations = {
        "omi_zona": ("omi_zona", "first"),
        "listings_count": ("id", "size"),
        "entire_home_share": ("is_entire_home", "mean"),
        "professional_host_share": ("is_professional_host", "mean"),
        "active_share": ("is_active", "mean"),
        "median_price": ("price", "median")
    }
    table = listings.groupby("neighbourhood", as_index=False).agg(**aggregations)
    table["omi_rent_2024"] = table["omi_zona"].map(zone_rent_2024)
    return table.sort_values("listings_count", ascending=False).round(4)


def build_findings(listings: pd.DataFrame, timeline: pd.DataFrame, neighbourhoods: pd.DataFrame) -> dict:
    """Headline numbers quoted on the website."""
    top_share = neighbourhoods["listings_count"].head(TOP_N_NEIGHBOURHOODS).sum() / len(listings)
    reviews = timeline["review_count"]
    return {
        "top5_share_pct": round(top_share * 100, 1),
        "entire_home_share_pct": round(listings["is_entire_home"].mean() * 100, 1),
        "professional_host_share_pct": round(listings["is_professional_host"].mean() * 100, 1),
        "active_share_pct": round(listings["is_active"].mean() * 100, 1),
        "license_share_pct": round(listings["has_license"].mean() * 100, 1),
        "listing_rent_corr": round(neighbourhoods["listings_count"].corr(neighbourhoods["omi_rent_2024"]), 2),
        "professional_rent_corr": round(neighbourhoods["professional_host_share"].corr(neighbourhoods["omi_rent_2024"]), 2),
        "review_drop_2020_pct": -pct_change(reviews[2020], reviews[2019]),
        "review_2024_vs_2019_pct": pct_change(reviews[2024], reviews[2019]),
        "review_growth_2018_2024_pct": pct_change(reviews[2024], reviews[2018]),
        "rent_growth_2018_2024_pct": pct_change(timeline["rent_mid"][2024], timeline["rent_mid"][2018])
    }


def build_receipt(listings: pd.DataFrame, omi: pd.DataFrame, timeline: pd.DataFrame, findings: dict) -> dict:
    """Figures printed on the receipt animation, one block per receipt year."""
    zone_rent = omi.groupby(["Year", "Zona"])["rent_mid"].mean()
    periphery_rent = omi[omi["Fascia"].eq(PERIPHERY_FASCIA)].groupby("Year")["rent_mid"].mean()
    receipt_years = {}
    for year in RECEIPT_YEARS:
        block = {
            "city_rent": round(timeline.loc[year, "rent_mid"], 2),
            "city_rent_growth_since_2018_pct": pct_change(timeline.loc[year, "rent_mid"], timeline.loc[2018, "rent_mid"]),
            "city_rent_change_vs_previous_year_pct": previous_year_change(timeline["rent_mid"], year),
            "periphery_rent": round(periphery_rent[year], 2),
            "review_count": int(timeline.loc[year, "review_count"]),
            "review_growth_since_2018_pct": pct_change(timeline.loc[year, "review_count"], timeline.loc[2018, "review_count"]),
            "review_change_vs_previous_year_pct": previous_year_change(timeline["review_count"], year),
            "reviewed_listings": int(timeline.loc[year, "active_listings"]),
            "reviewed_listings_growth_since_2018_pct": pct_change(timeline.loc[year, "active_listings"], timeline.loc[2018, "active_listings"])
        }
        for key, neighbourhood in RECEIPT_ZONES.items():
            zone = NEIGHBOURHOOD_TO_ZONA[neighbourhood]
            block[f"{key}_rent"] = round(zone_rent[(year, zone)], 2)
            block[f"{key}_rent_growth_since_2018_pct"] = pct_change(zone_rent[(year, zone)], zone_rent[(2018, zone)])
        receipt_years[str(year)] = block
    return {
        "years": receipt_years,
        "entire_home_share_pct": findings["entire_home_share_pct"],
        "professional_host_share_pct": findings["professional_host_share_pct"],
        "license_share_pct": findings["license_share_pct"]
    }


def build_map_data(listings: pd.DataFrame, reviews: pd.DataFrame, omi: pd.DataFrame) -> dict:
    """Per-neighbourhood centroid and yearly review count, reviewed listings and zone rent for the 3D map."""
    centroids = listings.groupby("neighbourhood").agg(lat=("latitude", "mean"), lng=("longitude", "mean"), zona_omi=("omi_zona", "first"))
    review_count = reviews.groupby(["neighbourhood", "year"]).size()
    reviewed_listings = reviews.groupby(["neighbourhood", "year"])["listing_id"].nunique()
    zone_rent = omi.groupby(["Year", "Zona"])["rent_mid"].mean().round(2)
    neighbourhoods = []
    for name, row in centroids.iterrows():
        by_year = {}
        for year in YEARS:
            rent = zone_rent.get((year, row["zona_omi"]))
            by_year[str(year)] = {
                "review_count": int(review_count.get((name, year), 0)),
                "active_listings": int(reviewed_listings.get((name, year), 0)),
                "rent_mid": None if rent is None else float(rent)
            }
        neighbourhoods.append({"name": name, "lat": round(row["lat"], 6), "lng": round(row["lng"], 6), "zona_omi": row["zona_omi"], "by_year": by_year})
    return {"years": YEARS, "neighbourhoods": neighbourhoods}


def write_json(payload: dict, path: Path) -> None:
    """Write a dictionary as indented UTF-8 JSON."""
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved: {path.relative_to(PROJECT_ROOT)}")


def main() -> None:
    """Build metrics.json, milan_data.json and milan_data.js from the cleaned tables."""
    listings, reviews, omi = load_tables()

    timeline = build_timeline(reviews, omi)
    neighbourhoods = build_neighbourhood_table(listings, omi)
    findings = build_findings(listings, timeline, neighbourhoods)
    metrics = {
        "hero": {"listings_snapshot": len(listings), "neighbourhoods": int(listings["neighbourhood"].nunique()), "years_overlap": len(YEARS)},
        "timeline": timeline_records(timeline),
        "findings": findings,
        "neighbourhood": neighbourhoods.to_dict(orient="records"),
        "receipt": build_receipt(listings, omi, timeline, findings)
    }
    map_data = build_map_data(listings, reviews, omi)

    print("=" * 80)
    write_json(metrics, DOCS_DIR / "assets" / "metrics.json")
    write_json(map_data, DOCS_DIR / "milan_data.json")
    js_text = "window.MILAN_DATA = " + json.dumps(map_data, indent=2, ensure_ascii=False) + ";\n"
    (DOCS_DIR / "milan_data.js").write_text(js_text, encoding="utf-8")
    print("Saved: docs/milan_data.js")

    print("=" * 80)
    print("Headline findings")
    for key, value in findings.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    main()
