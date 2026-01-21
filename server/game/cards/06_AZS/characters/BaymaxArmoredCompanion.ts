import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BaymaxArmoredCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_AZS',
            internalName: 'baymax_armored companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THE TREATMENT IS WORKING] When you play this character, you may remove up to 2 damage from another chosen character of yours.',
            immediateEffect: this.immediateEffect(),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain 1 lore for each 1 damage removed this way.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: ifYouDoContext.events[0].totalDistributed, type: GainLoreType.Other })
            })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[THE TREATMENT IS WORKING] Whenever this character quests, you may remove up to 2 damage from another chosen character of yours.',
            immediateEffect: this.immediateEffect(),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain 1 lore for each 1 damage removed this way.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: ifYouDoContext.events[0].totalDistributed, type: GainLoreType.Other })
            })
        });
    }

    private immediateEffect() {
        return AbilityHelper.immediateEffects.conditional({
            condition: (context) => {
                // Check if there are other characters that could receive damage
                const opposingCharacters = context.player.getPlayCharacters();
                return opposingCharacters.length > 1;
            },
            onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                cardCondition: (card, context) => card.isCharacter() && card.damage > 0 && card.uuid !== context.source.uuid,
                amountToDistribute: 2,
                controller: RelativePlayer.Self,
                canChooseNoTargets: true,
                isRemoving: true,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
            }),
            onFalse: AbilityHelper.immediateEffects.noAction()
        });
    }
}