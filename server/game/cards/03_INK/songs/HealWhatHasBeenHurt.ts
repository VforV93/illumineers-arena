import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Remove up to 3 damage from chosen character. Draw a card.
export default class HealWhatHasBeenHurt extends SongCard {
    protected override getImplementationId() {
        return {
            id: '26_INK',
            internalName: 'heal what has been hurt',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from chosen character. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Remove up to 3 damage from chosen character']: AbilityHelper.immediateEffects.distributeHealingAmong({
                        activePromptTitle: 'Remove up to 3 damage from chosen character.',
                        cardCondition: (card) => card.isCharacter(),
                        amountToDistribute: 3,
                        canChooseNoTargets: true,
                        canDistributeLess: true,
                        cardTypeFilter: CardType.Character,
                        maxTargets: 1,
                        isRemoving: true,
                    }),
                }),
            }),
        });
    }
}
