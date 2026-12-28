# Zodiac eXPERT for Home Assistant (ESPHome)

Read and control a **Zodiac eXPERT** salt chlorinator locally from Home Assistant, with a small ESP32 board and three wires. No cloud.

> [!WARNING]
> Unofficial, and not affiliated with Zodiac or Fluidra. Tested on **one** unit: an eXPERT 12 g/h with pH. The chlorinator runs on mains voltage and controls acid and chlorine, so use this at your own risk. If you are not sure about opening it, ask an electrician.

## What you get

| | |
|---|---|
| **Readings** | pH, water temperature, salt, chlorine output (%), chlorine production (g/h), cell current, cell voltage, cell hours, pH pump hours |
| **Controls** | Chlorine output (0–100 %, steps of 10) and pH setpoint (7.0–7.6) |
| **Alarms** | No flow, check cell, pH too low or high, pH minus tank empty, pH pump stop, water too cold or hot, salt too low or high, any alarm |

Values refresh every 10 seconds. If the chlorinator stops answering, they become unknown instead of keeping old numbers.

## What you need

- Zodiac eXPERT with a **MODBUS B** terminal
- [LILYGO T-CAN485](https://github.com/Xinyuan-LilyGO/T-CAN485) (ESP32 with RS485)
- A USB charger for the board
- Three thin wires, such as alarm cable
- ESPHome 2026.12 or newer

## Wiring

**Switch the chlorinator off at the breaker before you open it.**

| Zodiac, MODBUS B | T-CAN485, RS485 |
|---|---|
| A (+) | A |
| B (−) | B |
| GND | GND |
| +12V | Leave empty |

Keep the wires away from the mains cables inside the case.

## Install

1. Copy `secrets.yaml.example` to `secrets.yaml` and fill in your values.
2. Flash the board over USB the first time:
   ```bash
   esphome run pool-chlorinator.yaml
   ```
3. Home Assistant finds the device by itself. Add it with the API key from your `secrets.yaml`.

No values? Check that A and B are not swapped, then the Modbus address (1 here) and speed (9600 8E1).

## Good to know

- **Readings are only real while the pump runs.** With the pump off, the probes measure the water standing in the pipe.
- **Salt needs about 10 minutes to settle** after chlorine starts, and jumps for a few seconds when the cell reverses. "Salt too high" can flash on for about 10 seconds at the start. Wait 5 minutes before you treat an alarm as real.
- **No flow** is normally on while the pump is off.
- **Do not rely on this for safety.** Keep the chlorinator's own flow switch working, and have its power switched together with the pump, as the manual describes.

## Registers

Only what this config uses. Inputs are read with function 4. Holding registers are read with function 3 and written with function 6.

| Register | Type | Meaning | Scale |
|---|---|---|---|
| `0x20`–`0x2F` | Input | Status and alarm words | bits |
| `0x40` bit 0 | Input | Producing chlorine | |
| `0x41` | Holding | Chlorine output setpoint | 1 % |
| `0x42` | Input | Chlorine output now | 1 % |
| `0x43` | Input | Cell current | 0.01 A |
| `0x44` | Input | Cell voltage | 0.01 V |
| `0x45` | Input | Chlorine production | 0.1 g/h |
| `0x48`–`0x49` | Input | Cell hours, low word first | 1 h |
| `0x51` | Input | pH | 0.01 |
| `0x57` | Holding | pH setpoint | 0.01 |
| `0x5A` | Input | pH pump hours | 1 h |
| `0xB1` | Input | Water temperature | 0.1 °C |
| `0xC1` | Input | Salt | 0.01 g/L |

<details>
<summary>Alarm bits</summary>

| Register | Bit | Alarm |
|---|---|---|
| `0x24` | 0 | No flow |
| `0x25` | 0 | Check cell |
| `0x26` | 0 | pH too low |
| `0x26` | 1 | pH too high |
| `0x26` | 5 | pH minus tank empty |
| `0x26` | 6 | pH pump stop |
| `0x28` | 0 | Water too cold |
| `0x28` | 1 | Water too hot |
| `0x29` | 0 | Salt too low |
| `0x29` | 1 | Salt too high |

</details>

**Seen working on a real unit:** all readings, changing the chlorine output, and the "no flow" and "salt too high" alarms.
**Not confirmed yet:** changing the pH setpoint, and the other alarms. Reports are welcome.

## Credits

The register map comes from [ha-idegis-astralpool](https://github.com/onemanfoundry/ha-idegis-astralpool), which documents the Modbus map of the related Idegis and AstralPool chlorinators. The eXPERT turned out to use the same registers for everything listed here. Thank you!

## License

[MIT](LICENSE)
