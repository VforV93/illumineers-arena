import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: Chosen character gains Challenger +2 and Resist +2 this turn. (They get +2 while challenging. Damage dealt to them is reduced by 2.)
// flavor_text: Sometimes subtlety is required. This is not one of those times.

export default class Charge extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '198_ROF',
            internalName: 'charge!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Challenger +2 and Resist +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                    ],
                })),
            },
        });
    }
}
