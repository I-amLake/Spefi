# Spefi native interface

The status line answers whether the link is ready. The hero shows the latest five-second speed and delivery reading. The main action stays outside the details and settings drawers. Keep technical language out of the primary action.

## Palette

Use system appearance until the first explicit choice. macOS stores `spefi.appearance` in UserDefaults. Android stores `dark` in the `appearance` preferences. The system bars follow the selected appearance. Keep the original Spefi mark on its dark tile in both modes.

| Token | Light | Dark |
| --- | --- | --- |
| `canvas` | `#F5F6F8` | `#111215` |
| `surface` | `#FFFFFF` | `#191B20` |
| `surface_subtle` | `#F0F2F5` | `#21242B` |
| `hairline` | `#E2E5EA` | `#262932` |
| `ink_primary` | `#111317` | `#F4F5F8` |
| `ink_secondary` | `#646B78` | `#8E95A3` |
| `cta_fill` | `#111317` | `#F4F5F8` |
| `cta_ink` | `#FFFFFF` | `#111215` |
| `live` | `#10B981` | `#10B981` |
| `live_tint` | `#ECFDF5` | `#0E2A20` |
| `live_ink` | `#047857` | `#6EE7B7` |
| `caution` | `#D97706` | `#F59E0B` |
| `drop` | `#DC2626` | `#F43F5E` |
| `update_fill` | `#FEF3C7` | `#2B2112` |
| `update_border` | `#F59E0B` | `#925814` |
| `update_ink` | `#92400E` | `#FBBF24` |
| `brand_orange` | `#EE8F10` | `#EE8F10` |
| `brand_blue` | `#3EB4F7` | `#3EB4F7` |

Use the live tint with the darker green ink for small text on pale backgrounds. Thresholds are inclusive at 90% for green and 60% for amber. Below 60%, use the drop color and show “Weak signal” with a cable and mobile signal check. Keep the percentage visible so color is never the only cue. The wave is an animated, relative history of local meter readings. It has no absolute vertical scale. The dot marks the current end. USB RTT is the rolling five-second median Mac–phone relay round trip in milliseconds. A dash means the measurement is unavailable. Internet ping requires a separate measurement.

## Layout and type

| Role | macOS, pt | Android, sp |
| --- | --- | --- |
| Speed | 30 bold | 32 bold |
| Headline | 16 semibold | 18 bold |
| Card title or action | 14 semibold | 15 bold |
| Body | 13 medium | 14 medium |
| Caption or pill | 11.5 medium | 12 medium |

Use system SF on macOS and Roboto or sans-serif-medium on Android. Use tabular live numbers and −0.02 em tracking on headlines and speed. Leave room for the unit and full diagnostic labels. Truncate carrier names only in the compact status and show their full value in details when supplied.

The Mac panel is 320 pt wide. Use 14 pt outer and card padding, 10 pt gaps, a 20 pt shell radius, 14 pt cards and 12 pt action corners. Anchor the panel at the menu bar and scroll overflow on short screens. Android uses 16 dp margins and padding, 12 dp gaps, 16 dp cards and 14 dp action corners. Allow 48 dp or more per touch target. Keep the bottom action outside the scrolling content. Use thin borders and rounded status and theme pills. Keep the Background running switch directly below the sharing action and refresh it from Android battery settings on return. Place an available update directly above the action in a 36 dp pill with a 48 dp tap target. Keep the five-second interval out of the delivery label.

## Motion and lifecycle

- On Android 12 and later, use a plain canvas for the system splash and start the branded reveal at handoff. Reveal the logo over a blurred or translucent backdrop in about 640 ms. Service initialization proceeds independently.
- Cross-fade the palette over 220 ms with a spring-like moving knob. Press actions scale to 0.97. Swap status labels in 180 ms and move changing numerals vertically while the unit stays on the baseline.
- Interpolate samples over about half a second. Advance dashes at display cadence and shimmer the energized edge only during traffic. Use a 240 ms edge reveal, a soft status pulse and a rim sweep while connecting.
- Rotate disclosure chevrons and animate drawer height. Give errors one 260 ms horizontal shake. Bring in updates once, with a progress treatment only when the app owns the download. Android hands the download to the browser.
- With Reduce Motion or disabled system animators, use immediate changes and static samples. Pause timelines when the Mac panel closes. Stop Android callbacks and animators in onStop. Never run a hidden chart in Settings.

## Feedback

Both apps use the same short WAV files. Run python3 native/feedback/render.py to regenerate them. The Mac plays the connection cue only for an explicit start or restart followed by a live link while the panel is open. Android confirms its own successful start with haptics. Automatic retries, updates and meter changes stay silent. Local sound and motion settings persist independently on each device. Android also stores a haptics preference. Feedback never requests audio focus or runs in the tether service.

## Shared vocabulary

| State or action | Mac | Android |
| --- | --- | --- |
| Idle | Disconnected · Plug in USB-C | Disconnected · Plug in your Mac |
| Start | Start Tethering | Start sharing |
| Pending | Connecting… / Restarting… | Starting… / Allow USB access |
| Waiting | Connecting… | Finding 5G… / Ready for Mac |
| Connected | Live · carrier or 5G | Live · 5G |
| Speed | Throughput | Sent to Mac |
| Delivery | Percentage | Percentage |
| Details | Streams · USB-C Direct | Delivery · Active streams |
| Degraded | Weak signal | Weak signal |
| Stop | Disconnect | Stop sharing |
| Retry | Retry USB | Retry USB |
| Advanced | Settings | Settings |
| Debug | Debug cable mode | Debug cable mode |
| Upgrade | ↑ Update with version | ↑ Update with version |

Keep USB RTT in expanded details. Show byte counts, queue peaks and maximum waits only in Android Settings. These are session counters. Keep the five-second delivery meter separate. A successful USB write does not imply that a remote internet endpoint received the data.
