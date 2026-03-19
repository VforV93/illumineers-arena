import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BaymaxsHealthcareChip extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '166_AZS',
            internalName: 'baymax\'s healthcare chip',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[10,000 MEDICAL PROCEDURES] <EXERT> — Choose one: • Remove up to 1 damage from chosen character. • If you have a Robot character in play, remove up to 3 damage from chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Remove up to 1 damage from chosen character']: AbilityHelper.immediateEffects.distributeHealingAmong({
                        amountToDistribute: 1,
                        maxTargets: 1,
                        canChooseNoTargets: true,
                        isRemoving: true,
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Character,
                    }),
                    ['If you have a Robot character in play, remove up to 3 damage from chosen character']: AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () =>
                            context.player.hasSomePlayCharacter({
                                condition: (card) => card.hasSomeSubtype(Subtype.Robot),
                            }),
                        onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                            amountToDistribute: 3,
                            maxTargets: 1,
                            canChooseNoTargets: true,
                            isRemoving: true,
                            cardTypeFilter: CardType.Character,
                            controller: WildcardRelativePlayer.Any,
                            zoneFilter: ZoneName.Character,
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    })),
                }),
            }),
        });
    }
}
