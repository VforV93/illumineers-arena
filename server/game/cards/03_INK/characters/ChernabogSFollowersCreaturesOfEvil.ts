import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: RESTLESS SOULS Whenever this character quests, you may banish them to draw a card.
// flavor_text: Let chaos reign.

export default class ChernabogSFollowersCreaturesOfEvil extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '36_INK',
            internalName: 'chernabog\'s followers_creatures of evil',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[RESTLESS SOULS] Whenever this character quests, you may banish them to draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.defeat((context) => ({ target: context.source })),
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
            ]),
        });
    }
}
