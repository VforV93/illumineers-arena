import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class JasmineSoothingPrincess extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '149_WHI',
            internalName: 'jasmine_soothing princess',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[UPLIFTING AURA] Whenever this character quests, if there\'s a card under her, remove up to 3 damage from each of your characters.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                    const charactersWithDamage = context.player
                        .getPlayCharacters()
                        .filter((card) => card.isCharacter() && card.damage > 0);
                    return {
                        amountToDistribute: charactersWithDamage.length * 3,
                        maxPerTarget: 3,
                        canChooseNoTargets: true,
                        canDistributeLess: true,
                        controller: RelativePlayer.Self,
                        cardTypeFilter: CardType.Character,
                        cardCondition: (card) =>
                            card.owner === context.player &&
                            card.isCharacter() &&
                            card.damage > 0,
                        isRemoving: true,
                        maxTargets: charactersWithDamage.length
                    };
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
