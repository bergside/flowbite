import { InputCounterInterface } from './interface';

export declare type InputCounterOptions = {
    minValue?: number | null;
    maxValue?: number | null;
    stepValue?: number;
    onlyMultiple?: boolean;
    onIncrement?: (InputCounter: InputCounterInterface) => void;
    onDecrement?: (InputCounter: InputCounterInterface) => void;
};
