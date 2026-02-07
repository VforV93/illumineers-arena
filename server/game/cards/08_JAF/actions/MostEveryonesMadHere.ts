import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, GainLoreType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class MostEveryonesMadHere extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '151_JAF',
            internalName: 'most everyone\'s mad here',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Gain lore equal to the damage on chosen character, then banish them.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain lore equal to the damage on chosen character, then banish them.',
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.gainLore({
                        type: GainLoreType.Other,
                        loreAmount: ifYouDoContext.target.damage
                    }),
                    AbilityHelper.immediateEffects.defeat({
                        target: ifYouDoContext.target
                    })
                ])
            })
        });
    }
}
