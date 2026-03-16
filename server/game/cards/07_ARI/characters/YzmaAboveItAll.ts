import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Yzma.) Evasive (Only characters with Evasive can challenge this character.) BACK TO WORK Whenever another character is banished in a challenge, return that card to its player's hand, then that player discards a card at random.

export default class YzmaAboveItAll extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '68_ARI',
            internalName: 'yzma_above it all',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BACK TO WORK] Whenever another character is banished in a challenge, return that card to its player\'s hand, then that player discards a card at random.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.isCharacter() &&
                    event.card !== context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.returnToHand((context) => ({
                    target: context.event.card
                })),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.event.card.owner,
                    amount: 1,
                    random: true
                }))
            ])
        });
    }
}
