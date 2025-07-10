import type { Card } from '../Card';
import type { ICardWithCostProperty } from '../propertyMicins/Cost';


export interface ICardWithExertProperty extends Card {
    get exerted(): boolean;
    set exerted(value: boolean);
    exhaust();
    ready();
}

export interface IPlayableCard extends ICardWithExertProperty, ICardWithCostProperty {
    getPlayCardActions(propertyOverrides?: any): any[];  // : IPlayCardActionOverrides  : PlayCardAction[]
    getPlayCardFromOutOfPlayActions(propertyOverrides?: any);  // : IPlayCardActionOverrides
    buildPlayCardAction(properties: any): any;  // : IPlayCardActionProperties   : PlayCardAction
}