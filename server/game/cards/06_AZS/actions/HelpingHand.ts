import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Support this turn. Draw a card. (Whenever they quest, you may add their to another chosen character's this turn.)
// flavor_text: When you're making the world a better place, every little thing helps. —Judy Hopps

export default class HelpingHand extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '164_AZS',
            internalName: 'helping hand',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Support this turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support })
                    }))
                })
            ])
        });
    }
}
