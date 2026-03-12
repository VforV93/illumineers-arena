import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PromisingLead extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '162_WHI',
            internalName: 'promising lead',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +1 <STRENGTH> and gains Support this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: [
                        AbilityHelper.ongoingEffects.modifyStats({
                            strength: 1,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support })
                    ]
                })
            }
        });
    }
}
