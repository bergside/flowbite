class Events {
    private _eventType: string;
    private _eventFunctions: EventListener[];

    constructor(eventType: string, eventFunctions: EventListener[] = []) {
        this._eventType = eventType;
        this._eventFunctions = eventFunctions;
    }

    init() {
        if (typeof window === 'undefined') {
            return;
        }

        this._eventFunctions.forEach((eventFunction) => {
            // If the script loads after the event already fired (for
            // example with async/defer), run the initializer right away
            // instead of waiting for an event that will not fire again.
            if (
                this._eventType === 'DOMContentLoaded' &&
                document.readyState !== 'loading'
            ) {
                eventFunction(new Event(this._eventType));
            } else {
                window.addEventListener(this._eventType, eventFunction);
            }
        });
    }
}

export default Events;
