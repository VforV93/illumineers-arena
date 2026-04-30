import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SCOUT AHEAD When you play this character, you may look at each opponent's hand.
// flavor_text: Keep an eye on the sea witch, my pet. Tell me everything. —Maleficent

export default class DiabloMaleficentSSpy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '71_URS',
            internalName: 'diablo_maleficent\'s spy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SCOUT AHEAD] When you play this character, you may look at each opponent\'s hand.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.reveal((context) => ({
                target: context.player.opponent.hand,
                useDisplayPrompt: true,
                promptedPlayer: RelativePlayer.Self,
                activePromptTitle: 'Opponent\'s hand',
            })),
        });
    }
}
