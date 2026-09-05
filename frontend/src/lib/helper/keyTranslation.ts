
// See https://github.com/mozilla-firefox/firefox/blob/0271096efe3ea9e8c9a5479f26774f1842ef0585/remote/test/puppeteer/packages/puppeteer-core/src/common/USKeyboardLayout.ts#L66
// This is the best list I could find, chromium and firefox obsecure these strings.
import {_keyDefinitions} from "./puppeteer_USKeyboardLayout";

// Copied from linux installed header
import linuxHeader from "./linux_input-event-codes.h?raw";

// Found a full list of keys we can support here: https://github.com/chromium/chromium/blob/fa842e5189ac23ce54b5f0520e28f5b085dc6f52/ui/base/ime/ash/ime_keymap.cc#L53
// Todo check if those keys are properly implmented in our implementation as those are all we can support.
// Below is the result of just extracting the strings from the list at the provided url.
import chromiumKeymapRaw from "./chromium_ime_keymap.cc?raw";


const chromiumKeymap = [...chromiumKeymapRaw.matchAll(/{ui::VKEY_.+"(.+)"}/gm)].map(([_, m]) => m)

const keyToAssumedCode: Record<string, string> = Object.fromEntries(
    Object.values(_keyDefinitions)
    .filter((row) => row?.key && row?.code && !(
        row.key == "\u0000"             || // Keys we explicitly DO not support if we get asked to convert them. 
        row.code == "Power"             ||
        row.code == "Eject"             ||
        row.code == "Abort"             ||
        row.code == "NonConvert"        || // Is this a typo NonConvert should be NoConvert?
        row.code == "PageUp"            ||
        row.code == "PageDown"          ||
        row.code == "Select"            ||
        row.code == "Open"              ||
        row.code == "MetaLeft"          || // Should be supported? Is it supposed to be OSLeft?
        row.code == "MetaRight"         || // Should be supported? Is it supposed to be OSRight?
        row.code == "AudioVolumeMute"   || // Should be supported? Is it supposed to be VolumeMute?
        row.code == "AudioVolumeUp"     ||
        row.code == "AudioVolumeDown"   ||
        row.code == "AltGraph"          ||
        row.code == "Props"             ||
        row.code == "SoftLeft"          ||
        row.code == "SoftRight"         ||
        row.code == "Camera"            ||
        row.code == "Call"              ||
        row.code == "EndCall"           ||
        false
    ))
    .map((row) => [row.key, row.code])
);

// Sanity check for all keys being defined.
for (let browser_code of Object.values(keyToAssumedCode)) {
    if (!chromiumKeymap.includes(browser_code)) throw Error(`Key map creation failed, '${browser_code}' was included in puppeteer yet not included in chromium supported codes!`);
}


const linuxHeaderRegex = /^#define\s+([A-Za-z_]\w*)\s+(0x[0-9a-fA-F]+|\d+)/gm;

const linuxParsedHeader: Record<string, number> = Object.fromEntries(
    [...linuxHeader.matchAll(linuxHeaderRegex)]
    .filter(([, name]) => !/(?:_MAX|_CNT)$/.test(name))
    .map(([, name, value]) => [name, Number(value)])
)

const linuxKeys: { [key: string]: number } = Object.fromEntries(
    Object.entries(linuxParsedHeader).filter(([name]) => /^(KEY)_/.test(name))
);


const codeToLinuxNames: Record<string, string> = Object.fromEntries(
    chromiumKeymap.map((chrome_key) => {
        let alphabetical = chrome_key.match(/^Key(.)/);
        if (alphabetical) {
            return [chrome_key, `KEY_${alphabetical[1]}`]
        }
        
        let digit = chrome_key.match(/^Digit(\d+)/);
        if (digit) {
            return [chrome_key, `KEY_${digit[1]}`]
        }

        let numpad = chrome_key.match(/^Numpad(\d+)/);
        if (numpad) {
            return [chrome_key, `KEY_KP${numpad[1]}`]
        }

        let fnkey = chrome_key.match(/^F(\d+)/);
        if (fnkey) {
            return [chrome_key, `KEY_F${fnkey[1]}`]
        }

        let attmpt_string_match = "KEY_"+chrome_key.toUpperCase()
        if (linuxKeys[attmpt_string_match]) {
            return [chrome_key, attmpt_string_match]
        }

        const raw_translations: {[key: string]: string} = {
            AltLeft:                "KEY_LEFTALT",
            AltRight:               "KEY_RIGHTALT",
            ArrowUp:                "KEY_UP",
            ArrowDown:              "KEY_DOWN",
            ArrowLeft:              "KEY_LEFT",
            ArrowRight:             "KEY_RIGHT",
            // Below I got bored and asked GPT to finish it from the list I have above of linux keys. They should be correct
            // But I only checked over them a bit.
            Backquote:              "KEY_GRAVE",
            BracketLeft:            "KEY_LEFTBRACE",
            BracketRight:           "KEY_RIGHTBRACE",
            BrowserBack:            "KEY_BACK",
            BrowserForward:         "KEY_FORWARD",
            BrowserHome:            "KEY_HOMEPAGE",
            BrowserRefresh:         "KEY_REFRESH",
            BrowserSearch:          "KEY_SEARCH",
            BrowserStop:            "KEY_STOP",
            ChromeOSFullscreen:     "KEY_FULL_SCREEN",
            ChromeOSSwitchWindow:   "KEY_CYCLEWINDOWS",
            ContextMenu:            "KEY_CONTEXT_MENU",
            ControlLeft:            "KEY_LEFTCTRL",
            ControlRight:           "KEY_RIGHTCTRL",
            Convert:                "KEY_HENKAN", // What?
            Escape:                 "KEY_ESC",
            HangulMode:             "KEY_HANGEUL",
            KanaMode:               "KEY_KATAKANA",
            Kanji:                  "KEY_ZENKAKUHANKAKU", // What? // Maybe KEY_ZENKAKUHANKAKU OR KEY_HANJA??? I dont know
            LaunchApplication2:     "KEY_CALC",
            LaunchMail:             "KEY_MAIL",
            MediaPlayPause:         "KEY_PLAYPAUSE",
            MediaStop:              "KEY_STOPCD",
            MediaTrackNext:         "KEY_NEXTSONG",
            MediaTrackPrevious:     "KEY_PREVIOUSSONG",
            NoConvert:              "KEY_MUHENKAN", // What?
            NumpadAdd:              "KEY_KPPLUS",
            NumpadDecimal:          "KEY_KPDOT",
            NumpadDivide:           "KEY_KPSLASH",
            NumpadMultiply:         "KEY_KPASTERISK",
            NumpadSubtract:         "KEY_KPMINUS",
            OSLeft:                 "KEY_LEFTMETA",
            OSRight:                "KEY_RIGHTMETA",
            Period:                 "KEY_DOT",
            PrintScreen:            "KEY_SYSRQ",
            Quote:                  "KEY_APOSTROPHE",
            ShiftLeft:              "KEY_LEFTSHIFT",
            ShiftRight:             "KEY_RIGHTSHIFT",
            VolumeMute:             "KEY_MUTE"
        }

        return [chrome_key, raw_translations[chrome_key]??"Missing"]
    })
);

// Sanity check on the linux names
for (let linux_name of Object.values(codeToLinuxNames)) {
    if (!linuxKeys[linux_name]) throw Error(`Key map creation failed, '${linux_name}' is not a valid linux keycode`);
}


function eventToLinuxKey(evt: KeyboardEvent): Number {
    let code = evt.code;
    if (!code || code.length==0) {
        code = keyToAssumedCode[evt.key];
    }
    
    if (!code) throw Error("Failed to find keyboard code");

    let linux_name = codeToLinuxNames[code]
    if (!linux_name) throw Error("Failed to find keyboard code");

    let linux_id = linuxKeys[linux_name]
    if (!linux_id) throw Error("Failed to get id from linux name");

    return linux_id;
}

export default {
    chromiumKeymap,
    keyToAssumedCode,
    linuxParsedHeader,
    linuxKeys,
    codeToLinuxNames,

    eventToLinuxKey
}
