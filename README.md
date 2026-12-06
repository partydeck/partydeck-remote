# partydeck-rtc

This project is used to connect to a partydeck hosted session via a Cloudflare webpage.
Allows for remote input over WEBRTC and live video playback.

This is currently in very alpha still, feel free to make changes and they will most likely be accepted.

## Implementation notes.
Backend contains a durrable object based cloudflare worker that stores, in a single DO, all currently valid webrtc "codes" and open Websockets.

Connection codes bridge the "host" partydeck to the "clients" on the web durring setup, providing a full RTC exchange, where normal RPC connection handles the full video and connection.

Using a single DO allows us to support thousands of users per day on cloudflare free tier, and minimize resource usage.

Front end code provides a minimal implementation of the WEBRTC connection, and sends converted keyboard inputs as evdev codes (as extracted from local linux headers.) 

Currently, we also support on screen controller testing, but this is not finished, and should not be used by most users. Controllers should be supported if uinput is enabled on the partydeck machine.

Without a password at this time, it is known that the server could be used to capture remote gameplay. In the future, a password will be required to connect to avoid us, or any other front end from being able to harm users.


## License
For now, assume MIT license. See partydeck/partydeck.