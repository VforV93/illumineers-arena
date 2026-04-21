import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Ranger Resourcefulness\ When you play this character, if you have another character with 4 {W} or more in play, you may draw a card.
// flavor_text: "Come on, Dale. You look fine! I've got a plan that you'll be perfect for!"

export default class ChipTeamPlayer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '27_WIL',
            internalName: 'chip_team player',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Ranger Resourcefulness] When you play this character, if you have another character with 4 <WILLPOWER> or more in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (card) => card !== context.source && card.isCharacter() && card.getWillpower() >= 4 }).length > 0,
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
