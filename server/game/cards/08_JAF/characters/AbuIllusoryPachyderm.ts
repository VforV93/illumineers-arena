import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AbuIllusoryPachyderm extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_JAF',
            internalName: 'abu_illusory pachyderm',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[GRASPING TRUNK] Whenever this character quests, gain lore equal to the lore of chosen opposing character.',
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 1,
                activePromptTitle: 'Gain lore equal to the lore of chosen opposing character',
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            then: (thenContext) => ({
                title: 'Gain lore equal to the lore of chosen opposing character.',
                thenCondition: () => thenContext.target.length > 0,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: thenContext.target[0].getQuestValue()
                })
            })
        });
    }
}
