import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their to another chosen character's this turn.) I'M NOT A GUPPY If you have a character named Ariel in play, you pay 1 less to play this character.
// flavor_text: Ariel, Ariel! You won't believe what I found!

export default class FlounderCollectorSCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '144_URS',
            internalName: 'flounder_collector\'s companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'M NOT A GUPPY] If you have a character named Ariel in play, you pay 1 less to play this character.',
            targetController: RelativePlayer.Self,
            condition: (context) =>
                context.source.controller.hasSomePlayCharacter(
                    { condition: (c) => c.hasName('Ariel') }
                ),
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                match: (card, adjusterSource) => card === adjusterSource,
                amount: 1,
            }),
        });
    }
}
