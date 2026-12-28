# Zodiac eXPERT in Home Assistant

See and control your Zodiac eXPERT salt chlorinator in Home Assistant. It works over your own Wi-Fi, without a cloud or an account.

![The chlorinator connects to a small board with three thin wires. The board sends everything to Home Assistant over Wi-Fi.](docs/images/overview.png)

**You can see** pH, water temperature, salt, how much chlorine is being made, and alarms such as "no water flow".

**You can change** the chlorine output and the pH target.

## Read this first

![Six safety rules, also listed below.](docs/images/cautions.png)

1. **Power off first.** Switch off the breaker. The screen must be dark before you open the box.
2. **There are 230 V inside.** If you are not sure what you are doing, ask an electrician.
3. **Leave +12V empty.** Only three wires are used.
4. **Keep the thin wires away** from the thick power cables.
5. **Never bypass the flow switch.** Chlorine gas can build up in still water.
6. **pH minus is acid.** Near the hose or bucket, wear gloves and eye protection, and let in fresh air.

> [!WARNING]
> This is a hobby project. It is not made or approved by Zodiac, and it was tested on **one** chlorinator: an eXPERT 12 g/h with pH. You use it at your own risk.

## What you need

- A Zodiac eXPERT with a connector called **MODBUS B** inside
- A [LILYGO T-CAN485](https://github.com/Xinyuan-LilyGO/T-CAN485) board
- A USB charger and cable for the board
- A thin cable with three wires, such as alarm cable
- A flat screwdriver and a 3 mm Allen key
- Home Assistant with ESPHome 2026.12 or newer

## Step 1: Prepare the board

Do this at your desk, before you open anything.

1. In ESPHome, add these four values to your **secrets**. You can copy them from [`secrets.yaml.example`](secrets.yaml.example):

   | Name | What to enter |
   |---|---|
   | `wifi_ssid` | The name of your Wi-Fi |
   | `wifi_password` | Your Wi-Fi password |
   | `fallback_password` | A new password with at least 8 characters |
   | `api_key` | A new key. The [ESPHome website](https://esphome.io/components/api) makes one for you |

2. Create a new device and replace its text with the text from [`pool-chlorinator.yaml`](pool-chlorinator.yaml).
3. Connect the board to your computer with USB and install.
4. Home Assistant now finds the board. Add it. The values stay empty until the wires are connected.

## Step 2: Open the box

![Switch off the power, lift off the front cover, take out the 8 screws, and open the lid to the left.](docs/images/open.png)

1. **Switch off the power** at the breaker. Check that the screen is dark.
2. **Lift off the front cover.** Press the clips at the top open with a flat screwdriver.
3. **Take out the 8 screws** with a 3 mm Allen key.
4. **Open the lid to the left and hold it.** Its wires stay connected, so never let it hang.

## Step 3: Find MODBUS B

![MODBUS B is at the lower left, on the small green board under the black block.](docs/images/find-modbus.png)

There are two similar connectors next to each other. Use the one with **MODBUS B** printed above it.

Are there already four wires in it? They go to the round plug under the box. If you do not use that plug, take a photo and then remove the wires.

## Step 4: Connect three wires

![GND goes to GND, B goes to RS_B, A goes to RS_A, and +12V stays empty.](docs/images/wiring.png)

| Chlorinator (MODBUS B) | Board (T-CAN485) |
|---|---|
| GND | GND |
| B(−) | RS_B |
| A(+) | RS_A |
| +12V | Leave empty |

The order is different on the two sides, so go by the printed names.

## Step 5: Close it and check

1. Put the lid and all 8 screws back.
2. Plug the board into its USB charger.
3. Switch the breaker back on.
4. After about a minute, you should see pH and water temperature in Home Assistant.

Compare them with the chlorinator's own screen. They should match.

## It does not work?

| What you see | What to try |
|---|---|
| The board is offline | Check the USB charger and your Wi-Fi password |
| The board is online, but there are no values | Check that A and B are not swapped, and that you used MODBUS B |
| "No flow" is on | This is normal while the pool pump is off |
| Salt is empty | This is normal while no chlorine is being made |

## Good to know

- **Trust the numbers only while the pump runs.** With the pump off, you see the water standing in the pipe, not the pool.
- **Give it time.** Salt needs about 10 minutes to settle after chlorine starts.
- **"Salt too high" can flash up** for about 10 seconds when chlorine starts. For your own alerts, wait until an alarm has lasted 5 minutes.
- **Do not use this as a safety system.** The chlorinator's own protection must keep working.

## For the curious

<details>
<summary>Files in this project</summary>

| File | What it does |
|---|---|
| `pool-chlorinator.yaml` | The short text you paste into ESPHome |
| `zodiac-expert.yaml` | Everything about the chlorinator |
| `boards/lilygo-t-can485.yaml` | Everything about the board |

For another board, copy the file in `boards`, change the pins and keep the id `rs485`.

</details>

<details>
<summary>Technical details</summary>

Modbus RTU, address 1, 9600 baud, 8E1. Values are read every 10 seconds. Settings are only sent when you change them.

| Register | Type | Meaning | Unit |
|---|---|---|---|
| `0x20` to `0x2F` | Input | Status and alarms | Bits |
| `0x40` bit 0 | Input | Making chlorine | |
| `0x41` | Holding | Chlorine output, target | 1 % |
| `0x42` | Input | Chlorine output, now | 1 % |
| `0x43` | Input | Cell current | 0.01 A |
| `0x44` | Input | Cell voltage | 0.01 V |
| `0x45` | Input | Chlorine production | 0.1 g/h |
| `0x48`, `0x49` | Input | Cell hours, low word first | 1 h |
| `0x51` | Input | pH | 0.01 |
| `0x57` | Holding | pH target | 0.01 |
| `0x5A` | Input | pH pump hours | 1 h |
| `0xB1` | Input | Water temperature | 0.1 °C |
| `0xC1` | Input | Salt | 0.01 g/L |

| Alarm | Register and bit |
|---|---|
| No flow | `0x24` bit 0 |
| Check cell | `0x25` bit 0 |
| pH too low, too high | `0x26` bits 0, 1 |
| pH minus empty | `0x26` bit 5 |
| pH pump stopped | `0x26` bit 6 |
| Water too cold, too hot | `0x28` bits 0, 1 |
| Salt too low, too high | `0x29` bits 0, 1 |

</details>

<details>
<summary>What has been tested</summary>

**Works on a real chlorinator:** all values, changing the chlorine output, and the alarms "no flow" and "salt too high".

**Not tested yet:** changing the pH target, and the other alarms.

Do you have another eXPERT model? Please open an issue and tell me if it works.

</details>

## Thank you

The list of registers comes from [ha-idegis-astralpool](https://github.com/onemanfoundry/ha-idegis-astralpool), a project for related chlorinators. Without it, this would have taken much longer.

License: [MIT](LICENSE)
