/* Epochalypse experiment A: what happens one second after INT32_MAX?
 * Avoids signed-overflow undefined behaviour: the +1 is done in uint32_t
 * (well-defined modulo 2^32), then converted back to int32_t.
 * NOTE: converting an out-of-range value to a signed type is
 * implementation-defined in C (C11 6.3.1.3p3). On two's-complement
 * targets such as clang/arm64 it yields -2147483648.
 */
#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>
#include <time.h>

static void show(const char *label, int64_t t) {
    time_t tt = (time_t)t;          /* time_t is 64-bit on this host */
    struct tm g;
    char buf[64];
    gmtime_r(&tt, &g);
    strftime(buf, sizeof buf, "%Y-%m-%dT%H:%M:%SZ", &g);
    printf("%-8s %12" PRId64 "  %s\n", label, t, buf);
}

int main(void) {
    int32_t before = INT32_MAX;
    uint32_t u = (uint32_t)before + 1u;   /* defined: 0x80000000 */
    int32_t after = (int32_t)u;           /* implementation-defined */

    printf("sizeof(time_t) = %zu bytes\n", sizeof(time_t));
    printf("uint32 bits after +1 = 0x%08" PRIX32 "\n", u);
    show("before", before);
    show("after", after);
    return 0;
}
