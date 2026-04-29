import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: Banish chosen item or location and all other items or locations with the same name.
// flavor_text: "Ha! That worked even better than last time."

export default class Sabotage extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '96_WIL',
            internalName: 'sabotage',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen item or location and all other items or locations with the same name.',
            targetResolver: {
                cardTypeFilter: [CardType.Item, CardType.Location],
                zoneFilter: [ZoneName.Item, ZoneName.Location],
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.defeat(),
                    AbilityHelper.immediateEffects.defeat({
                        target: [...context.game.allCards].filter(
                            (c) => (c.isItem() || c.isLocation()) &&
                              c.isInPlay() &&
                              c !== context.target &&
                              c.hasName(context.target.title)
                        ),
                    }),
                ]),
            },
        });
    }
}
