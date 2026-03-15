import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: UNTOLD TREASURE When you play this character, if you have an Illusion character in play, you may draw a card.
// flavor_text: At last, after all my years of searching! —Jafar

export default class TreasureGuardianForebodingSentry extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_ARI',
            internalName: 'treasure guardian_foreboding sentry',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[UNTOLD TREASURE] When you play this character, if you have an Illusion character in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters({
                        condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Illusion)
                    }).length > 0,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
