"""
Download the raw data used by the notebook into data/raw.

Sources:
- Inside Airbnb, Milan snapshot of 2026-09-19 (CC BY 4.0): listings and reviews summary files.
- OMI rental quotations by zone, semesters 2018-1 to 2024-2, from the Comune di Milano open data portal (CC BY 4.0, source: Agenzia delle Entrate).
"""

import json
from pathlib import Path
from urllib.request import urlopen, urlretrieve

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = PROJECT_ROOT / "data" / "raw"

AIRBNB_SNAPSHOT = "2026-09-19"
AIRBNB_BASE_URL = f"https://data.insideairbnb.com/italy/lombardy/milan/{AIRBNB_SNAPSHOT}/visualisations"
AIRBNB_FILES = {"listings.csv": "listings_milan.csv", "reviews.csv": "reviews_milan.csv"}

CKAN_API_URL = "https://dati.comune.milano.it/api/3/action/package_show?id="
OMI_DATASETS = {
    "2018_1": "ds2027-quotazioni-immobiliari-omi-locazione-semestre-2018-1",
    "2018_2": "ds2024-quotazioni-immobiliari-omi-locazione-semestre-2018-2",
    "2019_1": "ds2021-quotazioni-immobiliari-omi-locazione-semestre-2019-1",
    "2019_2": "ds2017-quotazioni-immobiliari-omi-locazione-semestre-2019-2",
    "2020_1": "ds2013-quotazioni-immobiliari-omi-locazione-semestre-2020-1",
    "2020_2": "ds2010-quotazioni-immobiliari-omi-locazione-semestre-2020-2",
    "2021_1": "ds2007-quotazioni-immobiliari-omi-locazione-semestre-2021-1",
    "2021_2": "ds1995-quotazioni-immobiliari-omi-locazione-semestre-2021-2",
    "2022_1": "ds2090-quotazioni-immobiliari-omi-locazione-semestre-2022-1",
    "2022_2": "ds2349-quotazioni-immobiliari-omi-locazione-semestre-2022-2",
    "2023_1": "ds2631-quotazioni-immobiliari-omi-locazione-semestre-2023-1",
    "2023_2": "ds2736-quotazioni-immobiliari-omi-locazione-semestre-2023-2",
    "2024_1": "ds2833-quotazioni-immobiliari-omi-locazione-semestre-2024-1",
    "2024_2": "ds2939-quotazioni-immobiliari-omi-locazione-semestre-2024-2"
}


def download_file(url: str, target_path: Path) -> None:
    """Download one file unless it already exists."""
    if target_path.exists():
        print(f"Skipped (already present): {target_path.name}")
        return
    urlretrieve(url, target_path)
    print(f"Downloaded: {target_path.name}")


def find_csv_url(dataset_id: str) -> str:
    """Return the download URL of the single CSV resource of a CKAN dataset."""
    with urlopen(CKAN_API_URL + dataset_id) as response:
        package = json.load(response)
    csv_urls = [resource["url"] for resource in package["result"]["resources"] if resource["format"].upper() == "CSV"]
    if len(csv_urls) != 1:
        raise ValueError(f"Expected one CSV resource in {dataset_id}, found {len(csv_urls)}")
    return csv_urls[0]


def main() -> None:
    """Download the Inside Airbnb and OMI files into data/raw."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    print("=" * 80)
    print(f"Inside Airbnb Milan, snapshot {AIRBNB_SNAPSHOT}")
    for source_name, target_name in AIRBNB_FILES.items():
        download_file(f"{AIRBNB_BASE_URL}/{source_name}", RAW_DIR / target_name)

    print("=" * 80)
    print("OMI rental quotations, Comune di Milano open data")
    for semester, dataset_id in OMI_DATASETS.items():
        target_path = RAW_DIR / f"quotazioni_omi_locazione_{semester}.csv"
        if target_path.exists():
            print(f"Skipped (already present): {target_path.name}")
            continue
        download_file(find_csv_url(dataset_id), target_path)


if __name__ == "__main__":
    main()
