// All xy are 0-1.
export type GamepadLayout = {
    // X, Y
    buttons: (
        | {
              x: number;
              y: number;
              w: number;
              h: number;
              pid?: number;
              text: string;
          }
        | undefined
    )[] & { length: 17 };
    sticks: { x: number; y: number; pid?: number }[] & { length: 2 };
};

// Pids are used to denote if a button is currently pressed, and if so, who is pressing it, so when they release, we release the button.
// W and H are values from min(height, width) so its square on any monitor.
export const DefaultGamepadLayout: GamepadLayout = {
    buttons: [
        { x: 0.0, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "A" },
        { x: 0.1, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "B" },
        { x: 0.2, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "X" },
        { x: 0.3, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "Y" },
        { x: 0.4, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "LT" },
        { x: 0.5, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "RT" },
        { x: 0.6, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "LT2" },
        { x: 0.7, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "RT2" },
        { x: 0.8, y: 0.0, w: 0.1, h: 0.1, pid: undefined, text: "Select" },
        { x: 0.0, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: "Start" },
        { x: 0.1, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: "Lstick" },
        { x: 0.2, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: "Rstick" },
        {
            x: 0.3,
            y: 0.1,
            w: 0.1,
            h: 0.1,
            pid: undefined,
            text: "\u{2191}",
        },
        {
            x: 0.4,
            y: 0.1,
            w: 0.1,
            h: 0.1,
            pid: undefined,
            text: "\u{2193}",
        },
        {
            x: 0.5,
            y: 0.1,
            w: 0.1,
            h: 0.1,
            pid: undefined,
            text: "\u{2190}",
        },
        {
            x: 0.6,
            y: 0.1,
            w: 0.1,
            h: 0.1,
            pid: undefined,
            text: "\u{2192}",
        },
        { x: 0.7, y: 0.1, w: 0.1, h: 0.1, pid: undefined, text: "Mode" },
    ],
    sticks: [
        { x: 0, y: 0, pid: undefined },
        { x: 0, y: 0, pid: undefined },
    ],
};
