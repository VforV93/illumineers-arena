import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK WHAT YOU'VE DONE When you play this character, you may deal 2 damage to another chosen character of yours to give that character Challenger +1 and "When this character is banished in a challenge, return this card to your hand" this turn.
export default class MotherGothelKnowsWhatsBest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '70_JAF',
            internalName: 'mother gothel_knows what\'s best',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LOOK WHAT YOU\'VE DONE] When you play this character, you may deal 2 damage to another chosen character of yours to give that character Challenger +1 and "When this character is banished in a challenge, return this card to your hand" this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: 2,
                    target: context.target,
                })),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That character gains Challenger +1 and "When this character is banished in a challenge, return this card to your hand" this turn.',
                // thenCondition: () => (ifYouDoContext.target?.length ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                    target: ifYouDoContext.target[0],
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
                        AbilityHelper.ongoingEffects.gainAbility({
                            title: 'When this character is banished in a challenge, return this card to your hand.',
                            type: AbilityType.Triggered,
                            when: {
                                onCardBanished: (event, context) =>
                                    event.isDefeatedByAttacker &&
                                    event.card === context.source &&
                                    event.defeatSource?.type === DefeatSourceType.Attack,
                            },
                            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                        }),
                    ],
                })),
            }),
        });
    }
}

