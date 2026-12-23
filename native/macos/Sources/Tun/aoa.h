#pragma once
#include <stdint.h>

/* These six strings are the AOA identity. accessory_filter.xml and
   AoaIdentity.kt must use the same manufacturer, model, and version. */
#define SPEFI_AOA_MANUFACTURER "Spefi"
#define SPEFI_AOA_MODEL "Tether"
#define SPEFI_AOA_DESCRIPTION "USB tether"
#define SPEFI_AOA_VERSION "1"
#define SPEFI_AOA_URI ""
#define SPEFI_AOA_SERIAL "spefi-1"

typedef struct SpefiAoa SpefiAoa;

/*
 * Return codes for spefi_aoa_connect:
 *   0: connected (*out is non-NULL)
 *   1: no Android USB data device answered AOA 51->53
 *   2: AOA switch started or failed before accessory appeared
 *   3: accessory (18d1:2d00..2d05) enumerated, but device/interface claim failed
 */
int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len);
void spefi_aoa_close(SpefiAoa *dev);
/*
 * Return codes for spefi_aoa_reset:
 *   1: accessory found and USBDeviceReEnumerate succeeded
 *   0: no accessory found in USB tree
 *  -1: accessory found, USBDeviceReEnumerate failed (*kr_out set to IOReturn)
 */
int spefi_aoa_reset(int *kr_out);
/* >0 bytes, 0 on timeout, <0 on unplug or I/O error. */
int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms, int *kr_out);
int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms, int *kr_out);
int spefi_aoa_abort_write(SpefiAoa *dev);
