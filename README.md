# 🕌 Mawaqit Prayer Times Add-on for Home Assistant

A simple local Home Assistant add-on that fetches daily prayer times directly from **Mawaqit.net**, updates a Home Assistant sensor (`sensor.mawaqit_prayer_times`), and triggers prayer call automations automatically through MPD (Music Player Daemon) or any supported media player.

---

## 📦 Installation

1. Go to **Settings → Add-ons → Add-on Store**.
2. Click the **⋮ (three dots)** in the top-right corner → **Repositories**.
3. Add the local repository path (e.g., `/addons/mawaqit_prayer_times`).
4. Click **Add** → find the add-on named **"Mawaqit Prayer Times"**.
5. Click **Install** and then **Start** once installation completes.

---

## ⚙️ Configuration

The add-on has **no user configuration** — just ensure the following:

### 1. Set your mosque link

Edit the `run.py` file and update the `URL` with your mosque’s Mawaqit page URL.

```python
URL = "https://mawaqit.net/ar/YOUR-MOSQUE-PAGE"
```

### 2. Add your Home Assistant Long-Lived Token

In the same file, replace the placeholder line:

```python
HASS_TOKEN = "#####Profile >> Security >> Create token########"
```

with your actual **Home Assistant long-lived access token**.

> 🧩 You can create one in: **Profile → Long-Lived Access Tokens → Create Token**

---

## 🧠 How It Works

- Every day at **00:01**, the add-on fetches new times from Mawaqit.
- It updates `sensor.mawaqit_prayer_times` in Home Assistant.
- Each prayer time is exposed via individual template sensors:
  - `sensor.fajr_time`
  - `sensor.dhuhr_time`
  - `sensor.asr_time`
  - `sensor.maghrib_time`
  - `sensor.isha_time`
- Automations trigger when the system time matches a prayer time, and start playback for that prayer via **MPD**.

---

## 🕰️ Example Automations

Defined in `automations.yaml`, each prayer triggers audio playback via `media_player.music_player_daemon`.

Example (for Fajr):

```yaml
- alias: Fajr Prayer
  trigger:
    - platform: template
      value_template: "{{ now().strftime('%H:%M') == states('sensor.fajr_time') }}"
  action:
    - service: media_player.volume_set
      data:
        entity_id: media_player.music_player_daemon
        volume_level: 0.4
    - service: media_player.select_source
      data:
        entity_id: media_player.music_player_daemon
        source: Fajr
```

---

## 🔁 Daily Update Automation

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
```

---

## 🧩 configuration.yaml

```yaml
sensor:
  - platform: template
    sensors:
      fajr_time:
        value_template: "{{ state_attr('sensor.mawaqit_prayer_times', 'fajr') }}"
      dhuhr_time:
        value_template: "{{ state_attr('sensor.mawaqit_prayer_times', 'dhuhr') }}"
      asr_time:
        value_template: "{{ state_attr('sensor.mawaqit_prayer_times', 'asr') }}"
      maghrib_time:
        value_template: "{{ state_attr('sensor.mawaqit_prayer_times', 'maghrib') }}"
      isha_time:
        value_template: "{{ state_attr('sensor.mawaqit_prayer_times', 'isha') }}"
```

---

## 🧾 Files Included

| File                 | Description                                    |
| -------------------- | ---------------------------------------------- |
| `run.py`             | Main script fetching and updating prayer times |
| `Dockerfile`         | Defines container environment for the add-on   |
| `config.json`        | Home Assistant add-on manifest                 |
| `automations.yaml`   | Example automations for each prayer            |
| `configuration.yaml` | Template sensors to expose prayer times        |

---

## ✅ Tested Environment

- Home Assistant OS 15.2
- Python 3.11 (inside add-on container)
- Local MPD music player integration

---

## 💡 Notes

- The add-on **runs locally** and does **not** require an API key.
- You can manually trigger updates from Developer Tools → Services → `hassio.addon_start`.

---

## 🕋 Credits

- **Data Source:** [Mawaqit.net](https://mawaqit.net)
- **Integration by:** Mohammad Faur & GPT
