import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { InkColor, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STAND FAST Your other Sapphire characters gain Resist +1. LOOK AHEAD Whenever one of your other Sapphire characters quests, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.

export default class DaisyDuckSapphireChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '158_WHI',
            internalName: 'daisy duck_sapphire champion',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STAND FAST] Your other Sapphire characters gain Resist +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.inkColors.includes(InkColor.Sapphire),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });

        registrar.addTriggeredAbility({
            title: '[LOOK AHEAD] Whenever one of your other Sapphire characters quests, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card !== context.source &&
                    event.card.controller === context.source.controller &&
                    event.card.inkColors.includes(InkColor.Sapphire)
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return {
                    target: topCard,
                    perCardButtons: [
                        {
                            text: 'Put on top',
                            arg: 'top',
                            immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                        },
                        {
                            text: 'Put on bottom',
                            arg: 'bottom',
                            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                        },
                    ],
                };
            })
        });
    }
}
