import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GenieSupportiveFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '38_INK',
            internalName: 'genie_supportive friend'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THREE WISHES] Whenever this character quests, you may shuffle this card into your deck to draw 3 cards.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.moveToBottomOfDeck((ctx) => ({
                    target: ctx.source,
                    shuffle: true
                })),
                AbilityHelper.immediateEffects.draw({ amount: 3 })
            ])
        });
    }
}
