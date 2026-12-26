# UDP Sensor Listener

Ingests smart-bin sensor packets into PostgreSQL for CityLinks.

Gateways forward bin readings as plain-text UDP packets:

| Packet | Meaning | Database update |
|---|---|---|
| `full` / `half` / `empty` | Fill level (via LoRa) | `trash_bins.status` |
| `true` / `false` | Fire alarm (via 433 MHz) | `trash_bins.fire_alarm` |

## Run

```bash
cp .env.example .env   # FILL_ME: DB credentials + TARGET_BIN_ID
pip install -r requirements.txt
set -a; source .env; set +a
python udp_listener.py
```

Listens on `UDP_IP:UDP_PORT` (default `0.0.0.0:53727`) and updates the single
bin row identified by `TARGET_BIN_ID` (pilot setup).

Test without hardware:

```bash
echo -n "full" | nc -u -w1 127.0.0.1 53727
```

## TODO

- [ ] Include the bin id in the packet payload (multi-bin support)
- [ ] Authenticate packets (shared secret / HMAC) — currently plain text
- [ ] Structured logging instead of `print`
