import AbilityHelper from '../../../AbilityHelper';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

// rules_text: ANCIENT POWER Banish this item — Remove up to 2 damage from each of your characters.
// flavor_text: Rainwater lands as stone melts and dragons fly again.

export default class CleansingRainwater extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '29_INK',
            internalName: 'cleansing rainwater',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ANCIENT POWER] Banish this item — Remove up to 2 damage from each of your characters.',
            cost: AbilityHelper.costs.defeatSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const myCharacters = context.player.getPlayCharacters();
                return {
                    amountToDistribute: myCharacters.length * 2,
                    maxPerTarget: 2,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    isRemoving: true,
                    maxTargets: myCharacters.length,
                };
            }),
        });
    }
}
