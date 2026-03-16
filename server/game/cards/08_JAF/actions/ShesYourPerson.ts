import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ShesYourPerson extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '40_JAF',
            internalName: 'she\'s your person',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Remove up to 3 damage from chosen character. • Remove up to 3 damage from each of your characters with Bodyguard.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Remove up to 3 damage from chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Remove up to 3 damage from chosen character.',
                        canChooseNoCards: true,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.isCharacter(),
                        immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                            cardCondition: (card) => card.isCharacter() && card.damage > 0,
                            amountToDistribute: 3,
                            canChooseNoTargets: true,
                            canDistributeLess: true,
                            cardTypeFilter: CardType.Character,
                            maxTargets: 1,
                            isRemoving: true,
                        }),
                    }),
                    ['Remove up to 3 damage from each of your characters with Bodyguard']:
                        AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                            const bodyguardCharactersWithDamage = context.player
                                .getPlayCharacters()
                                .filter(
                                    (card) =>
                                        card.isCharacter() &&
                                        card.hasSomeKeyword(KeywordName.Bodyguard)
                                );
                            return {
                                activePromptTitle: 'Remove up to 3 damage from each of your characters with Bodyguard.',
                                amountToDistribute: bodyguardCharactersWithDamage.length * 3,
                                maxPerTarget: 3,
                                canDistributeLess: true,
                                canChooseNoTargets: true,
                                controller: RelativePlayer.Self,
                                cardTypeFilter: CardType.Character,
                                cardCondition: (card) =>
                                    card.owner === context.player &&
                                    card.isCharacter() &&
                                    card.damage > 0 &&
                                    card.hasSomeKeyword(KeywordName.Bodyguard),
                                isRemoving: true,
                                maxTargets: bodyguardCharactersWithDamage.length,
                            };
                        }),
                }),
            }),
        });
    }
}
