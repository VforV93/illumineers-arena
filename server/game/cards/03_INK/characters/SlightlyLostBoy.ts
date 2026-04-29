import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THE FOX If you have a character named Peter Pan in play, you pay 1 less to play this character. Evasive (Only characters with Evasive can challenge this character.)
// flavor_text: Pirates sure are easy to trick!

export default class SlightlyLostBoy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '124_INK',
            internalName: 'slightly_lost boy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THE FOX] If you have a character named Peter Pan in play, you pay 1 less to play this character.',
            targetController: RelativePlayer.Self,
            condition: (context) =>
                context.source.controller.hasSomePlayCharacter(
                    { condition: (c) => c.hasName('Peter Pan') }
                ),
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                match: (card, adjusterSource) => card === adjusterSource,
                amount: 1,
            }),
        });
    }
}
