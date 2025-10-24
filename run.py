#!/usr/bin/env python3
import requests
import re
import json
import os
import sys

# === Config ===
URL = "https://mawaqit.net/ar/msjd-bll-bn-rbh-sh-b-2016500-israel"
HA_API = "http://homeassistant:8123/api/states/sensor.mawaqit_prayer_times"
PRAYER_NAMES = ["fajr", "dhuhr", "asr", "maghrib", "isha"]

# Read Home Assistant token (long-lived)
HASS_TOKEN = "#####Profile >> Security >> Create token########"
if not HASS_TOKEN:
    print("Error: MAWAQIT_TOKEN not set", file=sys.stderr)
    sys.exit(1)

HEADERS = {
    "Authorization": f"Bearer {HASS_TOKEN}",
    "Content-Type": "application/json",
}

# === Functions ===
def fetch_prayer_times():
    """Fetch confData from Mawaqit page."""
    try:
        r = requests.get(URL, timeout=15)
        r.raise_for_status()
        match = re.search(r'confData\s*=\s*(\{.*?\});', r.text, re.DOTALL)
        if match:
            json_text = re.sub(r',\s*}', '}', match.group(1))  # remove trailing commas
            data = json.loads(json_text)
            times = data.get("times", [])
            if len(times) == len(PRAYER_NAMES):
                return dict(zip(PRAYER_NAMES, times))
    except Exception as e:
        print(f"Error fetching confData: {e}", file=sys.stderr)
    return {}

def update_sensor(times):
    """Update main HA sensor with prayer times as attributes."""
    if not times:
        print("No prayer times found!", file=sys.stderr)
        return

    payload = {
        "state": times["fajr"],  # main state = Fajr
        "attributes": times
    }

    try:
        r = requests.post(HA_API, headers=HEADERS, json=payload, timeout=10)
        if r.status_code == 200:
            print(f"Updated sensor successfully: {times}", file=sys.stderr)
        else:
            print(f"Failed to update sensor: {r.status_code} {r.text}", file=sys.stderr)
    except Exception as e:
        print(f"Error posting to HA: {e}", file=sys.stderr)

# === Main ===
if __name__ == "__main__":
    prayer_times = fetch_prayer_times()
    print("Fetched prayer times:", prayer_times, file=sys.stderr)
    update_sensor(prayer_times)
