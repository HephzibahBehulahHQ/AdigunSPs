# ESP32 USB sketch

Open or compile this **complete folder**. It contains:

- `esp32-usb.ino`: the required matching Arduino primary sketch and an incomplete-folder check.
- `esp32-usb.cpp`: the real firmware implementation, including its explicit Arduino and device-header includes.
- `heartbeat-window.h`: heartbeat expiry state used by the implementation.

Arduino builds the `.cpp` file alongside the primary sketch. Do not copy or download only the `.ino` file: an incomplete folder intentionally fails compilation instead of producing an empty sketch. Keep all three source files together when exporting or sharing the sketch.

The existing firmware workflow pins Arduino CLI 1.2.2, ESP32 Arduino core 3.3.0 and ArduinoJson 7.4.2, and compiles:

```sh
arduino-cli compile --fqbn esp32:esp32:esp32 firmware/esp32-usb
```

This layout exposes the actual program as a standard C++ translation unit for source-analysis tools. It does **not** by itself prove a successful CodeQL scan. Current-source security analysis remains pending separate verified extraction/analysis; no languages or security checks are removed by this change.

Compilation and source analysis do not establish physical safety or bench acceptance. The existing firmware behavior and [hardware boundaries](../../docs/architecture.md#usb-firmware-contract) remain unchanged.
