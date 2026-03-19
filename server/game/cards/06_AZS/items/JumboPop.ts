import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class JumboPop extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '168_AZS',
            internalName: 'jumbo pop',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[HERE YOU GO] Banish this item — Remove up to 2 damage from each of your characters. Draw a card.',
            cost: AbilityHelper.costs.defeatSelf(),
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Remove up to 2 damage from each of your characters']: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                        const myCharacters = context.player.getPlayCharacters({ condition: (card) => card.isCharacter() });
                        return {
                            amountToDistribute: myCharacters.length * 2,
                            maxPerTarget: 2,
                            canChooseNoTargets: true,
                            canDistributeLess: true,
                            isRemoving: true,
                            controller: RelativePlayer.Self,
                            cardTypeFilter: CardType.Character,
                            zoneFilter: ZoneName.Character,
                        };
                    }),
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                }),
            }),
        });
    }
}
