import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: EASY STREET Whenever you play a Floodborn character, each opponent loses 1 lore.
// flavor_text: A thing like that ought to be worth a fortune to someone!

export default class HonestJohnNotThatHonest extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_ROF',
            internalName: 'honest john_not that honest',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EASY STREET] Whenever you play a Floodborn character, each opponent loses 1 <LORE>.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.player === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                target: context.player.opponent,
                loreAmount: -1,
                type: GainLoreType.Other,
            })),
        });
    }
}
