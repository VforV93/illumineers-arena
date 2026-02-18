import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gets -2 this turn. Chosen character of yours gains Evasive this turn.
export default class PouncingPractice extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '176_JAF',
            internalName: 'pouncing practice',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets -2 <STRENGTH> this turn. Chosen character of yours gains Evasive this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Chosen character gets -2 <STRENGTH> this turn.',
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    }),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Chosen character of yours gains Evasive this turn.',
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                    }),
                }),
            ]),
        });
    }
}
