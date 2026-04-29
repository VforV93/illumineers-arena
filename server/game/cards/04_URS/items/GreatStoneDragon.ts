import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ASLEEP This item enters play exerted. AWAKEN — Put a character card from your discard into your inkwell facedown and exerted.

export default class GreatStoneDragon extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '167_URS',
            internalName: 'great stone dragon',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ASLEEP] This item enters play exerted.',
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.source,
            })),
        });

        registrar.addActionAbility({
            title: '[AWAKEN] Put a character card from your discard into your inkwell facedown and exerted.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.selectCard((context) => ({
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                    target: context.target,
                })),
            })),
        });
    }
}
