import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: A PERFECT DISGUISE , Choose and discard a character card — Gain lore equal to the discarded character's.
// flavor_text: This is no ordinary apple...

export default class TheQueenDisguisedPeddler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '93_ROF',
            internalName: 'the queen_disguised peddler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[A PERFECT DISGUISE] Choose and discard a character card — Gain lore equal to the discarded character\'s lore value.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.discardCardFromOwnHand({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Hand,
                }),
            ],
            // TODO: novel - dynamic lore gain equal to discarded character's lore; no access to discarded card's lore in cost context. Using fixed +1 lore as placeholder.
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: 1,
                type: GainLoreType.Other,
            })),
        });
    }
}
