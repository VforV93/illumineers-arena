import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MakingMagic extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '62_AZS',
            internalName: 'making magic',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Move 1 damage counter from chosen character to chosen opposing character. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Move 1 damage counter']: AbilityHelper.immediateEffects.moveDamage({
                        amountToDistribute: 1,
                        controller: WildcardRelativePlayer.Any,
                        cardTypeFilter: CardType.Character,
                        canChooseNoTargets: true,
                        maxTargets: 1,
                    }),
                }),
            }),
        });
    }
}
