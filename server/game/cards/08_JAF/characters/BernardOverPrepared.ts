import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GO DOWN THERE AND INVESTIGATE When you play this character, if you have an Ally character in play, you may draw a card.
export default class BernardOverPrepared extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '169_JAF',
            internalName: 'bernard_over-prepared',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GO DOWN THERE AND INVESTIGATE] When you play this character, if you have an Ally character in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Ally) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
