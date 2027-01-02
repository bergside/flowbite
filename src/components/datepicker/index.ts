/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-empty-function */
import type { DatepickerOptions } from './types';
import type { InstanceOptions } from '../../dom/types';
import { DatepickerInterface } from './interface';
import instances from '../../dom/instances';

import {
    Datepicker as FlowbiteDatepicker,
    DateRangePicker as FlowbiteDateRangePicker,
} from './engine/main';

const Default: DatepickerOptions = {
    defaultDatepickerId: null,
    autohide: false,
    format: 'mm/dd/yyyy',
    maxDate: null,
    minDate: null,
    orientation: 'bottom',
    buttons: false,
    autoSelectToday: 0,
    title: null,
    language: 'en',
    rangePicker: false,
    onShow: () => {},
    onHide: () => {},
};

const DefaultInstanceOptions: InstanceOptions = {
    id: null,
    override: true,
};

class Datepicker implements DatepickerInterface {
    _instanceId: string;
    _datepickerEl: HTMLElement;
    _datepickerInstance: FlowbiteDatepicker | FlowbiteDateRangePicker | null;
    _options: DatepickerOptions;
    _initialized: boolean;
    _showEventListener: EventListener;
    _hideEventListener: EventListener;
    _eventElements: HTMLElement[];

    constructor(
        datepickerEl: HTMLElement | null = null,
        options: DatepickerOptions = Default,
        instanceOptions: InstanceOptions = DefaultInstanceOptions
    ) {
        this._instanceId = instanceOptions.id
            ? instanceOptions.id
            : datepickerEl.id;
        this._datepickerEl = datepickerEl;
        this._datepickerInstance = null;
        this._options = { ...Default, ...options };
        this._initialized = false;
        this._eventElements = [];
        this.init();
        instances.addInstance(
            'Datepicker',
            this,
            this._instanceId,
            instanceOptions.override
        );
    }

    init() {
        if (this._datepickerEl && !this._initialized) {
            if (this._options.rangePicker) {
                this._datepickerInstance = new FlowbiteDateRangePicker(
                    this._datepickerEl,
                    this._getDatepickerOptions(this._options)
                );
            } else {
                this._datepickerInstance = new FlowbiteDatepicker(
                    this._datepickerEl,
                    this._getDatepickerOptions(this._options)
                );
            }

            this._setupShowHideListeners();
            this._initialized = true;
        }
    }

    _setupShowHideListeners() {
        // The engine hides itself on autohide, blur and Escape, and
        // announces it with show/hide events on the input element.
        // Listen for those so onShow/onHide run however it opens/closes.
        // A range picker fires one event per input; coalesce them
        // so each callback still runs once per open/close.
        let showPending = false;
        let hidePending = false;
        this._showEventListener = () => {
            if (showPending) return;
            showPending = true;
            queueMicrotask(() => {
                showPending = false;
                this._options.onShow(this);
            });
        };
        this._hideEventListener = () => {
            if (hidePending) return;
            hidePending = true;
            queueMicrotask(() => {
                hidePending = false;
                this._options.onHide(this);
            });
        };
        const pickers =
            this._datepickerInstance instanceof FlowbiteDateRangePicker
                ? this._datepickerInstance.datepickers
                : [this._datepickerInstance];
        this._eventElements = pickers.map(
            (picker: any) => picker.element as HTMLElement
        );
        this._eventElements.forEach((el) => {
            el.addEventListener('show', this._showEventListener);
            el.addEventListener('hide', this._hideEventListener);
        });
    }

    _removeShowHideListeners() {
        this._eventElements.forEach((el) => {
            el.removeEventListener('show', this._showEventListener);
            el.removeEventListener('hide', this._hideEventListener);
        });
        this._eventElements = [];
    }

    destroy() {
        if (this._initialized) {
            this._initialized = false;
            this._removeShowHideListeners();
            this._datepickerInstance.destroy();
        }
    }

    removeInstance() {
        this.destroy();
        instances.removeInstance('Datepicker', this._instanceId);
    }

    destroyAndRemoveInstance() {
        this.destroy();
        this.removeInstance();
    }

    getDatepickerInstance() {
        return this._datepickerInstance;
    }

    getDate() {
        if (
            this._options.rangePicker &&
            this._datepickerInstance instanceof FlowbiteDateRangePicker
        ) {
            return this._datepickerInstance.getDates();
        }

        if (
            !this._options.rangePicker &&
            this._datepickerInstance instanceof FlowbiteDatepicker
        ) {
            return this._datepickerInstance.getDate();
        }
    }

    setDate(date: any) {
        if (
            this._options.rangePicker &&
            this._datepickerInstance instanceof FlowbiteDateRangePicker
        ) {
            return this._datepickerInstance.setDates(date[0], date[1]);
        }

        if (
            !this._options.rangePicker &&
            this._datepickerInstance instanceof FlowbiteDatepicker
        ) {
            return this._datepickerInstance.setDate(date);
        }
    }

    show() {
        if (this._datepickerInstance instanceof FlowbiteDateRangePicker) {
            this._datepickerInstance.datepickers[0].show();
        } else {
            this._datepickerInstance.show();
        }
    }

    hide() {
        if (this._datepickerInstance instanceof FlowbiteDateRangePicker) {
            this._datepickerInstance.datepickers.forEach((picker) =>
                picker.hide()
            );
        } else {
            this._datepickerInstance.hide();
        }
    }

    _getDatepickerOptions(options: DatepickerOptions) {
        const datepickerOptions = {} as any;

        if (options.buttons) {
            datepickerOptions.todayBtn = true;
            datepickerOptions.clearBtn = true;

            if (options.autoSelectToday) {
                datepickerOptions.todayBtnMode = 1;
            }
        }

        if (options.autohide) {
            datepickerOptions.autohide = true;
        }

        if (options.format) {
            datepickerOptions.format = options.format;
        }

        if (options.maxDate) {
            datepickerOptions.maxDate = options.maxDate;
        }

        if (options.minDate) {
            datepickerOptions.minDate = options.minDate;
        }

        if (options.orientation) {
            datepickerOptions.orientation = options.orientation;
        }

        if (options.title) {
            datepickerOptions.title = options.title;
        }

        if (options.language) {
            datepickerOptions.language = options.language;
        }

        return datepickerOptions;
    }

    updateOnShow(callback: () => void) {
        this._options.onShow = callback;
    }

    updateOnHide(callback: () => void) {
        this._options.onHide = callback;
    }
}

export function initDatepickers(root: ParentNode | Event = document) {
    const scope = root && 'querySelectorAll' in root ? root : document;
    return Array.from(
        scope.querySelectorAll(
            '[datepicker], [inline-datepicker], [date-rangepicker]'
        )
    ).map(($datepickerEl) => {
        if ($datepickerEl) {
            if (instances.instanceExists('Datepicker', $datepickerEl.id)) {
                const existing = instances.getInstance(
                    'Datepicker',
                    $datepickerEl.id
                ) as Datepicker;
                if (
                    existing._datepickerEl === $datepickerEl &&
                    existing._initialized
                )
                    return existing;
            }
            const buttons = $datepickerEl.hasAttribute('datepicker-buttons');
            const autoselectToday = $datepickerEl.hasAttribute(
                'datepicker-autoselect-today'
            );
            const autohide = $datepickerEl.hasAttribute('datepicker-autohide');
            const format = $datepickerEl.getAttribute('datepicker-format');
            const maxDate = $datepickerEl.getAttribute('datepicker-max-date');
            const minDate = $datepickerEl.getAttribute('datepicker-min-date');
            const orientation = $datepickerEl.getAttribute(
                'datepicker-orientation'
            );
            const title = $datepickerEl.getAttribute('datepicker-title');
            const language = $datepickerEl.getAttribute('datepicker-language');
            const rangePicker = $datepickerEl.hasAttribute('date-rangepicker');
            return new Datepicker(
                $datepickerEl as HTMLElement,
                {
                    buttons: buttons ? buttons : Default.buttons,
                    autoSelectToday: autoselectToday
                        ? autoselectToday
                        : Default.autoSelectToday,
                    autohide: autohide ? autohide : Default.autohide,
                    format: format ? format : Default.format,
                    maxDate: maxDate ? maxDate : Default.maxDate,
                    minDate: minDate ? minDate : Default.minDate,
                    orientation: orientation
                        ? orientation
                        : Default.orientation,
                    title: title ? title : Default.title,
                    language: language ? language : Default.language,
                    rangePicker: rangePicker
                        ? rangePicker
                        : Default.rangePicker,
                } as DatepickerOptions
            );
        } else {
            console.error(
                `The datepicker element does not exist. Please check the datepicker attribute.`
            );
        }
    });
}

if (typeof window !== 'undefined') {
    window.Datepicker = Datepicker;
    window.initDatepickers = initDatepickers;
}

export default Datepicker;
