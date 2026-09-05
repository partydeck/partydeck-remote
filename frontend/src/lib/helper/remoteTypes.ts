
export type StatusMessage = { type: "status" };
export type SelectMessage = { type: "select"; id?: number };

export type RemoteInput = {
    type: "remote_input";
    input_type: Number, 
    input_code: Number, 
    input_value: Number
};
export type RTCClientMessage =
    | StatusMessage
    | SelectMessage
    | RemoteInput;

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
export type RTCServerResponse = StatusNotStartedResponse | StatusStartedResponse;
