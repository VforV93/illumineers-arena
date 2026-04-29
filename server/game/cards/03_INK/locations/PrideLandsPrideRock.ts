import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: WE ARE ALL CONNECTED Characters get +2 while here. LION HOME If you have a Prince or King character here, you pay 1 less to play characters.

export default class PrideLandsPrideRock extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '33_INK',
            internalName: 'pride lands_pride rock',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        // WE ARE ALL CONNECTED — Characters get +2 {S} while here.
        registrar.addConstantAbility({
            title: '[WE ARE ALL CONNECTED] Characters get +2 <STRENGTH> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });

        // LION HOME — If you have a Prince or King character here, you pay 1 less to play characters.
        registrar.addConstantAbility({
            title: '[LION HOME] If you have a Prince or King character here, you pay 1 less to play characters.',
            condition: (context) =>
                context.source.charactersIn.some(
                    (c) => c.hasSomeSubtype(Subtype.Prince) || c.hasSomeSubtype(Subtype.King)
                ),
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                amount: 1,
            }),
        });
    }
}
