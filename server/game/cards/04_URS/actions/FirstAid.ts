import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

// rules_text: Remove up to 1 damage from each of your characters.
// flavor_text: There, now—isn't that better?

export default class FirstAid extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '27_URS',
            internalName: 'first aid',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove up to 1 damage from each of your characters.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const myCharacters = context.player.getPlayCharacters();
                return {
                    amountToDistribute: myCharacters.length * 1,
                    maxPerTarget: 1,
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
