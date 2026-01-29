import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PigletCocoaMaker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '147_WSP',
            internalName: 'piglet_cocoa maker'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SPECIAL RECIPE] At the end of your turn, remove up to 2 damage from each of your characters.',
            when: {
                onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => {
                const damagedCharacters = context.source.owner.getPlayCharacters().filter((card) => card.damage > 0);
                const damagedCharacterCount = damagedCharacters.length;
                return {
                    amountToDistribute: damagedCharacterCount * 2,
                    maxPerTarget: 2,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    cardCondition: (card) => card.owner === context.source.owner && card.isCharacter() && card.damage > 0,
                    isRemoving: true,
                    maxTargets: damagedCharacterCount
                };
            })
        });
    }
}
