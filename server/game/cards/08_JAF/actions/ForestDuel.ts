import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, KeywordName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your characters gain Challenger +2 and "When this character is banished in a challenge, return this card to your hand" this turn.
export default class ForestDuel extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '77_JAF',
            internalName: 'forest duel',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters gain Challenger +2 and "When this character is banished in a challenge, return this card to your hand" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: [
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                    AbilityHelper.ongoingEffects.gainAbility({
                        title: 'When this character is banished in a challenge, return this card to your hand.',
                        type: AbilityType.Triggered,
                        when: {
                            onCardBanished: (event, abilityContext) =>
                                event.isDefeatedByAttacker &&
                                event.card === abilityContext.source &&
                                event.defeatSource?.type === DefeatSourceType.Attack,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                    }),
                ],
            })),
        });
    }
}

