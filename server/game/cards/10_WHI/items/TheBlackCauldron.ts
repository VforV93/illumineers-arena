import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class TheBlackCauldron extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '32_WHI',
            internalName: 'the black cauldron',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[THE CAULDRON CALLS] <EXERT>, 1 <INK_COST> — Put a character card from your discard under this item faceup.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({
                    cardToPutUnder: context.source,
                    facedown: false,
                })),
            },
        });

        registrar.addActionAbility({
            title: '[RISE AND JOIN ME!] <EXERT>, 1 <INK_COST> — This turn, you may play characters from under this item.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.canPlayCharactersFromUnder(),
            })),
        });
    }
}
