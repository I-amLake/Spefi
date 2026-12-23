#include "aoa.h"

#include <CoreFoundation/CoreFoundation.h>
#include <IOKit/IOCFPlugIn.h>
#include <IOKit/IOKitLib.h>
#include <IOKit/usb/IOUSBLib.h>
#include <IOKit/usb/USB.h>

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
#include <pthread.h>

#define GOOGLE_VID 0x18D1
#define APPLE_VID 0x05AC

static int64_t monotonic_ms(void) {
    struct timespec ts;
    if (clock_gettime(CLOCK_UPTIME_RAW, &ts) != 0) return 0;
    return (int64_t)ts.tv_sec * 1000 + (int64_t)(ts.tv_nsec / 1000000);
}

struct SpefiAoa {
    IOUSBDeviceInterface500 **dev;
    IOUSBInterfaceInterface500 **intf;
    UInt8 in_pipe;
    UInt8 out_pipe;
    pthread_mutex_t mu;
    int refs;
    int closed;
};

/* refs starts at 1 for the owner. In-flight read/write take another ref so
   close can AbortPipe without freeing the interface under IOKit. */

static void set_err(char *err, int err_len, const char *msg) {
    if (err == NULL || err_len <= 0) return;
    snprintf(err, (size_t)err_len, "%s", msg);
}

static int vid_pid(io_service_t service, int *vid, int *pid) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBVendorID), kCFAllocatorDefault, 0);
    CFTypeRef p = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBProductID), kCFAllocatorDefault, 0);
    int ok = 0;
    if (v && p && CFGetTypeID(v) == CFNumberGetTypeID() && CFGetTypeID(p) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, vid);
        CFNumberGetValue((CFNumberRef)p, kCFNumberSInt32Type, pid);
        ok = 1;
    }
    if (v) CFRelease(v);
    if (p) CFRelease(p);
    return ok;
}

static int is_accessory_pid(int pid) {
    return pid >= 0x2D00 && pid <= 0x2D05;
}

static int is_non_phone_class(io_service_t service) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBDeviceClass), kCFAllocatorDefault, 0);
    int cls = -1;
    if (v && CFGetTypeID(v) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, &cls);
    }
    if (v) CFRelease(v);
    switch (cls) {
        case kUSBHubClass:
        case kUSBAudioInterfaceClass:
        case kUSBHIDInterfaceClass:
        case kUSBPrintingInterfaceClass:
        case kUSBMassStorageInterfaceClass:
        case kUSBVideoInterfaceClass:
            return 1;
        default:
            return 0;
    }
}

static IOUSBDeviceInterface500 **open_device(io_service_t service, int seize, IOReturn *kr_out) {
    IOCFPlugInInterface **plugin = NULL;
    SInt32 score = 0;
    IOUSBDeviceInterface500 **dev = NULL;
    IOReturn kr = IOCreatePlugInInterfaceForService(service, kIOUSBDeviceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score);
    if (kr != kIOReturnSuccess || plugin == NULL) {
        if (kr_out) *kr_out = kr;
        return NULL;
    }
    (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBDeviceInterfaceID500), (LPVOID *)&dev);
    (*plugin)->Release(plugin);
    if (dev == NULL) {
        if (kr_out) *kr_out = kIOReturnNoDevice;
        return NULL;
    }
    kr = seize ? (*dev)->USBDeviceOpenSeize(dev) : (*dev)->USBDeviceOpen(dev);
    if (kr_out) *kr_out = kr;
    if (kr != kIOReturnSuccess) {
        (*dev)->Release(dev);
        return NULL;
    }
    return dev;
}

static void close_device(IOUSBDeviceInterface500 **dev) {
    if (dev == NULL) return;
    (*dev)->USBDeviceClose(dev);
    (*dev)->Release(dev);
}

static IOReturn control(IOUSBDeviceInterface500 **dev, UInt8 request_type, UInt8 request, UInt16 index, void *data, UInt16 length) {
    IOUSBDevRequestTO req;
    memset(&req, 0, sizeof(req));
    req.bmRequestType = request_type;
    req.bRequest = request;
    req.wValue = 0;
    req.wIndex = index;
    req.wLength = length;
    req.pData = data;
    req.noDataTimeout = 300;
    req.completionTimeout = 800;
    return (*dev)->DeviceRequestTO(dev, &req);
}

static int get_protocol(IOUSBDeviceInterface500 **dev, UInt16 *version) {
    UInt16 value = 0;
    IOReturn kr = control(
        dev,
        USBmakebmRequestType(kUSBIn, kUSBVendor, kUSBDevice),
        51,
        0,
        &value,
        sizeof(value));
    if (kr != kIOReturnSuccess) return 0;
    *version = value;
    return value >= 1;
}

static int send_identity(IOUSBDeviceInterface500 **dev) {
    const char *strings[6] = {
        SPEFI_AOA_MANUFACTURER,
        SPEFI_AOA_MODEL,
        SPEFI_AOA_DESCRIPTION,
        SPEFI_AOA_VERSION,
        SPEFI_AOA_URI,
        SPEFI_AOA_SERIAL,
    };
    UInt8 out_type = USBmakebmRequestType(kUSBOut, kUSBVendor, kUSBDevice);
    for (UInt16 i = 0; i < 6; i++) {
        if (strings[i][0] == '\0') continue;
        /* AOA wants the trailing NUL inside wLength. */
        UInt16 len = (UInt16)(strlen(strings[i]) + 1);
        if (control(dev, out_type, 52, i, (void *)strings[i], len) != kIOReturnSuccess) return 0;
    }
    if (control(dev, out_type, 53, 0, NULL, 0) != kIOReturnSuccess) return 0;
    return 1;
}

/* Returns 1 if a phone was switched, -1 if an Android device answered AOA 51
   but identity/start (52/53) failed, or 0 otherwise. The device handle is
   closed before return so the kernel can drop the old enumeration. */
static int switch_one(io_service_t service) {
    int vid = 0, pid = 0;
    if (!vid_pid(service, &vid, &pid)) return 0;
    if (vid == APPLE_VID || vid == 0) return 0;
    if (is_non_phone_class(service)) return 0;
    if (is_accessory_pid(pid) && vid == GOOGLE_VID) return 0;
    /* Open without seizing first. Only seize if a driver already holds a
       candidate composite/vendor device (e.g. Android File Transfer). */
    IOUSBDeviceInterface500 **dev = open_device(service, 0, NULL);
    if (dev == NULL) dev = open_device(service, 1, NULL);
    if (dev == NULL) return 0;
    UInt16 version = 0;
    int result = 0;
    if (get_protocol(dev, &version) && version >= 1) {
        result = send_identity(dev) ? 1 : -1;
    }
    close_device(dev);
    return result;
}

static IOUSBInterfaceInterface500 **claim_interface0(
    IOUSBDeviceInterface500 **dev,
    UInt8 *in_pipe,
    UInt8 *out_pipe,
    IOReturn *kr_out
) {
    if (kr_out) *kr_out = kIOReturnNotFound;
    UInt8 config = 0;
    (*dev)->GetConfiguration(dev, &config);
    if (config != 1) (*dev)->SetConfiguration(dev, 1);

    IOUSBFindInterfaceRequest find;
    find.bInterfaceClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceSubClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceProtocol = kIOUSBFindInterfaceDontCare;
    find.bAlternateSetting = kIOUSBFindInterfaceDontCare;
    io_iterator_t iter = 0;
    IOReturn iter_kr = (*dev)->CreateInterfaceIterator(dev, &find, &iter);
    if (iter_kr != kIOReturnSuccess) {
        if (kr_out) *kr_out = iter_kr;
        return NULL;
    }

    IOUSBInterfaceInterface500 **found = NULL;
    io_service_t svc;
    while ((svc = IOIteratorNext(iter))) {
        IOCFPlugInInterface **plugin = NULL;
        SInt32 score = 0;
        IOUSBInterfaceInterface500 **intf = NULL;
        if (IOCreatePlugInInterfaceForService(svc, kIOUSBInterfaceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) == kIOReturnSuccess && plugin != NULL) {
            (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBInterfaceInterfaceID500), (LPVOID *)&intf);
            (*plugin)->Release(plugin);
        }
        IOObjectRelease(svc);
        if (intf == NULL) continue;
        UInt8 number = 0xFF;
        (*intf)->GetInterfaceNumber(intf, &number);
        if (number != 0) {
            (*intf)->Release(intf);
            continue;
        }
        IOReturn kr = (*intf)->USBInterfaceOpen(intf);
        if (kr != kIOReturnSuccess) kr = (*intf)->USBInterfaceOpenSeize(intf);
        if (kr != kIOReturnSuccess) {
            if (kr_out) *kr_out = kr;
            (*intf)->Release(intf);
            continue;
        }
        UInt8 pipes = 0;
        (*intf)->GetNumEndpoints(intf, &pipes);
        UInt8 in_ref = 0, out_ref = 0;
        for (UInt8 pipe = 1; pipe <= pipes; pipe++) {
            UInt8 direction = 0, ep = 0, transfer = 0, interval = 0;
            UInt16 packet = 0;
            if ((*intf)->GetPipeProperties(intf, pipe, &direction, &ep, &transfer, &packet, &interval) != kIOReturnSuccess) continue;
            if (transfer != kUSBBulk) continue;
            if (direction == kUSBIn) in_ref = pipe;
            else if (direction == kUSBOut) out_ref = pipe;
        }
        if (in_ref == 0 || out_ref == 0) {
            if (kr_out) *kr_out = kIOReturnNotFound;
            (*intf)->USBInterfaceClose(intf);
            (*intf)->Release(intf);
            continue;
        }
        *in_pipe = in_ref;
        *out_pipe = out_ref;
        if (kr_out) *kr_out = kIOReturnSuccess;
        found = intf;
        break;
    }
    IOObjectRelease(iter);
    return found;
}

static uint32_t device_location(io_service_t svc) {
    CFTypeRef value = IORegistryEntryCreateCFProperty(svc, CFSTR("locationID"), kCFAllocatorDefault, 0);
    int64_t number = 0;
    if (value && CFGetTypeID(value) == CFNumberGetTypeID())
        CFNumberGetValue((CFNumberRef)value, kCFNumberSInt64Type, &number);
    if (value) CFRelease(value);
    return (uint32_t)number;
}

static IOUSBDeviceInterface500 **find_accessory_device(int *seen, IOReturn *kr_out, uint64_t *entry_id_out, uint32_t *location) {
    CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
    io_iterator_t iter = 0;
    if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) return NULL;
    io_service_t svc;
    IOUSBDeviceInterface500 **dev = NULL;
    while ((svc = IOIteratorNext(iter))) {
        int vid = 0, pid = 0;
        if (vid_pid(svc, &vid, &pid) && vid == GOOGLE_VID && is_accessory_pid(pid)) {
            if (seen != NULL) *seen = 1;
            IOReturn kr = kIOReturnSuccess;
            dev = open_device(svc, 1, &kr);
            if (dev == NULL) dev = open_device(svc, 0, &kr);
            if (dev != NULL && entry_id_out != NULL) {
                *location = device_location(svc);
                uint64_t eid = 0;
                if (IORegistryEntryGetRegistryEntryID(svc, &eid) == kIOReturnSuccess) {
                    *entry_id_out = eid;
                }
            }
            if (dev == NULL && kr_out != NULL) *kr_out = kr;
        }
        IOObjectRelease(svc);
        if (dev != NULL) break;
    }
    IOObjectRelease(iter);
    return dev;
}

// An empty bus or failed scan is not evidence that the phone is ready.
static uint64_t replacement_at(uint32_t location, uint64_t old_id, int *normal) {
    io_iterator_t iter = 0;
    if (!location || IOServiceGetMatchingServices(kIOMainPortDefault,
        IOServiceMatching(kIOUSBDeviceClassName), &iter) != kIOReturnSuccess) return 0;
    io_service_t svc;
    uint64_t replacement = 0;
    int invalid = 0;
    while ((svc = IOIteratorNext(iter))) {
        if (device_location(svc) == location) {
            uint64_t eid = 0;
            int vid = 0, pid = 0;
            if (IORegistryEntryGetRegistryEntryID(svc, &eid) != kIOReturnSuccess ||
                !eid || eid == old_id || replacement || !vid_pid(svc, &vid, &pid)) {
                invalid = 1;
            } else if (vid == GOOGLE_VID && is_accessory_pid(pid)) {
                replacement = eid;
            } else if (vid && vid != APPLE_VID && !is_non_phone_class(svc)) {
                replacement = eid;
                *normal = 1;
            }
        }
        IOObjectRelease(svc);
    }
    if (!IOIteratorIsValid(iter)) invalid = 1;
    IOObjectRelease(iter);
    return invalid ? 0 : replacement;
}

int spefi_aoa_reset(int *kr_out) {
    if (kr_out) *kr_out = kIOReturnSuccess;
    IOReturn open_kr = kIOReturnSuccess;
    int seen = 0;
    uint64_t old_entry_id = 0;
    uint32_t location = 0;
    IOUSBDeviceInterface500 **dev = find_accessory_device(&seen, &open_kr, &old_entry_id, &location);
    if (dev == NULL) {
        if (seen) {
            if (kr_out) *kr_out = (int)open_kr;
            return -1;
        }
        return 0;
    }
    IOReturn result = (*dev)->USBDeviceReEnumerate(dev, 0);
    close_device(dev);
    if (kr_out) *kr_out = (int)result;
    if (result != kIOReturnSuccess) return -1;

    // Require continuous visibility on the same port. If identity is unknown,
    // retain the original conservative 1.2 s settling window.
    const int64_t start = monotonic_ms();
    int64_t since = start;
    uint64_t tracked = 0;
    for (int tick = 0; tick < 24; tick++) {
        usleep(50000);
        int normal = 0;
        uint64_t current = old_entry_id ? replacement_at(location, old_entry_id, &normal) : 0;
        int64_t now = monotonic_ms();
        if (current && normal) break;
        if (current != tracked) {
            tracked = current;
            since = now;
        }
        if ((tracked && now - since >= 550) || now - start >= 1200) break;
    }
    return 1;
}

int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len) {
    *out = NULL;
    int seen = 0;
    IOReturn open_kr = kIOReturnSuccess;
    IOUSBDeviceInterface500 **dev = find_accessory_device(&seen, &open_kr, NULL, NULL);
    if (dev == NULL) {
        if (seen) {
            char msg[256];
            snprintf(
                msg,
                sizeof(msg),
                "Android USB accessory detected, waiting to open device (kr=0x%x).",
                (unsigned int)open_kr
            );
            set_err(err, err_len, msg);
            return 3;
        }
        CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
        io_iterator_t iter = 0;
        if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) {
            set_err(err, err_len, "USB scan failed");
            return 1;
        }
        int switched = 0;
        int switch_failed = 0;
        io_service_t svc;
        while ((svc = IOIteratorNext(iter))) {
            if (!switched) {
                int rc = switch_one(svc);
                if (rc == 1) switched = 1;
                else if (rc == -1) switch_failed = 1;
            }
            IOObjectRelease(svc);
        }
        IOObjectRelease(iter);
        if (!switched) {
            if (switch_failed) {
                set_err(err, err_len, "Android answered AOA protocol query, but switching to accessory mode failed.");
                return 2;
            }
            set_err(err, err_len, "Waiting for an Android USB data connection. Unlock the phone and check the cable.");
            return 1;
        }
        // A power renegotiation can interrupt the switch. Return to discovery
        // within four seconds, including time spent scanning the registry.
        const int64_t switch_start = monotonic_ms();
        for (int i = 0; i < 80 && dev == NULL; i++) {
            if (switch_start && monotonic_ms() - switch_start >= 4000) break;
            usleep(50000);
            dev = find_accessory_device(&seen, &open_kr, NULL, NULL);
        }
        if (dev == NULL) {
            if (seen) {
                char msg[160];
                snprintf(msg, sizeof(msg), "Android accessory appeared but could not open (kr=0x%x).", (unsigned int)open_kr);
                set_err(err, err_len, msg);
                return 3;
            }
            set_err(err, err_len, "Waiting for the phone to reappear in USB accessory mode.");
            return 2;
        }
    }

    UInt8 in_pipe = 0, out_pipe = 0;
    IOReturn claim_kr = kIOReturnSuccess;
    IOUSBInterfaceInterface500 **intf = claim_interface0(dev, &in_pipe, &out_pipe, &claim_kr);
    if (intf == NULL) {
        close_device(dev);
        char msg[256];
        snprintf(
            msg,
            sizeof(msg),
            "Accessory interface 0 could not be claimed (kr=0x%x).",
            (unsigned int)claim_kr
        );
        set_err(err, err_len, msg);
        return 3;
    }
    SpefiAoa *aoa = calloc(1, sizeof(*aoa));
    if (aoa == NULL) {
        (*intf)->USBInterfaceClose(intf);
        (*intf)->Release(intf);
        close_device(dev);
        set_err(err, err_len, "out of memory");
        return 3;
    }
    aoa->dev = dev;
    aoa->intf = intf;
    aoa->in_pipe = in_pipe;
    aoa->out_pipe = out_pipe;
    pthread_mutex_init(&aoa->mu, NULL);
    aoa->refs = 1;
    aoa->closed = 0;
    *out = aoa;
    return 0;
}

static void release_aoa(SpefiAoa *dev) {
    pthread_mutex_lock(&dev->mu);
    dev->refs--;
    int done = dev->refs == 0;
    pthread_mutex_unlock(&dev->mu);
    if (!done) return;
    if (dev->intf != NULL) {
        (*dev->intf)->USBInterfaceClose(dev->intf);
        (*dev->intf)->Release(dev->intf);
        dev->intf = NULL;
    }
    close_device(dev->dev);
    dev->dev = NULL;
    pthread_mutex_destroy(&dev->mu);
    free(dev);
}

void spefi_aoa_close(SpefiAoa *dev) {
    if (dev == NULL) return;
    pthread_mutex_lock(&dev->mu);
    if (!dev->closed) {
        dev->closed = 1;
        if (dev->intf != NULL) {
            (*dev->intf)->AbortPipe(dev->intf, dev->in_pipe);
            (*dev->intf)->AbortPipe(dev->intf, dev->out_pipe);
        }
    }
    pthread_mutex_unlock(&dev->mu);
    release_aoa(dev);
}

int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms, int *kr_out) {
    if (kr_out != NULL) *kr_out = kIOReturnNotOpen;
    if (dev == NULL || cap <= 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->in_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    const int64_t start_ms = monotonic_ms();
    UInt32 size = (UInt32)cap;
    IOReturn kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);
    if (kr == kIOUSBPipeStalled) {
        (*intf)->ClearPipeStallBothEnds(intf, pipe);
        int64_t elapsed = start_ms > 0 ? (monotonic_ms() - start_ms) : 0;
        int remaining = timeout_ms - (int)elapsed;
        if (remaining > 0) {
            size = (UInt32)cap;
            kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)remaining, (UInt32)remaining);
        } else {
            kr = kIOUSBTransactionTimeout;
        }
    }
    if (kr_out != NULL) *kr_out = (int)kr;
    release_aoa(dev);
    if (kr == kIOReturnSuccess) return (int)size;
    if (kr == kIOReturnTimeout || kr == kIOUSBTransactionTimeout) return 0;
    return -1;
}

int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms, int *kr_out) {
    if (kr_out != NULL) *kr_out = kIOReturnNotOpen;
    if (dev == NULL || len < 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->out_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    const int64_t start_ms = monotonic_ms();
    const UInt8 *bytes = (const UInt8 *)buf;
    IOReturn kr = (*intf)->WritePipeTO(
        intf,
        pipe,
        (void *)bytes,
        (UInt32)len,
        (UInt32)timeout_ms,
        (UInt32)timeout_ms);
    if (kr == kIOUSBPipeStalled) {
        (*intf)->ClearPipeStallBothEnds(intf, pipe);
        int64_t elapsed = start_ms > 0 ? (monotonic_ms() - start_ms) : 0;
        int remaining = timeout_ms - (int)elapsed;
        if (remaining > 0) {
            kr = (*intf)->WritePipeTO(
                intf,
                pipe,
                (void *)bytes,
                (UInt32)len,
                (UInt32)remaining,
                (UInt32)remaining);
        } else {
            kr = kIOUSBTransactionTimeout;
        }
    }
    if (kr_out != NULL) *kr_out = (int)kr;
    release_aoa(dev);
    if (kr != kIOReturnSuccess) return -1;
    return len;
}

int spefi_aoa_abort_write(SpefiAoa *dev) {
    if (dev == NULL) return (int)kIOReturnBadArgument;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return (int)kIOReturnNotOpen;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->out_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);
    IOReturn kr = (*intf)->AbortPipe(intf, pipe);
    release_aoa(dev);
    return (int)kr;
}
