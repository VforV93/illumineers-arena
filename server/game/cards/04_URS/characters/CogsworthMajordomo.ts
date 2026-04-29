import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: AS YOU WERE! Whenever this character quests, you may give chosen character -2 until the start of your next turn.
// flavor_text: If it's a fight they want, we'll be ready for them.

export default class CogsworthMajordomo extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_URS',
            internalName: 'cogsworth_majordomo',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[AS YOU WERE!] Whenever this character quests, you may give chosen character -2 until the start of your next turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
