import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer } from '../../../core/Constants';

export default class DoloresMadrigalEasyListener extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '41_URS',
            internalName: 'dolores madrigal_easy listener',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MAGICAL INFORMANT] When you play this character, if an opponent has an exerted character in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.opponent.getPlayCharacters({ condition: (card) => card.exerted }).length > 0,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
