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

/* 0 on success. On failure *out is NULL and err is a short message. */
int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len);
void spefi_aoa_close(SpefiAoa *dev);
void spefi_aoa_reset(void);
/* >0 bytes, 0 on timeout, <0 on unplug or I/O error. */
int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms);
int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms);
/* Last WritePipeTO status. 0 is kIOReturnSuccess. */
int spefi_aoa_last_kr(SpefiAoa *dev);
