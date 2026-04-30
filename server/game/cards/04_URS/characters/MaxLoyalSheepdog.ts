import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HERE BOY If you have a character named Prince Eric in play, you pay 1 less to play this character.

export default class MaxLoyalSheepdog extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_URS',
            internalName: 'max_loyal sheepdog',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HERE BOY] If you have a character named Prince Eric in play, you pay 1 less to play this character.',
            targetController: RelativePlayer.Self,
            condition: (context) =>
                context.source.controller.hasSomePlayCharacter(
                    { condition: (c) => c.hasName('Prince Eric') }
                ),
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                match: (card, adjusterSource) => card === adjusterSource,
                amount: 1,
            }),
        });
    }
}
