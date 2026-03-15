import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: EXTRA ASSISTANCE Whenever this character quests, if you have no cards in your hand, draw a card for each Ally character you have in play.
// flavor_text: Oh, this is wonderful! I <knew> Archazia's thought scrolls would be worth a little extra effort!

export default class JasmineInspiredResearcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '173_ARI',
            internalName: 'jasmine_inspired researcher',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[EXTRA ASSISTANCE] Whenever this character quests, if you have no cards in your hand, draw a card for each Ally character you have in play.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hand.length === 0,
                onTrue: AbilityHelper.immediateEffects.draw((ctx) => ({
                    target: ctx.player,
                    amount: ctx.player.getPlayCharacters({
                        condition: (card) => card.hasSomeSubtype(Subtype.Ally)
                    }).length
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
