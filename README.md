# 🕌 Mawaqit Prayer Times Add-on for Home Assistant (v1.0.0)

A **modern, fully local Home Assistant add-on** that fetches daily prayer times directly from **Mawaqit.net**, updates sensors, and triggers prayer call automations automatically.

This upgraded version includes **input helpers**, **active prayer tracking**, and a **beautiful custom Lovelace card**.

---

## 📦 Features

* Fetches prayer times **daily from Mawaqit.net** (no API key required)
* Updates a **central sensor**: `sensor.mawaqit_prayer_times`
* Exposes **individual template sensors** for each prayer:

  * `sensor.fajr_time`
  * `sensor.dhuhr_time`
  * `sensor.asr_time`
  * `sensor.maghrib_time`
  * `sensor.isha_time`
* Uses **input_datetime helpers** for automation triggers → robust, timezone-aware
* Tracks **active prayer** using `input_select.active_prayer` for automations and UI
* Beautiful **custom Lovelace card** (`prayer-table-card.js`) with:

  * RTL Arabic layout
  * Frosted glass & glow effect
  * Scroll-to-active prayer
  * Color-coded, icon-enhanced rows
* Works on multiple architectures: `amd64`, `armv7`, `aarch64`
* Fully **local & lightweight** (Docker container with Python 3 & Requests)

---

## 📦 Installation

1. Go to **Settings → Add-ons → Add-on Store**.
2. Click the **⋮ (three dots)** → **Repositories**.
3. Add your local repository path, e.g., `/addons/mawaqit_prayer_times`.
4. Click **Add** → find **Mawaqit Prayer Times**.
5. Click **Install**, then **Start** once done.

---

## ⚙️ Configuration

### 1️⃣ Set Mosque URL

Edit `run.py` and set your mosque’s Mawaqit page URL:

```python
URL = "https://mawaqit.net/ar/YOUR-MOSQUE-PAGE"
```

### 2️⃣ Add Home Assistant Long-Lived Token

Replace placeholder with your token:

```python
HASS_TOKEN = "YOUR_LONG_LIVED_TOKEN"
```

> Create one in **Profile → Long-Lived Access Tokens → Create Token**

---

## 🕹 Home Assistant Setup

### 1️⃣ Input Helpers

Defined in `configuration.yaml`:

```yaml
input_select:
  active_prayer:
    name: Active Prayer
    options:
      - Fajr
      - Dhuhr
      - Asr
      - Maghrib
      - Isha
      - None

input_datetime:
  fajr_time_helper:
    name: 'Fajr Helper'
    has_date: false
    has_time: true
    initial: '06:00:00'
  dhuhr_time_helper:
    name: 'Dhuhr Helper'
    has_date: false
    has_time: true
    initial: '12:00:00'
  asr_time_helper:
    name: 'Asr Helper'
    has_date: false
    has_time: true
    initial: '15:00:00'
  maghrib_time_helper:
    name: 'Maghrib Helper'
    has_date: false
    has_time: true
    initial: '17:00:00'
  isha_time_helper:
    name: 'Isha Helper'
    has_date: false
    has_time: true
    initial: '19:00:00'
```

### 2️⃣ Template Sensors

Include `template.yaml`:

```yaml
template: !include template.yaml
```

These create individual sensors for each prayer, timezone-aware and ready for automations.

---

## ⚡ Automations

Defined in `automations.yaml`.

* Trigger at **input_datetime helpers**
* Set **volume**, **media source**, and **active prayer**
* Fajr clears after **1h20m**, Isha resets at midnight

Example (Fajr):

```yaml
- alias: Fajr Prayer
  trigger:
    - platform: time
      at: input_datetime.fajr_time_helper
  action:
    - service: media_player.volume_set
      target:
        entity_id: media_player.music_player_daemon
      data:
        volume_level: 0.4
    - service: media_player.select_source
      target:
        entity_id: media_player.music_player_daemon
      data:
        source: Fajr
    - service: input_select.select_option
      target:
        entity_id: input_select.active_prayer
      data:
        option: Fajr
    - delay:
        hours: 1
        minutes: 20
    - service: input_select.select_option
      target:
        entity_id: input_select.active_prayer
      data:
        option: None
```

Daily update automation:

```yaml
- alias: Update Prayer Times Daily
  trigger:
    - platform: time
      at: '00:01:00'
    - platform: homeassistant
      event: start
  action:
    - service: hassio.addon_start
      data:
        addon: local_mawaqit_prayer_times
    - delay: 00:00:10
    - service: input_datetime.set_datetime
      target:
        entity_id: input_datetime.fajr_time_helper
      data:
        time: '{{ states(''sensor.fajr_time'') }}:00'
    # Repeat for other prayers
```

---

## 💻 Lovelace UI — Custom Card

### 1️⃣ Add Resources

Go to **Settings → Lovelace → Resources** and add:

```
/local/prayer-table-card.js
type: module
```

### 2️⃣ Add Card to Dashboard

```yaml
type: custom:prayer-table-card
```

* Displays **all prayers**
* Highlights **active prayer**
* Scrolls automatically
* RTL & visually polished

> Place the JS file under `www/prayer-table-card.js` in Home Assistant.

---

## 🧠 How It Works

* **Daily at 00:01** (or HA start) → add-on fetches prayer times.
* Updates `sensor.mawaqit_prayer_times`.
* **Input_datetime helpers** are updated for automation triggers.
* **Active prayer** is tracked via `input_select.active_prayer`.
* Media is triggered via **MPD** (or any HA media player).
* Lovelace card highlights the current prayer in real-time.

---

## 🗂 Files Included

| File                   | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `run.py`               | Fetches and updates prayer times                 |
| `Dockerfile`           | Container environment for add-on                 |
| `config.json`          | Home Assistant add-on manifest                   |
| `automations.yaml`     | Example automations for prayers                  |
| `configuration.yaml`   | Input helpers (`input_datetime`, `input_select`) |
| `template.yaml`        | Template sensors for each prayer                 |
| `prayer-table-card.js` | Custom Lovelace card                             |

---

## ✅ Tested Environment

* Home Assistant OS 15.2
* Python 3.11 (inside add-on container)
* Local MPD music player integration
* Tested on AMD64 and ARM devices

---

## 💡 Notes

* **Fully local** — no Mawaqit API key needed.
* Can manually trigger updates via **Developer Tools → Services → ****hassio.addon_start**
* Volume and media source are configurable per prayer in automations.
* Active prayer tracking allows UI card to highlight the current prayer dynamically.

---

## 🕋 Credits

* **Data Source:** [Mawaqit.net](https://mawaqit.net)
* **Integration & UI:** Mohammad Faur & GPT
