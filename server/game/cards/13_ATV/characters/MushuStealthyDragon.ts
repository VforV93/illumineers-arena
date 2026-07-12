import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \Tip the Scales\ Whenever this character quests, if an opponent has more cards in their hand than you, you may draw a card.

export default class MushuStealthyDragon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '97_ATV',
            internalName: 'mushu_stealthy dragon',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Tip the Scales] Whenever this character quests, if an opponent has more cards in their hand than you, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > context.player.hand.length,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
