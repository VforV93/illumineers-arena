import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Bodyguard> (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) \Run Away!\ During an opponent's turn, when this character is banished, gain 1 lore.

export default class RexProtectiveDinosaur extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '10_WIL',
            internalName: 'rex_protective dinosaur',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Run Away!] During an opponent\'s turn, when this character is banished, gain 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}
