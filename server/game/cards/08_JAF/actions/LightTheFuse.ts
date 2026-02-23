import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Deal 1 damage to chosen character for each exerted character you have in play.
export default class LightTheFuse extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '149_JAF',
            internalName: 'light the fuse',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 1 damage to chosen character for each exerted character you have in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => {
                    const exertedCount = context.player.getPlayCharacters({ condition: (card) => card.isCharacter() && card.exerted }).length;
                    return { amount: exertedCount };
                }),
            },
        });
    }
}
