import type { Card } from '../../card/Card';
import type { CardType } from '../../Constants';
import type { StatsModifier } from './StatsModifier';
import * as Contract from '../../utils/Contract';
import type { IOngoingCardEffect } from '../IOngoingCardEffect';

/**
 * A wrapper around a {@link StatsModifier} that has helper methods for creation as well
 * as additional logging data intended to facilitate displaying stats in the UI
 */
export default class StatsModifierWrapper {
    public readonly modifier: StatsModifier;
    public readonly name: string;
    public readonly type: CardType;
    public readonly overrides: boolean;

    public constructor(modifier: StatsModifier, name: string, overrides: boolean, type: CardType) {
        this.modifier = modifier;
        this.name = name;
        this.overrides = overrides;
        this.type = type;
    }

    public static getEffectName(effect: IOngoingCardEffect) {
        if (effect && effect.context && effect.context.source) {
            return effect.context.source.title;
        }
        return 'Unknown';
    }

    public static getEffectType(effect: IOngoingCardEffect): CardType | undefined {
        if (effect && effect.context && effect.context.source) {
            return this.getCardType(effect.context.source);
        }
        return undefined;
    }

    public static getCardType(card: Card) {
        return card.type;
    }

    public static fromEffect(effect: IOngoingCardEffect, card: Card, overrides = false, name = `${this.getEffectName(effect)}`) {
        const modifier = effect.getValue(card) as StatsModifier;

        return new this(
            modifier,
            name,
            overrides,
            this.getEffectType(effect) ?? this.getCardType(card)
        );
    }

    public static fromPrintedValues(card: Card, overrides = false) {
        Contract.assertHasProperty(card, 'getPrintedWillpower');
        Contract.assertHasProperty(card, 'getPrintedQuestValue');

        const description = `${card.title} base`;

        let strength: number;
        let willpower: number;
        let lore: number;
        let moveCost: number;
        let singerValue: number;

        if (card.isLocation()) {
            strength = 0;
            willpower = card.getPrintedWillpower();
            lore = card.getPrintedQuestValue();
            moveCost = card.getPrintedMoveCost();
        } else {
            Contract.assertHasProperty(card, 'getPrintedStrength');
            Contract.assertHasProperty(card, 'getPrintedSingerValue');

            strength = card.getPrintedStrength();
            willpower = card.getPrintedWillpower();
            lore = card.getPrintedQuestValue();
            singerValue = card.getPrintedSingerValue();
        }

        return new this(
            { strength, willpower, lore, moveCost, singerValue },
            description,
            overrides,
            this.getCardType(card)
        );
    }

    public static statsModifierDescription(modifier: StatsModifier): string {
        const locale: Intl.LocalesArgument = 'en';
        const options: Intl.NumberFormatOptions = {
            signDisplay: 'always',
        };
        // Ensure that we show -0 if one of the values is zero and other is negative (e.g. -2/-0 instead of -2/+0)
        const zero = (modifier.strength < 0 && modifier.willpower <= 0) || (modifier.strength <= 0 && modifier.willpower < 0) ? -0 : 0;
        return (modifier.strength || zero).toLocaleString(locale, options) + '/' + (modifier.willpower || zero).toLocaleString(locale, options);
    }
}
