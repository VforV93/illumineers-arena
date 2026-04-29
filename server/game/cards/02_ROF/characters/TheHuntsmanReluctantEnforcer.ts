import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CHANGE OF HEART Whenever this character quests, you may draw a card, then choose and discard a card.
// flavor_text: Run away, hide! In the woods, anywhere!

export default class TheHuntsmanReluctantEnforcer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_ROF',
            internalName: 'the huntsman_reluctant enforcer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CHANGE OF HEART] Whenever this character quests, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            ifYouDo: () => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1,
                })),
            }),
        });
    }
}
