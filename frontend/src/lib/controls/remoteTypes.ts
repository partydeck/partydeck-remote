export type StatusMessage = { type: "status" };
export type SelectMessage = { type: "select"; id?: number };
export type RequestPreviewMessage = { type: "request_preview", id: number }

export type RemoteInput = {
    type: "remote_input";
    input_type: Number; // I can type this if we want as we only use EV_KEY, EV_ABS, EV_REL. 
    input_code: Number; // TOO many options
    input_value: Number; // Too many options
};
export type RTCClientMessage = StatusMessage | SelectMessage | RemoteInput | RequestPreviewMessage;

export type StatusNotStartedResponse = {
    type: "status_not_started";
};
export type StatusStartedResponse = {
    type: "status_started";
    instances: {
        id: number;
        name: string;
        color: String; // RGBA
        alive: boolean;
    }[];
    has_controller_support: boolean;
};
export type PreviewInstanceResponse = {
    type: "preview_instance";
    id: number;
    data: string;
};
export type RTCServerResponse =
    StatusNotStartedResponse | StatusStartedResponse | PreviewInstanceResponse;
