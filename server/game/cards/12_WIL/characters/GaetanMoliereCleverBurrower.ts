import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \Unearth\ Whenever this character quests, you may draw 2 cards, then choose and discard 2 cards.

export default class GaetanMoliereCleverBurrower extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_WIL',
            internalName: 'gaetan moliere_clever burrower',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Unearth] Whenever this character quests, you may draw 2 cards, then choose and discard 2 cards.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ifYouDo: () => ({
                title: 'Discard 2 cards',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 2,
                })),
            }),
        });
    }
}
