import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their <STRENGTH> to another chosen character's <STRENGTH> this turn.)
//             THREE NEPHEWS Whenever this character quests, if you have characters named Dewey and Louie in play, you may draw 3 cards.
export default class HueySavvyNephew extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '145_INK',
            internalName: 'huey_savvy nephew',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THREE NEPHEWS] Whenever this character quests, if you have characters named Dewey and Louie in play, you may draw 3 cards.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.hasCardInPlayWithTitle('Dewey', CardType.Character) &&
                    context.player.hasCardInPlayWithTitle('Louie', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw 3 cards?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 3 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
