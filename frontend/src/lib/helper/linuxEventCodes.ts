// Copied from linux installed header
import linuxHeader from "./linux_input-event-codes.h?raw";


const linuxHeaderRegex = /^#define\s+([A-Za-z_]\w*)\s+(0x[0-9a-fA-F]+|\d+)/gm;

export const linuxParsedHeader: Record<string, number> = Object.fromEntries(
    [...linuxHeader.matchAll(linuxHeaderRegex)]
    .filter(([, name]) => !/(?:_MAX|_CNT)$/.test(name))
    .map(([, name, value]) => [name, Number(value)])
)

export const linuxKeys: { [key: string]: number } = Object.fromEntries(
    Object.entries(linuxParsedHeader).filter(([name]) => /^(KEY)_/.test(name))
);