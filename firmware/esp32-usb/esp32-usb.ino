// Open or compile this entire sketch folder, not this file alone.
// Arduino compiles the implementation in esp32-usb.cpp alongside this entry.
#if !__has_include("esp32-usb.cpp") || !__has_include("heartbeat-window.h")
#error "Incomplete sketch: keep esp32-usb.cpp and heartbeat-window.h in this folder."
#endif
